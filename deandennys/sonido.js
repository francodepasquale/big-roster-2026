// sonido.js — todo sintetizado con Web Audio, sin archivos. La interfaz usa Bencho (bencho.js, MIT); lo de la
// cocina es propio: la plancha (chisporroteo en bucle del cargador), el golpe blando de cada ingrediente al caer,
// el smash de la carne, el crujido de la cebolla crispy, la campanita de cocina («marche»), la impresora térmica
// del ticket y el zumbido del neón al prenderse.
import { SOUNDS as BENCHO } from './bencho.js';

const MAX_VOCES = 22;
const PICO = .32;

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

// cuánto pesa cada ingrediente al caer (más grave y más fuerte lo más pesado)
const PESO = { pan: [92, .12], salsa: [180, .05], carne2: [70, .16], carne1: [74, .16], cheddar2: [150, .06], cheddar1: [156, .06], lechuga: [210, .05], cebolla: [120, .07], tapa: [84, .12] };

const RECETAS = {
  paso: (t, j, dir = 1) => bencho('whisk', t, (dir > 0 ? 1 : .84) * j),
  abrir: (t, j) => bencho('perk', t, j),
  cerrar: (t, j) => bencho('hush', t, j),
  prendido: t => bencho('boot', t),
  apagado: t => bencho('hush', t),
  enviar: t => { bencho('paid', t); return .6; },
  tarjeta: (t, j, i = 0) => bencho('plop', t, semi([0, 4, 7, 12][i % 4]) * j),
  pagina: (t, j, dir = 1) => bencho('drift', t, (dir > 0 ? 1.12 : .94) * j),
  toque: (t, j) => bencho('tick', t, j),
  // sumar a la comanda: un «plop» arriba y un tic de papel; sacar: lo mismo, más grave
  sumar: (t, j, si = 1) => { bencho('plop', t, (si ? 1.26 : .84) * j); clic(t + .05, { f: si ? 4200 : 2800, j, g: .035 }); return .3; },
  // la carga: chispazos de grasa en la plancha (cada vez más seguidos)
  carga: (t, j, i = 0) => {
    for (let k = 0; k < 3 + i; k++) soplo(t + k * (.03 + Math.random() * .05), { f: 2600 + Math.random() * 3800, q: 2.5, d: .012 + Math.random() * .02, g: .03 + Math.random() * .03, tipo: 'bandpass' });
    return .5;
  },
  // plancha lista: el pase de la espátula sobre el acero
  lista: (t, j) => {
    soplo(t, { f: 1800, hasta: 5200, q: .8, a: .03, d: .32, g: .05 });
    clic(t + .3, { f: 3000, j, g: .05 });
    return .6;
  },
  // golpe blando de un ingrediente al caer (con peso propio)
  golpe: (t, j, id = 'pan', fuerza = 1) => {
    const [f, g] = PESO[id] || PESO.pan;
    const k = .45 + .55 * fuerza;
    tono(t, { f: f * 1.7 * j, hasta: f * .55, glide: .09, a: .002, d: .2, g: g * k, filtro: 900 });
    soplo(t, { f: 700 + f * 2, hasta: 260, q: .7, a: .002, d: .09, g: .05 * k, tipo: 'lowpass' });
    if (id === 'salsa') soplo(t + .01, { f: 1400, hasta: 500, q: 1.8, d: .12, g: .035 * k });
    if (id.startsWith('cheddar')) soplo(t + .01, { f: 2200, hasta: 900, q: 1.4, d: .1, g: .03 * k });
    return .35;
  },
  // el smash: la carne contra la plancha (golpe seco + chirrido de grasa que se apaga)
  smash: (t, j, fuerza = 1) => {
    tono(t, { f: 120 * j, hasta: 42, glide: .12, a: .002, d: .3, g: .2 * fuerza, filtro: 600 });
    clic(t, { f: 1700, j, g: .06 });
    soplo(t + .02, { f: 3600, tipo: 'highpass', a: .01, d: .9, g: .055 * fuerza });
    for (let k = 0; k < 9; k++) soplo(t + .05 + k * .07 + Math.random() * .05, { f: 3000 + Math.random() * 4000, q: 3, d: .012, g: .03 * fuerza });
    return 1;
  },
  // la caja de cartón: al abrir, el roce de la solapa y un golpe blando; al cerrar, un golpe más seco
  caja: (t, j, abre = 1) => {
    soplo(t, { f: abre ? 900 : 1300, hasta: abre ? 2400 : 600, q: .9, a: .02, d: abre ? .26 : .12, g: .04 });
    tono(t + (abre ? .2 : .05), { f: (abre ? 150 : 190) * j, hasta: 70, glide: .08, a: .002, d: .16, g: abre ? .08 : .12, filtro: 700 });
    soplo(t + (abre ? .2 : .05), { f: 600, hasta: 200, q: .7, a: .002, d: .08, g: .05, tipo: 'lowpass' });
    return .5;
  },
  // la cebolla crispy: crujido corto y seco
  crujir: (t, j) => {
    for (let k = 0; k < 14; k++) soplo(t + k * .011 + Math.random() * .012, { f: 1800 + Math.random() * 5200, q: 4, d: .008 + Math.random() * .012, g: .05 + Math.random() * .04 });
    tono(t, { f: 110 * j, hasta: 70, glide: .06, a: .002, d: .1, g: .05, filtro: 500 });
    return .3;
  },
  // la campanita de cocina («¡marche!»): el timbre de mostrador, dos golpes
  campanita: (t, j, veces = 1) => {
    for (let k = 0; k < veces; k++) {
      const tt = t + k * .28;
      clic(tt, { f: 5200, j, g: .04 });
      campana(tt + .003, 2093 * j, { g: .06, d: 1.6 });
      campana(tt + .005, 2093 * 1.0045 * j, { g: .035, d: 1.4 });
    }
    return 1.8;
  },
  // la impresora térmica: una línea (cabezal que zumba y el motor que avanza el papel)
  impresora: (t, j) => {
    for (let k = 0; k < 7; k++) soplo(t + k * .0105, { f: 2400 + (k % 2) * 700, q: 7, d: .007, g: .022 });
    tono(t, { f: 1180 * j, a: .004, d: .08, g: .009, tipo: 'square', filtro: 2600 });
    tono(t + .02, { f: 190, a: .01, d: .07, g: .014, tipo: 'sawtooth', filtro: 700 });
    return .12;
  },
  // el papel de la comanda que se levanta de la caja (v5): un roce que sube y se aleja
  papel: (t, j, sube = 1) => {
    soplo(t, { f: sube ? 2200 : 3800, hasta: sube ? 5200 : 1600, q: .8, a: .02, d: .28, g: .035 });
    soplo(t + .06, { f: 6000, hasta: 3000, q: 1.6, a: .006, d: .14, g: .018 });
    return .4;
  },
  // el corte del ticket
  corte: (t, j) => {
    soplo(t, { f: 2600, hasta: 900, q: 1.2, a: .004, d: .16, g: .05 });
    clic(t + .14, { f: 2200, j, g: .05 });
    return .3;
  },
  // el neón que se prende: zumbido y dos parpadeos
  neon: (t, j) => {
    for (const [dt, d] of [[0, .05], [.12, .04], [.26, .9]]) {
      tono(t + dt, { f: 120 * j, a: .004, d, g: .018, tipo: 'sawtooth', filtro: 900 });
      clic(t + dt, { f: 6000, j, g: .015 });
    }
    return 1.2;
  },
};

