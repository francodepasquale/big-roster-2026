// La portada: el balneario del festival en isométrico, lleno de gente como un «buscá a…», con el sistema de dibujos
// del deck (trazo verde de un solo grosor, rellenos planos de la paleta, cabezas en papel). Sin texto.
// Todo se genera acá con un azar con semilla, así el dibujo es siempre el mismo:
//   el mar con nadadores e inflables, la orilla con espuma, la cancha de vóley con su partido, la ronda de mate,
//   el puesto de agua a 75° con su fila, el escenario con el público, el podio de la montañita, sombrillas con
//   lonas y gente tirada, castillos, paletas, perros, la pasarela y los banderines.
// El centro del cuadro queda libre (una marca en la arena): ahí flota la cruz 3D, como el pin del lugar.

const S = 10;                                  // unidades del mundo → px del viewBox
export const P = (x, y, z = 0) => [(x - y) * .866 * S, (x + y) * .5 * S - z * S];
// el cuadro del dibujo (el viewBox) y dónde está cada idea en el balneario (coordenadas del mundo: x, y)
export const VISTA = [-700, -310, 1920, 1300];
export const LUGARES = {
  marca: [49, 19], escenario: [88, 34], voley: [19, 14], orilla: [86, 2.5], podio: [16, 47], ronda: [58, 32], agua: [32, 42], entrada: [52, 74],
};
const f = n => n.toFixed(1);
const pts = a => a.map(q => q.map(f).join(' ')).join('L');
const poli = (a, fill = 'none', extra = '') => `<path d="M${pts(a)}Z" fill="${fill}" ${extra}/>`;

// azar con semilla (mulberry32)
function azar(semilla) {
  let a = semilla >>> 0;
  return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
}
const R = azar(1874); // el año de Cruz de Malta
const entre = (a, b) => a + R() * (b - a);
const uno = arr => arr[Math.floor(R() * arr.length)];

const encima = [];
const ROPA = ['var(--rojo)', 'var(--sol)', 'var(--cielo)', 'var(--faja)', 'var(--papel)', 'var(--bordo)', 'var(--amanecer)', 'var(--celeste)'];

/* ── las piezas, cada una devuelve [profundidad, svg]. La profundidad (x + y) ordena quién tapa a quién ── */
function caja(x, y, w, d, h, { arriba = 'var(--papel)', izq = 'var(--rojo)', der = 'var(--bordo)' } = {}) {
  const top = [P(x, y, h), P(x + w, y, h), P(x + w, y + d, h), P(x, y + d, h)];
  const frente = [P(x, y + d, 0), P(x + w, y + d, 0), P(x + w, y + d, h), P(x, y + d, h)];
  const lado = [P(x + w, y, 0), P(x + w, y + d, 0), P(x + w, y + d, h), P(x + w, y, h)];
  return poli(frente, izq) + poli(lado, der) + poli(top, arriba);
}
function suelo(x, y, w, d, fill, extra = '') { return poli([P(x, y), P(x + w, y), P(x + w, y + d), P(x, y + d)], fill, extra); }

