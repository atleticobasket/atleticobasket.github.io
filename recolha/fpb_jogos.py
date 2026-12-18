"""Lê o calendário e os resultados do Atlético CP (clube 41) na FPB e grava app/data/jogos.json.
Uso: python3 fpb_jogos.py  (corre de novo para atualizar)"""
import json, re, html, subprocess, datetime, pathlib, sys, time, os
AQUI = pathlib.Path(__file__).resolve().parent
APP = pathlib.Path(os.environ.get('APP_DIR') or (AQUI.parent / 'app')).resolve()  # no GitHub, a app está na raiz do repositório
SAIDA = APP / 'data' / 'jogos.json'
EPOCA = '2026/2027'
UA = 'Mozilla/5.0'
MESES = {'JAN':1,'FEV':2,'MAR':3,'ABR':4,'MAI':5,'JUN':6,'JUL':7,'AGO':8,'SET':9,'OUT':10,'NOV':11,'DEZ':12}

def get(url, params=None, post=False):
    cmd = ['curl', '-sL', '-A', UA, '--max-time', '60']
    if params:
        cmd += ([] if post else ['-G']) + [url] + sum([['--data-urlencode', f'{k}={v}'] for k, v in params], [])
    else:
        cmd += [url]
    return subprocess.run(cmd, capture_output=True, text=True, check=True).stdout

def limpa(t):
    return re.sub(r'\s+', ' ', html.unescape(re.sub(r'<[^>]+>', ' ', t))).strip()

def parse(bloco):
    jogos = []
    for dia in re.split(r'<!-- DAY ROW\s*-->', bloco)[1:]:
        m = re.search(r'<h3 class="date">\s*([^<]+?)\s*</h3>', dia)
        data = None
        if m:
            p = m.group(1).split()
            if len(p) == 3 and p[1] in MESES:
                data = f'{int(p[2]):04d}-{MESES[p[1]]:02d}-{int(p[0]):02d}'
        for g in re.findall(r'<a href="/ficha-de-jogo\?internalID=(\d+)"(.*?)</a>', dia, re.S):
            gid, t = g
            equipas = [limpa(x) for x in re.findall(r'<span class="sigla">(.*?)</span>', t, re.S)]
            logos = re.findall(r'<img[^>]+src="([^"]+)"', t)
            res = [limpa(x) for x in re.findall(r'<h3\s+class="results_text[^"]*">(.*?)</h3>', t, re.S)]
            hora = re.search(r'<div class="hour[^"]*">\s*<h3>(.*?)</h3>', t, re.S)
            hora = limpa(hora.group(1)) if hora else ''
            local = re.search(r'<b>(.*?)</b>', t, re.S)
            comp = re.search(r'<div class="competition">\s*<span>(.*?)</span>', t, re.S)
            comp = re.sub(r'<\?.*?\?>', '', comp.group(1), flags=re.S) if comp else ''
            j = {
                'id': gid, 'data': data, 'hora': hora if re.match(r'^\d{1,2}H\d{2}$', hora.upper()) else None,
                'casa': equipas[0] if equipas else '', 'fora': equipas[1] if len(equipas) > 1 else '',
                'logoCasa': logos[0] if logos else '', 'logoFora': logos[1] if len(logos) > 1 else '',
                'pavilhao': re.sub(r'\s*,\s*', ', ', limpa(local.group(1))) if local else '',
                'competicao': limpa(comp),
            }
            if len(res) == 2 and all(x.isdigit() for x in res):
                # 0-0 é o marcador vazio da FPB/ABL para jogos ainda por jogar
                if int(res[0]) or int(res[1]):
                    j['ptsCasa'], j['ptsFora'] = int(res[0]), int(res[1])
            if j['hora']:
                j['hora'] = j['hora'].upper().replace('H', ':')
            jogos.append(j)
    return jogos

