// Los dibujos de trazo: el recurso gráfico del packaging de Cruz de Malta (las hojas a mano y las manos del
// «paso a paso» del costado del paquete) llevado a la playa. Todo es SVG en línea, con un solo grosor de trazo
// y el filtro #trazo (index.html), que le da el temblor de la mano. Las hojas son las originales del packaging
// (assets/img/marca/hoja_*.png), teñidas con una máscara en styles.css.
// Cada función devuelve el SVG como texto; el color sale de `currentColor` (lo pone el fondo de cada parada).

const svg = (vb, cuerpo, cls = '') => `<svg class="trazo ${cls}" viewBox="${vb}" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><g filter="url(#trazo)">${cuerpo}</g></svg>`;
const p = (d, extra = '') => `<path d="${d}" ${extra}/>`;

// una tira de olas («~ ~ ~») de largo `l` desde (x, y)
export function olas(x, y, l, alto = 10, paso = 46) {
  let d = `M${x} ${y}`;
  for (let i = 0; i < l / paso; i++) d += ` q${paso / 4} ${-alto} ${paso / 2} 0 t${paso / 2} 0`;
  return p(d);
}
// el brillito amarillo de los afiches de verano (relleno, sin trazo): centro, radio
export const brillo = (x, y, r, cls = 'brillo') => `<path class="${cls}" d="M${x} ${y - r}C${x + r * .12} ${y - r * .22} ${x + r * .22} ${y - r * .12} ${x + r} ${y}C${x + r * .22} ${y + r * .12} ${x + r * .12} ${y + r * .22} ${x} ${y + r}C${x - r * .12} ${y + r * .22} ${x - r * .22} ${y + r * .12} ${x - r} ${y}C${x - r * .22} ${y - r * .12} ${x - r * .12} ${y - r * .22} ${x} ${y - r}Z"/>`;

/* ── las piezas sueltas, en un cuadro de 100 × 100, para combinar ── */
export const PIEZA = {
  mate: p('M33 34a17 5 0 1 0 34 0a17 5 0 1 0-34 0z') + p('M33 34v6a17 5 0 0 0 34 0v-6') + p('M34 42C20 50 14 62 16 74c2 12 16 20 34 20s32-8 34-20c2-12-4-24-18-32') + p('M56 33 70 4') + p('M66 3h9') + p('M28 64c4 10 12 16 22 17', 'class="fino"'),
  termo: p('M34 22h32v62a8 8 0 0 1-8 8H42a8 8 0 0 1-8-8z') + p('M38 22v-8h24v8') + p('M62 16h10l4 4') + p('M34 40h32') + p('M34 74h32') + p('M44 52v12', 'class="fino"'),
  pelota: p('M50 8a42 42 0 1 0 .1 0z') + p('M50 8c-12 16-14 32-4 46') + p('M46 54c18 2 34-4 44-16') + p('M46 54c-10 14-24 22-40 22') + p('M22 18c10 10 18 22 24 36', 'class="fino"'),
  tejo: p('M14 70a36 12 0 1 0 72 0a36 12 0 1 0-72 0z') + p('M14 70v8a36 12 0 0 0 72 0v-8') + p('M32 68a18 6 0 1 0 36 0a18 6 0 1 0-36 0z', 'class="fino"') + p('M50 20v36') + p('M50 20l16 6-16 6'),
  paleta: p('M40 10a26 30 0 1 0 .1 0z') + p('M52 62l20 30') + p('M62 58l20 30') + p('M72 92l10-4') + p('M84 18a7 7 0 1 0 .1 0z'),
  protector: p('M38 30h24v54a8 8 0 0 1-8 8h-8a8 8 0 0 1-8-8z') + p('M42 30V18h16v12') + p('M46 10h8v8h-8z') + p('M38 52h24') + p('M46 64h8', 'class="fino"'),
  balde: p('M24 36h52l-6 52H30z') + p('M24 36c0-18 52-18 52 0') + p('M30 52h40', 'class="fino"') + p('M78 30l14-22') + p('M86 4l12 8-6 8-12-8z'),
  castillo: p('M8 90h84') + p('M16 90V56h10v8h10v-8h10v8h8v-8h10v8h10v-8h10v34') + p('M38 56V30h24v26') + p('M38 30v-6h6v6h6v-6h6v6h6v-6') + p('M50 24V6l14 5-14 5') + p('M44 90V76a6 6 0 0 1 12 0v14'),
  sombrilla: p('M8 46C14 18 86 18 92 46') + p('M8 46c7-6 14-6 21 0 7-6 14-6 21 0 7-6 14-6 21 0 7-6 14-6 21 0') + p('M50 22V96') + p('M50 22c-6 6-8 14-8 24M50 22c6 6 8 14 8 24', 'class="fino"'),
  sol: p('M50 30a20 20 0 1 0 .1 0z') + p('M50 8v10M50 82v10M8 50h10M82 50h10M20 20l7 7M73 73l7 7M80 20l-7 7M27 73l-7 7'),
  pino: p('M50 8 30 40h12L24 66h16L18 90h64L60 66h16L58 40h12z') + p('M50 90v8'),
  gaviota: p('M10 50c10-10 20-10 28 0 8-10 18-10 28 0'),
};
// una pieza ubicada: centro (x, y) y lado
export const pieza = (id, x, y, lado, rot = 0) => `<g transform="translate(${x - lado / 2} ${y - lado / 2}) rotate(${rot} ${lado / 2} ${lado / 2}) scale(${lado / 100})" class="pieza">${PIEZA[id]}</g>`;

