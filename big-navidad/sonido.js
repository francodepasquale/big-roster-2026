// El sonido del deck: todo sintetizado con Web Audio, sin archivos. La interfaz usa los sonidos de Bencho (bencho.js, MIT);
// lo propio del objeto (agarrarlo, soltarlo, destaparlo) está acá.
// El navegador no deja sonar nada hasta el primer toque o tecla: el ambiente arranca ahí.
// Para otra propuesta: sumar recetas en RECETAS con el mundo de la marca (si la marca tiene sonidos propios, imitarlos).
import { SOUNDS as BENCHO } from './bencho.js';

const MAX_VOCES = 18;
const PICO = .3;

let ctx = null, maestro = null, envio = null, bus = null, ruido = null;
let activo = true;
let habilitado = !!navigator.userActivation?.hasBeenActive;
const ultimo = {};
const vivos = [];

const semi = n => 2 ** (n / 12);

function bufferRuido() {
  if (!ruido) {
    ruido = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
    const d = ruido.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  }
  return ruido;
}

function envolvente(p, t, a, d, g) {
  p.setValueAtTime(.0001, t);
  p.linearRampToValueAtTime(Math.min(g, PICO), t + Math.max(a, .001));
  p.exponentialRampToValueAtTime(.0001, t + Math.max(d, a + .01));
}

function tono(t, { f, a = .004, d = .2, g = .08, tipo = 'sine', hasta, glide, filtro, q = .7, destino }) {
  const o = ctx.createOscillator();
  const v = ctx.createGain();
  o.type = tipo;
  o.frequency.setValueAtTime(f, t);
  if (hasta) o.frequency.exponentialRampToValueAtTime(hasta, t + (glide ?? d * .7));
  envolvente(v.gain, t, a, d, g);
  let n = o;
  if (filtro) {
    const fl = ctx.createBiquadFilter();
    fl.type = 'lowpass';
    fl.Q.value = q;
    if (Array.isArray(filtro)) {
      fl.frequency.setValueAtTime(filtro[0], t);
      fl.frequency.exponentialRampToValueAtTime(filtro[1], t + (filtro[2] ?? d));
    } else fl.frequency.value = filtro;
    n.connect(fl);
    n = fl;
  }
  n.connect(v).connect(destino || bus);
  o.onended = () => v.disconnect();
  o.start(t);
  o.stop(t + d + .05);
}

function soplo(t, { f = 2000, hasta, q = 1, tipo = 'bandpass', a = .003, d = .1, g = .05, destino }) {
  const s = ctx.createBufferSource();
  const fl = ctx.createBiquadFilter();
  const v = ctx.createGain();
  s.buffer = bufferRuido();
  s.loop = true;
  fl.type = tipo;
  fl.Q.value = q;
  fl.frequency.setValueAtTime(f, t);
  if (hasta) fl.frequency.exponentialRampToValueAtTime(hasta, t + d);
  envolvente(v.gain, t, a, d, g);
  s.connect(fl).connect(v).connect(destino || bus);
  s.onended = () => v.disconnect();
  s.start(t, Math.random() * 1.5);
  s.stop(t + d + .05);
}

function campana(t, f, { g = .05, d = 1.1 } = {}) {
  for (const [r, k, dd] of [[1, 1, 1], [2.76, .32, .5], [5.4, .14, .28], [8.93, .06, .16]]) {
    if (f * r > 15000) continue;
    tono(t, { f: f * r, a: .002, d: d * dd, g: g * k });
  }
}

function clic(t, { f = 3600, g = .09, j = 1 } = {}) {
  soplo(t, { f: f * j, q: 6, d: .012, g });
  soplo(t + .009, { f: f * 1.5 * j, q: 9, d: .02, g: g * .7 });
  tono(t + .004, { f: 2400 * j, a: .001, d: .07, g: g * .35 });
  tono(t + .004, { f: 5200 * j, a: .001, d: .05, g: g * .18 });
}

