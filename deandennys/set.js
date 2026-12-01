// set.js — el set de estudio: pared y mesa de un mismo color en dos tonos (como un fondo de foto de producto),
// una luz de estudio en la pared detrás del producto, la sombra dura del producto sobre la mesa (sombra real del
// mapa de sombras, en un tono hondo del mismo color) y, si se pide, el azulejo negro de los locales en la pared.
// El grano de película va en una pasada aparte (`grano`): fino, cambia en cada cuadro y nunca se desliza.
//
//   const set = crearSet({ paleta });   escena.add(set.grupo);   set.pintar(paleta, t)
//   paleta = { pared, paredLuz, mesa, mesaFrente, sombra, sombraFuerza, azulejo: 0..1, luz: [x, y] (en mundo) }
import * as THREE from 'three';

export const PALETAS = {
  // verde manzana, el del flat lay de Dean & Dennys: la pared un tono más hondo que la mesa, la luz de estudio
  // detrás del producto y la sombra dura bien marcada (un verde oliva oscuro, no negro). Saturación contenida
  verde: { pared: '#628d2e', paredLuz: '#86b140', mesa: '#a3c853', mesaFrente: '#7c9f39', sombra: '#2a400d', sombraFuerza: .78, azulejo: 0 },
  // negro: el azulejo de los locales en la pared y la mesa negra
  negro: { pared: '#0c0d0d', paredLuz: '#1d2120', mesa: '#151716', mesaFrente: '#0b0c0c', sombra: '#000000', sombraFuerza: .7, azulejo: 1 },
};

const VERT = /* glsl */`
varying vec2 vPos;
varying vec2 vUv;
void main() {
  vec4 w = modelMatrix * vec4(position, 1.0);
  vPos = w.xy; vUv = uv;
  gl_Position = projectionMatrix * viewMatrix * w;
}`;
// la pared: color plano con la luz de estudio (un óvalo suave detrás del producto), el oscurecido de las esquinas,
// la sombra de contacto donde apoya la mesa y, si hay, el azulejo (ladrillito 2:1, biselado, esmalte por pieza)
const FRAG_PARED = /* glsl */`
uniform vec3 uColor, uLuzColor;
uniform vec2 uLuz;
uniform float uLuzR, uAzulejo, uPiso;
varying vec2 vPos;
float h21(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
void main() {
  vec2 d = (vPos - uLuz) / vec2(uLuzR * 1.35, uLuzR);
  float luz = exp(-dot(d, d) * 1.1);
  vec3 c = mix(uColor, uLuzColor, luz);
  // azulejo: 0,30 × 0,15, juntas finas, bisel con luz de arriba
  if (uAzulejo > 0.0) {
    vec2 q = vPos / vec2(.30, .15);
    float fila = floor(q.y);
    q.x += mod(fila, 2.0) * .5;
    vec2 id = floor(q), f = fract(q);
    float junta = smoothstep(.0, .035, f.x) * smoothstep(1., .965, f.x) * smoothstep(.0, .07, f.y) * smoothstep(1., .93, f.y);
    float bisel = smoothstep(.93, .80, f.y) * .5 + smoothstep(.0, .2, f.y) * .5;
    float brillo = pow(max(0., 1. - abs(f.y - .78) * 7.), 6.) * .9 + pow(max(0., 1. - abs(f.y - .2) * 9.), 4.) * .25;
    float var = h21(id) * .08;
    vec3 tile = c * (.82 + var + bisel * .18) + uLuzColor * brillo * .22 * (.4 + luz);
    c = mix(c * .35, tile, junta);
    c = mix(mix(uColor, uLuzColor, luz), c, uAzulejo);
  }
  // contacto con la mesa y la caída de la luz hacia arriba (la pared queda en sombra, como en un estudio)
  c *= mix(.72, 1., smoothstep(uPiso, uPiso + .55, vPos.y));
  c *= mix(1., .8, smoothstep(1.6, 5.2, vPos.y));
  gl_FragColor = vec4(c, 1.0);
  #include <colorspace_fragment>
}`;
// la mesa: color plano que se aclara un poco donde cae la luz y se oscurece hacia atrás
const FRAG_MESA = /* glsl */`
uniform vec3 uColor, uLuzColor;
uniform vec2 uLuz;
uniform float uLuzR;
varying vec2 vUv;
void main() {
  float atras = smoothstep(.0, 1., vUv.y);
  vec3 c = mix(uColor, uColor * .82, atras * .7);
  gl_FragColor = vec4(c, 1.0);
  #include <colorspace_fragment>
}`;

const GRANO_VERT = /* glsl */`
varying vec2 vUv;
void main() { vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }`;
const GRANO_FRAG = /* glsl */`
uniform float uSemilla, uFuerza, uVineta;
uniform vec2 uRes;
varying vec2 vUv;
float h(vec2 p) { vec3 p3 = fract(vec3(p.xyx) * .1031); p3 += dot(p3, p3.yzx + 33.33); return fract((p3.x + p3.y) * p3.z); }
void main() {
  // grano triangular por píxel, otro en cada cuadro; viñeta suave. Se mezcla como «multiplicar × 2»: 0,5 no cambia nada
  vec2 px = floor(vUv * uRes);
  float n = h(px + uSemilla * 17.13) + h(px * 1.37 - uSemilla * 9.71) - 1.0;
  vec2 c = vUv - .5;
  float v = smoothstep(.95, .35, length(c * vec2(1.0, 1.15)));
  float f = (1.0 + n * uFuerza) * (1.0 - (1.0 - v) * uVineta);
  gl_FragColor = vec4(vec3(.5 * f), 1.0);
}`;

