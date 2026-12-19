{
/* ---------- dados ---------- */
const D = window.DADOS || {jogos: [], atualizado: ''};
const L = window.LOGOS || {};
const NOS = n => /^Atlético Clube Portugal/i.test(n || '');
const curto = n => NOS(n) ? (/ B$/.test(n.trim()) ? 'Atlético B' : 'Atlético') : (n || '').trim();
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c]));
/* Língua: português por defeito; inglês com a linguagem do basquetebol americano. */
let LANG = 'pt';
try { LANG = localStorage.getItem('acp-lang') || (/^pt/i.test(navigator.language || 'pt') ? 'pt' : 'en'); } catch (e) {}
const t = (pt, en) => LANG === 'en' ? en : pt;
const IOS = /iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
const dec = v => LANG === 'en' ? String(v) : String(v).replace('.', ',');
const LOC = () => LANG === 'en' ? 'en-US' : 'pt-PT';
const DOWS = {pt: ['dom', 'seg', 'ter', 'qua', 'qui', 'sex', 'sáb'], en: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']};
const DOWLS = {pt: ['domingo', 'segunda', 'terça', 'quarta', 'quinta', 'sexta', 'sábado'], en: ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']};
const MESS = {pt: ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez'], en: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']};
const dt = iso => { const [y, m, d] = iso.split('-').map(Number); return new Date(y, m - 1, d); };
const hoje = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
const dias = (a, b) => Math.round((dt(b) - dt(a)) / 864e5);
const fdata = iso => { const d = dt(iso); return {dow: DOWS[LANG][d.getDay()], dowl: DOWLS[LANG][d.getDay()], d: d.getDate(), mes: MESS[LANG][d.getMonth()]}; };

/* Frase de baixo dos stories: só estas (decisão do Gonçalo, 10/12/2026). */
const SITIO = 'atleticobasket.pt';
/* Endereço no fundo dos stories e story «A app»: feitos a 18/12/2026, desligados até o Gonçalo dar o ok. */
const NOVOS_STORIES = false;
const FRASES = [
  ['#sempreatletico  #ViverLutarVencer', '#sempreatletico  #ViverLutarVencer'],
  ['#sempreatletico', '#sempreatletico'],
  ['Vamos Atlético!', 'Let’s go Atlético!'],
  ['Força Atlético!', 'Atlético all day'],
  ['Somos Atlético', 'We are Atlético']
];
/* Filtro de palavrões (PT e EN) para os nomes e adversários que os delegados escrevem. */
const PAL_INTEIRAS = 'cu cus cona conas pila pilas pilinha pilinhas piça piças pissa coco cocos cocó rabo peido peidos mamas broche broches porra fdp pqp crl caga cagar cagão cagao bosta bostas vaca vacas corno cornos cabra cabrao cabroes chulo badalhoco sacana otario otaria idiota estupido estupida imbecil atrasado mongoloide macaco macacos bicha panasca puta putas putedo xixi xoxa ass arse tits dick dicks cock cocks cum pussy cunt cunts bitch bitches whore slut fag fags nigga nigger poop pee wanker twat'.split(' ');
const PAL_RAIZES = ['caralh', 'carago', 'fod', 'merd', 'punhet', 'paneleir', 'panasc', 'filhodaput', 'fuck', 'shit', 'asshole', 'bastard', 'retard', 'nigg', 'dildo', 'penis', 'vagin', 'piroca', 'colhao', 'colhoes'];
const normal = s => String(s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '')
  .replace(/0/g, 'o').replace(/[1!|]/g, 'i').replace(/3/g, 'e').replace(/[4@]/g, 'a').replace(/[5$]/g, 's').replace(/7/g, 't');
const PAL_SET = new Set(PAL_INTEIRAS.map(normal));
function palavrao(s) {
  const pals = normal(s).split(/[^a-z]+/).filter(Boolean), junto = pals.join('');
  if (pals.some(w => PAL_SET.has(w) || PAL_SET.has(w.replace(/(.)\1+/g, '$1')))) return true;
  return PAL_RAIZES.some(r => pals.some(w => w.startsWith(r) || w.replace(/(.)\1+/g, '$1').startsWith(r)) || (r.length >= 6 && junto.includes(r)));
}

const EQUIPAS = [
  {id: 'sen', nome: 'Seniores', en: 'Senior Team', liga: '1.ª Divisão e Taça de Portugal', ligaEn: '1st Division & Portuguese Cup', m: j => /1ª Divisão|Taça de Portugal|Seixalíada/.test(j.comp) || (/^Torneios de Apresentação$/.test(j.comp) && !/S23/.test(j.fase))},
  {id: 'b', nome: 'Seniores B', en: 'Senior B', liga: '2.ª Divisão', ligaEn: '2nd Division', m: j => /2ª Divisão/.test(j.comp)},
  {id: 's21', nome: 'Sub-21', en: 'U21', liga: 'Campeonato Manuel Campos', ligaEn: 'Manuel Campos U21 League', m: j => /Sub21|Sub-21/.test(j.comp) || /S23/.test(j.fase)},
  {id: 's18', nome: 'Sub-18', en: 'U18', liga: 'Distrital de Lisboa', ligaEn: 'Lisbon District League', m: j => /Sub[ -]?18/.test(j.comp)},
  {id: 's16', nome: 'Sub-16', en: 'U16', liga: 'Distrital de Lisboa', ligaEn: 'Lisbon District League', m: j => /Sub[ -]?16/.test(j.comp)},
  {id: 's14', nome: 'Sub-14', en: 'U14', liga: 'Distrital de Lisboa', ligaEn: 'Lisbon District League', m: j => /Sub[ -]?14/.test(j.comp)},
  {id: 'mini', nome: 'Minibasquete', en: 'Minis', liga: 'Sub-8 a Sub-12', ligaEn: 'U8 to U12', m: () => false}
];
EQUIPAS.forEach(e => { const pt = e.nome, lpt = e.liga;
  Object.defineProperty(e, 'nome', {get: () => t(pt, e.en)}); Object.defineProperty(e, 'liga', {get: () => t(lpt, e.ligaEn)}); });
const EQ = Object.fromEntries(EQUIPAS.map(e => [e.id, e]));
const compPt = j => j.comp.replace('Campeonato Distrital', 'Distrital').replace(' Masculinos', '').replace(' Masculina', '').replace('Campeonato Manuel Campos (Sub21Masculino)', 'Camp. Manuel Campos').replace('ª Divisão', '.ª Divisão');
const compCurta = j => { const c = compPt(j); if (LANG !== 'en') return c;
  return c.replace('1.ª Divisão', '1st Division').replace('2.ª Divisão', '2nd Division').replace('Taça de Portugal', 'Portuguese Cup')
    .replace(/Distrital Sub (\d+)/, 'Lisbon U$1 League').replace('Camp. Manuel Campos', 'Manuel Campos U21').replace(/Torneios de Apresentação.*/, 'Preseason')
    .replace(/ · lançado pelo delegado/, ' · posted by the club'); };
const POS_EN = {'Base': 'Guard', 'Extremo': 'Forward', 'Poste': 'Center', 'Extremo-poste': 'Power forward'};
const posTxt = p => LANG === 'en' ? (POS_EN[p] || p) : p;
const oficial = j => !/Apresentação|Seixalíada/.test(j.comp);

/* Resultados lançados: no link do clube ficam partilhados (só quem tem autorização lança);
   aberto como ficheiro no computador, fica em modo de ensaio, guardado só neste aparelho. */
const PARTILHADO = !!(window.claude && window.claude.use);
const QUERIA_LANCAR = location.hash === '#lancar';
let manual = [], DB = null, PODE = !PARTILHADO, MEU = null;
if (!PARTILHADO) { try { manual = JSON.parse(localStorage.getItem('acp-manual') || '[]'); } catch (e) { manual = []; } }
const guardaManual = () => { if (!PARTILHADO) try { localStorage.setItem('acp-manual', JSON.stringify(manual)); } catch (e) {} };
const nInt = v => (typeof v === 'number' && isFinite(v)) ? Math.max(0, Math.min(250, Math.round(v))) : null;
function limpo(id, d) {
  if (!d || !EQ[d.eq] || typeof d.data !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(d.data)) return null;
  const nos = nInt(d.nos), eles = nInt(d.eles);
  return {id, eq: d.eq, casa: !!d.casa, adv: String(d.adv || 'Adversário').slice(0, 40), data: d.data,
    hora: typeof d.hora === 'string' && /^\d{2}:\d{2}$/.test(d.hora) ? d.hora : null,
    nos: nos != null && eles != null ? nos : null, eles: nos != null && eles != null ? eles : null,
    per: Array.isArray(d.per) ? d.per.slice(0, 8).map(x => Array.isArray(x) ? [nInt(x[0]), nInt(x[1])] : []).filter(x => x[0] != null && x[1] != null) : []};
}
/* Plantel: nome próprio (mais a inicial do apelido, se houver dois iguais), número e posição.
   Só entra quem tem a autorização dos pais marcada. */
const POS = ['', 'Base', 'Extremo', 'Poste', 'Extremo-poste'];
let PLANTEL = {}, editPl = null, plAberto = false;
if (!PARTILHADO) { try { PLANTEL = JSON.parse(localStorage.getItem('acp-plantel') || '{}'); } catch (e) { PLANTEL = {}; } }
function nomeCurto(v) {
  const t = String(v || '').replace(/[^\p{L}\s'-]/gu, ' ').trim().split(/\s+/).filter(Boolean);
  if (!t.length) return '';
  const cap = w => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase();
  return (cap(t[0]) + (t[1] ? ' ' + t[1].charAt(0).toUpperCase() + '.' : '')).slice(0, 18);
}
function limpaPlantel(d) {
  if (!d || !Array.isArray(d.jogadores)) return [];
  return d.jogadores.slice(0, 30).map(j => ({nome: nomeCurto(j && j.nome), n: nInt(j && j.n) != null ? Math.min(99, nInt(j.n)) : null, pos: POS.includes(j && j.pos) ? j.pos : '', ok: !!(j && j.ok)}))
    .filter(j => j.nome && j.ok).sort((a, b) => (a.n ?? 999) - (b.n ?? 999));
}
function mostrarLancar(sim) {
  PODE = sim;
  document.querySelector('.tabs [data-v="lancar"]').hidden = !sim;
  document.querySelector('.tabs').classList.toggle('tres', !sim);
  if (!sim) editPl = null;
  if (!sim && $('v-lancar').classList.contains('on')) ir('hoje');
  if (G.length) renderEquipa();
}
if (PARTILHADO) {
  (async () => {
    const [db, u] = await Promise.all([window.claude.use('db').catch(() => null), window.claude.use('user').catch(() => null)]);
    DB = db;
    let pode = false;
    try { pode = !!(u && db && await u.canEdit()); } catch (e) {}
    try { MEU = u ? await u.id() : null; } catch (e) {}
    mostrarLancar(pode);
    if (pode && QUERIA_LANCAR && location.hash === '#hoje') ir('lancar');
    if (DB) DB.collection('plantel').onSnapshot(snap => {
      const novo = {};
      snap.docs.forEach(d => { if (EQ[d.id]) novo[d.id] = limpaPlantel(d.data()); });
      PLANTEL = novo; renderEquipa(); if ($('v-stories').classList.contains('on')) renderStudio();
    }, () => {});
    if (DB) DB.collection('resultados').onSnapshot(snap => {
      manual = snap.docs.map(d => limpo(d.id, d.data())).filter(Boolean);
      montar(); renderTudo();
    }, () => {});
  })();
}

let G = [];
/* Jogos ganhos em campo a que a Federação deu derrota de secretaria (20–0) e que o clube contestou.
   Enquanto a decisão não sai, a app conta-os como vitória e diz sempre que estão em disputa.
   nos / eles = resultado em campo (null quando não se sabe). adv = nome por extenso do adversário. */
const EM_DISPUTA = {'419480': {nos: 78, eles: 75, adv: 'Paço de Arcos'}};
function montar() {
  const fpb = D.jogos.map(j => {
    const g = {id: j.id, data: j.data, hora: j.hora, video: j.video, casa: j.casa, fora: j.fora, lc: j.logoCasa, lf: j.logoFora, pav: j.pavilhao, comp: j.competicao, fase: j.fase || '', pc: j.ptsCasa, pf: j.ptsFora, per: j.periodos || [], box: Array.isArray(j.box) ? j.box : null};
    g.eq = (EQUIPAS.find(e => e.m(g)) || EQ.sen).id;
    return g;
  });
  const man = manual.map(m => ({
    id: m.id, manual: true, data: m.data, hora: m.hora || null, eq: m.eq,
    casa: m.casa ? 'Atlético Clube Portugal' : m.adv, fora: m.casa ? m.adv : 'Atlético Clube Portugal',
    lc: m.casa ? 'emblema' : '', lf: m.casa ? '' : 'emblema', pav: m.casa ? 'Em casa' : 'Fora', comp: EQ[m.eq].nome + (m.eq === 'mini' ? '' : ' · lançado pelo delegado'), fase: '',
    pc: m.nos == null ? undefined : (m.casa ? m.nos : m.eles), pf: m.nos == null ? undefined : (m.casa ? m.eles : m.nos),
    per: (m.per || []).map(([a, b]) => m.casa ? [a, b] : [b, a])
  }));
  const tapados = new Set(man.map(m => m.eq + m.data));
  G = fpb.filter(g => !(g.data && tapados.has(g.eq + g.data))).concat(man);
  G.forEach(g => {
    const casa = NOS(g.casa);
    g.emCasa = casa;
    // a FPB dá «em casa» jogos marcados noutros pavilhões: só conta como casa o que é na Tapadinha
    g.tap = casa && (!!g.manual || /Tapadinha/i.test(g.pav || ''));
    g.adv = curto(casa ? g.fora : g.casa);
    g.lAdv = casa ? g.lf : g.lc;
    g.lNos = 'emblema';
    if (g.pc != null && g.pf != null) {
      g.nos = casa ? g.pc : g.pf; g.eles = casa ? g.pf : g.pc; g.win = g.nos > g.eles; g.jogado = true;
      g.q = (g.per || []).map(([a, b]) => casa ? [a, b] : [b, a]);
      // 20-0 é o resultado de secretaria (derrota ou vitória atribuída): conta no registo, não nos números de jogo
      g.atribuido = (g.pc === 20 && g.pf === 0) || (g.pc === 0 && g.pf === 20);
      if (g.atribuido) g.q = [];
      if (g.atribuido && !g.win && EM_DISPUTA[g.id]) { g.disputa = EM_DISPUTA[g.id]; g.win = true; }
    }
  });
  G.sort((a, b) => (a.data || '9999').localeCompare(b.data || '9999') || (a.hora || '').localeCompare(b.hora || ''));
}

const pavCurto = g => { if (g.manual) return ''; const v = String(g.pav || ''), i = v.lastIndexOf(','), p = (i > 0 ? v.slice(0, i) : v).trim();
  return /Tapadinha/i.test(p) ? 'Tapadinha' : p.replace(/^Pav(ilhão|\.)?\s*((Gimnodesportivo|Desportivo|Desp\.|Polidesportivo)\s*)?(d[aeo]s? )?/i, '').replace(/^Escola\b/i, 'Esc.').trim() || p; };
const pavStory = g => { const c = pavCurto(g); return c && /^Pav/i.test(String(g.pav || '')) && !/^Esc\./.test(c) ? 'Pav. ' + c : c; };
const jogados = eq => G.filter(g => g.jogado && (!eq || g.eq === eq));
const futuros = eq => G.filter(g => !g.jogado && g.data && g.data >= hoje() && (!eq || g.eq === eq));

function numeros(eq) {
  const j = jogados(eq).filter(oficial);
  const v = j.filter(g => g.win).length;
  let seq = 0; for (let i = j.length - 1; i >= 0 && j[i].win; i--) seq++;
  const todos = j;
  {
  const j = todos.filter(g => !g.atribuido);
  const pm = j.reduce((s, g) => s + g.nos, 0), ps = j.reduce((s, g) => s + g.eles, 0);
  const maior = j.filter(g => g.win).sort((a, b) => (b.nos - b.eles) - (a.nos - a.eles))[0];
  const maisPts = j.slice().sort((a, b) => b.nos - a.nos)[0];
  let melhorQ = null, qJ = 0, qG = 0;
  j.forEach(g => (g.q || []).forEach(([a, b], i) => { qJ++; if (a > b) qG++; if (!melhorQ || a > melhorQ.pts) melhorQ = {pts: a, contra: b, i, g}; }));
  const remontadas = j.filter(g => g.win && g.q && g.q.length >= 2 && (g.q[0][0] + g.q[1][0]) < (g.q[0][1] + g.q[1][1]));
  const casa = j.filter(g => g.tap), casaV = casa.filter(g => g.win).length;
  const nervos = j.filter(g => Math.abs(g.nos - g.eles) <= 5), nervosV = nervos.filter(g => g.win).length;
  return {j: todos, n: todos.length, v, d: todos.length - v, seq, pm, ps, med: j.length ? pm / j.length : 0, medS: j.length ? ps / j.length : 0, maior, maisPts, melhorQ, qJ, qG, remontadas, casaN: casa.length, casaV, nervos: nervos.length, nervosV, forma: todos.slice(-5)};
  }
}

/* ---------- interface ---------- */
const $ = id => document.getElementById(id);
const logoSrc = k => L[k] || '';
const toast = (t, ms) => { const e = $('toast'); e.textContent = t; e.classList.add('on'); clearTimeout(toast.t); toast.t = setTimeout(() => e.classList.remove('on'), ms || 2200); };

// no iPhone, o estado «a ser tocado» (:active) só funciona com um ouvinte de toque na página
document.addEventListener('touchstart', () => {}, {passive: true});

/* ---------- YouTube do clube: ver em direto e rever o jogo ----------
   A recolha liga cada jogo ao vídeo do canal (g.video). Nos Seniores na Tapadinha, que o clube costuma transmitir,
   no dia do jogo o botão aparece mesmo sem vídeo agendado e abre o direto do canal. */
const CANAL_YT = 'https://www.youtube.com/@atleticocp/live';
const ytUrl = g => g.video ? 'https://www.youtube.com/watch?v=' + encodeURIComponent(g.video) : CANAL_YT;
const daDireto = g => !g.jogado && !!g.data && g.data >= hoje() && (!!g.video || (g.data === hoje() && g.eq === 'sen' && g.tap && !g.manual));
const aDar = g => { if (g.jogado || g.data !== hoje() || !g.hora) return false; const [h, m] = g.hora.split(':').map(Number), d = new Date(), min = d.getHours() * 60 + d.getMinutes() - (h * 60 + m); return min >= -40 && min <= 150; };
const PLAY = '<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><circle cx="12" cy="12" r="11" fill="#e30613"/><path d="M10 7.8v8.4l6.6-4.2z" fill="#fff"/></svg>';
function tiraYT(g) {
  if (g.jogado && g.video) return `<a class="yt" target="_blank" rel="noopener" href="${ytUrl(g)}">${PLAY}<span>${t('Rever o jogo', 'Watch the replay')}</span><small>YouTube</small></a>`;
  if (daDireto(g)) return `<a class="yt${aDar(g) ? ' agora' : ''}" target="_blank" rel="noopener" href="${ytUrl(g)}">${aDar(g) ? '<i class="pt"></i>' : PLAY}<span>${aDar(g) ? t('A dar agora: ver em direto', 'Live now: watch') : t('Em direto no YouTube', 'Live on YouTube')}</span><small>${aDar(g) ? 'YouTube' : esc(g.hora || '')}</small></a>`;
  return '';
}
/* ---------- Mapa do pavilhão: nos jogos por jogar que não são na Tapadinha ----------
   Abre o Google Maps com o nome do pavilhão e a terra, tal como a Federação os dá. */
const PIN = '<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path d="M12 2a7 7 0 0 0-7 7c0 5.2 7 13 7 13s7-7.8 7-13a7 7 0 0 0-7-7z" fill="currentColor"/><circle cx="12" cy="9" r="2.6" fill="#fff"/></svg>';
/* Pavilhões que a Federação dá sem a terra: [nome, terra que se mostra, morada para o mapa (da página do recinto na FPB)] */
const TERRAS = [[/José Cardoso Pires/i, 'Santo António dos Cavaleiros', 'Rua Vergílio Ferreira, 2660-350 Santo António dos Cavaleiros']];
const terra = g => TERRAS.find(x => x[0].test(g.pav || ''));
const pavLongo = g => { const p = String(g.pav || '').replace(/[\s,]+$/, '').replace(/\s+/g, ' ').trim(), x = terra(g); return x && !p.includes(',') ? p + ', ' + x[1] : p; };
const mapaUrl = g => 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(terra(g) ? String(g.pav).replace(/[\s,]+$/, '') + ', ' + terra(g)[2] : pavLongo(g));
const temMapa = g => !g.jogado && !g.manual && !g.tap && !/Tapadinha/i.test(g.pav || '') && pavLongo(g).length > 3 && !(g.data && g.data < hoje());
const tiraMapa = g => temMapa(g) ? `<a class="yt mp" target="_blank" rel="noopener" href="${mapaUrl(g)}" aria-label="${esc(t('Abrir no mapa: ', 'Open in Maps: ') + pavLongo(g))}">${PIN}<span>${esc(pavLongo(g))}</span><small>${t('Mapa', 'Map')}</small></a>` : '';
function linha(g) {
  const atrasado = !g.jogado && g.data && g.data < hoje();
  const f = g.data && !atrasado ? fdata(g.data) : null;
  const eq = EQ[g.eq].nome;
  const x = t('×', 'vs'), quem = g.emCasa ? `Atlético ${x} ${esc(g.adv)}` : `${esc(g.adv)} ${x} Atlético`;
  let dir;
  if (g.disputa) { const dp = g.disputa, sabe = dp.nos != null && dp.eles != null; dir = `<div class="sc"${sabe ? '' : ' style="font-size:17px"'}>${sabe ? (g.emCasa ? `${dp.nos}–${dp.eles}` : `${dp.eles}–${dp.nos}`) : t('em campo', 'on court')}<small><span class="tag v">${t('V', 'W')}</span></small></div>`; }
  else if (g.jogado) dir = `<div class="sc">${g.pc}–${g.pf}<small><span class="tag ${g.win ? 'v' : 'dd'}">${g.win ? t('V', 'W') : t('D', 'L')}</span></small></div>`;
  else dir = `<div class="sc" style="font-size:18px">${g.hora ? esc(g.hora) : '—'}<small style="color:var(--mut)">${atrasado ? t('por jogar', 'postponed') : g.hora ? '' : t('hora a definir', 'tip-off TBD')}</small></div>`;
  const mp = tiraMapa(g), yt = mp ? tiraYT(g).replace('class="yt', 'class="yt mid') + mp : tiraYT(g);
  return `<div class="jg${g.jogado ? ' past' : ''}"><button class="row${g.jogado ? ' past' : ''}${yt ? ' tv' : ''}" type="button" data-g="${esc(g.id)}"><div class="d">${f ? `<i>${f.dow}</i><b>${f.d}</b><i>${f.mes}</i>` : t('<i>a</i><b>?</b><i>definir</i>', '<i>date</i><b>?</b><i>TBD</i>')}</div><div><div class="t">${quem}</div><div class="s"><span class="tag e">${esc(eq)}</span>${esc(compCurta(g))}${!g.jogado && !mp && pavCurto(g) ? ' · ' + esc(pavCurto(g)) : ''}${g.manual ? t(' · lançado pelo clube', ' · posted by the club') : ''}${g.disputa ? `<span class="dp">${t('Em disputa: ganhámos em campo, a Federação registou derrota de secretaria e o clube contestou', 'Under appeal: we won on the court, the federation recorded a forfeit loss and the club has appealed')}</span>` : g.atribuido ? (g.win ? t(' · vitória atribuída', ' · W by forfeit') : t(' · derrota atribuída, ganhámos em campo', ' · forfeit L, we won on the court')) : ''}${atrasado ? t(` · estava marcado para ${fdata(g.data).d} ${fdata(g.data).mes}`, ` · originally ${fdata(g.data).mes} ${fdata(g.data).d}`) : ''}</div></div>${dir}</button>${yt}</div>`;
}

/* ---------- patrocinador (ecrã inicial, por baixo do jogo em destaque) ---------- */
let patI = 0, patT = null;
function renderPat() {
  const box = $('patBox'); if (!box) return;
  const P = window.PATROCINIOS || {}, lista = (P.lista || []).filter(p => p && p.nome && (!p.ate || p.ate >= hoje()));
  clearInterval(patT); patT = null;
  if (!lista.length) {
    if (P.mostrarVazio === false) { box.innerHTML = ''; return; }
    const c = P.contacto ? (/^https?:/.test(P.contacto) ? P.contacto : 'mailto:' + P.contacto + '?subject=' + encodeURIComponent('Patrocinar a app do basquetebol do Atlético')) : '';
    const dentro = `<div class="ic" aria-hidden="true">+</div><div><div class="pk">${t('Patrocinador', 'Sponsor')}</div><div class="pn">${t('Este espaço pode ser da sua marca', 'Your brand here')}</div><div class="pf">${t('Vista por atletas e famílias do Atlético', 'Seen by Atlético players and families')}</div></div>${c ? `<span class="pg">${t('Saber mais', 'Learn more')}</span>` : ''}`;
    box.innerHTML = c ? `<a class="pat vazio" href="${esc(c)}">${dentro}</a>` : `<div class="pat vazio">${dentro}</div>`;
    return;
  }
  const p = lista[patI % lista.length], tag = p.url ? 'a' : 'div', attrs = p.url ? ` href="${esc(p.url)}" target="_blank" rel="noopener sponsored"` : '';
  box.innerHTML = p.faixa
    ? `<div class="patk">${t('Patrocinador', 'Sponsor')}</div><${tag} class="pat faixa"${attrs} aria-label="${esc(t('Patrocinador', 'Sponsor') + ': ' + p.nome)}"><img src="${esc(p.img)}" alt="${esc(p.nome)}"></${tag}>`
    : `<${tag} class="pat"${attrs}>${p.img ? `<img src="${esc(p.img)}" alt="">` : ''}<div><div class="pk">${t('Com o apoio de', 'Presented by')}</div><div class="pn">${esc(p.nome)}</div>${p.frase ? `<div class="pf">${esc(p.frase)}</div>` : ''}</div>${p.url ? `<span class="pg">${t('Visitar', 'Visit')}</span>` : ''}</${tag}>`;
  if (lista.length > 1) patT = setInterval(() => { patI++; renderPat(); }, 8000);
}

function renderHoje() {
  renderPat();
  const fut = futuros();
  const prox = fut[0];
  if (prox) {
    const f = fdata(prox.data), dd = dias(hoje(), prox.data);
    const quando = dd === 0 ? t('Hoje', prox.hora && prox.hora >= '18:00' ? 'Tonight' : 'Today') : dd === 1 ? t('Amanhã', 'Tomorrow') : t(`${f.dowl}, ${f.d} ${f.mes}`, `${f.dowl}, ${f.mes} ${f.d}`);
    const casaL = `<div><img src="${logoSrc('emblema')}" alt=""><div class="nm">Atlético</div></div>`;
    const advL = `<div>${prox.lAdv && L[prox.lAdv] ? `<img src="${L[prox.lAdv]}" alt="">` : '<div style="height:70px"></div>'}<div class="nm">${esc(prox.adv)}</div></div>`;
    $('nextBox').innerHTML = `<div class="next"><div class="k"><span>${t('Próximo jogo', 'Next up')} · ${esc(EQ[prox.eq].nome)}</span><span>${esc(compCurta(prox))}</span></div>
      <div class="vs">${prox.emCasa ? casaL + `<div class="mid">${esc(prox.hora || '--:--')}<small>${esc(quando)}</small></div>` + advL : advL + `<div class="mid">${esc(prox.hora || '--:--')}<small>${esc(quando)}</small></div>` + casaL}</div>
      <div class="w">${esc(prox.pav)}</div>
      <div class="acts"><button class="btn p" type="button" data-story="diajogo" data-g="${esc(prox.id)}">${t('Story do jogo', 'Game day story')}</button><a class="btn g" target="_blank" rel="noopener" href="${mapaUrl(prox)}">${t('Mapa', 'Directions')}</a>${daDireto(prox) ? `<a class="btn dir" target="_blank" rel="noopener" href="${ytUrl(prox)}"><i class="pt"></i>${t('Ver em direto', 'Watch live')}</a>` : ''}</div></div>`;
  } else $('nextBox').innerHTML = `<div class="empty">${t('Sem jogos marcados.', 'No games on the schedule.')}</div>`;
  const n = numeros(), eqs = new Set(jogados().map(g => g.eq)).size;
  $('clubNums').innerHTML = `<div class="st"><b>${n.v}</b><span>${t('vitórias', 'wins')}</span><small>${t(`em ${n.n} jogos oficiais`, `in ${n.n} official games`)}</small></div><div class="st"><b>${n.pm.toLocaleString(LOC())}</b><span>${t('pontos marcados', 'points scored')}</span><small>${t(`${eqs} equipas a jogar`, `${eqs} teams in action`)}</small></div><div class="st"><b>${numeros('sen').seq}</b><span>${t('seguidas', 'straight wins')}</span><small>${t('dos seniores', 'senior team streak')}</small></div>`;
  const sem = fut.filter(g => dias(hoje(), g.data) <= 7);
  $('semana').innerHTML = sem.length ? sem.map(linha).join('') : `<div class="empty">${t('Nada marcado para os próximos 7 dias.', 'Nothing on the schedule for the next 7 days.')}</div>`;
  $('ultimos').innerHTML = jogados().slice(-8).reverse().map(linha).join('');
}

let eqAtual = 'sen';
/* ---------- classificação (FPB: a série onde o Atlético está, em cada fase) ---------- */
const faseTxt = f => {
  const m = String(f || '').match(/^(\d+)ª Fase\s*-\s*(.+)$/);
  if (!m) return String(f || '');
  const g = m[2].match(/^F\d+G(\d+(?:-[A-Z])?)$/), s = m[2].match(/^Série (.+)$/);
  const grupo = g ? t(`Grupo ${g[1]}`, `Group ${g[1]}`) : s ? t(`Série ${s[1]}`, `Group ${s[1]}`) : m[2];
  return t(`${m[1]}.ª Fase · ${grupo}`, `Round ${m[1]} · ${grupo}`);
};
const clasDe = eq => (D.classificacoes || []).filter(c => c && Array.isArray(c.linhas) && c.linhas.length && (EQUIPAS.find(e => e.m({comp: c.comp || '', fase: ''})) || {}).id === eq);
const ordinal = n => LANG === 'en' ? n + (n % 100 >= 11 && n % 100 <= 13 ? 'th' : ['th', 'st', 'nd', 'rd'][n % 10] || 'th') : `${n}.º`;
function tabelaClas(c) {
  const th = (pt, en, tit, titEn) => `<th scope="col" title="${t(tit, titEn)}">${t(pt, en)}</th>`;
  return `<table class="clas"><thead><tr><th scope="col" colspan="3"><span class="sr">${t('Equipa', 'Team')}</span></th>${th('J', 'GP', 'Jogos', 'Games played')}${th('V', 'W', 'Vitórias', 'Wins')}${th('D', 'L', 'Derrotas', 'Losses')}${th('+/−', '+/−', 'Diferença de pontos', 'Point differential')}${th('Pts', 'Pts', 'Pontos', 'Points')}</tr></thead><tbody>`
    + c.linhas.map(l => { const k = l.nos ? 'emblema' : l.logo;
      return `<tr${l.nos ? ' class="nos"' : ''}><td class="p">${esc(l.p)}</td><td class="l">${logoSrc(k) ? `<img src="${logoSrc(k)}" alt="" loading="lazy">` : ''}</td><th scope="row" class="n">${esc(l.nos ? curto(l.nome) : l.nome)}</th><td>${esc(l.j)}</td><td>${esc(l.v)}</td><td>${esc(l.d)}</td><td>${l.dif > 0 ? '+' : ''}${esc(l.dif)}</td><td class="pts">${esc(l.pts)}</td></tr>`; }).join('')
    + '</tbody></table>';
}
const disputas = eq => G.filter(g => g.disputa && g.eq === eq);
// A tabela é a da Federação, tal como ela a publica; a nota diz o que muda se a decisão for revertida.
function notaDisputa(eq, c) {
  const js = disputas(eq).filter(g => (g.fase || '') === (c.fase || '')), nos = c.linhas.find(l => l.nos);
  if (!js.length || !nos) return '';
  const v = nos.v + js.length, d = Math.max(0, nos.d - js.length), adv = js.map(g => g.disputa.adv).join(', ');
  return `<div class="clnota dp">${t(`Esta tabela conta uma derrota de secretaria com o ${adv} que o clube contestou. Em campo, o Atlético ganhou. Se a decisão for revertida, fica com ${d ? `${v} vitórias e ${d} derrotas` : `${v} vitórias em ${nos.j} jogos`}.`,
    `This table includes a forfeit loss to ${adv} that the club has appealed. Atlético won on the court. If the ruling is overturned, the record becomes ${v}–${d}.`)}</div>`;
}
function htmlClas(eq) {
  const cs = clasDe(eq);
  if (!cs.length) return '';
  const atual = cs[cs.length - 1], antes = cs.slice(0, -1).reverse();
  return `<h2>${t('Classificação', 'Standings')} <small class="fase">${esc(faseTxt(atual.fase))}</small></h2>${tabelaClas(atual)}${notaDisputa(eq, atual)}`
    + antes.map(c => `<details class="clant"${notaDisputa(eq, c) ? ' open' : ''}><summary>${esc(faseTxt(c.fase))}</summary>${tabelaClas(c)}${notaDisputa(eq, c)}</details>`).join('')
    + `<div class="clnota">${t('Vitória vale 2 pontos, derrota 1. Classificação da FPB.', '2 points for a win, 1 for a loss. Source: Portuguese Basketball Federation.')}</div>`;
}
function renderEquipa() {
  $('teamChips').innerHTML = EQUIPAS.map(e => `<button class="chip ${e.id === eqAtual ? 'on' : ''}" type="button" role="tab" aria-selected="${e.id === eqAtual}" data-eq="${e.id}">${esc(e.nome)}</button>`).join('');
  const e = EQ[eqAtual], n = numeros(eqAtual);
  const todos = G.filter(g => g.eq === eqAtual);
  const forma = n.forma.map(g => `<i class="${g.win ? 'v' : 'd'}" title="${esc(g.disputa ? g.disputa.adv + (g.disputa.nos != null ? ' ' + g.disputa.nos + '–' + g.disputa.eles : '') + t(': vitória em campo, em disputa', ': won on the court, under appeal') : g.adv + ' ' + g.nos + '–' + g.eles)}">${g.win ? t('V', 'W') : t('D', 'L')}</i>`).join('');
  let h = `<div class="team"><div><h3>${esc(e.nome)}</h3><div class="sub">${esc(e.liga)}</div></div><div class="rec">${n.v}–${n.d}<small>${t('vitórias–derrotas', 'W–L record')}</small></div>${n.n ? `<div class="form">${t('Últimos jogos', 'Last 5')} ${forma}</div>` : ''}</div>`;
  disputas(eqAtual).forEach(g => { const f = fdata(g.data); h += `<div class="dpbox"><b>${t('1 vitória em disputa', '1 win under appeal')}</b>${t(`Ganhámos em campo ao ${g.disputa.adv}${g.disputa.nos != null ? ` por ${g.disputa.nos}–${g.disputa.eles}` : ''}, a ${f.d} ${f.mes}. A Federação registou derrota de secretaria (20–0) e o clube contestou. Enquanto não há decisão, a app conta o jogo como vitória.`, `We beat ${g.disputa.adv}${g.disputa.nos != null ? ` ${g.disputa.nos}–${g.disputa.eles}` : ''} on the court on ${f.mes} ${f.d}. The federation recorded a 20–0 forfeit loss and the club has appealed. Until there’s a ruling, the app counts it as a win.`)}</div>`; });
  if (n.n) {
    const tiles = [];
    const cl = clasDe(eqAtual).slice(-1)[0], nos = cl && cl.linhas.find(l => l.nos);
    if (nos) tiles.push([ordinal(nos.p), t('na classificação', 'in the standings'), faseTxt(cl.fase)]);
    if (n.d === 0) tiles.push([t('Invictos', 'Undefeated'), t(`${n.v} jogos sem perder`, `${n.v}-0 start`), t('a época toda', 'perfect season so far')]);
    else if (n.seq >= 2) tiles.push([n.seq, t('vitórias seguidas', 'straight wins'), t('sequência atual', 'and counting')]);
    tiles.push([dec(n.med.toFixed(1)), t('pontos por jogo', 'points per game'), t(`sofremos ${dec(n.medS.toFixed(1))}`, `allowing ${dec(n.medS.toFixed(1))}`)]);
    if (n.maior) tiles.push([`+${n.maior.nos - n.maior.eles}`, t('maior vitória', 'biggest blowout'), t(`${n.maior.nos}–${n.maior.eles} ao ${n.maior.adv}`, `${n.maior.nos}–${n.maior.eles} vs ${n.maior.adv}`)]);
    if (n.maisPts) tiles.push([n.maisPts.nos, t('recorde de pontos', 'season high'), t(`frente ao ${n.maisPts.adv}`, `vs ${n.maisPts.adv}`)]);
    if (n.melhorQ) tiles.push([n.melhorQ.pts, t('pontos num período', 'points in a quarter'), t(`${n.melhorQ.i + 1}.º período ao ${n.melhorQ.g.adv}`, `Q${n.melhorQ.i + 1} vs ${n.melhorQ.g.adv}`)]);
    if (n.qJ) tiles.push([`${Math.round(n.qG / n.qJ * 100)}%`, t('períodos ganhos', 'quarters won'), t(`${n.qG} de ${n.qJ}`, `${n.qG} of ${n.qJ}`)]);
    if (n.remontadas.length) tiles.push([n.remontadas.length, n.remontadas.length === 1 ? t('reviravolta', 'comeback win') : t('reviravoltas', 'comeback wins'), t('a perder ao intervalo e ganhámos', 'down at the half, won it anyway')]);
    const mm = plantelDe(eqAtual).lista.filter(j => j.st && j.st.j).sort((a, b) => b.st.pts - a.st.pts)[0];
    if (mm) tiles.push([umaCasa(mm.st.pts / mm.st.j), t(`pontos por jogo de ${mm.nome}`, `PPG for ${mm.nome}`), t(`melhor marcador, ${mm.st.pts} na época`, `leading scorer, ${mm.st.pts} on the season`)]);
    if (n.casaN) tiles.push([`${n.casaV}–${n.casaN - n.casaV}`, t('em casa', 'at home'), t('na Tapadinha', 'at Tapadinha')]);
    if (n.nervos) tiles.push([`${n.nervosV}–${n.nervos - n.nervosV}`, t('finais de nervos', 'in clutch games'), t('jogos decididos por 5 ou menos', 'decided by 5 or fewer')]);
    h += `<div class="stats">${tiles.map(t => `<div class="st"><b>${esc(t[0])}</b><span>${esc(t[1])}</span><small>${esc(t[2])}</small></div>`).join('')}</div>`;
    h += `<div class="acts" style="display:flex;gap:8px;margin-top:10px;flex-wrap:wrap"><button class="btn b" type="button" data-story="epoca" data-eq="${eqAtual}">${t('Story da época', 'Season story')}</button><button class="btn" type="button" data-story="numeros" data-eq="${eqAtual}">${t('Story dos números', 'Stats story')}</button></div>`;
  }
  h += htmlClas(eqAtual);
  h += htmlPlantel();
  const fut = todos.filter(g => !g.jogado && g.data && g.data >= hoje()).concat(todos.filter(g => !g.jogado && (!g.data || g.data < hoje()))), pas = todos.filter(g => g.jogado).reverse();
  h += `<h2>${t('Próximos jogos', 'Upcoming games')}</h2>${fut.length ? fut.map(linha).join('') : `<div class="empty">${eqAtual === 'mini' ? t('O minibasquete não aparece na FPB: os jogos lançam-se no separador Lançar.', 'Mini basketball games aren’t on the federation site, so the club posts them here.') : t('Sem jogos marcados.', 'No games on the schedule.')}</div>`}`;
  h += `<h2>${t('Resultados', 'Scores')}</h2>${pas.length ? pas.map(linha).join('') : `<div class="empty">${t('Ainda sem resultados.', 'No final scores yet.')}</div>`}`;
  $('teamBox').innerHTML = h;
}

/* ---------- stories ---------- */
const MODELOS = [
  {id: 'vitoria', t: 'Vitória', te: 'Final score', s: 'resultado de um jogo', se: 'game result', jogo: 'jogado'},
  {id: 'diajogo', t: 'Dia de jogo', te: 'Game day', s: 'hora e pavilhão', se: 'tip-off and gym', jogo: 'futuro'},
  {id: 'contagem', t: 'Contagem', te: 'Countdown', s: 'faltam X dias', se: 'X days to go', jogo: 'futuro'},
  {id: 'epoca', t: 'A nossa época', te: 'Our season', s: 'registo e forma', se: 'record and last 5', jogo: null},
  {id: 'numeros', t: 'Números', te: 'By the numbers', s: 'os recordes da equipa', se: 'team highs', jogo: null},
  {id: 'jogador', t: 'Cartão de jogador', te: 'Player card', s: 'nome, número, foto', se: 'name, number, photo', jogo: 'opcional'},
  {id: 'semana', t: 'Fim de semana', te: 'This weekend', s: 'todos os jogos do clube', se: 'every game, every team', jogo: null},
  {id: 'app', t: 'A app', te: 'The app', s: 'convida a malta a instalar', se: 'get people to install it', jogo: null}
].filter(m => NOVOS_STORIES || m.id !== 'app');
const FUNDOS = [{id: 'azul', c: '#1f4fbf'}, {id: 'noite', c: '#0b1633'}, {id: 'amarelo', c: '#ffd100'}, {id: 'vermelho', c: '#e30613'}];
const S = {eq: 'sen', modelo: 'vitoria', jogo: null, fundo: 'azul', foto: null};
const cv = $('cv'), ctx = cv.getContext('2d');
const W = 1080, H = 1920;
const IMG = {};
const img = k => { if (!k || !L[k]) return null; if (!IMG[k]) { IMG[k] = new Image(); IMG[k].onload = () => desenhar(); IMG[k].src = L[k]; } return IMG[k].complete && IMG[k].naturalWidth ? IMG[k] : null; };

function opcoesJogo() {
  const m = MODELOS.find(x => x.id === S.modelo);
  $('fGame').hidden = !m.jogo;
  $('fPlayer').hidden = S.modelo !== 'jogador';
  const pl = plantelDe(S.eq).lista;
  // Equipas sem plantel na app (formação): escreve-se o nome, com o filtro de palavrões.
  const livre = !pl.length;
  $('pDe').hidden = livre; $('pEsc').hidden = !livre;
  $('pEsc').placeholder = t('Primeiro nome', 'First name');
  if (livre) $('pNome').value = palavrao($('pEsc').value) ? '' : $('pEsc').value.trim();
  else if ($('pNome').value && !pl.some(j => j.nome === $('pNome').value)) $('pNome').value = '';
  $('semPlantel').hidden = !livre;
  $('nomeMau').hidden = !(livre && palavrao($('pEsc').value));
  $('pDe').innerHTML = `<option value="">${t('Sem nome (só o número)', 'No name (number only)')}</option>` + pl.map((j, i) => `<option value="${i}" ${j.nome === $('pNome').value ? 'selected' : ''}>${j.n != null ? '#' + j.n + ' ' : ''}${esc(j.nome)}</option>`).join('');
  if (!m.jogo) return;
  let lista = m.jogo === 'futuro' ? futuros(S.eq) : jogados(S.eq).filter(g => !g.atribuido).reverse();
  if (m.jogo === 'opcional') lista = jogados(S.eq).filter(g => !g.atribuido).reverse();
  const op = lista.map(g => { const f = g.data ? fdata(g.data) : null; return `<option value="${esc(g.id)}">${f ? t(`${f.dow} ${f.d} ${f.mes}`, `${f.dow}, ${f.mes} ${f.d}`) : t('a definir', 'TBD')} · ${g.emCasa ? 'vs' : t('em', '@')} ${esc(g.adv)}${g.jogado ? ` · ${g.nos}–${g.eles}` : ''}</option>`; });
  if (m.jogo === 'opcional') op.unshift(`<option value="">${t('Sem jogo', 'No game')}</option>`);
  $('sGame').innerHTML = op.join('') || `<option value="">${t('Sem jogos para este modelo', 'No games for this template')}</option>`;
  if (S.jogo && lista.some(g => g.id === S.jogo)) $('sGame').value = S.jogo;
  else S.jogo = $('sGame').value || null;
}

function renderStudio() {
  $('sTeam').innerHTML = EQUIPAS.map(e => `<option value="${e.id}">${esc(e.nome)}</option>`).join('');
  $('sTeam').value = S.eq;
  $('models').innerHTML = MODELOS.map(m => `<button type="button" class="${m.id === S.modelo ? 'on' : ''}" data-m="${m.id}"><b>${esc(t(m.t, m.te))}</b><small>${esc(t(m.s, m.se))}</small></button>`).join('');
  $('bgs').innerHTML = FUNDOS.map(f => `<button type="button" aria-label="Fundo ${f.id}" class="${f.id === S.fundo && !S.foto ? 'on' : ''}" data-bg="${f.id}" style="background:${f.c}"></button>`).join('');
  $('semFoto').hidden = !S.foto;
  $('semFoto').textContent = eVideo() ? t('Tirar o vídeo', 'Remove video') : t('Tirar a foto', 'Remove photo');
  $('dl').textContent = IOS ? t('Guardar nas Fotos', 'Save to Photos') : eVideo() ? t('Descarregar vídeo', 'Download video') : t('Descarregar', 'Download');
  opcoesJogo();
  desenhar();
}

const PAL = {
  azul: {bg: '#1f4fbf', bg2: '#0b1633', fg: '#fff', mut: '#c9d4f2', acc: '#ffd100', box: 'rgba(255,255,255,.12)'},
  noite: {bg: '#0b1633', bg2: '#050a1a', fg: '#fff', mut: '#aab6d6', acc: '#ffd100', box: 'rgba(255,255,255,.1)'},
  amarelo: {bg: '#ffd100', bg2: '#ffb400', fg: '#0b1633', mut: '#3b4360', acc: '#1f4fbf', box: 'rgba(11,22,51,.1)'},
  vermelho: {bg: '#e30613', bg2: '#8f0410', fg: '#fff', mut: '#ffd3d6', acc: '#ffd100', box: 'rgba(255,255,255,.14)'},
  foto: {bg: '#0b1633', bg2: '#0b1633', fg: '#fff', mut: '#e1e7f7', acc: '#ffd100', box: 'rgba(11,22,51,.55)'}
};
const P = () => PAL[S.foto ? 'foto' : S.fundo];

function fit(t, max, size, fam = 'Anton', peso = '') {
  let s = size;
  do { ctx.font = `${peso} ${s}px ${fam}, Impact, sans-serif`; s -= 4; } while (ctx.measureText(t).width > max && s > 20);
  return s + 4;
}
function txt(t, x, y, size, {fam = 'Anton', peso = '', cor = P().fg, al = 'center', max = W - 140} = {}) {
  fit(t, max, size, fam, peso);
  ctx.fillStyle = cor; ctx.textAlign = al; ctx.textBaseline = 'alphabetic';
  ctx.fillText(t, x, y);
}
function rr(x, y, w, h, r, cor) { ctx.beginPath(); ctx.roundRect(x, y, w, h, r); ctx.fillStyle = cor; ctx.fill(); }
function logo(k, cx, cy, s) {
  const im = img(k);
  if (im) { const r = Math.min(s / im.naturalWidth, s / im.naturalHeight); ctx.drawImage(im, cx - im.naturalWidth * r / 2, cy - im.naturalHeight * r / 2, im.naturalWidth * r, im.naturalHeight * r); }
  else { ctx.beginPath(); ctx.arc(cx, cy, s * .42, 0, 7); ctx.fillStyle = P().box; ctx.fill(); }
}

function fundo() {
  const p = P();
  if (S.foto) {
    const im = S.foto, iw = im.videoWidth || im.naturalWidth, ih = im.videoHeight || im.naturalHeight, r = Math.max(W / iw, H / ih);
    ctx.drawImage(im, (W - iw * r) / 2, (H - ih * r) / 2, iw * r, ih * r);
    const g = ctx.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, 'rgba(11,22,51,.78)'); g.addColorStop(.32, 'rgba(11,22,51,.15)'); g.addColorStop(.55, 'rgba(11,22,51,.35)'); g.addColorStop(1, 'rgba(11,22,51,.92)');
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  } else {
    const g = ctx.createLinearGradient(0, 0, W, H);
    g.addColorStop(0, p.bg); g.addColorStop(1, p.bg2);
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    ctx.save(); ctx.globalAlpha = S.fundo === 'amarelo' ? .1 : .07; ctx.strokeStyle = p.fg; ctx.lineWidth = 10;
    ctx.beginPath(); ctx.arc(W / 2, H * .55, 380, 0, 7); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(0, H * .55); ctx.lineTo(W, H * .55); ctx.stroke();
    ctx.beginPath(); ctx.arc(W / 2, H + 200, 760, Math.PI, 0); ctx.stroke();
    ctx.restore();
  }
  // faixas do emblema, em diagonal
  ctx.save(); ctx.translate(W, 0); ctx.rotate(Math.PI / 4.6);
  [['#ffd100', 0], ['#e30613', 46], ['#1f4fbf', 92]].forEach(([c, o]) => { ctx.fillStyle = c; ctx.fillRect(-2000, 90 + o, 4000, 40); });
  ctx.restore();
  if (S.fundo === 'azul' && !S.foto) { ctx.save(); ctx.translate(W, 0); ctx.rotate(Math.PI / 4.6); ctx.fillStyle = '#163a8f'; ctx.fillRect(-2000, 182, 4000, 40); ctx.restore(); }
}
function topo(lbl) {
  logo('emblema', 140, 170, 170);
  txt('ATLÉTICO CP', 250, 160, 54, {al: 'left', max: 560});
  txt(lbl.toUpperCase(), 252, 214, 38, {fam: 'Barlow Condensed', peso: '800', cor: P().acc, al: 'left', max: 560});
}
function base(extra) {
  const p = P();
  const fr = FRASES[+$('sMsg').value] || FRASES[0], msg = t(fr[0], fr[1]);
  const sobe = NOVOS_STORIES ? 26 : 0;
  if (extra) txt(extra, W / 2, H - 200 - sobe + (sobe ? 2 : 0), 36, {fam: 'Barlow', peso: '600', cor: p.mut});
  txt(msg, W / 2, H - 130 - sobe - (sobe ? 2 : 0), 44, {fam: 'Barlow Condensed', peso: '800'});
  if (!NOVOS_STORIES) return faixa();
  // o endereço da app, com o emblema: cada story partilhado leva quem o vê até cá
  ctx.font = '600 30px Barlow, sans-serif'; const wa = ctx.measureText(SITIO).width, xa = (W - wa - 50) / 2;
  logo('emblema', xa + 18, H - 97, 40);
  txt(SITIO, xa + 50, H - 86, 30, {fam: 'Barlow', peso: '600', cor: p.mut, al: 'left'});
  faixa();
}
function faixa() { const y = H - 60; [['#ffd100', 0], ['#e30613', 1], ['#1f4fbf', 2]].forEach(([c, i]) => { ctx.fillStyle = c; ctx.fillRect(i * W / 3, y, W / 3 + 1, 60); }); }
function eqLbl(g) { return EQ[g ? g.eq : S.eq].nome; }
function quando(g) { if (!g.data) return t('Data a definir', 'Date TBD'); const f = fdata(g.data); return t(`${f.dowl}, ${f.d} ${f.mes}`, `${f.dowl}, ${f.mes} ${f.d}`); }
function placar(g, y) {
  const p = P();
  const linhas = [[g.emCasa ? 'Atlético' : g.adv, g.emCasa ? 'emblema' : g.lAdv, g.emCasa ? g.nos : g.eles, g.emCasa], [g.emCasa ? g.adv : 'Atlético', g.emCasa ? g.lAdv : 'emblema', g.emCasa ? g.eles : g.nos, !g.emCasa]];
  linhas.forEach(([nome, lg, pts, nosso], i) => {
    const yy = y + i * 230;
    rr(70, yy, W - 140, 200, 36, nosso ? p.acc : p.box);
    const fg = nosso ? (p.acc === '#ffd100' ? '#0b1633' : '#fff') : p.fg;
    logo(lg, 180, yy + 100, 140);
    txt(nome, 280, yy + 122, 58, {fam: 'Barlow Condensed', peso: '800', cor: fg, al: 'left', max: 470});
    txt(String(pts), W - 120, yy + 150, 150, {cor: fg, al: 'right', max: 280});
  });
}
function periodos(g, y) {
  if (!g.q || !g.q.length) return y;
  const p = P(), n = g.q.length, gap = 20, w = (W - 140 - gap * (n - 1)) / n;
  g.q.forEach(([a, b], i) => {
    const x = 70 + i * (w + gap), ganho = a > b;
    rr(x, y, w, 150, 26, ganho ? p.fg : p.box);
    const c = ganho ? (S.fundo === 'amarelo' && !S.foto ? '#ffd100' : '#0b1633') : p.fg;
    txt(i < 4 ? t(`${i + 1}.º PERÍODO`, `Q${i + 1}`) : t('PROLONG.', 'OT'), x + w / 2, y + 48, 26, {fam: 'Barlow Condensed', peso: '800', cor: c, max: w - 20});
    txt(`${a}–${b}`, x + w / 2, y + 122, 62, {cor: c, max: w - 20});
  });
  return y + 190;
}

const DESENHO = {
  vitoria() {
    const g = G.find(x => x.id === S.jogo);
    topo(eqLbl(g));
    if (!g) { txt(t('SEM RESULTADO', 'NO SCORE YET'), W / 2, 900, 120); txt(t('Escolhe uma equipa com jogos', 'Pick a team with games'), W / 2, 980, 44, {fam: 'Barlow', peso: '600'}); return base(); }
    const p = P();
    const titulo = g.win ? t('VITÓRIA', 'GOT THE W') : t('JOGO FEITO', 'FINAL');
    txt(titulo, W / 2, 620, g.win ? 260 : 200, {max: W - 120});
    const dif = g.nos - g.eles;
    txt(g.win ? (dif >= 20 ? t(`+${dif} PONTOS DE DIFERENÇA`, `${dif}-POINT BLOWOUT`) : dif <= 5 ? t('GANHO NO SUFOCO', 'CLUTCH W') : t(`+${dif} NO MARCADOR`, `WON BY ${dif}`)) : t('CABEÇA ERGUIDA', 'HEADS HIGH. ON TO THE NEXT.'), W / 2, 715, 58, {fam: 'Barlow Condensed', peso: '800', cor: p.acc});
    placar(g, 820);
    let y = periodos(g, 1340) + 40;
    let frase = '';
    if (g.win && g.q && g.q.length >= 2 && g.q[0][0] + g.q[1][0] < g.q[0][1] + g.q[1][1]) frase = t('A perder ao intervalo. Reviravolta!', 'Down at the half. Comeback W!');
    else if (!g.win && g.q) { const qi = g.q.findIndex(([a, b]) => a > b); frase = qi >= 0 ? t(`Ganhámos o ${qi + 1}.º período ${g.q[qi][0]}–${g.q[qi][1]}. Para a semana há mais.`, `Won Q${qi + 1} ${g.q[qi][0]}–${g.q[qi][1]}. Back at it next week.`) : t('Para a semana há mais.', 'Back at it next week.'); }
    if (!frase && g.q && g.q.length) { const qg = g.q.filter(([a, b]) => a > b).length; frase = qg === g.q.length ? t(`Ganhámos os ${qg} períodos`, `Won all ${qg} quarters`) : t(`Ganhámos ${qg} de ${g.q.length} períodos`, `Won ${qg} of ${g.q.length} quarters`); }
    const top0 = (g.box || []).some(b => b.pts > 0);
    if (frase) txt(frase, W / 2, y + (top0 ? 12 : 30), 46, {fam: 'Barlow', peso: '700'});
    const top = (g.box || []).slice().sort((a, b) => b.pts - a.pts)[0];
    if (top && top.pts > 0) txt(t(`Melhor marcador: ${top.nome}, ${top.pts} pontos`, `Leading scorer: ${top.nome}, ${top.pts} PTS`).toUpperCase(), W / 2, y + (frase ? 66 : 30), 38, {fam: 'Barlow Condensed', peso: '800', cor: p.acc});
    base(`${compCurta(g)} · ${quando(g)}`);
  },
  diajogo() {
    const g = G.find(x => x.id === S.jogo);
    topo(eqLbl(g));
    if (!g) { txt(t('SEM JOGOS', 'NO GAMES'), W / 2, 900, 140); return base(); }
    const p = P(), dd = g.data ? dias(hoje(), g.data) : 99;
    txt(dd === 0 ? t('DIA DE JOGO', 'GAME DAY') : dd === 1 ? t('AMANHÃ HÁ JOGO', 'GAME TOMORROW') : t('PRÓXIMO JOGO', 'NEXT UP'), W / 2, 520, 170, {max: W - 120});
    txt(compCurta(g).toUpperCase(), W / 2, 600, 46, {fam: 'Barlow Condensed', peso: '800', cor: p.acc});
    const a = g.emCasa ? ['emblema', 'Atlético'] : [g.lAdv, g.adv], b = g.emCasa ? [g.lAdv, g.adv] : ['emblema', 'Atlético'];
    logo(a[0], 280, 850, 300); logo(b[0], W - 280, 850, 300);
    txt('VS', W / 2, 880, 110, {cor: p.acc});
    txt(a[1], 280, 1070, 50, {fam: 'Barlow Condensed', peso: '800', max: 420}); txt(b[1], W - 280, 1070, 50, {fam: 'Barlow Condensed', peso: '800', max: 420});
    rr(70, 1150, W - 140, 330, 40, p.box);
    const f = g.data ? fdata(g.data) : null;
    txt(f ? t(`${f.dow} ${f.d} ${f.mes}`, `${f.dow} ${f.mes} ${f.d}`).toUpperCase() : t('DATA A DEFINIR', 'DATE TBD'), W / 2, 1270, 96, {max: W - 200});
    txt(g.hora || t('HORA A DEFINIR', 'TIP-OFF TBD'), W / 2, 1410, g.hora ? 140 : 80, {cor: p.acc});
    txt(g.pav, W / 2, 1560, 40, {fam: 'Barlow', peso: '600', cor: p.mut});
    txt(g.emCasa ? t('Venham apoiar!', 'Pack the gym!') : t('Vamos com tudo!', 'Road game. Let’s get it!'), W / 2, 1640, 64, {fam: 'Barlow Condensed', peso: '800'});
    base();
  },
  contagem() {
    const g = G.find(x => x.id === S.jogo);
    topo(eqLbl(g));
    if (!g || !g.data) { txt(t('SEM DATA', 'DATE TBD'), W / 2, 900, 140); return base(); }
    const p = P(), dd = dias(hoje(), g.data);
    txt(dd <= 0 ? t('É HOJE', 'IT’S GAME DAY') : t('FALTAM', 'TIP-OFF IN'), W / 2, 560, 150);
    if (dd > 0) { txt(String(dd), W / 2, 1010, 520, {cor: p.acc}); txt(dd === 1 ? t('DIA', 'DAY') : t('DIAS', 'DAYS'), W / 2, 1150, 150); }
    else txt(g.hora || '', W / 2, 980, 300, {cor: p.acc});
    logo(g.lAdv, W / 2 - 160, 1360, 150); logo('emblema', W / 2 + 160, 1360, 150);
    txt(`${g.emCasa ? 'Atlético × ' + g.adv : g.adv + ' × Atlético'}`, W / 2, 1530, 54, {fam: 'Barlow Condensed', peso: '800'});
    txt(`${quando(g)}${g.hora ? ' · ' + g.hora : ''}`, W / 2, 1600, 42, {fam: 'Barlow', peso: '600', cor: p.mut});
    base();
  },
  epoca() {
    topo(eqLbl());
    const n = numeros(S.eq), p = P();
    const tit = n.n === 0 ? t('A COMEÇAR', 'SEASON TIP-OFF') : n.d === 0 ? t('INVICTOS', 'UNDEFEATED') : n.seq >= 2 ? t(`${n.seq} SEGUIDAS`, `${n.seq} STRAIGHT`) : t('A NOSSA ÉPOCA', 'OUR SEASON');
    txt(tit, W / 2, 560, 210, {max: W - 120});
    txt(EQ[S.eq].liga.toUpperCase(), W / 2, 650, 50, {fam: 'Barlow Condensed', peso: '800', cor: p.acc});
    txt(`${n.v}–${n.d}`, W / 2, 1010, 340, {max: W - 160});
    txt(t('VITÓRIAS–DERROTAS', 'W–L RECORD'), W / 2, 1090, 46, {fam: 'Barlow Condensed', peso: '800', cor: p.mut});
    const ult = n.j.slice(-10), r = 44, gap = 18, tot = ult.length * (r * 2) + (ult.length - 1) * gap;
    ult.forEach((g, i) => {
      const cx = W / 2 - tot / 2 + r + i * (r * 2 + gap), cy = 1230;
      ctx.beginPath(); ctx.arc(cx, cy, r, 0, 7); ctx.fillStyle = g.win ? p.acc : p.box; ctx.fill();
      txt(g.win ? t('V', 'W') : t('D', 'L'), cx, cy + 18, 48, {cor: g.win ? (p.acc === '#ffd100' ? '#0b1633' : '#fff') : p.fg});
    });
    if (ult.length) txt(t('os últimos jogos, do mais antigo ao mais recente', 'last games, oldest first'), W / 2, 1330, 34, {fam: 'Barlow', peso: '600', cor: p.mut});
    rr(70, 1400, W - 140, 220, 36, p.box);
    txt(dec(n.med.toFixed(1)), W / 4 + 40, 1530, 110); txt(t('pontos por jogo', 'points per game'), W / 4 + 40, 1585, 34, {fam: 'Barlow', peso: '700', max: 380});
    txt(n.maior ? `+${n.maior.nos - n.maior.eles}` : '—', W * 3 / 4 - 40, 1530, 110); txt(t('maior vitória', 'biggest blowout'), W * 3 / 4 - 40, 1585, 34, {fam: 'Barlow', peso: '700', max: 380});
    base();
  },
  numeros() {
    topo(eqLbl());
    const n = numeros(S.eq), p = P();
    txt(t('OS NÚMEROS', 'BY THE NUMBERS'), W / 2, 520, 190, {max: W - 120});
    txt(t(`${EQ[S.eq].nome} · época 2026/27`, `${EQ[S.eq].nome} · 2026-27 season`).toUpperCase(), W / 2, 600, 46, {fam: 'Barlow Condensed', peso: '800', cor: p.acc});
    const tl = [
      [n.pm.toLocaleString(LOC()), t('pontos marcados', 'points scored')],
      [n.maisPts ? n.maisPts.nos : '—', n.maisPts ? t(`recorde, ao ${n.maisPts.adv}`, `season high, vs ${n.maisPts.adv}`) : t('recorde num jogo', 'season high')],
      [n.melhorQ ? n.melhorQ.pts : '—', t('pontos num só período', 'points in one quarter')],
      [n.qJ ? Math.round(n.qG / n.qJ * 100) + '%' : '—', t('períodos ganhos', 'quarters won')],
      [n.remontadas.length, n.remontadas.length === 1 ? t('reviravolta', 'comeback win') : t('reviravoltas', 'comeback wins')],
      [n.casaN ? `${n.casaV}–${n.casaN - n.casaV}` : '—', t('em casa', 'at home')]
    ];
    const cw = (W - 140 - 30) / 2, ch = 250;
    tl.forEach(([v, l], i) => {
      const x = 70 + (i % 2) * (cw + 30), y = 680 + Math.floor(i / 2) * (ch + 30);
      rr(x, y, cw, ch, 36, i === 0 ? p.acc : p.box);
      const c = i === 0 ? (p.acc === '#ffd100' ? '#0b1633' : '#fff') : p.fg;
      txt(String(v), x + cw / 2, y + 150, 120, {cor: c, max: cw - 40});
      txt(l, x + cw / 2, y + 205, 36, {fam: 'Barlow', peso: '700', cor: c, max: cw - 40});
    });
    base(t(`${n.n} jogos oficiais · dados FPB`, `${n.n} official games · federation stats`));
  },
  jogador() {
    const p = P(), g = G.find(x => x.id === S.jogo);
    const nm = $('pNome').value.trim(), nome = (palavrao(nm) ? '' : nm).toUpperCase(), num = $('pNum').value || '7', pts = $('pPts').value;
    ctx.save(); ctx.globalAlpha = S.foto ? .22 : .14; txt(num, W / 2, 1180, 900, {cor: p.fg}); ctx.restore();
    topo(eqLbl());
    txt(t('EU JOGO NO', 'I HOOP FOR'), W / 2, 520, 110);
    txt('ATLÉTICO', W / 2, 700, 200, {cor: p.acc});
    rr(70, 1260, W - 140, 330, 40, p.box);
    txt(nome || '#' + num, W / 2, 1400, 150, {max: W - 200});
    txt([nome ? '#' + num : '', posTxt($('pPos').value), EQ[S.eq].nome].filter(Boolean).join(' · ').toUpperCase(), W / 2, 1480, 48, {fam: 'Barlow Condensed', peso: '800', cor: p.acc});
    let linha = '';
    if (pts) linha = t(`${pts} pontos${g ? ` frente ao ${g.adv}` : ' no último jogo'}`, `${pts} PTS${g ? ` vs ${g.adv}` : ' last game'}`);
    else if (g && g.jogado) linha = t(`${g.win ? 'Vitória' : 'Jogo'} ${g.nos}–${g.eles} frente ao ${g.adv}`, `${g.win ? 'W' : 'L'} ${g.nos}–${g.eles} vs ${g.adv}`);
    if (linha) txt(linha, W / 2, 1550, 40, {fam: 'Barlow', peso: '700'});
    base();
  },
  semana() {
    topo(t('Clube inteiro', 'All teams'));
    const p = P();
    let lista = futuros().filter(g => dias(hoje(), g.data) <= 7), titulo = t('FIM DE SEMANA', 'THIS WEEKEND'), sub = t('OS JOGOS DE TODAS AS EQUIPAS', 'EVERY TEAM, EVERY GAME');
    if (!lista.length) { lista = jogados().filter(g => !g.atribuido && g.data && dias(g.data, hoje()) <= 7).reverse(); titulo = t('A SEMANA', 'WEEK IN REVIEW'); sub = t('OS RESULTADOS DE TODAS AS EQUIPAS', 'EVERY SCORE, EVERY TEAM'); }
    lista = lista.slice(0, 7);
    txt(titulo, W / 2, 500, 190, {max: W - 120});
    txt(sub, W / 2, 580, 46, {fam: 'Barlow Condensed', peso: '800', cor: p.acc});
    lista.forEach((g, i) => {
      const y = 650 + i * 172;
      rr(70, y, W - 140, 152, 30, p.box);
      txt(EQ[g.eq].nome.toUpperCase(), 100, y + 58, 34, {fam: 'Barlow Condensed', peso: '800', cor: p.acc, al: 'left', max: 300});
      const f = g.data ? fdata(g.data) : null;
      txt(f ? `${f.dow} ${f.d}`.toUpperCase() : '', 100, y + 112, 44, {al: 'left', max: 200});
      logo(g.lAdv, 400, y + 76, 100);
      // por baixo do adversário, onde se joga: em casa na Tapadinha, ou o nome do pavilhão
      const onde = g.jogado ? '' : g.tap ? t('Jogamos em casa, na Tapadinha', 'Home game at Tapadinha') : pavStory(g);
      txt('vs ' + g.adv, 470, y + (onde ? 72 : 92), 46, {fam: 'Barlow Condensed', peso: '800', al: 'left', max: 340});
      if (onde) txt(onde, 470, y + 120, 25, {fam: 'Barlow', peso: '500', cor: p.acc, al: 'left', max: 360});
      txt(g.jogado ? `${g.nos}–${g.eles}` : (g.hora || '--:--'), W - 100, y + 98, 64, {al: 'right', max: 200, cor: g.jogado && g.win ? p.acc : p.fg});
    });
    if (!lista.length) txt(t('Sem jogos esta semana', 'No games this week'), W / 2, 900, 60, {fam: 'Barlow', peso: '700'});
    base();
  },
  /* Story para dar a conhecer a app: um telemóvel com o próximo jogo e os últimos resultados a sério, e o endereço em grande. */
  app() {
    topo(t('Basquetebol', 'Basketball'));
    const p = P(), N = '#0b1633', M = '#5b6680', BC = 'Barlow Condensed';
    txt(t('O ATLÉTICO', 'ATLÉTICO'), W / 2, 428, 164, {max: W - 160});
    txt(t('NO TEU TELEMÓVEL', 'ON YOUR PHONE'), W / 2, 566, 116, {cor: p.acc, max: W - 160});
    const corta = (x, max, f) => { ctx.font = f; if (ctx.measureText(x).width <= max) return x; while (x.length > 3 && ctx.measureText(x + '…').width > max) x = x.slice(0, -1); return x.trim() + '…'; };
    const fw = 440, fh = 820, fx = (W - fw) / 2, fy = 632, sx = fx + 14, sy = fy + 14, sw = fw - 28, sh = fh - 28, cx = W / 2;
    ctx.save(); ctx.shadowColor = 'rgba(0,0,0,.45)'; ctx.shadowBlur = 70; ctx.shadowOffsetY = 34; rr(fx, fy, fw, fh, 64, '#070b18'); ctx.restore();
    ctx.beginPath(); ctx.roundRect(fx + 1.5, fy + 1.5, fw - 3, fh - 3, 63); ctx.strokeStyle = 'rgba(255,255,255,.28)'; ctx.lineWidth = 3; ctx.stroke();
    ctx.save(); ctx.beginPath(); ctx.roundRect(sx, sy, sw, sh, 52); ctx.clip();
    ctx.fillStyle = '#f2f4f9'; ctx.fillRect(sx, sy, sw, sh);
    ctx.fillStyle = '#1f4fbf'; ctx.fillRect(sx, sy, sw, 128);
    rr(cx - 56, sy + 14, 112, 28, 14, '#070b18');
    logo('emblema', sx + 52, sy + 86, 56);
    txt('Atlético Basket', sx + 92, sy + 98, 38, {fam: BC, peso: '800', cor: '#fff', al: 'left', max: sw - 120});
    // próximo jogo do clube
    const g = futuros().filter(x => x.hora)[0], cy = sy + 148;
    rr(sx + 18, cy, sw - 36, 262, 26, '#fff');
    txt(t('PRÓXIMO JOGO', 'NEXT GAME'), sx + 42, cy + 44, 24, {fam: BC, peso: '800', cor: M, al: 'left', max: 240});
    if (g) {
      txt(EQ[g.eq].nome.toUpperCase(), sx + sw - 42, cy + 44, 24, {fam: BC, peso: '800', cor: '#1f4fbf', al: 'right', max: 150});
      logo(g.emCasa ? 'emblema' : g.lAdv, cx - 96, cy + 118, 96); logo(g.emCasa ? g.lAdv : 'emblema', cx + 96, cy + 118, 96);
      txt('VS', cx, cy + 132, 38, {cor: N, max: 80});
      const f = fdata(g.data);
      txt(`${f.dow} ${f.d} ${f.mes} · ${g.hora}`.toUpperCase(), cx, cy + 212, 36, {fam: BC, peso: '800', cor: N, max: sw - 80});
      txt(g.tap ? 'Tapadinha' : pavStory(g), cx, cy + 244, 22, {fam: 'Barlow', peso: '500', cor: M, max: sw - 80});
    } else txt(t('Calendário a sair', 'Schedule coming soon'), cx, cy + 150, 30, {fam: 'Barlow', peso: '600', cor: N, max: sw - 80});
    // últimos resultados
    const ry = cy + 298;
    txt(t('ÚLTIMOS RESULTADOS', 'LATEST SCORES'), sx + 42, ry, 24, {fam: BC, peso: '800', cor: M, al: 'left', max: 300});
    jogados().filter(x => !x.atribuido).slice(-3).reverse().forEach((r, i) => {
      const y = ry + 18 + i * 80;
      rr(sx + 18, y, sw - 36, 68, 20, '#fff');
      txt(EQ[r.eq].nome, sx + 42, y + 30, 26, {fam: BC, peso: '800', cor: N, al: 'left', max: 170});
      txt(corta('vs ' + r.adv, 168, '500 19px Barlow, sans-serif'), sx + 42, y + 55, 19, {fam: 'Barlow', peso: '500', cor: M, al: 'left', max: 400});
      ctx.beginPath(); ctx.arc(sx + sw - 60, y + 34, 19, 0, 7); ctx.fillStyle = r.win ? '#12924a' : '#e30613'; ctx.fill();
      txt(r.win ? t('V', 'W') : t('D', 'L'), sx + sw - 60, y + 43, 24, {fam: BC, peso: '800', cor: '#fff', max: 30});
      txt(`${r.nos}–${r.eles}`, sx + sw - 96, y + 47, 36, {cor: N, al: 'right', max: 130});
    });
    // barra de baixo da app
    ctx.fillStyle = '#fff'; ctx.fillRect(sx, sy + sh - 86, sw, 86);
    [[t('Hoje', 'Today'), 1], [t('Equipas', 'Teams'), 0], ['Stories', 0]].forEach(([n, on], i) => txt(n, sx + sw * (i + .5) / 3, sy + sh - 36, 23, {fam: 'Barlow', peso: '700', cor: on ? '#1f4fbf' : M, max: 120}));
    ctx.restore();
    // o endereço, em grande
    rr((W - 780) / 2, 1506, 780, 132, 66, p.acc);
    txt(SITIO, W / 2, 1598, 78, {cor: p.acc === '#ffd100' ? N : '#fff', max: 700});
    txt(t('Jogos, resultados, classificações e stories', 'Games, scores, standings and stories'), W / 2, 1716, 38, {fam: 'Barlow', peso: '600', max: W - 160});
    txt(t('Grátis. Instala-se num minuto.', 'Free. Takes a minute to install.'), W / 2, 1770, 34, {fam: 'Barlow', peso: '500', cor: p.mut, max: W - 160});
    faixa();
  }
};

function desenhar() {
  ctx.clearRect(0, 0, W, H);
  fundo();
  (DESENHO[S.modelo] || DESENHO.vitoria)();
}

function nomeFicheiro(ext = 'png') { return `atletico-${EQ[S.eq].nome.toLowerCase().replace(/\s+/g, '-')}-${S.modelo}.${ext}`; }

/* Vídeo de fundo: o story passa a vídeo 9:16 (até 15 s, sem som), gravado no próprio telemóvel. */
const VID_MAX = 15;
const eVideo = () => S.foto && S.foto.tagName === 'VIDEO';
let gravando = false;
function animarVideo(v) {
  const passo = () => { if (S.foto !== v) return; if ($('v-stories').classList.contains('on') || gravando) desenhar(); requestAnimationFrame(passo); };
  requestAnimationFrame(passo);
}
function tiposVideo() {
  if (!window.MediaRecorder || !cv.captureStream) return null;
  const tipos = ['video/mp4;codecs=avc1.42E01E', 'video/mp4;codecs=avc1', 'video/mp4', 'video/webm;codecs=vp9', 'video/webm;codecs=vp8', 'video/webm'];
  return tipos.find(x => MediaRecorder.isTypeSupported(x)) || null;
}
async function gravarVideo() {
  const v = S.foto, mime = tiposVideo();
  if (!mime) { toast(t('Este browser não grava vídeo: experimente o Chrome ou o Safari recente', 'This browser can’t record video. Try the latest Chrome or Safari.')); return null; }
  const dur = Math.min(isFinite(v.duration) ? v.duration : VID_MAX, VID_MAX);
  gravando = true; $('dl').disabled = $('sh').disabled = true;
  const rotulo = $('dl').textContent;
  try {
    v.pause(); v.loop = false; v.currentTime = 0;
    await new Promise(r => { v.onseeked = () => { v.onseeked = null; r(); }; setTimeout(r, 800); });
    desenhar();
    const rec = new MediaRecorder(cv.captureStream(30), {mimeType: mime, videoBitsPerSecond: 8e6}), partes = [];
    rec.ondataavailable = e => { if (e.data && e.data.size) partes.push(e.data); };
    const fim = new Promise(r => { rec.onstop = r; });
    rec.start(250); await v.play();
    await new Promise(r => {
      const vigia = () => {
        $('dl').textContent = t(`A gravar… ${Math.min(dur, v.currentTime).toFixed(0)}/${dur.toFixed(0)} s`, `Recording… ${Math.min(dur, v.currentTime).toFixed(0)}/${dur.toFixed(0)}s`);
        if (v.ended || v.currentTime >= dur) return r();
        setTimeout(vigia, 100);
      };
      vigia();
    });
    rec.stop(); await fim;
    return {blob: new Blob(partes, {type: mime.split(';')[0]}), ext: /mp4/.test(mime) ? 'mp4' : 'webm', type: mime.split(';')[0]};
  } finally {
    gravando = false; $('dl').disabled = $('sh').disabled = false; $('dl').textContent = rotulo;
    v.loop = true; v.play().catch(() => {});
  }
}
async function ficheiroStory() {
  if (eVideo()) { const r = await gravarVideo(); return r && {blob: r.blob, nome: nomeFicheiro(r.ext), type: r.type}; }
  return {blob: await new Promise(r => cv.toBlob(r, 'image/png')), nome: nomeFicheiro(), type: 'image/png'};
}
let DLS = null;
try { if (window.claude && window.claude.use) window.claude.use('downloads').then(d => { DLS = d; }).catch(() => {}); } catch (e) {}
async function descarregar(pronto) {
  if (gravando) return;
  const fs = pronto || await ficheiroStory(); if (!fs) return;
  const b = fs.blob;
  if (DLS) {
    try { await DLS.save({filename: fs.nome, data: b}); toast(t('Story descarregado', 'Story saved')); }
    catch (e) { toast(t('Descarga cancelada', 'Download canceled')); }
    return;
  }
  const a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = fs.nome; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 4000); toast(t('Story descarregado', 'Story saved'));
}
/* Partilhar e guardar.
   O telemóvel só deixa abrir a folha de partilha logo a seguir a um toque. Uma imagem fica pronta num instante;
   gravar o vídeo demora, e nessa altura o toque já «passou»: por isso, quando o vídeo acaba, pede-se um toque novo.
   No iPhone uma página não consegue escrever nas Fotos: o caminho mais curto é a folha de partilha («Guardar imagem/vídeo»). */
const ficheiro = fs => new File([fs.blob], fs.nome, {type: fs.type});
const podePartilhar = fs => { try { return !!(navigator.share && navigator.canShare && navigator.canShare({files: [ficheiro(fs)]})); } catch (e) { return false; } };
async function partilhar(fs) {
  try { await navigator.share({files: [ficheiro(fs)]}); return 'ok'; }
  catch (e) { return e && e.name === 'AbortError' ? 'fechou' : 'falhou'; }
}
function videoPronto(fs) {
  const bg = document.createElement('div'); bg.className = 'pronto-bg';
  bg.innerHTML = `<div class="pronto" role="dialog" aria-modal="true"><h3>${t('O vídeo está pronto', 'Your video is ready')}</h3>
    <p>${IOS ? t('Na folha que abre a seguir, escolhe o Instagram para publicar ou «Guardar vídeo» para ficar nas Fotos.', 'On the next sheet, pick Instagram to post it, or “Save Video” to keep it in Photos.') : t('Leva-o para o Instagram ou guarda-o no telemóvel.', 'Send it to Instagram or save it to your phone.')}</p>
    <button class="btn b" type="button" data-a="sh">${IOS ? t('Partilhar ou guardar', 'Share or save') : t('Partilhar', 'Share')}</button>
    ${IOS ? '' : `<button class="btn" type="button" data-a="dl">${t('Descarregar', 'Download')}</button>`}
    <button class="x" type="button" data-a="x">${t('Fechar', 'Close')}</button></div>`;
  document.body.appendChild(bg);
  bg.addEventListener('click', async e => {
    const a = e.target === bg ? 'x' : (e.target.closest('[data-a]') || {dataset: {}}).dataset.a;
    if (!a) return;
    if (a === 'sh') { const r = await partilhar(fs); if (r === 'fechou') return; if (r === 'falhou') descarregar(fs); }
    if (a === 'dl') descarregar(fs);
    bg.remove();
  });
}
async function sair(guardar) {
  if (gravando) return;
  if (guardar && !IOS) return descarregar();
  const fs = await ficheiroStory(); if (!fs) return;
  if (!podePartilhar(fs)) return descarregar(fs);
  if (/^video/.test(fs.type)) return videoPronto(fs);
  if (await partilhar(fs) === 'falhou') descarregar(fs);
}
$('dl').addEventListener('click', () => sair(true));
$('sh').addEventListener('click', () => sair(false));

/* ---------- plantel ---------- */
const posApp = p => { const a = String(p || '').split('/'); return a.length > 1 && /extremo/i.test(a[0]) && /poste/i.test(a[1]) ? 'Extremo-poste' : (['Base', 'Extremo', 'Poste'].find(x => x.toLowerCase() === (a[0] || '').trim().toLowerCase()) || ''); };
/* Plantel da FPB (séniores, adultos): número, nome, posição e estatísticas da época. */
function plantelDe(eq) {
  if (PLANTEL[eq] && PLANTEL[eq].length) return {lista: PLANTEL[eq], fpb: false};
  const f = (D.planteis || {})[eq];
  if (!Array.isArray(f) || !f.length) return {lista: [], fpb: false};
  return {fpb: true, lista: f.map(j => ({nome: String(j.nome || ''), n: typeof j.n === 'number' ? j.n : null, pos: String(j.pos || ''), st: j.st || null}))
    .filter(j => j.nome).sort((a, b) => (a.n ?? 999) - (b.n ?? 999))};
}
const umaCasa = v => dec((Math.round(v * 10) / 10).toFixed(1).replace('.0', ''));
function ultimoPts(eq, nome) {
  const g = jogados(eq).slice().reverse().find(g => g.box && g.box.some(b => b.nome === nome));
  return g ? g.box.find(b => b.nome === nome).pts : null;
}
function faltamSug() {
  const sug = (D.sugestoes || {})[eqAtual];
  if (!Array.isArray(sug) || !editPl) return [];
  const ja = new Set(editPl.map(j => nomeCurto(j.nome)));
  return sug.map(nomeCurto).filter(n => n && !ja.has(n));
}
function htmlPlantel() {
  const {lista, fpb} = plantelDe(eqAtual);
  const aberto = plAberto || !!editPl;
  let h = `<div class="plh"><h2>${t('Plantel', 'Roster')}${lista.length ? ` <small>${lista.length}</small>` : ''}</h2><div class="plb">${aberto && PODE && !editPl && !fpb ? '<button class="btn" type="button" id="plEditar">' + t('Editar', 'Edit') + '</button>' : ''}${!editPl ? `<button class="btn ${aberto ? '' : 'b'}" type="button" id="plVer" aria-expanded="${aberto}">${aberto ? t('Esconder', 'Hide') : t('Ver plantel', 'Show roster')}</button>` : ''}</div></div>`;
  if (!aberto) return h;
  if (editPl) {
    h += `<div class="card pled">${editPl.map((j, i) => `<div class="plr"><div class="plg">
      <input type="number" min="0" max="99" inputmode="numeric" placeholder="N.º" aria-label="Número" data-i="${i}" data-k="n" value="${j.n ?? ''}">
      <input type="text" maxlength="30" placeholder="Nome próprio" aria-label="Nome" data-i="${i}" data-k="nome" value="${esc(j.nome)}">
      <select aria-label="Posição" data-i="${i}" data-k="pos">${POS.map(p => `<option value="${p}" ${p === j.pos ? 'selected' : ''}>${p || 'Posição'}</option>`).join('')}</select>
      <button class="del" type="button" data-plx="${i}" aria-label="Tirar">✕</button></div>
      <label class="ok"><input type="checkbox" data-i="${i}" data-k="ok" ${j.ok ? 'checked' : ''}> Autorização para o nome na app (dos pais, se for menor)</label></div>`).join('')}
      <button class="btn" type="button" id="plMais" style="width:100%;margin-top:6px">+ Jogador</button>
      ${faltamSug().length ? `<button class="btn" type="button" id="plFpb" style="width:100%;margin-top:6px">Trazer ${faltamSug().length} nomes da FPB</button>` : ''}
      <p class="hint">Só o nome próprio. Se houver dois iguais, a inicial do apelido (Martim S.). Quem não tiver autorização não aparece.</p>
      <div style="display:flex;gap:8px;margin-top:10px"><button class="btn b" type="button" id="plGuardar" style="flex:1">Guardar plantel</button><button class="btn" type="button" id="plCancelar">Cancelar</button></div></div>`;
  } else if (lista.length) {
    h += `<div class="plantel">${lista.map((j, i) => `<button class="pl" type="button" data-pl="${i}"><b>${j.n ?? '–'}</b><span>${esc(j.nome)}</span><small>${j.st && j.st.j ? `${umaCasa(j.st.pts / j.st.j)} ${t('pts', 'PPG')} · ${umaCasa(j.st.tr / j.st.j)} ${t('res', 'RPG')}` : esc(posTxt(j.pos) || t('Jogador', 'Player'))}</small></button>`).join('')}</div><p class="hint">${fpb ? t('Plantel e números da FPB, por jogo. ', 'Roster and per-game stats from the federation. ') : ''}${t('Toque num jogador para fazer o cartão dele.', 'Tap a player to make their card.')}</p>`;
  } else {
    h += `<div class="empty">${PODE ? t('Ainda sem plantel. Carregue em «Editar plantel» para meter os nomes e os números.', 'No roster yet. Tap “Edit” to add names and numbers.') : t('O plantel ainda não foi preenchido.', 'Roster coming soon.')}</div>`;
  }
  return h;
}
async function guardarPlantel() {
  const linhas = editPl.map(j => ({nome: nomeCurto(j.nome), n: j.n === '' || j.n == null ? null : Math.max(0, Math.min(99, parseInt(j.n, 10) || 0)), pos: POS.includes(j.pos) ? j.pos : '', ok: !!j.ok})).filter(j => j.nome);
  const feio = linhas.find(j => palavrao(j.nome));
  if (feio) { toast(`Este nome não pode entrar: ${feio.nome}`); return; }
  const sem = linhas.find(j => !j.ok);
  if (sem) { toast(`Falta a autorização: ${sem.nome}`); return; }
  const nums = linhas.map(j => j.n).filter(n => n != null);
  if (new Set(nums).size !== nums.length) { toast('Há números repetidos'); return; }
  if (PARTILHADO) {
    if (!DB) { toast('Sem ligação: tente de novo'); return; }
    try { await DB.collection('plantel').doc(eqAtual).set({jogadores: linhas, por: MEU, atualizado: new Date().toISOString()}); }
    catch (err) { toast(err && err.code === 'invalid_argument' ? 'Sem autorização para editar' : 'Não foi guardado: tente de novo'); return; }
  }
  PLANTEL[eqAtual] = limpaPlantel({jogadores: linhas});
  if (!PARTILHADO) try { localStorage.setItem('acp-plantel', JSON.stringify(PLANTEL)); } catch (e) {}
  editPl = null; renderEquipa(); toast('Plantel guardado');
}
$('teamBox').addEventListener('input', e => { const t = e.target; if (!editPl || t.dataset.i == null) return; editPl[+t.dataset.i][t.dataset.k] = t.type === 'checkbox' ? t.checked : t.value; });
$('teamBox').addEventListener('change', e => { const t = e.target; if (!editPl || t.dataset.i == null) return; editPl[+t.dataset.i][t.dataset.k] = t.type === 'checkbox' ? t.checked : t.value; });
$('teamBox').addEventListener('click', e => {
  const t = e.target;
  if (t.closest('#plVer')) { plAberto = !plAberto; renderEquipa(); if (plAberto) document.querySelector('.plh').scrollIntoView({block: 'start', behavior: 'smooth'}); return; }
  if (t.closest('#plEditar') && PODE) { editPl = (PLANTEL[eqAtual] || []).map(j => ({...j})); if (!editPl.length) editPl.push({nome: '', n: '', pos: '', ok: false}); renderEquipa(); return; }
  if (t.closest('#plFpb')) { editPl = editPl.filter(j => String(j.nome || '').trim() || j.n !== '').concat(faltamSug().map(nome => ({nome, n: '', pos: '', ok: false}))); renderEquipa(); toast('Nomes trazidos: falta o número e a autorização'); return; }
  if (t.closest('#plMais')) { editPl.push({nome: '', n: '', pos: '', ok: false}); renderEquipa(); const ins = $('teamBox').querySelectorAll('.plr input[data-k="n"]'); ins[ins.length - 1].focus(); return; }
  const x = t.closest('[data-plx]'); if (x) { editPl.splice(+x.dataset.plx, 1); renderEquipa(); return; }
  if (t.closest('#plCancelar')) { editPl = null; renderEquipa(); return; }
  if (t.closest('#plGuardar')) { guardarPlantel(); return; }
  const pl = t.closest('[data-pl]');
  if (pl) { const j = plantelDe(eqAtual).lista[+pl.dataset.pl]; if (!j) return; S.eq = eqAtual; S.modelo = 'jogador'; S.jogo = null; porJogador(j); ir('stories'); }
});
function porJogador(j) {
  $('pNome').value = j.nome; $('pNum').value = j.n ?? '';
  $('pPos').value = posApp(j.pos);
  const u = ultimoPts(S.eq, j.nome); $('pPts').value = u ? u : '';
}

/* ---------- lançar ---------- */
function renderLancar() {
  $('mTeam').innerHTML = EQUIPAS.map(e => `<option value="${e.id}">${esc(e.nome)}</option>`).join('');
  if (!$('mQ').children.length) $('mQ').innerHTML = [1, 2, 3, 4].map(i => `<div><input type="text" inputmode="numeric" id="q${i}" placeholder="${i}.º 18-12" aria-label="${i}.º período"></div>`).join('');
  if (!$('mData').value) $('mData').value = hoje();
  $('manList').innerHTML = manual.length ? manual.slice().reverse().map(m => `<li><span><b>${esc(EQ[m.eq].nome)}</b> · ${esc(m.casa ? 'vs' : 'em')} ${esc(m.adv)} · ${esc(m.data)}${m.nos != null ? ` · ${m.nos}–${m.eles}` : ''}</span><button class="del" type="button" data-del="${esc(m.id)}">Apagar</button></li>`).join('') : `<li class="empty" style="display:block">${PARTILHADO ? 'Ainda nada lançado.' : 'Ainda nada lançado neste aparelho.'}</li>`;
}
$('fm').addEventListener('submit', async e => {
  e.preventDefault();
  if (!PODE) return;
  const num = v => v === '' ? null : Math.max(0, Math.min(250, parseInt(v, 10) || 0));
  const per = [1, 2, 3, 4].map(i => ($(`q${i}`).value.match(/(\d+)\D+(\d+)/) || []).slice(1).map(Number)).filter(x => x.length === 2);
  if (palavrao($('mAdv').value)) { toast('Este nome de adversário não pode entrar'); return; }
  const m = {id: 'm' + Date.now(), eq: $('mTeam').value, casa: $('mCasa').value === '1', adv: $('mAdv').value.trim(), data: $('mData').value, hora: $('mHora').value || null, nos: num($('mNos').value), eles: num($('mEles').value), per};
  if (m.nos == null || m.eles == null) { m.nos = null; m.eles = null; }
  if (PARTILHADO) {
    if (!DB) { toast('Sem ligação: tente de novo'); return; }
    const {id, ...corpo} = m;
    try { await DB.collection('resultados').doc(id).set({...corpo, por: MEU, criado: new Date().toISOString()}); }
    catch (err) { toast(err && err.code === 'invalid_argument' ? 'Sem autorização para lançar' : 'Não foi guardado: tente de novo'); if (err && err.code === 'invalid_argument') mostrarLancar(false); return; }
    if (!manual.some(x => x.id === m.id)) manual.push(m);
  } else { manual.push(m); guardaManual(); }
  montar(); renderTudo();
  $('fm').reset(); $('mData').value = hoje();
  S.eq = m.eq; S.jogo = m.id; S.modelo = m.nos != null ? 'vitoria' : 'diajogo';
  ir('stories'); toast('Guardado');
});
$('manList').addEventListener('click', async e => {
  const b = e.target.closest('[data-del]'); if (!b || !PODE) return;
  if (!confirm('Apagar este resultado para toda a gente?')) return;
  if (PARTILHADO) { try { await DB.collection('resultados').doc(b.dataset.del).delete(); } catch (err) { toast('Não foi apagado'); return; } }
  manual = manual.filter(m => m.id !== b.dataset.del); guardaManual(); montar(); renderTudo(); toast('Apagado');
});

/* ---------- navegação ---------- */
function ir(v) {
  if (v === 'lancar' && !PODE) v = 'hoje';
  document.querySelectorAll('.view').forEach(s => s.classList.toggle('on', s.id === 'v-' + v));
  document.querySelectorAll('.tabs button').forEach(b => b.classList.toggle('on', b.dataset.v === v));
  if (v === 'stories') renderStudio();
  if (location.hash !== '#' + v) history.replaceState(null, '', '#' + v);
  window.scrollTo(0, 0);
}
function renderTudo() { renderHoje(); renderEquipa(); renderLancar(); if ($('v-stories').classList.contains('on')) renderStudio(); }

document.querySelector('.tabs').addEventListener('click', e => { const b = e.target.closest('button[data-v]'); if (b) ir(b.dataset.v); });
$('teamChips').addEventListener('click', e => { const b = e.target.closest('[data-eq]'); if (b) { eqAtual = b.dataset.eq; editPl = null; renderEquipa(); } });
document.addEventListener('click', e => {
  const st = e.target.closest('[data-story]');
  if (st) { const g = st.dataset.g && G.find(x => x.id === st.dataset.g); S.eq = g ? g.eq : (st.dataset.eq || S.eq); S.modelo = st.dataset.story; S.jogo = g ? g.id : null; ir('stories'); return; }
  const r = e.target.closest('.row[data-g]');
  if (r) { const g = G.find(x => x.id === r.dataset.g); if (!g) return; if (g.disputa) { toast(g.disputa.nos != null ? t(`Ganhámos em campo por ${g.disputa.nos}–${g.disputa.eles}. A derrota de secretaria está em disputa.`, `We won ${g.disputa.nos}–${g.disputa.eles} on the court. The forfeit loss is under appeal.`) : t('Ganhámos em campo. A derrota de secretaria está em disputa.', 'We won on the court. The forfeit loss is under appeal.'), 4500); return; } if (g.atribuido) { toast(t('Resultado atribuído: não tem story', 'Forfeit result: no story for this one')); return; } S.eq = g.eq; S.jogo = g.id; S.modelo = g.jogado ? 'vitoria' : 'diajogo'; ir('stories'); }
});
$('sTeam').addEventListener('change', e => { S.eq = e.target.value; S.jogo = null; opcoesJogo(); desenhar(); });
$('sGame').addEventListener('change', e => { S.jogo = e.target.value || null; desenhar(); });
$('models').addEventListener('click', e => { const b = e.target.closest('[data-m]'); if (!b) return; S.modelo = b.dataset.m; renderStudio(); });
$('bgs').addEventListener('click', e => { const b = e.target.closest('[data-bg]'); if (!b || gravando) return; S.fundo = b.dataset.bg; largarFundo(); renderStudio(); });
const largarFundo = () => { if (eVideo()) { S.foto.pause(); URL.revokeObjectURL(S.foto.src); } S.foto = null; };
$('foto').addEventListener('change', e => {
  const f = e.target.files[0]; e.target.value = ''; if (!f || gravando) return;
  const url = URL.createObjectURL(f);
  if (/^video\//.test(f.type) || /\.(mov|mp4|m4v|webm)$/i.test(f.name)) {
    const v = document.createElement('video');
    v.muted = true; v.playsInline = true; v.setAttribute('playsinline', ''); v.loop = true; v.preload = 'auto';
    v.onloadeddata = () => { v.onloadeddata = null; largarFundo(); S.foto = v; v.play().catch(() => {}); animarVideo(v); renderStudio(); if (v.duration > VID_MAX) toast(t(`O story usa os primeiros ${VID_MAX} segundos`, `The story uses the first ${VID_MAX} seconds`)); };
    v.onerror = () => toast(t('Não deu para abrir este vídeo', 'Couldn’t open this video'));
    v.src = url; v.load();
    return;
  }
  const im = new Image(); im.onload = () => { largarFundo(); S.foto = im; renderStudio(); }; im.src = url;
});
$('semFoto').addEventListener('click', () => { if (gravando) return; largarFundo(); renderStudio(); });
$('pEsc').addEventListener('input', e => { const v = e.target.value.trim(), mau = palavrao(v); $('nomeMau').hidden = !mau; $('pNome').value = mau ? '' : v; desenhar(); });
$('pDe').addEventListener('change', e => { const j = e.target.value === '' ? null : plantelDe(S.eq).lista[+e.target.value]; if (j) porJogador(j); else $('pNome').value = ''; desenhar(); });
['pNum', 'pPos', 'pPts'].forEach(id => $(id).addEventListener('input', desenhar));
$('sMsg').addEventListener('change', desenhar);
window.addEventListener('hashchange', () => { const v = location.hash.slice(1); if (['hoje', 'equipas', 'stories', 'lancar'].includes(v)) ir(v); });

if (PARTILHADO) mostrarLancar(false);
montar();
function aplicarLingua() {
  document.documentElement.lang = LANG === 'en' ? 'en' : 'pt-PT';
  document.querySelectorAll('[data-en]').forEach(el => { if (el.dataset.pt == null) el.dataset.pt = el.textContent; el.textContent = LANG === 'en' ? el.dataset.en : el.dataset.pt; });
  const fr = $('sMsg').value; $('sMsg').innerHTML = FRASES.map((f, i) => `<option value="${i}">${esc(t(f[0], f[1]))}</option>`).join(''); $('sMsg').value = fr || '0';
  document.querySelectorAll('#lang b').forEach(b => b.classList.toggle('on', b.dataset.l === LANG));
  $('foot').textContent = t(`Dados públicos da FPB, recolhidos a ${D.atualizado || '—'}. ${G.filter(g => g.jogado).length} resultados e ${G.filter(g => !g.jogado).length} jogos por jogar. App independente e gratuita do basquetebol do Atlético.`,
    `Public data from the Portuguese Basketball Federation, updated ${D.atualizado || '—'}. ${G.filter(g => g.jogado).length} final scores, ${G.filter(g => !g.jogado).length} games to go. A free, independent app for Atlético basketball.`);
}
aplicarLingua();
$('lang').addEventListener('click', () => {
  LANG = LANG === 'en' ? 'pt' : 'en';
  try { localStorage.setItem('acp-lang', LANG); } catch (e) {}
  aplicarLingua(); renderTudo(); if (!$('v-stories').classList.contains('on')) desenhar();
});
renderTudo();
const v0 = location.hash.slice(1);
ir(['hoje', 'equipas', 'stories', 'lancar'].includes(v0) ? v0 : 'hoje');
if (document.fonts) Promise.all(['Anton', 'Barlow Condensed', 'Barlow'].map(f => document.fonts.load(`800 60px "${f}"`))).then(desenhar).catch(() => {});
}
