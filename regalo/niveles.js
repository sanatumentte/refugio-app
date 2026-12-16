// Datos de cada nivel. Textos aprobados: aprobado/juego-regalo.md. Alturas medidas desde el suelo.
const NIVELES = [
  {
    titulo: 'El Valle del Cansancio', fondo: 'valle.jpg', cosas: 'destellos', gris: 1, mochila: 1, aviso: 'Te quedó un destello atrás. Puedes devolverte.',
    hola: ['Hola, soy Lumi', 'Traes una mochila muy llena. Busca los 5 destellos del valle: con cada uno sueltas una piedra y saltas más alto.', 'Vamos'], pista: 'Camina con las flechas y toca Saltar.',
    textos: [['Prisa', 'No llegas tarde a tu propia vida. Puedes ir a tu paso.'], ['Culpa', 'Lo que ya pasó no define quién eres hoy.'], ['Pendientes', 'Hoy basta con lo de hoy.'],
      ['Tengo que poder con todo', 'Pedir ayuda también es fuerza.'], ['Preocupación', 'Lo que no puedes controlar, puedes entregarlo.']],
    letra: (i, n) => [`Destello ${i}`, `Soltaste «${n}»`], boton: 'Seguir', luego: 'Una piedra menos. Ahora saltas más alto.', todos: '¡Mochila liviana! Ya puedes saltar la roca grande.',
    cierre: ['Llegaste al final del valle', 'No tienes que cargarlo todo hoy.'], letrero: 'Al río',
    insignia: ['Pluma', 'Soltaste lo que te pesaba. Ahora el camino se siente más liviano. Guárdala: la necesitarás para abrir el cofre.', 'Seguir hacia el río'],
    largo: 3640, meta: 3440, salto: [98, 114, 130, 148, 166, 208], paso: [165, 180, 195, 210, 225, 240],
    tierra: [[-200, 4400]], tramos: [],
    rocas: [{ x: 690, w: 66, h: 42 }, { x: 1110, w: 78, h: 50 }, { x: 1730, w: 66, h: 42 }, { x: 3060, w: 150, h: 182, g: 1 }],
    pisos: [{ x: 850, w: 170, h: 76 }, { x: 1260, w: 150, h: 84 }, { x: 1470, w: 160, h: 166 }, { x: 1850, w: 140, h: 80 }, { x: 2030, w: 140, h: 160 }, { x: 2210, w: 160, h: 240 },
      { x: 2470, w: 130, h: 92, nube: 1, ir: 130 }, { x: 2770, w: 120, h: 186 }],
    dest: [[510, 128], [935, 168], [1550, 260], [2290, 334], [2830, 280]]
  },
  {
    titulo: 'El Puente del Río', fondo: 'rio.jpg', cosas: 'tablones', gris: .45, aviso: 'Te quedó un tablón atrás. Puedes devolverte.',
    hola: ['Llegamos al río', 'El puente está roto. Busca los 5 tablones: cada uno es algo que te sostiene, y con ellos vas armando el camino para cruzar.', 'Vamos'], pista: 'Busca el primer tablón.',
    textos: [['Dios sigue aquí', 'Dios no se ha ido de tu lado.'], ['Descansar', 'Descansar también es avanzar.'], ['Personas cerca', 'Hay personas que te quieren cerca.'],
      ['Un paso pequeño', 'Un paso pequeño sigue siendo un paso.'], ['Lo superado', 'Lo que has superado también te sostiene.']],
    letra: (i, n) => [`Tablón ${i} · Lo que te sostiene`, n], boton: 'Ponerlo en el puente', luego: 'Un tramo más del puente está listo.', todos: '¡El puente está completo! Ya puedes cruzar.',
    cierre: ['Cruzaste el río', 'Lo que te sostiene es más fuerte que lo que te inquieta.'], letrero: 'A la cumbre',
    insignia: ['Puente', 'Cruzaste apoyándote en lo que te sostiene. Guárdala: la necesitarás para abrir el cofre.', 'Seguir hacia la cumbre'],
    largo: 3420, meta: 3180, salto: [158], paso: [215],
    // el río se lleva dos partes del camino; cada tablón pone un tramo, en orden
    tierra: [[-200, 1000], [1420, 2200], [2830, 4400]],
    tramos: [1000, 1210, 2200, 2410, 2620].map(x => ({ x, w: 210 })), viento: [2160, 2860],
    rocas: [{ x: 600, w: 66, h: 42 }, { x: 1490, w: 66, h: 42 }],
    pisos: [{ x: 700, w: 130, h: 92 }, { x: 850, w: 120, h: 178 }, { x: 1575, w: 165, h: 92 }, { x: 1770, w: 120, h: 184 }, { x: 1930, w: 110, h: 70, nube: 1, sube: 160 }, { x: 2075, w: 105, h: 250 }],
    dest: [[430, 150], [910, 268], [1830, 280], [2128, 346], [2690, 158]]
  },
  {
    titulo: 'La Cumbre del Amanecer', fondo: 'cumbre.jpg', cosas: 'estrellas', gris: 1, noche: 1, alto: 620, aviso: 'Te quedó una estrella atrás. Puedes devolverte.',
    hola: ['Falta la cumbre', 'Es de noche, pero el amanecer viene en camino. Busca las 5 estrellas: cada una es una esperanza, y con ellas vuelve la luz.', 'Vamos'], pista: 'Sube la montaña. La primera estrella está cerca.',
    textos: [['Tu historia sigue', 'Lo que hoy duele no es el final de tu historia.'], ['Cosas buenas esperan', 'Todavía hay cosas buenas esperándote.'], ['La luz vuelve', 'La luz vuelve, aunque hoy no la veas.'],
      ['Tienes propósito', 'Tu vida tiene un propósito.'], ['Un amor que no te suelta', 'Hay un amor que no te suelta.']],
    letra: (i, n) => [`Estrella ${i} · Esperanza`, n], boton: 'Ponerla en el cielo', todos: '¡Ya amaneció! Camina hasta el letrero.',
    luego: ['Una estrella más en tu cielo. Ya aclara un poco.', 'Una estrella más en tu cielo. Ya aclara un poco.', 'Se encendieron unos escalones de luz más adelante.', 'Se encendieron más escalones de luz en la cumbre.'],
    cierre: ['Llegaste a la cumbre', 'Después de la noche, siempre amanece.'], letrero: 'Al Refugio',
    insignia: ['Estrella', 'Subiste de noche y viste amanecer. Ya tienes las 3 insignias para abrir el cofre.', 'Ir al cofre'],
    largo: 3640, meta: 3400, salto: [158], paso: [215],
    tierra: [[-200, 620]], tramos: [],
    terrazas: [{ x: 620, w: 680, h: 100 }, { x: 1300, w: 750, h: 200 }, { x: 2050, w: 650, h: 310 }, { x: 2700, w: 1700, h: 420 }],
    rocas: [{ x: 1120, w: 66, h: 142, b: 100 }, { x: 1830, w: 78, h: 248, b: 200 }],
    // los escalones con «luz» solo existen cuando ya se tienen esas estrellas
    pisos: [{ x: 780, w: 140, h: 190 }, { x: 950, w: 130, h: 280 }, { x: 1450, w: 125, h: 232, nube: 1, sube: 150 }, { x: 1620, w: 140, h: 400 },
      { x: 2190, w: 115, h: 400, luz: 3 }, { x: 2340, w: 115, h: 490, luz: 3 }, { x: 2490, w: 120, h: 580, luz: 3 }, { x: 2850, w: 115, h: 510, luz: 4 }, { x: 3000, w: 130, h: 600, luz: 4 }],
    dest: [[400, 155], [1020, 375], [1695, 495], [2555, 675], [3070, 695]]
  }
];