function bencho(nombre, t0, altura = 1) {
  for (const n of BENCHO[nombre]) {
    const a = t0 + (n.at ?? 0) / 1000;
    const b = a + n.ms / 1000;
    const v = ctx.createGain();
    let fuente, cola;
    if (n.noise) {
      fuente = ctx.createBufferSource();
      fuente.buffer = bufferRuido();
      fuente.loop = true;
      cola = ctx.createBiquadFilter();
      cola.type = n.noise;
      cola.frequency.setValueAtTime(n.hz * altura, a);
      if (n.q !== undefined) cola.Q.value = n.q;
      fuente.connect(cola);
    } else {
      fuente = cola = ctx.createOscillator();
      fuente.type = n.wave ?? 'sine';
      fuente.frequency.setValueAtTime(n.hz * altura, a);
      if (n.to) fuente.frequency.exponentialRampToValueAtTime(n.to * altura, n.glide ? a + n.glide / 1000 : b);
    }
    if (n.cut) {
      const f = ctx.createBiquadFilter();
      f.type = 'lowpass';
      f.frequency.value = n.cut;
      cola.connect(f);
      cola = f;
    }
    v.gain.setValueAtTime(.0001, a);
    v.gain.exponentialRampToValueAtTime(n.gain ?? .05, a + Math.min((n.atk ?? 4) / 1000, n.ms / 1000 * .6));
    v.gain.exponentialRampToValueAtTime(.0001, b);
    cola.connect(v).connect(bus);
    fuente.onended = () => v.disconnect();
    fuente.start(a);
    fuente.stop(b + .02);
  }
  return Math.max(...BENCHO[nombre].map(n => (n.at ?? 0) + n.ms)) / 1000;
}


// un golpe sordo: tono que cae y algo de ruido
function golpe(t, { f = 140, g = .12, ruidoF = 900, d = .14 } = {}) {
  tono(t, { f, hasta: f * .6, glide: d * .6, a: .002, d, g, filtro: 700 });
  soplo(t, { f: ruidoF, q: .8, d: d * .5, g: g * .5 });
}

// «Jingle Bells» (James Lord Pierpont, 1857, dominio público), en do: una nota por puerta, como una cajita de música,
// de la 1 a la 24 sin repetir. Puertas 1–22: la estrofa entera («Dash-ing through the snow, in a one-horse o-pen sleigh,
// o'er the fields we go, laugh-ing all the way»). Puertas 23 y 24: sol y do, el cierre (el «ta-dá») de la Nochebuena.
const NOTA = { G4: 392, A4: 440, B4: 493.88, C5: 523.25, D5: 587.33, E5: 659.25, F5: 698.46, G5: 783.99 };
export const MELODIA = 'G4 E5 D5 C5 G4 G4 G4 G4 E5 D5 C5 A4 A4 F5 E5 D5 B4 G5 G5 F5 D5 E5 G4 C5'.split(' ').map(x => NOTA[x]);

