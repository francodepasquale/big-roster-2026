// pelicula.js — el tratamiento de película sobre la escena 3D (después de dibujarla): halación (los brillos se abren
// en un halo cálido, rojizo, como en el negativo) y grano fino que cambia en cada cuadro y nunca se desliza, con una
// viñeta suave. Color limpio y saturado: nada de sepia ni velo.
//
//   const p = crearPelicula(renderer, { movil });   p.medir(w, h, pr);   p.dibujar(renderer, { vineta })
import * as THREE from 'three';

const VERT = /* glsl */`
varying vec2 vUv;
void main() { vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }`;
// lo que brilla (luminancia alta), achicado a un cuarto con cuatro muestras
const BRILLO = /* glsl */`
uniform sampler2D tFuente; uniform vec2 uPaso; uniform float uUmbral;
varying vec2 vUv;
void main() {
  vec3 c = texture2D(tFuente, vUv + uPaso * vec2(-1.0, -1.0)).rgb + texture2D(tFuente, vUv + uPaso * vec2(1.0, -1.0)).rgb
         + texture2D(tFuente, vUv + uPaso * vec2(-1.0, 1.0)).rgb + texture2D(tFuente, vUv + uPaso * vec2(1.0, 1.0)).rgb;
  c *= .25;
  float l = dot(c, vec3(.2126, .7152, .0722));
  gl_FragColor = vec4(c * smoothstep(uUmbral, 1.0, l), 1.0);
}`;
const DESENFOQUE = /* glsl */`
uniform sampler2D tFuente; uniform vec2 uDir;
varying vec2 vUv;
void main() {
  vec3 c = texture2D(tFuente, vUv).rgb * .2270270270;
  c += (texture2D(tFuente, vUv + uDir * 1.3846153846).rgb + texture2D(tFuente, vUv - uDir * 1.3846153846).rgb) * .3162162162;
  c += (texture2D(tFuente, vUv + uDir * 3.2307692308).rgb + texture2D(tFuente, vUv - uDir * 3.2307692308).rgb) * .0702702703;
  gl_FragColor = vec4(c, 1.0);
}`;
const HALO = /* glsl */`
uniform sampler2D tHalo; uniform float uFuerza; uniform vec3 uTinte;
varying vec2 vUv;
void main() { gl_FragColor = vec4(texture2D(tHalo, vUv).rgb * uTinte * uFuerza, 1.0); }`;
// grano: triangular, por celda de ~1 px de CSS, otro en cada cuadro; más visible en los medios tonos que en las
// luces y las sombras; apenas de color (cada canal un poco distinto). Viñeta suave. Se mezcla como «multiplicar × 2»
const GRANO = /* glsl */`
uniform float uSemilla, uFuerza, uVineta, uCelda;
uniform vec2 uRes;
varying vec2 vUv;
float h(vec2 p) { vec3 p3 = fract(vec3(p.xyx) * .1031); p3 += dot(p3, p3.yzx + 33.33); return fract((p3.x + p3.y) * p3.z); }
void main() {
  vec2 px = floor(vUv * uRes / uCelda);
  float n = h(px + uSemilla * 17.13) + h(px * 1.37 - uSemilla * 9.71) - 1.0;
  float nr = h(px * .91 + uSemilla * 3.7) - .5, nb = h(px * 1.13 - uSemilla * 5.3) - .5;
  vec3 g = vec3(n + nr * .35, n, n + nb * .35);
  vec2 c = vUv - .5;
  float v = smoothstep(.95, .35, length(c * vec2(1.0, 1.15)));
  vec3 f = (1.0 + g * uFuerza) * (1.0 - (1.0 - v) * uVineta);
  gl_FragColor = vec4(.5 * f, 1.0);
}`;

export function crearPelicula(renderer, { movil = false } = {}) {
  const geo = new THREE.PlaneGeometry(2, 2);
  const pase = (frag, uniforms, extra = {}) => {
    const m = new THREE.Mesh(geo, new THREE.ShaderMaterial({ vertexShader: VERT, fragmentShader: frag, uniforms, depthTest: false, depthWrite: false, toneMapped: false, ...extra }));
    m.frustumCulled = false;
    const s = new THREE.Scene(); s.add(m);
    return { s, u: uniforms, m };
  };
  const cam = new THREE.Camera();
  const opRT = { type: THREE.HalfFloatType, depthBuffer: false, stencilBuffer: false, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter };
  let copia = null, rtA = null, rtB = null, W = 2, H = 2;
  const brillo = pase(BRILLO, { tFuente: { value: null }, uPaso: { value: new THREE.Vector2() }, uUmbral: { value: .8 } });
  const desenfoque = pase(DESENFOQUE, { tFuente: { value: null }, uDir: { value: new THREE.Vector2() } });
  const halo = pase(HALO, { tHalo: { value: null }, uFuerza: { value: movil ? .34 : .42 }, uTinte: { value: new THREE.Vector3(1, .46, .26) } }, { blending: THREE.AdditiveBlending, transparent: true });
  const grano = pase(GRANO, { uSemilla: { value: 0 }, uFuerza: { value: movil ? .085 : .1 }, uVineta: { value: .22 }, uCelda: { value: 1 }, uRes: { value: new THREE.Vector2(1, 1) } }, {
    blending: THREE.CustomBlending, blendEquation: THREE.AddEquation, blendSrc: THREE.DstColorFactor, blendDst: THREE.SrcColorFactor,
  });
  let halacion = true;

  function medir(w, h, pr) {
    W = Math.max(2, Math.round(w * pr)); H = Math.max(2, Math.round(h * pr));
    copia?.dispose(); rtA?.dispose(); rtB?.dispose();
    copia = new THREE.FramebufferTexture(W, H);
    copia.minFilter = copia.magFilter = THREE.LinearFilter;
    const w4 = Math.max(2, Math.round(W / 4)), h4 = Math.max(2, Math.round(H / 4));
    rtA = new THREE.WebGLRenderTarget(w4, h4, opRT);
    rtB = new THREE.WebGLRenderTarget(w4, h4, opRT);
    brillo.u.tFuente.value = copia;
    brillo.u.uPaso.value.set(1.5 / W, 1.5 / H);
    halo.u.tHalo.value = rtA.texture;
    grano.u.uRes.value.set(W, H);
    grano.u.uCelda.value = Math.max(1, pr * .85);
  }

  function dibujar(r, { vineta = .22 } = {}) {
    const auto = r.autoClear;
    r.autoClear = false;
    if (halacion && copia) {
      r.copyFramebufferToTexture(copia);
      r.setRenderTarget(rtA); r.render(brillo.s, cam);
      for (let i = 0; i < 2; i++) {
        desenfoque.u.tFuente.value = rtA.texture; desenfoque.u.uDir.value.set((1 + i) / rtA.width, 0);
        r.setRenderTarget(rtB); r.render(desenfoque.s, cam);
        desenfoque.u.tFuente.value = rtB.texture; desenfoque.u.uDir.value.set(0, (1 + i) / rtA.height);
        r.setRenderTarget(rtA); r.render(desenfoque.s, cam);
      }
      r.setRenderTarget(null);
      r.render(halo.s, cam);
    }
    grano.u.uSemilla.value = Math.random() * 100;
    grano.u.uVineta.value = vineta;
    r.render(grano.s, cam);
    r.autoClear = auto;
  }
  return {
    medir, dibujar, uniforms: { grano: grano.u, halo: halo.u, brillo: brillo.u },
    get halacion() { return halacion; }, set halacion(v) { halacion = !!v; },
  };
}
