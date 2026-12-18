/* Avisos de dia de jogo: «O Atlético joga em casa».
   A inscrição vai cifrada para a base de dados; só o programa que envia os avisos a consegue abrir. Não leva nomes. */
(() => {
  const ABERTO = true;    // aberto a toda a gente desde 18/12/2026 (os 5 toques no emblema marcam o telemóvel como de ensaio)
  const VAPID = 'BFE42-TX4GVBk56KNk0uUjH3PARabFboyRwsSRAcXBrsmuK0giUJXw7NGLuTv8Nn0aEgqpMdLwsIhtfbeulbre8', RSA = 'MIIBIjANBgkqhkiG9w0BAQEFAAOCAQ8AMIIBCgKCAQEAp7iu/Ux7F/7uJdA6bq0+MsHMrOV/3EnbEWJkqVO0WtqbGT7aEE5hOP9UCeDyb+CFqaxTlR1xixt2EDGULCIA4F5eP8iv89dRMcg+gv4HslpP5E5FdXxHoGUyoip+YPgLIbxgK0pLxGMqj0uqYaKrWVkFtP7oAE6jlCcw2oIVgtjMlGT6Q71w+y327sdH4PRWh78JTIlmsNrw7fAHmY7lJ0S93GWYIshfRZREieBzNN+Uequ671v8r/E4iYRWLgZqcWiUT5sm1HDpkV5dT6ucBaw/2o4IFUK+wXhDMbqEOGAiJglmvMbvRijt2ndGO36fgsAivYnTW4YrDWQKNtG0wwIDAQAB';
  const EQS = [['sen', 'Seniores', 'Senior Team'], ['b', 'Seniores B', 'Senior B'], ['s21', 'Sub-21', 'U21'], ['s18', 'Sub-18', 'U18'], ['s16', 'Sub-16', 'U16'], ['s14', 'Sub-14', 'U14']];
  const le = k => { try { return localStorage.getItem(k); } catch (e) { return null; } };
  const guarda = (k, v) => { try { v === null ? localStorage.removeItem(k) : localStorage.setItem(k, v); } catch (e) {} };
  const en = () => (le('acp-lang') || (/^pt/i.test(navigator.language || 'pt') ? 'pt' : 'en')) === 'en';
  const t = (pt, e) => en() ? e : pt;
  const instalada = matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
  const da = 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window && !!(window.crypto && crypto.subtle);
  const ensaio = () => le('acp-avisos-ensaio') === '1';
  const lista = () => { try { const l = JSON.parse(le('acp-avisos')); return Array.isArray(l) ? l : null; } catch (e) { return null; } };
  const ligados = () => !!(lista() && lista().length && da && Notification.permission === 'granted');

  const SINO = '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 9a6 6 0 0 1 12 0c0 6 2.5 7.5 2.5 7.5h-17S6 15 6 9"/><path d="M10 20a2.2 2.2 0 0 0 4 0"/></svg>';
  const css = document.createElement('style');
  css.textContent = `
.av-bar{display:flex;align-items:center;gap:10px;background:var(--y);color:var(--n);border-radius:16px;padding:8px 8px 8px 14px;margin:0 0 14px;font-weight:700;line-height:1.2}
.av-bar>svg{flex:none}.av-bar .tx{flex:1}.av-bar .tx small{display:block;font-weight:500;font-size:13px}
.av-bar .btn{background:var(--n);color:#fff;min-height:40px;padding:0 14px;flex:none}
.av-bar .x{border:0;background:none;width:32px;height:40px;font-size:22px;line-height:1;cursor:pointer;color:var(--n);opacity:.6;flex:none;padding:0}
.av-bg{position:fixed;inset:0;z-index:50;background:rgba(11,22,51,.62);display:flex;align-items:flex-end;justify-content:center;opacity:0;transition:opacity .2s}
.av-bg.on{opacity:1}
.av{background:#fff;color:var(--ink);width:100%;max-width:480px;border-radius:24px 24px 0 0;padding:22px 20px calc(18px + env(safe-area-inset-bottom,0px));transform:translateY(24px);transition:transform .25s;max-height:92vh;overflow:auto}
.av-bg.on .av{transform:none}
@media(min-width:560px){.av-bg{align-items:center}.av{border-radius:24px}}
.av h3{font-family:Anton,Impact,sans-serif;font-weight:400;font-size:26px;line-height:1.08;margin:0 0 6px}
.av .sub{margin:0;color:var(--mut);font-size:15px;line-height:1.4}
.av .q{font-weight:700;margin:18px 0 8px;font-size:15px}
.av .eqs{display:grid;grid-template-columns:1fr 1fr;gap:8px}
.av .eq{display:flex;align-items:center;gap:10px;border:2px solid var(--line);border-radius:14px;padding:0 12px;min-height:48px;font-weight:700;cursor:pointer;background:#fff;text-align:left}
.av .eq i{width:22px;height:22px;border-radius:7px;border:2px solid #b9c3d8;flex:none;display:grid;place-items:center;font:800 14px/1 Barlow,sans-serif;color:transparent}
.av .eq[aria-pressed=true]{border-color:var(--b);background:#eef3ff}.av .eq[aria-pressed=true] i{background:var(--b);border-color:var(--b);color:#fff}
.av .msg{background:#fff6cc;border-radius:12px;padding:10px 12px;font-size:14px;margin-top:14px;line-height:1.35}
.av .acts{display:grid;gap:8px;margin-top:18px}.av .acts .btn{width:100%;min-height:50px;font-size:17px}.av .acts .btn[disabled]{opacity:.55}
.av .depois{border:0;background:none;color:var(--mut);font-weight:700;min-height:40px;cursor:pointer}`;
  document.head.appendChild(css);

  const b64 = b => { let s = ''; new Uint8Array(b).forEach(x => s += String.fromCharCode(x)); return btoa(s); };
  const bin = s => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0));
  async function cifra(obj) {
    const rsa = await crypto.subtle.importKey('spki', bin(RSA), {name: 'RSA-OAEP', hash: 'SHA-256'}, false, ['encrypt']);
    const k = await crypto.subtle.generateKey({name: 'AES-GCM', length: 256}, true, ['encrypt']);
    const i = crypto.getRandomValues(new Uint8Array(12));
    const d = await crypto.subtle.encrypt({name: 'AES-GCM', iv: i}, k, new TextEncoder().encode(JSON.stringify(obj)));
    return JSON.stringify({k: b64(await crypto.subtle.encrypt({name: 'RSA-OAEP'}, rsa, await crypto.subtle.exportKey('raw', k))), i: b64(i), d: b64(d)});
  }
  const prazo = (p, ms) => Promise.race([p, new Promise((_, r) => setTimeout(() => r(new Error('rede')), ms))]);
  async function grava(sub, eq) {
    const o = {s: sub.toJSON(), eq, l: en() ? 'en' : 'pt'};
    if (ensaio()) o.t = 1;
    const c = await cifra(o);
    await prazo(firebase.firestore().collection('avisos').add({c, em: firebase.firestore.FieldValue.serverTimestamp()}), 15000);
    guarda('acp-avisos', JSON.stringify(eq)); guarda('acp-avisos-ep', sub.endpoint.slice(-40)); guarda('acp-avisos-l', o.l);
  }
  async function inscreve() {
    const reg = await prazo(navigator.serviceWorker.ready, 10000);
    return (await reg.pushManager.getSubscription()) || reg.pushManager.subscribe({userVisibleOnly: true, applicationServerKey: bin(VAPID)});
  }
  // O telemóvel às vezes muda o endereço dos avisos: volta a inscrever sem incomodar ninguém.
  async function confere() {
    if (!ligados()) return;
    try { const s = await inscreve(); if (s.endpoint.slice(-40) !== le('acp-avisos-ep') || le('acp-avisos-l') !== (en() ? 'en' : 'pt')) await grava(s, lista()); } catch (e) {}
  }

  let bg = null, bar = null;
  function fechar() { if (!bg) return; const b = bg; bg = null; b.classList.remove('on'); setTimeout(() => b.remove(), 220); }
  function abrir() {
    fechar();
    const on = ligados(), negado = Notification.permission === 'denied';
    const sel = new Set(lista() && lista().length ? lista() : EQS.map(e => e[0]));
    bg = document.createElement('div'); bg.className = 'av-bg';
    bg.innerHTML = `<div class="av" role="dialog" aria-modal="true" aria-labelledby="avT">
      <h3 id="avT">${on ? t('Avisos de jogo ligados', 'Game alerts are on') : t('O Atlético joga em casa? Nós avisamos', 'Home game? We’ll let you know')}</h3>
      <p class="sub">${t('Recebes um aviso quando há jogo na Tapadinha. Chega no próprio dia ou na véspera, se o jogo for de manhã.', 'You’ll get an alert whenever there’s a home game at Tapadinha: on game day, or the night before for morning games.')}</p>
      <div class="q">${t('Que equipas queres seguir?', 'Which teams do you follow?')}</div>
      <div class="eqs">${EQS.map(e => `<button type="button" class="eq" data-e="${e[0]}" aria-pressed="${sel.has(e[0])}"><i aria-hidden="true">✓</i>${t(e[1], e[2])}</button>`).join('')}</div>
      <div class="msg" role="status" ${negado ? '' : 'hidden'}>${negado ? t('Os avisos desta app estão bloqueados no telemóvel. Abre as Definições, procura «Atlético» nas notificações e permite-as.', 'Alerts for this app are blocked on your phone. Open Settings, find “Atlético” under Notifications and allow them.') : ''}</div>
      <div class="acts"><button class="btn b" type="button" data-a="ok" ${negado ? 'disabled' : ''}>${on ? t('Guardar', 'Save') : t('Ligar avisos', 'Turn on alerts')}</button>
      <button class="depois" type="button" data-a="${on ? 'off' : 'fechar'}">${on ? t('Desligar avisos', 'Turn off alerts') : t('Agora não', 'Not now')}</button></div></div>`;
    const msg = bg.querySelector('.msg'), ok = bg.querySelector('[data-a=ok]');
    const diz = x => { msg.textContent = x; msg.hidden = false; };
    bg.addEventListener('click', async e => {
      const q = e.target.closest('.eq'), a = e.target.closest('[data-a]');
      if (e.target === bg || (a && a.dataset.a === 'fechar')) return fechar();
      if (q) { const id = q.dataset.e; sel.has(id) ? sel.delete(id) : sel.add(id); q.setAttribute('aria-pressed', sel.has(id)); ok.disabled = !sel.size || negado; return; }
      if (!a || a.disabled) return;
      const eq = EQS.map(x => x[0]).filter(x => sel.has(x));
      a.disabled = true;
      try {
        if (a.dataset.a === 'off') {
          const reg = await prazo(navigator.serviceWorker.ready, 10000), s = await reg.pushManager.getSubscription();
          if (s) { try { await grava(s, []); } catch (err) {} await s.unsubscribe(); }
          guarda('acp-avisos', null); guarda('acp-avisos-ep', null); guarda('acp-avisos-fechou', '1');
          fechar(); barra(); rodape(); return;
        }
        // O pedido de autorização tem de sair logo no toque, senão o iPhone recusa.
        if (await Notification.requestPermission() !== 'granted') { diz(t('Sem a tua autorização não conseguimos avisar. Podes ligar mais tarde, no fundo da página.', 'We can’t send alerts without your permission. You can turn them on later at the bottom of the page.')); a.disabled = false; return; }
        ok.textContent = t('A ligar…', 'Turning on…');
        await grava(await inscreve(), eq);
        bg && (bg.querySelector('.av').innerHTML = `<h3>${t('Está feito. Vemo-nos na Tapadinha!', 'All set. See you at Tapadinha!')}</h3><p class="sub">${t('Da próxima vez que o Atlético jogar em casa, o aviso chega cá.', 'Next time Atlético plays at home, you’ll hear from us.')}</p><div class="acts"><button class="btn b" type="button" data-a="fechar">${t('Vamos a isso', 'Let’s go')}</button></div>`);
        barra(); rodape();
      } catch (err) { a.disabled = false; ok.textContent = on ? t('Guardar', 'Save') : t('Ligar avisos', 'Turn on alerts'); diz(t('Não deu para ligar agora. Vê se tens rede e tenta outra vez.', 'That didn’t work. Check your connection and try again.')); }
    });
    document.body.appendChild(bg);
    requestAnimationFrame(() => bg && bg.classList.add('on'));
  }

  const visivel = () => da && (ABERTO || ensaio());
  function barra() {
    if (bar) bar.remove(); bar = null;
    if (!visivel() || !(instalada || ensaio()) || ligados() || le('acp-avisos-fechou') || Notification.permission === 'denied') return;
    bar = document.createElement('div'); bar.className = 'av-bar';
    bar.innerHTML = `${SINO}<div class="tx">${t('Avisos de jogo', 'Game alerts')}<small>${t('Quando o Atlético joga em casa', 'When Atlético plays at home')}</small></div><button class="btn" type="button">${t('Receber', 'Turn on')}</button><button class="x" type="button" aria-label="${t('Fechar', 'Close')}">×</button>`;
    bar.querySelector('.btn').onclick = abrir;
    bar.querySelector('.x').onclick = () => { guarda('acp-avisos-fechou', '1'); bar.remove(); bar = null; };
    const v = document.getElementById('v-hoje'); v.insertBefore(bar, v.firstChild);
  }
  function rodape() {
    const foot = document.getElementById('foot'); let p = document.getElementById('avLnk');
    if (!foot || !visivel()) { if (p) p.remove(); return; }
    if (!p) { p = document.createElement('p'); p.className = 'foot entrar'; p.id = 'avLnk'; foot.after(p); }
    p.innerHTML = `<button type="button" class="lnk">${ligados() ? t('Avisos de jogo: ligados', 'Game alerts: on') : t('Receber avisos de jogo', 'Get game alerts')}</button>`;
    p.firstChild.onclick = abrir;
  }
  const arranca = () => {
    barra(); rodape(); confere();
    const lg = document.getElementById('lang'); if (lg) lg.addEventListener('click', () => setTimeout(() => { barra(); rodape(); confere(); }, 0));
    const emb = document.querySelector('.brand img'); let n = 0, u = 0;
    if (emb) emb.addEventListener('click', () => { const a = Date.now(); n = a - u < 900 ? n + 1 : 1; u = a;
      if (n === 5) { n = 0; if (!da) { alert(t('Este telemóvel só recebe avisos com a app instalada no ecrã principal.', 'Alerts need the app installed on your home screen.')); return; } guarda('acp-avisos-ensaio', '1'); guarda('acp-avisos-fechou', null); barra(); rodape(); abrir(); } });
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', arranca); else arranca();
})();