# Jogadores por jogo, só nas equipas de séniores (adultos, dados públicos da FPB).
# Nos escalões de formação não se recolhem nomes: são menores.
FORMACAO = re.compile(r'Sub|S2[13]|Mini|Juv|Cadet|Infant|Inicia', re.I)
COLS = ['min', 'pts', 'l2', None, 'l3', None, 'll', None, 'ro', 'rd', 'tr', 'as', 'rb', 'to', 'dl', 'fc', 'fs', 'mm', 'val']
def box_atletico(f):
    for bloco in f.split('team-players-table-wrapper')[1:]:
        eq = re.search(r'<h2 class="label">(.*?)</h2>', bloco, re.S)
        if not eq or 'Atl' not in eq.group(1) or 'Portugal' not in eq.group(1):
            continue
        tabs = re.findall(r'<table.*?</table>', bloco, re.S)
        if len(tabs) < 2:
            return []
        nomes = [(limpa(n), limpa(a), 'is-starter' in cls) for cls, n, a in re.findall(r'<tr class="player-row([^"]*)">\s*<td>(.*?)</td>.*?<a [^>]*>(.*?)</a>', tabs[0], re.S)]
        linhas = [[limpa(c) for c in re.findall(r'<td>(.*?)</td>', r, re.S)] for r in re.findall(r'<tr class="player-row">(.*?)</tr>', tabs[1], re.S)]
        out = []
        for (num, nome, tit), cel in zip(nomes, linhas):
            j = {'n': int(num) if num.isdigit() else None, 'nome': nome.title() if nome.isupper() else nome, 'tit': tit}
            for k, v in zip(COLS, cel):
                if not k:
                    continue
                if k == 'min':
                    m = re.match(r'(\d+):(\d+)', v); j[k] = round(int(m.group(1)) + int(m.group(2)) / 60, 1) if m else 0
                elif k in ('l2', 'l3', 'll'):
                    m = re.match(r'(\d+)/(\d+)', v); j[k] = [int(m.group(1)), int(m.group(2))] if m else [0, 0]
                else:
                    try: j[k] = float(v) if '.' in v else int(v)
                    except ValueError: j[k] = 0
            out.append(j)
        return out
    return []

# Páginas de equipa na FPB (só séniores). A equipa B não tem página com plantel conhecida.
EQUIPAS_FPB = {'sen': '63118'}
def chave(n):
    return re.sub(r'\s+', ' ', n).strip().lower()
def plantel_fpb(eid):
    f = get(f"https://www.fpb.pt/equipa/equipa_{eid}")
    jog = {}
    for nome, pos, num in re.findall(r'roster__player__header__heading">(.*?)</h2>\s*<div class="roster__player__header_position">(.*?)</div>\s*<div class="roster__player__header_jnumber">(.*?)<div', f, re.S):
        nome = limpa(nome); nome = nome.title() if nome.isupper() else nome
        num = limpa(num)
        p = limpa(pos).title().replace(' / ', '/')
        jog.setdefault(chave(nome), {'nome': nome, 'n': int(num) if num.isdigit() else None, 'pos': p})
    # estatísticas da época: JOGADOR TJ J5 MIN PTS L2C L2T L2% L3C L3T L3% LLC LLT LL% RO RD TR AS RB PB DL FC FS +/- VAL
    tab = f.split('ROSTER / PLANTEL')[0]
    for linha in re.findall(r'<tr class="player-row appear-animation">(.*?)</tr>', tab, re.S):
        cel = [limpa(c) for c in re.findall(r'<td[^>]*>(.*?)</td>', linha, re.S)]
        if len(cel) < 25:
            continue
        nome = cel[0].title() if cel[0].isupper() else cel[0]
        num = lambda v: float(v) if '.' in v else int(v or 0)
        j = jog.setdefault(chave(nome), {'nome': nome, 'n': None, 'pos': ''})
        st = {'j': num(cel[1]), 'min': num(cel[3]), 'pts': num(cel[4]), 'tr': num(cel[16]), 'as': num(cel[17]), 'rb': num(cel[18]), 'val': num(cel[24])}
        if 'st' in j:
            j['st'] = {k: j['st'][k] + st[k] for k in st}
        else:
            j['st'] = st
    return list(jog.values())

# ---- classificações ----
# A FPB tem a classificação de cada competição por fase e série (as distritais são da AB Lisboa, associação 1).
# Guarda-se só a série onde o Atlético está, em cada fase, tal como a FPB a ordena.
AJAX = 'https://www.fpb.pt/wp-admin/admin-ajax.php'
def norm(n):
    return re.sub(r'\s+', ' ', html.unescape(n)).strip().lower()