const RECETAS = {
  paso: (t, j, dir = 1) => bencho('whisk', t, (dir > 0 ? 1 : .84) * j),
  abrir: (t, j) => bencho('perk', t, j),
  cerrar: (t, j) => bencho('hush', t, j),
  tic: (t, j) => bencho('tick', t, j),
  prendido: t => bencho('boot', t),
  apagado: t => bencho('hush', t),
  copiado: t => { bencho('paid', t); return .6; },
  cara: (t, j, i = 0) => bencho('plop', t, semi([0, 4, 7, 12, 16][i % 5]) * j),
  // pasar el puntero por el objeto: un toque de madera chiquito
  sobre: (t, j) => { tono(t, { f: 620 * j, hasta: 520 * j, a: .001, d: .07, g: .035, tipo: 'triangle' }); return .1; },
  // agarrar y soltar el objeto (Bencho: latch y drift)
  agarrar: (t, j) => bencho('latch', t, j),
  soltar: (t, j) => bencho('drift', t, j),
  // destapar: el pop de la tapa, un soplido que sube y un acorde chico (con la portada, abre la presentación)
  destapar: (t, j) => {
    tono(t, { f: 420 * j, hasta: 980 * j, glide: .05, a: .001, d: .09, g: .09 });
    soplo(t, { f: 2600, q: 1.2, d: .05, g: .06 });
    soplo(t + .05, { f: 500, hasta: 4200, q: .7, a: .3, d: .9, g: .04 });
    [0, 4, 7, 12].forEach((s, k) => campana(t + .12 + k * .07, 659.25 * semi(s) * j, { g: .016, d: 1.3 }));
    return 1.5;
  },
  // los números: un tic-tic que se frena, como un odómetro
  contar: (t, j) => { let tt = t; for (let k = 0; k < 16; k++) { tono(tt, { f: 1900 * j, a: .001, d: .02, g: .02 }); tt += .03 + k * k * .0016; } return tt - t + .1; },
  // pasar de pieza: un deslizamiento corto
  deslizar: (t, j, dir = 1) => { soplo(t, { f: dir > 0 ? 900 : 2400, hasta: dir > 0 ? 2600 : 900, q: 1, a: .03, d: .22, g: .045 }); return .3; },

  /* ── lo propio del calendario ── */
  // abrir una puerta: el pestillo, la bisagra apenas y su nota de «Jingle Bells» en cajita de música.
  // Abiertas en orden, del 1 al 24, tocan la estrofa; la 24 cierra con el acorde de do
  puerta: (t, j, n = 1) => {
    clic(t, { f: 2600, g: .05, j });
    tono(t + .02, { f: 180 * j, hasta: 240 * j, glide: .18, a: .02, d: .2, g: .016, tipo: 'sawtooth', filtro: [900, 500, .2], q: 4 });
    const f = MELODIA[(n - 1) % MELODIA.length];
    campana(t + .05, f, { g: .05, d: 1.6 });
    tono(t + .05, { f: f / 2, a: .004, d: .9, g: .03 });
    tono(t + .05, { f: f * 2, a: .002, d: .35, g: .008, tipo: 'triangle' });
    if (n === 24) [659.25, 783.99, 1046.5].forEach((g, k) => campana(t + .3 + k * .12, g, { g: .03, d: 1.8 }));
    return n === 24 ? 2.4 : 1.7;
  },
  // la estrella se enciende y abre la portada: cascabeles de trineo y un acorde de cajita de música
  cascabeles: (t, j) => {
    for (let k = 0; k < 14; k++) {
      const tt = t + k * .055 + Math.random() * .02, f = 5200 + Math.random() * 2600;
      soplo(tt, { f, q: 14, a: .001, d: .09 + Math.random() * .05, g: .05 });
      tono(tt, { f: f * .5 * j, a: .001, d: .08, g: .012, tipo: 'triangle' });
    }
    [0, 4, 7, 12, 16].forEach((s, k) => campana(t + .3 + k * .11, 523.25 * semi(s) * j, { g: .026, d: 1.8 }));
    return 2.4;
  },
  // tocar la estrella: un destello que sube
  estrella: (t, j) => { [12, 16, 19, 24].forEach((s, k) => campana(t + k * .06, 523.25 * semi(s) * j, { g: .018, d: .9 })); return 1.1; },
  // cambiar de combo: el papel de las polaroids que se acomoda
  polaroid: (t, j) => { soplo(t, { f: 3200 * j, hasta: 1600, q: .8, a: .004, d: .09, g: .05, tipo: 'highpass' }); soplo(t + .07, { f: 2400 * j, q: 1.2, a: .003, d: .06, g: .03 }); clic(t + .1, { f: 3000, g: .03, j }); return .3; },
};

const VOLUMEN = { paso: 1.6, abrir: 1.4, cerrar: 1.6, tic: 1, prendido: 1.6, apagado: 3, copiado: 1.8, cara: 1.3, sobre: 1, agarrar: 1.3, soltar: 1.2, destapar: 1.3, contar: .9, deslizar: 1.1, puerta: 1.3, cascabeles: 1.2, estrella: 1.2, polaroid: 1.2 };
const CON_REVERB = new Set(['destapar', 'puerta', 'cascabeles', 'estrella']);

/* ── el ambiente: cascabeles de trineo, bajitos y en loop. Grabación CC0 de The Midnite Wolf en Wikimedia Commons
   («Sleigh bells.wav»), recortada y empalmada sin corte en assets/audio/cascabeles.wav ── */
