"""Avisos de dia de jogo da app Atlético Basket (corre no GitHub, workflow avisos.yml).

Quando sai:
  dia      - por volta das 14h, os jogos de hoje na Tapadinha a partir das 15h
  vespera  - por volta das 19h, os jogos de amanhã na Tapadinha antes das 15h
Uso:
  python avisos.py devido                  diz se há aviso a enviar agora
  python avisos.py preparar [--ensaio D]   escreve a mensagem (relê os dados) em mensagem.json
  python avisos.py enviar                  envia mensagem.json
  python avisos.py ver                     mostra todos os avisos até ao fim da época
As inscrições estão cifradas no Firestore; só a chave secreta do GitHub (CHAVES_AVISOS) as abre."""
import base64, datetime as dt, json, os, pathlib, re, sys, urllib.parse, urllib.request
from zoneinfo import ZoneInfo

AQUI = pathlib.Path(__file__).resolve().parent
RAIZ = AQUI.parent
JOGOS = pathlib.Path(os.environ.get('JOGOS') or RAIZ / 'data' / 'jogos.json')
ENVIADOS = AQUI / 'enviados.json'
MSG = pathlib.Path(os.environ.get('MSG') or '/tmp/mensagem.json')
FS = os.environ.get('FS_URL') or 'https://firestore.googleapis.com/v1/projects/atletico-basket/databases/(default)/documents/avisos'
SITE = 'https://atleticobasket.github.io/'
LX = ZoneInfo('Europe/Lisbon')
LIMITE = '15:00'  # antes disto avisa-se na véspera

EQUIPAS = {'sen': ('Seniores', 'Senior Team'), 'b': ('Seniores B', 'Senior B'), 's21': ('Sub-21', 'U21'),
           's18': ('Sub-18', 'U18'), 's16': ('Sub-16', 'U16'), 's14': ('Sub-14', 'U14')}
ADULTOS = {'sen', 'b', 's21'}
HOSTS = re.compile(r'^(fcm\.googleapis\.com|([a-z0-9-]+\.)*push\.apple\.com|([a-z0-9-]+\.)*push\.services\.mozilla\.com|([a-z0-9-]+\.)*notify\.windows\.com)$')

# Como a malta lhes chama. Quem não estiver aqui leva «o» e o nome da Federação.
ALCUNHAS = [(r'^Rio Maior', 'o Rio Maior'), (r'^Sporting CP B', 'o Sporting B'), (r'^Sporting CP$', 'o Sporting'), (r'Marinhense', 'o Marinhense'),
            (r'^El[ée]ctrico', 'o Eléctrico'), (r'^Estoril', 'o Estoril'), (r'Alg[ée]s', 'o Algés'), (r'Mira Sintra', 'o Mira Sintra'),
            (r'^Salesianos Estoril', 'os Salesianos do Estoril'), (r'^Salesianos Lisboa', 'os Salesianos de Lisboa'), (r'Vilafranquense', 'o Vilafranquense'),
            (r'Nacional Nata', 'o Nacional de Natação'), (r'Scalipus', 'o Scalipus'), (r'^F[ií]sica', 'a Física de Torres'), (r'^TVDE', 'o TVDE'),
            (r'^Olivais', 'o Olivais e Moscavide'), (r'^Odivelas', 'o Odivelas'), (r'^Seixal', 'o Seixal'), (r'Gr[âa]ndola', 'o Grândola'),
            (r'Loures', 'o Loures'), (r'Lumiar', 'a Academia do Lumiar'), (r'Queluz', 'o Queluz'), (r'^Belenenses', 'o Belenenses'),
            (r'^Carnide', 'o Carnide'), (r'^Alenquer', 'o Alenquer'), (r'Pinhalnovense', 'o Pinhalnovense'), (r'^Chamusca', 'o Chamusca'),
            (r'^Linces', 'os Linces de Mafra'), (r'^Pa[çc]o de Arcos|^PAC', 'o Paço de Arcos'), (r'Leiria', 'a União de Leiria'), (r'Vale Cavala', 'o Vale Cavala')]

