// El tejido: punto jersey dibujado en un lienzo, punto por punto (cada punto es una V de dos patas con luz y sombra).
// Con él se arman las guardas del pulóver (pinos, estrellas, regalos y soles: en Argentina la Navidad es en verano,
// así que no hay copos ni nieve), los campos de puntitos y la cara de cada puerta con su número bordado.
// Los lienzos se convierten en blob URL y se usan desde una regla de la hoja (nunca como imagen en una variable CSS:
// el navegador vuelve a leer la variable en cada recálculo y traba las animaciones).

const DPR = Math.min(2, Math.max(1, devicePixelRatio || 1));
export const PUNTO = 11;            // el ancho de un punto en px CSS
const ALTO = .84;                   // un punto es un poco más ancho que alto

/* ── color ── */
const hex = h => { const n = parseInt(h.slice(1), 16); return [n >> 16 & 255, n >> 8 & 255, n & 255]; };
const rgb = ([r, g, b], a = 1) => `rgba(${r | 0},${g | 0},${b | 0},${a})`;
const mezcla = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
const NEGRO = [20, 4, 6], BLANCO = [255, 250, 238];

/* ── azar con semilla: el tejido sale igual en cada carga (y en cada mosaico) ── */
function semilla(a) { return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
const hashColor = c => [...c].reduce((a, ch) => (a * 31 + ch.charCodeAt(0)) | 0, 7);
const VARIANTES = 8;

/* ── un punto: dos patas inclinadas que se juntan abajo. Cada pata es un hilo de lana retorcido: el cuerpo con luz
   arriba y sombra abajo, las hebras en diagonal (la torsión del hilo), una sombra donde se junta con la otra pata y
   pelusa que se escapa del borde. Hay ocho variantes por color, con el tono, el ancho y el giro apenas distintos ── */
const cache = new Map();
const MARGEN = .16; // lo que la pelusa sobresale del punto (en anchos de punto)
function sprite(color, variante, punto = PUNTO) {
  const k = color + variante + '/' + punto;
  if (cache.has(k)) return cache.get(k);
  const w = punto * DPR, h = punto * ALTO * DPR, pad = Math.ceil(w * MARGEN);
  const c = document.createElement('canvas');
  c.width = Math.ceil(w + pad * 2); c.height = Math.ceil(h * 1.34 + pad * 2);
  const g = c.getContext('2d');
  g.translate(pad, pad);
  const r = semilla(hashColor(color) * 13 + variante * 101);
  const tono = (r() - .5) * .1;
  const base = mezcla(hex(color), tono > 0 ? BLANCO : NEGRO, Math.abs(tono));
  const claro = mezcla(base, BLANCO, .26), oscuro = mezcla(base, NEGRO, .38);
  for (const lado of [-1, 1]) {
    g.save();
    g.translate(w / 2 + lado * w * .215 + (r() - .5) * w * .035, h * .6 + (r() - .5) * h * .04);
    g.rotate(lado * (.52 + (r() - .5) * .09));
    const rx = w * .238 * (1 + (r() - .5) * .08), ry = h * .6 * (1 + (r() - .5) * .05);
    const cuerpo = new Path2D(); cuerpo.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
    const gr = g.createLinearGradient(-lado * rx * .4, -ry, lado * rx * .2, ry);
    gr.addColorStop(0, rgb(claro));
    gr.addColorStop(.42, rgb(base));
    gr.addColorStop(1, rgb(oscuro));
    g.fillStyle = gr; g.fill(cuerpo);
    // adentro de la pata: las hebras retorcidas y la sombra de la punta
    g.save(); g.clip(cuerpo);
    g.lineCap = 'round';
    for (let q = -4; q <= 4; q++) {
      const y = q * ry * .27 + (r() - .5) * ry * .06;
      g.strokeStyle = rgb(q % 2 ? claro : oscuro, q % 2 ? .3 : .22);
      g.lineWidth = w * (.05 + r() * .03);
      g.beginPath(); g.moveTo(-rx * 1.3, y + lado * ry * .32); g.quadraticCurveTo(0, y + lado * ry * .05, rx * 1.3, y - lado * ry * .26); g.stroke();
    }
    const ao = g.createRadialGradient(-lado * rx * .2, ry * .95, 0, -lado * rx * .2, ry * .95, ry * .9);
    ao.addColorStop(0, rgb(NEGRO, .34)); ao.addColorStop(1, rgb(NEGRO, 0));
    g.fillStyle = ao; g.fill(cuerpo);
    // el brillo del lomo
    g.strokeStyle = rgb(mezcla(claro, BLANCO, .25), .45);
    g.lineWidth = Math.max(.6, w * .04);
    g.beginPath(); g.ellipse(-lado * rx * .2, -ry * .12, rx * .45, ry * .6, 0, Math.PI * (lado > 0 ? 1.12 : 1.58), Math.PI * (lado > 0 ? 1.42 : 1.9)); g.stroke();
    g.restore();
    // el borde: apenas una sombra, para que cada pata se despegue de la vecina
    g.strokeStyle = rgb(oscuro, .45);
    g.lineWidth = Math.max(.5, w * .028);
    g.stroke(cuerpo);
    // la pelusa: pelitos cortos que se escapan del borde
    g.lineWidth = Math.max(.35, DPR * .3);
    for (let p = 0; p < 9; p++) {
      const a = r() * Math.PI * 2, ex = Math.cos(a) * rx, ey = Math.sin(a) * ry, l = w * (.06 + r() * .12), b = a + (r() - .5) * 1.4;
      g.strokeStyle = rgb(mezcla(claro, BLANCO, .2), .22 + r() * .2);
      g.beginPath(); g.moveTo(ex * .9, ey * .9); g.quadraticCurveTo(ex + Math.cos(b) * l * .6, ey + Math.sin(b) * l * .2, ex + Math.cos(b) * l, ey + Math.sin(b) * l); g.stroke();
    }
    g.restore();
  }
  const sp = { lienzo: c, pad };
  cache.set(k, sp);
  return sp;
}

/* tejer: `celda(x, y)` devuelve el color de cada punto. Las filas se repiten arriba (las patas de la última fila
   asoman en la primera) y la pelusa suelta da la vuelta por los bordes: el lienzo empalma consigo mismo como mosaico */
export function tejer(cols, filas, celda, punto = PUNTO) {
  const w = punto * DPR, h = punto * ALTO * DPR;
  const c = document.createElement('canvas');
  const W = Math.round(cols * w), H = Math.round(filas * h);
  c.width = W; c.height = H;
  const g = c.getContext('2d');
  // el fondo entre puntos: el color de cada punto, en sombra
  for (let y = 0; y < filas; y++) for (let x = 0; x < cols; x++) {
    g.fillStyle = rgb(mezcla(hex(celda(x, y)), NEGRO, .55));
    g.fillRect(x * w, y * h, w + 1, h + 1);
  }
  const vuelta = (fn) => { for (const dx of [-W, 0, W]) for (const dy of [-H, 0, H]) fn(dx, dy); };
  for (let y = -1; y <= filas; y++) {
    const yy = (y + filas) % filas;
    for (let x = -1; x <= cols; x++) {
      const xx = (x + cols) % cols;
      const v = (xx * 7 + yy * 13 + ((xx * yy) % 5)) % VARIANTES;
      const { lienzo, pad } = sprite(celda(xx, yy), v, punto);
      const jx = (((xx * 31 + yy * 17) % 5) - 2) * w * .012, jy = (((xx * 13 + yy * 29) % 5) - 2) * h * .012;
      g.drawImage(lienzo, x * w - pad + jx, y * h - h * .06 - pad + jy);
    }
  }
  // la pelusa suelta por encima de todo: hebras finas y claras, muy suaves
  const r = semilla(cols * 977 + filas * 31);
  g.lineCap = 'round';
  for (let i = 0; i < cols * filas * .9; i++) {
    const x = r() * W, y = r() * H, a = r() * Math.PI * 2, l = w * (.25 + r() * .6), cur = (r() - .5) * l * .6;
    const col = hex(celda(Math.floor(x / w) % cols, Math.floor(y / h) % filas));
    g.strokeStyle = rgb(mezcla(col, BLANCO, .45), .07 + r() * .08);
    g.lineWidth = Math.max(.35, DPR * (.25 + r() * .25));
    vuelta((dx, dy) => { g.beginPath(); g.moveTo(x + dx, y + dy); g.quadraticCurveTo(x + dx + Math.cos(a) * l * .5 - Math.sin(a) * cur, y + dy + Math.sin(a) * l * .5 + Math.cos(a) * cur, x + dx + Math.cos(a) * l, y + dy + Math.sin(a) * l); g.stroke(); });
  }
  return c;
}

/* papel y fieltro: texturas quietas (no se mueven nunca) para los fondos planos. Ruido fino, fibras y manchitas
   muy suaves, en el color justo; el mosaico empalma consigo mismo */
export function superficie(color, { lado = 384, ruido = 7, fibras = 700, largo = [6, 22], alfa = .05, manchas = 14 } = {}) {
  const L = lado * DPR, c = document.createElement('canvas');
  c.width = c.height = L;
  const g = c.getContext('2d');
  const base = hex(color);
  g.fillStyle = rgb(base); g.fillRect(0, 0, L, L);
  const r = semilla(hashColor(color) + fibras);
  const vuelta = fn => { for (const dx of [-L, 0, L]) for (const dy of [-L, 0, L]) fn(dx, dy); };
  for (let i = 0; i < manchas; i++) {
    const x = r() * L, y = r() * L, rad = L * (.08 + r() * .18), claro = r() > .5;
    vuelta((dx, dy) => { const gr = g.createRadialGradient(x + dx, y + dy, 0, x + dx, y + dy, rad); gr.addColorStop(0, rgb(claro ? BLANCO : NEGRO, .035)); gr.addColorStop(1, rgb(claro ? BLANCO : NEGRO, 0)); g.fillStyle = gr; g.fillRect(x + dx - rad, y + dy - rad, rad * 2, rad * 2); });
  }
  const img = g.getImageData(0, 0, L, L), d = img.data;
  for (let i = 0; i < d.length; i += 4) { const v = (r() - .5) * ruido; d[i] += v; d[i + 1] += v; d[i + 2] += v; }
  g.putImageData(img, 0, 0);
  g.lineCap = 'round';
  for (let i = 0; i < fibras; i++) {
    const x = r() * L, y = r() * L, a = r() * Math.PI * 2, l = (largo[0] + r() * (largo[1] - largo[0])) * DPR, cur = (r() - .5) * l * .5, claro = r() > .45;
    g.strokeStyle = rgb(claro ? BLANCO : NEGRO, alfa * (.5 + r()));
    g.lineWidth = DPR * (.3 + r() * .4);
    vuelta((dx, dy) => { g.beginPath(); g.moveTo(x + dx, y + dy); g.quadraticCurveTo(x + dx + Math.cos(a) * l * .5 - Math.sin(a) * cur, y + dy + Math.sin(a) * l * .5 + Math.cos(a) * cur, x + dx + Math.cos(a) * l, y + dy + Math.sin(a) * l); g.stroke(); });
  }
  return { lienzo: c, lado };
}

export const aURL = lienzo => new Promise(r => lienzo.toBlob(b => r(URL.createObjectURL(b)), 'image/png'));
// el tamaño en px CSS del mosaico de un lienzo tejido
export const tamano = (cols, filas) => `${cols * PUNTO}px ${(filas * PUNTO * ALTO).toFixed(2)}px`;

/* ── los motivos (9 × 10 puntos) ── */
const MOTIVOS = {
  pino: ['....#....', '...###...', '..#####..', '...###...', '..#####..', '.#######.', '...###...', '.#######.', '#########', '....#....'],
  estrella: ['....#....', '....#....', '...###...', '#########', '.#######.', '..#####..', '..##.##..', '.##...##.', '.#.....#.', '.........'],
  regalo: ['.##...##.', '..##.##..', '...###...', '####.####', '####.####', '.........', '.###.###.', '.###.###.', '.###.###.', '.###.###.'],
  sol: ['....#....', '.#.....#.', '...###...', '..#####..', '#.#####.#', '..#####..', '...###...', '.#.....#.', '....#....', '.........'],
  // la B de BIG (el isologo), reducida a 9 × 10 puntos
  b: ['#######..', '########.', '########.', '#######..', '#####.##.', '####.####', '###.#####', '##.######', '##.######', '#########'],
  corazon: ['.........', '.##...##.', '####.####', '#########', '#########', '.#######.', '..#####..', '...###...', '....#....', '.........'],
};
const ORDEN = ['pino', 'estrella', 'b', 'regalo', 'sol'];
const en = (m, x, y) => MOTIVOS[m][y]?.[x] === '#';

/* las bandas de una guarda: cada una sabe si un punto (x, y local) va con el dibujo */
const BANDAS = {
  liso: { alto: 1, f: () => false },
  linea: { alto: 1, f: () => true },
  diamantes: { alto: 5, f: (x, y) => { const p = x % 6, d = [[2], [1, 3], [0, 4], [1, 3], [2]][y]; return d.includes(p); } },
  zigzag: { alto: 4, f: (x, y) => { const p = x % 6; return [[0], [1, 5], [2, 4], [3]][y].includes(p); } },
  motivos: { alto: 10, f: (x, y, i0 = 0) => { const k = Math.floor(x / 12), p = x % 12 - 1; return p >= 0 && p < 9 && en(ORDEN[(k + i0) % ORDEN.length], p, y); } },
  puntos: { alto: 4, f: (x, y) => (y === 0 && x % 6 === 0) || (y === 2 && x % 6 === 3) },
};

/* una guarda de pulóver: bandas de arriba hacia abajo; el ancho es múltiplo de 12 (cinco motivos por mosaico: pino, estrella, la B, regalo y sol) */
export function guarda(fondo, dibujo, plan = ['liso', 'linea', 'liso', 'diamantes', 'liso', 'linea', 'liso', 'liso', 'motivos', 'liso', 'liso', 'linea', 'liso', 'zigzag', 'liso', 'linea', 'puntos', 'puntos', 'puntos', 'puntos'], { cols = 60, tercero = null } = {}) {
  const filas = [];
  for (const nombre of plan) { const b = BANDAS[nombre]; for (let y = 0; y < b.alto; y++) filas.push([b, y, nombre]); }
  const lienzo = tejer(cols, filas.length, (x, y) => {
    const [b, yy, nombre] = filas[y];
    if (!b.f(x, yy)) return fondo;
    // el tercer color (si hay) pinta las líneas y los zigzags
    return tercero && (nombre === 'linea' || nombre === 'zigzag') ? tercero : dibujo;
  });
  return { lienzo, cols, filas: filas.length };
}

/* un campo: puntitos sueltos sobre el fondo (para paredes enteras de tejido, sin competir con el contenido) */
export function campo(fondo, dibujo, otro = dibujo, cols = 36, filas = 24) {
  const lienzo = tejer(cols, filas, (x, y) => {
    if (y % 6 === 0 && x % 6 === 0) return dibujo;
    if (y % 6 === 3 && x % 6 === 3) return otro;
    return fondo;
  });
  return { lienzo, cols, filas };
}

/* ── los números bordados (5 × 7) ── */
const DIGITOS = {
  0: [' ### ', '#   #', '#  ##', '# # #', '##  #', '#   #', ' ### '],
  1: ['  #  ', ' ##  ', '  #  ', '  #  ', '  #  ', '  #  ', ' ### '],
  2: [' ### ', '#   #', '    #', '   # ', '  #  ', ' #   ', '#####'],
  3: ['#####', '   # ', '  #  ', '   # ', '    #', '#   #', ' ### '],
  4: ['   # ', '  ## ', ' # # ', '#  # ', '#####', '   # ', '   # '],
  5: ['#####', '#    ', '#### ', '    #', '    #', '#   #', ' ### '],
  6: ['  ## ', ' #   ', '#    ', '#### ', '#   #', '#   #', ' ### '],
  7: ['#####', '    #', '   # ', '  #  ', ' #   ', ' #   ', ' #   '],
  8: [' ### ', '#   #', '#   #', ' ### ', '#   #', '#   #', ' ### '],
  9: [' ### ', '#   #', '#   #', ' ####', '    #', '   # ', ' ##  '],
};

/* la cara de una puerta: un cuadrado tejido con el número bordado al centro y una fila de puntitos arriba y abajo */
// `escala` multiplica los puntos (el número se borda con bloques de escala × escala) y `punto` es el tamaño del punto
// en el lienzo: la puerta grande usa escala 2 y puntos más grandes, así el tejido se ve nítido aunque la puerta sea enorme
export function caraPuerta(n, fondo, dibujo, { escala = 1, punto = PUNTO } = {}) {
  const cols = 13 * escala, filas = 15 * escala;
  const cifras = String(n).split('');
  const ancho = cifras.length * 5 + (cifras.length - 1);
  const x0 = Math.floor((13 - ancho) / 2), y0 = Math.floor((15 - 7) / 2);
  return tejer(cols, filas, (X, Y) => {
    const x = Math.floor(X / escala), y = Math.floor(Y / escala);
    if (escala > 1 ? ((Y === 2 || Y === filas - 3) && X % 3 === 1) : ((y === 1 || y === filas - 2) && x % 3 === 1)) return dibujo;
    const lx = x - x0, ly = y - y0;
    if (ly < 0 || ly > 6 || lx < 0 || lx >= ancho) return fondo;
    const i = Math.floor(lx / 6), p = lx % 6;
    if (p === 5) return fondo;
    return DIGITOS[cifras[i]][ly][p] === '#' ? dibujo : fondo;
  }, punto);
}

/* ── la B de BIG en grande (16 × 18 puntos), sacada del isologo punto por punto ── */
const B_GRANDE = ['############....', '#############...', '#############...', '#############...', '############....', '###########.....', '#########..##...', '########.######.', '#######.#######.', '######.#########', '#####.##########', '####..##########', '####.###########', '####.###########', '###..###########', '###..###########', '################', '################'];

/* un parche tejido con la B: para la etiqueta del regalo (arriba queda lugar para el ojal) */
export function parcheB(fondo, dibujo, { cols = 20, filas = 28, x0 = 2, y0 = 7 } = {}) {
  return tejer(cols, filas, (x, y) => B_GRANDE[y - y0]?.[x - x0] === '#' ? dibujo : fondo);
}

/* ladrillos tejidos: hileras de puntos con la junta en lana cruda, trabadas (para la chimenea) */
export function ladrillos(ladrillo, junta, cols = 12, filas = 12) {
  const lienzo = tejer(cols, filas, (x, y) => {
    if (y % 4 === 3) return junta;
    const corrido = Math.floor(y / 4) % 2 ? 3 : 0;
    return (x + corrido) % 6 === 5 ? junta : ladrillo;
  });
  return { lienzo, cols, filas };
}