/* ══ el mapa de la costa: de Pinamar a Chapadmalal ══
   Simplificado y a mano, con el norte arriba. La tierra va a la izquierda y el mar a la derecha.
   Las tres playas: dónde caen los pines (en % del cuadro, para las anclas del DOM). */
export const MAPA_VB = [1000, 1100];
export const PLAYAS = {
  pinamar: [685, 196],
  mardelplata: [446, 640],
  chapadmalal: [300, 842],
};
const COSTA = 'M900 -400L800 -10C778 56 748 124 716 186C684 250 654 302 616 360C578 420 538 474 506 530C484 572 470 600 480 628C486 650 470 666 446 680C418 698 408 720 392 746C368 790 344 820 316 852C276 898 226 952 168 1012L-200 1600';
export function mapa() {
  const [w, h] = MAPA_VB;
  return `<svg class="mapa__svg" viewBox="0 0 ${w} ${h}" aria-hidden="true">
    <path class="mapa__tierra" d="${COSTA}L-3000 1600L-3000 -400Z"/>
    <g class="mapa__linea" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" filter="url(#trazo)">
      <path class="mapa__costa" d="${COSTA}"/>
      <path class="fino" d="${COSTA}" transform="translate(16 10)"/>
      ${olas(770, 300, 150, 10, 40)}${olas(640, 560, 170, 10, 40)}${olas(820, 640, 120, 10, 40)}${olas(560, 840, 190, 10, 40)}${olas(740, 960, 160, 10, 40)}${olas(400, 1040, 150, 10, 40)}
      ${pieza('pino', 560, 150, 56)}${pieza('pino', 610, 112, 44)}${pieza('pino', 600, 205, 38)}
      <path class="fino" d="M240 300c20-14 40-14 60 0M300 300c20-14 40-14 60 0M180 520c20-14 40-14 60 0M110 760c20-14 40-14 60 0"/>
      <g transform="translate(820 760) scale(1.1)"><path d="M0 70h90c-6 14-20 22-46 22S6 84 0 70z"/><path d="M44 70V0L82 58H44"/><path d="M40 10 8 58h32" class="fino"/></g>
      ${pieza('gaviota', 880, 470, 60)}${pieza('gaviota', 930, 520, 40)}
    </g>
    <path class="mapa__sol" d="${rutaSol(900, 110, 110, 9)}"/>
    ${brillo(800, 210, 26)}${brillo(170, 980, 22)}
  </svg>`;
}