def ids_competicoes():
    ids = {}
    for cid, n in re.findall(r'href="/competicao/(\d+)"[^>]*>(.*?)</a>', get('https://www.fpb.pt/competicoes/'), re.S):
        ids.setdefault(norm(limpa(n)), cid)
    for esc in ['Sub 14', 'Sub 16', 'Sub 18', 'Sénior']:
        r = get(AJAX, [('action', 'get_competicoes'), ('epoca', EPOCA), ('escalao', esc), ('genero', 'masculino'), ('radio', 'true'), ('associacao', '1')], post=True)
        for cid, n in re.findall(r'data-id="(\d+)"[^>]*value="([^"]*)"', r):
            ids.setdefault(norm(n), cid)
        time.sleep(0.3)
    return ids
def linhas_fase(corpo):
    out = []
    for r in corpo.split('<div class="team-row')[1:]:
        nome = re.search(r'only-desktop">(.*?)</h5>', r, re.S)
        sig = re.search(r'only-mobile">(.*?)</h5>', r, re.S)
        logo = re.search(r'<img[^>]+src="([^"]*)"', r)
        pos = re.search(r'class="number[^"]*">\s*<h5>(.*?)</h5>', r, re.S)
        n = [limpa(x) for x in re.findall(r'<h5>(.*?)</h5>', r.split('</a>')[-1], re.S)]
        if not nome or len(n) < 8 or not all(re.fullmatch(r'-?\d+', x) for x in n[:8]):
            continue
        j, v, d, fc, pm, ps, dif, pts = map(int, n[:8])
        nm = limpa(nome.group(1))
        out.append({'p': int(limpa(pos.group(1))) if pos and limpa(pos.group(1)).isdigit() else len(out) + 1, 'nome': nm, 'sig': limpa(sig.group(1)) if sig else '',
                    'logo': logo.group(1) if logo else '', 'j': j, 'v': v, 'd': d, 'fc': fc, 'pm': pm, 'ps': ps, 'dif': dif, 'pts': pts,
                    'nos': bool(re.match(r'Atl[ée]tico Clube (de )?Portugal', nm, re.I))})
    return out
def classificacoes(comps):
    cache_p = AQUI / 'cache_fases.json'
    cache = json.loads(cache_p.read_text()) if cache_p.exists() else {}
    hoje = datetime.date.today().isoformat()
    ids, out = ids_competicoes(), []
    for comp in comps:
        cid = ids.get(norm(comp))
        if not cid:
            continue
        fases = re.findall(r'value="(\d+)"[^>]*>(.*?)</li>', get(AJAX, [('action', 'get_phase_classificacao'), ('competicao[]', cid)], post=True), re.S)
        vistos = cache.setdefault(cid, {})
        for fid, fnome in fases:
            # as séries sem o Atlético só se voltam a ver uma vez por dia (pode entrar numa fase nova)
            if vistos.get(fid) == hoje:
                continue
            try:
                lin = linhas_fase(json.loads(get(AJAX, [('action', 'get_more_fase_regular'), ('competicao[]', cid), ('fase', fid)]))['result']['body'])
            except Exception:
                continue
            time.sleep(0.3)
            if any(l['nos'] for l in lin):
                vistos.pop(fid, None)
                out.append({'comp': comp, 'fase': limpa(fnome), 'linhas': lin})
            else:
                vistos[fid] = hoje
    cache_p.write_text(json.dumps(cache))
    return out

# ---- transmissões no YouTube do clube (diretos e jogos para rever) ----
import unicodedata
CANAL = 'UCrCYjGhMzIwY2UFIlQnUCkw'   # youtube.com/@atleticocp
YT_UA = 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0 Safari/537.36'
SEM_PESO = {'clube', 'club', 'basket', 'basquetebol', 'basquete', 'sporting', 'sport', 'uniao', 'associacao', 'academica', 'atletico', 'grupo',
            'desportivo', 'desportiva', 'futebol', 'ginasio', 'sociedade', 'recreativa', 'cultural', 'centro', 'nucleo', 'escola', 'sub'}
def palavras(t):
    t = ''.join(c for c in unicodedata.normalize('NFD', html.unescape(t).lower()) if not unicodedata.combining(c))
    return re.findall(r'[a-z0-9]+', t)
def yt(url):
    return subprocess.run(['curl', '-sL', '-A', YT_UA, '-H', 'Cookie: SOCS=CAI; CONSENT=YES+1', '-H', 'Accept-Language: pt-PT', '--max-time', '40', url],
                          capture_output=True, text=True, check=True).stdout