let zumbido = null, nivelAmbiente = 1, cargandoAmbiente = false;
async function armarZumbido() {
  if (cargandoAmbiente) return;
  cargandoAmbiente = true;
  try {
    const datos = await (await fetch('assets/audio/cascabeles.wav')).arrayBuffer();
    const buffer = await ctx.decodeAudioData(datos);
    const s = ctx.createBufferSource(); s.buffer = buffer; s.loop = true;
    const suave = ctx.createBiquadFilter(); suave.type = 'lowpass'; suave.frequency.value = 7500;
    const total = ctx.createGain(); total.gain.value = 0;
    s.connect(suave).connect(total).connect(maestro);
    s.start();
    zumbido = total;
    ambiente(nivelAmbiente);
  } catch (e) { console.warn('Sin ambiente:', e.message); }
}
export function ambiente(nivel) {
  nivelAmbiente = nivel;
  if (!ctx || ctx.state !== 'running' || !activo) return;
  if (!zumbido) { armarZumbido(); return; }
  zumbido.gain.setTargetAtTime(nivel * .11, ctx.currentTime, 1.2);
}
function montar() {
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return false;
  ctx = new AC({ latencyHint: 'interactive' });
  ctx.onstatechange = () => alCambiar?.();
  maestro = ctx.createGain();
  maestro.gain.value = .95;
  const brillo = ctx.createBiquadFilter();
  brillo.type = 'lowpass';
  brillo.frequency.value = 14000;
  const limite = ctx.createWaveShaper();
  const curva = new Float32Array(2049);
  for (let i = 0; i < curva.length; i++) curva[i] = Math.tanh((i / 1024 - 1) * 1.15);
  limite.curve = curva;
  maestro.connect(brillo).connect(limite).connect(ctx.destination);
  envio = ctx.createGain();
  const vuelta = ctx.createGain();
  vuelta.gain.value = .34;
  for (const [dt, fb] of [[.097, .46], [.151, .42], [.223, .38], [.307, .3]]) {
    const d = ctx.createDelay(.6), l = ctx.createBiquadFilter(), g = ctx.createGain();
    d.delayTime.value = dt;
    l.type = 'lowpass';
    l.frequency.value = 5200;
    g.gain.value = fb;
    envio.connect(d);
    d.connect(l).connect(g).connect(d);
    l.connect(vuelta);
  }
  vuelta.connect(limite);
  return true;
}

function despertar(e) {
  if (e) habilitado = true;
  if (!activo) return;
  if (!ctx && !montar()) return;
  if (ctx.state !== 'running' && habilitado) ctx.resume().then(() => { alCambiar?.(); ambiente(nivelAmbiente); }).catch(() => {});
}

export function sonar(nombre, arg) {
  const receta = RECETAS[nombre];
  registro.unshift(nombre);
  registro.length = Math.min(registro.length, 12);
  if (!receta || !activo || document.hidden || !ctx || ctx.state !== 'running') return false;
  const ahora = performance.now();
  if (ahora - (ultimo[nombre] ?? -1e9) < 55) return false;
  const t = ctx.currentTime;
  for (let i = vivos.length; i--;) if (vivos[i] <= t) vivos.splice(i, 1);
  if (vivos.length >= MAX_VOCES) return false;
  ultimo[nombre] = ahora;
  const salida = ctx.createGain();
  salida.gain.value = VOLUMEN[nombre] ?? 1;
  salida.connect(maestro);
  if (CON_REVERB.has(nombre)) salida.connect(envio);
  bus = salida;
  const dura = receta(t + .005, 1 + (Math.random() - .5) * .02, arg);
  vivos.push(t + dura);
  setTimeout(() => salida.disconnect(), (dura + 2.5) * 1000);
  return true;
}

export const registro = [];
let alCambiar = null;
export function avisarCambios(fn) { alCambiar = fn; }
export const sonidoPrendido = () => activo;
export const sonidoBloqueado = () => activo && (!ctx || ctx.state !== 'running');
export const puedeSonar = () => activo && !!ctx && ctx.state === 'running';
export function alternarSonido() {
  if (activo) sonar('apagado');
  if (zumbido && ctx) zumbido.gain.setTargetAtTime(0, ctx.currentTime, .2);
  activo = !activo;
  if (activo) {
    despertar(true);
    setTimeout(() => { sonar('prendido'); ambiente(nivelAmbiente); }, 40);
  }
  alCambiar?.();
  return activo;
}

for (const ev of ['pointerdown', 'keydown', 'touchend', 'click']) addEventListener(ev, despertar, { capture: true, passive: true });
despertar();