def equipa(j):
    c, f = j['competicao'], j.get('fase') or ''
    if re.search(r'2ª Divisão', c): return 'b'
    if re.search(r'Sub-?21', c) or 'S23' in f: return 's21'
    m = re.search(r'Sub[ -]?(18|16|14)', c)
    return 's' + m.group(1) if m else 'sen'

def adversario(nome, en=False):
    nome = nome.strip()
    a = next((v for r, v in ALCUNHAS if re.search(r, nome)), None)
    if en: return re.sub(r'^(o|a|os|as) ', '', a) if a else nome
    return a or 'o ' + nome

def hora(h, en=False):
    a, b = h.split(':')
    if en:
        n = int(a); return f"{n % 12 or 12}{'' if b == '00' else ':' + b}{'am' if n < 12 else 'pm'}"
    return f'{int(a)}h' + ('' if b == '00' else b)

def em_casa(dia):
    """Jogos do dia na Tapadinha. A Federação dá «em casa» jogos noutros pavilhões: esses ficam de fora."""
    js = [j for j in json.loads(JOGOS.read_text())['jogos']
          if j.get('data') == dia and j.get('hora') and 'ptsCasa' not in j
          and re.match(r'Atlético Clube Portugal', j['casa'], re.I) and 'Tapadinha' in (j.get('pavilhao') or '')]
    return sorted(({'eq': equipa(j), 'hora': j['hora'].zfill(5), 'adv': j['fora']} | ({'video': j['video']} if re.fullmatch(r'[\w-]{11}', j.get('video') or '') else {})
                   for j in js), key=lambda j: j['hora'])

# ---------- textos ----------
# {e} equipa · {a} adversário com artigo · {h} hora
NOITE = [('O Atlético joga em casa 🏀', '{e} contra {a}, às {h}, na Tapadinha. Janta cedo e aparece, que a malta precisa de voz.'),
         ('Alcântara, hoje há jogo 🏀', '{e} contra {a}, às {h}, na Tapadinha. Traz o vizinho e vem fazer barulho.'),
         ('Hoje joga-se cá no bairro 🏀', '{e} contra {a}, às {h}. Larga o sofá: a Tapadinha é logo ali.')]
TARDE = [('Hoje a Tapadinha é para encher 🏀', '{e} contra {a}, às {h}. Junta a malta do bairro e vem puxar pelo Atlético.'),
         ('Malta, o Atlético joga em casa 🏀', '{e} contra {a}, às {h}, na Tapadinha. A bancada é nossa, anda enchê-la.'),
         ('Alcântara, toca a aparecer 🏀', '{e} contra {a}, às {h}, na Tapadinha. Eles jogam, nós fazemos barulho.')]
MANHA_MIUDOS = [('Amanhã há Atlético logo cedo 🏀', '{e} contra {a}, às {h}, na Tapadinha. Café tomado e toca a puxar pelos miúdos.'),
                ('Amanhã joga a malta nova 🏀', '{e} contra {a}, às {h}, na Tapadinha. Os miúdos do bairro merecem casa cheia.')]
MANHA = [('Amanhã há Atlético logo cedo 🏀', '{e} contra {a}, às {h}, na Tapadinha. Café tomado e toca a aparecer.')]
VARIOS = {'dia': 'Hoje há {n} jogos na Tapadinha 🏀', 'vespera': 'Amanhã há {n} jogos na Tapadinha 🏀'}
VARIOS_FIM = {2: 'Vem a um ou fica para os dois.', 3: 'Dia inteiro no bairro.'}
EXTENSO = {2: 'dois', 3: 'três', 4: 'quatro', 5: 'cinco'}

def ordem(dia):
    """Quantos dias de jogo em casa já houve: faz as frases rodar sem se repetirem de seguida."""
    return len({j['data'] for j in json.loads(JOGOS.read_text())['jogos'] if (j.get('data') or '9') < dia and 'Tapadinha' in (j.get('pavilhao') or '')})

def direto(jogos, en=False):
    """Última linha do aviso, para quem não pode ir: só quando o clube já tem o direto agendado no YouTube."""
    com = [j for j in jogos if j.get('video')]
    if not com: return ''
    if len(com) == len(jogos): return ' Can’t make it? Watch live on YouTube.' if en else ' Não podes vir? Dá em direto no YouTube.'
    e = EQUIPAS[com[0]['eq']]
    return f' Can’t make it? The {e[1]} game is live on YouTube.' if en else f' Não podes vir? Os {e[0]} dão em direto no YouTube.'

