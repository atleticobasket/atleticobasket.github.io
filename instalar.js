/* Instalar a app no telemóvel.
   Android (Chrome, Edge, Samsung): botão que abre a instalação do próprio telemóvel.
   iPhone (Safari, Chrome e outros): guia de 3 passos, porque a Apple não deixa instalar com um botão.
   Dentro do Instagram, Facebook, TikTok, etc.: avisa que é preciso abrir no browser. */
(() => {
  const ua = navigator.userAgent || '';
  const instalada = matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
  const iOS = /iPad|iPhone|iPod/.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  const android = /Android/i.test(ua);
  if (instalada) {
    // Conta as instalações, uma vez por telemóvel e sem dados de ninguém: só «iPhone, Android ou outro» e a data.
    const conta = () => { try {
      if (localStorage.getItem('acp-inst') || !window.firebase) return;
      firebase.firestore().collection('instalacoes').add({p: iOS ? 'i' : android ? 'a' : 'o', em: firebase.firestore.FieldValue.serverTimestamp()})
        .then(() => { try { localStorage.setItem('acp-inst', '1'); } catch (e) {} }).catch(() => {});
    } catch (e) {} };
    addEventListener('load', () => setTimeout(conta, 2500));
    return;
  }
  const movel = iOS || android;
  const dentro = /Instagram|FBAN|FBAV|FB_IAB|FBIOS|Messenger|TikTok|musical_ly|Bytedance|Snapchat|Line\/|LinkedInApp|Twitter|GSA\//i.test(ua) || (android && /; wv\)/.test(ua));
  const qual = /CriOS/.test(ua) ? 'chrome' : /FxiOS|Firefox/.test(ua) ? 'firefox' : /EdgiOS|EdgA/.test(ua) ? 'edge' : /SamsungBrowser/.test(ua) ? 'samsung' : 'safari';
  const LINK = location.origin + location.pathname;
  const en = () => { try { const l = localStorage.getItem('acp-lang'); if (l) return l === 'en'; } catch (e) {} return !/^pt/i.test(navigator.language || 'pt'); };
  const t = (pt, e) => en() ? e : pt;
  const guarda = (k, v) => { try { localStorage.setItem(k, v); } catch (e) {} };
  const le = k => { try { return localStorage.getItem(k); } catch (e) { return null; } };

  const IC = {
    share: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 15V3M8 7l4-4 4 4"/><path d="M6 11H5a1 1 0 0 0-1 1v8a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-8a1 1 0 0 0-1-1h-1"/></svg>',
    mais: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><rect x="4" y="4" width="16" height="16" rx="4"/><path d="M12 8.5v7M8.5 12h7"/></svg>',
    pontos: '<svg viewBox="0 0 24 24" fill="currentColor"><circle cx="5" cy="12" r="2"/><circle cx="12" cy="12" r="2"/><circle cx="19" cy="12" r="2"/></svg>',
    menu: '<svg viewBox="0 0 24 24" fill="currentColor"><circle cx="12" cy="5" r="2"/><circle cx="12" cy="12" r="2"/><circle cx="12" cy="19" r="2"/></svg>',
    tel: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="6" y="2" width="12" height="20" rx="3"/><path d="M12 7v7M9 11l3 3 3-3"/></svg>'
  };
  const css = document.createElement('style');
  css.textContent = `
.inst-bar{display:flex;align-items:center;gap:10px;background:var(--y);color:var(--n);border-radius:16px;padding:8px 8px 8px 12px;margin:0 0 14px;font-weight:700;line-height:1.2}
.inst-bar img{width:36px;height:36px;border-radius:9px;flex:none}
.inst-bar .tx{flex:1}.inst-bar .tx small{display:block;font-weight:500;font-size:13px}
.inst-bar .btn{background:var(--n);color:#fff;min-height:40px;padding:0 14px;flex:none}
.inst-bar .x{border:0;background:none;width:32px;height:40px;font-size:22px;line-height:1;cursor:pointer;color:var(--n);opacity:.6;flex:none;padding:0}
.inst-bg{position:fixed;inset:0;z-index:50;background:rgba(11,22,51,.62);display:flex;align-items:flex-end;justify-content:center;opacity:0;transition:opacity .2s}
.inst-bg.on{opacity:1}
.inst{background:#fff;color:var(--ink);width:100%;max-width:480px;border-radius:24px 24px 0 0;padding:22px 20px calc(18px + env(safe-area-inset-bottom,0px));transform:translateY(24px);transition:transform .25s;max-height:92vh;overflow:auto}
.inst-bg.on .inst{transform:none}
@media(min-width:560px){.inst-bg{align-items:center}.inst{border-radius:24px}}
.inst .cab{display:flex;gap:14px;align-items:center}
.inst .cab img{width:64px;height:64px;border-radius:15px;box-shadow:0 4px 14px rgba(11,22,51,.25);flex:none}
.inst h3{font-family:Anton,Impact,sans-serif;font-weight:400;font-size:24px;line-height:1.08;margin:0 0 4px}
.inst .sub{margin:0;color:var(--mut);font-size:14px;line-height:1.35}
.inst ol{list-style:none;margin:18px 0 0;padding:0;counter-reset:p}
.inst li{counter-increment:p;display:grid;grid-template-columns:34px 1fr;gap:12px;align-items:center;padding:10px 0;border-top:1px solid var(--line);font-size:16px;line-height:1.35}
.inst li::before{content:counter(p);width:34px;height:34px;border-radius:50%;background:var(--b);color:#fff;font:400 18px/34px Anton,Impact,sans-serif;text-align:center}
.inst li b{white-space:nowrap}
.inst .ic{display:inline-flex;vertical-align:-6px;width:26px;height:26px;padding:3px;border-radius:7px;background:#e8eefb;color:var(--b);margin:0 2px}
.inst .ic svg{width:100%;height:100%}
.inst .nota{background:#fff6cc;border-radius:12px;padding:10px 12px;font-size:14px;margin-top:14px;line-height:1.35}
.inst .acts{display:grid;gap:8px;margin-top:18px}
.inst .acts .btn{width:100%;min-height:50px;font-size:17px}
.inst .depois{border:0;background:none;color:var(--mut);font-weight:700;min-height:40px;cursor:pointer}
.inst .qr{display:block;width:190px;height:190px;margin:16px auto 6px;image-rendering:pixelated}
.inst .url{text-align:center;font-weight:800;color:var(--b);font-size:17px}
.gi-bg{position:fixed;inset:0;z-index:50;background:rgba(11,22,51,.5);opacity:0;transition:opacity .2s}
.gi-bg.on{opacity:1}
.gi{position:absolute;top:0;left:0;right:0;max-width:520px;margin:0 auto;background:#fff;color:var(--ink);border-radius:0 0 22px 22px;padding:calc(10px + env(safe-area-inset-top,0px)) 14px 12px 16px;box-shadow:0 10px 30px rgba(11,22,51,.35);transform:translateY(-16px);transition:transform .25s}
.gi-bg.on .gi{transform:none}
.gi .cab{display:flex;align-items:center;gap:10px}
.gi .cab img{width:40px;height:40px;border-radius:10px;flex:none}
.gi h3{flex:1;font-family:Anton,Impact,sans-serif;font-weight:400;font-size:21px;line-height:1.1;margin:0}
.gi .x{border:0;background:#eef1f6;color:var(--n);width:36px;height:36px;border-radius:50%;font-size:22px;line-height:1;cursor:pointer;flex:none;padding:0}
.gi ol{list-style:none;margin:6px 0 0;padding:0;counter-reset:p}
.gi li{counter-increment:p;display:grid;grid-template-columns:30px 1fr;gap:10px;align-items:start;padding:7px 0;border-top:1px solid var(--line);font-size:15.5px;line-height:1.3}
.gi li::before{content:counter(p);width:30px;height:30px;border-radius:50%;background:var(--b);color:#fff;font:400 16px/30px Anton,Impact,sans-serif;text-align:center}
.gi li b{white-space:nowrap}
.gi li small{display:block;color:var(--mut);font-size:13px;margin-top:3px}
.gi .ic{display:inline-flex;vertical-align:-7px;width:28px;height:28px;padding:4px;border-radius:8px;background:#e8eefb;color:var(--b);margin:0 1px}
.gi .ic svg{width:100%;height:100%}
.gi .ios{display:flex;align-items:center;justify-content:space-between;gap:10px;margin-top:6px;background:#f2f2f7;color:#000;border-radius:11px;padding:8px 12px;font:400 15.5px/1.2 -apple-system,system-ui,sans-serif}
.gi .ios svg{width:22px;height:22px;flex:none}
.gi .barra{display:flex;align-items:center;gap:8px;margin-top:6px;background:#eef0f3;color:#3c4043;border-radius:999px;padding:4px 5px 4px 14px;font:400 14.5px/1.2 -apple-system,system-ui,sans-serif}
.gi .barra>span:first-child{flex:1;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.gi .barra .ic{background:#fff;border-radius:50%;box-shadow:0 0 0 3px var(--y);margin:3px;vertical-align:0;flex:none}
.gi .ios.az{display:inline-flex;color:#007aff;font-weight:600;padding:7px 14px}
.gi-seta{position:absolute;bottom:calc(10px + env(safe-area-inset-bottom,0px));display:flex;flex-direction:column;align-items:center;gap:3px;color:var(--y);font-weight:800;font-size:15px;filter:drop-shadow(0 2px 6px rgba(11,22,51,.55));animation:gis 1.1s ease-in-out infinite;pointer-events:none}
.gi-seta.dir{right:12px;align-items:flex-end}.gi-seta.dir svg{margin-right:10px}
.gi-seta.meio{left:50%;margin-left:-60px;width:120px}
.gi-seta span{background:var(--y);color:var(--n);border-radius:999px;padding:5px 12px}
.gi-seta svg{width:34px;height:34px}
@keyframes gis{50%{transform:translateY(8px)}}
@media(prefers-reduced-motion:reduce){.gi-seta{animation:none}}
@media(max-height:600px){.gi li{padding:6px 0;font-size:15px}.gi li small{display:none}.gi .barra{margin-top:3px;padding:1px 3px 1px 14px}.gi .barra .ic{width:26px;height:26px}.gi .cab img{width:34px;height:34px}.gi .x{width:32px;height:32px}.gi .ios{margin-top:4px;padding:6px 12px}.gi h3{font-size:19px}}`;
  document.head.appendChild(css);

  let pedido = null, bar = null, bg = null;
  const ic = k => `<span class="ic">${IC[k]}</span>`;

  function passos() {
    if (dentro) return {
      tit: t('Abre primeiro no browser', 'Open it in your browser first'),
      sub: t('Estás a ver isto dentro de outra app (Instagram, Facebook…). Daqui não dá para instalar.', 'You’re viewing this inside another app (Instagram, Facebook…). You can’t install it from here.'),
      li: [t(`Toca em ${ic('pontos')} ou ${ic('menu')}, no canto de cima`, `Tap ${ic('pontos')} or ${ic('menu')} in the top corner`),
        t(`Escolhe <b>«Abrir no ${iOS ? 'Safari' : 'Chrome'}»</b> ou <b>«Abrir no browser»</b>`, `Choose <b>“Open in ${iOS ? 'Safari' : 'Chrome'}”</b> or <b>“Open in browser”</b>`),
        t('Lá, toca em <b>Instalar</b>', 'Then tap <b>Install</b>')],
      copiar: true
    };
    if (android) return pedido ? {
      tit: t('Põe a app no teu telemóvel', 'Add the app to your phone'),
      sub: t('Fica com o ícone do Atlético, abre em ecrã inteiro e atualiza-se sozinha. É grátis e não ocupa espaço.', 'You get the Atlético icon, it opens full screen and updates on its own. It’s free and takes up no space.'),
      li: [], nativo: true
    } : {
      tit: t('Põe a app no teu telemóvel', 'Add the app to your phone'),
      sub: t('São 3 toques e fica com o ícone do Atlético, como qualquer app.', 'Three taps and the Atlético icon is on your Home Screen, just like any other app.'),
      li: [t(`Toca no menu ${ic('menu')} do browser, em cima à direita`, `Tap the browser menu ${ic('menu')} in the top right`),
        t('Escolhe <b>«Instalar app»</b> ou <b>«Adicionar ao ecrã principal»</b>', 'Choose <b>“Install app”</b> or <b>“Add to Home screen”</b>'),
        t('Confirma em <b>«Instalar»</b>', 'Tap <b>“Install”</b> to confirm')]
    };
    return pedido ? {
      tit: t('Instalar no computador', 'Install on this computer'),
      sub: t('Abre numa janela própria, como uma app. No telemóvel é ainda melhor: aponta a câmara ao código.', 'Opens in its own window, like an app. It’s even better on a phone: point your camera at the code.'),
      li: [], nativo: true, qr: true
    } : {
      tit: t('Feita para o telemóvel', 'Made for your phone'),
      sub: t('Aponta a câmara do telemóvel a este código e toca em Instalar.', 'Point your phone camera at this code and tap Install.'),
      li: [], qr: true
    };
  }

  /* iPhone: a Apple não deixa instalar com um botão, por isso o guia fica no cimo do ecrã, à vista,
     enquanto a pessoa toca nos botões do browser (o menu de partilha só tapa a metade de baixo). */
  function guiaIOS() {
    fechar(); guarda('acp-inst-visto', '1');
    const v = +((ua.match(/Version\/(\d+)/) || [])[1]) || 0, novo = qual === 'safari' && v >= 26;
    const um = qual === 'safari'
      ? novo ? t(`Toca em ${ic('pontos')}, em baixo à direita, e depois em <b>Partilhar</b> ${ic('share')}<small>Se já vês ${ic('share')} na barra, toca-lhe logo.</small>`,
                 `Tap ${ic('pontos')} in the bottom right, then <b>Share</b> ${ic('share')}<small>Already see ${ic('share')} in the bar? Tap that.</small>`)
             : t(`Toca em <b>Partilhar</b> ${ic('share')}, na barra de baixo`, `Tap <b>Share</b> ${ic('share')} in the bottom bar`)
      : qual === 'chrome' ? t('Toca em <b>Partilhar</b>, no fim da barra do endereço do Chrome:', 'Tap <b>Share</b> at the end of Chrome’s address bar:')
          + `<span class="barra"><span>${location.host}</span>${ic('share')}</span>`
      : t(`Abre o menu ${ic('pontos')} e toca em <b>Partilhar</b> ${ic('share')}`, `Open the ${ic('pontos')} menu and tap <b>Share</b> ${ic('share')}`);
    const seta = qual !== 'safari' ? '' : `<div class="gi-seta ${novo ? 'dir' : 'meio'}"><span>${t('Começa aqui', 'Start here')}</span><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M12 4v15M5 13l7 7 7-7"/></svg></div>`;
    bg = document.createElement('div'); bg.className = 'gi-bg';
    bg.innerHTML = `<div class="gi" role="dialog" aria-labelledby="instT">
      <div class="cab"><img src="icons/icon-192.png" alt=""><h3 id="instT">${t('Põe a app no teu iPhone', 'Add the app to your iPhone')}</h3><button class="x" type="button" data-a="fechar" aria-label="${t('Fechar', 'Close')}">×</button></div>
      <ol>
        <li><span>${um}</span></li>
        <li><span>${t('Na lista, escolhe:', 'In the list, choose:')}<span class="ios"><span>${t('Adicionar ao ecrã principal', 'Add to Home Screen')}</span>${IC.mais}</span><small>${t('Não o vês? Desce na lista, ou toca em «Ver mais».', 'Don’t see it? Scroll down, or tap “View More”.')}</small></span></li>
        <li><span>${t('Em cima, à direita, toca em', 'In the top right, tap')} <span class="ios az">${t('Adicionar', 'Add')}</span></span></li>
      </ol></div>${seta}`;
    bg.addEventListener('click', e => { if (e.target === bg || e.target.closest('[data-a="fechar"]')) fechar(); });
    document.body.appendChild(bg);
    requestAnimationFrame(() => bg && bg.classList.add('on'));
  }

  function fechar() { if (!bg) return; const b = bg; bg = null; b.classList.remove('on'); setTimeout(() => b.remove(), 220); }

  function abrir() {
    if (iOS && !dentro) return guiaIOS();
    fechar(); guarda('acp-inst-visto', '1');
    const p = passos();
    bg = document.createElement('div'); bg.className = 'inst-bg';
    bg.innerHTML = `<div class="inst" role="dialog" aria-modal="true" aria-labelledby="instT">
      <div class="cab"><img src="icons/icon-192.png" alt=""><div><h3 id="instT">${p.tit}</h3><p class="sub">${p.sub}</p></div></div>
      ${p.li.length ? `<ol>${p.li.map(l => `<li><span>${l}</span></li>`).join('')}</ol>` : ''}
      ${p.qr ? `<img class="qr" src="img/qr.png" alt="${t('Código QR da app', 'App QR code')}"><div class="url">${LINK.replace(/^https?:\/\//, '').replace(/\/$/, '')}</div>` : ''}
      <div class="acts">
        ${p.nativo ? `<button class="btn b" type="button" data-a="instalar">${IC.tel.replace('<svg', '<svg width="22" height="22"')} ${t('Instalar', 'Install')}</button>` : ''}
        ${p.copiar ? `<button class="btn b" type="button" data-a="copiar">${t('Copiar o link', 'Copy link')}</button>` : ''}
        ${!p.nativo && !p.copiar ? `<button class="btn b" type="button" data-a="fechar">${t('Percebi', 'Got it')}</button>` : ''}
        ${p.nativo || p.copiar ? `<button class="depois" type="button" data-a="fechar">${t('Agora não', 'Not now')}</button>` : ''}
      </div></div>`;
    bg.addEventListener('click', async e => {
      const a = e.target.closest('[data-a]');
      if (e.target === bg || (a && a.dataset.a === 'fechar')) return fechar();
      if (!a) return;
      if (a.dataset.a === 'copiar') {
        try { await navigator.clipboard.writeText(LINK); a.textContent = t('Link copiado: cola no browser', 'Link copied. Paste it into your browser.'); }
        catch (err) { a.textContent = LINK.replace(/^https?:\/\//, ''); }
      }
      if (a.dataset.a === 'instalar' && pedido) {
        const pd = pedido; pedido = null; fechar(); pd.prompt();
        try { const r = await pd.userChoice; if (r && r.outcome === 'accepted') feito(); else barra(); } catch (err) {}
      }
    });
    document.body.appendChild(bg);
    requestAnimationFrame(() => bg && bg.classList.add('on'));
  }

  function feito() { guarda('acp-inst-feito', '1'); if (bar) { bar.remove(); bar = null; } const l = document.getElementById('instLnk'); if (l) l.remove(); }

  function barra() {
    if (bar) bar.remove(); bar = null;
    if (le('acp-inst-feito')) return;
    const ate = +le('acp-inst-fechou') || 0;
    if (Date.now() < ate) return;
    if (!movel && !pedido) return;
    bar = document.createElement('div'); bar.className = 'inst-bar';
    bar.innerHTML = `<img src="icons/icon-192.png" alt=""><div class="tx">${t('Instala a app', 'Get the app')}<small>${t('Com o ícone do Atlético', 'Atlético on your Home Screen')}</small></div>
      <button class="btn" type="button">${t('Instalar', 'Install')}</button><button class="x" type="button" aria-label="${t('Fechar', 'Close')}">×</button>`;
    bar.querySelector('.btn').onclick = abrir;
    bar.querySelector('.x').onclick = () => { guarda('acp-inst-fechou', String(Date.now() + 14 * 864e5)); bar.remove(); bar = null; };
    const main = document.querySelector('main'); main.insertBefore(bar, main.firstChild);
  }

  function rodape() {
    const foot = document.getElementById('foot'); if (!foot) return;
    let p = document.getElementById('instLnk');
    if (!p) { p = document.createElement('p'); p.className = 'foot entrar'; p.id = 'instLnk'; foot.after(p); }
    p.innerHTML = `<button type="button" class="lnk">${t('Instalar a app no telemóvel', 'Install the app on your phone')}</button>`;
    p.firstChild.onclick = abrir;
  }

  addEventListener('beforeinstallprompt', e => { e.preventDefault(); pedido = e; barra(); if (bg) abrir(); });
  addEventListener('appinstalled', () => { pedido = null; fechar(); feito(); });

  const arranca = () => {
    barra(); rodape();
    const lg = document.getElementById('lang');
    if (lg) lg.addEventListener('click', () => setTimeout(() => { barra(); rodape(); if (bg) abrir(); }, 0));
    // À primeira visita no telemóvel o guia abre sozinho, uma só vez.
    if (movel && !le('acp-inst-visto') && !le('acp-inst-feito')) setTimeout(() => { if (!bg) abrir(); }, 1400);
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', arranca); else arranca();
})();
