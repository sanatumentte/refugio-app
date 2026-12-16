// Final del juego: el cofre se abre y de él sale la aplicación, con la carta. Lo usa motor.js.
// Estos datos llegarán con cada compra. Mientras estén vacíos, se ven los espacios de ejemplo.
const REGALO = { nombre: '', de: '', carta: '', foto: '', correo: '', abrir: 'https://app.sanatumentte.net' };

const MUESTRA = `Hace días quería darte algo que no se quedara guardado en un cajón.
Sé que has cargado mucho y que casi nunca lo dices. Por eso pensé en un lugar de calma para ti, uno al que puedas volver cada día.
Gracias por estar, por escuchar y por tu manera de cuidar a los demás. Esta vez te toca a ti.
Tómate tu tiempo. Un paso pequeño también cuenta.
Dios te cuida, y yo estoy contigo.`;
const TINTAS = ['#174F5E', '#A2543F', '#8A6214'], CLAVES = /^[¡¿"«(]*(dios|gracias|calma|paz|fe|esperanza|amor|refugio|descanso|alegría|luz|fuerza|especial|bendición|bendiciones|feliz)[.,;:!?")»]*$/i;

const Final = (() => {
  const $ = id => document.getElementById(id), ORDEN = ['Pluma', 'Puente', 'Estrella'], ES = { Pluma: 'la Pluma', Puente: 'el Puente', Estrella: 'la Estrella' };
  const espera = ms => new Promise(r => setTimeout(r, ms));
  let puestas = 0, ocupado = false, dib = null;

  function texto() { // qué falta por poner
    const n = ORDEN[puestas], f = 3 - puestas; $('cmeda').innerHTML = dib(n); $('cmeda').hidden = false;
    $('cfalta').textContent = f === 1 ? `Falta 1: ${ES[n]}` : `Faltan ${f}. Sigue ${ES[n]}`; $('cpon').textContent = `Poner ${ES[n]}`;
  }
  function empezar(dibujo, personaje) {
    dib = dibujo; puestas = 0; ocupado = false; $('cofre').className = 'pant'; $('cpon').style.visibility = ''; $('cper').src = personaje;
    $('ctit').textContent = 'Pon tus 3 insignias en el cofre'; $('csub').textContent = 'Lo que hay adentro es para ti.'; $('brillos').replaceChildren();
    for (const h of $('huecos').children) { h.className = ''; h.innerHTML = ''; } texto();
  }
  async function poner() {
    if (ocupado) return; if (puestas === 3) return; ocupado = true;
    const m = $('cmeda'), h = $('huecos').children[puestas], a = m.getBoundingClientRect(), b = h.getBoundingClientRect();
    if (m.animate) await m.animate([{ transform: 'none' }, { transform: `translate(${(b.left + b.width / 2 - a.left - a.width / 2) * .5}px,${(b.top - a.top) * .62}px) scale(1.15) rotate(-14deg)`, offset: .55 },
      { transform: `translate(${b.left + b.width / 2 - a.left - a.width / 2}px,${b.top + b.height / 2 - a.top - a.height / 2}px) scale(${b.width / a.width})` }], { duration: 750, easing: 'ease-in-out' }).finished.catch(() => {});
    h.innerHTML = dib(ORDEN[puestas]); h.className = 'si'; puestas++; $('cofre').classList.add('p' + puestas); Musica.cerradura(puestas);
    if (puestas < 3) { texto(); ocupado = false; return; }
    m.hidden = true; $('cfalta').textContent = 'Se está abriendo…'; $('cofre').classList.add('tiembla'); $('cpon').style.visibility = 'hidden'; await espera(1300);
    const c = $('cofre').classList; c.remove('tiembla'); c.add('abierto'); Musica.insignia(); destellos();
    $('ctit').textContent = '¡Lo abriste!'; $('csub').textContent = 'Tu Refugio está adentro.'; await espera(1900); if ($('cofre').hidden) return;
    destellos(); c.add('sube'); await espera(2300); if ($('cofre').hidden) return; await aplicacion(); ocupado = false;
  }
  async function aplicacion() { // la app crece desde el cofre hasta llenar la pantalla
    const t = $('tele').getBoundingClientRect(), g = $('regalo'); g.className = 'pant'; g.hidden = false; $('thola').hidden = false; $('rsobre').hidden = $('rleo').hidden = $('racceso').hidden = true; $('rcapa').hidden = false; $('rcapa').scrollTop = 0;
    const quien = REGALO.de || '[Quien regala]', nom = REGALO.nombre || '[Nombre]'; $('rpara').textContent = `Para ${nom}`;
    $('rquien').textContent = `${quien} te regaló un año de Refugio Diario: cada día, un audio de calma, un versículo y un paso pequeño para cuidar tu corazón.`;
    $('rnom').textContent = $('rhoja').textContent = `Para ${nom}`; $('rdejo').innerHTML = REGALO.de ? '<span></span> te dejó <em>una carta</em>' : 'La persona que te dio este regalo te dejó <em>una carta</em>';
    if (REGALO.de) $('rdejo').firstChild.textContent = quien; escribir(REGALO.carta || MUESTRA); $('rde').textContent = `Con cariño, ${quien}`; ponerFoto(); $('rabrir').href = REGALO.abrir;
    const r = g.getBoundingClientRect();
    if (g.animate) await g.animate([{ transform: `translate(${t.left - r.left}px,${t.top - r.top}px) scale(${t.width / r.width},${t.height / r.height})`, borderRadius: '40px' }, { transform: 'none', borderRadius: '0' }], { duration: 1000, easing: 'cubic-bezier(.5,0,.2,1)' }).finished.catch(() => {});
    $('cofre').hidden = true; await espera(1500); g.classList.add('lista');
  }
  function ponerFoto() { // sin foto, o si no carga, no aparece nada
    const f = $('rfoto'), i = f.firstChild; f.hidden = true; if (!REGALO.foto) return; i.onload = () => { f.hidden = false; }; i.src = REGALO.foto;
  }
  // La hoja: cada palabra nace gris y los renglones toman color mientras la persona baja
  let encendidos = 0, pedido = 0;
  function escribir(carta) {
    const parrafos = carta.split(/\n+/).map(t => t.trim()).filter(Boolean); let n = 0;
    $('rcarta').replaceChildren(...parrafos.map((t, i) => {
      const p = document.createElement('p'); if (i && i === parrafos.length - 1 && t.length < 90) p.className = 'fin';
      for (const pal of t.split(/\s+/)) {
        const w = document.createElement('span'); w.className = CLAVES.test(pal) ? 'w k' : 'w'; w.textContent = pal; w.style.setProperty('--c', TINTAS[w.className === 'w' ? 0 : 1 + n++ % 2]); p.append(w, ' ');
      } return p;
    }));
  }
  function colorear() {
    pedido = 0; const b = $('rbaja'), y = b.scrollTop, alto = b.clientHeight, arriba = b.getBoundingClientRect().top - y, filas = []; let ult = -99;
    for (const w of $('rcarta').querySelectorAll('.w')) { const r = w.getBoundingClientRect(), c = r.top + r.height / 2 - arriba; if (Math.abs(c - ult) > 18) { filas.push({ c, w: [] }); ult = c; } filas.at(-1).w.push(w); }
    let meta = 1 + Math.floor(y / 24), visibles = filas.filter(f => f.c < y + alto * .74).length; meta = y + alto > b.scrollHeight - 6 ? filas.length : Math.min(meta, Math.max(1, visibles));
    for (let i = encendidos; i < meta; i++) filas[i].w.forEach((w, k) => { w.style.transitionDelay = k * 55 + 'ms'; w.classList.add('si'); });
    encendidos = Math.max(encendidos, meta); if (y > 30) $('rmas').className = 'ya';
  }
  function destellos() {
    $('brillos').replaceChildren(...Array.from({ length: 40 }, (_, i) => {
      const s = document.createElement('i'), a = -Math.PI * (.08 + Math.random() * .84), r = 110 + Math.random() * 240;
      s.style.cssText = `--x:${Math.cos(a) * r}px;--y:${Math.sin(a) * r}px;width:${5 + i % 4 * 3}px;height:${5 + i % 4 * 3}px;animation-delay:${Math.random() * .5}s`; return s;
    }));
  }
  $('cpon').onclick = $('cmeda').onclick = poner;
  $('rleer').onclick = () => {
    $('rcapa').hidden = true; $('rsobre').className = ''; $('rsobre').hidden = false; $('rabre').disabled = false;
    $('rpolvo').replaceChildren(...Array.from({ length: 14 }, (_, i) => { const s = document.createElement('i'), n = 6 + i % 4 * 3; s.style.cssText = `left:${(i * 37 + 8) % 97}%;width:${n}px;height:${n}px;animation-duration:${9 + i % 5 * 2}s;animation-delay:-${i * 1.7}s`; return s; }));
  };
  $('rabre').onclick = async () => {
    $('rabre').disabled = true; $('rsobre').classList.add('abre'); Musica.cerradura(3); await espera(1700); if ($('regalo').hidden) return;
    $('rleo').hidden = false; $('rbaja').scrollTop = 0; $('rmas').className = ''; $('rsobre').classList.add('fuera'); $('rbaja').focus({ preventScroll: true }); encendidos = 0; colorear();
    await espera(650); $('rsobre').hidden = true;
  };
  // El acceso: si quien regala dejó el correo, ya viene escrito; si no, lo escribe quien recibe. Activarlo de verdad llega con la conexión de la compra.
  const verForma = si => { $('rform').hidden = !si; $('rya').hidden = si; $('racceso').scrollTop = 0; };
  $('rrecibir').onclick = () => { $('rleo').hidden = true; $('racceso').hidden = false; $('rmail').value ||= REGALO.correo; $('rmal').textContent = ''; verForma(true); };
  $('rform').onsubmit = e => {
    e.preventDefault(); const m = $('rmail').value.trim().toLowerCase();
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]{2,}$/.test(m)) { $('rmal').textContent = m ? 'Revisa el correo: parece que falta algo.' : 'Escribe tu correo para activar tu año.'; $('rmail').focus(); return; }
    $('rmail').blur(); const [antes, sitio] = m.split('@'); $('rdir').replaceChildren(antes, document.createElement('wbr'), '@' + sitio); $('rcopia').textContent = 'Copiar mi correo'; verForma(false); Musica.insignia();
  };
  $('rcopia').onclick = async () => {
    const sel = getSelection(); sel.selectAllChildren($('rdir')); let ok = true;
    try { await navigator.clipboard.writeText($('rdir').textContent); } catch { ok = document.execCommand('copy'); }
    $('rcopia').textContent = ok ? 'Correo copiado' : 'Mantén el dedo sobre el correo para copiarlo'; if (ok) sel.removeAllRanges(); // si el teléfono no deja, queda seleccionado para copiarlo a mano
  };
  $('rcambia').onclick = () => { $('rmal').textContent = ''; verForma(true); $('rmail').focus(); };
  $('rbaja').addEventListener('scroll', () => { pedido ||= requestAnimationFrame(colorear); }, { passive: true });
  addEventListener('resize', () => { if (!$('rleo').hidden) colorear(); });
  if (REGALO.nombre) $('pnom').textContent = 'Para ' + REGALO.nombre;
  return { empezar };
})();