// una persona: de pie, con los brazos arriba, sentada, acostada o nadando. `c` es la remera
function persona(x, y, { c = uno(ROPA), pose = 'pie', mate = false } = {}) {
  const [gx, gy] = P(x, y);
  let s = '';
  if (pose === 'nada') {
    s = `<path d="M${f(gx - 7)} ${f(gy + 1)}q3.5-3 7 0t7 0" class="agua-linea"/><circle cx="${f(gx)}" cy="${f(gy - 3)}" r="3.4" fill="var(--papel)"/><path d="M${f(gx - 6)} ${f(gy - 2)}l-3-4M${f(gx + 6)} ${f(gy - 2)}l3-4"/>`;
    return [x + y, s];
  }
  if (pose === 'acostada') {
    s = `<path d="M${f(gx - 9)} ${f(gy - 1)}l14 -5" stroke-width="5.5" stroke="var(--verde)"/><path d="M${f(gx - 9)} ${f(gy - 1)}l14 -5" stroke-width="3" stroke="${c}"/><circle cx="${f(gx + 8)}" cy="${f(gy - 8)}" r="3.2" fill="var(--papel)"/>`;
    return [x + y, s];
  }
  if (pose === 'sentada') {
    s = `<rect x="${f(gx - 3.6)}" y="${f(gy - 9)}" width="7.2" height="8" rx="3" fill="${c}"/><path d="M${f(gx - 3)} ${f(gy - 1)}h8"/><circle cx="${f(gx)}" cy="${f(gy - 12.5)}" r="3.4" fill="var(--papel)"/>`;
    if (mate) s += `<path d="M${f(gx + 4)} ${f(gy - 6)}h4.5v3.5a2.2 2.2 0 0 1-4.5 0z" fill="var(--sol)"/><path d="M${f(gx + 7)} ${f(gy - 6)}l1.5-3.5"/>`;
    return [x + y, s];
  }
  // de pie (las piernas, el cuerpo y la cabeza); los brazos según la pose
  s = `<path d="M${f(gx - 1.6)} ${f(gy)}v-5M${f(gx + 1.6)} ${f(gy)}v-5"/><rect x="${f(gx - 3.8)}" y="${f(gy - 15)}" width="7.6" height="10.5" rx="3.2" fill="${c}"/><circle cx="${f(gx)}" cy="${f(gy - 18.8)}" r="3.6" fill="var(--papel)"/>`;
  if (pose === 'arriba') s += `<path d="M${f(gx - 3.5)} ${f(gy - 13)}l-3.5-8M${f(gx + 3.5)} ${f(gy - 13)}l3.5-8"/>`;
  else if (pose === 'paleta') s += `<path d="M${f(gx + 3.5)} ${f(gy - 11)}l5-4"/><circle cx="${f(gx + 10)}" cy="${f(gy - 17)}" r="3.4" fill="var(--rojo)"/>`;
  else if (mate) s += `<path d="M${f(gx + 3.5)} ${f(gy - 10)}l3 1"/><path d="M${f(gx + 6)} ${f(gy - 11)}h4.5v3.5a2.2 2.2 0 0 1-4.5 0z" fill="var(--sol)"/>`;
  return [x + y, s];
}

function sombrilla(x, y, c) {
  const [bx, by] = P(x, y), [tx, ty] = P(x, y, 9);
  const lona = suelo(x + .6, y - 1.8, 3.2, 5.5, uno(['var(--papel)', 'var(--sol)', 'var(--celeste)', 'var(--amanecer)']));
  let copa = '';
  const n = 8;
  for (let i = 0; i < n; i++) {
    const a0 = i / n * Math.PI * 2, a1 = (i + 1) / n * Math.PI * 2;
    const p0 = [tx + Math.cos(a0) * 24, ty + Math.sin(a0) * 12], p1 = [tx + Math.cos(a1) * 24, ty + Math.sin(a1) * 12];
    copa += `<path d="M${f(tx)} ${f(ty - 8)}L${f(p0[0])} ${f(p0[1])}Q${f((p0[0] + p1[0]) / 2)} ${f((p0[1] + p1[1]) / 2 + 3)} ${f(p1[0])} ${f(p1[1])}Z" fill="${i % 2 ? c : 'var(--papel)'}"/>`;
  }
  const tope = c === 'var(--rojo)' ? `<path d="${cruzChica(tx, ty - 11, 9)}" fill="var(--rojo)" stroke-width="1.2"/>` : '';
  return [[x + y - .5, lona], [x + y + .4, `<path d="M${f(bx)} ${f(by)}L${f(tx)} ${f(ty - 6)}"/>${copa}${tope}`]];
}

function arbolito(x, y) { return [x + y, `<path d="M${f(P(x, y)[0])} ${f(P(x, y)[1])}v-12"/><circle cx="${f(P(x, y)[0])}" cy="${f(P(x, y)[1] - 16)}" r="7" fill="var(--faja)"/>`]; }
function perro(x, y) {
  const [gx, gy] = P(x, y);
  return [x + y, `<ellipse cx="${f(gx)}" cy="${f(gy - 5)}" rx="7" ry="3.6" fill="var(--amanecer)"/><circle cx="${f(gx + 7)}" cy="${f(gy - 9)}" r="3" fill="var(--amanecer)"/><path d="M${f(gx - 7)} ${f(gy - 6)}l-4-4M${f(gx - 4)} ${f(gy - 2)}v3M${f(gx + 4)} ${f(gy - 2)}v3"/>`];
}
function inflable(x, y, c) {
  const [gx, gy] = P(x, y);
  return [x + y, `<ellipse cx="${f(gx)}" cy="${f(gy)}" rx="11" ry="5.5" fill="${c}"/><ellipse cx="${f(gx)}" cy="${f(gy - .5)}" rx="4.6" ry="2.2" fill="var(--cielo)"/>`];
}