def videos_canal():
    """Vídeos do canal, guardados de recolha para recolha: {id: {t: título, p: dia em que apareceu, d: dia do direto}}."""
    cache_p = AQUI / 'cache_videos.json'
    cache = json.loads(cache_p.read_text()) if cache_p.exists() else {}
    try:  # a lista oficial dos últimos vídeos (inclui os diretos agendados)
        for e in re.findall(r'<entry>(.*?)</entry>', yt(f'https://www.youtube.com/feeds/videos.xml?channel_id={CANAL}'), re.S):
            vid, tit, pub = (re.search(r, e) for r in (r'<yt:videoId>(.*?)<', r'<title>(.*?)<', r'<published>(.*?)<'))
            if vid and tit:
                v = cache.setdefault(vid.group(1), {})
                v['t'] = html.unescape(tit.group(1)); v.setdefault('p', pub.group(1)[:10] if pub else None)
    except Exception as e: print('youtube: lista falhou', e)
    try:  # a página dos diretos, para os mais antigos (se o YouTube a der)
        m = re.search(r'var ytInitialData = (\{.*?\});</script>', yt('https://www.youtube.com/@atleticocp/streams'), re.S)
        def anda(o):
            if isinstance(o, dict):
                if 'lockupViewModel' in o:
                    l = o['lockupViewModel']; tit = l.get('metadata', {}).get('lockupMetadataViewModel', {}).get('title', {}).get('content')
                    if l.get('contentId') and tit: cache.setdefault(l['contentId'], {}).setdefault('t', tit)
                elif 'videoRenderer' in o:
                    r = o['videoRenderer']; tit = ''.join(x.get('text', '') for x in r.get('title', {}).get('runs', [])) or r.get('title', {}).get('simpleText')
                    if r.get('videoId') and tit: cache.setdefault(r['videoId'], {}).setdefault('t', tit)
                for x in o.values(): anda(x)
            elif isinstance(o, list):
                for x in o: anda(x)
        if m: anda(json.loads(m.group(1)))
    except Exception as e: print('youtube: página dos diretos falhou', e)
    lisboa = None
    try:
        from zoneinfo import ZoneInfo
        lisboa = ZoneInfo('Europe/Lisbon')
    except Exception: pass
    for vid, v in cache.items():  # a hora a que o direto começou, uma vez por vídeo (até 4 tentativas)
        if v.get('d') or v.get('n', 0) >= 4 or not re.search(r'basquet|basket', v.get('t', ''), re.I): continue
        try:
            m = re.search(r'"startTimestamp":"([^"]+)"', yt(f'https://www.youtube.com/watch?v={vid}'))
            if m:
                quando = datetime.datetime.fromisoformat(m.group(1))
                v['d'] = (quando.astimezone(lisboa) if lisboa else quando).strftime('%Y-%m-%d')
            else: v['n'] = v.get('n', 0) + 1
        except Exception: v['n'] = v.get('n', 0) + 1
        time.sleep(0.3)
    cache_p.write_text(json.dumps(cache, ensure_ascii=False, indent=0))
    return cache
def liga_videos(jogos):
    """Põe em cada jogo em casa o vídeo do canal que lhe corresponde (campo «video»)."""
    dia = lambda iso: datetime.date.fromisoformat(iso).toordinal()
    casa = [j for j in jogos if j.get('data') and re.match(r'Atlético Clube', j.get('casa') or '')]
    escolha = {}
    for vid, v in videos_canal().items():
        if not re.search(r'basquet|basket', v.get('t', ''), re.I): continue
        tit = set(palavras(v['t'])); melhor = None
        for j in casa:
            if v.get('d'): perto = j['data'] == v['d']
            elif v.get('p'): perto = dia(v['p']) - 1 <= dia(j['data']) <= dia(v['p']) + 10   # agendado dias antes, ou publicado na manhã seguinte
            else: perto = False
            if not perto: continue
            comp, adv = j.get('competicao') or '', [w for w in palavras(j.get('fora') or '') if len(w) >= 3]
            nome = any(w in tit for w in ([w for w in adv if w not in SEM_PESO] or adv))
            div = ('cn1' in tit and '1ª Divisão' in comp) or ('cn2' in tit and '2ª Divisão' in comp) or ('taca' in tit and 'Taça' in comp)
            outra = ('cn1' in tit and '1ª Divisão' not in comp) or ('cn2' in tit and '2ª Divisão' not in comp)
            pts = 2 * nome + div
            if outra or not (nome or (v.get('d') and div)): continue
            if not melhor or pts > melhor[0]: melhor = (pts, j['id'])
        if melhor:
            ant = escolha.get(melhor[1])
            if not ant or (bool(v.get('d')), v.get('d') or v.get('p') or '') > (bool(ant[1].get('d')), ant[1].get('d') or ant[1].get('p') or ''): escolha[melhor[1]] = (vid, v)
    for j in jogos:
        if j['id'] in escolha: j['video'] = escolha[j['id']][0]
        else: j.pop('video', None)
    return len(escolha)