const VOLUMEN = { paso: 1.6, abrir: 1.4, cerrar: 1.6, prendido: 1.6, apagado: 3, enviar: 1.8, tarjeta: 1.3, pagina: 1.4, toque: 1.4, sumar: 1.3, carga: 1, lista: 1, golpe: 1.3, smash: 1.1, crujir: 1, campanita: 1, impresora: 1, corte: 1, neon: 1 };
const CON_REVERB = new Set(['campanita', 'golpe', 'smash', 'lista', 'neon']);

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
  vuelta.gain.value = .28;
  for (const [dt, fb] of [[.083, .42], [.131, .38], [.197, .32], [.271, .26]]) {
    const d = ctx.createDelay(.6), l = ctx.createBiquadFilter(), g = ctx.createGain();
    d.delayTime.value = dt;
    l.type = 'lowpass';
    l.frequency.value = 4800;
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
  if (ctx.state !== 'running' && habilitado) ctx.resume().then(() => { alCambiar?.(); if (planchaPedida) plancha(true); }).catch(() => {});
}

const MUDO = new URLSearchParams(location.search).has('pdf');
export function sonar(nombre, ...args) {
  if (MUDO) return false;
  const receta = RECETAS[nombre];
  registro.unshift(nombre);
  registro.length = Math.min(registro.length, 16);
  if (!receta || !activo || document.hidden || !ctx || ctx.state !== 'running') return false;
  const ahora = performance.now();
  const minimo = nombre === 'golpe' || nombre === 'impresora' ? 28 : 55;
  if (ahora - (ultimo[nombre] ?? -1e9) < minimo) return false;
  const t = ctx.currentTime;
  for (let i = vivos.length; i--;) if (vivos[i] <= t) vivos.splice(i, 1);
  if (vivos.length >= MAX_VOCES) return false;
  ultimo[nombre] = ahora;
  const salida = ctx.createGain();
  salida.gain.value = VOLUMEN[nombre] ?? 1;
  salida.connect(maestro);
  if (CON_REVERB.has(nombre)) salida.connect(envio);
  bus = salida;
  const dura = receta(t + .005, 1 + (Math.random() - .5) * .02, ...args) || .5;
  vivos.push(t + dura);
  setTimeout(() => salida.disconnect(), (dura + 2.5) * 1000);
  return true;
}

