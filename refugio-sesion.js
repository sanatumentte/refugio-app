/* Va dentro de la app: mantiene la sesión, revisa el acceso, guarda favoritos en la cuenta y protege la página. */
(function () {
  const C = window.REFUGIO;
  const sb = window.supabase.createClient(C.url, C.key, { auth: { persistSession: true, autoRefreshToken: true } });
  window.refugioSB = sb;

  function enviarToken(t) {
    const sw = navigator.serviceWorker && navigator.serviceWorker.controller;
    if (sw && t) sw.postMessage({ tipo: 'token', token: t });
  }
  sb.auth.onAuthStateChange((ev, s) => {
    if (s && s.access_token) enviarToken(s.access_token);
    if (ev === 'SIGNED_OUT') location.replace('/');
  });

  let luego = 0;
  async function revisar() {
    // Nunca sacar a nadie de un audio: se revisa cuando termine.
    if (window._sonando && window._sonando()) { clearTimeout(luego); luego = setTimeout(revisar, 60000); return; }
    const { data: { session }, error: fallo } = await sb.auth.getSession();
    if (!session) {
      // Al prender la pantalla el internet puede tardar: si la sesión sigue guardada, se espera.
      let guardada = false;
      try { guardada = Object.keys(localStorage).some(k => /^sb-.*-auth-token$/.test(k)); } catch (e) {}
      if (fallo || guardada) { clearTimeout(luego); luego = setTimeout(revisar, 15000); return; }
      if (navigator.onLine) location.replace('/');
      return;
    }
    enviarToken(session.access_token);
    if (!navigator.onLine) return; // sin internet: sigue con lo guardado
    const { data, error } = await sb.rpc('mi_estado');
    if (!error && data !== 'activo') {
      const sw = navigator.serviceWorker && navigator.serviceWorker.controller;
      if (sw) sw.postMessage({ tipo: 'salir' });
      location.replace('/?estado=' + data);
      return;
    }
    // Máximo 2 dispositivos y volver a entrar cada 30 días
    const disp = localStorage.getItem('refugio-dispositivo') || '';
    const { data: dv } = await sb.rpc('revisar_dispositivo', { d: disp });
    if (dv && dv !== 'ok') {
      const sw = navigator.serviceWorker && navigator.serviceWorker.controller;
      if (sw) sw.postMessage({ tipo: 'salir' });
      await sb.auth.signOut({ scope: 'local' });
      location.replace('/?aviso=' + dv);
      return;
    }
    if (!window.__refugioNombre) {
      const { data: n } = await sb.rpc('mi_nombre');
      window.__refugioNombre = (n || '').split(' ')[0];
      window.__refugioCorreo = session.user.email || '';
      marcar();
    }
  }

  /* Cuenta personal: «Refugio de …» en el inicio y «Escuchando como …» en el reproductor */
  const css = document.createElement('style');
  css.textContent = '.rd-cuenta{display:block;font:600 11px Montserrat,sans-serif;letter-spacing:.08em;text-transform:uppercase;opacity:.75;margin-top:4px;text-shadow:0 1px 4px rgba(0,0,0,.45)}' +
    '.rd-escucha{position:absolute;left:0;right:0;bottom:calc(10px + env(safe-area-inset-bottom));text-align:center;font:500 11px Montserrat,sans-serif;color:rgba(255,253,247,.55);z-index:2;pointer-events:none}';
  document.head.appendChild(css);
  function oculto(c) { const [u, d] = c.split('@'); return u ? u.slice(0, 3) + '…@' + (d || '') : ''; }
  function marcar() {
    const nom = window.__refugioNombre, cor = window.__refugioCorreo;
    if (!nom && !cor) return;
    document.querySelectorAll('.hi:not([data-rd])').forEach(el => {
      el.setAttribute('data-rd', '1');
      const s = document.createElement('span'); s.className = 'rd-cuenta';
      s.textContent = 'Refugio de ' + (nom ? nom.charAt(0).toUpperCase() + nom.slice(1) : oculto(cor));
      el.appendChild(s);
    });
    document.querySelectorAll('.playerwrap:not([data-rd])').forEach(el => {
      el.setAttribute('data-rd', '1');
      const s = document.createElement('div'); s.className = 'rd-escucha';
      s.textContent = 'Escuchando como ' + oculto(cor);
      el.appendChild(s);
    });
  }
  new MutationObserver(marcar).observe(document.documentElement, { childList: true, subtree: true });
  revisar();
  window.addEventListener('online', revisar);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) revisar(); });

  /* Si el teléfono tenía abierta una versión vieja, se actualiza sola al volver (solo en Hoy y sin audio) */
  let mirada = Date.now();
  async function version() {
    if (document.hidden || !navigator.onLine || !window.__refugioV || Date.now() - mirada < 600000) return;
    mirada = Date.now();
    try {
      const m = /v:(\d+)/.exec((await (await fetch('/app/semana1.js?nueva')).text()).slice(0, 200));
      const libre = V.screen === 'inicio' && !V.sheet && !(window._sonando && window._sonando());
      if (m && m[1] !== window.__refugioV && libre) location.reload();
    } catch (e) {}
  }
  document.addEventListener('visibilitychange', version);

  /* Favoritos (estrella) guardados en la cuenta */
  window.RefugioFavoritos = {
    async lista() { const { data } = await sb.from('favoritos').select('item'); return (data || []).map(f => f.item); },
    async poner(item) { return sb.from('favoritos').insert({ item }); },
    async quitar(item) { return sb.from('favoritos').delete().eq('item', item); }
  };
  window.refugioSalir = async () => {
    const sw = navigator.serviceWorker && navigator.serviceWorker.controller;
    if (sw) sw.postMessage({ tipo: 'salir' });
    await sb.auth.signOut();
  };

  /* Protección: sin clic derecho, sin teclas de ver código, sin arrastrar imágenes */
  document.addEventListener('contextmenu', e => e.preventDefault());
  document.addEventListener('dragstart', e => { if (e.target.tagName === 'IMG') e.preventDefault(); });
  document.addEventListener('keydown', e => {
    const k = (e.key || '').toLowerCase();
    const ctrl = e.ctrlKey || e.metaKey;
    if (k === 'f12' || (ctrl && e.shiftKey && ['i', 'j', 'c'].includes(k)) || (ctrl && ['u', 's'].includes(k))) {
      e.preventDefault(); e.stopPropagation();
    }
  }, true);
  console.log('%c© Sana tu Mentte · Camila Salazar Ramírez. Refugio Diario y todo su contenido tienen derechos reservados.', 'font:600 14px sans-serif;color:#A2543F');
})();

