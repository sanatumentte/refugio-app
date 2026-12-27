/* Pantalla fija como una aplicación: no se agranda, no se encoge ni se corre (Camila 2026-12-27) */
(function () {
  const css = document.createElement('style');
  css.textContent = 'html,body{overscroll-behavior:none}html *{touch-action:pan-x pan-y}.scroll{overscroll-behavior:contain}' +
    '@media (max-width:480px){html,body{overflow:hidden}}';
  document.head.appendChild(css);
  function fija() {
    const m = document.querySelector('meta[name="viewport"]');
    if (m) m.content = 'width=device-width,initial-scale=1,minimum-scale=1,maximum-scale=1,user-scalable=no,viewport-fit=cover';
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', fija); else fija();
  // El iPhone no siempre respeta lo anterior: se frena también el gesto de dos dedos
  const frenar = e => { if (e.cancelable) e.preventDefault(); };
  ['gesturestart', 'gesturechange', 'gestureend'].forEach(t => document.addEventListener(t, frenar, { passive: false }));
  document.addEventListener('touchmove', e => { if (e.touches.length > 1) frenar(e); }, { passive: false });
})();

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

/* Tarjeta «Para regalar»: solo en Perfil, justo antes del logo. Diseño 3, «foto envuelta» (Camila 2026-12-27) */
(function () {
  const ENLACE = 'https://sanatumentte.net/refugio/regalo-app/?src=app_regalo';
  const css = document.createElement('style');
  css.textContent = '.card.rd-regalo{padding:0;gap:0;overflow:hidden;flex-shrink:0;border:2px solid #DABB81;border-radius:26px;text-align:center}' +
    '.rd-foto{position:relative;height:200px;overflow:hidden;background:#8A5A3C url(/app/img/mes-2027-01.jpg) center/cover}' +
    '.rd-cv,.rd-ch{position:absolute}' +
    '.rd-cv{left:50%;margin-left:-17px;width:34px;top:0;bottom:0;background:linear-gradient(90deg,#B98B3E,#F1D79F 28%,#DDB667 55%,#F4DFB0 76%,#B98B3E)}' +
    '.rd-ch{left:0;right:0;top:78px;height:34px;background:linear-gradient(180deg,#B98B3E,#F1D79F 28%,#DDB667 55%,#F4DFB0 76%,#B98B3E)}' +
    '.rd-mono{position:absolute;left:50%;top:13px;width:218px;margin-left:-109px;overflow:visible;filter:drop-shadow(0 6px 6px rgba(58,30,15,.35))}' +
    '.rd-tx{display:flex;flex-direction:column;align-items:center;gap:9px;padding:21px 18px 24px}' +
    '.rd-tx .kick{color:var(--help)}.rd-tx b.rd-t{font-family:var(--display);font-size:24px;line-height:1.2;font-weight:600}.rd-t em{color:var(--help);font-weight:500}' +
    '.rd-tx p{font-size:14.5px;line-height:1.5;margin:0;text-wrap:balance}.rd-tx p b{color:var(--text)}' +
    '.rd-tx .cta{display:block;box-sizing:border-box;margin-top:7px;text-align:center;text-decoration:none}' +
    /* Logo de noche: sin placa, con el nombre en crema (Camila 2026-12-27) */
    '.noche img.footlogo{content:url(/app/img/logo-noche.png);background:none;border-radius:0;padding:0;width:150px;mix-blend-mode:normal}';
  document.head.appendChild(css);
  const cola = '<path d="M113 80C104 112 86 142 54 174L80 171L90 192C112 158 124 122 127 86Z" fill="url(#rdmt)"/><path d="M116 88C106 122 92 148 72 171" stroke="#FBE9BE" stroke-width="2.4" fill="none" opacity=".65"/>';
  const lazo = '<path d="M118 66C98 26 56 0 24 12C-2 23 0 72 17 97C32 116 88 104 118 86Z" fill="url(#rdma)"/><path d="M106 72C84 48 54 36 37 43C25 50 27 70 37 81C54 92 84 86 106 79Z" fill="url(#rdmd)"/><path d="M37 43C25 50 27 70 37 81C44 76 46 52 37 43Z" fill="#DDB360"/><path d="M112 66C92 36 58 14 30 20" stroke="#FBE9BE" stroke-width="4" fill="none" stroke-linecap="round" opacity=".85"/><path d="M112 84C88 98 52 104 30 98" stroke="#FBE9BE" stroke-width="2.5" fill="none" stroke-linecap="round" opacity=".55"/><path d="M116 72C100 62 86 58 74 58M116 80C102 80 90 79 78 78" stroke="#7E551A" stroke-width="1.6" fill="none" opacity=".6"/>';
  const par = x => x + '<g transform="translate(240) scale(-1 1)">' + x + '</g>';
  const MONO = '<svg class="rd-mono" viewBox="0 0 240 196" aria-hidden="true"><defs><linearGradient id="rdma" x1="0" y1="0" x2=".7" y2="1"><stop stop-color="#FBE9BE"/><stop offset=".45" stop-color="#DDB360"/><stop offset="1" stop-color="#9C6E27"/></linearGradient><linearGradient id="rdmd"><stop stop-color="#9C6E27"/><stop offset="1" stop-color="#7E551A"/></linearGradient><linearGradient id="rdmt" x1="1" y1="0" x2="0" y2="1"><stop stop-color="#7E551A"/><stop offset=".35" stop-color="#DDB360"/><stop offset=".7" stop-color="#FBE9BE"/><stop offset="1" stop-color="#9C6E27"/></linearGradient><linearGradient id="rdmk" x1="0" x2="1"><stop stop-color="#9C6E27"/><stop offset=".4" stop-color="#FBE9BE"/><stop offset="1" stop-color="#9C6E27"/></linearGradient></defs>' + par(cola) + '' + par(lazo) + '<path d="M104 60Q120 52 136 60Q143 76 136 94Q120 102 104 94Q97 76 104 60Z" fill="url(#rdmk)"/><path d="M112 60Q108 76 112 94M127 60Q131 76 127 94" stroke="#7E551A" stroke-width="1.5" fill="none" opacity=".5"/></svg>';
  function regalo() {
    try { if (typeof V === 'undefined' || V.screen !== 'perfil') return; } catch (e) { return; }
    const logo = document.querySelector('.scroll > .footlogo');
    if (!logo || document.querySelector('.rd-regalo')) return;
    const t = document.createElement('div');
    t.className = 'card rd-regalo';
    t.innerHTML = '<div class="rd-foto"><i class="rd-cv"></i><i class="rd-ch"></i>' + MONO + '</div>' +
      '<div class="rd-tx"><span class="kick">Para regalar</span>' +
      '<b class="rd-t">¿Quieres regalarle <em>Refugio Diario</em> a alguien especial?</b>' +
      '<p class="muted">Un año completo, <b>con una carta escrita por ti.</b></p>' +
      '<a class="cta s3" href="' + ENLACE + '" target="_blank" rel="noopener">Ver el regalo</a></div>';
    logo.before(t);
  }
  new MutationObserver(regalo).observe(document.documentElement, { childList: true, subtree: true });
  regalo();
})();
