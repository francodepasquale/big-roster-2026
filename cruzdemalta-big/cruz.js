// La forma de la cruz de Cruz de Malta, trazada sobre el logo oficial (materiales/web-marca/logo.webp).
// Un solo lugar para la forma: sirve para el objeto 3D (objeto.js), la silueta de la carga y los pines del mapa.
// Coordenadas normalizadas: centro en (0, 0), y hacia arriba, el brazo llega a 1. Se arma un brazo (el de arriba)
// y se rota tres veces.

// del píxel del logo (1932 px, centro 964·720, brazo de 478 px) a la coordenada normalizada
const n = (x, y) => [(x - 964) / 478, -(y - 720) / 478];

// el brazo de arriba: de la punta interna izquierda a la punta interna derecha, en segmentos
const BRAZO = [
  ['q', n(800, 380), n(683, 330)],            // el lado cóncavo izquierdo
  ['q', n(668, 306), n(702, 295)],            // la esquina redondeada
  ['l', n(764, 295)],
  ['c', n(822, 295), n(880, 242), n(964, 242)],   // la panza del borde de afuera
  ['c', n(1048, 242), n(1106, 295), n(1164, 295)],
  ['l', n(1226, 295)],
  ['q', n(1260, 306), n(1245, 330)],
  ['q', n(1128, 380), n(1066, 585)],          // el lado cóncavo derecho
];
const INICIO = n(862, 585);

// rota un punto 90° en el sentido de las agujas (de un brazo al siguiente)
const rot = ([x, y], k) => { for (let i = 0; i < k; i++) [x, y] = [y, -x]; return [x, y]; };

/** Recorre el contorno: llama a mover, linea, cuadratica y cubica con puntos normalizados */
export function recorrer({ mover, linea, cuadratica, cubica }) {
  mover(INICIO);
  for (let k = 0; k < 4; k++) {
    if (k > 0) linea(rot(INICIO, k));           // el tramo corto debajo del aro, entre dos brazos
    for (const [t, ...p] of BRAZO) {
      const q = p.map(pt => rot(pt, k));
      if (t === 'l') linea(q[0]);
      else if (t === 'q') cuadratica(q[0], q[1]);
      else cubica(q[0], q[1], q[2]);
    }
  }
}

/** El contorno como «d» de SVG, en un cuadro de `lado` (y hacia abajo, centrado) */
export function rutaSVG(lado = 100) {
  const h = lado / 2, P = ([x, y]) => `${(h + x * h).toFixed(2)} ${(h - y * h).toFixed(2)}`;
  let d = '';
  recorrer({
    mover: p => { d += `M${P(p)}`; },
    linea: p => { d += `L${P(p)}`; },
    cuadratica: (c, p) => { d += `Q${P(c)} ${P(p)}`; },
    cubica: (a, b, p) => { d += `C${P(a)} ${P(b)} ${P(p)}`; },
  });
  return d + 'Z';
}

// el aro del centro (radio normalizado) y el del monograma
export const ARO = .356, ARO_MC = .24;
