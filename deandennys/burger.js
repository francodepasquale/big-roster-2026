// burger.js — la Smash de Dean & Dennys en 3D, armada desde cero (v5). Sin fotos proyectadas: cada ingrediente es
// geometría propia con sus texturas procedurales (assets/3d/, las genera materiales/pruebas/3d/texturas.py).
//   · pan de papa brioche: tapa con forma de brioche (hombros llenos, un pliegue suave arriba, lóbulos), tostado
//     desparejo y brillo de huevo con variación; base con la miga tostada en el corte
//   · salsa rosada: una capa que se apoya sobre el corte del pan, con el cordón que asoma por el borde
//   · doble carne smash: más ancha que el pan (como en la foto), con canto grueso, grumoso e irregular
//   · cheddar: la feta se derrite sobre su carne, la cubre, pasa por encima del borde y cae en lenguas
//   · lechuga rizada en tres hojas (apenas asoma), cebolla crispy en cintas finas que se quedan arriba del cheddar
//
// v5 (devolución de Tomás sobre la v4: «el queso traspasa la carne»). Nada atraviesa nada, en ningún estado:
//   · el cheddar se drapea sobre la superficie real de su carne: se mide la carne ya deformada (sus cortes, ángulo
//     por ángulo), el queso apoya encima con holgura y la cortina que cae por el borde cuelga por fuera del punto más
//     ancho del canto. Derretirse (morph) va en línea recta de la feta plana a la derretida: siempre por afuera
//   · cada capa se apoya en lo que tiene abajo por contacto medido (campos de alto de cada capa), no por un número fijo
//     que la hundía: la carne de arriba se apoya sobre el queso de la de abajo, la lechuga sobre el queso, la cebolla
//     sobre la lechuga y la tapa sobre la cebolla, que ella misma aplasta (la pila tiene el techo de la tapa)
//   · la salsa va pegada al pan y cada cheddar a su carne: se mueven juntos (en el aire, cayendo, girando)
//   · cuando una capa tiene que entrar o salir por debajo de otras (el cheddar entre las dos carnes en la receta, un
//     servicio en la comanda), las de arriba se apartan: en la receta, adelante; en la comanda, salen por arriba y
//     vuelven en orden. Al caer, cada capa se endereza antes de tocar la de abajo
//
// Unidades de mundo: armada mide ~1,2 de ancho (las carnes con el cheddar) y ~0,72 de alto. Cada capa tiene su base
// en y = 0 local. Modos de cada capa (los manda el deck): 'pila' (cae con gravedad y se apoya), 'aire' (la portada:
// abierta en vertical en seis piezas), 'espera' (flota arriba de su lugar, en orden: la receta explotada), 'fuera' y
// 'caja' (quieta en su lugar, sin caer).
import * as THREE from 'three';

export const IDS = ['pan', 'salsa', 'carne2', 'cheddar2', 'carne1', 'cheddar1', 'lechuga', 'cebolla', 'tapa'];
// se recalculan al armarla: el radio mayor (las carnes con el cheddar que cae) y el alto de la pila entera
export const MEDIDAS = { radio: .6, alto: .72 };
// las capas que van pegadas a la de abajo: la salsa al pan y cada cheddar a su carne
const BASE_DE = { salsa: 'pan', cheddar2: 'carne2', cheddar1: 'carne1' };
// a qué altura va cada una sobre su base: la salsa se diseñó sobre el corte del pan (su cara de abajo copia el corte,
// con holgura para el grano del pan) y cada cheddar sobre su carne
const ALZA_PEGADA = { salsa: .1265, cheddar2: .074, cheddar1: .074 };
// la portada: seis piezas en el aire (corrimiento en x, pieza, inclinación hacia cámara)
// (v5: la base no se inclina: queda apoyada en la caja; inclinada, el borde del pan bajaba al piso)
const AIRE = { pan: [0, 0, 0], salsa: [0, 0, 0], carne2: [.012, 1, .05], cheddar2: [.012, 1, .05], carne1: [-.012, 2, .045],
  cheddar1: [-.012, 2, .045], lechuga: [.01, 3, .04], cebolla: [-.006, 4, .03], tapa: [0, 5, .02] };
const SEP_AIRE = .165, ALZA_AIRE = .06;
const FLOTA = .2, FLOTA_ENTRE = .125;
// v5: lo que espera en la receta flota en el orden en que entra (los pasos de datos.js: las dos carnes, después los dos
// cheddar…), no en el de la hamburguesa armada: así nada que cae pasa por una capa que todavía espera
const ORDEN_ESPERA = ['pan', 'salsa', 'carne2', 'carne1', 'cheddar2', 'cheddar1', 'lechuga', 'cebolla', 'tapa'];
const G = 7.5, G_SUBE = 5.5;
// el bloque que se aparta para que entre o salga una capa de abajo (la receta): adelante y apenas arriba
const Z_FRENTE = 1.34, ALZA_FRENTE = .07;
// holgura entre capas apiladas (cubre el muestreo de los campos)
const EPS_C = .0022;