// ——— la plancha: chisporroteo continuo mientras carga (ruido con chispazos, filtrado agudo)
let planchaNodo = null, planchaPedida = false;
export function plancha(prender) {
  planchaPedida = prender;
  if (!ctx || ctx.state !== 'running' || !activo) return;
  const t = ctx.currentTime;
  if (prender && !planchaNodo) {
    const b = ctx.createBuffer(1, ctx.sampleRate * 3, ctx.sampleRate), d = b.getChannelData(0);
    let e = 0;
    for (let i = 0; i < d.length; i++) { if (Math.random() < .0014) e = .4 + Math.random() * .6; e *= .993; d[i] = (Math.random() * 2 - 1) * (.035 + e * .55); }
    const s = ctx.createBufferSource();
    s.buffer = b;
    s.loop = true;
    const f = ctx.createBiquadFilter();
    f.type = 'highpass';
    f.frequency.value = 2400;
    const g = ctx.createGain();
    g.gain.setValueAtTime(.0001, t);
    g.gain.exponentialRampToValueAtTime(.11, t + .5);
    s.connect(f).connect(g).connect(maestro);
    s.start();
    planchaNodo = { s, g };
  } else if (!prender && planchaNodo) {
    const { s, g } = planchaNodo;
    g.gain.cancelScheduledValues(t);
    g.gain.setTargetAtTime(.0001, t, .35);
    s.stop(t + 2);
    planchaNodo = null;
  }
}

export const registro = [];
let alCambiar = null;
export function avisarCambios(fn) { alCambiar = fn; }
export const sonidoPrendido = () => activo;
export const sonidoBloqueado = () => activo && (!ctx || ctx.state !== 'running');
export const puedeSonar = () => activo && !!ctx && ctx.state === 'running';
export function alternarSonido() {
  if (activo) { sonar('apagado'); plancha(false); }
  activo = !activo;
  if (activo) {
    despertar(true);
    setTimeout(() => sonar('prendido'), 40);
  }
  alCambiar?.();
  return activo;
}

for (const ev of ['pointerdown', 'keydown', 'touchend', 'click']) addEventListener(ev, despertar, { capture: true, passive: true });
despertar();
