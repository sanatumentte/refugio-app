/* Recordatorios: mañana (versículo del paso) y mediodía (lo que la persona eligió en el paso de hoy).
   PRIVACIDAD: el servidor solo manda «toca el de la mañana» o «toca el del mediodía». El texto se arma aquí
   y se queda en el teléfono; lo que la persona escribe nunca se envía. */
(function () {
  const CLAVE = 'refugio-avisos', DIAS = 3, MAX = 2, GUARDA = '/__recordatorios', CACHE = 'refugio-privado';
  let A = { activo: 0, manana: 1, mediodia: 1, n: 0, ultima: 0, dia: null, paso: null };
  try { Object.assign(A, JSON.parse(localStorage.getItem(CLAVE)) || {}); } catch (e) {}
  const guardar = () => { try { localStorage.setItem(CLAVE, JSON.stringify(A)); } catch (e) {} };
  const diaDe = ms => { const d = new Date(ms - 5 * 36e5); return Math.round(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 864e5); };

  /* ---------- Lo que dice el aviso del mediodía, paso por paso ---------- */
  const q = t => '«' + String(t).trim().replace(/[.\s]+$/, '') + '»';
  const min = t => t ? t.charAt(0).toLowerCase() + t.slice(1) : t;
  const lista = a => a.length > 1 ? a.slice(0, -1).join(', ') + ' y ' + a[a.length - 1] : a[0];
  const llevas = a => a.take && a.take.length ? `De tu audio de hoy te llevas ${lista(a.take.map(min))}. Haz una pausa, inhala y exhala.` : 'Hoy escuchaste tu audio de la semana. Haz una pausa y recuerda la frase que más te gustó.';
  const M = [
    llevas,
    a => a.p2 && `Hoy encontraste tu para qué: ${q(a.p2)}. Que le dé dirección a tu tarde.`,
    a => a.top && `Hoy elegiste cuidar este tesoro: ${a.top}. ¿Qué detalle pequeño puedes tener con él esta tarde?`,
    a => a.what && `Hoy apartaste 10 minutos en la ${min(a.part)}: ${q(a.what)}. Es tiempo para lo que de verdad te importa.`,
    a => a.cosa && `Lo primero de tu semana es ${q(a.cosa)}, el ${a.dia}. Lo demás puede esperar un poco.`,
    a => a.acc && `Hoy elegiste ${q(a.acc)} por tu tesoro ${a.tes}. Con 5 minutos basta.`,
    a => a.pal && `Tu frase para este año: «Este año quiero vivir con más ${a.pal}». ¿Cómo se vería eso esta tarde?`,
    llevas,
    a => { const f = (a.ord && a.ord[0]) || (a.sel && a.sel[0]); return f && `Tu fortaleza número 1 es ${q(f)}. Busca un momento de esta tarde para usarla.`; },
    a => a.fus && a.fus.length && `Hoy recordaste unas gracias que te dieron. Ese día usaste ${q(a.fus[0])}, y sigue en ti.`,
    a => a.acc && a.per && `Tu regalo de esta semana es para ${a.per}: ${q(a.acc)}, el ${a.dia}.`,
    a => a.hl && a.hl.length && `Para lo que hoy te pesa, elegiste apoyarte en ${q(a.hl[0])}. Un paso a la vez, y Dios va contigo.`,
    a => a.lz && a.lz.length && `Hoy diste gracias a Dios por ${q(a.lz[0])}. Haz una pausa y vuelve a decir gracias.`,
    a => a.fz && a.aq && `Tu frase para este año: poner ${q(a.fz)} al servicio de ${q(a.aq)}. Hoy puedes empezar con algo pequeño.`,
    llevas,
    a => a.sem && `Tu paso pequeño de hoy: ${q(a.sem)}. Toma menos de 2 minutos.`,
    (a, x) => a.sem2 && `Tu plan de hoy: cuando ${x.sen(a.sen)}, ${q(a.sem2)}.`,
    a => a.que && `Hoy elegiste dejar listo el camino: ${q(a.que)}.`,
    a => a.vol && `Tu plan para volver: ${q(a.vol)}. Siempre se puede volver a empezar.`,
    a => a.fr && `Hoy te dijiste: ${q(a.fr)}. Vuelve a leerlo despacio.`,
    a => a.paso && `Tu paso pequeño de cada día: ${q(a.paso)}. Hoy también cuenta.`,
    llevas,
    a => a.dm && `Hoy viste lo que sí depende de ti: ${q(a.dm)}. Lo demás, déjalo en manos de Dios.`,
    a => a.ajt && `Así ajustaste tu meta: ${q(a.ajt)}. Es otro camino, con el mismo rumbo.`,
    a => a.forma && `Hoy encontraste otra forma de vivir lo que te importa: ${q(a.forma)}.`,
    a => a.fr4 && `Hoy elegiste hablarte así: ${q(a.fr4)}. Dítelo ahora, despacio.`,
    a => a.cam && `Este mes algo cambió en ti: ${q(a.cam)}. Eso también cuenta.`,
    () => 'Hoy armaste tu brújula para el año. Vuelve a ella cuando necesites recordar hacia dónde vas.'
  ];
  const SEN = { 'Terminar el desayuno': 'termines el desayuno', 'Lavarme los dientes': 'te laves los dientes', 'Preparar el café': 'prepares el café', 'Llegar a casa': 'llegues a casa', 'Acostarme': 'te acuestes' };
  const extra = { sen: v => SEN[v] || 'llegue tu señal (' + q(v || '') + ')' };
  function mediodia(i, a) {
    let t = ''; try { t = M[i] && M[i](a || {}, extra); } catch (e) {}
    return t || 'Hoy diste tu paso. Haz una pausa y recuerda lo que elegiste esta mañana.';
  }

  /* Deja en el teléfono lo que dirán los avisos */
  async function anotar() {
    try {
      const i = todayIdx(), v = k => (window.RD_VL || [])[Math.min(k, STEPS.length - 1)] || null;
      if (S.done[i] && A.paso !== i) { A.paso = i; A.dia = diaDe(Date.now()); guardar(); }
      const d = { dia: diaDe(Date.now()), nombre: S.name || '', hecho: !!S.done[i], fin: i >= STEPS.length - 1,
        hoy: v(i), sigue: v(i + 1), compromiso: A.paso === i ? { dia: A.dia, texto: mediodia(i, S.ans[i]) } : null };
      if (window.RD_AVISO) Object.assign(d, window.RD_AVISO(d.dia) || {}); // camino de diciembre
      const t = JSON.stringify(d); if (t === anotar.t) return d; anotar.t = t;
      await (await caches.open(CACHE)).put(GUARDA, new Response(t));
      return d;
    } catch (e) {}
  }

  /* ---------- Encender y apagar ---------- */
  const iphone = /iPhone|iPad|iPod/.test(navigator.userAgent);
  const instalada = () => navigator.standalone === true || matchMedia('(display-mode: standalone)').matches;
  const puede = () => 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window;
  const permiso = () => 'Notification' in window ? Notification.permission : 'default';
  const prendido = () => !!A.activo && permiso() === 'granted';
  const llave = s => Uint8Array.from(atob((s + '='.repeat((4 - s.length % 4) % 4)).replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0));
  async function sincronizar() {
    const sb = window.refugioSB, disp = localStorage.getItem('refugio-dispositivo') || '';
    if (!sb) throw new Error('sin conexión');
    const reg = await navigator.serviceWorker.ready;
    if (!prendido() || (!A.manana && !A.mediodia)) {
      const s = await reg.pushManager.getSubscription(); if (s) await s.unsubscribe();
      const { error } = await sb.rpc('quitar_aviso', { d: disp }); if (error) throw error;
      return;
    }
    const s = await reg.pushManager.getSubscription() || await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: llave(window.REFUGIO.avisos) });
    const j = s.toJSON();
    const { error } = await sb.rpc('guardar_aviso', { d: disp, punto: j.endpoint, llave_p: j.keys.p256dh, llave_a: j.keys.auth,
      zona_h: Intl.DateTimeFormat().resolvedOptions().timeZone, hora_m: S.hour || '07:30', con_manana: !!A.manana, con_mediodia: !!A.mediodia });
    if (error) throw error;
  }
  const decir = t => { try { toast(t); } catch (e) {} };
  const pinta = () => { try { if (V.screen === 'perfil') same(); } catch (e) {} };
  async function encender() {
    if (!puede()) { cerrar(); decir(iphone && !instalada() ? 'En iPhone, primero instala Refugio en tu celular' : 'Este navegador no permite recordatorios'); return; }
    const p = await Notification.requestPermission();
    if (p !== 'granted') { cerrar(); decir('Puedes activarlos después en Perfil'); pinta(); return; }
    A.activo = 1; if (!A.manana && !A.mediodia) A.manana = A.mediodia = 1; guardar(); await anotar();
    try { await sincronizar(); decir('Listo: te acompaño durante el día'); } catch (e) { A.activo = 0; guardar(); decir('No pudimos activarlos. Intenta de nuevo con internet'); }
    cerrar(); pinta();
  }
  async function cambiar(k) {
    if (!prendido()) { A.manana = A.mediodia = 0; A[k] = 1; return encender(); }
    const antes = Object.assign({}, A); A[k] = A[k] ? 0 : 1; if (!A.manana && !A.mediodia) A.activo = 0; guardar(); pinta();
    try { await sincronizar(); } catch (e) { A = antes; guardar(); pinta(); decir('No se guardó el cambio. Intenta con internet'); }
  }

  /* ---------- Pantallas ---------- */
  const css = document.createElement('style');
  css.textContent = `
.rr{position:fixed;inset:0;z-index:8900;overflow:hidden;background:#123F4B;color:#3A2A22;font:15px/1.5 Montserrat,system-ui,sans-serif}
.rr *{box-sizing:border-box;min-width:0}
.rr .bg{position:absolute;inset:0;background:url(/app/img/momento-tarde.jpg) 22% center/cover}
.rr .bg::after{content:"";position:absolute;inset:0;background:linear-gradient(180deg,rgba(13,59,71,.1),rgba(13,40,48,.55))}
.rr .pan{position:absolute;inset:0;overflow-y:auto;display:flex;flex-direction:column;max-width:480px;margin:0 auto;padding:calc(20px + env(safe-area-inset-top)) 18px calc(18px + env(safe-area-inset-bottom))}
.rr .hoja{margin-top:auto;background:rgba(255,253,247,.95);-webkit-backdrop-filter:blur(10px);backdrop-filter:blur(10px);border-radius:24px;padding:22px 18px 10px;box-shadow:0 -6px 30px rgba(0,0,0,.25);animation:rr-s .9s ease-out both}
@keyframes rr-s{from{transform:translateY(40px);opacity:0}}
.rr h2{font:600 26px/1.1 'Playfair Display',serif;color:#0D3B47;margin:0 0 10px;outline:none}
.rr mark{background:linear-gradient(transparent 55%,#F2C94C 55%);color:inherit}
.rr p{margin:0 0 14px;font-size:14.5px;color:#6E5A4E}
.rr .fr{display:flex;gap:12px;align-items:center;background:#F5E8DA;border-radius:16px;padding:12px;margin-bottom:10px;font-size:13.5px;line-height:1.35}
.rr .fr svg{flex:none;color:#B0735A}.rr .fr b{display:block;color:#0D3B47;font-size:14.5px}
.rr button{font-family:inherit;cursor:pointer;width:100%;border:0}
.rr .si{min-height:52px;border-radius:14px;background:#165A6C;color:#fff;font-weight:700;font-size:15px;margin-top:6px}
.rr .no{min-height:44px;background:none;color:#6E5A4E;font-weight:600;font-size:14px;margin-top:4px}
.rrf{display:flex;align-items:center;gap:12px;padding:8px 0}.rrf+.rrf{border-top:1px solid var(--line)}
.rrf>span{flex:1;font-size:12.5px;line-height:1.4;color:var(--muted)}.rrf b{display:block;font-size:14.5px;color:var(--text)}
.rrsw{flex:none;width:50px;height:44px;border:0;padding:0;background:none;display:flex;align-items:center}
.rrsw i{width:50px;height:30px;border-radius:99px;background:var(--line);position:relative;transition:background .2s}
.rrsw i::after{content:"";position:absolute;top:3px;left:3px;width:24px;height:24px;border-radius:50%;background:#FFFDF7;box-shadow:0 1px 4px rgba(0,0,0,.3);transition:transform .2s}
.rrsw[aria-checked=true] i{background:#165A6C}.rrsw[aria-checked=true] i::after{transform:translateX(20px)}
@media(prefers-reduced-motion:reduce){.rr .hoja{animation:none}.rrsw i,.rrsw i::after{transition:none}}`;
  document.head.appendChild(css);
  const SOL = '<svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6L7 7M17 17l1.4 1.4M5.6 18.4L7 17M17 7l1.4-1.4"/></svg>';
  const TAZA = '<svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 10h12v5a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5zM16 11h2a2.5 2.5 0 0 1 0 5h-2M8 3v3M12 3v3"/></svg>';
  let capa = null;
  function cerrar() { if (capa) { capa.remove(); capa = null; } }
  function invitar() {
    capa = document.createElement('div'); capa.className = 'rr';
    capa.setAttribute('role', 'dialog'); capa.setAttribute('aria-modal', 'true'); capa.setAttribute('aria-labelledby', 'rr-t');
    capa.innerHTML = `<div class="bg"></div><div class="pan"><div class="hoja"><h2 id="rr-t" tabindex="-1">¿Te acompaño <mark>durante el día</mark>?</h2>
      <p>Dos recordatorios cortos para volver a lo que es importante para ti.</p>
      <div class="fr">${SOL}<span><b>En la mañana</b>El versículo de tu paso, a la hora que elijas.</span></div>
      <div class="fr">${TAZA}<span><b>Al mediodía</b>Lo que elegiste en tu ejercicio de hoy.</span></div>
      <button class="si" data-rr="si">Activar recordatorios</button><button class="no" data-rr="no">Ahora no</button></div></div>`;
    capa.addEventListener('click', e => { const b = e.target.closest('[data-rr]'); if (!b) return; if (b.dataset.rr === 'si') encender(); else cerrar(); });
    document.body.appendChild(capa); capa.querySelector('#rr-t').focus({ preventScroll: true });
  }
  /* Se ofrece en Hoy, después de terminar el primer paso; con «Ahora no» vuelve una sola vez, a los 3 días */
  function revisar() {
    anotar();
    if (capa || A.activo || A.n >= MAX || document.hidden || !puede() || permiso() === 'denied') return;
    if (A.n && Date.now() - A.ultima < DIAS * 864e5) return;
    try { if (!Object.keys(S.done).length || V.screen !== 'inicio' || V.sheet || V.celeb != null || V.dopen != null || V.nameEdit || document.querySelector('.tour,.ri') || (window._sonando && window._sonando())) return; } catch (e) { return; }
    A.n++; A.ultima = Date.now(); guardar(); invitar();
  }
  const sw = (k, t, s) => `<div class="rrf"><span><b>${t}</b>${s}</span><button class="rrsw" role="switch" aria-checked="${prendido() && !!A[k]}" aria-label="Recordatorio: ${t}" data-rr-sw="${k}"><i></i></button></div>`;
  window.RefugioRecordatorios = {
    mediodia, anotar, encender, invitar, estado: () => A,
    tarjeta: () => `<div class="card"><span class="kick muted">Recordatorios</span>
      ${sw('manana', 'En la mañana', 'El versículo de tu paso.')}<input type="time" value="${S.hour}" data-in="hour" aria-label="Hora del recordatorio de la mañana">
      ${sw('mediodia', 'Al mediodía', 'Lo que elegiste en tu ejercicio de hoy, a las 12:00.')}
      ${permiso() === 'denied' ? '<p style="font-size:12.5px;color:var(--help)">Tu celular tiene apagadas las notificaciones de Refugio. Actívalas en Ajustes → Notificaciones → Refugio.</p>' : !puede() && iphone && !instalada() ? '<p style="font-size:12.5px;color:var(--help)">En iPhone, primero instala Refugio en tu celular (abajo: «Instalar en mi celular»).</p>' : ''}
      <p style="font-size:12px" class="muted">Lo que escribes se queda en tu teléfono.</p></div>`
  };
  document.addEventListener('click', e => { const b = e.target.closest('[data-rr-sw]'); if (b) cambiar(b.dataset.rrSw); });
  document.addEventListener('change', e => { if (e.target.dataset && e.target.dataset.in === 'hour' && prendido()) sincronizar().catch(() => decir('La hora nueva se guardará cuando haya internet')); });
  document.addEventListener('visibilitychange', () => { if (document.hidden) anotar(); else revisar(); });
  window.addEventListener('load', () => { revisar(); if (prendido() && navigator.onLine) setTimeout(() => sincronizar().catch(() => {}), 5000); });
  setInterval(revisar, 4000);
})();