def mensagem(jogos, quando, dia, lang='pt'):
    en = lang == 'en'
    if en:
        when = 'Home game today 🏀' if quando == 'dia' else 'Home game tomorrow 🏀'
        if len(jogos) > 1: when = f"{len(jogos)} home games {'today' if quando == 'dia' else 'tomorrow'} 🏀"
        corpo = ' · '.join(f"{EQUIPAS[j['eq']][1]} vs {adversario(j['adv'], True)}, {hora(j['hora'], True)}" for j in jogos)
        return {'t': when, 'b': corpo + '. Tapadinha, Alcântara. Come get loud.' + direto(jogos, True)}
    if len(jogos) > 1:
        n = len(jogos)
        corpo = '. '.join(f"{hora(j['hora'])}: {EQUIPAS[j['eq']][0]} contra {adversario(j['adv'])}" for j in jogos)
        return {'t': VARIOS[quando].format(n=EXTENSO.get(n, n)), 'b': f"{corpo}. {VARIOS_FIM.get(n, 'Dia inteiro no bairro.')}" + direto(jogos)}
    j = jogos[0]
    if quando == 'vespera' and j['hora'] < '13:00': lista = MANHA if j['eq'] in ADULTOS else MANHA_MIUDOS
    elif quando == 'vespera': lista = [('Amanhã o Atlético joga em casa 🏀', '{e} contra {a}, às {h}, na Tapadinha. Combina já com a malta do bairro.')]
    else: lista = NOITE if j['hora'] >= '20:00' else TARDE
    tit, corpo = lista[ordem(dia) % len(lista)]
    d = {'e': EQUIPAS[j['eq']][0], 'a': adversario(j['adv']), 'h': hora(j['hora'])}
    return {'t': tit, 'b': corpo.format(**d) + direto(jogos)}

# ---------- quando ----------
def devido(agora):
    """Devolve (slot, dia, jogos) se houver aviso a sair agora e ainda não tiver saído."""
    feitos = json.loads(ENVIADOS.read_text()) if ENVIADOS.exists() else {}
    hm, hoje = agora.strftime('%H:%M'), agora.date()
    if '18:40' <= hm < '22:00':
        dia = (hoje + dt.timedelta(days=1)).isoformat()
        js = [j for j in em_casa(dia) if j['hora'] < LIMITE]
        if js and f'vespera-{dia}' not in feitos: return 'vespera', dia, js
    if hm >= '13:40':
        dia = hoje.isoformat()
        corte = (agora + dt.timedelta(minutes=30)).strftime('%H:%M') if hm < '23:30' else '24:00'
        js = [j for j in em_casa(dia) if j['hora'] >= LIMITE and j['hora'] > corte]
        if js and f'dia-{dia}' not in feitos: return 'dia', dia, js
    return None

# ---------- inscrições ----------
def chaves():
    v = os.environ.get('CHAVES_AVISOS', '').strip()
    return json.loads(base64.b64decode(v)) if v else None

def abrir(c, rsa):
    from cryptography.hazmat.primitives import hashes
    from cryptography.hazmat.primitives.asymmetric import padding
    from cryptography.hazmat.primitives.ciphers.aead import AESGCM
    p = json.loads(c)
    b = lambda k: base64.b64decode(p[k])
    k = rsa.decrypt(b('k'), padding.OAEP(mgf=padding.MGF1(hashes.SHA256()), algorithm=hashes.SHA256(), label=None))
    return json.loads(AESGCM(k).decrypt(b('i'), b('d'), None))

def inscritos(ch):
    from cryptography.hazmat.primitives.serialization import load_pem_private_key
    rsa = load_pem_private_key(ch['rsa'].encode(), None)
    docs, tok = [], ''
    while True:
        q = {'pageSize': 300}
        if tok: q['pageToken'] = tok
        r = json.load(urllib.request.urlopen(FS + '?' + urllib.parse.urlencode(q), timeout=30))
        docs += r.get('documents', [])
        tok = r.get('nextPageToken')
        if not tok: break
    ult = {}
    for d in sorted(docs, key=lambda d: d['fields'].get('em', {}).get('timestampValue', '')):
        try:
            p = abrir(d['fields']['c']['stringValue'], rsa)
            u = urllib.parse.urlparse(p['s']['endpoint'])
            if u.scheme == 'https' and HOSTS.match(u.hostname or '') and isinstance(p['eq'], list): ult[p['s']['endpoint']] = p
        except Exception: continue  # lixo ou inscrição estragada
    return [p for p in ult.values() if p['eq']]