/* ── las zonas del festival ── */
function escenario(it) {
  const x = 78, y = 22;
  // la pared del fondo con la cruz de la marca, el techo y las luces
  const fondo = [P(x, y, 0), P(x + 20, y, 0), P(x + 20, y, 18), P(x, y, 18)];
  const techo = [P(x - 1, y - 1, 18), P(x + 21, y - 1, 18), P(x + 21, y + 4, 18.6), P(x - 1, y + 4, 18.6)];
  let luces = '';
  for (let i = 0; i < 5; i++) { const [lx, ly] = P(x + 2 + i * 4, y + 3, 18); luces += `<circle cx="${f(lx)}" cy="${f(ly)}" r="2.6" fill="var(--sol)"/><path d="M${f(lx)} ${f(ly)}l${f(-12 + i * 6)} 64" class="haz"/>`; }
  const [cx, cy] = P(x + 10, y, 10);
  it.push([x + y - 2, poli(fondo, 'var(--verde)') + `<path d="${cruzChica(cx, cy, 34)}" fill="var(--rojo)" stroke="var(--papel)" stroke-width="2.4"/>`]);
  it.push([x + y + 1, caja(x, y, 20, 10, 2.6, { arriba: 'var(--papel)', izq: 'var(--rojo)', der: 'var(--bordo)' })]);
  it.push([x + y + 40, poli(techo, 'var(--faja)') + luces]);
  // los parlantes y los músicos
  it.push([x + y + 3, caja(x + 1, y + 1, 2.4, 2.4, 6.5, { arriba: 'var(--verde)', izq: 'var(--verde)', der: 'var(--faja)' })]);
  it.push([x + y + 21, caja(x + 16.6, y + 1, 2.4, 2.4, 6.5, { arriba: 'var(--verde)', izq: 'var(--verde)', der: 'var(--faja)' })]);
  const musico = (mx, my, c) => { const [px, py] = P(mx, my, 2.6); return `<path d="M${f(px - 1.6)} ${f(py)}v-5M${f(px + 1.6)} ${f(py)}v-5"/><rect x="${f(px - 3.8)}" y="${f(py - 15)}" width="7.6" height="10.5" rx="3.2" fill="${c}"/><circle cx="${f(px)}" cy="${f(py - 18.8)}" r="3.6" fill="var(--papel)"/><path d="M${f(px - 3.5)} ${f(py - 13)}l-3.5-8M${f(px + 3.5)} ${f(py - 13)}l3.5-8"/>`; };
  it.push([x + y + 12, musico(x + 6, y + 5, 'var(--sol)') + musico(x + 10.5, y + 6, 'var(--cielo)') + musico(x + 15, y + 4.5, 'var(--papel)')]);
  // el público, muchos con los brazos arriba
  for (let i = 0; i < 64; i++) { const px = entre(x - 3, x + 23), py = entre(y + 12, y + 24); it.push(persona(px, py, { pose: R() < .5 ? 'arriba' : 'pie' })); }
}
function cruzChica(cx, cy, l) {
  // la silueta de la cruz (la de cruz.js, simplificada) en un cuadro de lado l
  const h = l / 2, q = (x, y) => `${f(cx + x * h)} ${f(cy + y * h)}`;
  return `M${q(-.2, -.3)}Q${q(-.35, -.7)} ${q(-.6, -.8)}L${q(-.6, -.95)}Q${q(0, -1.1)} ${q(.6, -.95)}L${q(.6, -.8)}Q${q(.35, -.7)} ${q(.2, -.3)}L${q(.3, -.2)}Q${q(.7, -.35)} ${q(.8, -.6)}L${q(.95, -.6)}Q${q(1.1, 0)} ${q(.95, .6)}L${q(.8, .6)}Q${q(.7, .35)} ${q(.3, .2)}L${q(.2, .3)}Q${q(.35, .7)} ${q(.6, .8)}L${q(.6, .95)}Q${q(0, 1.1)} ${q(-.6, .95)}L${q(-.6, .8)}Q${q(-.35, .7)} ${q(-.2, .3)}L${q(-.3, .2)}Q${q(-.7, .35)} ${q(-.8, .6)}L${q(-.95, .6)}Q${q(-1.1, 0)} ${q(-.95, -.6)}L${q(-.8, -.6)}Q${q(-.7, -.35)} ${q(-.3, -.2)}Z`;
}
function voley(it) {
  const x = 8, y = 8, w = 22, d = 13;
  it.push([x + y - 1, suelo(x, y, w, d, '#f8eed9', 'stroke="var(--rojo)" stroke-width="2.6"') + `<path d="M${pts([P(x + w / 2, y), P(x + w / 2, y + d)])}" stroke="var(--rojo)" stroke-width="2.6"/>`]);
  // la red: dos postes y la malla
  const a0 = P(x + w / 2, y - 1, 0), a1 = P(x + w / 2, y - 1, 7), b0 = P(x + w / 2, y + d + 1, 0), b1 = P(x + w / 2, y + d + 1, 7), m0 = P(x + w / 2, y - 1, 4.6), m1 = P(x + w / 2, y + d + 1, 4.6);
  let malla = '';
  for (let i = 1; i < 8; i++) { const t = i / 8, u = P(x + w / 2, y - 1 + t * (d + 2), 7), v = P(x + w / 2, y - 1 + t * (d + 2), 4.6); malla += `M${f(u[0])} ${f(u[1])}L${f(v[0])} ${f(v[1])}`; }
  it.push([x + w / 2 + y + d / 2, `<path d="M${pts([a0, a1])}M${pts([b0, b1])}M${pts([a1, b1])}M${pts([m0, m1])}${malla}" class="red"/>`]);
  // los jugadores (tres por lado) y la pelota en el aire, que va y viene
  for (const [px, py] of [[x + 3, y + 3], [x + 7, y + 7], [x + 3, y + 10.5], [x + 8, y + 11.5], [x + 15, y + 2.5], [x + 19, y + 6], [x + 15, y + 9], [x + 19, y + 11.5]]) it.push(persona(px, py, { pose: 'arriba' }));
  const [bx, by] = P(x + w / 2, y + d / 2, 13);
  // la pelota va en una capa aparte (encima): si estuviera dentro del filtro de crayón, animarla lo recalcularía entero
  encima.push(`<g class="pelota-iso"><circle cx="${f(bx)}" cy="${f(by)}" r="4.6" fill="var(--papel)"/><path d="M${f(bx - 4)} ${f(by - 1)}q4 -1 8 2M${f(bx)} ${f(by - 4.5)}q-2 4 0 9"/></g>`);
  // los que miran, sentados al costado
  for (let i = 0; i < 9; i++) it.push(persona(x + entre(0, w), y + d + entre(2, 5), { pose: 'sentada' }));
}
function ronda(it, cx, cy, n, r) {
  it.push([cx + cy - 1, `<ellipse cx="${f(P(cx, cy)[0])}" cy="${f(P(cx, cy)[1])}" rx="${f(r * S * 1.1)}" ry="${f(r * S * .55)}" fill="var(--papel)" stroke="none"/>`]);
  for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2; it.push(persona(cx + Math.cos(a) * r, cy + Math.sin(a) * r, { pose: 'sentada', mate: i === 2 || i === 7 })); }
  // el termo en el medio
  const [tx, ty] = P(cx, cy);
  it.push([cx + cy, `<rect x="${f(tx - 2.6)}" y="${f(ty - 12)}" width="5.2" height="12" rx="2" fill="var(--verde)"/><path d="M${f(tx + 2.6)} ${f(ty - 11)}h2.5"/>`]);
}
function puestoAgua(it) {
  const x = 28, y = 34;
  it.push([x + y + 5, caja(x, y, 7, 5, 6, { arriba: 'var(--papel)', izq: 'var(--faja)', der: 'var(--verde)' })]);
  // el toldo a rayas (rojo y papel) y el termo dibujado en el frente
  let toldo = '';
  for (let i = 0; i < 7; i++) toldo += poli([P(x - .5 + i, y + 5.5, 7.6), P(x + .5 + i, y + 5.5, 7.6), P(x + .5 + i, y + 7.5, 6.4), P(x - .5 + i, y + 7.5, 6.4)], i % 2 ? 'var(--papel)' : 'var(--rojo)');
  const [tx, ty] = P(x + 3.5, y + 5, 3);
  it.push([x + y + 6, toldo + `<rect x="${f(tx - 3)}" y="${f(ty - 8)}" width="6" height="10" rx="2" fill="var(--papel)"/><path d="M${f(tx - 1)} ${f(ty - 10)}h2M${f(tx - 2)} ${f(ty - 13)}q-2 -3 0 -6M${f(tx + 2)} ${f(ty - 13)}q-2 -3 0 -6"/>`]);
  // la fila con los termos vacíos
  for (let i = 0; i < 7; i++) it.push(persona(x + 3 + Math.sin(i) * .6, y + 8 + i * 1.6, { pose: 'pie', mate: i % 2 === 0 }));
}
function podio(it) {
  const x = 12, y = 44;
  it.push([x + y + 3, caja(x, y, 3, 3, 1.6, { arriba: 'var(--papel)', izq: 'var(--celeste)', der: 'var(--cielo)' })]);
  it.push([x + y + 6, caja(x + 3, y, 3, 3, 3, { arriba: 'var(--papel)', izq: 'var(--sol)', der: '#d9a91c' })]);
  it.push([x + y + 9, caja(x + 6, y, 3, 3, 1, { arriba: 'var(--papel)', izq: 'var(--amanecer)', der: '#d9927a' })]);
  const sobre = (px, py, z) => { const [gx, gy] = P(px, py, z); return `<path d="M${f(gx - 1.6)} ${f(gy)}v-5M${f(gx + 1.6)} ${f(gy)}v-5"/><rect x="${f(gx - 3.8)}" y="${f(gy - 15)}" width="7.6" height="10.5" rx="3.2" fill="${uno(ROPA)}"/><circle cx="${f(gx)}" cy="${f(gy - 18.8)}" r="3.6" fill="var(--papel)"/><path d="M${f(gx - 3.5)} ${f(gy - 13)}l-3.5-8M${f(gx + 3.5)} ${f(gy - 13)}l3.5-8"/><path d="M${f(gx + 6)} ${f(gy - 23)}h4.5v3.5a2.2 2.2 0 0 1-4.5 0z" fill="var(--sol)"/>`; };
  it.push([x + y + 10, sobre(x + 4.5, y + 1.5, 3) + sobre(x + 1.5, y + 1.5, 1.6) + sobre(x + 7.5, y + 1.5, 1)]);
  for (let i = 0; i < 10; i++) it.push(persona(x + entre(-1, 10), y + entre(4.5, 9), { pose: R() < .5 ? 'arriba' : 'pie' }));
}
function castillo(it, x, y) {
  it.push([x + y, caja(x, y, 3, 3, 2.2, { arriba: 'var(--arena)', izq: '#e3cfa6', der: '#d6be90' }) + caja(x + .8, y + .8, 1.4, 1.4, 4.6, { arriba: 'var(--arena)', izq: '#e3cfa6', der: '#d6be90' })]);
  const [fx, fy] = P(x + 1.5, y + 1.5, 4.6);
  it.push([x + y + 3.1, `<path d="M${f(fx)} ${f(fy)}v-9l7 3-7 3"/>`]);
  it.push(persona(x + 4.5, y + 2, { pose: 'sentada' }));
}
function pasarela(it) {
  let tablas = '';
  for (let i = 0; i < 26; i++) tablas += poli([P(50, 50 + i * 1.4), P(54, 50 + i * 1.4), P(54, 51 + i * 1.4), P(50, 51 + i * 1.4)], 'var(--amanecer)');
  it.push([100, tablas]);
  for (let i = 0; i < 6; i++) it.push(persona(52 + entre(-1, 1), 54 + i * 3.5, { pose: 'pie', mate: R() < .3 }));
  // los banderines entre dos palos
  const a = P(49, 49, 9), b = P(55, 49, 9);
  let band = `<path d="M${pts([P(49, 49), a])}M${pts([P(55, 49), b])}M${f(a[0])} ${f(a[1])}Q${f((a[0] + b[0]) / 2)} ${f((a[1] + b[1]) / 2 + 10)} ${f(b[0])} ${f(b[1])}"/>`;
  for (let i = 1; i < 8; i++) { const t = i / 8, x = a[0] + (b[0] - a[0]) * t, y = a[1] + (b[1] - a[1]) * t + Math.sin(t * Math.PI) * 8; band += `<path d="M${f(x - 3)} ${f(y)}h6l-3 6z" fill="${ROPA[i % 6]}"/>`; }
  it.push([104, band]);
}

