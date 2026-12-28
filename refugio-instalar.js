/* Aviso «Lleva tu Refugio contigo» y pasos para instalar en Android y iPhone (aprobado por Camila 2026-12-11, REGLAS 5 · 1c).
   Pasos con dibujos que se mueven y «Copiar enlace»: aprobado por Camila 2026-12-27.
   En el celular no deja seguir hasta instalarla (Camila 2026-12-28); quien no pueda entra por 24 horas desde «No pude instalarla». Nunca en computador ni si ya está instalada. */
(function () {
  const CLAVE = 'refugio-instalar', PAUSA = 864e5;
  const UA = navigator.userAgent;
  const cel = /iPhone|iPod/.test(UA) ? 'iphone' : /Android/.test(UA) ? 'android' : null;
  const safari = cel === 'iphone' && /Version\/[\d.]+.*Safari/.test(UA) && !/CriOS|FxiOS|EdgiOS|OPT\/|OPiOS|GSA\/|DuckDuckGo|Instagram|FBA[NV]|TikTok|musical_ly|Line\//.test(UA);
  const dentro = cel === 'android' && /Instagram|FBA[NV]|TikTok|musical_ly|BytedanceWebview|Line\/|; wv\)/.test(UA);
  const chromeI = cel === 'iphone' && /CriOS/.test(UA); // Chrome en iPhone también deja instalar
  const afuera = cel === 'iphone' ? !safari && !chromeI : dentro; // hay que pasar primero a Safari o Chrome
  const NAV = cel === 'iphone' ? 'Safari' : 'Chrome';
  const instalada = () => navigator.standalone === true || ['standalone', 'fullscreen', 'minimal-ui'].some(m => matchMedia('(display-mode: ' + m + ')').matches);

  let E = { salida: 0, hecho: 0 };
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
.ri .ri-sal{align-self:flex-start;font-family:'Shadows Into Light Two',cursive;color:#F6DDA6;font-size:23px;line-height:1.4;padding:2px 14px 4px;border-radius:999px;background:rgba(18,63,75,.62);-webkit-backdrop-filter:blur(6px);backdrop-filter:blur(6px);margin-top:6px}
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
.ri .gui{height:100%;overflow:hidden;padding-top:calc(6px + env(safe-area-inset-top));padding-bottom:calc(10px + env(safe-area-inset-bottom))}
.ri .gui #ri-t{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)}
.ri .gui .esc{flex:1 1 0;min-height:0}
.ri .gui svg{display:block;width:100%;height:100%;font-family:Montserrat,Arial,sans-serif}
.ri .dos{display:grid;grid-template-columns:1fr 1.6fr;gap:10px;margin-top:8px}
.ri .dos .btn{min-height:56px;font-size:18px}
.ri .cla{background:var(--crema);color:var(--pet);border:2px solid var(--pet)}
.ri .cla:disabled{opacity:.4}
.ri .aro{animation:ri-aro 1.3s ease-in-out infinite}
@keyframes ri-aro{50%{stroke-width:9;stroke-opacity:.5}}
.ri .gui .btn2,.ri .cop .btn2{color:#3A2A22;font-size:16px;text-decoration:underline}
.ri .cop{justify-content:center}
.ri .cop h2{font-size:31px;line-height:1.12;text-align:center;margin:0 0 16px}
.ri .cop .btn{min-height:62px;font-size:19px}
.ri .caja{display:flex;align-items:center;gap:14px;background:rgba(255,253,247,.96);border:2px solid var(--oro);border-radius:20px;padding:16px 14px;margin-bottom:12px;font-size:19px;font-weight:700;line-height:1.3}
.ri .caja .num{flex:0 0 42px;display:grid;place-items:center;border-radius:50%;font-weight:800;line-height:1;width:42px;height:42px;font-size:21px;background:#A2543F;color:#fff}
.ri .op{width:100%;text-align:left;color:var(--txt);min-height:96px}.ri .op svg{flex:none}.ri .op small{display:block;font-size:16px;font-weight:500;color:var(--suave)}
.ri .caja .btn{background:var(--oro);color:var(--petd)}
.ri .caja .btn.ya{background:#2F7D4F;color:#fff}
@media(prefers-reduced-motion:reduce){.ri .hoja,.ri .aro{animation:none}}`;
  document.head.appendChild(css);

  const ico = d => `<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#165A6C" stroke-width="1.8" aria-hidden="true">${d}</svg>`;
  const TEL = '<rect x="6" y="2" width="12" height="20" rx="3"/><path d="M11 18h2"/>';

  /* Guía con dibujos: cada paso es una pantalla de celular (380 × 800) y un dedo que muestra dónde tocar */
  const T = (x, y, t, z, w = 600, c = '#3A2A22', a = 'start') => `<text x="${x}" y="${y}" font-size="${z}" font-weight="${w}" fill="${c}" text-anchor="${a}">${t}</text>`;
  const R = (x, y, w, h, r, f, e = '') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${f}" ${e}/>`;
  const puntos = (x, y, v) => [-1, 0, 1].map(i => `<circle cx="${x + (v ? 0 : i * 13)}" cy="${y + (v ? i * 13 : 0)}" r="4.5" fill="#3A2A22"/>`).join('');
  const comp = (x, y) => `<path transform="translate(${x} ${y})" d="M-6-3h-5v17h22V-3H6M0 6v-20M-6-9l6-6 6 6" fill="none" stroke="#165A6C" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/>`;
  const lineas = (x, y, n, s) => Array.from({ length: n }, (_, i) => `<circle cx="${x}" cy="${y + i * s}" r="11" fill="#E7DCCF"/>` + R(x + 27, y - 6 + i * s, [130, 160, 110, 150][i], 11, 5, '#E7DCCF')).join('');
  const HORA = T(34, 34, '9:41', 15, 700) + R(318, 22, 26, 12, 3, 'none', 'stroke="#3A2A22" stroke-width="2"') + R(321, 25, 18, 6, 1, '#3A2A22');
  const URLT = location.host || 'app.sanatumentte.net';
  const sitio = y => R(0, 0, 380, 800, 0, '#F5E8DA') + `<image href="/regalo/img/app-inicio.webp" x="0" y="${y}" width="380" height="742"/>`;
  const barraI = R(0, 716, 380, 84, 0, '#FFFDF7') + R(62, 732, 244, 48, 24, '#EFE6DB') + T(184, 763, URLT, 16, 600, '#3A2A22', 'middle') + T(32, 767, '‹', 34, 500, '#8a7a6e', 'middle') + '<circle cx="342" cy="756" r="24" fill="#EFE6DB"/>' + puntos(342, 756, 0);
  // iPhone con la barra de siempre: atrás, adelante, compartir, favoritos y pestañas
  const gris = 'fill="none" stroke="#8a7a6e" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"';
  const barraF = R(0, 704, 380, 96, 0, '#FFFDF7') + `<path d="M44 742l-11 12 11 12M106 742l11 12-11 12" ${gris}/>` + comp(190, 755) + `<path d="M266 744c-5-3-11-3-15-2v23c4-1 10-1 15 2 5-3 11-3 15-2v-23c-4-1-10-1-15 2zM266 744v23M334 749h17v17h-17zM340 749v-6h17v17h-6" ${gris}/>`;
  // Chrome en iPhone, barra arriba: cuadrado con flecha a la izquierda y 3 puntitos a la derecha (captura de Camila 2026-12-28)
  const barraT = sitio(110) + R(0, 0, 380, 110, 0, '#FFFDF7') + HORA + comp(34, 82) + R(66, 54, 248, 46, 23, '#EFE6DB') + T(190, 83, URLT, 16, 600, '#3A2A22', 'middle') + puntos(346, 77, 0);
  // iPhone con las rayitas a la izquierda de la dirección (capturas de Camila 2026-12-28)
  const rayas = (x, y) => `<path d="M${x - 13} ${y - 9}h26M${x - 13} ${y}h26M${x - 13} ${y + 9}h15" fill="none" stroke="#3A2A22" stroke-width="3.6" stroke-linecap="round"/>`;
  const barraR = R(0, 716, 380, 84, 0, '#FFFDF7') + R(16, 732, 288, 48, 24, '#EFE6DB') + rayas(46, 756) + T(160, 762, URLT, 14.5, 600, '#3A2A22', 'middle') + `<path d="M286 750a10 10 0 1 0 2 8M287 742v9h-9" fill="none" stroke="#8a7a6e" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/><circle cx="342" cy="756" r="24" fill="#EFE6DB"/><path d="M333 751h14v14h-14zM338 751v-5h14v14h-5" fill="none" stroke="#8a7a6e" stroke-width="2.6" stroke-linejoin="round"/>`;
  const chromeA = sitio(110) + R(0, 0, 380, 110, 0, '#FFFDF7') + HORA + R(16, 54, 306, 46, 23, '#EFE6DB') + T(38, 83, URLT, 17) + puntos(350, 77, 1);
  const SOMBRA = R(0, 0, 380, 800, 0, 'rgba(30,20,15,.42)');
  const fila = (y, t, on) => R(16, y, 348, 58, 14, on ? '#F8E3A0' : '#fff') + T(34, y + 37, t, on ? 20 : 18, on ? 800 : 500);
  const inicio = () => {
    let g = '<image href="/app/img/paisaje-entrada.jpg" x="-300" y="0" width="1000" height="800" preserveAspectRatio="xMidYMid slice"/>' + HORA;
    ['#C9D8DC', '#E3CDB9', '#D8C6A0', '#BFD0C4', '#D9BFB3', '#C5CDDC', '#E0D5C5', '#C8BBA8'].forEach((c, i) => { g += R(28 + (i % 4) * 86, 80 + (i >> 2) * 108, 64, 64, 16, c) + R(38 + (i % 4) * 86, 152 + (i >> 2) * 108, 44, 7, 3, 'rgba(255,255,255,.75)'); });
    return g + '<g transform="translate(190 420)"><image href="/icono-512.png" x="-60" y="-60" width="120" height="120" clip-path="url(#ri-ico)"/>' + R(-62, 72, 124, 36, 18, 'rgba(18,63,75,.8)') + T(0, 98, 'Refugio', 22, 700, '#fff', 'middle') + '</g>';
  };
  const FIN = { fin: 1, c: ['¡Listo!', 'Ya la tienes'], s: 'Tócala para entrar cada día', p: inicio, b: [190, 420, 128, 128] };
  /* iPhone nuevo: la hoja de compartir esconde «Agregar a Inicio» detrás de «Ver más» */
  const cabeza = y => R(0, y, 380, 830 - y, 30, '#F5EFE7') + `<image href="/icono-512.png" x="20" y="${y + 18}" width="50" height="50"/>` + T(84, y + 50, 'Refugio Diario', 19, 700);
  const redondos = (y, mas) => [['Copiar', 'M-6-10h14v16h-14zM-6-5h-5v16h14v-5'], ['Marcadores', 'M-7-11h14v22l-7-6-7 6z'], ['Lecturas', 'M-13 0a6 6 0 1 0 12 0a6 6 0 1 0-12 0M1 0a6 6 0 1 0 12 0a6 6 0 1 0-12 0'], mas ? ['Ver más', 'M-10-5L0 5 10-5'] : ['Ver menos', 'M-10 5L0-5 10 5']].map(([t, d], i) => { const x = 52 + i * 92, on = mas && i === 3; return `<circle cx="${x}" cy="${y}" r="31" fill="${on ? '#F8E3A0' : '#E3D6C7'}"/><path transform="translate(${x} ${y})" d="${d}" fill="none" stroke="#3A2A22" stroke-width="${on ? 4 : 2.6}" stroke-linecap="round" stroke-linejoin="round"/>` + T(x, y + 54, t, on ? 17 : 13.5, on ? 800 : 500, '#3A2A22', 'middle'); }).join('');
  const MAS = { c: ['Toca', '«Ver más»'], s: 'La flechita hacia abajo', p: () => sitio(0) + SOMBRA + cabeza(430) + [0, 1, 2, 3].map(i => `<circle cx="${52 + i * 92}" cy="566" r="31" fill="#E7DCCF"/>` + R(30 + i * 92, 608, 44, 9, 4, '#E7DCCF')).join('') + R(16, 638, 348, 2, 1, '#E3D6C7') + redondos(688, 1), b: [328, 688, 66, 66], m: [330, 750] };
  const LISTA = { c: ['Toca', '«Agregar a Inicio»'], s: 'Si no lo ves, baja un poco', p: () => sitio(0) + SOMBRA + cabeza(170) + redondos(300, 0) + fila(386, 'Agregar marcador a…') + fila(454, 'Agregar a Favoritos') + fila(522, 'Buscar en la página') + fila(590, 'Agregar a Inicio', 1) + '<path d="M318 606h26v26h-26zM331 612v14M324 619h14" fill="none" stroke="#3A2A22" stroke-width="2.6" stroke-linejoin="round"/>' + fila(658, 'Marcado') + fila(726, 'Imprimir'), b: [190, 619, 348, 58] };
  // b: centro, ancho y alto de lo que se toca
  const GUIAS = { android: [
    { c: ['Toca los', '3 puntitos'], s: 'Arriba, a la derecha', p: () => chromeA, b: [350, 77, 52, 56] },
    { c: ['Toca', '«Instalar…»'], s: 'O «Agregar a la pantalla principal»', p: () => chromeA + R(62, 112, 306, 420, 18, '#fff', 'stroke="#D9BFA9"') + lineas(92, 148, 4, 54) + R(70, 340, 290, 76, 14, '#F8E3A0') + T(90, 372, 'Instalar y crear', 20, 800) + T(90, 398, 'acceso directo', 20, 800) + lineas(92, 448, 2, 50), b: [215, 378, 290, 76] },
    { c: ['Toca', '«Instalar»'], s: 'Y espera unos segundos', p: () => chromeA + SOMBRA + R(24, 270, 332, 250, 26, '#fff') + T(48, 316, 'Instalar aplicación', 22, 800) + '<image href="/icono-512.png" x="48" y="342" width="68" height="68"/>' + T(132, 372, 'Refugio', 21, 700) + T(132, 398, URLT, 14, 500, '#6E5A4E') + T(84, 484, 'Cancelar', 18, 600, '#8a7a6e') + R(208, 454, 128, 48, 24, '#165A6C') + T(272, 485, 'Instalar', 20, 800, '#fff', 'middle'), b: [272, 478, 128, 48] },
    FIN
  ], rayas: [
    { c: ['Toca las', 'rayitas'], s: 'Abajo, a la izquierda', p: () => sitio(0) + barraR, b: [46, 756, 50, 46] },
    { c: ['Toca', '«Compartir»'], s: 'Es la primera de la lista', p: () => sitio(0) + barraR + R(16, 330, 250, 376, 26, '#fff', 'stroke="#D9BFA9"') + R(26, 342, 230, 58, 16, '#F8E3A0') + comp(54, 373) + T(82, 378, 'Compartir', 21, 800) + lineas(54, 434, 4, 50) + lineas(54, 634, 1, 50), b: [141, 371, 230, 58] },
    MAS,
    LISTA,
    { c: ['Toca', '«Agregar»'], s: 'Arriba, a la derecha', p: () => R(0, 0, 380, 800, 0, '#F5EFE7') + HORA + T(18, 86, 'Cancelar', 18, 500, '#8a7a6e') + R(258, 60, 108, 42, 21, '#165A6C') + T(312, 87, 'Agregar', 19, 800, '#fff', 'middle') + R(16, 130, 348, 96, 18, '#fff') + '<image href="/icono-512.png" x="30" y="146" width="64" height="64"/>' + T(112, 186, 'Refugio', 22, 700) + R(16, 244, 348, 64, 18, '#fff') + T(32, 283, 'Abrir como app web', 18, 500) + R(296, 260, 54, 32, 16, '#3FA35B') + '<circle cx="334" cy="276" r="13" fill="#fff"/>', b: [312, 81, 108, 42] },
    FIN
  ], puntos: [
    { c: ['Toca los', '3 puntitos'], s: 'Abajo, a la derecha', p: () => sitio(0) + barraI, b: [342, 756, 54, 54] },
    { c: ['Toca', '«Compartir»'], s: 'Es el cuadrado con la flecha', p: () => sitio(0) + barraI + R(110, 420, 256, 276, 26, '#fff', 'stroke="#D9BFA9"') + R(120, 432, 236, 58, 16, '#F8E3A0') + comp(148, 463) + T(176, 468, 'Compartir', 21, 800) + lineas(148, 524, 3, 56), b: [238, 461, 236, 58] },
    MAS,
    LISTA,
    { c: ['Toca', '«Agregar»'], s: 'Arriba, a la derecha', p: () => R(0, 0, 380, 800, 0, '#F5EFE7') + HORA + T(18, 86, 'Cancelar', 18, 500, '#8a7a6e') + R(258, 60, 108, 42, 21, '#165A6C') + T(312, 87, 'Agregar', 19, 800, '#fff', 'middle') + R(16, 130, 348, 96, 18, '#fff') + '<image href="/icono-512.png" x="30" y="146" width="64" height="64"/>' + T(112, 186, 'Refugio', 22, 700) + R(16, 244, 348, 64, 18, '#fff') + T(32, 283, 'Abrir como app web', 18, 500) + R(296, 260, 54, 32, 16, '#3FA35B') + '<circle cx="334" cy="276" r="13" fill="#fff"/>', b: [312, 81, 108, 42] },
    FIN
  ], flecha: [
    { c: ['Toca el cuadrado', 'con la flecha'], s: 'Abajo, en el centro', p: () => sitio(0) + barraF, b: [190, 754, 58, 58] },
    { ...MAS, s: 'Si no lo ves, sigue al otro paso' },
    LISTA,
    { c: ['Toca', '«Agregar»'], s: 'Arriba, a la derecha', p: () => R(0, 0, 380, 800, 0, '#F5EFE7') + HORA + T(18, 86, 'Cancelar', 18, 500, '#8a7a6e') + R(258, 60, 108, 42, 21, '#165A6C') + T(312, 87, 'Agregar', 19, 800, '#fff', 'middle') + R(16, 130, 348, 96, 18, '#fff') + '<image href="/icono-512.png" x="30" y="146" width="64" height="64"/>' + T(112, 186, 'Refugio', 22, 700), b: [312, 81, 108, 42] },
    FIN
  ], chrome: [
    { c: ['Toca el cuadrado', 'con la flecha'], s: 'Arriba, a la izquierda', p: () => barraT, b: [34, 77, 50, 54] },
    { ...MAS, s: 'Si no lo ves, sigue al otro paso' },
    LISTA,
    { c: ['Toca', '«Agregar»'], s: 'Arriba, a la derecha', p: () => R(0, 0, 380, 800, 0, '#F5EFE7') + HORA + T(18, 86, 'Cancelar', 18, 500, '#8a7a6e') + R(258, 60, 108, 42, 21, '#165A6C') + T(312, 87, 'Agregar', 19, 800, '#fff', 'middle') + R(16, 130, 348, 96, 18, '#fff') + '<image href="/icono-512.png" x="30" y="146" width="64" height="64"/>' + T(112, 186, 'Refugio', 22, 700), b: [312, 81, 108, 42] },
    FIN
  ] };
  let GUIA = GUIAS.android;
  const DEDO = '<path d="M22 4v22l-6-6c-3-3-8 1-5 5l10 13h17c5 0 8-4 8-9V18c0-5-7-5-7-1 0-5-7-6-7-1 0-5-6-5-6 0V4c0-5-4-5-4 0z" transform="translate(-24 -2) scale(1.25)" fill="#fff" stroke="#3A2A22" stroke-width="3.2" stroke-linejoin="round"/>';
  function dibujo(i) {
    const e = GUIA[i], [x, y, w, h] = e.b;
    return `<svg viewBox="20 20 680 1250" aria-hidden="true"><defs><clipPath id="ri-pan"><rect width="380" height="800" rx="42"/></clipPath><clipPath id="ri-hoja"><rect y="252" width="380" height="548"/></clipPath><clipPath id="ri-ico"><rect x="-60" y="-60" width="120" height="120" rx="28"/></clipPath></defs>`
      + R(24, 24, 672, 250, 34, '#FFFDF7') + `<circle cx="100" cy="130" r="52" fill="${e.fin ? '#2F7D4F' : '#A2543F'}"/>` + (e.fin ? '<path d="M76 131l17 18 32-36" fill="none" stroke="#fff" stroke-width="11" stroke-linecap="round" stroke-linejoin="round"/>' : T(100, 150, i + 1, 58, 800, '#fff', 'middle'))
      + e.c.map((l, j) => T(176, 98 + j * 58, l, l.length > 16 ? 45 : 52, 800)).join('') + T(360, 240, e.s, e.s.length > 32 ? 29 : 32, 600, '#A2543F', 'middle')
      + `<g transform="translate(133 306) scale(1.195)"><rect x="-10" y="-10" width="400" height="820" rx="52" fill="#2A211C"/><g clip-path="url(#ri-pan)">${e.p()}<rect class="aro" x="${x - w / 2 - 4}" y="${y - h / 2 - 4}" width="${w + 8}" height="${h + 8}" rx="${Math.min(30, h / 2 + 4)}" fill="none" stroke="#A2543F" stroke-width="5"/><g class="mano">${DEDO}</g></g></g></svg>`;
  }
  let paso = 0, reloj = 0;
  const suave = x => { x = Math.max(0, Math.min(1, x)); return x * x * (3 - 2 * x); };
  /* Solo se mueven el dedo, el aro y la lista: las fotos no se vuelven a cargar */
  function mover() {
    cancelAnimationFrame(reloj);
    const e = GUIA[paso], svg = capa.querySelector('.esc svg'), mano = svg.querySelector('.mano'), aro = svg.querySelector('.aro'), lista = svg.querySelector('.lista');
    const [x, y, w, h] = e.b, [fx, fy] = e.m || [x + w * .34, y + h * .38], t0 = performance.now(), dur = e.baja ? 6 : 4;
    const pon = q => {
      const d = e.baja ? .5 : .1, llega = suave((q - d) / .16);
      if (lista) lista.setAttribute('transform', `translate(0 ${-e.baja * suave((q - .1) / .36)})`);
      aro.style.opacity = llega;
      const toca = q > d + .18 ? Math.max(0, Math.sin((q - d - .18) * dur * 4)) : 0;
      const p = e.baja && q < d ? [190, 660 - 230 * suave((q - .1) / .36), 0] : [fx + (1 - llega) * 60, fy + (1 - llega) * 80, toca];
      mano.setAttribute('transform', `translate(${p[0]} ${p[1]}) scale(${1 - .14 * p[2]})`);
    };
    if (matchMedia('(prefers-reduced-motion:reduce)').matches) return pon(.99);
    (function cuadro(n) {
      if (!capa || !svg.isConnected) return;
      pon(((n - t0) / 1000 / dur) % 1); reloj = requestAnimationFrame(cuadro);
    })(t0);
  }
  function ponPaso(n) {
    paso = Math.max(0, Math.min(GUIA.length - 1, n));
    const e = GUIA[paso];
    capa.querySelector('.esc').innerHTML = dibujo(paso);
    capa.querySelector('#ri-t').textContent = (e.fin ? '' : 'Paso ' + (paso + 1) + '. ') + e.c.join(' ') + '. ' + e.s;
    capa.querySelector('[data-ri=atras]').disabled = !paso;
    const s = capa.querySelector('.sig'); s.textContent = e.fin ? 'Ya la instalé' : 'Siguiente ›'; s.dataset.ri = e.fin ? 'hecho' : 'sigue';
    capa.querySelector('.gui .btn2').style.visibility = e.fin ? 'hidden' : '';
    mover();
  }
  /* No todos los iPhone tienen la misma barra: la persona elige el dibujo que ve en el suyo (Camila 2026-12-28) */
  function elegir() {
    const op = (k, d, t, w) => `<button class="caja op" data-ri="barra" data-b="${k}"><svg viewBox="0 0 64 64" width="64" height="64" aria-hidden="true"><rect width="64" height="64" rx="18" fill="#EFE6DB"/>${d}</svg><span>${t}<small>${w}</small></span></button>`;
    pintar(`<div class="bg b"></div><div class="velo c"></div><div class="pan cop">
      <h2 id="ri-t" tabindex="-1">Mira la <mark>parte de abajo</mark> de tu iPhone. ¿Cuál ves?</h2>
      ${op('rayas', rayas(32, 32), 'Unas rayitas', 'A la izquierda')}
      ${op('flecha', comp(32, 34), 'Un cuadrado con una flecha', 'En el centro')}
      ${op('puntos', puntos(32, 32, 0), 'Tres puntitos', 'A la derecha')}
      <button class="btn2" data-ri="enlace">No veo ninguno</button>
      <button class="btn2" data-ri="volver">← Volver</button></div>`);
  }
  function guia(b) {
    if (cel === 'iphone' && !chromeI && !b) return elegir();
    GUIA = GUIAS[chromeI ? 'chrome' : b || 'android'];
    pintar(`<div class="bg b"></div><div class="velo c"></div><div class="pan gui">
      <button class="vol" data-ri="${cel === 'iphone' && !chromeI ? 'guia' : 'volver'}">← Volver</button><h2 id="ri-t" tabindex="-1" aria-live="polite"></h2>
      <div class="esc"></div>
      <div class="dos"><button class="btn cla" data-ri="atras">‹ Atrás</button><button class="btn sig" data-ri="sigue">Siguiente ›</button></div>
      <button class="btn2" data-ri="enlace">No me aparece esa opción</button></div>`);
    ponPaso(0);
  }
  /* Abierta desde Instagram, TikTok o el correo: ahí puede no salir la opción de instalar */
  function enlace() {
    pintar(`<div class="bg b"></div><div class="velo c"></div><div class="pan cop">
      <h2 id="ri-t" tabindex="-1">${chromeI ? 'Prueba abrirla' : 'Primero, ábrela'} en <mark>${NAV}</mark></h2>
      <div class="caja"><span class="num">1</span><button class="btn" data-ri="copiar">Copiar enlace</button></div>
      <div class="caja"><span class="num">2</span><span>Abre ${NAV}${cel === 'iphone' ? ', la brújula azul' : ', el círculo de colores'}</span></div>
      <div class="caja"><span class="num">3</span><span>Deja el dedo en la barra de escribir y toca «Pegar»</span></div>
      <button class="btn2" data-ri="guia">${chromeI ? 'Ver los pasos otra vez' : 'Ya estoy en ' + NAV + ', ver los pasos'}</button>
      ${desdePerfil ? '' : '<button class="btn2" data-ri="salir">No pude instalarla, entrar por hoy</button>'}
      <button class="btn2" data-ri="volver">← Volver</button></div>`);
  }

  function saludo() {
    const h = typeof hourSlot === 'function' ? hourSlot() : 'manana';
    let nom = ''; try { nom = S.name || ''; } catch (e) {}
    return (h === 'manana' ? 'Buenos días' : h === 'tarde' ? 'Buenas tardes' : 'Buenas noches') + (nom ? ', ' + nom : '');
  }
  function avisoHTML() {
    const f = new Date().toLocaleDateString('es', { weekday: 'long', day: 'numeric', month: 'long' }).replace(',', '');
    return `<div class="bg"></div><div class="velo"></div><div class="pan">
      <img class="sello" src="/app/img/logo-sello-p.png" alt="Sana tu Mentte">
      <span class="ri-sal"></span><div class="tit">Tu Refugio de hoy</div><div class="fec">${f.charAt(0).toUpperCase() + f.slice(1)}</div>
      <div class="hoja"><div class="ic"><img src="/icono-192.png" alt=""><h2 id="ri-t" tabindex="-1">Lleva tu Refugio <mark>contigo</mark></h2></div>
      <p>Instálalo en tu celular y ábrelo con un toque, como cualquier app. <b>Es el último paso para entrar</b> y solo se hace una vez.</p>
      <div class="ben"><div>${ico(TEL)}Un toque para entrar</div>
      <div>${ico('<path d="M4 14v-2a8 8 0 0 1 16 0v2"/><rect x="3" y="14" width="4" height="6" rx="1.5"/><rect x="17" y="14" width="4" height="6" rx="1.5"/>')}Audios sin internet</div>
      <div>${ico('<path d="M6 9a6 6 0 0 1 12 0c0 6 2 7 2 7H4s2-1 2-7"/><path d="M10 20a2 2 0 0 0 4 0"/>')}Tu versículo cada día</div></div>
      <button class="btn" data-ri="ver">Ver cómo instalarlo</button></div></div>`;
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
    const s = capa.querySelector('.ri-sal'); if (s) s.textContent = saludo();
    capa.querySelector('#ri-t').focus({ preventScroll: true });
  }
  function cerrar() { if (!capa) return; capa.remove(); capa = null; if (foco && foco.isConnected) foco.focus({ preventScroll: true }); }
  /* Ya instalada, pero sigue en el navegador: se le pide abrirla desde su ícono */
  function abrela() {
    pintar(`<div class="bg b"></div><div class="velo c"></div><div class="pan cop">
      <img src="/icono-192.png" alt="" width="112" height="112" style="align-self:center;border-radius:26px;margin-bottom:18px;box-shadow:0 4px 14px rgba(0,0,0,.2)">
      <h2 id="ri-t" tabindex="-1">Ahora <mark>ábrela desde su ícono</mark></h2>
      <div class="caja"><span class="num">1</span><span>Sal de esta página</span></div>
      <div class="caja"><span class="num">2</span><span>Busca «Refugio» entre tus apps y tócala</span></div>
      <button class="btn2" data-ri="guia">Ver los pasos otra vez</button>
      <button class="btn2" data-ri="enlace">No pude instalarla</button>
      ${desdePerfil ? '<button class="btn2" data-ri="volver">← Volver</button>' : ''}</div>`);
  }
  function listo() { if (!cel) return; E.hecho = 1; guardar(); abrela(); }
  async function abrirVentana() {
    const v = ventana; ventana = null; // Chrome solo deja usarla una vez
    try { await v.prompt(); const r = await v.userChoice; if (r.outcome === 'accepted') listo(); } catch (e) { guia(); }
  }
  function ver() { if (ventana) abrirVentana(); else if (afuera) enlace(); else guia(); }
  function copiar(b) {
    const url = location.origin + '/', bien = () => { b.textContent = '✓ Copiado'; b.classList.add('ya'); };
    const mal = () => { b.textContent = url; b.style.userSelect = b.style.webkitUserSelect = 'text'; };
    try { navigator.clipboard.writeText(url).then(bien, mal); } catch (e) { mal(); }
  }
  function tocar(e) {
    const b = e.target.closest('[data-ri]'); if (!b) return;
    const a = b.dataset.ri;
    if (a === 'ver') ver();
    else if (a === 'salir') { E.salida = Date.now(); guardar(); cerrar(); }
    else if (a === 'volver') { if (desdePerfil) cerrar(); else pintar(avisoHTML()); }
    else if (a === 'hecho') listo();
    else if (a === 'copiar') copiar(b);
    else if (a === 'sigue') ponPaso(paso + 1);
    else if (a === 'atras') ponPaso(paso - 1);
    else if (a === 'enlace') enlace();
    else if (a === 'guia') guia();
    else if (a === 'barra') guia(b.dataset.b);
  }

  /* ¿Toca mostrarlo? Solo en Hoy, sin nada encima y sin audio */
  function revisar() {
    if (!cel || capa || instalada() || document.hidden || Date.now() - E.salida < PAUSA) return;
    try { if (V.screen !== 'inicio' || V.sheet || V.celeb != null || V.nameEdit || document.querySelector('.tour') || (window._sonando && window._sonando())) return; } catch (e) { return; }
    desdePerfil = false; if (E.hecho) abrela(); else pintar(avisoHTML());
  }
  document.addEventListener('DOMContentLoaded', revisar);
  document.addEventListener('visibilitychange', revisar);
  /* Si algo lo tapaba al abrir (el recorrido, un audio), sale apenas quede libre */
  setInterval(revisar, 2500);

  /* Fila de Perfil: «Instalar en mi celular» */
  window.RefugioInstalar = {
    fila: chev => !cel || instalada() ? '' : `<button class="door" data-ri-fila style="align-items:center"><span class="ic" style="background:var(--n2);color:var(--n2t)"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8">${TEL}</svg></span><span class="tx"><b>Instalar en mi celular</b><small>Ábrelo con un toque, como cualquier app</small></span><span class="chev">${chev || ''}</span></button>`
  };
  document.addEventListener('click', e => { if (e.target.closest('[data-ri-fila]')) { desdePerfil = true; ver(); } });
})();
