// La tarjeta para imprimir: una hoja carta doblada en cuatro (diseño aprobado, captura 62), con los nombres y el código de cada regalo.
const Tarjeta = (() => {
  const ANCHO = 2550, ALTO = 3300, W = ANCHO / 2, H = ALTO / 2; // 300 puntos por pulgada
  const trae = u => new Promise((si, no) => { const i = new Image(); i.onload = () => si(i); i.onerror = () => no(new Error('Falta ' + u)); i.src = u; });
  // Código con puntos redondos y centro libre; corrección alta para que lea aunque la impresión no sea perfecta
  function codigo(texto, lado) {
    const q = qrcode(0, 'M'); q.addData(texto); q.make(); const n = q.getModuleCount(), c = document.createElement('canvas'), p = Math.floor(lado / (n + 8)); c.width = c.height = p * (n + 8);
    const x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); x.fillStyle = '#0D3B47';
    for (let f = 0; f < n; f++) for (let k = 0; k < n; k++) if (q.isDark(f, k)) x.fillRect((k + 4) * p, (f + 4) * p, p, p);
    return c;
  }
  const cubre = (x, i, w, h) => { const e = Math.max(w / i.naturalWidth, h / i.naturalHeight), a = i.naturalWidth * e, b = i.naturalHeight * e; x.save(); x.beginPath(); x.rect(0, 0, w, h); x.clip(); x.drawImage(i, (w - a) / 2, (h - b) / 2, a, b); x.restore(); };
  // Texto centrado en varias líneas; si una palabra no cabe, se achica la letra
  function texto(x, t, cx, y, max, peso, letra, tam, alto, color) {
    x.fillStyle = color; x.textAlign = 'center'; x.textBaseline = 'middle'; let lin;
    for (; ; tam *= .94) {
      x.font = `${peso} ${tam}px ${letra}`; lin = [];
      for (const parte of t.split('\n')) { let l = ''; for (const w of parte.split(' ')) { const s = l ? l + ' ' + w : w; if (l && x.measureText(s).width > max) { lin.push(l); l = w; } else l = s; } lin.push(l); }
      if (tam < 20 || lin.every(l => x.measureText(l).width <= max)) break;
    }
    lin.forEach((l, i) => x.fillText(l, cx, y + tam * alto * (i + .5)));
  }
  function pdf(jpg) { // un PDF de una página con la hoja completa
    const e = new TextEncoder(), p = [], pos = []; let n = 0; const pon = d => { const b = typeof d === 'string' ? e.encode(d) : d; p.push(b); n += b.length; }, obj = t => { pos.push(n); pon(`${pos.length} 0 obj\n${t}`); };
    pon('%PDF-1.4\n'); obj('<</Type/Catalog/Pages 2 0 R>>\nendobj\n'); obj('<</Type/Pages/Kids[3 0 R]/Count 1>>\nendobj\n');
    obj('<</Type/Page/Parent 2 0 R/MediaBox[0 0 612 792]/Resources<</XObject<</I 4 0 R>>>>/Contents 5 0 R>>\nendobj\n');
    obj(`<</Type/XObject/Subtype/Image/Width ${ANCHO}/Height ${ALTO}/ColorSpace/DeviceRGB/BitsPerComponent 8/Filter/DCTDecode/Length ${jpg.length}>>\nstream\n`); pon(jpg); pon('\nendstream\nendobj\n');
    const c = 'q 612 0 0 792 0 0 cm /I Do Q'; obj(`<</Length ${c.length}>>\nstream\n${c}\nendstream\nendobj\n`);
    const x = n; pon(`xref\n0 6\n0000000000 65535 f \n${pos.map(v => String(v).padStart(10, '0') + ' 00000 n \n').join('')}trailer\n<</Size 6/Root 1 0 R>>\nstartxref\n${x}\n%%EOF`);
    return new Blob(p, { type: 'application/pdf' });
  }
  async function crea({ nombre, de, clave, enlace }) {
    const [portada, dentro, atras, sello] = await Promise.all(['img/portada.jpg', 'img/dentro.jpg', 'img/atras.jpg', 'img/sello-carta.webp'].map(trae));
    await Promise.all(['600 60px "Dancing Script"', '600 60px "Playfair Display"', '700 60px "Playfair Display"', '600 40px Quicksand', '700 40px Quicksand'].map(f => document.fonts.load(f, 'Añ')));
    const c = document.createElement('canvas'); c.width = ANCHO; c.height = ALTO; const x = c.getContext('2d'), P = '"Playfair Display",serif', D = '"Dancing Script",cursive', Q = 'Quicksand,sans-serif';
    // Mitad de arriba, de cabeza: lo de adentro
    x.save(); x.translate(ANCHO, H); x.rotate(Math.PI); cubre(x, dentro, ANCHO, H); const u = ANCHO / 100;
    texto(x, 'Tu tesoro\nempieza aquí', 25.6 * u, H * .083, 40.4 * u, 700, P, 4.66 * u, 1.1, '#0F4655');
    texto(x, 'Escanea el código, elige quién hará el camino y gana 3 insignias para abrir tu cofre.', 25.6 * u, H * .28, 35.6 * u, 700, Q, 2.2 * u, 1.45, '#2F2A24');
    texto(x, 'Con cariño, ' + de, 25.5 * u, H * .483, 43 * u, 600, D, 4.17 * u * Math.min(1, 21 / (de.length + 12)), 1.15, '#8A3F2B');
    texto(x, 'Apunta aquí tu cámara', 75 * u, H * .083, 46 * u, 700, P, 3.06 * u, 1.1, '#0F4655');
    x.drawImage(codigo(enlace, 900), 65.45 * u, H * .284, 19.1 * u, 19.1 * u); x.restore();
    // Abajo a la izquierda: el reverso
    x.save(); x.translate(0, H); cubre(x, atras, W, H); const v = W / 100; x.save(); x.beginPath(); x.arc(W / 2, H * .117 + 13.5 * v, 13.5 * v, 0, 7); x.clip(); x.drawImage(sello, 36.5 * v, H * .117, 27 * v, 27 * v); x.restore();
    const alto = 24.2 * v, y = H * .911 - alto; x.fillStyle = 'rgba(13,44,74,.88)'; x.beginPath(); x.roundRect(10.8 * v, y, 78.4 * v, alto, 3.4 * v); x.fill();
    texto(x, '¿Tu cámara no lee el código?\nEntra a app.sanatumentte.net/regalo\ny escribe: ' + clave, W / 2, y + 4.4 * v, 74 * v, 600, Q, 3.43 * v, 1.5, '#FFFBF1'); x.restore();
    // Abajo a la derecha: la portada
    x.save(); x.translate(W, H); cubre(x, portada, W, H); x.shadowColor = 'rgba(5,20,34,.6)'; x.shadowBlur = 24; x.shadowOffsetY = 6;
    texto(x, 'Para ' + nombre, W / 2, H * .07, 92 * v, 600, D, 14.2 * v * Math.min(1, 13 / (nombre.length + 5)), 1.15, '#FFE9A8');
    texto(x, 'Alguien guardó\nun tesoro para ti', W / 2, H * .216, 84 * v, 600, P, 5.4 * v, 1.25, '#FFFBF1'); x.restore();
    const b = await new Promise(r => c.toBlob(r, 'image/jpeg', .9)); return pdf(new Uint8Array(await b.arrayBuffer()));
  }
  crea.qr = t => codigo(t, 600).toDataURL();
  return crea;
})();