/* ── la marca en el festival: banderas de playa, banners, el arco de entrada y el cerco ── */
// la bandera de playa (la gota): mástil y vela roja con la cruz en papel
function bandera(x, y, { vela = 'var(--rojo)', cruz = 'var(--papel)', alto = 15 } = {}) {
  const [bx, by] = P(x, y), [tx, ty] = P(x, y, alto);
  const vela_ = `M${f(tx)} ${f(ty)}C${f(tx + 20)} ${f(ty + 2)} ${f(tx + 22)} ${f(ty + 34)} ${f(tx + 3)} ${f(ty + 58)}L${f(tx)} ${f(ty + 58)}Z`;
  return [x + y, `<path d="M${f(bx)} ${f(by)}L${f(tx)} ${f(ty - 3)}"/><path d="${vela_}" fill="${vela}"/><path d="${cruzChica(tx + 9, ty + 20, 13)}" fill="${cruz}" stroke="none"/>`];
}
// un banner vertical, parado sobre dos palitos, con la cruz
function banner(x, y, alto = 12) {
  const a = P(x, y, alto), b = P(x + 3, y, alto), c = P(x + 3, y, 2), d = P(x, y, 2);
  const [cx, cy] = P(x + 1.5, y, alto * .62);
  return [x + y + .5, `<path d="M${pts([P(x, y), d])}M${pts([P(x + 3, y), c])}"/>${poli([a, b, c, d], 'var(--rojo)')}<path d="${cruzChica(cx, cy, 15)}" fill="var(--papel)" stroke="none"/>`];
}
// el arco de entrada: dos columnas y el cartel arriba con tres cruces (sin texto)
function arco(x, y, w = 10) {
  const it = [];
  it.push([x + y, caja(x, y, 1.6, 1.6, 12, { arriba: 'var(--papel)', izq: 'var(--rojo)', der: 'var(--bordo)' })]);
  it.push([x + w + y, caja(x + w, y, 1.6, 1.6, 12, { arriba: 'var(--papel)', izq: 'var(--rojo)', der: 'var(--bordo)' })]);
  const cartel = [P(x - .6, y + 1.6, 15.5), P(x + w + 2.2, y + 1.6, 15.5), P(x + w + 2.2, y + 1.6, 11.5), P(x - .6, y + 1.6, 11.5)];
  let cruces = '';
  for (let i = 0; i < 3; i++) { const [cx, cy] = P(x + 2 + i * (w - 2.4) / 2, y + 1.6, 13.5); cruces += `<path d="${cruzChica(cx, cy, 16)}" fill="var(--rojo)" stroke="none"/>`; }
  it.push([x + w + y + 2, poli(cartel, 'var(--papel)') + cruces]);
  return it;
}
// el cerco: postes de madera con soga y banderines, alrededor del festival (menos del lado del mar)
function cerco(it, x0, y0, x1, y1, puerta) {
  const tramo = (a, b, n) => {
    for (let i = 0; i < n; i++) {
      const t0 = i / n, t1 = (i + 1) / n;
      const p = [a[0] + (b[0] - a[0]) * t0, a[1] + (b[1] - a[1]) * t0], q = [a[0] + (b[0] - a[0]) * t1, a[1] + (b[1] - a[1]) * t1];
      if (puerta && Math.hypot((p[0] + q[0]) / 2 - puerta[0], (p[1] + q[1]) / 2 - puerta[1]) < 6.5) continue;
      const p0 = P(p[0], p[1]), p1 = P(p[0], p[1], 3.2), q1 = P(q[0], q[1], 3.2), m = [(p1[0] + q1[0]) / 2, (p1[1] + q1[1]) / 2 + 4];
      let s2 = `<path d="M${pts([p0, p1])}"/><path d="M${f(p1[0])} ${f(p1[1])}Q${f(m[0])} ${f(m[1])} ${f(q1[0])} ${f(q1[1])}"/>`;
      if (i % 2 === 0) s2 += `<path d="M${f(m[0] - 2.6)} ${f(m[1] - 1)}h5.2l-2.6 5.4z" fill="${i % 4 ? 'var(--papel)' : 'var(--rojo)'}"/>`;
      it.push([p[0] + p[1], s2]);
    }
  };
  tramo([x0, y0], [x0, y1], 24);
  tramo([x0, y1], [x1, y1], 40);
  tramo([x1, y0], [x1, y1], 24);
}