export function crearSet({ movil = false } = {}) {
  const grupo = new THREE.Group();
  const col = (h) => new THREE.Color(h);
  const uPared = {
    uColor: { value: col('#173a25') }, uLuzColor: { value: col('#25553a') }, uLuz: { value: new THREE.Vector2(0, 1.2) },
    uLuzR: { value: 2.4 }, uAzulejo: { value: 0 }, uPiso: { value: 0 },
  };
  const pared = new THREE.Mesh(new THREE.PlaneGeometry(40, 16), new THREE.ShaderMaterial({ vertexShader: VERT, fragmentShader: FRAG_PARED, uniforms: uPared }));
  pared.position.set(0, 8 - .001, -3.2);
  const uMesa = { uColor: { value: col('#2a6340') }, uLuzColor: { value: col('#2f6d46') }, uLuz: { value: new THREE.Vector2(0, 0) }, uLuzR: { value: 2 } };
  const FONDO_MESA = 3.2 + 1.6;
  const mesa = new THREE.Mesh(new THREE.PlaneGeometry(40, FONDO_MESA), new THREE.ShaderMaterial({ vertexShader: VERT, fragmentShader: FRAG_MESA, uniforms: uMesa }));
  mesa.rotation.x = -Math.PI / 2;
  mesa.position.set(0, 0, -3.2 + FONDO_MESA / 2);
  const sombra = new THREE.Mesh(new THREE.PlaneGeometry(40, FONDO_MESA), new THREE.ShadowMaterial({ color: col('#071a0e'), opacity: .62, toneMapped: false }));
  sombra.rotation.x = -Math.PI / 2;
  sombra.position.set(0, .0008, -3.2 + FONDO_MESA / 2);
  sombra.receiveShadow = true;
  const frente = new THREE.Mesh(new THREE.PlaneGeometry(40, 6), new THREE.MeshBasicMaterial({ color: col('#1f4c31'), toneMapped: false }));
  frente.position.set(0, -3, 1.6);
  // el borde de la mesa: una línea de luz
  const borde = new THREE.Mesh(new THREE.PlaneGeometry(40, .012), new THREE.MeshBasicMaterial({ color: col('#3f7d55'), transparent: true, opacity: .7, toneMapped: false }));
  borde.position.set(0, -.006, 1.601);
  grupo.add(pared, mesa, sombra, frente, borde);

  // ——— grano y viñeta (pantalla completa, después de la escena)
  const uGrano = { uSemilla: { value: 0 }, uFuerza: { value: movil ? .05 : .06 }, uVineta: { value: .22 }, uRes: { value: new THREE.Vector2(1, 1) } };
  const grano = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({
    vertexShader: GRANO_VERT, fragmentShader: GRANO_FRAG, uniforms: uGrano, depthTest: false, depthWrite: false,
    blending: THREE.CustomBlending, blendEquation: THREE.AddEquation, blendSrc: THREE.DstColorFactor, blendDst: THREE.SrcColorFactor,
  }));
  grano.frustumCulled = false;
  const escenaGrano = new THREE.Scene();
  escenaGrano.add(grano);
  const camGrano = new THREE.Camera();

  // pintar(a, b, k): la paleta a, o la mezcla de a y b (k de 0 a 1) cuando se pasa de una parada a otra
  const _a = new THREE.Color(), _b = new THREE.Color();
  let clave = '';
  const mezcla = (dst, ca, cb, k) => dst.copy(_a.set(ca)).lerp(_b.set(cb), k);
  function pintar(a, b = a, k = 0) {
    const kk = Math.round(k * 200) / 200, c = `${a.pared}|${b.pared}|${kk}`;
    if (c === clave) return;
    clave = c;
    mezcla(uPared.uColor.value, a.pared, b.pared, kk); mezcla(uPared.uLuzColor.value, a.paredLuz, b.paredLuz, kk);
    uPared.uAzulejo.value = (a.azulejo || 0) + ((b.azulejo || 0) - (a.azulejo || 0)) * kk;
    mezcla(uMesa.uColor.value, a.mesa, b.mesa, kk);
    mezcla(frente.material.color, a.mesaFrente, b.mesaFrente, kk);
    mezcla(sombra.material.color, a.sombra, b.sombra, kk);
    sombra.material.opacity = a.sombraFuerza + (b.sombraFuerza - a.sombraFuerza) * kk;
    mezcla(borde.material.color, a.mesa, b.mesa, kk).multiplyScalar(1.12);
  }
  function medir(w, h, pr) { uGrano.uRes.value.set(w * pr, h * pr); }
  // la luz de la pared sigue al producto (en mundo)
  function luz(x, y, r) { uPared.uLuz.value.set(x, y); if (r) uPared.uLuzR.value = r; }
  function cuadro() { uGrano.uSemilla.value = Math.random() * 100; }
  function dibujarGrano(renderer) {
    const auto = renderer.autoClear;
    renderer.autoClear = false;
    renderer.render(escenaGrano, camGrano);
    renderer.autoClear = auto;
  }
  return { grupo, pared, mesa, sombra, frente, pintar, medir, luz, cuadro, dibujarGrano, uniforms: { uPared, uMesa, uGrano } };
}