/* ══ las viñetas de cada momento del día (para el recuadro), en 400 × 170 ══ */
export function vineta(momento) {
  if (momento === 'amanecer') return svg('0 0 400 170', `
    <path class="relleno-sol" d="M156 128a44 44 0 0 1 88 0z"/>
    <path d="M10 128h380"/>
    ${olas(150, 146, 240, 8, 30)}${olas(200, 160, 180, 6, 30)}
    <path d="M10 60c20-6 30 4 44 0s22-12 36-4 18 30 24 50 10 22 20 22H10"/>
    <path class="fino" d="M30 90l16 8M60 76l12 14M84 104l16 6"/>
    <path d="M300 128c6-40 14-66 20-80 6 14 10 40 8 80"/><path class="fino" d="M316 64v52"/>
    ${pieza('gaviota', 300, 40, 40)}${pieza('gaviota', 340, 58, 26)}
    <path class="fino" d="M200 74v-18M168 84l-10-12M232 84l10-12"/>`, 'vineta');
  if (momento === 'tarde') return svg('0 0 400 170', `
    <path d="M0 140c40-34 80-40 120-22 30-30 74-34 110-6 40-20 90-18 130 10 14 8 26 12 40 18"/>
    <path class="fino" d="M40 150c10-6 20-6 30 0M300 154c10-6 20-6 30 0"/>
    ${pieza('pino', 70, 88, 64)}${pieza('pino', 112, 98, 46)}
    <path d="M196 140V58M330 140V58"/><path d="M196 64h134M196 92h134"/>
    <path class="fino" d="M218 64v28M240 64v28M262 64v28M284 64v28M306 64v28"/>
    ${pieza('pelota', 262, 30, 34)}
    <path class="relleno-sol" d="M372 30a16 16 0 1 0 .1 0z"/>`, 'vineta');
  return svg('0 0 400 170', `
    <path d="M60 128h280v22H60z"/><path d="M80 128V44M320 128V44"/><path d="M70 44c60-26 200-26 260 0"/>
    <path class="fino" d="M120 50 92 128M170 44l-10 84M230 44l10 84M280 50l28 78"/>
    <path d="M150 128v-26a10 10 0 0 1 20 0v26"/><path d="M178 116l18-20 6 6-18 20z"/>
    <path class="fino" d="M20 166c6-12 16-12 22 0M48 166c6-12 16-12 22 0M330 166c6-12 16-12 22 0M358 166c6-12 16-12 22 0"/>
    ${brillo(40, 40, 14)}${brillo(366, 24, 18)}${brillo(352, 88, 10)}${brillo(110, 14, 9)}`, 'vineta');
}

/* ══ las formas llenas (de la referencia de verano: papel recortado, tono sobre tono) ══ */

