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

  async function revisar() {
    const { data: { session } } = await sb.auth.getSession();
    if (!session) {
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
    }
  }
  revisar();
  window.addEventListener('online', revisar);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) revisar(); });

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
  console.log('%c© Sana tu Mentte · Camila Salazar. Refugio Diario y todo su contenido tienen derechos reservados.', 'font:600 14px sans-serif;color:#A2543F');
})();
