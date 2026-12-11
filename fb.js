/* Ponte Firebase: dá à app, fora do Claude, a mesma interface que tem lá dentro (window.claude.use).
   Toda a gente lê; só os delegados autorizados (lista «delegados» no Firebase) escrevem. */
(function () {
  if (window.claude || !window.firebase || !window.FB_CONFIG) return;
  firebase.initializeApp(window.FB_CONFIG);
  const auth = firebase.auth(), db = firebase.firestore();
  const pronto = new Promise(r => { const off = auth.onAuthStateChanged(u => { off(); r(u); }); });
  let delegado = null;
  async function souDelegado() {
    if (delegado !== null) return delegado;
    const u = await pronto;
    if (!u || !u.email) return (delegado = false);
    const ref = db.collection('delegados').doc(u.email);
    try { if ((await ref.get()).exists) return (delegado = true); } catch (e) {}
    // O dono entra na lista à primeira vez (as regras só deixam o dono escrever aqui).
    try { await ref.set({desde: new Date().toISOString()}); return (delegado = true); } catch (e) { return (delegado = false); }
  }
  window.claude = {
    use(qual) {
      if (qual === 'db') return Promise.resolve(db);
      if (qual === 'user') return Promise.resolve({canEdit: souDelegado, id: async () => { const u = await pronto; return u ? u.uid : null; }});
      return Promise.reject(new Error('indisponível'));
    }
  };

  /* Entrar / sair, no fundo da página, e a lista de delegados para o dono. */
  const entrar = async () => {
    const p = new firebase.auth.GoogleAuthProvider();
    try { await auth.signInWithPopup(p); location.reload(); }
    catch (e) { if (e && /popup/.test(e.code || '')) auth.signInWithRedirect(p); }
  };
  document.addEventListener('DOMContentLoaded', async () => {
    const pe = document.createElement('p'); pe.className = 'foot entrar';
    const foot = document.getElementById('foot'); foot.after(pe);
    const u = await pronto;
    const en = (document.documentElement.lang || '').startsWith('en');
    if (!u) { pe.innerHTML = `<button type="button" class="lnk">${en ? 'Club staff sign-in' : 'Entrar (delegados)'}</button>`; pe.firstChild.onclick = entrar; return; }
    const ok = await souDelegado();
    pe.innerHTML = `${ok ? 'Delegado' : 'Sem autorização para lançar'} · ${u.email.replace(/(.{2}).*@/, '$1…@')} · <button type="button" class="lnk">Sair</button>`;
    pe.querySelector('button').onclick = () => auth.signOut().then(() => location.reload());
    if (!ok) return;
    // Só o dono consegue ler a lista inteira: se der, mostra a gestão dos delegados.
    let lista;
    try { lista = await db.collection('delegados').get(); } catch (e) { return; }
    const sec = document.createElement('section'); sec.className = 'card delegs';
    const desenha = docs => {
      sec.innerHTML = `<h3>Delegados</h3><p class="hint">Quem está nesta lista pode lançar resultados e preencher planteis. Entra com a conta Google desse email.</p>
        <ul class="man">${docs.map(d => `<li><span>${d.id}</span><button class="del" type="button" data-x="${d.id}" aria-label="Tirar">✕</button></li>`).join('')}</ul>
        <div class="two"><input type="email" id="novoDeleg" placeholder="email@gmail.com"><button class="btn b" type="button" id="addDeleg">Juntar</button></div>`;
    };
    desenha(lista.docs);
    document.getElementById('v-lancar').appendChild(sec);
    sec.addEventListener('click', async e => {
      const x = e.target.closest('[data-x]');
      if (x) { if (x.dataset.x === u.email) return; if (!confirm('Tirar ' + x.dataset.x + ' dos delegados?')) return; await db.collection('delegados').doc(x.dataset.x).delete(); }
      if (e.target.id === 'addDeleg') { const v = document.getElementById('novoDeleg').value.trim().toLowerCase(); if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(v)) return; await db.collection('delegados').doc(v).set({desde: new Date().toISOString()}); }
      if (x || e.target.id === 'addDeleg') desenha((await db.collection('delegados').get()).docs);
    });
  });
})();