// el sol de rayos ondulados: un círculo y rayos que se afinan y ondean. Devuelve la «d» (relleno)
export function rutaSol(cx, cy, r, rayos = 9, onda = 1) {
  const f = n => n.toFixed(1);
  let d = `M${f(cx - r * .42)} ${f(cy)}a${f(r * .42)} ${f(r * .42)} 0 1 0 ${f(r * .84)} 0a${f(r * .42)} ${f(r * .42)} 0 1 0 ${f(-r * .84)} 0z`;
  for (let k = 0; k < rayos; k++) {
    const a = k / rayos * Math.PI * 2 + .2, ca = Math.cos(a), sa = Math.sin(a), px = -sa, py = ca;
    const izq = [], der = [];
    for (let i = 0; i <= 16; i++) {
      const t = i / 16, dist = r * (.3 + t * .7), w = r * .085 * (1 - t * .82);
      const o = Math.sin(t * Math.PI * 2.1 + k * 1.3) * r * .07 * onda * t;
      const x = cx + ca * dist + px * o, y = cy + sa * dist + py * o;
      izq.push([x + px * w, y + py * w]); der.push([x - px * w, y - py * w]);
    }
    const tope = [cx + ca * r * 1.02, cy + sa * r * 1.02];
    d += `M${izq.map(q => q.map(f).join(' ')).join('L')}Q${tope.map(f).join(' ')} ${der.at(-1).map(f).join(' ')}L${der.reverse().map(q => q.map(f).join(' ')).join('L')}Z`;
  }
  return d;
}
// una hoja de yerba llena (silueta), con la nervadura calada: base (x, y), largo, giro en grados
export function hojaLlena(x, y, l, rot = 0) {
  return `<g transform="translate(${x} ${y}) rotate(${rot})"><path d="M0 0C${l * .22} ${-l * .3} ${l * .7} ${-l * .3} ${l} 0C${l * .7} ${l * .3} ${l * .22} ${l * .3} 0 0Z"/><path d="M${l * .06} 0Q${l * .5} ${-l * .03} ${l * .92} 0" fill="none" stroke="var(--fondo-color)" stroke-width="${Math.max(2, l * .02)}" stroke-linecap="round"/></g>`;
}
// la ola llena: una banda con el borde de arriba en curvas, desde y, hasta abajo del cuadro
export function rutaOla(x, y, w, alto, paso, piso) {
  let d = `M${x} ${y}`;
  for (let i = 0; i < w / paso; i++) d += `q${paso / 4} ${-alto} ${paso / 2} 0t${paso / 2} 0`;
  return d + `V${piso}H${x}Z`;
}
// el sello redondo con borde festoneado y el texto en círculo
export function sello(texto, { r = 100, festones = 22 } = {}) {
  let d = '';
  for (let i = 0; i <= festones * 2; i++) {
    const a = i / (festones * 2) * Math.PI * 2, rr = i % 2 ? r : r * .93;
    d += `${i ? 'L' : 'M'}${(Math.cos(a) * rr).toFixed(1)} ${(Math.sin(a) * rr).toFixed(1)}`;
  }
  const rt = r * .72;
  return `<svg class="sello" viewBox="${-r} ${-r} ${r * 2} ${r * 2}" aria-hidden="true">
    <path class="sello__forma" d="${d}Z" stroke-linejoin="round"/>
    <path id="sello-arco" d="M${-rt} 0a${rt} ${rt} 0 1 1 ${rt * 2} 0a${rt} ${rt} 0 1 1 ${-rt * 2} 0" fill="none"/>
    <text class="sello__texto"><textPath href="#sello-arco" startOffset="0" textLength="${(2 * Math.PI * rt - 8).toFixed(0)}">${texto}</textPath></text>
  </svg>`;
}

/* ══ los fondos grandes ══ */

// la idea: el sol de rayos ondulados (lleno) y las olas llenas abajo
export function fondoIdea() {
  return `<svg class="lleno" viewBox="0 0 900 900" aria-hidden="true">
    <path class="ola-llena ola-llena--a" d="${rutaOla(-900, 770, 2700, 34, 150, 1000)}"/>
    <path class="ola-llena ola-llena--b" d="${rutaOla(-960, 830, 2800, 30, 170, 1000)}"/>
  </svg>`;
}

// pasala: el pase dibujado en el fondo: un arco punteado que lleva la pelota, el tejo, la paleta y el balde
// hasta la cruz (arriba, a la derecha), sobre hojas de yerba tono sobre tono
export function fondoPasala() {
  return svg('0 0 900 900', `
    <path class="fino" d="M60 820C170 620 300 520 450 470S720 330 760 180" stroke-dasharray="1 22" stroke-width="7"/>
    ${pieza('pelota', 120, 700, 120, -12)}${pieza('protector', 330, 520, 120, 14)}${pieza('balde', 540, 430, 116, -6)}${pieza('termo', 690, 330, 116, 10)}
    <g transform="translate(120 140) scale(1.5)">${PIEZA.mate}</g>
    <path d="M300 236c14-22 14-40 0-58M332 236c14-22 14-40 0-58" class="fino"/>`, 'fondo-trazo');
}