def main():
    res = get(f'https://www.fpb.pt/resultados/clube_41/?clube=41&epoca={EPOCA}')
    i = res.find('my-loadmore-target')
    jogos = parse(res[i:])
    hoje = datetime.date.today().strftime('%Y/%m/%d')
    cal = json.loads(get('https://www.fpb.pt/wp-admin/admin-ajax.php', [
        ('action', 'get_more_days'), ('epoca', EPOCA), ('clube', '41'),
        ('period[time_option]', 'loadmore'), ('period[from_date]', hoje), ('period[to_date]', '2027/07/31')]))
    r = cal['result']
    jogos += parse(''.join(r) if isinstance(r, list) else r)
    vistos, unicos = set(), []
    for j in jogos:
        if j['id'] in vistos:
            continue
        vistos.add(j['id']); unicos.append(j)
    unicos.sort(key=lambda j: (j['data'] or '9999', j['hora'] or ''))
    cache_p = AQUI / 'cache_periodos.json'
    cache = json.loads(cache_p.read_text()) if cache_p.exists() else {}
    for j in unicos:
        if 'ptsCasa' not in j:
            continue
        if j['id'] not in cache:
            f = get(f"https://www.fpb.pt/ficha-de-jogo?internalID={j['id']}")
            t = re.sub(r'\s+', ' ', html.unescape(re.sub(r'<[^>]+>', '|', re.sub(r'<script.*?</script>|<style.*?</style>', '', f, flags=re.S))))
            t = re.sub(r'(\|\s*)+', '|', t)
            per = [[int(a), int(b)] for a, b in re.findall(r'\|\s*(?:Q\d|P\d|OT\d?)\s*\|\s*(\d+)\s*\|\s*-\s*\|\s*(\d+)', t)]
            fase = re.search(r'Liga Betclic Feminina\|\s*([^|]{2,40}?)\s*\d*\s*\|\s*\d{1,2} [A-Z]{3} \d{4}', t)
            cache[j['id']] = {'periodos': per, 'fase': fase.group(1).strip() if fase else ''}
            time.sleep(0.4)
        j.update(cache[j['id']])
    cache_p.write_text(json.dumps(cache))
    cache_b = AQUI / 'cache_fichas.json'
    boxes = json.loads(cache_b.read_text()) if cache_b.exists() else {}
    for j in unicos:
        if 'ptsCasa' not in j or FORMACAO.search(j['competicao']):
            continue
        if j['id'] not in boxes or not boxes[j['id']]:
            boxes[j['id']] = box_atletico(get(f"https://www.fpb.pt/ficha-de-jogo?internalID={j['id']}"))
            time.sleep(0.4)
        if boxes[j['id']]:
            j['box'] = boxes[j['id']]
    cache_b.write_text(json.dumps(boxes, ensure_ascii=False))
    planteis = {}
    for eq, eid in EQUIPAS_FPB.items():
        lista = plantel_fpb(eid)
        # número em falta: o último usado nas fichas de jogo
        for j in sorted(unicos, key=lambda x: x['data'] or ''):
            for b in j.get('box', []):
                for p in lista:
                    if p['n'] is None and chave(p['nome']) == chave(b['nome']) and b['n'] is not None:
                        p['n'] = b['n']
        planteis[eq] = lista
    # Equipa B (2.ª Divisão) e Sub-21 (Esperanças): a FPB só dá nomes soltos, sem números.
    # Podem incluir menores, por isso nada se publica: ficam como sugestão para o delegado,
    # já encurtados para nome próprio + inicial do apelido.
    def curto(n):
        t = [w for w in re.split(r'\s+', n.strip()) if w]
        return (t[0].capitalize() + (' ' + t[-1][0].upper() + '.' if len(t) > 1 else '')) if t else ''
    nomes_b = sorted({curto(p['nome']) for p in plantel_fpb('63613') if p.get('st')} - {''})
    sugestoes = {'b': nomes_b, 's21': nomes_b}
    # No dia do jogo a FPB troca a hora por outra coisa (ao vivo, etc.): guarda a hora que já se conhecia.
    if SAIDA.exists():
        try:
            antes = {j['id']: j.get('hora') for j in json.loads(SAIDA.read_text()).get('jogos', [])}
            for j in unicos:
                if not j.get('hora') and antes.get(j['id']): j['hora'] = antes[j['id']]
        except Exception: pass
    # Classificações: se a FPB falhar ou vier vazia, fica a última que se conhecia (os jogos nunca ficam por gravar).
    clas = []
    try:
        clas = classificacoes(sorted({j['competicao'] for j in unicos if j['competicao']}))
    except Exception as e:
        print('classificações: falhou', e)
    if SAIDA.exists():
        try:
            antigas = json.loads(SAIDA.read_text()).get('classificacoes', [])
            tenho = {c['comp'] for c in clas}
            clas += [c for c in antigas if c['comp'] not in tenho]
        except Exception: pass
    # Transmissões no YouTube do clube: se falhar, ficam os vídeos que já se conheciam.
    try:
        print(liga_videos(unicos), 'jogos com vídeo no YouTube')
    except Exception as e:
        print('youtube: falhou', e)
        if SAIDA.exists():
            try:
                antes = {j['id']: j.get('video') for j in json.loads(SAIDA.read_text()).get('jogos', [])}
                for j in unicos:
                    if antes.get(j['id']): j['video'] = antes[j['id']]
            except Exception: pass
    SAIDA.parent.mkdir(parents=True, exist_ok=True)
    SAIDA.write_text(json.dumps({'atualizado': datetime.datetime.now().strftime('%Y-%m-%d %H:%M'), 'epoca': EPOCA, 'jogos': unicos, 'planteis': planteis, 'sugestoes': sugestoes, 'classificacoes': clas}, ensure_ascii=False, indent=1))
    print(len(unicos), 'jogos;', sum('ptsCasa' in j for j in unicos), 'com resultado;', len(clas), 'classificações →', SAIDA)