/* ── la playa de alrededor: la gente que no está en el festival, más espaciada y con colores tranquilos ── */
const ROPA_FUERA = ['var(--celeste)', 'var(--papel)', 'var(--amanecer)', '#cdbb98', '#9fc3a8'];
function afuera(it, dentro) {
  let n = 0, k = 0;
  while (n < 240 && k++ < 9000) {
    const x = entre(-80, 190), y = entre(1, 125);
    if (dentro(x, y)) continue;
    const c = uno(ROPA_FUERA), r = R();
    if (r < .16) { it.push(...sombrilla(x, y, uno(['var(--celeste)', 'var(--amanecer)', '#9fc3a8', 'var(--papel)'])).map(([d, sv]) => [d, sv])); it.push(persona(x + 2, y + 1, { pose: 'acostada', c })); n += 2; }
    else it.push(persona(x, y, { pose: r < .5 ? 'acostada' : r < .75 ? 'sentada' : 'pie', c })), n++;
  }
  for (let i = 0; i < 40; i++) { const x = R() < .5 ? entre(-80, -8) : entre(118, 190); it.push(persona(x, entre(-16, -1.5), { pose: 'nada', c: uno(ROPA_FUERA) })); }
}

/* ── el balneario entero ── */
export function balneario() {
  const it = [];
  // el mar: todo lo que queda del otro lado de la orilla (y < 0), con olas, nadadores, inflables y un velero
  const mar = poli([P(-200, -260), P(260, -260), P(260, 0), P(-200, 0)], 'var(--cielo)', 'stroke="none"');
  let olas = '';
  for (const [y, x0] of [[-4, -80], [-9, -70], [-15, -86], [-22, -66], [-30, -80], [-40, -70], [-52, -84]]) {
    for (let x = x0; x < 220; x += 18) { const a = P(x, y), b = P(x + 8, y); olas += `M${f(a[0])} ${f(a[1])}Q${f((a[0] + b[0]) / 2)} ${f((a[1] + b[1]) / 2 - 5)} ${f(b[0])} ${f(b[1])}`; }
  }
  const orilla = [];
  for (let x = -140; x <= 260; x += 2) orilla.push(P(x, Math.sin(x * .35) * .5));
  const espuma = `<path d="M${pts(orilla)}" class="espuma"/>`;
  const [vx, vy] = P(78, -24);
  const velero = `<g class="velero"><path d="M${f(vx - 16)} ${f(vy)}h32l-6 7h-20z" fill="var(--papel)"/><path d="M${f(vx)} ${f(vy)}v-30l18 26z" fill="var(--rojo)"/></g>`;
  // las olas quietas, con el crayón (animadas recalcularían el filtro de todo el mar); el velero se mece aparte
  const fondoMar = mar + `<g filter="url(#trazo)"><path d="${olas}" class="ola"/></g><g filter="url(#trazo)" stroke="var(--verde)" stroke-width="1.9" stroke-linejoin="round">${velero}</g>`;
  for (let i = 0; i < 46; i++) it.push(persona(entre(-2, 104), entre(-14, -1.5), { pose: 'nada' }));
  for (const [x, y, c] of [[30, -8, 'var(--rojo)'], [64, -12, 'var(--sol)'], [96, -6, 'var(--papel)'], [8, -12, 'var(--amanecer)']]) it.push(inflable(x, y, c));

  // las zonas
  escenario(it);
  voley(it);
  ronda(it, 58, 32, 12, 4.2);
  ronda(it, 106, 6, 8, 3);
  puestoAgua(it);
  podio(it);
  castillo(it, 40, 3);
  castillo(it, 92, 5);
  pasarela(it);
  // el límite del festival: cerco con puerta (el arco, al final de la pasarela) y banderas en el perímetro
  const FX0 = -6, FY0 = 2, FX1 = 114, FY1 = 74;
  cerco(it, FX0, FY0, FX1, FY1, [52, FY1]);
  it.push(...arco(46.2, FY1 - .8, 10));
  for (const [x, y] of [[FX0, 3], [FX0, 26], [FX0, 50], [FX0, FY1], [20, FY1], [84, FY1], [FX1, FY1], [FX1, 50], [FX1, 26], [FX1, 3], [44, 74.5], [60, 74.5]]) it.push(bandera(x + .6, y + .6));
  // más marca adentro: banners a los costados del escenario y en la ronda, y boyas con la cruz en el mar
  it.push(banner(75, 23), banner(100, 23), banner(52, 27), banner(24, 36));
  for (const [x, y] of [[20, -10], [54, -14], [88, -10]]) { const [gx, gy] = P(x, y); it.push([x + y, `<ellipse cx="${f(gx)}" cy="${f(gy)}" rx="9" ry="4.5" fill="var(--rojo)"/><path d="${cruzChica(gx, gy - 9, 12)}" fill="var(--rojo)"/><path d="M${f(gx)} ${f(gy)}v-4"/>`]); }
  // la gente que no participa, afuera del cerco
  afuera(it, (x, y) => x > FX0 - 2 && x < FX1 + 2 && y < FY1 + 2 || (x > 44 && x < 60 && y < 90));

  // las sombrillas con lonas, y la gente tirada o sentada debajo
  for (const [x, y] of [[2, 26], [12, 30], [20, 26], [42, 10], [58, 6], [80, 9], [104, 12], [106, 28], [68, 12], [40, 28], [4, 44], [100, 54], [70, 56]]) {
    it.push(...sombrilla(x, y, uno(['var(--rojo)', 'var(--sol)', 'var(--cielo)', 'var(--faja)'])));
    it.push(persona(x + 2, y + 1, { pose: R() < .5 ? 'acostada' : 'sentada', mate: R() < .4 }));
    if (R() < .6) it.push(persona(x - 1.5, y + 2.5, { pose: 'sentada', mate: R() < .5 }));
  }
  // paletas en la orilla, de a dos
  // la ronda más larga: una fila en la orilla, todos de pie, y el mate que pasa por el medio
  for (let i = 0; i < 24; i++) it.push(persona(64 + i * 2.1, 2.6 + Math.sin(i * .7) * .4, { pose: 'pie', mate: i % 6 === 2 }));
  for (const [x, y] of [[44, 1.5], [30, 2], [6, 2]]) { it.push(persona(x, y, { pose: 'paleta' })); it.push(persona(x + 6, y + .5, { pose: 'paleta' })); }
  // los que caminan por todos lados (lejos del centro, que queda libre para la cruz)
  let puestos = 0, intentos = 0;
  const libre = (x, y) => Math.hypot(x - 49, y - 19) > 9 && Math.hypot(x - 58, y - 32) > 6.5 && !(x > 6 && x < 32 && y > 6 && y < 26) && !(x > 75 && x < 102 && y > 20 && y < 48) && !(x > 26 && x < 37 && y > 32 && y < 48) && !(x > 48 && x < 56 && y > 48) && !(x > 10 && x < 25 && y > 42 && y < 54);
  while (puestos < 120 && intentos++ < 4000) { const x = entre(-4, 108), y = entre(2, 66); if (!libre(x, y)) continue; it.push(persona(x, y, { pose: R() < .2 ? 'sentada' : 'pie', mate: R() < .25 })); puestos++; }
  for (const [x, y] of [[36, 4], [58, 40], [90, 64]]) it.push(perro(x, y));
  for (const [x, y] of [[-6, 60], [2, 66], [104, 50], [112, 44], [68, 70]]) it.push(arbolito(x, y));

  // la marca en la arena donde flota la cruz: un círculo de papel con su sombra
  const [cx, cy] = P(49, 19);
  const marca = `<ellipse cx="${f(cx)}" cy="${f(cy)}" rx="96" ry="48" fill="var(--papel)" stroke="none" class="marca"/><ellipse cx="${f(cx)}" cy="${f(cy)}" rx="84" ry="42" fill="none" stroke-dasharray="2 12" class="marca-borde"/>`;

  it.sort((a, b) => a[0] - b[0]);
  return `<svg class="balneario" viewBox="${VISTA.join(' ')}" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
    <rect x="-2000" y="-2000" width="5000" height="5000" fill="var(--arena)"/>
    ${fondoMar}
    <g fill="none" stroke="var(--verde)" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" filter="url(#trazo)">${espuma}${marca}${it.map(x => x[1]).join('')}</g>
    <g fill="none" stroke="var(--verde)" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" filter="url(#trazo)">${encima.join('')}</g>
  </svg>`;
}