// la ronda más larga: la orilla vista desde arriba, con la gente en fila y el mate que la recorre
export const ORILLA = 'M-20 520C120 470 220 560 360 520S600 430 760 480 1000 560 1140 500 1380 420 1480 470';
export function fondoRonda() {
  let gente = '';
  for (let i = 0; i < 30; i++) {
    const t = i / 29, x = -10 + t * 1480;
    const y = 520 - 46 * Math.sin(t * Math.PI * 3.1 + .2) + 18 * Math.sin(t * 17);
    gente += `<path d="M${x.toFixed(0)} ${(y - 44).toFixed(0)}a11 11 0 1 0 .1 0z"/><path d="M${(x - 16).toFixed(0)} ${(y - 6).toFixed(0)}c4-18 28-18 32 0"/>`;
  }
  return svg('0 0 1460 900', `
    <path class="relleno-arena" d="${ORILLA}L1480 1500L-20 1500Z" stroke="none"/>
    <path class="relleno-espuma" d="${ORILLA}l0 -30" stroke="none"/>
    <path d="${ORILLA}"/>
    <path class="fino" d="${ORILLA}" transform="translate(0 -30)"/>
    ${olas(820, 300, 300, 12, 50)}${olas(1060, 210, 260, 12, 50)}${olas(900, 120, 300, 10, 50)}
    ${gente}
    ${pieza('sombrilla', 760, 740, 120)}${pieza('sombrilla', 1180, 700, 110)}${pieza('balde', 640, 760, 70)}`, 'fondo-trazo fondo-trazo--ronda');
}

// que no caiga: la red de vóley y la arena; la pelota es la cruz (que vuela arriba de la red)
export function fondoJuegos() {
  return svg('0 0 900 900', `
    <path d="M150 800V430M750 800V430"/><path d="M150 440h600M150 540h600"/>
    <path class="fino" d="M210 440v100M270 440v100M330 440v100M390 440v100M450 440v100M510 440v100M570 440v100M630 440v100M690 440v100M150 490h600"/>
    <path d="M40 810c200-20 600-20 820 0"/>
    ${pieza('castillo', 690, 730, 150)}${pieza('balde', 250, 755, 90, -8)}
    <path class="fino" d="M270 420C300 260 380 170 450 150M630 420C600 260 520 170 450 150" stroke-dasharray="1 20" stroke-width="6"/>`, 'fondo-trazo');
}

// agua a 75°: el termo grande, el vapor y el mate
export function fondoAgua() {
  return svg('0 0 900 900', `
    <g transform="translate(140 170) scale(5.4)">${PIEZA.termo}</g>
    <path d="M320 140c-20-30 20-50 0-80M370 130c-20-30 20-50 0-80M420 140c-20-30 20-50 0-80"/>
    <g transform="translate(560 520) scale(2.6)">${PIEZA.mate}</g>
    <path class="fino" d="M720 500c-14-20 14-34 0-56M760 494c-14-20 14-34 0-56"/>`, 'fondo-trazo');
}

// capitanes: el equipo en dos filas, como en la foto del final del torneo, con la cruz arriba
export function fondoCapitanes() {
  let gente = '';
  const fila = (n, y, esc, dx) => { for (let i = 0; i < n; i++) { const x = 450 + (i - (n - 1) / 2) * 118 * esc + dx; const r = 30 * esc; gente += `<path d="M${x} ${y - r * 2.4}a${r} ${r} 0 1 0 .1 0z"/><path d="M${x - r * 1.7} ${y + r * 1.6}c${r * .4}-${r * 2.6} ${r * 3}-${r * 2.6} ${r * 3.4} 0"/>`; } };
  fila(5, 560, 1, 0); fila(6, 720, 1.1, 0);
  return svg('0 0 900 900', `${gente}<path d="M60 860c240-26 540-26 780 0"/>${pieza('pelota', 160, 330, 100, 10)}${pieza('paleta', 760, 330, 100, -20)}`, 'fondo-trazo');
}