if __name__ == '__main__':
    main()

# ---- emblemas como data URI e ficheiro JS para a app (abre sem servidor) ----
def gerar_js():
    import base64, hashlib
    d = json.loads(SAIDA.read_text())
    pasta = AQUI / 'cache_logos'; pasta.mkdir(exist_ok=True)
    logos = {}
    for j in d['jogos'] + [l for c in d.get('classificacoes', []) for l in c['linhas']]:
        for k in (('logo',) if 'logo' in j else ('logoCasa', 'logoFora')):
            u = j[k]
            if not u: continue
            h = hashlib.md5(u.encode()).hexdigest()[:10]
            f = pasta / (h + '.png')
            if not f.exists():
                subprocess.run(['curl', '-sL', '-A', UA, '--max-time', '30', '-o', str(f), u])
            if f.exists() and f.stat().st_size > 100:
                try:
                    from PIL import Image
                    im = Image.open(f).convert('RGBA'); im.thumbnail((160, 160)); im = im.quantize(colors=96, method=Image.FASTOCTREE).convert('RGBA') if False else im
                    p2 = pasta / (h + '_s.webp'); im.save(p2, 'WEBP', quality=88); f = p2
                except Exception:
                    pass
                logos[h] = ('data:image/webp;base64,' if f.suffix == '.webp' else 'data:image/png;base64,') + base64.b64encode(f.read_bytes()).decode()
            j[k] = h if h in logos else ''
    emb = APP / 'img' / 'emblema.png'
    logos['emblema'] = 'data:image/png;base64,' + base64.b64encode(emb.read_bytes()).decode()
    js = APP / 'data' / 'jogos.js'
    js.write_text('window.DADOS=' + json.dumps(d, ensure_ascii=False) + ';\nwindow.LOGOS=' + json.dumps(logos) + ';\n')
    print('jogos.js', round(js.stat().st_size / 1024), 'KB,', len(logos), 'emblemas')

if __name__ == '__main__':
    gerar_js()
