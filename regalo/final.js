// Final del juego: el cofre se abre y de él sale la aplicación, con la carta. Lo usa motor.js.
// Los datos llegan con la clave de cada regalo (?c=…). Sin clave se pide una; solo con ?revisar se ven los espacios de ejemplo.
const REGALO = { nombre: '', de: '', carta: '', foto: '', correo: '', abrir: '/', clave: '', usado: false };
const CUENTA = window.supabase.createClient(window.REFUGIO.url, window.REFUGIO.key, { auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: false } });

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
  // El acceso: correo, código de 6 números y adentro. Enviar y revisar el código de verdad llega con la conexión de la compra.
  const paso = id => { for (const p of ['rform', 'rcod', 'rya']) $(p).hidden = p !== id; $('racceso').scrollTop = 0; };
  const casillas = [...document.querySelectorAll('.seis i')];
  const numeros = () => { const v = $('rnum').value = $('rnum').value.replace(/\D/g, '').slice(0, 6); casillas.forEach((c, i) => { c.textContent = v[i] || ''; c.className = i === Math.min(v.length, 5) ? 'va' : ''; }); return v; };
  const limpia = () => { $('rnum').value = ''; $('rnomal').textContent = ''; numeros(); };
  const espere = async (b, f) => { if (b.disabled) return; const t = b.textContent; b.disabled = true; b.textContent = 'Un momento…'; try { await f(); } catch (e) { console.error(e); $('rmal').textContent = $('rnomal').textContent = 'No se pudo. Revisa tu internet e intenta de nuevo.'; } b.disabled = false; if (b.textContent === 'Un momento…') b.textContent = t; };
  const listo = (titulo, texto, nada) => { $('rtit').innerHTML = titulo; $('rtxt').innerHTML = texto; $('rnada').hidden = !nada; paso('rya'); };
  const yaUsado = () => listo('Tu regalo <em>ya está activo</em>', 'Entra con el correo que usaste cuando lo recibiste.', false);
  let correo = '';
  $('rrecibir').onclick = () => { $('rleo').hidden = true; $('racceso').hidden = false; $('rmal').textContent = ''; if (REGALO.usado) yaUsado(); else paso('rform'); };
  // Devuelve '' si se envió; si no, lo que hay que decirle
  // El último código sirve una hora y uno nuevo lo anula: si ya se envió, no se manda otro sin que la persona lo pida.
  const COD = 'refugio-codigo';
  const pendiente = () => { try { const p = JSON.parse(localStorage.getItem(COD)), d = Date.now() - p.t; return p.c === correo && d >= 0 && d < 55 * 60000; } catch (e) { return false; } };
  const recordar = c => { try { c ? localStorage.setItem(COD, JSON.stringify({ c, t: Date.now() })) : localStorage.removeItem(COD); } catch (e) {} };
  async function enviar(nuevo) {
    if (!nuevo && pendiente()) return 'Ya te enviamos un código. Si te llegaron varios, usa el del correo más reciente.';
    const { error } = await CUENTA.auth.signInWithOtp({ email: correo, options: { shouldCreateUser: true, emailRedirectTo: location.origin + '/' } });
    if (!error) recordar(correo);
    return !error ? '' : error.status === 429 ? 'Ya te enviamos un código hace un momento: usa ese, o espera un minuto y pide otro.' : 'No pudimos enviar el código. Espera un minuto e intenta otra vez.';
  }
  $('rform').onsubmit = e => {
    e.preventDefault(); const m = $('rmail').value.trim().toLowerCase(); $('rmal').textContent = '';
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]{2,}$/.test(m)) { $('rmal').textContent = m ? 'Revisa el correo: parece que falta algo.' : 'Escribe tu correo para recibir el código.'; $('rmail').focus(); return; }
    espere($('renvia'), async () => {
      correo = m; const f = await enviar(); if (f && !f.startsWith('Ya te')) { $('rmal').textContent = f; return; }
      const [antes, sitio] = m.split('@'); $('rdir').replaceChildren(antes, document.createElement('wbr'), '@' + sitio); limpia(); $('rotro').textContent = 'Enviar otro código'; paso('rcod'); $('rnomal').textContent = f; $('rnum').focus();
    });
  };
  $('rnum').oninput = () => { $('rnomal').textContent = ''; numeros(); };
  // El aparato queda registrado como en la app, para entrar sin pedir otro código
  async function aparato() { let d = localStorage.getItem('refugio-dispositivo'); if (!d) localStorage.setItem('refugio-dispositivo', d = crypto.randomUUID ? crypto.randomUUID() : Date.now() + Math.random().toString(36).slice(2)); await CUENTA.rpc('registrar_dispositivo', { d }); }
  let confirmado = ''; // correo que ya pasó el código: si luego falla el internet, no se le pide otro
  $('rcod').onsubmit = e => {
    e.preventDefault(); const token = numeros(); if (token.length < 6) { $('rnomal').textContent = 'Escribe los 6 números del código.'; $('rnum').focus(); return; }
    espere($('ractiva'), async () => {
      $('rnomal').textContent = '';
      if (confirmado !== correo) { const { error } = await CUENTA.auth.verifyOtp({ email: correo, token, type: 'email' }); if (error) { $('rnomal').textContent = error.status ? (pendiente() ? 'Ese código no funcionó. Revisa los 6 números y usa el del correo más reciente.' : 'Ese código ya venció. Pide uno nuevo.') : 'No se pudo. Revisa tu internet e intenta de nuevo.'; return; } confirmado = correo; recordar(''); }
      const { data, error } = await CUENTA.rpc('regalo_activar', { p_clave: REGALO.clave }); if (error) throw error;
      if (data.error === 'usado') { REGALO.usado = true; yaUsado(); return; }
      if (data.error) { $('rnomal').textContent = 'Este regalo ya no está disponible. Escríbele a quien te lo dio.'; return; }
      REGALO.usado = true; await aparato(); $('rnum').blur();
      const dia = f => new Date(f).toLocaleDateString('es', { day: 'numeric', month: 'long', year: 'numeric' });
      if (data.espera) listo('Tu año <em>queda guardado</em>', 'Ya tienes Refugio Diario. Tu año de regalo empieza cuando termine tu acceso actual. Si pagas una suscripción, puedes cancelarla: no pierdes nada.', false);
      else listo(new Date(data.desde) - Date.now() > 864e5 ? 'Tu año <em>se suma</em>' : 'Tu año <em>empieza hoy</em>', `Refugio Diario es tuyo hasta el <b>${dia(data.hasta)}</b>.`, true);
      Musica.insignia();
    });
  };
  $('rotro').onclick = () => espere($('rotro'), async () => { const f = await enviar(true); limpia(); $('rnomal').textContent = f || 'Te enviamos un código nuevo. El anterior ya no sirve: espera a que llegue este.'; if (!f) $('rotro').textContent = 'Código enviado'; $('rnum').focus(); });
  $('rcambia').onclick = () => { $('rmal').textContent = ''; paso('rform'); $('rmail').focus(); };
  // La puerta: con el enlace o el código de la tarjeta se abre sola; sin clave, la pide
  const revisa = new URLSearchParams(location.search).has('revisar');
  async function puerta(clave) {
    $('puerta').hidden = false; $('pmal').textContent = '';
    const { data, error } = await CUENTA.rpc('regalo_abrir', { p_clave: clave });
    if (error) { $('pmal').textContent = 'No pudimos abrir tu regalo. Revisa tu internet e intenta de nuevo.'; return; }
    if (!data || data.estado === 'anulado') { $('pmal').textContent = data ? 'Este regalo ya no está disponible. Escríbele a quien te lo dio.' : 'No encontramos esa clave. Revísala e intenta de nuevo.'; return; }
    if (data.estado === 'pagado') { $('pmal').textContent = 'Tu regalo todavía se está preparando. Vuelve a intentarlo más tarde.'; return; }
    Object.assign(REGALO, { nombre: data.nombre, de: data.de, carta: data.carta, foto: data.foto || '', clave, usado: data.estado === 'activado' });
    $('pnom').textContent = 'Para ' + REGALO.nombre; $('puerta').hidden = true;
  }
  $('pform').onsubmit = e => { e.preventDefault(); const c = $('pclave').value.trim(); if (!c) { $('pmal').textContent = 'Escribe la clave de tu regalo.'; $('pclave').focus(); return; } espere($('pabre'), () => puerta(c)); };
  if (revisa) $('directo').hidden = false;
  else { const c = new URLSearchParams(location.search).get('c') || ''; $('puerta').hidden = false; if (c) { $('pclave').value = c; espere($('pabre'), () => puerta(c)); } }
  $('rbaja').addEventListener('scroll', () => { pedido ||= requestAnimationFrame(colorear); }, { passive: true });
  addEventListener('resize', () => { if (!$('rleo').hidden) colorear(); });
  return { empezar };
})();