/* ══ los stickers de los titulares (de las referencias de verano): una forma llena con un ícono de trazo adentro ══
   forma: festón, arco, circulo, cuadrado, estallido o cruz. El ícono sale del sprite (#i-…); el color, de CSS. */
const FORMAS = {
  circulo: 'M50 4a46 46 0 1 0 .1 0z',
  cuadrado: 'M18 6h64a12 12 0 0 1 12 12v64a12 12 0 0 1-12 12H18A12 12 0 0 1 6 82V18A12 12 0 0 1 18 6z',
  arco: 'M8 96V48a42 42 0 0 1 84 0v48z',
};
function puntas(n, r1, r2) {
  let d = '';
  for (let i = 0; i < n * 2; i++) { const a = i / (n * 2) * Math.PI * 2 - Math.PI / 2, r = i % 2 ? r2 : r1; d += `${i ? 'L' : 'M'}${(50 + Math.cos(a) * r).toFixed(1)} ${(50 + Math.sin(a) * r).toFixed(1)}`; }
  return d + 'Z';
}
function feston(n = 18, r = 44, b = 5) {
  let d = '';
  for (let i = 0; i < n; i++) {
    const a0 = i / n * Math.PI * 2, a1 = (i + 1) / n * Math.PI * 2, am = (a0 + a1) / 2;
    const p0 = [50 + Math.cos(a0) * r, 50 + Math.sin(a0) * r], p1 = [50 + Math.cos(a1) * r, 50 + Math.sin(a1) * r], c = [50 + Math.cos(am) * (r + b * 2), 50 + Math.sin(am) * (r + b * 2)];
    d += `${i ? '' : `M${p0.map(v => v.toFixed(1)).join(' ')}`}Q${c.map(v => v.toFixed(1)).join(' ')} ${p1.map(v => v.toFixed(1)).join(' ')}`;
  }
  return d + 'Z';
}
export function sticker({ forma, icono, cruz }) {
  const d = forma === 'festón' ? feston() : forma === 'estallido' ? puntas(14, 48, 38) : forma === 'cruz' ? cruz : FORMAS[forma];
  const ic = icono ? `<use href="#i-${icono}" x="24" y="24" width="52" height="52" class="sticker__icono"/>` : '';
  return `<svg viewBox="-4 -4 108 108" aria-hidden="true"><path class="sticker__forma" d="${d}"/>${ic}</svg>`;
}

// el Mundial de la montañita: el mate con la yerba amontonada de costado y el podio; la cruz gana el primer puesto
PIEZA.montanita = p('M33 34a17 5 0 1 0 34 0a17 5 0 1 0-34 0z') + p('M34 42C20 50 14 62 16 74c2 12 16 20 34 20s32-8 34-20c2-12-4-24-18-32') + p('M33 35c2-10 7-19 12-23 5 6 13 14 21 23') + p('M40 22c2-2 4-2 6 0M44 16c1-1 3-1 4 0', 'class="fino"') + p('M60 35 71 6') + p('M67 5h9');
export function fondoMontanita() {
  return svg('0 0 900 900', `
    <g transform="translate(40 250) scale(3.4)">${PIEZA.montanita}</g>
    <path d="M380 800h480"/>
    <path d="M520 800V560h160v240"/><path d="M400 800V640h120"/><path d="M680 800V690h120v110"/>
    <path d="M592 612l14-12v64"/><path d="M446 690c4-12 28-12 28 2 0 12-28 22-28 34h30"/><path d="M726 728c6-10 26-8 26 4s-12 12-14 12c4 0 16 2 16 14s-24 16-30 6"/>
    ${brillo(470, 520, 20)}${brillo(760, 600, 16)}${brillo(560, 470, 12)}`, 'fondo-trazo');
}