def enviar():
    ch, m = chaves(), json.loads(MSG.read_text())
    from pywebpush import webpush, WebPushException
    ok = falhas = fora = 0
    for p in inscritos(ch):
        if m['ensaio'] and not p.get('t'): continue
        js = [j for j in m['jogos'] if j['eq'] in p['eq']]
        if not js: fora += 1; continue
        corpo = mensagem(js, m['slot'], m['dia'], p.get('l', 'pt')) | {'g': f"{m['slot']}-{m['dia']}", 'u': SITE + '#hoje'}
        # Com direto agendado: o vídeo e a hora do jogo, para o toque abrir a transmissão enquanto o jogo está a dar.
        tv = next((j for j in js if j.get('video')), None)
        if tv: corpo |= {'v': tv['video'], 'i': int(dt.datetime.fromisoformat(f"{m['dia']}T{tv['hora']}").replace(tzinfo=LX).timestamp() * 1000),
                         'a': 'Watch live' if p.get('l') == 'en' else 'Ver em direto'}
        fim = dt.datetime.fromisoformat(f"{m['dia']}T{js[-1]['hora']}").replace(tzinfo=LX)
        ttl = max(600, min(86400, int((fim - dt.datetime.now(LX)).total_seconds())))
        try:
            webpush(p['s'], json.dumps(corpo, ensure_ascii=False), vapid_private_key=ch['vapid'], vapid_claims={'sub': 'mailto:atleticobasket@users.noreply.github.com'}, ttl=ttl, headers={'Urgency': 'high'}, timeout=20)
            ok += 1
        except WebPushException as e:
            falhas += 1; print('falhou:', getattr(e.response, 'status_code', '?'))
        except Exception as e:
            falhas += 1; print('falhou:', type(e).__name__)
    print(f'enviados {ok}, falhados {falhas}, sem equipa neste dia {fora}')

def main():
    cmd = sys.argv[1] if len(sys.argv) > 1 else 'ver'
    agora = dt.datetime.now(LX)
    if cmd == 'ver':
        dias = sorted({j['data'] for j in json.loads(JOGOS.read_text())['jogos'] if (j.get('data') or '') >= agora.date().isoformat()})
        for d in dias:
            js = em_casa(d)
            for slot, sel in (('vespera', [j for j in js if j['hora'] < LIMITE]), ('dia', [j for j in js if j['hora'] >= LIMITE])):
                if sel:
                    m = mensagem(sel, slot, d); print(f"{d} {slot:8} {m['t']}\n{'':20}{m['b']}")
        return
    if cmd == 'enviar': return enviar()
    if cmd == 'devido':
        r = devido(agora) if chaves() else None
        if r and not inscritos(chaves()): r = None
        print('sim' if r else 'nao'); return
    if cmd == 'preparar':
        if '--ensaio' in sys.argv:
            dia = sys.argv[sys.argv.index('--ensaio') + 1]
            js = em_casa(dia); tarde = [j for j in js if j['hora'] >= LIMITE]
            r = ('dia', dia, tarde) if tarde else ('vespera', dia, js) if js else None
        else:
            r = devido(agora)
        if not r: print('nao'); return
        slot, dia, js = r
        MSG.write_text(json.dumps({'slot': slot, 'dia': dia, 'jogos': js, 'ensaio': '--ensaio' in sys.argv}, ensure_ascii=False))
        if '--ensaio' not in sys.argv:
            f = json.loads(ENVIADOS.read_text()) if ENVIADOS.exists() else {}
            f[f'{slot}-{dia}'] = agora.strftime('%Y-%m-%d %H:%M')
            ENVIADOS.write_text(json.dumps(f, indent=1) + '\n')
        print('sim')

if __name__ == '__main__': main()