/* ——— azar y ruido ——— */
function azar(semilla = 1) {
  let a = semilla >>> 0;
  return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
const PERM = (() => {
  const r = azar(1234), p = Array.from({ length: 256 }, (_, i) => i);
  for (let i = 255; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [p[i], p[j]] = [p[j], p[i]]; }
  const q = new Uint8Array(512); for (let i = 0; i < 512; i++) q[i] = p[i & 255]; return q;
})();
const fade = (t) => t * t * t * (t * (t * 6 - 15) + 10);
const mix = (a, b, t) => a + (b - a) * t;
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
const suave = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
function grad(h, x, y, z) { h &= 15; const u = h < 8 ? x : y, v = h < 4 ? y : (h === 12 || h === 14 ? x : z); return ((h & 1) ? -u : u) + ((h & 2) ? -v : v); }
// ruido de Perlin mejorado en 3D, aprox. en [-1, 1]
function ruido3(x, y, z) {
  const fx = Math.floor(x), fy = Math.floor(y), fz = Math.floor(z);
  const X = fx & 255, Y = fy & 255, Z = fz & 255;
  x -= fx; y -= fy; z -= fz;
  const u = fade(x), v = fade(y), w = fade(z);
  const A = PERM[X] + Y, AA = PERM[A] + Z, AB = PERM[A + 1] + Z, B = PERM[X + 1] + Y, BA = PERM[B] + Z, BB = PERM[B + 1] + Z;
  return mix(mix(mix(grad(PERM[AA], x, y, z), grad(PERM[BA], x - 1, y, z), u), mix(grad(PERM[AB], x, y - 1, z), grad(PERM[BB], x - 1, y - 1, z), u), v),
    mix(mix(grad(PERM[AA + 1], x, y, z - 1), grad(PERM[BA + 1], x - 1, y, z - 1), u), mix(grad(PERM[AB + 1], x, y - 1, z - 1), grad(PERM[BB + 1], x - 1, y - 1, z - 1), u), v), w);
}
function fbm(x, y, z, oct = 4) { let s = 0, a = .5, f = 1; for (let i = 0; i < oct; i++) { s += ruido3(x * f + i * 17.3, y * f, z * f) * a; f *= 2.03; a *= .5; } return s; }
// una curva periódica en el ángulo (contornos orgánicos): senos con fase al azar y amplitud que baja con la frecuencia
function ondas(semilla, desde = 2, hasta = 9, caida = 1.2) {
  const r = azar(semilla), t = [];
  for (let k = desde; k <= hasta; k++) t.push([k, (r() * .6 + .7) / Math.pow(k, caida), r() * Math.PI * 2]);
  const norma = t.reduce((s, [, a]) => s + a, 0);
  return (a) => { let s = 0; for (const [k, amp, f] of t) s += amp * Math.sin(k * a + f); return s / norma; };
}

/* ——— perfiles: Catmull-Rom repartido por largo de arco ——— */
function curva(ctrl, n) {
  const P = ctrl.map(([r, y]) => [r, y]);
  const fino = [];
  const cm = (a, b, c, d, t) => { const t2 = t * t, t3 = t2 * t; return .5 * (2 * b + (-a + c) * t + (2 * a - 5 * b + 4 * c - d) * t2 + (-a + 3 * b - 3 * c + d) * t3); };
  for (let i = 0; i < P.length - 1; i++) {
    const p0 = P[Math.max(0, i - 1)], p1 = P[i], p2 = P[i + 1], p3 = P[Math.min(P.length - 1, i + 2)];
    for (let k = 0; k < 20; k++) { const t = k / 20; fino.push([cm(p0[0], p1[0], p2[0], p3[0], t), cm(p0[1], p1[1], p2[1], p3[1], t)]); }
  }
  fino.push(P.at(-1));
  const L = [0];
  for (let i = 1; i < fino.length; i++) L.push(L[i - 1] + Math.hypot(fino[i][0] - fino[i - 1][0], fino[i][1] - fino[i - 1][1]));
  const out = [];
  let j = 0;
  for (let k = 0; k < n; k++) {
    const s = L.at(-1) * k / (n - 1);
    while (j < L.length - 2 && L[j + 1] < s) j++;
    const t = (s - L[j]) / Math.max(1e-9, L[j + 1] - L[j]);
    out.push({ r: Math.max(0, mix(fino[j][0], fino[j + 1][0], t)), y: mix(fino[j][1], fino[j + 1][1], t), s, f: s / L.at(-1) });
  }
  return out;
}
// interpola y(r) en un perfil (r creciente)
function yEn(perfil, r) {
  if (r <= perfil[0].r) return perfil[0].y;
  for (let i = 1; i < perfil.length; i++) if (perfil[i].r >= r) { const a = perfil[i - 1], b = perfil[i]; return mix(a.y, b.y, (r - a.r) / Math.max(1e-9, b.r - a.r)); }
  return perfil.at(-1).y;
}

/* ——— sólido torneado con ruido. tramos: [{ puntos, grupo, uv(p, a) → [u, v], h(p, v) }]; cada tramo es una tira
   aparte (sus bordes duplicados dan aristas netas entre tramos) ——— */
function torno(tramos, { seg = 192, deformar = null } = {}) {
  const pos = [], uv = [], hh = [], idx = [], grupos = [], polos = [];
  const v = new THREE.Vector3();
  let base = 0;
  for (const tr of tramos) {
    const K = tr.puntos.length, i0 = idx.length;
    for (let k = 0; k < K; k++) {
      const p = tr.puntos[k];
      for (let j = 0; j < seg; j++) {
        const a = (j / seg) * Math.PI * 2;
        const [uu, vv] = tr.uv(p, a);
        v.set(p.r * Math.cos(a), p.y, p.r * Math.sin(a));
        if (deformar) deformar(v, a, p, tr, uu, vv);
        pos.push(v.x, v.y, v.z); uv.push(uu, vv);
        hh.push(tr.h ? tr.h(p, v) : .5);
      }
      if (p.r < 1e-6) polos.push(base + k * seg);
    }
    for (let k = 0; k < K - 1; k++) for (let j = 0; j < seg; j++) {
      const a = base + k * seg + j, b = base + (k + 1) * seg + j, c = base + k * seg + (j + 1) % seg, d = base + (k + 1) * seg + (j + 1) % seg;
      idx.push(a, c, b, c, d, b);
    }
    grupos.push([i0, idx.length - i0, tr.grupo || 0]);
    base += K * seg;
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.setAttribute('aH', new THREE.Float32BufferAttribute(hh, 1));
  g.setIndex(idx);
  for (const [s, c, m] of grupos) g.addGroup(s, c, m);
  g.computeVertexNormals();
  // en los polos todas las normales iguales (el promedio)
  const n = g.attributes.normal;
  for (const p0 of polos) {
    let x = 0, y = 0, z = 0;
    for (let j = 0; j < seg; j++) { x += n.getX(p0 + j); y += n.getY(p0 + j); z += n.getZ(p0 + j); }
    const l = Math.hypot(x, y, z) || 1;
    for (let j = 0; j < seg; j++) n.setXYZ(p0 + j, x / l, y / l, z / l);
  }
  g.computeBoundingSphere();
  return g;
}
// une geometrías con los mismos atributos (posición, normal, uv, aH y color si hay)
function unir(geos) {
  const nombres = Object.keys(geos[0].attributes);
  const out = new THREE.BufferGeometry();
  for (const k of nombres) {
    const tam = geos[0].attributes[k].itemSize;
    const arr = new Float32Array(geos.reduce((s, g) => s + g.attributes[k].count * tam, 0));
    let o = 0;
    for (const g of geos) { arr.set(g.attributes[k].array, o); o += g.attributes[k].array.length; }
    out.setAttribute(k, new THREE.BufferAttribute(arr, tam));
  }
  const idx = [];
  let base = 0;
  for (const g of geos) { const ii = g.index ? g.index.array : [...Array(g.attributes.position.count).keys()]; for (const i of ii) idx.push(i + base); base += g.attributes.position.count; }
  out.setIndex(idx);
  out.computeBoundingSphere();
  return out;
}
const disco = (rho, a) => [.5 + .5 * rho * Math.cos(a), .5 + .5 * rho * Math.sin(a)];

/* ——— el pan ——— */
// el contorno del pan (lo comparten la base y la salsa, que se apoya encima)
const ondaPan = ondas(301, 2, 7, 1.1), ondaTapa = ondas(302, 2, 7, 1.1), ondaTapa2 = ondas(303, 1, 3, 1);
const kPan = (a, x, y, z) => 1 + .008 * ondaPan(a) + .0035 * ruido3(x * 6, y * 6, z * 6);
// v4: el pan un 5 % más chico que en la v3 (las carnes sobresalen más, como en la foto de la Smash)
const KP = .95;
const esc = (perfil, kr = 1, ky = 1) => perfil.map(([r, y]) => [r * kr, y * ky]);
// base: el corte (miga tostada) y la corteza del costado y la panza
const PERFIL_BASE_CORTE = esc([[0, .124], [.15, .1245], [.3, .1243], [.384, .1236]], KP);
const PERFIL_BASE_COSTRA = esc([[.384, .1236], [.401, .1218], [.415, .1163], [.426, .1075], [.433, .0945], [.4365, .076], [.437, .055], [.4335, .0345], [.4245, .0175], [.4105, .0065], [.392, .0012], [.37, 0], [.3, .0004], [.15, .0014], [0, .002]], KP);
const ALTO_PAN = .1245, R_CORTE = .384 * KP, R_PAN = .437 * KP;
function geoPanBase() {
  const corte = curva(PERFIL_BASE_CORTE, 14), costra = curva(PERFIL_BASE_COSTRA, 46);
  const kBorde = costra.findIndex((p) => p.y < .002 && p.r < .395 * KP);
  return torno([
    { puntos: corte, grupo: 1, uv: (p, a) => disco(p.r / R_CORTE * .6, a), h: (p) => p.y / ALTO_PAN },
    { puntos: costra, grupo: 0, uv: (p, a) => { const i = costra.indexOf(p); const f = i <= kBorde ? .62 + .3 * (i / kBorde) : .92 + .08 * ((i - kBorde) / (costra.length - 1 - kBorde)); return disco(f, a); }, h: (p) => p.y / ALTO_PAN },
  ], {
    seg: 176,
    deformar(v, a) {
      const k = kPan(a, v.x, 0, v.z);
      v.x *= k; v.z *= k;
      if (v.y > .12) v.y += .0012 * ruido3(v.x * 16, 3.1, v.z * 16);
      else v.y += .0015 * ruido3(v.x * 9, v.y * 9, v.z * 9) * suave(.01, .05, v.y);
    },
  });
}
// tapa: brioche de papa. v4: menos domo de plástico; arriba más llena y apenas chata, hombros redondos que caen casi
// derechos, el pliegue suave del armado (una canaleta curva que cruza la tapa, con un labio un poco más alto),
// lóbulos que la hacen despareja y bultitos del leudado
const PERFIL_TAPA = [[0, .252], [.09, .2506], [.17, .2462], [.24, .2368], [.298, .2215], [.343, .2005], [.376, .1735], [.398, .1415], [.4115, .1065], [.4185, .0715], [.4205, .0415], [.4175, .0195], [.4095, .0055], [.398, -.0015], [.385, -.0055]];
const PERFIL_TAPA_CORTE = [[.385, -.0055], [.28, -.004], [.14, -.0012], [0, 0]];
const ALTO_TAPA = .252;
// el pliegue: dirección en planta (cruza la tapa casi de izquierda a derecha vista de frente) y su corrimiento
const PL_ANG = .32, PL_C = Math.cos(PL_ANG), PL_S = Math.sin(PL_ANG);
function geoTapa() {
  const domo = curva(PERFIL_TAPA, 70), corte = curva(PERFIL_TAPA_CORTE, 12);
  const ondaPl = ondas(304, 2, 6, 1);
  return torno([
    { puntos: domo, grupo: 0, uv: (p, a) => disco(p.f * .935, a), h: (p) => clamp((p.y + .006) / ALTO_TAPA, 0, 1) },
    { puntos: corte, grupo: 1, uv: (p, a) => disco(p.r / .385 * .6, a + 1.1), h: () => 0 },
  ], {
    seg: 224,
    deformar(v, a) {
      const alto = clamp(v.y / ALTO_TAPA, 0, 1), rr = Math.hypot(v.x, v.z), w = suave(0, .2, rr);
      const k = 1 + .014 * ondaTapa(a) + .005 * ruido3(v.x * 5, v.y * 5, v.z * 5);
      v.x *= k; v.z *= k;
      v.y *= 1 + .026 * ondaTapa2(a) * alto * w;
      // el pliegue: canaleta suave y curva (una sonrisa vista de frente), con el labio de adelante un poco más alto
      const cx = v.x * PL_C + v.z * PL_S, cz = -v.x * PL_S + v.z * PL_C;
      const dl = cz - .045 + .2 * cx * cx + .01 * ondaPl(cx * 6);
      const arriba = suave(.52, .9, alto) * (1 - suave(.2, .33, Math.abs(cx)));
      v.y += arriba * (-.0062 * Math.exp(-(dl * dl) / (2 * .032 * .032)) + .0024 * suave(.01, .1, dl) * (1 - suave(.1, .24, dl)));
      // bultitos del leudado
      v.y += (.0013 * ruido3(v.x * 8, v.y * 8, v.z * 8) + .0006 * ruido3(v.x * 21, v.y * 21, v.z * 21)) * alto * w;
    },
  });
}

/* ——— la salsa: apoyada sobre el corte del pan (sigue su borde) con el cordón y gotas por el costado ——— */
const SALSA_MAX = .0105;
const yCortePan = (r) => yEn(curva([[0, .1236], [R_CORTE, .1236], ...PERFIL_BASE_COSTRA.slice(1, 8)], 60), r) - ALTO_PAN;
function geoSalsa() {
  const K = 40, J = 176, onda = ondas(311, 3, 11, 1.0);
  const sup = [], inf = [], uvs = [], hh = [];
  const rs = azar(312), lobulos = Array.from({ length: 11 }, () => [rs() * Math.PI * 2, .016 + rs() * .026, .045 + rs() * .06]);
  const lobulo = (a) => lobulos.reduce((m, [a0, l, w]) => { const d = Math.abs(((a - a0 + Math.PI * 3) % (Math.PI * 2)) - Math.PI); return m + l * Math.exp(-(d * d) / (2 * w * w)); }, 0);
  const R = (a) => Math.min(R_PAN + .009, .418 * KP * (1 + .03 * onda(a)) + lobulo(a));
  // fina al centro, el cordón que empuja la carne cerca del borde (v4: más grueso, asoma rosado bajo la carne) y un
  // labio redondeado
  const espesor = (t) => .0045 + .0095 * suave(.68, .9, t) - .0065 * suave(.96, 1, t);
  const rBorde = .431 * KP;
  for (let k = 0; k <= K; k++) for (let j = 0; j < J; j++) {
    const a = (j / J) * Math.PI * 2, t = Math.pow(k / K, .7), rr = t * R(a);
    const kp = kPan(a, rr * Math.cos(a), 0, rr * Math.sin(a));
    // v5: en la esquina del pan (donde el corte dobla hacia la corteza) la salsa se separa un poco más: sus aristas
    // rectas, entre anillo y anillo, cortaban la curva del pan
    const y0 = yCortePan(Math.min(rr, rBorde)) + .0015 + .0055 * suave(R_CORTE - .03, rBorde, rr) - Math.max(0, rr - rBorde - .002) * 3.2;
    const x = rr * kp * Math.cos(a), z = rr * kp * Math.sin(a);
    const grumo = Math.max(0, ruido3(x * 7, 3.3, z * 7)) * .006 + Math.max(0, ruido3(x * 17, 5.1, z * 17)) * .0025;
    let e = Math.max(.0025, espesor(t) * (1 + .25 * ruido3(x * 12, 1.7, z * 12)) + grumo * (1 - suave(.9, 1, t))) + .0065 * suave(0, .022, rr - rBorde);
    // v5: la carne aplasta el cordón (la salsa no la levanta como un anillo): arriba, como mucho este espesor
    if (rr < rBorde) e = Math.min(e, SALSA_MAX - (y0 - yCortePan(Math.min(rr, rBorde))));
    sup.push(x, y0 + e, z); inf.push(x, y0, z);
    uvs.push(.5 + x * 1.1, .5 + z * 1.1); hh.push(.5);
  }
  const g = capa(sup, inf, uvs, hh, K, J);
  return g;
}
// la salsa esperando en el aire (la receta): un espiral como recién puesto con el pomo. Explotada, la capa con sus
// gotas parecía una feta de jamón; al apoyarse en el pan, el espiral se aplasta y aparece la capa.
// v5: el tubo arranca por encima de la base de la capa (al aplastarse nunca baja al pan)
function geoEspiralSalsa() {
  const pts = [], vueltas = 3.1, N = 150;
  for (let i = 0; i <= N; i++) {
    const f = i / N, a = f * vueltas * Math.PI * 2, r = .035 + .3 * Math.pow(f, .9);
    pts.push(new THREE.Vector3(r * Math.cos(a), .0185 + .003 * Math.sin(a * 2.7) + .004 * (1 - f), r * Math.sin(a)));
  }
  const g = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 360, .0135, 10, false);
  g.setAttribute('aH', new THREE.Float32BufferAttribute(new Float32Array(g.attributes.position.count).fill(.5), 1));
  return g;
}
// una capa fina con dos caras (arriba y abajo) y el canto, en una grilla polar (K anillos × J)
function capa(sup, inf, uvs, hh, K, J) {
  // el canto lleva vértices propios (copias del último anillo de arriba y de abajo): sus normales no se mezclan con
  // las de las caras y el borde no se oscurece
  const ultS = sup.slice(K * J * 3), ultI = inf.slice(K * J * 3), ultUv = uvs.slice(K * J * 2), ultH = hh.slice(K * J);
  const pos = [...sup, ...inf, ...ultS, ...ultI], uv = [...uvs, ...uvs, ...ultUv, ...ultUv], h = [...hh, ...hh.map(() => 0), ...ultH, ...ultH.map(() => 0)];
  const N = (K + 1) * J, C = 2 * N, idx = [];
  for (let k = 0; k < K; k++) for (let j = 0; j < J; j++) {
    const a = k * J + j, b = (k + 1) * J + j, c = k * J + (j + 1) % J, d = (k + 1) * J + (j + 1) % J;
    idx.push(a, c, b, c, d, b);                                   // arriba
    idx.push(N + a, N + b, N + c, N + c, N + b, N + d);           // abajo (al revés)
  }
  // canto: el último anillo de arriba con el de abajo (las copias)
  for (let j = 0; j < J; j++) { const a = C + j, c = C + (j + 1) % J; idx.push(a, c, C + J + j, c, C + J + (j + 1) % J, C + J + j); }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.setAttribute('aH', new THREE.Float32BufferAttribute(h, 1));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
}

/* ——— la carne smash ———
   v4: más ancha que el pan (sobresale como en la foto), más alta y con el canto grueso: arriba casi plana, el borde
   redondeado que cae casi derecho y un filo crocante. El contorno es bien irregular (lóbulos grandes y medianos) */
const PERFIL_CARNE_ARRIBA = [[0, .074], [.2, .0745], [.35, .0738], [.44, .072], [.49, .0688], [.512, .0645], [.526, .0585], [.534, .051], [.539, .042], [.5415, .032], [.5425, .024]];
// (la de abajo arranca justo donde termina la de arriba: el filo queda cerrado, sin ranura)
const PERFIL_CARNE_ABAJO = [[.5425, .024], [.542, .016], [.5395, .0095], [.534, .0048], [.522, .0016], [.495, 0], [.2, 0], [0, 0]];
const ALTO_CARNE = .074, R_ENCAJE = .522, R_PUNTA = .5425;
const perfilCarne = curva(PERFIL_CARNE_ARRIBA, 80);
const yTopeCarne = (r) => yEn(perfilCarne, r);
// el contorno de cada carne (factor sobre el radio según el ángulo): lo usan la carne y su cheddar, que la sigue
function bordeCarne(semilla) {
  const ondaN = ondas(semilla, 2, 8, 1.1), ondaM = ondas(semilla + 2, 9, 28, .75);
  return (a) => 1 + .032 * ondaN(a) + .016 * ondaM(a);
}
function geoCarne(semilla, alto) {
  const arriba = perfilCarne, abajo = curva(PERFIL_CARNE_ABAJO, 44);
  const kb = bordeCarne(semilla), ondaE = ondas(semilla + 1, 3, 26, .55), ondaV = ondas(semilla + 3, 2, 9, .9);
  // el radio de la textura: largo de arco hasta el encaje (0..0,84); en el canto sigue por largo de arco, a la misma
  // escala que da la vuelta (así la textura no se estira de costado), y sigue por la cara de abajo sin costura en el filo
  const sEnc = arriba.find((p) => p.r >= R_ENCAJE).s, sFin = arriba.at(-1).s, K_CANTO = 1 / (.88 * R_PUNTA * 1.02);
  const rhoFilo = .84 + (sFin - sEnc) * K_CANTO;
  const rho = (p, lado) => (lado === 0 ? (p.r < R_ENCAJE ? p.s / sEnc * .84 : .84 + (p.s - sEnc) * K_CANTO) : (p.r >= R_ENCAJE ? rhoFilo + p.s * K_CANTO : (p.r / R_ENCAJE) * .84));
  const muestra = (u, v) => { const x = clamp(Math.round(u * (alto.w - 1)), 0, alto.w - 1), y = clamp(Math.round((1 - v) * (alto.h - 1)), 0, alto.h - 1); return alto.d[y * alto.w + x] / 255; };
  return torno([
    { puntos: arriba, grupo: 0, uv: (p, a) => disco(rho(p, 0), a), h: (p) => p.y / ALTO_CARNE },
    { puntos: abajo, grupo: 0, uv: (p, a) => disco(rho(p, 1), a), h: (p) => p.y / ALTO_CARNE },
  ], {
    seg: 240,
    deformar(v, a, p, tr, u, vv) {
      const r0 = p.r, h = muestra(u, vv) - .5, esArriba = tr.puntos === arriba;
      const enc = suave(R_ENCAJE - .008, R_PUNTA - .002, r0), canto = suave(.44, .49, r0) * (1 - suave(.515, .525, r0));
      const k = kb(a) + enc * .02 * ondaE(a);
      v.x *= k; v.z *= k;
      // grumos de la costra (arriba fuerte, abajo menos) y el canto crocante que sobresale
      v.y += (esArriba ? h * .009 + .0035 * fbm(v.x * 3, 0, v.z * 3, 3) : -h * .005) * (1 - enc);
      const kr = 1 + canto * h * .04;
      v.x *= kr; v.z *= kr;
      // el canto: más grueso en unos tramos que en otros (la carne no queda pareja al aplastarla)
      v.y += (esArriba ? suave(.46, .53, r0) : suave(.5, R_PUNTA, r0)) * .006 * ondaV(a);
      // el filo: ondulado (arriba y abajo igual, así no se separan)
      v.y += enc * (.004 * ruido3(v.x * 7, 0, v.z * 7) + .002 * ruido3(v.x * 19, 2, v.z * 19));
      // el canto: grumos de carne que sobresalen (no un bisel liso); en el filo vale lo mismo para las dos tiras
      const lado = suave(.49, .53, r0);
      if (lado > 0) {
        const grumo = .009 * fbm(v.x * 15, v.y * 15, v.z * 15, 3) + .006 * h + .004 * Math.max(0, ruido3(v.x * 34, v.y * 34, v.z * 34));
        const kg = 1 + lado * grumo / Math.max(.3, r0);
        v.x *= kg; v.z *= kg;
      }
    },
  });
}

/* ——— el cheddar (v5): drapeado sobre la carne real ———
   Se miden los cortes de la carne ya deformada (el torno deja cada vértice en el plano de su ángulo: la carne tiene
   240 cortes exactos, del centro de arriba al filo y de vuelta al centro por abajo). Para cada ángulo del queso:
     · la envolvente de la carne por columnas (el alto máximo en cada radio), con los cortes de su ángulo y dos a cada
       lado, ensanchada y suavizada: el queso apoya ahí con una holgura y copia los grumos grandes sin tocarlos
     · el punto más ancho del canto en esos ángulos: la cortina que cae por el borde cuelga por fuera de ese radio
     · el camino del queso (la cara de abajo): encima de la carne → por encima del borde → la cortina hacia abajo
   La feta plana (la base del morph: en el aire, esperando en la receta) está siempre arriba o afuera de la derretida,
   punto por punto: derretirse es una recta de una a otra y nunca entra en la carne. */
const SEG_C = 240, N_ARR = 80, N_ABA = 44;
function seccionesCarne(geo) {
  const p = geo.attributes.position.array, out = [], N = N_ARR + N_ABA, b0 = N_ARR * SEG_C;
  for (let j = 0; j < SEG_C; j++) {
    const r = new Float32Array(N), y = new Float32Array(N);
    for (let k = 0; k < N_ARR; k++) { const i = (k * SEG_C + j) * 3; r[k] = Math.hypot(p[i], p[i + 2]); y[k] = p[i + 1]; }
    for (let k = 0; k < N_ABA; k++) { const i = (b0 + k * SEG_C + j) * 3; r[N_ARR + k] = Math.hypot(p[i], p[i + 2]); y[N_ARR + k] = p[i + 1]; }
    out.push({ r, y });
  }
  return out;
}
const DRQ = .00125, NBQ = 560, DILQ = 9, BLURQ = 4;
// un tramo (r0, y0)–(r1, y1) de un corte en la envolvente por columnas (el alto máximo en cada radio)
function rasterTramo(T, r0, y0, r1, y1) {
  if (r1 < r0) { let q = r0; r0 = r1; r1 = q; q = y0; y0 = y1; y1 = q; }
  const b0 = Math.max(0, Math.floor(r0 / DRQ)), b1 = Math.min(NBQ - 1, Math.floor(r1 / DRQ));
  if (b0 === b1 || r1 - r0 < 1e-9) { const m = Math.max(y0, y1); for (let b = b0; b <= b1; b++) if (m > T[b]) T[b] = m; return; }
  const k = (y1 - y0) / (r1 - r0);
  for (let b = b0; b <= b1; b++) {
    const ra = Math.max(r0, b * DRQ), rb = Math.min(r1, (b + 1) * DRQ), m = Math.max(y0 + k * (ra - r0), y0 + k * (rb - r0));
    if (m > T[b]) T[b] = m;
  }
}
function geoQueso(semilla, giro, carneGeo) {
  const J = SEG_C, secs = seccionesCarne(carneGeo);
  const TH = .0088, EPS = .0016, EPS_LADO = .0026, Y_MIN = .012 - ALTO_CARNE, K = 58, T1 = .6, lado = .9;
  // 1) la envolvente de la carne en cada ángulo (sus cortes y dos a cada lado), ensanchada ±9 celdas y suavizada ±4:
  //    queda por encima de la carne en ±5 celdas (más que medio paso entre anillos del queso)
  const T = new Float32Array(NBQ), Td = new Float32Array(NBQ), env = [], Rm = new Float32Array(J);
  for (let j = 0; j < J; j++) {
    T.fill(-Infinity);
    let rm = 0;
    for (let dj = -3; dj <= 3; dj++) {
      const s = secs[(j + dj + J) % J];
      for (let k = 0; k < s.r.length - 1; k++) rasterTramo(T, s.r[k], s.y[k], s.r[k + 1], s.y[k + 1]);
      for (let k = 0; k < s.r.length; k++) if (s.r[k] > rm) rm = s.r[k];
    }
    Rm[j] = rm;
    for (let b = 0; b < NBQ; b++) { let m = -Infinity; for (let d = -DILQ; d <= DILQ; d++) { const q = b + d; if (q >= 0 && q < NBQ && T[q] > m) m = T[q]; } Td[b] = m; }
    const E = new Float32Array(NBQ);
    for (let b = 0; b < NBQ; b++) {
      if (Td[b] === -Infinity) { E[b] = -Infinity; continue; }
      let s = 0, w = 0;
      for (let d = -BLURQ; d <= BLURQ; d++) { const q = b + d; if (q < 0 || q >= NBQ || Td[q] === -Infinity) continue; const ww = BLURQ + 1 - Math.abs(d); s += Td[q] * ww; w += ww; }
      E[b] = s / w;
    }
    env.push(E);
  }
  // promedio con los dos ángulos vecinos (cada uno ya cubre este ángulo y dos a cada lado: sigue quedando arriba de la
  // carne) y, en el centro, todos los ángulos al mismo alto (si no, el queso hacía un remolino de pliegues)
  {
    const prom = env.map((E, j) => {
      const A = env[(j + J - 1) % J], B = env[(j + 1) % J], out = new Float32Array(NBQ);
      for (let b = 0; b < NBQ; b++) {
        const v = E[b], va = A[b], vb = B[b];
        out[b] = v === -Infinity || va === -Infinity || vb === -Infinity ? Math.max(v, va, vb) : .25 * va + .5 * v + .25 * vb;
      }
      return out;
    });
    const nCentro = Math.ceil(.09 / DRQ), techo = new Float32Array(nCentro).fill(-Infinity);
    for (const E of prom) for (let b = 0; b < nCentro; b++) if (E[b] > techo[b]) techo[b] = E[b];
    for (const E of prom) for (let b = 0; b < nCentro; b++) E[b] = mix(techo[b], E[b], suave(.03, .085, b * DRQ));
    for (let j = 0; j < J; j++) env[j] = prom[j];
  }
  const yEnv = (E, rr) => {
    const f = rr / DRQ, b = Math.min(NBQ - 2, Math.max(0, Math.floor(f))), t = f - b;
    let v0 = E[b], v1 = E[b + 1];
    if (v0 === -Infinity) v0 = v1;
    if (v1 === -Infinity) v1 = v0;
    return (v0 === -Infinity ? 0 : v0 + (v1 - v0) * t) + EPS - ALTO_CARNE;   // en coordenadas del queso
  };
  // 2) la feta (como en la v4): un cuadrado redondeado que en las puntas pasa largo el borde de la carne y en el medio
  //    de los lados apenas llega (ahí se ve el canto crocante); lenguas en las cuatro puntas y unas gotas sueltas.
  //    v5: lenguas y gotas más anchas y de perfil suave (las angostas, con el paso entre ángulos, salían como dientes)
  const ondaQ = ondas(semilla + 7, 2, 9, 1), rnd = azar(semilla), ondaC = ondas(semilla + 5, 3, 16, .8);
  const rDerr = (a) => { const c = Math.abs(Math.cos(a - giro)), s = Math.abs(Math.sin(a - giro)); return .5 / Math.pow(Math.pow(c, 3.2) + Math.pow(s, 3.2), 1 / 3.2) * (1 + .035 * ondaQ(a)); };
  const lenguas = [];
  for (let i = 0; i < 4; i++) lenguas.push([giro + Math.PI / 4 + i * Math.PI / 2 + (rnd() - .5) * .3, .013 + rnd() * .016, .1 + rnd() * .06]);
  for (let i = 0; i < 9; i++) lenguas.push([rnd() * Math.PI * 2, .008 + rnd() * .014, .055 + rnd() * .035]);
  const gotaA = (a) => lenguas.reduce((s, [a0, l, w]) => { const d = Math.abs(((a - a0 + Math.PI * 3) % (Math.PI * 2)) - Math.PI) / w; return s + (d < 1 ? l * (1 - d * d) * (1 - d * d) : 0); }, 0);
  // 3) el radio de la cortina: el punto más ancho del canto (ventana de cinco cortes), ensanchado y suavizado entre
  //    ángulos: sigue afuera de la carne y la cortina no copia cada grumo del canto
  const Rd = new Float32Array(J), Rf = new Float32Array(J);
  for (let j = 0; j < J; j++) { let m = 0; for (let d = -2; d <= 2; d++) m = Math.max(m, Rm[(j + d + J) % J]); Rd[j] = m; }
  for (let j = 0; j < J; j++) { let sm = 0, w = 0; for (let d = -2; d <= 2; d++) { const ww = 3 - Math.abs(d); sm += Rd[(j + d + J) % J] * ww; w += ww; } Rf[j] = sm / w + EPS_LADO; }
  // 4) primera pasada: el camino de cada ángulo (arriba siguiendo la envolvente, la esquina, la cortina por fuera del
  //    punto más ancho del canto) y hasta dónde quiere llegar
  const caminos = [];
  for (let j = 0; j < J; j++) {
    const a = (j / J) * Math.PI * 2, E = env[j], rf = Rf[j];
    let pts = [];
    for (let rr = 0; rr < rf - 1e-6; rr += .003) pts.push([rr, yEnv(E, rr)]);
    pts.push([rf, yEnv(E, rf)]);
    const iEsq = pts.length - 1;
    for (let yy = pts[iEsq][1] - .003; yy > Y_MIN - .004; yy -= .003) pts.push([rf, yy]);
    // la esquina se redondea sin entrar en la carne (si un punto queda adentro, sale por el lado más corto)
    const libre = (rr, yy) => rr >= rf - 1e-6 || yy >= yEnv(E, rr) - 1e-6;
    for (let it = 0; it < 3; it++) {
      const q = pts.map((p) => p.slice());
      for (let i = 1; i < pts.length - 1; i++) {
        let nr = (pts[i - 1][0] + 2 * pts[i][0] + pts[i + 1][0]) / 4, ny = (pts[i - 1][1] + 2 * pts[i][1] + pts[i + 1][1]) / 4;
        if (!libre(nr, ny)) { const sube = yEnv(E, nr) - ny, sale = rf - nr; if (sube <= sale) ny += sube; else nr = rf; }
        q[i] = [nr, ny];
      }
      pts = q;
    }
    // largo de arco y normales (suavizadas: el espesor sale parejo)
    const s = [0];
    for (let i = 1; i < pts.length; i++) s.push(s[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
    const nor = pts.map((p, i) => { const A = pts[Math.max(0, i - 3)], B = pts[Math.min(pts.length - 1, i + 3)], tr = B[0] - A[0], ty = B[1] - A[1], l = Math.hypot(tr, ty) || 1; return [-ty / l, tr / l]; });
    const Rq = rDerr(a), pasa = suave(rf, rf + .03, Rq);
    caminos.push({ a, pts, s, iEsq, sEsq: s[iEsq], yEsq: pts[iEsq][1], nor, rf, Rq, pasa, cae: pasa * Math.max(.003, .005 + .003 * ondaC(a) + (Rq - Rm[j]) * .1 + gotaA(a)) });
  }
  // la punta de las gotas (en alto), suavizada entre ángulos: el borde de abajo sale redondo, no dentado
  const yGota = caminos.map((c, j) => { let sm = 0, w = 0; for (let d = -3; d <= 3; d++) { const k = caminos[(j + d + J) % J], ww = 4 - Math.abs(d); sm += (k.yEsq - k.cae) * ww; w += ww; } return sm / w; });
  // 5) segunda pasada: los anillos
  const nV = (K + 1) * J;
  const Di = new Float32Array(nV * 3), Ds = new Float32Array(nV * 3), Fi = new Float32Array(nV * 3), Fs = new Float32Array(nV * 3);
  const thF = new Float32Array(nV), uvs = new Float32Array(nV * 2), hh = new Float32Array(nV).fill(.5);
  let yPlano = -Infinity;
  for (let j = 0; j < J; j++) {
    const { a, pts, s, iEsq, sEsq, yEsq, nor, rf, Rq, pasa } = caminos[j], ca = Math.cos(a), sa = Math.sin(a);
    // hasta dónde llega: arriba (en el radio de la feta) o, si la feta pasa el borde, por la cortina hasta su gota
    let sFin;
    if (Rq < rf) { let i = 1; while (i < iEsq && pts[i][0] < Rq) i++; const u = clamp((Rq - pts[i - 1][0]) / Math.max(1e-9, pts[i][0] - pts[i - 1][0]), 0, 1); sFin = mix(s[i - 1], s[i], u); }
    else {
      const yFin = Math.max(Y_MIN, Math.min(yEsq, yGota[j]));
      let i = iEsq + 1;
      while (i < pts.length - 1 && pts[i][1] > yFin) i++;
      const u = clamp((pts[i - 1][1] - yFin) / Math.max(1e-9, pts[i - 1][1] - pts[i][1]), 0, 1);
      sFin = mix(s[i - 1], s[i], u);
    }
    sFin = Math.min(sFin, s.at(-1));
    // los anillos: parejos arriba, más juntos cerca del borde y en la cortina
    const sTop = Math.min(sFin, sEsq), s1 = clamp(sTop - .07, 0, sFin);
    let i = 1;
    for (let k = 0; k <= K; k++) {
      const t = k / K, sk = t <= T1 ? (t / T1) * s1 : s1 + ((t - T1) / (1 - T1)) * (sFin - s1);
      while (i < s.length - 1 && s[i] < sk) i++;
      const u = clamp((sk - s[i - 1]) / Math.max(1e-9, s[i] - s[i - 1]), 0, 1);
      const pr = mix(pts[i - 1][0], pts[i][0], u), py = mix(pts[i - 1][1], pts[i][1], u);
      let nr = mix(nor[i - 1][0], nor[i][0], u), ny = mix(nor[i - 1][1], nor[i][1], u);
      const nl = Math.hypot(nr, ny) || 1; nr /= nl; ny /= nl;
      // el espesor (continuo entre ángulos): la gota se junta en un labio abajo; un final arriba se afina
      const fin = 1 - suave(sFin, sFin - .014, sk);
      const labio = sk > sEsq ? 1.1 * suave(sEsq + .5 * Math.max(.004, sFin - sEsq), sFin, sk) : 0;
      const th = TH * (1 + labio * (.45 + .55 * pasa) * pasa) * (1 - .45 * (1 - pasa) * fin);
      const o = (k * J + j) * 3, v = k * J + j;
      Di[o] = pr * ca; Di[o + 1] = py; Di[o + 2] = pr * sa;
      Ds[o] = (pr + nr * th) * ca; Ds[o + 1] = py + ny * th; Ds[o + 2] = (pr + nr * th) * sa;
      // la feta plana: justo encima de su punto derretido; la cortina se despliega hacia afuera
      const fr = sk <= sEsq ? pr : rf + (sk - sEsq);
      Fi[o] = fr * ca; Fi[o + 2] = fr * sa; Fs[o] = fr * ca; Fs[o + 2] = fr * sa;
      thF[v] = TH * (1 - .45 * (1 - pasa) * fin);
      if (sk <= sEsq + 1e-6 && py > yPlano) yPlano = py;
      uvs[v * 2] = .5 + fr * Math.cos(a - giro) / lado; uvs[v * 2 + 1] = .5 + fr * Math.sin(a - giro) / lado;
    }
  }
  yPlano += .0008;
  for (let v = 0; v < nV; v++) { Fi[v * 3 + 1] = yPlano; Fs[v * 3 + 1] = yPlano + thF[v]; }
  const gF = capa(Fs, Fi, uvs, hh, K, J), gD = capa(Ds, Di, uvs, hh, K, J);
  // el centro (todos los vértices del primer anillo en el mismo punto): normales derechas
  for (const g of [gF, gD]) {
    const n = g.attributes.normal, N = (K + 1) * J;
    for (let j = 0; j < J; j++) { n.setXYZ(j, 0, 1, 0); n.setXYZ(N + j, 0, -1, 0); }
    n.needsUpdate = true;
  }
  gF.morphAttributes.position = [gD.attributes.position];
  gF.morphAttributes.normal = [gD.attributes.normal];
  gF.computeBoundingSphere();
  gF.boundingSphere.radius += .1;
  return { geo: gF, plano: gF.attributes.position.array, derretido: gD.attributes.position.array, indice: gF.index.array, yPlano };
}

/* ——— la lechuga: tres hojas rizadas que se pisan, con el borde ondulado que asoma ———
   v5: el rizado solo sube (la hoja nunca baja de su base: apoya sobre el cheddar y el borde se riza hacia arriba) y
   cada hoja se apoya sobre las que ya están (un campo de alto de lo que hay abajo): no se cruzan entre ellas */
function geoLechuga() {
  const hojas = [[0, 3.9, 401, 0], [2.15, 3.7, 402, .0035], [4.2, 3.6, 403, .007]];
  const NL = 220, LL = .56, CL = 2 * LL / NL, abajo = new Float32Array(NL * NL).fill(-Infinity);
  const celda = (x, z) => { const gx = Math.floor((x + LL) / CL), gz = Math.floor((z + LL) / CL); return gx < 0 || gz < 0 || gx >= NL || gz >= NL ? -1 : gz * NL + gx; };
  const geos = [];
  for (const [a0, da, sem, dy] of hojas) {
    const K = 26, J = 120, onda = ondas(sem, 3, 14, .8), r = azar(sem);
    const fr = 3.4 + r() * 1.4, ff = r() * 6;
    const pos = [], uvs = [], hh = [], idx = [];
    for (let k = 0; k <= K; k++) for (let j = 0; j <= J; j++) {
      const t = j / J, a = a0 + t * da;
      // la hoja se afina en las puntas (forma de hoja) y el borde es irregular
      const forma = Math.pow(Math.sin(Math.PI * t), .35);
      const R = (.452 + .026 * onda(a)) * (.55 + .45 * forma);
      const q = k / K, rr = .03 + q * (R - .03);
      const x = rr * Math.cos(a), z = rr * Math.sin(a);
      const riz = suave(.28, .5, rr) * (.0045 * (1 + Math.sin(a * fr * 2.4 + ff + 2.4 * ruido3(x * 3, sem, z * 3))) + .002 * (1 + Math.sin(a * fr * 6.1 + ff * 2)));
      const amp = .0015 * (1 + ruido3(x * 26, 1, z * 26)) + .0013 * (1 + ruido3(x * 9, 2, z * 9)) + .0007 * (1 + ruido3(x * 60, 3, z * 60)) * suave(.25, .45, rr);
      const sube = .005 * Math.pow(suave(.36, .5, rr), 1.6);
      let y = .0015 + dy + riz + amp + sube;
      const c = celda(x, z);
      if (c >= 0 && abajo[c] > -Infinity) y = Math.max(y, abajo[c] + .0022);
      pos.push(x, y, z);
      uvs.push(a / (Math.PI * 2), 1 - q); hh.push(clamp(.3 + (riz + sube) * 10, 0, 1));
    }
    for (let k = 0; k < K; k++) for (let j = 0; j < J; j++) {
      const a = k * (J + 1) + j, b = (k + 1) * (J + 1) + j;
      idx.push(a, a + 1, b, a + 1, b + 1, b);
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    g.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
    g.setAttribute('aH', new THREE.Float32BufferAttribute(hh, 1));
    g.setIndex(idx);
    g.computeVertexNormals();
    geos.push(g);
    // esta hoja, al campo de lo que hay abajo (ensanchada dos celdas: la de arriba la libra entre vértices)
    for (let v = 0; v < pos.length; v += 3) {
      const gx = Math.floor((pos[v] + LL) / CL), gz = Math.floor((pos[v + 2] + LL) / CL);
      for (let dz = -2; dz <= 2; dz++) for (let dx = -2; dx <= 2; dx++) {
        const x = gx + dx, z = gz + dz;
        if (x < 0 || z < 0 || x >= NL || z >= NL) continue;
        const c = z * NL + x;
        if (pos[v + 1] > abajo[c]) abajo[c] = pos[v + 1];
      }
    }
  }
  return unir(geos);
}

/* ——— la cebolla crispy: cintas fritas en una pila que la tapa aplasta arriba ———
   v4: cintas más finas y chatas (no tubos: parecían fideos), más cortas, la mayoría arcos abiertos y pocos rulos.
   La pila queda arriba del cheddar: ninguna cuelga por el costado tapando las carnes (Tomás).
   v5: la tapa aplasta la pila de verdad: nada pasa del techo debajo de la tapa (la meseta) y abajo nada baja de la
   base salvo, apenas, en el borde (donde el queso ya cae). La tapa se apoya en la meseta, sin hundirse */
const ALTO_CEBOLLA = .18, R_CEBOLLA = .515, H_MESETA = .123, R_TAPA_CEB = .445;
const domoCebolla = (r) => ALTO_CEBOLLA * Math.max(0, 1 - Math.pow(Math.min(1, r / R_CEBOLLA), 2.6));
const topePila = (r) => Math.min(domoCebolla(r), H_MESETA);
function geoCebolla(semilla = 501) {
  const r = azar(semilla), N_LARGAS = 370, N_TROZOS = 160, S = 18, M = 6;
  const pos = [], nor = [], uvs = [], col = [], hh = [], idx = [];
  // multiplicadores sobre el dorado de la textura (más claras, más tostadas)
  const PALETA = [[1.06, .92, .64], [1.12, 1, .72], [.88, .7, .44], [1.15, 1.04, .78], [.98, .82, .54], [.74, .53, .3], [1.08, .91, .62]];
  const P = [], T = new THREE.Vector3(), Nn = new THREE.Vector3(), B = new THREE.Vector3(), up = new THREE.Vector3(0, 1, 0), q = new THREE.Vector3();
  let base = 0;
  for (let n = 0; n < N_LARGAS + N_TROZOS; n++) {
    const trozo = n >= N_LARGAS;
    const ra = .46 * Math.pow(r(), .62), fa = r() * Math.PI * 2;
    let x = ra * Math.cos(fa), z = ra * Math.sin(fa);
    let y = .006 + r() * Math.max(.006, topePila(ra) - .018);
    // cintas chatas (el aro de cebolla cortado en tiras y rebozado), no tubos: anchas y finas
    const L = trozo ? .025 + r() * .045 : .08 + r() * .14, ancho = .013 + r() * .013, grosor = .0026 + r() * .0014;
    let rumbo = r() * Math.PI * 2, pend = (r() - .3) * 1.2 + (ra > .38 ? .25 : 0);
    const tipo = r(), rulo = tipo < .14, recta = tipo > .8;
    const kap = (r() < .5 ? -1 : 1) * (rulo ? 11 + r() * 7 : recta ? 1 + r() * 3 : 4 + r() * 7), kap2 = (r() - .5) * 10, fase = r() * 6, giroSec = (r() - .5) * 5;
    const crin = 6 + r() * 10, crinF = r() * 6, roto = r() * 100;
    P.length = 0;
    const ds = L / (S - 1);
    for (let i = 0; i < S; i++) {
      P.push([x, y, z]);
      const t = i / (S - 1);
      rumbo += (kap + kap2 * Math.sin(t * 5 + fase)) * ds + (r() - .5) * .35;
      x += Math.cos(rumbo) * ds; z += Math.sin(rumbo) * ds;
      y += pend * ds + Math.sin(t * 7 + fase) * .005 + (r() - .5) * .004;
      const rad = Math.hypot(x, z), tope = topePila(rad) + .008;
      if (y > tope) { y = tope - r() * .004; pend = -Math.abs(pend) * .6; }
      if (rad > .5) y -= (rad - .5) * .45 * ds * 9;
      // en el borde apenas se vence (donde el queso ya cae), nunca cuelga sobre la carne
      const piso = rad > .5 ? .003 - .02 * suave(.5, .56, rad) : .003;
      if (y < piso) { y = piso; pend = Math.abs(pend) * .4; }
      if (rad > .53) { x *= .53 / rad; z *= .53 / rad; rumbo += Math.PI * .6; }
    }
    const c0 = PALETA[Math.floor(r() * PALETA.length)], bri = .96 + r() * .18;
    // marco que viaja por la curva (transporte paralelo) con la sección chata que gira despacio
    for (let i = 0; i < S; i++) {
      const a = P[Math.max(0, i - 1)], b = P[Math.min(S - 1, i + 1)];
      T.set(b[0] - a[0], b[1] - a[1], b[2] - a[2]).normalize();
      if (i === 0) { Nn.copy(up).sub(q.copy(T).multiplyScalar(up.dot(T))).normalize(); if (Nn.lengthSq() < .1) Nn.set(1, 0, 0); }
      else { Nn.sub(q.copy(T).multiplyScalar(Nn.dot(T))).normalize(); }
      B.crossVectors(T, Nn).normalize();
      const t = i / (S - 1), tw = giroSec * t, cw = Math.cos(tw), sw = Math.sin(tw);
      const afina = Math.pow(Math.sin(Math.PI * clamp(t * 1.04 - .02, 0, 1)), trozo ? .2 : .32);
      // crocante: el ancho cambia a lo largo (bultos del rebozado) y el borde está roto
      const bulto = 1 + .18 * Math.sin(t * L * 90 + crinF) * Math.sin(t * crin * 3.1) + .12 * Math.sin(t * L * 230 + crinF * 2) + .16 * ruido3(t * L * 70, roto, 1.7);
      const w = ancho * .5 * afina * bulto, h = grosor * .5 * afina * (1.6 - .6 * bulto);
      const tostado = .76 + .24 * Math.pow(Math.sin(Math.PI * t), .4);
      for (let m = 0; m < M; m++) {
        const f = (m / M) * Math.PI * 2, cx = Math.cos(f), sx = Math.sin(f);
        // sección: elipse chata (ancho en B, grosor en N), girada por tw
        const ex = cx * w, ey = sx * h;
        const ox = ex * cw - ey * sw, oy = ex * sw + ey * cw;
        let px = P[i][0] + B.x * ox + Nn.x * oy, py = P[i][1] + B.y * ox + Nn.y * oy, pz = P[i][2] + B.z * ox + Nn.z * oy;
        // v5: debajo de la tapa nada pasa de la meseta, y en la base nada baja del piso (la cinta se aplasta contra ellos)
        const rr = Math.hypot(px, pz);
        if (rr < R_TAPA_CEB && py > H_MESETA - .0006) py = H_MESETA - .0006;
        if (rr < .5 && py < .0005) py = .0005;
        pos.push(px, py, pz);
        const nx = cx / Math.max(w, 1e-4), ny = sx / Math.max(h, 1e-4);
        const rx = nx * cw - ny * sw, ry = nx * sw + ny * cw;
        q.set(B.x * rx + Nn.x * ry, B.y * rx + Nn.y * ry, B.z * rx + Nn.z * ry).normalize();
        nor.push(q.x, q.y, q.z);
        uvs.push(t * L * 9, m / M);
        // los cantos de la cinta, más tostados
        const k = bri * tostado * (1 - .2 * Math.pow(Math.abs(cx), 6));
        col.push(c0[0] * k, c0[1] * k, c0[2] * k);
        hh.push(clamp(P[i][1] / ALTO_CEBOLLA, 0, 1));
      }
    }
    for (let i = 0; i < S - 1; i++) for (let m = 0; m < M; m++) {
      const a = base + i * M + m, b = base + (i + 1) * M + m, c = base + i * M + (m + 1) % M, d = base + (i + 1) * M + (m + 1) % M;
      idx.push(a, b, c, c, b, d);
    }
    base += S * M;
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  g.setAttribute('aH', new THREE.Float32BufferAttribute(hh, 1));
  g.setIndex(idx);
  g.computeBoundingSphere();
  return g;
}
// gotas de salsa entre las hebras y un hilo que asoma (v5: las gotas quedan adentro de la pila, bajo la meseta)
function geoSalsaCebolla(semilla = 521) {
  const r = azar(semilla), geos = [];
  for (let i = 0; i < 7; i++) {
    const g = new THREE.IcosahedronGeometry(1, 3);
    const a = r() * Math.PI * 2, rr = .26 + r() * .17, sx = .028 + r() * .022, sz = sx * (.6 + r() * .5), sy = .012 + r() * .008;
    const p = g.attributes.position;
    for (let k = 0; k < p.count; k++) { const x = p.getX(k), y = p.getY(k), z = p.getZ(k), n = 1 + .22 * ruido3(x * 2 + i * 7, y * 2, z * 2); p.setXYZ(k, x * sx * n, Math.max(-.2, y) * sy * n, z * sz * n); }
    g.rotateY(r() * 3);
    g.translate(rr * Math.cos(a), topePila(rr) - sy * 1.3 - .002, rr * Math.sin(a));
    g.deleteAttribute('normal'); g.computeVertexNormals();
    g.setAttribute('aH', new THREE.Float32BufferAttribute(new Float32Array(p.count).fill(.8), 1));
    geos.push(g);
  }
  // el hilo: zigzag sobre la pila, del lado de cámara y por atrás
  for (const a0 of [-.4, 2.6]) {
    const pts = [];
    for (let i = 0; i <= 40; i++) { const t = i / 40, a = a0 + t * 1.5, rr = .4 + .035 * Math.sin(t * 22); pts.push(new THREE.Vector3(rr * Math.cos(a), topePila(rr) + .002 + .004 * Math.sin(t * 9), rr * Math.sin(a))); }
    const g = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 120, .0062, 8, false);
    g.setAttribute('aH', new THREE.Float32BufferAttribute(new Float32Array(g.attributes.position.count).fill(.8), 1));
    geos.push(g);
  }
  return unir(geos);
}

/* ——— el contacto entre capas: campos de alto ———
   Cada capa (girada como va en la pila) se rasteriza en los nodos de una grilla del plano: en cada nodo, el alto exacto
   de cada triángulo que lo cubre (y de cada vértice que cae en su celda); se guarda el más alto (arriba) y el más bajo
   (abajo). El contacto de B sobre A es la menor distancia entre sus bases para que, en todos los nodos que comparten,
   B quede arriba de A */
const NC = 480, LC = .68, HC = 2 * LC / (NC - 1);
function crearCampo() { return { arriba: new Float32Array(NC * NC).fill(-Infinity), abajo: new Float32Array(NC * NC).fill(Infinity) }; }
function sumarAlCampo(campo, pos, idx, ry = 0) {
  const n = pos.length / 3, c = Math.cos(ry), s = Math.sin(ry);
  const X = new Float32Array(n), Y = new Float32Array(n), Z = new Float32Array(n);
  const { arriba, abajo } = campo;
  for (let i = 0; i < n; i++) {
    const x = pos[i * 3], z = pos[i * 3 + 2];
    X[i] = x * c + z * s; Y[i] = pos[i * 3 + 1]; Z[i] = -x * s + z * c;
    const gi = Math.round((X[i] + LC) / HC), gk = Math.round((Z[i] + LC) / HC);
    if (gi < 0 || gk < 0 || gi >= NC || gk >= NC) continue;
    const q = gk * NC + gi;
    if (Y[i] > arriba[q]) arriba[q] = Y[i];
    if (Y[i] < abajo[q]) abajo[q] = Y[i];
  }
  const nT = idx ? idx.length / 3 : n / 3;
  for (let t = 0; t < nT; t++) {
    const a = idx ? idx[t * 3] : t * 3, b = idx ? idx[t * 3 + 1] : t * 3 + 1, d = idx ? idx[t * 3 + 2] : t * 3 + 2;
    const x0 = X[a], z0 = Z[a], x1 = X[b], z1 = Z[b], x2 = X[d], z2 = Z[d];
    const det = (z1 - z2) * (x0 - x2) + (x2 - x1) * (z0 - z2);
    if (Math.abs(det) < 1e-14) continue;   // de canto: lo cubren sus vecinos y sus vértices
    const i0 = Math.max(0, Math.ceil((Math.min(x0, x1, x2) + LC) / HC)), i1 = Math.min(NC - 1, Math.floor((Math.max(x0, x1, x2) + LC) / HC));
    const k0 = Math.max(0, Math.ceil((Math.min(z0, z1, z2) + LC) / HC)), k1 = Math.min(NC - 1, Math.floor((Math.max(z0, z1, z2) + LC) / HC));
    if (i0 > i1 || k0 > k1) continue;
    const inv = 1 / det, y0 = Y[a], y1 = Y[b], y2 = Y[d];
    for (let k = k0; k <= k1; k++) {
      const Zn = -LC + k * HC;
      for (let i = i0; i <= i1; i++) {
        const Xn = -LC + i * HC;
        const l0 = ((z1 - z2) * (Xn - x2) + (x2 - x1) * (Zn - z2)) * inv;
        if (l0 < -1e-9) continue;
        const l1 = ((z2 - z0) * (Xn - x2) + (x0 - x2) * (Zn - z2)) * inv;
        if (l1 < -1e-9 || l0 + l1 > 1 + 1e-9) continue;
        const y = l0 * y0 + l1 * y1 + (1 - l0 - l1) * y2, q = k * NC + i;
        if (y > arriba[q]) arriba[q] = y;
        if (y < abajo[q]) abajo[q] = y;
      }
    }
  }
}
function campoDe(geo, ry = 0, extra = null) {
  const C = crearCampo();
  sumarAlCampo(C, geo.attributes.position.array, geo.index ? geo.index.array : null, ry);
  if (extra) sumarAlCampo(C, extra.attributes.position.array, extra.index ? extra.index.array : null, ry);
  return C;
}
// cuánto tiene que subir la base de B respecto de la de A para que B quede entera arriba de A (−1: no se tocan)
function contacto(A, B) {
  let m = -Infinity;
  const ar = A.arriba, ab = B.abajo;
  for (let q = 0; q < ar.length; q++) { const t = ar[q]; if (t === -Infinity) continue; const b = ab[q]; if (b === Infinity) continue; if (t - b > m) m = t - b; }
  return m === -Infinity ? -1 : m + EPS_C;
}
// mínimo y promedio en una ventana cuadrada de ±r nodos (separables; el promedio, solo entre valores finitos)
function filtroMin(G, r) {
  const A = new Float32Array(G.length), B = new Float32Array(G.length);
  for (let k = 0; k < NC; k++) for (let i = 0; i < NC; i++) { let m = Infinity; for (let d = -r; d <= r; d++) { const ii = i + d; if (ii >= 0 && ii < NC) { const v = G[k * NC + ii]; if (v < m) m = v; } } A[k * NC + i] = m; }
  for (let k = 0; k < NC; k++) for (let i = 0; i < NC; i++) { let m = Infinity; for (let d = -r; d <= r; d++) { const kk = k + d; if (kk >= 0 && kk < NC) { const v = A[kk * NC + i]; if (v < m) m = v; } } B[k * NC + i] = m; }
  return B;
}
function promedio(G, r) {
  const S = new Float32Array(G.length), W = new Float32Array(G.length), out = new Float32Array(G.length);
  for (let k = 0; k < NC; k++) for (let i = 0; i < NC; i++) { let s = 0, w = 0; for (let d = -r; d <= r; d++) { const ii = i + d; if (ii >= 0 && ii < NC) { const v = G[k * NC + ii]; if (v < Infinity) { s += v; w++; } } } S[k * NC + i] = s; W[k * NC + i] = w; }
  for (let k = 0; k < NC; k++) for (let i = 0; i < NC; i++) { let s = 0, w = 0; for (let d = -r; d <= r; d++) { const kk = k + d; if (kk >= 0 && kk < NC) { s += S[kk * NC + i]; w += W[kk * NC + i]; } } out[k * NC + i] = w ? s / w : Infinity; }
  return out;
}
// asienta una capa sobre lo que tiene abajo: baja sus vértices (con un peso según su alto y hasta `max`) para cerrar la
// rendija con el soporte y dejar `eps`. soporte[q]: el alto de arriba del soporte en el nodo q, ya relativo a la base de
// la capa. Se baja como mucho la rendija mínima de la vecindad: nunca entra en el soporte
function asentar(geo, ry, propio, soporte, { eps = .002, max = .03, peso = () => 1, radio = 4 } = {}) {
  const pos = geo.attributes.position.array, N = NC * NC, G = new Float32Array(N).fill(Infinity);
  for (let q = 0; q < N; q++) { const b = propio.abajo[q], t = soporte[q]; if (b !== Infinity && t !== -Infinity) G[q] = b - t; }
  const Gs = promedio(filtroMin(G, radio), radio);
  const c = Math.cos(ry), s = Math.sin(ry);
  for (let i = 0; i < pos.length; i += 3) {
    const x = pos[i], z = pos[i + 2], X = x * c + z * s, Z = -x * s + z * c;
    const i0 = Math.floor((X + LC) / HC), k0 = Math.floor((Z + LC) / HC);
    let g = Infinity;
    for (let dk = 0; dk <= 1; dk++) for (let di = 0; di <= 1; di++) { const ii = i0 + di, kk = k0 + dk; if (ii >= 0 && kk >= 0 && ii < NC && kk < NC) g = Math.min(g, Gs[kk * NC + ii]); }
    if (!(g < Infinity)) continue;
    pos[i + 1] -= clamp(g - eps, 0, max) * peso(pos[i + 1], Math.hypot(x, z));
  }
  geo.attributes.position.needsUpdate = true;
}
// normales de nuevo, con los polos (los vértices en el eje) parejos
function normalesConPolos(geo) {
  geo.computeVertexNormals();
  const p = geo.attributes.position, n = geo.attributes.normal, grupos = new Map();
  for (let i = 0; i < p.count; i++) {
    if (Math.hypot(p.getX(i), p.getZ(i)) > 1e-6) continue;
    const k = Math.round(p.getY(i) * 1e5);
    if (!grupos.has(k)) grupos.set(k, []);
    grupos.get(k).push(i);
  }
  for (const ids of grupos.values()) {
    let x = 0, y = 0, z = 0;
    for (const i of ids) { x += n.getX(i); y += n.getY(i); z += n.getZ(i); }
    const l = Math.hypot(x, y, z) || 1;
    for (const i of ids) n.setXYZ(i, x / l, y / l, z / l);
  }
  n.needsUpdate = true;
}

/* ——— texturas ——— */
function cargarImagen(url) { return new Promise((ok, mal) => { const i = new Image(); i.decoding = 'async'; i.onload = () => ok(i); i.onerror = () => mal(new Error(url)); i.src = url; }); }
function leerGris(img) {
  const c = document.createElement('canvas'); c.width = img.naturalWidth; c.height = img.naturalHeight;
  const g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(img, 0, 0);
  const d = g.getImageData(0, 0, c.width, c.height).data, out = new Uint8Array(c.width * c.height);
  for (let i = 0; i < out.length; i++) out[i] = d[i * 4];
  return { d: out, w: c.width, h: c.height };
}

/* ——— materiales: la oclusión de contacto (más oscuro donde una capa toca la de abajo o la de arriba, solo apilada) ——— */
function conContacto(mat, uAO) {
  mat.onBeforeCompile = (sh) => {
    sh.uniforms.uAO = uAO;
    sh.vertexShader = sh.vertexShader
      .replace('#include <common>', '#include <common>\nattribute float aH;\nvarying float vH;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvH = aH;');
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <common>', '#include <common>\nuniform vec2 uAO;\nvarying float vH;')
      .replace('#include <aomap_fragment>', `#include <aomap_fragment>
      float aoC = clamp(1.0 - uAO.x * (1.0 - smoothstep(0.0, 0.32, vH)) - uAO.y * smoothstep(0.6, 1.0, vH), 0.0, 1.0);
      reflectedLight.indirectDiffuse *= aoC;
      reflectedLight.indirectSpecular *= aoC;
      reflectedLight.directDiffuse *= mix(1.0, aoC, 0.6);
      reflectedLight.directSpecular *= mix(1.0, aoC, 0.6);`);
  };
  mat.customProgramCacheKey = () => 'contacto';
  return mat;
}

function texVapor() {
  const c = document.createElement('canvas'); c.width = 128; c.height = 256;
  const g = c.getContext('2d');
  let s = 7;
  const r = () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
  g.filter = 'blur(7px)';
  for (let i = 0; i < 22; i++) {
    const y = 256 * (.15 + r() * .7), x = 128 * (.5 + Math.sin(y / 256 * 7 + r()) * .16), rad = 9 + r() * 22;
    const gr = g.createRadialGradient(x, y, 0, x, y, rad);
    gr.addColorStop(0, `rgba(255,255,255,${.16 + r() * .18})`); gr.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = gr; g.beginPath(); g.arc(x, y, rad, 0, Math.PI * 2); g.fill();
  }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  return t;
}
function texMiga() {
  const c = document.createElement('canvas'); c.width = c.height = 32;
  const g = c.getContext('2d');
  g.fillStyle = '#fff'; g.beginPath();
  for (let i = 0; i < 9; i++) { const a = i / 9 * Math.PI * 2, r = 10 + Math.sin(i * 2.7) * 4; g[i ? 'lineTo' : 'moveTo'](16 + Math.cos(a) * r, 16 + Math.sin(a) * r); }
  g.closePath(); g.fill();
  return new THREE.CanvasTexture(c);
}

export async function crearBurger({ aniso = 8, reducido = false, movil = false, alAterrizar = () => {} } = {}) {
  const cede = () => new Promise((ok) => setTimeout(ok, 0));   // entre cálculo y cálculo, el cargador sigue andando
  const tiempos = {}; let tMarca = performance.now();
  const marca = (n) => { const a = performance.now(); tiempos[n] = Math.round(a - tMarca); tMarca = a; };
  const base = new URL('./assets/3d/', import.meta.url).href;
  const nombres = ['pan-tapa', 'pan-tapa-orm', 'pan-base', 'pan-base-orm', 'miga-normal', 'corteza-normal', 'carne-color', 'carne-normal',
    'carne-orm', 'carne-alto', 'queso-normal', 'salsa-color', 'lechuga-color', 'lechuga-normal', 'cebolla-color', 'cebolla-normal'];
  const imgs = Object.fromEntries(await Promise.all(nombres.map(async (n) => [n, await cargarImagen(`${base}${n}.webp`)])));
  const T = (n, { srgb = false, rep = 0 } = {}) => {
    const t = new THREE.Texture(imgs[n]);
    t.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace;
    t.anisotropy = aniso;
    if (rep) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rep, rep); }
    t.needsUpdate = true;
    return t;
  };
  const alto = leerGris(imgs['carne-alto']);

  /* ——— materiales ——— */
  const mats = {
    // v4: el brillo del huevo con variación (la rugosidad del barniz también sale del mapa) y poros más presentes
    corteza: new THREE.MeshPhysicalMaterial({
      map: T('pan-tapa', { srgb: true }), roughnessMap: T('pan-tapa-orm'), roughness: .9, metalness: 0,
      normalMap: T('corteza-normal', { rep: 5 }), normalScale: new THREE.Vector2(.34, .34),
      clearcoat: .42, clearcoatRoughness: .8, clearcoatRoughnessMap: T('pan-tapa-orm'),
      clearcoatNormalMap: T('corteza-normal', { rep: 5 }), clearcoatNormalScale: new THREE.Vector2(.22, .22),
      sheen: .12, sheenRoughness: .6, sheenColor: new THREE.Color('#ffc77a'), envMapIntensity: 1,
    }),
    cortezaBase: new THREE.MeshPhysicalMaterial({
      map: T('pan-base', { srgb: true }), roughnessMap: T('pan-base-orm'), roughness: 1, metalness: 0,
      normalMap: T('corteza-normal', { rep: 4 }), normalScale: new THREE.Vector2(.25, .25),
      clearcoat: .15, clearcoatRoughness: .45, sheen: .18, sheenRoughness: .6, sheenColor: new THREE.Color('#ffcf88'), envMapIntensity: .85,
    }),
    miga: new THREE.MeshStandardMaterial({ map: T('pan-base', { srgb: true }), normalMap: T('miga-normal', { rep: 2 }), normalScale: new THREE.Vector2(.9, .9), roughness: .88, metalness: 0, envMapIntensity: .45 }),
    carne: new THREE.MeshPhysicalMaterial({
      map: T('carne-color', { srgb: true }), normalMap: T('carne-normal'), normalScale: new THREE.Vector2(1.25, 1.25),
      roughnessMap: T('carne-orm'), aoMap: T('carne-orm'), aoMapIntensity: .7, roughness: 1, metalness: 0,
      envMapIntensity: .5,
      specularIntensity: .36, specularColor: new THREE.Color('#e0aa84'),
    }),
    // v4: el cheddar de la foto, naranja fundido y brillante (el de la v3 se lavaba a amarillo pálido con la luz)
    queso: new THREE.MeshPhysicalMaterial({
      color: new THREE.Color('#ffa800'), roughness: .3, metalness: 0, normalMap: T('queso-normal', { rep: 2 }), normalScale: new THREE.Vector2(.35, .35),
      clearcoat: .38, clearcoatRoughness: .16, sheen: 0, specularIntensity: .55,
      emissive: new THREE.Color('#ff7000'), emissiveIntensity: .26, envMapIntensity: .32,
    }),
    salsa: new THREE.MeshPhysicalMaterial({
      map: T('salsa-color', { srgb: true, rep: 2 }), roughness: .12, metalness: 0, clearcoat: 1, clearcoatRoughness: .05,
      sheen: .2, sheenColor: new THREE.Color('#ffd0c0'), envMapIntensity: 1.15,
    }),
    lechuga: new THREE.MeshPhysicalMaterial({
      color: new THREE.Color(.8, .84, .74), map: T('lechuga-color', { srgb: true }), normalMap: T('lechuga-normal'), normalScale: new THREE.Vector2(.8, .8),
      roughness: .5, metalness: 0, clearcoat: .35, clearcoatRoughness: .3, sheen: .12, sheenRoughness: .5, sheenColor: new THREE.Color('#e8f5b0'),
      side: THREE.DoubleSide, envMapIntensity: .8,
    }),
    cebolla: new THREE.MeshStandardMaterial({
      map: T('cebolla-color', { srgb: true, rep: 1 }), vertexColors: true, normalMap: T('cebolla-normal', { rep: 1 }), normalScale: new THREE.Vector2(.8, .8),
      roughness: .46, metalness: 0, envMapIntensity: .65,
    }),
  };
  mats.carne.map.wrapS = mats.carne.map.wrapT = THREE.ClampToEdgeWrapping;
  for (const t of [mats.lechuga.map, mats.lechuga.normalMap]) t.wrapS = THREE.RepeatWrapping;
  mats.cebolla.map.wrapS = mats.cebolla.map.wrapT = THREE.RepeatWrapping;
  mats.cebolla.normalMap.wrapS = mats.cebolla.normalMap.wrapT = THREE.RepeatWrapping;
  // las texturas de la miga de la tapa y de la base salen del mismo disco (la zona del centro)

  /* ——— capas ——— */
  const raiz = new THREE.Group();            // en mundo: la base del pan en y = 0, el eje en x = z = 0
  const giro = new THREE.Group();            // gira con el puntero y el arrastre
  const pila = new THREE.Group();
  raiz.add(giro); giro.add(pila);

  marca('texturas');
  await cede();
  const DEF = {
    pan: { alto: ALTO_PAN, geo: geoPanBase(), mats: ['cortezaBase', 'miga'], ao: [.25, .45] },
    salsa: { alto: .0135, geo: geoSalsa(), mats: ['salsa'], ao: [0, 0], espiral: geoEspiralSalsa() },
    carne2: { alto: ALTO_CARNE, geo: geoCarne(201, alto), mats: ['carne'], ao: [.45, .3], ry: .3, asienta: 'carne' },
    cheddar2: { alto: .0146, mats: ['queso'], ao: [0, 0], ry: .3, quesoDe: ['carne2', 601, .05] },
    carne1: { alto: ALTO_CARNE, geo: geoCarne(211, alto), mats: ['carne'], ao: [.45, .3], ry: 2.2, asienta: 'carne' },
    cheddar1: { alto: .0146, mats: ['queso'], ao: [0, 0], ry: 2.2, quesoDe: ['carne1', 611, -.4] },
    lechuga: { alto: .016, geo: geoLechuga(), mats: ['lechuga'], ao: [.35, .5], asienta: 'lechuga' },
    cebolla: { alto: H_MESETA, geo: geoCebolla(), mats: ['cebolla'], ao: [.4, .75], extra: geoSalsaCebolla(), asienta: 'cebolla' },
    tapa: { alto: ALTO_TAPA, geo: geoTapa(), mats: ['corteza', 'miga'], ao: [.5, 0] },
  };
  marca('geometria');
  await cede();
  /* ——— la pila entera, de abajo hacia arriba: cada capa se apoya en todo lo que tiene abajo (contacto medido) y,
     si es blanda o tiene la cara de abajo despareja, se asienta (baja hasta casi tocar, sin entrar). Cada cheddar se
     drapea sobre su carne ya asentada ——— */
  const ASIENTA = {
    // la carne: solo la cara de abajo (el filo y la costra no se tocan)
    carne: { max: .02, peso: (y, r) => (1 - suave(.016, .036, y)) * (1 - suave(.42, .49, r)) },
    lechuga: { max: .02 },
    // la cebolla: las cintas de abajo se acomodan sobre la lechuga; la meseta de arriba (la tapa) queda
    cebolla: { max: .04, peso: (y) => 1 - suave(.012, .06, y) },
  };
  const camposD = {}, baseLlena = {};
  for (const id of IDS) {
    const d = DEF[id], ry = d.ry || 0;
    if (d.quesoDe) {
      const [deCarne, sem, giroQ] = d.quesoDe;
      d.queso = geoQueso(sem, giroQ, DEF[deCarne].geo);
      d.geo = d.queso.geo;
    }
    const geoD = d.queso ? (() => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(d.queso.derretido, 3)); g.setIndex(new THREE.BufferAttribute(d.queso.indice, 1)); return g; })() : d.geo;
    let C = campoDe(geoD, ry, d.extra);
    if (BASE_DE[id]) baseLlena[id] = baseLlena[BASE_DE[id]] + ALZA_PEGADA[id];
    else {
      let v = 0;
      for (const k of Object.keys(baseLlena)) v = Math.max(v, baseLlena[k] + contacto(camposD[k], C));
      baseLlena[id] = v;
      if (d.asienta) {
        const sop = new Float32Array(NC * NC).fill(-Infinity);
        for (const k of Object.keys(baseLlena)) {
          if (k === id) continue;
          const A = camposD[k].arriba, dy = baseLlena[k] - v;
          for (let q = 0; q < sop.length; q++) { const t = A[q] + dy; if (t > sop[q]) sop[q] = t; }
        }
        asentar(d.geo, ry, C, sop, ASIENTA[d.asienta]);
        if (d.asienta === 'carne') normalesConPolos(d.geo);
        else if (d.asienta === 'lechuga') d.geo.computeVertexNormals();
        d.geo.computeBoundingSphere();
        C = campoDe(d.geo, ry, d.extra);
      }
    }
    camposD[id] = C;
    marca('pila-' + id);
    await cede();
  }
  // los campos de la feta plana (el cheddar esperando, cayendo o sin su carne) y los contactos entre todas las capas
  const campos = {};
  for (const id of IDS) {
    const d = DEF[id];
    campos[id] = d.queso ? { F: campoDe(d.geo, d.ry || 0), D: camposD[id] } : { F: camposD[id], D: camposD[id] };
  }
  marca('campos-feta');
  // C[a][b] = { FF, FD, DF, DD }: la primera letra es el estado de a (abajo), la segunda el de b (arriba)
  const CONT = IDS.map(() => []);
  for (let ia = 0; ia < IDS.length; ia++) for (let ib = ia + 1; ib < IDS.length; ib++) {
    const A = campos[IDS[ia]], B = campos[IDS[ib]];
    const FF = contacto(A.F, B.F), FD = B.D === B.F ? FF : contacto(A.F, B.D);
    const DF = A.D === A.F ? FF : contacto(A.D, B.F), DD = A.D === A.F ? FD : B.D === B.F ? DF : contacto(A.D, B.D);
    CONT[ia][ib] = { FF, FD, DF, DD };
  }
  marca('contactos');
  await cede();

  // la salsa se arma (de espiral a capa) con un morph: la capa aplastada (solo lo de arriba de su base, a un 5 %) a la
  // capa entera. Las gotas del borde (abajo de la base) nunca se mueven: antes la capa crecía escalándose en alto y sus
  // gotas subían hacia la carne que apoyaba encima
  {
    const g = DEF.salsa.geo, entera = g.attributes.position.array.slice(), aplastada = g.attributes.position.array.slice();
    for (let i = 1; i < aplastada.length; i += 3) if (aplastada[i] > 0) aplastada[i] *= .05;
    const nEntera = g.attributes.normal.array.slice();
    g.setAttribute('position', new THREE.BufferAttribute(aplastada, 3));
    g.computeVertexNormals();
    g.morphAttributes.position = [new THREE.BufferAttribute(entera, 3)];
    g.morphAttributes.normal = [new THREE.BufferAttribute(nEntera, 3)];
    g.computeBoundingSphere();
  }
  const capas = IDS.map((id, i) => {
    const d = DEF[id];
    const uAO = { value: new THREE.Vector2(0, 0) };
    // cada capa con su copia de los materiales (comparten el programa; la oclusión de contacto es de cada una)
    const ms = d.mats.map((k) => conContacto(mats[k].clone(), uAO));
    const malla = new THREE.Mesh(d.geo, ms.length > 1 ? ms : ms[0]);
    malla.castShadow = true; malla.receiveShadow = true;
    if (d.ry) malla.rotation.y = d.ry;
    const o = new THREE.Group();
    o.add(malla);
    if (d.extra) {
      const m2 = new THREE.Mesh(d.extra, conContacto(mats.salsa.clone(), uAO));
      m2.castShadow = true; m2.receiveShadow = true;
      o.add(m2);
    }
    if (d.queso || id === 'salsa') malla.morphTargetInfluences = [1];
    if (id === 'cebolla') malla.receiveShadow = false;
    let espiral = null;
    if (d.espiral) {
      espiral = new THREE.Mesh(d.espiral, conContacto(mats.salsa.clone(), uAO));
      espiral.castShadow = true; espiral.receiveShadow = true; espiral.visible = false;
      o.add(espiral);
    }
    pila.add(o);
    return {
      id, i, o, malla, espiral, uAO, aoMax: d.ao, alto: d.alto, queso: !!d.queso, funde: 1, fase: i * 1.7, base: null,
      modo: 'caja', x: 0, y: 0, z: 0, rz: 0, rx: 0, vx: 0, vy: 0, vz: 0, vrz: 0, vrx: 0,
      tx: 0, ty: 0, tz: 0, trz: 0, trx: 0,
      cayendo: false, subiendo: false, demora: 0, visible: true, apoyo: 0, pegada: true, retenida: false, sost: 0, vsost: 0, desde: null,
    };
  });
  const porId = Object.fromEntries(capas.map((c) => [c.id, c]));
  for (const c of capas) c.base = BASE_DE[c.id] ? porId[BASE_DE[c.id]] : null;
  const contactoDe = (a, b) => {
    const t = CONT[a.i][b.i], fa = a.queso ? a.funde : 1, fb = b.queso ? b.funde : 1;
    return mix(mix(t.FF, t.FD, fb), mix(t.DF, t.DD, fb), fa);
  };
  // la altura de la base de cada capa en una pila (las capas en orden): se apoya en todas las de abajo. La salsa sobre
  // su pan y un cheddar sobre su carne van exactos en su lugar (se hicieron para eso)
  function ranuras(lista) {
    const y = new Map();
    for (let n = 0; n < lista.length; n++) {
      const c = lista[n];
      if (c.base && n > 0 && lista[n - 1] === c.base) { y.set(c, y.get(c.base) + ALZA_PEGADA[c.id]); continue; }
      let v = 0;
      for (let k = 0; k < n; k++) { const a = lista[k]; v = Math.max(v, y.get(a) + contactoDe(a, c)); }
      y.set(c, v);
    }
    return y;
  }
  // la pila entera (derretida): la portada en el aire, el arranque y las medidas
  const LLENA = ranuras(capas);
  // el alto real de cada capa (lo más alto de su campo): para apilar las que esperan
  const maxArriba = (C) => { let m = 0; for (let q = 0; q < C.arriba.length; q++) if (C.arriba[q] > m) m = C.arriba[q]; return m; };
  for (const c of capas) { c.altoD = maxArriba(campos[c.id].D); c.altoF = maxArriba(campos[c.id].F); }
  {
    for (const c of capas) { c.y = c.ty = c.ultRanura = LLENA.get(c); }
    const ct = campos.tapa.D.arriba;
    let maxT = 0; for (let q = 0; q < ct.length; q++) if (ct[q] > maxT) maxT = ct[q];
    MEDIDAS.alto = LLENA.get(porId.tapa) + maxT;
    let rmax = 0;
    for (const c of capas) {
      const pp = DEF[c.id].queso ? DEF[c.id].queso.derretido : DEF[c.id].geo.attributes.position.array;
      for (let i = 0; i < pp.length; i += 3) { const rr = Math.hypot(pp[i], pp[i + 2]); if (rr > rmax) rmax = rr; }
    }
    MEDIDAS.radio = rmax;
  }

  // ——— vapor y migas
  const N_VAPOR = movil ? 8 : 12;
  const vapor = new THREE.InstancedMesh(new THREE.PlaneGeometry(1, 2), new THREE.MeshBasicMaterial({ map: texVapor(), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false }), N_VAPOR);
  vapor.frustumCulled = false; vapor.renderOrder = 60;
  const vap = Array.from({ length: N_VAPOR }, () => ({ vida: 1, dura: 2.6, x: 0, y: 0, z: 0, gira: 0 }));
  for (let i = 0; i < N_VAPOR; i++) vapor.setColorAt(i, new THREE.Color(0, 0, 0));
  pila.add(vapor);
  let nivelVapor = 0, rafaga = 0;
  const N_MIGAS = movil ? 36 : 56;
  const migas = new THREE.InstancedMesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshStandardMaterial({ map: texMiga(), alphaTest: .5, roughness: .8 }), N_MIGAS);
  migas.frustumCulled = false; migas.castShadow = true;
  const COLORES_MIGA = ['#d9a35a', '#e4bb6e', '#c98a3c', '#4a2617', '#b8752f', '#f0cc85'].map((c) => new THREE.Color(c));
  const mig = Array.from({ length: N_MIGAS }, (_, i) => { migas.setColorAt(i, COLORES_MIGA[i % COLORES_MIGA.length]); return { vida: 0, x: 0, y: -9, z: 0, vx: 0, vy: 0, vz: 0, r: Math.random() * 6, vr: 0, t: .006 + (i % 5) * .0025 }; });
  pila.add(migas);
  let iMiga = 0, migasSucias = false;
  const _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _p = new THREE.Vector3(), _s = new THREE.Vector3(), _e = new THREE.Euler(), _col = new THREE.Color();
  const ocultar = (im, n) => { _m.makeScale(0, 0, 0); for (let i = 0; i < n; i++) im.setMatrixAt(i, _m); im.instanceMatrix.needsUpdate = true; };
  ocultar(vapor, N_VAPOR); ocultar(migas, N_MIGAS);
  function soltarMigas(y, ancho, fuerza = 1, n = 18) {
    if (reducido) return;
    for (let k = 0; k < n; k++) {
      const m = mig[iMiga = (iMiga + 1) % N_MIGAS], a = Math.random() * Math.PI * 2;
      m.vida = 1.6 + Math.random() * .6;
      m.x = Math.cos(a) * ancho * (.35 + Math.random() * .2); m.z = Math.sin(a) * ancho * (.35 + Math.random() * .2);
      m.y = y + Math.random() * .02;
      m.vx = Math.cos(a) * (.14 + Math.random() * .46) * fuerza; m.vz = Math.sin(a) * (.14 + Math.random() * .46) * fuerza;
      m.vy = (.27 + Math.random() * .7) * fuerza; m.vr = (Math.random() - .5) * 18;
    }
  }

  // ——— estado que manda la escena
  let est = { modos: {}, destacar: [], vapor: 0, techo: 2.4, piso: 0 };
  let aplastaPila = 0, vaPila = 0, bloque = null, puedeApartar = true;
  const enCol = (m) => m === 'pila' || m === 'caja';
  const enLaColumna = (c) => enCol(c.modo) && !c.retenida;
  // apoyada en su lugar de la pila (no cae, no espera, no está apartada)
  const asentada = (c) => enLaColumna(c) && !c.cayendo && c.demora <= 0 && c.sost < .02;

  /* ——— los modos que pide el deck, en un orden en que nada atraviesa nada ———
     Si una capa tiene que entrar (o salir) por debajo de capas que se quedan apoyadas, esas capas forman un bloque
     que se aparta: en la receta (hay capas esperando arriba) el bloque va adelante, fuera de la columna; en la
     comanda sale por arriba del cuadro. Las capas que entran esperan a que el bloque se aparte (o, si van arriba del
     bloque, a que vuelva); las que salen de abajo esperan a que se aparte. Cuando lo de abajo terminó, el bloque
     vuelve a su lugar (en la comanda, cae en orden con las capas nuevas) */
  function decidir(D) {
    const quiere = (c) => D[c.id] || 'fuera';
    const qPila = (c) => enCol(quiere(c));
    if (reducido) {
      bloque = null;
      for (const c of capas) { c.retenida = false; c.sost = 0; c.vsost = 0; }
      aplicar(Object.fromEntries(capas.map((c) => [c.id, quiere(c)])));
      return;
    }
    const entra = (c) => qPila(c) && !enLaColumna(c);
    const sale = (c) => !qPila(c) && enLaColumna(c);
    // 1) un bloque nuevo: lo más bajo que cambia, con capas apoyadas arriba que se quedan. Lo que cambia debajo del
    //    bloque son sus «sujetos»; lo que sale por arriba del bloque puede irse ya
    // (el bloque se arma recién cuando nada está cayendo sobre las capas que van a apartarse)
    const caeArriba = (c) => capas.some((d) => d.i > c.i && enLaColumna(d) && (d.cayendo || d.demora > 0));
    if (!bloque) {
      const c = capas.find((k) => entra(k) || sale(k));
      if (c && !caeArriba(c)) {
        const arriba = capas.filter((d) => d.i > c.i && asentada(d) && qPila(d));
        if (arriba.length) {
          const modo = capas.some((d) => quiere(d) === 'espera' || d.modo === 'espera') ? 'frente' : 'fuera';
          const iMin = Math.min(...arriba.map((d) => d.i));
          bloque = {
            modo, iMin, ids: new Set(arriba.map((d) => d.id)),
            sujetos: new Set(capas.filter((k) => k.i < iMin && (entra(k) || sale(k))).map((k) => k.id)),
            salenArriba: new Set(capas.filter((k) => k.i > iMin && sale(k)).map((k) => k.id)),
          };
          for (const d of arriba) d.retenida = modo;
        }
      }
    }
    // 2) ¿el bloque ya se apartó? ¿terminó lo de abajo?
    let despejado = false;
    puedeApartar = true;
    if (bloque) {
      const miembros = capas.filter((d) => bloque.ids.has(d.id));
      const topeBloque = Math.max(...miembros.map((d) => d.ultRanura + d.alto)) + .06;
      if (bloque.modo === 'frente') {
        // se aparta recién cuando las que salen por arriba del bloque ya se alejaron (si no, empujaría su cortina)
        puedeApartar = capas.every((c) => !bloque.salenArriba.has(c.id) || !c.visible || c.modo === 'fuera' || c.y > c.ultRanura + .09);
        despejado = miembros.every((d) => d.sost > .96);
        const listo = [...bloque.sujetos].every((id) => {
          const c = porId[id];
          if (qPila(c)) return asentada(c);
          if (enLaColumna(c)) return false;
          return c.modo === 'espera' ? Math.abs(c.y - c.ty) < .015 && c.y > topeBloque : !c.visible;
        });
        if (listo) { for (const d of miembros) d.retenida = false; bloque = null; }
      } else {
        despejado = miembros.every((d) => !d.visible);
        const listo = despejado && capas.every((c) => bloque.ids.has(c.id) || qPila(c) || !c.visible);
        if (listo) { for (const d of miembros) d.retenida = false; bloque = null; }
      }
    }
    // 3) los modos efectivos: mientras haya un bloque, todo lo demás espera su turno (por etapas, nada se encima)
    const ef = {};
    // las que vuelven a esperar desde afuera bajan todas juntas, apiladas en su orden: primero terminan de irse todas
    const vuelvenTodas = !capas.some((c) => quiere(c) === 'espera' && c.modo === 'fuera' && c.visible);
    // de la fila que espera se baja desde abajo: una capa no cae si alguna de las que esperan debajo de ella se queda
    // esperando (le pasaría por encima). Se decide en el orden de la fila
    let esperaDebajo = false;
    const orden = ORDEN_ESPERA.map((id) => porId[id]);
    for (const c of orden) {
      let m = quiere(c);
      if (bloque) {
        if (bloque.ids.has(c.id)) m = bloque.modo === 'fuera' ? 'fuera' : 'pila';
        else if (bloque.sujetos.has(c.id)) {
          if (entra(c) && (bloque.modo === 'fuera' || !despejado)) m = c.modo;
          else if (sale(c) && bloque.modo === 'frente' && !despejado) m = c.modo;
        } else if (!(bloque.salenArriba.has(c.id) && sale(c))) m = c.modo;
      } else if (entra(c)) {
        // espera mientras alguna de abajo esté volviendo a su lugar, o alguna de arriba todavía esté cayendo a la pila
        // (cuando apoye, se arma el bloque y se aparta), o la salsa de abajo todavía se esté armando (de espiral a capa)
        const salsa = porId.salsa;
        if (capas.some((d) => (d.i < c.i && qPila(d) && d.sost > .02) || (d.i > c.i && enLaColumna(d) && (d.cayendo || d.demora > 0)))) m = c.modo;
        if (c.i > salsa.i && enLaColumna(salsa) && salsa.funde < .985) m = c.modo;
      }
      // la que vuelve a esperar mientras todavía se está yendo por arriba: primero terminan de irse (y bajan en orden)
      if (m === 'espera' && c.modo === 'fuera' && !vuelvenTodas) m = 'fuera';
      if (c.modo === 'espera' && c.visible) {
        if (enCol(m) && esperaDebajo) m = 'espera';
        if (m === 'espera') esperaDebajo = true;
      }
      ef[c.id] = m;
    }
    aplicar(ef);
  }

  function aplicar(nuevos) {
    const cambios = [];
    for (const c of capas) { const m = nuevos[c.id] || 'fuera'; if (m !== c.modo) cambios.push([c, m]); }
    if (!cambios.length) return;
    const caen = cambios.filter(([, m]) => m === 'pila').map(([c]) => c);
    const suben = cambios.filter(([, m]) => m === 'fuera').map(([c]) => c).sort((a, b) => b.y - a.y);
    const aEspera = cambios.filter(([c, m]) => m === 'espera' && c.modo === 'fuera' && !c.visible).map(([c]) => c).sort((a, b) => ORDEN_ESPERA.indexOf(a.id) - ORDEN_ESPERA.indexOf(b.id));
    // v5: al subir al aire, primero las de arriba (así ninguna alcanza a la que tiene encima)
    const aire = cambios.filter(([, m]) => m === 'aire').map(([c]) => c).reverse();
    const desdeAire = caen.some((c) => c.modo === 'aire');
    for (const [c, m] of cambios) {
      const antes = c.modo;
      c.modo = m;
      c.desde = null;
      if (reducido) { c.cayendo = c.subiendo = false; c.demora = 0; continue; }
      if (m === 'pila') {
        if (antes === 'caja') { c.cayendo = false; c.demora = 0; continue; }
        c.demora = caen.indexOf(c) * (desdeAire ? .11 : .16);
        c.cayendo = true; c.subiendo = false;
        if (antes === 'fuera' && !c.visible) { c.y = est.techo + c.alto * .5; c.vy = -.45; c.x = 0; c.z = 0; c.rz = 0; c.rx = 0; }
        else if (antes === 'aire') c.vy = .2;
        else c.vy = Math.min(c.vy, 0);
      } else if (m === 'fuera') {
        c.demora = suben.indexOf(c) * .06; c.subiendo = true; c.cayendo = false; c.vy = Math.max(c.vy, .19);
      } else {
        c.cayendo = c.subiendo = false;
        c.demora = m === 'aire' ? aire.indexOf(c) * (antes === 'caja' ? .09 : .04) : 0;
        // desde afuera, las que van a esperar bajan apiladas en su orden (así ninguna pasa por otra)
        if (antes === 'fuera' && !c.visible) { c.y = est.techo + c.alto * .5 + Math.max(0, aEspera.indexOf(c)) * .3; c.x = 0; c.vy = 0; }
      }
    }
  }

  // ——— destinos de las que flotan: esperando (receta) y en el aire (portada)
  const altoDe = (c) => (c.queso ? mix(c.altoF, c.altoD, c.funde) : c.altoD);
  function objetivos(t) {
    // las que esperan (la receta): arriba de lo que ya está en la caja, en el orden en que entran
    let yEsp = 0;
    for (const c of capas) {
      if (!enCol(c.modo) || !c.visible || c.sost >= .5) continue;
      yEsp = Math.max(yEsp, (Ycol.get(c) ?? c.y) + altoDe(c));
      // (si todavía está cayendo, por encima de donde está ahora: las que esperan no la persiguen)
      if (c.cayendo || c.demora > 0) yEsp = Math.max(yEsp, c.y + altoDe(c));
    }
    yEsp += FLOTA;
    for (const id of ORDEN_ESPERA) {
      const c = porId[id];
      if (c.modo !== 'espera') continue;
      c.ty = yEsp + Math.sin(t * 1.5 + c.fase) * .006;
      c.tx = 0; c.tz = 0; c.trz = Math.sin(t * .8 + c.fase) * .02; c.trx = .1;
      yEsp += altoDe(c) + FLOTA_ENTRE;
    }
    for (const c of capas) {
      if (c.modo === 'espera') continue;
      if (c.modo === 'aire') {
        const [dx, k, inc] = AIRE[c.id];
        c.tx = dx * (movil ? .6 : 1);
        // la base (pan y salsa) queda apoyada en la caja; el resto se abre hacia arriba, en orden
        c.ty = LLENA.get(c) + k * SEP_AIRE + (k ? ALZA_AIRE : 0) + (k ? Math.sin(t * .9 + c.fase * .5 + k) * .006 : 0);
        c.tz = 0; c.trz = k ? Math.sin(t * .6 + k * 1.3) * .018 : 0; c.trx = inc;
      } else if (c.modo === 'fuera') {
        c.tx = 0; c.ty = est.techo + c.alto; c.tz = 0; c.trz = 0; c.trx = 0;
      }
    }
  }

  let alAterrizarFn = alAterrizar;
  function aterrizar(c, v) {
    const f = Math.min(1, v / 4);
    // v5: el golpe lo absorbe la pila entera (se aplasta toda junta, nada se mete en la de abajo)
    vaPila += f * 2.2 * (c.id.startsWith('carne') ? 1.4 : 1);
    if (c.id.startsWith('carne')) soltarMigas(c.y + .02, .5, .9 + f * .4, 12);
    if (c.id === 'cebolla') soltarMigas(c.y + .05, .45, .7, 10);
    if (c.id === 'tapa') soltarMigas(c.y + .02, .4, .6, 6);
    if (c.id.startsWith('carne') || c.id === 'cheddar1') rafaga = Math.max(rafaga, 1);
    alAterrizarFn(c.id, f);
  }
  const resorte = (x, v, meta, k, dt) => { const w = Math.sqrt(k), d = x - meta, e = Math.exp(-w * dt); return [meta + (d + (v + w * d) * dt) * e, (v - w * (v + w * d) * dt) * e]; };
  const _v = new THREE.Vector3();
  let Ycol = new Map();

  function actualizar(dt, t, e) {
    est = { ...est, ...e };
    const D = est.modos || {};
    decidir(D);
    // la pila entera se aplasta con los golpes (y con un toque): todas las capas juntas, nada se cruza
    [aplastaPila, vaPila] = [aplastaPila + vaPila * dt, vaPila + (-aplastaPila * 260 - vaPila * 15) * dt];
    aplastaPila = clamp(aplastaPila, -.08, .22);
    const kPila = 1 - aplastaPila, sxPila = 1 + aplastaPila * .25;

    // pegadas: la salsa a su pan y cada cheddar a su carne (en el aire juntas; en la pila, cuando la de arriba ya apoyó)
    for (const c of capas) {
      const b = c.base;
      if (!b) { c.pegada = false; continue; }
      if (c.modo === 'aire' && b.modo === 'aire') c.pegada = true;
      else if (enCol(c.modo) && enCol(b.modo)) c.pegada = c.pegada || (!c.cayendo && c.demora <= 0 && !b.cayendo && b.demora <= 0);
      else c.pegada = false;
      if (c.pegada) { c.cayendo = false; c.subiendo = false; c.demora = 0; c.retenida = b.retenida; c.sost = b.sost; }
    }
    // la salsa: espiral mientras espera en el aire, capa cuando va con el pan. El cheddar se derrite sobre su carne
    // (y se desarma quieto, todavía pegado, si se va)
    // se desarma (espiral, feta plana) recién cuando lo que tenía encima ya se alejó
    const libreArriba = (c, hueco) => { for (const k of capas) if (k !== c && k.visible && k.y > c.y - .001 && k.y - c.y < hueco && Math.abs(k.x - c.x) + Math.abs(k.z - c.z) < .9) return false; return true; };
    {
      // (mientras sale volando queda como está: si se desarmara todavía debajo de la carne, el espiral entraría en ella)
      const c = porId.salsa, meta = c.pegada ? 1 : c.modo === 'fuera' || !libreArriba(c, .05) ? c.funde : 0;
      // (rápido: el espiral se aplasta antes de que la carne apoye encima)
      c.funde += (meta - c.funde) * (reducido ? 1 : 1 - Math.exp(-dt * 18));
      if (Math.abs(meta - c.funde) < .002) c.funde = meta;
      const f = c.funde;
      c.malla.visible = f > .04;
      c.malla.morphTargetInfluences[0] = f;
      c.espiral.visible = f < .96;
      // (se aplasta sin abrirse: abierto, su vuelta de afuera salía de la capa, debajo del borde de la carne)
      c.espiral.scale.set(1, Math.max(.05, 1 - f), 1);
    }
    for (const c of capas) {
      if (!c.queso) continue;
      // derretido mientras va pegado a su carne (aunque esté por irse: se desarma recién cuando se separó, nunca debajo de
      // la carne de arriba); volando afuera queda como está; esperando, cayendo o sin su carne, la feta plana
      const meta = c.pegada ? 1 : c.modo === 'fuera' || !libreArriba(c, .045) ? c.funde : 0;
      c.funde += (meta - c.funde) * (reducido ? 1 : 1 - Math.exp(-dt * (meta > c.funde ? 3.2 : 6)));
      if (Math.abs(meta - c.funde) < .002) c.funde = meta;
      c.malla.morphTargetInfluences[0] = c.funde;
    }
    // el lugar de cada capa en la pila de ahora (las que están en la columna, cayendo o apoyadas)
    Ycol = ranuras(capas.filter((c) => enCol(c.modo)));
    for (const [c, y] of Ycol) c.ultRanura = y;
    objetivos(t);
    // el bloque que se aparta (receta): adelante de la caja, aunque la hamburguesa esté girada
    const g = giro.rotation.y, frX = -Math.sin(g), frZ = Math.cos(g);
    for (const c of capas) {
      if (c.pegada) continue;
      const meta = c.retenida === 'frente' && puedeApartar ? 1 : 0;
      if (reducido) { c.sost = meta; c.vsost = 0; } else { [c.sost, c.vsost] = resorte(c.sost, c.vsost, meta, 70, dt); if (meta === 0 && c.sost < .001) c.sost = 0; }
    }

    let quietas = true;
    for (const c of capas) {
      if (c.pegada) continue;
      if (c.demora > 0) { c.demora -= dt; quietas = false; continue; }
      const ranura = Ycol.get(c) ?? c.y;
      if (reducido || c.modo === 'caja') {
        if (enCol(c.modo)) { c.x = 0; c.y = ranura; c.z = 0; c.rz = 0; c.rx = 0; }
        else { c.x = c.tx; c.y = c.ty; c.z = c.tz; c.rz = c.trz; c.rx = c.trx; }
        c.vy = 0; c.cayendo = false;
        c.visible = c.modo !== 'fuera';
      } else if (c.cayendo) {
        // cae con gravedad y se endereza a medida que llega: toca la de abajo derecha y en su lugar
        quietas = false; c.visible = true;
        const llega = ranura * kPila;
        if (!c.desde) c.desde = { y: Math.max(c.y, llega + .001), x: c.x, z: c.z, rx: c.rx, rz: c.rz };
        c.vy -= G * dt; c.y += c.vy * dt;
        const f = clamp((c.y - llega) / Math.max(1e-4, c.desde.y - llega), 0, 1), fe = f * f * (3 - 2 * f);
        c.x = c.desde.x * fe; c.z = c.desde.z * fe; c.rx = c.desde.rx * fe; c.rz = c.desde.rz * fe;
        if (c.y <= llega) { const v = -c.vy; c.y = ranura; c.vy = 0; c.cayendo = false; c.desde = null; c.x = c.z = c.rx = c.rz = 0; aterrizar(c, v); }
      } else if (c.subiendo) {
        quietas = false;
        c.vy += G_SUBE * dt; c.y += c.vy * dt;
        if (c.y > est.techo + c.alto) { c.subiendo = false; c.visible = false; c.vy = 0; }
      } else if (c.modo === 'fuera') {
        c.visible = false; c.y = est.techo + c.alto;
      } else if (enCol(c.modo)) {
        // en su lugar de la pila (o apartada adelante, con el bloque)
        const s = c.sost;
        c.x = frX * Z_FRENTE * s; c.z = frZ * Z_FRENTE * s; c.y = ranura + ALZA_FRENTE * s; c.rx = 0; c.rz = 0;
        c.vx = c.vy = c.vz = 0;
        c.visible = true;
        if (s > .002) quietas = false;
      } else {
        const k = c.modo === 'aire' ? 30 : 46;
        [c.x, c.vx] = resorte(c.x, c.vx, c.tx, k, dt);
        [c.y, c.vy] = resorte(c.y, c.vy, c.ty, k, dt);
        [c.z, c.vz] = resorte(c.z, c.vz, c.tz, k, dt);
        [c.rz, c.vrz] = resorte(c.rz, c.vrz, c.trz, k, dt);
        [c.rx, c.vrx] = resorte(c.rx, c.vrx, c.trx, k, dt);
        c.visible = true;
        if (Math.abs(c.y - c.ty) > .001 || Math.abs(c.vy) > .004 || Math.abs(c.x - c.tx) > .001) quietas = false;
      }
      // apoyada: la oclusión de contacto
      const apoyada = enCol(c.modo) && !c.cayendo && c.demora <= 0 && c.sost < .5;
      c.apoyo += ((apoyada ? 1 : 0) - c.apoyo) * (reducido || c.modo === 'caja' ? 1 : 1 - Math.exp(-dt * (apoyada ? 5 : 9)));
    }

    // a la escena: la pila (apoyadas y apartadas) con el aplastado de toda la pila; las que caen o flotan, sueltas
    let tope = 0;
    for (const c of capas) {
      if (c.pegada) continue;
      const colum = enCol(c.modo) && !c.cayendo;
      let ky = colum ? kPila : 1, kx = colum ? sxPila : 1;
      // la que cae toma de a poco el aplastado de la pila en el último tramo: toca con la misma escala que tendrá
      if (c.cayendo && enCol(c.modo)) {
        const m = suave(0, .15, c.y - (Ycol.get(c) ?? c.y) * kPila);
        ky = mix(kPila, 1, m); kx = mix(sxPila, 1, m);
      }
      c.o.visible = c.visible;
      // (la que cae va en su altura real; solo su escala se acerca a la de la pila)
      c.o.position.set(c.x, colum ? c.y * ky : c.y, c.z);
      c.o.rotation.set(c.rx, 0, c.rz);
      c.o.scale.set(kx, ky, kx);
      if (c.visible && colum && c.sost < .5) tope = Math.max(tope, c.y * ky + c.alto * ky);
    }
    // las pegadas copian a su base: misma rotación y escala, corridas por su altura sobre ella
    for (const c of capas) {
      if (!c.pegada) continue;
      const b = c.base, alza = ALZA_PEGADA[c.id];
      _v.set(0, alza * b.o.scale.y, 0).applyEuler(b.o.rotation);
      c.o.position.copy(b.o.position).add(_v);
      c.o.rotation.copy(b.o.rotation);
      c.o.scale.copy(b.o.scale);
      c.visible = b.visible; c.o.visible = c.visible;
      // su propio estado sigue al de la base (para cuando se suelte)
      const ky = enCol(c.modo) && !b.cayendo ? b.o.scale.y : 1;
      c.x = c.o.position.x; c.y = c.o.position.y / ky; c.z = c.o.position.z; c.rx = b.rx; c.rz = b.rz;
      c.vx = b.vx; c.vy = b.vy; c.vz = b.vz; c.vrx = b.vrx; c.vrz = b.vrz;
      c.apoyo = b.apoyo;
      if (c.visible && enCol(c.modo) && c.sost < .5) tope = Math.max(tope, c.o.position.y + c.alto * c.o.scale.y);
    }
    // el contacto con la de abajo y con la de arriba (solo si la vecina también está apoyada)
    let previa = null;
    for (const c of capas) {
      if (!c.visible) continue;
      const pegadaAire = c.modo === 'aire' && previa && previa.modo === 'aire' && AIRE[previa.id][1] === AIRE[c.id][1];
      const abajo = previa ? Math.min(c.apoyo, previa.apoyo) : (c.apoyo > .5 ? c.apoyo * .6 : 0);
      c.uAO.value.x = c.aoMax[0] * Math.max(abajo, pegadaAire ? 1 : 0);
      if (previa) previa.uAO.value.y = previa.aoMax[1] * Math.max(Math.min(c.apoyo, previa.apoyo), pegadaAire ? 1 : 0);
      previa = c;
    }
    if (previa) previa.uAO.value.y = 0;
    const completa = capas.every((c) => enCol(c.modo) && !c.cayendo && c.demora <= 0 && !c.retenida && c.sost < .02) && quietas;
    // vapor
    nivelVapor += ((est.vapor || 0) - nivelVapor) * Math.min(1, dt * 2);
    rafaga = Math.max(0, rafaga - dt * .35);
    const intensidad = reducido ? 0 : Math.min(1, nivelVapor + rafaga) * (est.opacidad ?? 1);
    for (let i = 0; i < N_VAPOR; i++) {
      const v = vap[i];
      v.vida += dt / v.dura;
      if (v.vida >= 1) {
        if (intensidad < .04 || tope <= 0) { _m.makeScale(0, 0, 0); vapor.setMatrixAt(i, _m); continue; }
        v.vida = Math.random() * .08; v.dura = 2.2 + Math.random() * 1.6;
        v.x = (Math.random() - .5) * .5; v.y = tope - .03 - Math.random() * .04; v.z = (Math.random() - .3) * .22; v.gira = (Math.random() - .5) * .6;
      }
      const k = v.vida, tam = .11 + k * .2;
      _p.set(v.x + Math.sin(t * .9 + i) * .022 * k, v.y + k * .27, v.z);
      _q.setFromEuler(_e.set(0, 0, v.gira + k * .4)); _s.set(tam, tam, 1);
      _m.compose(_p, _q, _s); vapor.setMatrixAt(i, _m);
      const a = Math.pow(Math.sin(Math.PI * Math.min(1, k)), 1.4) * .14 * intensidad;
      vapor.setColorAt(i, _col.setRGB(a, a, a));
    }
    vapor.instanceMatrix.needsUpdate = true;
    if (vapor.instanceColor) vapor.instanceColor.needsUpdate = true;

    let vivas = false;
    for (let i = 0; i < N_MIGAS; i++) {
      const m = mig[i];
      if (m.vida <= 0) continue;
      vivas = true;
      m.vida -= dt; m.vy -= 4 * dt;
      m.x += m.vx * dt; m.y += m.vy * dt; m.z += m.vz * dt; m.r += m.vr * dt;
      if (m.y < (est.piso || 0) + .003) { m.y = (est.piso || 0) + .003; m.vy = -m.vy * .28; m.vx *= .5; m.vz *= .5; m.vr *= .5; }
      const s = m.vida < .4 ? m.vida / .4 : 1;
      _p.set(m.x, m.y, m.z); _q.setFromEuler(_e.set(-Math.PI / 2 + Math.sin(m.r) * .6, 0, m.r)); _s.set(m.t * s, m.t * .8 * s, 1);
      _m.compose(_p, _q, _s); migas.setMatrixAt(i, _m);
      if (m.vida <= 0) { _m.makeScale(0, 0, 0); migas.setMatrixAt(i, _m); }
    }
    if (vivas || migasSucias) { migas.instanceMatrix.needsUpdate = true; migasSucias = vivas; }
    return { quietas, completa, tope };
  }

  // el centro de una capa en el mundo (para los rótulos de la receta)
  const _w = new THREE.Vector3();
  function centroDe(id) {
    const c = porId[id];
    if (!c) return null;
    _w.set(0, c.alto * .5, 0);
    return c.o.localToWorld(_w).clone();
  }

  return {
    raiz, giro, pila, capas, porId, actualizar, centroDe, ranuras, contactoDe, tiempos, CONT,
    aplastar(f = 1) {
      vaPila += 3.2 * f;
      rafaga = Math.max(rafaga, .7);
      if (porId.pan.visible) soltarMigas(.09, .4, .8 * f, 14);
    },
    alAterrizar(fn) { alAterrizarFn = fn; },
    get completa() { return capas.every((c) => (c.modo === 'pila' || c.modo === 'caja') && !c.cayendo && c.demora <= 0 && !c.retenida && c.sost < .02); },
    get bloque() { return bloque ? { modo: bloque.modo, ids: [...bloque.ids] } : null; },
  };
}