/* Tarjeta «Para regalar»: solo en Perfil, justo antes del logo */
(function () {
  const ENLACE = 'https://sanatumentte.net/refugio/regalo-app/?src=app_regalo';
  function regalo() {
    try { if (typeof V === 'undefined' || V.screen !== 'perfil') return; } catch (e) { return; }
    const logo = document.querySelector('.scroll > .footlogo');
    if (!logo || document.querySelector('.rd-regalo')) return;
    const t = document.createElement('div');
    t.className = 'card rd-regalo';
    t.style.border = '2px solid #DABB81';
    t.innerHTML = '<span class="kick muted">Para regalar</span>' +
      '<b style="font-family:var(--display);font-size:21px;line-height:1.25;font-weight:600">¿Quieres regalarle Refugio Diario a alguien especial?</b>' +
      '<p class="muted" style="font-size:14.5px;line-height:1.55;margin:0">Un año completo, con una carta escrita por ti.</p>' +
      '<a class="cta s3" style="display:block;box-sizing:border-box;align-self:center;text-align:center;text-decoration:none" href="' + ENLACE + '" target="_blank" rel="noopener">Ver el regalo</a>';
    logo.before(t);
  }
  new MutationObserver(regalo).observe(document.documentElement, { childList: true, subtree: true });
  regalo();
})();
