/* Se carga desde sw.js con importScripts('/sw-recordatorios.js'). Elige el texto guardado en el teléfono. */
function elegirAviso(tipo, d, ahora) {
  const f = new Date(ahora - 5 * 36e5), dia = Math.round(Date.UTC(f.getFullYear(), f.getMonth(), f.getDate()) / 864e5);
  const nom = d && d.nombre ? ', ' + d.nombre : '';
  if (tipo === 'mediodia') {
    if (d && d.compromiso && d.compromiso.dia === dia) return { t: 'Una pausa para ti' + nom, b: d.compromiso.texto };
    if (d && d.hecho && d.fin) return { t: 'Una pausa para ti' + nom, b: 'Inhala y exhala despacio. Tu audio de la tarde te espera en Refugio.' };
    return { t: 'Una pausa para ti' + nom, b: 'Inhala y exhala despacio. Tu paso de hoy te espera cuando tengas unos minutos.' };
  }
  if (d && d.hecho && (d.fin || d.dia === dia)) return { t: 'Buenos días' + nom, b: 'Inhala, exhala y empieza con calma. Tu audio de la mañana te espera en Refugio.' };
  const v = d && (d.hecho && !d.fin ? d.sigue : d.hoy);
  return { t: 'Buenos días' + nom, b: v ? `${v[0]} ${v[1]}. Tu paso de hoy ya está abierto.` : 'Tu paso de hoy ya está abierto. Ven a tu Refugio unos minutos.' };
}
self.addEventListener('push', e => {
  let tipo = 'manana'; try { tipo = e.data.json().tipo; } catch (_) {}
  e.waitUntil((async () => {
    let d = null;
    try { const r = await (await caches.open('refugio-privado')).match('/__recordatorios'); if (r) d = await r.json(); } catch (_) {}
    const a = elegirAviso(tipo, d, Date.now());
    await self.registration.showNotification(a.t, { body: a.b, icon: '/icono-192.png', badge: '/icono-192.png', tag: 'refugio-' + tipo, lang: 'es', data: { tipo } });
  })());
});
self.addEventListener('notificationclick', e => {
  e.notification.close();
  e.waitUntil((async () => {
    const ws = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
    const w = ws.find(c => new URL(c.url).pathname.startsWith('/app/')); // sin recargar: puede estar sonando un audio
    return w ? w.focus() : self.clients.openWindow('/');
  })());
});
