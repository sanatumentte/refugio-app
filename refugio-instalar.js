/* Aviso «Lleva tu Refugio contigo» y pasos para instalar en Android y iPhone (aprobado por Camila 2026-12-11, REGLAS 5 · 1c).
   Sale al entrar por primera vez; con «Ahora no» vuelve a los 3 días, máximo 2 veces más. Nunca en computador ni si ya está instalada. */
(function () {
  const CLAVE = 'refugio-instalar', DIAS = 3, MAX = 3;
  const UA = navigator.userAgent;
  const cel = /iPhone|iPod/.test(UA) ? 'iphone' : /Android/.test(UA) ? 'android' : null;
  const safari = cel === 'iphone' && /Version\/[\d.]+.*Safari/.test(UA) && !/CriOS|FxiOS|EdgiOS|OPT\/|OPiOS|GSA\/|DuckDuckGo|Instagram|FBA[NV]|TikTok|musical_ly|Line\//.test(UA);
  const instalada = () => navigator.standalone === true || ['standalone', 'fullscreen', 'minimal-ui'].some(m => matchMedia('(display-mode: ' + m + ')').matches);

  let E = { n: 0, ultima: 0, hecho: 0 };
  try { Object.assign(E, JSON.parse(localStorage.getItem(CLAVE)) || {}); } catch (e) {}
  const guardar = () => { try { localStorage.setItem(CLAVE, JSON.stringify(E)); } catch (e) {} };

  /* Chrome avisa cuando permite abrir directo su ventana de instalar */
  let ventana = null, capa = null, foco = null, desdePerfil = false;
  window.addEventListener('beforeinstallprompt', e => { e.preventDefault(); ventana = e; });
  window.addEventListener('appinstalled', () => { ventana = null; listo(); });

  const css = document.createElement('style');
  css.textContent = `
.ri{--crema:#FFFDF7;--pet:#165A6C;--petd:#0D3B47;--terra:#B0735A;--oro:#DABB81;--txt:#3A2A22;--suave:#6E5A4E;--lin:#D9BFA9;position:fixed;inset:0;z-index:9000;overflow:hidden;background:#123F4B;color:var(--txt);font:15px/1.5 Montserrat,system-ui,sans-serif}
.ri *{box-sizing:border-box;min-width:0}
.ri .bg{position:absolute;inset:-20px;background:url(/app/img/paisaje-entrada.jpg) center/cover}
.ri .bg.b{filter:blur(6px)}
.ri .velo{position:absolute;inset:0;background:linear-gradient(180deg,rgba(13,59,71,.25),rgba(13,59,71,.05) 40%,rgba(13,40,48,.55))}
.ri .velo.c{background:rgba(255,253,247,.62)}
.ri .pan{position:absolute;inset:0;overflow-y:auto;padding:calc(20px + env(safe-area-inset-top)) 18px calc(18px + env(safe-area-inset-bottom));display:flex;flex-direction:column;max-width:480px;margin:0 auto}
.ri .pan>*{flex-shrink:0}
.ri .sello{align-self:flex-end;width:52px;height:52px}
.ri .sal{align-self:flex-start;font-family:'Shadows Into Light Two',cursive;color:#F6DDA6;font-size:23px;line-height:1.4;padding:2px 14px 4px;border-radius:999px;background:rgba(18,63,75,.62);-webkit-backdrop-filter:blur(6px);backdrop-filter:blur(6px);margin-top:6px}
.ri .tit{font-family:'Playfair Display',serif;font-weight:600;font-size:34px;line-height:1.05;color:#fff;text-shadow:0 2px 14px rgba(0,0,0,.45);margin:8px 0 4px}
.ri .fec{color:#fff;font-size:13px;text-shadow:0 1px 6px rgba(0,0,0,.5);margin-bottom:18px}
.ri .hoja{margin-top:auto;background:rgba(255,253,247,.94);-webkit-backdrop-filter:blur(10px);backdrop-filter:blur(10px);border-radius:24px;padding:20px 18px 10px;box-shadow:0 -6px 30px rgba(0,0,0,.25);animation:ri-sube 1.2s ease-out both}
@keyframes ri-sube{from{transform:translateY(40px);opacity:0}}
.ri .ic{display:flex;gap:14px;align-items:center}
.ri .ic img{width:64px;height:64px;border-radius:16px;box-shadow:0 4px 14px rgba(0,0,0,.2);flex:none}
.ri h2{font-family:'Playfair Display',serif;font-weight:600;color:var(--petd);margin:0;outline:none}
.ri .hoja h2{font-size:24px;line-height:1.1}
.ri mark{background:linear-gradient(transparent 55%,#F2C94C 55%);color:inherit}
.ri .hoja p{margin:12px 0 14px;font-size:14.5px;color:var(--suave)}
.ri .ben{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin-bottom:14px}
.ri .ben div{background:#F5E8DA;border-radius:14px;padding:10px 6px;text-align:center;font-size:11.5px;font-weight:600;color:var(--petd);line-height:1.25}
.ri .ben svg{display:block;margin:0 auto 4px}
.ri button{font-family:inherit;cursor:pointer}
.ri .btn{display:block;width:100%;min-height:52px;border-radius:14px;background:var(--pet);color:#fff;font-weight:700;font-size:15px;border:0}
.ri .btn2{display:block;width:100%;min-height:44px;margin-top:6px;background:none;border:0;color:var(--suave);font-weight:600;font-size:14px}
.ri .vol{align-self:flex-start;min-height:44px;padding:0 12px 0 0;background:none;border:0;font-weight:600;color:var(--pet);font-size:14px}
.ri .pas h2{font-size:30px;line-height:1.1;margin:4px 0}
.ri .pas h2 i{font-style:normal;border:2px solid var(--terra);border-radius:50% 46% 52% 48%;padding:0 6px}
.ri .sub{font-size:14px;color:var(--suave);margin:0 0 14px}
.ri .paso{display:flex;gap:12px;background:rgba(255,253,247,.9);border:1px solid var(--lin);border-radius:18px;padding:13px 12px;margin-bottom:11px;align-items:center}
.ri .num{flex:none;width:30px;height:30px;border-radius:50%;background:var(--oro);color:var(--petd);font-weight:700;display:grid;place-items:center;font-size:14px}
.ri .paso b{color:var(--petd)}
.ri .paso .t{font-size:14.5px;line-height:1.35;flex:1}
.ri .dib{flex:none;width:92px;height:68px;border-radius:12px;background:#fff;border:1px solid #e9ddd0;position:relative;overflow:hidden}
.ri .dedo{position:absolute;width:22px;height:22px;border-radius:50%;border:3px solid var(--terra);background:rgba(176,115,90,.18);animation:ri-late 1.6s ease-in-out infinite}
@keyframes ri-late{50%{transform:scale(1.35);opacity:.5}}
.ri .listo{display:flex;gap:10px;align-items:center;background:var(--petd);color:#fff;border-radius:18px;padding:12px;margin:4px 0 12px;font-size:13.5px}
.ri .listo img{width:44px;height:44px;border-radius:11px;flex:none}
.ri .ri-nota{font-size:12px;color:var(--suave);text-align:center;margin:12px 0 0}
.ri .copiar{border:1.5px solid var(--pet);border-radius:14px;color:var(--pet)}
@media(prefers-reduced-motion:reduce){.ri .hoja,.ri .dedo{animation:none}}`;
  document.head.appendChild(css);

  const ico = d => `<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#165A6C" stroke-width="1.8" aria-hidden="true">${d}</svg>`;
  const TEL = '<rect x="6" y="2" width="12" height="20" rx="3"/><path d="M11 18h2"/>';
  const dib = (svg, x, y) => `<span class="dib" aria-hidden="true"><svg width="92" height="64">${svg}</svg><span class="dedo" style="left:${x}px;top:${y}px"></span></span>`;
  const paso = (n, t, d) => `<div class="paso"><span class="num">${n}</span><span class="t">${t}</span>${d}</div>`;
  const HOJA = '<rect x="8" y="6" width="76" height="52" rx="8" fill="#fff" stroke="#e2d6c8"/>';

  function saludo() {
    const h = typeof hourSlot === 'function' ? hourSlot() : 'manana';
    let nom = ''; try { nom = S.name || ''; } catch (e) {}
    return (h === 'manana' ? 'Buenos días' : h === 'tarde' ? 'Buenas tardes' : 'Buenas noches') + (nom ? ', ' + nom : '');
  }
  function avisoHTML() {
    const f = new Date().toLocaleDateString('es', { weekday: 'long', day: 'numeric', month: 'long' }).replace(',', '');
    return `<div class="bg"></div><div class="velo"></div><div class="pan">
      <img class="sello" src="/app/img/logo-sello-p.png" alt="Sana tu Mentte">
      <span class="sal"></span><div class="tit">Tu Refugio de hoy</div><div class="fec">${f.charAt(0).toUpperCase() + f.slice(1)}</div>
      <div class="hoja"><div class="ic"><img src="/icono-192.png" alt=""><h2 id="ri-t" tabindex="-1">Lleva tu Refugio <mark>contigo</mark></h2></div>
      <p>Instálalo en tu celular y ábrelo con un toque, como cualquier app. No ocupa espacio y no tienes que buscar el enlace cada vez.</p>
      <div class="ben"><div>${ico(TEL)}Un toque para entrar</div>
      <div>${ico('<path d="M4 14v-2a8 8 0 0 1 16 0v2"/><rect x="3" y="14" width="4" height="6" rx="1.5"/><rect x="17" y="14" width="4" height="6" rx="1.5"/>')}Audios sin internet</div>
      <div>${ico('<path d="M6 9a6 6 0 0 1 12 0c0 6 2 7 2 7H4s2-1 2-7"/><path d="M10 20a2 2 0 0 0 4 0"/>')}Tu versículo cada día</div></div>
      <button class="btn" data-ri="ver">Ver cómo instalarlo</button><button class="btn2" data-ri="no">Ahora no</button></div></div>`;
  }
  function pasosHTML() {
    const A = cel === 'android';
    const tres = A
      ? paso(1, 'Toca los <b>tres puntitos ⋮</b> arriba a la derecha.', dib('<rect x="6" y="8" width="80" height="16" rx="8" fill="#efe6dc"/><text x="11" y="18.5" font-size="5.2" fill="#6E5A4E">app.sanatumentte.net</text><g fill="#3A2A22"><circle cx="80" cy="12" r="1.6"/><circle cx="80" cy="16" r="1.6"/><circle cx="80" cy="20" r="1.6"/></g>', 69, 5)) +
        paso(2, 'Elige <b>«Instalar aplicación»</b> (o «Agregar a la pantalla principal»).', dib(HOJA + '<rect x="14" y="13" width="54" height="5" rx="2" fill="#e8ddd1"/><rect x="12" y="24" width="68" height="13" rx="5" fill="#D7E7E5"/><text x="17" y="33" font-size="6.5" font-weight="700" fill="#0D3B47">Instalar aplicación</text><rect x="14" y="44" width="44" height="5" rx="2" fill="#e8ddd1"/>', 60, 20)) +
        paso(3, 'Toca <b>«Instalar»</b> para confirmar.', dib('<rect x="8" y="10" width="76" height="44" rx="8" fill="#fff" stroke="#e2d6c8"/><text x="13" y="26" font-size="7" fill="#3A2A22">¿Instalar Refugio?</text><text x="50" y="45" font-size="7.5" font-weight="700" fill="#165A6C">Instalar</text>', 54, 31))
      : paso(1, 'Toca <b>Compartir</b> (el cuadrado con la flecha), abajo en el centro.', dib('<rect x="0" y="40" width="92" height="24" fill="#f2ebe3"/><g stroke="#165A6C" stroke-width="1.8" fill="none"><path d="M40 50v6h12v-6"/><path d="M46 52v-11M42 45l4-4 4 4"/></g><g stroke="#b9aa9b" stroke-width="1.6" fill="none"><path d="M14 52l-4-4 4-4"/><path d="M24 44l4 4-4 4"/><rect x="66" y="45" width="7" height="9" rx="1"/><rect x="78" y="45" width="8" height="8" rx="2"/></g>', 35, 38)) +
        paso(2, 'Baja un poco y elige <b>«Agregar a inicio»</b>.', dib(HOJA + '<rect x="14" y="13" width="50" height="5" rx="2" fill="#e8ddd1"/><rect x="12" y="24" width="68" height="13" rx="5" fill="#D7E7E5"/><text x="16" y="33" font-size="6" font-weight="700" fill="#0D3B47">Agregar a inicio</text><rect x="70" y="27" width="7" height="7" rx="1.5" fill="none" stroke="#0D3B47"/><path d="M73.5 28.5v4M71.5 30.5h4" stroke="#0D3B47"/><rect x="14" y="44" width="40" height="5" rx="2" fill="#e8ddd1"/>', 62, 20)) +
        paso(3, 'Toca <b>«Agregar»</b>, arriba a la derecha.', dib('<rect x="0" y="0" width="92" height="18" fill="#f2ebe3"/><text x="5" y="12" font-size="7" fill="#6E5A4E">Cancelar</text><text x="56" y="12" font-size="7" font-weight="700" fill="#165A6C">Agregar</text><rect x="10" y="26" width="22" height="22" rx="6" fill="#165A6C"/><text x="38" y="40" font-size="8" fill="#3A2A22">Refugio</text>', 61, -2));
    return `<div class="bg b"></div><div class="velo c"></div><div class="pan pas">
      <button class="vol" data-ri="volver">← Volver</button>
      <h2 id="ri-t" tabindex="-1">Instálalo en <i>${A ? 'Android' : 'iPhone'}</i></h2>
      <p class="sub">${A ? 'En Chrome, son 3 toques.' : 'Ábrelo en Safari y son 3 toques.'}</p>${tres}
      <div class="listo"><img src="/icono-192.png" alt=""><span><b>¡Listo!</b> Refugio queda en tu pantalla de inicio, junto a tus apps.</span></div>
      <button class="btn" data-ri="hecho">Ya lo instalé</button>
      ${A ? '<p class="ri-nota">Si tu celular muestra el botón «Instalar» directo, basta con tocarlo.</p>'
        : safari ? '' : '<p class="ri-nota">¿Lo abriste en otro navegador? Copia el enlace y pégalo en Safari.</p><button class="btn2 copiar" data-ri="copiar">Copiar enlace</button>'}</div>`;
  }

  function pintar(html) {
    if (!capa) {
      foco = document.activeElement;
      capa = document.createElement('div'); capa.className = 'ri';
      capa.setAttribute('role', 'dialog'); capa.setAttribute('aria-modal', 'true'); capa.setAttribute('aria-labelledby', 'ri-t');
      capa.addEventListener('click', tocar);
      document.body.appendChild(capa);
    }
    capa.innerHTML = html;
    const s = capa.querySelector('.sal'); if (s) s.textContent = saludo();
    capa.querySelector('#ri-t').focus({ preventScroll: true });
  }
  function cerrar() { if (!capa) return; capa.remove(); capa = null; if (foco && foco.isConnected) foco.focus({ preventScroll: true }); }
  function listo() {
    E.hecho = 1; guardar();
    const estaba = !!capa; cerrar();
    try { if (estaba && V.screen !== 'inicio') { V.tab = 'inicio'; V.screen = 'inicio'; V.p = null; V.back = []; render(); } else if (V.screen === 'perfil') same(); } catch (e) {}
  }
  async function abrirVentana() {
    const v = ventana; ventana = null; // Chrome solo deja usarla una vez
    try { await v.prompt(); const r = await v.userChoice; if (r.outcome === 'accepted') listo(); } catch (e) { pintar(pasosHTML()); }
  }
  function ver() { if (ventana) abrirVentana(); else pintar(pasosHTML()); }
  function copiar(b) {
    const url = location.origin + '/', bien = () => { b.textContent = 'Enlace copiado'; };
    const mal = () => { b.textContent = url; b.style.userSelect = b.style.webkitUserSelect = 'text'; };
    try { navigator.clipboard.writeText(url).then(bien, mal); } catch (e) { mal(); }
  }
  function tocar(e) {
    const b = e.target.closest('[data-ri]'); if (!b) return;
    const a = b.dataset.ri;
    if (a === 'ver') ver();
    else if (a === 'no') cerrar();
    else if (a === 'volver') { if (desdePerfil) cerrar(); else pintar(avisoHTML()); }
    else if (a === 'hecho') listo();
    else if (a === 'copiar') copiar(b);
  }

  /* ¿Toca mostrarlo? Solo en Hoy, sin nada encima y sin audio */
  function revisar() {
    if (!cel || capa || instalada() || E.hecho || E.n >= MAX || document.hidden) return;
    if (E.n && Date.now() - E.ultima < DIAS * 864e5) return;
    try { if (V.screen !== 'inicio' || V.sheet || V.celeb != null || V.nameEdit || document.querySelector('.tour') || (window._sonando && window._sonando())) return; } catch (e) { return; }
    E.n++; E.ultima = Date.now(); guardar();
    desdePerfil = false; pintar(avisoHTML());
  }
  document.addEventListener('DOMContentLoaded', revisar);
  document.addEventListener('visibilitychange', revisar);

  /* Fila de Perfil: «Instalar en mi celular» */
  window.RefugioInstalar = {
    fila: chev => !cel || instalada() ? '' : `<button class="door" data-ri-fila style="align-items:center"><span class="ic" style="background:var(--n2);color:var(--n2t)"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8">${TEL}</svg></span><span class="tx"><b>Instalar en mi celular</b><small>Ábrelo con un toque, como cualquier app</small></span><span class="chev">${chev || ''}</span></button>`
  };
  document.addEventListener('click', e => { if (e.target.closest('[data-ri-fila]')) { desdePerfil = true; ver(); } });
})();
