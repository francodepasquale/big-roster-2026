// BIG × Cruz de Malta · Que dure — v2: el festival interactivo.
// Todo el deck es el balneario (balneario.js). Cada parada es un lugar del festival: la cámara viaja hasta ahí (un
// transform sobre el mapa) y la postal cuenta esa parte de la idea. Los marcadores llevan directo a cada lugar, y la
// cruz 3D flota como el pin del lugar donde está la cámara. Un gesto = un paso, como en el deck.
// Los textos salen de datos.js (los mismos del deck); la cruz de objeto.js; los dibujos de balneario.js y trazos.js.
import { MARCA, CONTACTO, PANTALLAS, MOMENTOS, CAPITANES } from './datos.js';
import { ICONOS, sprite } from './iconos.js';
import { rutaSVG } from './cruz.js';
import * as T from './trazos.js';
import { balneario, P, VISTA, LUGARES } from './balneario.js';

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const REDUCIDO = matchMedia('(prefers-reduced-motion: reduce)').matches;
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const ic = (id, cls = 'i') => `<svg class="${cls}" aria-hidden="true"><use href="#i-${id}"/></svg>`;
const vertical = () => innerWidth <= 760 || innerWidth / innerHeight < .8;

// los íconos de la playa y del mate (los mismos del deck)
Object.assign(ICONOS, {
  mate: ['M7.5 9a4.5 1.4 0 1 0 9 0a4.5 1.4 0 1 0-9 0z', 'M7.5 9v1.4a4.5 1.4 0 0 0 9 0V9', 'M7.8 10.8C4.6 12.6 3.6 15.6 4.4 18c.8 2.2 3.8 3.4 7.6 3.4s6.8-1.2 7.6-3.4c.8-2.4-.2-5.4-3.4-7.2', 'M13 8.6 16.4 2', 'M15.4 1.8h2.4'],
  pelota: ['M2 12a10 10 0 1 0 20 0a10 10 0 1 0 -20 0z', 'M12 2c-2.6 3.4-3 7-1 10', 'M11 12c4 .6 7.6-.6 10.4-3.6', 'M11 12c-2 3.6-5.2 5.8-8.6 6.2'],
  termo: ['M8 7h8v12.5a2.5 2.5 0 0 1-2.5 2.5h-3A2.5 2.5 0 0 1 8 19.5z', 'M9.5 7V3.5h5V7', 'M14.5 4.5H17l1 1', 'M8 11h8'],
  protector: ['M9 7h6v12.5a2.5 2.5 0 0 1-2.5 2.5h-1A2.5 2.5 0 0 1 9 19.5z', 'M10 7V4.5h4V7', 'M10.5 2h3', 'M9 12h6', 'M11.5 15h1'],
  balde: ['M5 9h14l-1.6 12H6.6z', 'M5 9c0-4.6 14-4.6 14 0', 'M18 7.5l3-5'],
  menos: ['M5 12h14'],
  montanita: ['M5 10.5c-1 4 0 7.6 3 9.6 1.1.7 2.5 1.1 4 1.1s2.9-.4 4-1.1c3-2 4-5.6 3-9.6', 'M5 10.5h14', 'M5.6 10.4 9.4 5l3.2 2.6L15 5.6', 'M16 10.4 18.4 3', 'M17.6 2.6h2'],
});
document.body.insertAdjacentHTML('afterbegin', sprite());
for (const [k, v] of Object.entries(MARCA.estetica)) document.documentElement.style.setProperty(`--${k}`, v);
$('[data-silueta]').setAttribute('d', rutaSVG(100));
{
  const url = URL.createObjectURL(new Blob([`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><path d="${rutaSVG(100)}"/></svg>`], { type: 'image/svg+xml' }));
  const estilo = document.createElement('style');
  estilo.textContent = `.postal::after { -webkit-mask-image: url(${url}); mask-image: url(${url}); }`;
  document.head.append(estilo);
}

/* ═══ el recorrido: cada parada es un lugar del balneario y un acercamiento ═══
   lugar: la clave de LUGARES (balneario.js) · zoom: 1 = el balneario entero · marcador: el ícono del lugar en el mapa */
const P2 = PANTALLAS;
// Tres pantallas: portada (la idea general, sobre el balneario), mapa (libre) y hablamos (el cierre).
// Los lugares son paradas «dentro» del mapa: se abren con su marcador (o con el índice de la portada) y muestran su paquete.
const PARADAS = [
  { id: 'portada', lugar: 'marca', zoom: 1.06 },
  { id: 'mapa', lugar: 'marca', zoom: 1 },
  { id: 'festival', lugar: 'escenario', zoom: 2.3, marcador: 'musica', nombre: 'El escenario' },
  { id: 'juegos', lugar: 'voley', zoom: 2.4, marcador: 'pelota', nombre: 'Que no caiga' },
  { id: 'ronda', lugar: 'orilla', zoom: 2.3, marcador: 'creadores', nombre: 'La ronda más larga' },
  { id: 'montanita', lugar: 'podio', zoom: 2.6, marcador: 'montanita', nombre: 'Mundial de la montañita' },
  { id: 'pasala', lugar: 'ronda', zoom: 2.6, marcador: 'mate', nombre: 'Pasala' },
  { id: 'agua', lugar: 'agua', zoom: 2.6, marcador: 'termo', nombre: 'Agua a 75°' },
  { id: 'capitanes', lugar: 'entrada', zoom: 2.1, marcador: 'medalla', nombre: 'Los capitanes' },
  { id: 'hablamos', lugar: 'marca', zoom: 1 },
];
const LUGAR = new Set(PARADAS.filter(p => p.marcador).map(p => p.id));
// la pantalla a la que pertenece cada parada (los lugares son parte del mapa)
const pantallaDe = id => LUGAR.has(id) ? 'mapa' : id;
const PANTALLAS3 = ['portada', 'mapa', 'hablamos'];
const CAPITULOS = [
  { id: 'portada', icono: 'sol', nombre: 'Que dure', paradas: ['portada'] },
  { id: 'mapa', icono: 'mapa', nombre: 'El festival', paradas: ['mapa', ...LUGAR] },
  { id: 'hablamos', icono: 'coordinar', nombre: '¿Hablamos?', paradas: ['hablamos'] },
];
const capDe = id => CAPITULOS.find(c => c.paradas.includes(id));
const indice = id => PARADAS.findIndex(p => p.id === id);
const nav = { i: 0, listo: false, adentro: true };

/* ═══ las postales: el texto de cada lugar ═══ */
const PLAYA = { chapadmalal: 'var(--rojo)', pinamar: 'var(--faja)', mardelplata: 'var(--cielo)' };
const SILUETA = '<svg viewBox="0 0 40 40" aria-hidden="true"><circle cx="20" cy="16" r="7.5" fill="currentColor"/><path d="M5 41c1-10 7-15.5 15-15.5S34 31 35 41z" fill="currentColor"/></svg>';
const punto = p => `<span class="punto__icono">${ic(p.icono)}</span><span><b class="punto__titulo">${esc(p.titulo)}</b><span class="punto__bajada">${esc(p.bajada)}</span></span>`;
const puntos = ps => `<ul class="puntos">${ps.map(p => p.ir ? `<li><button class="punto punto--ir" type="button" data-ir="${p.ir}">${punto(p)}</button></li>` : `<li class="punto">${punto(p)}</li>`).join('')}</ul>`;
const cabeza = (titular, acento) => `<h2 class="titular">${esc(titular)}</h2>${acento ? `<p class="acento">${esc(acento)}</p>` : ''}`;
const bajada = t => t ? `<p class="bajada">${esc(t)}</p>` : '';

const POSTALES = {
  portada: () => cabeza(P2.idea.titular, P2.idea.acento) + bajada(P2.idea.bajada) + puntos([
    { icono: 'mapa', titulo: 'El festival', bajada: 'Tres playas, del amanecer a la noche.', ir: 'festival' },
    { icono: 'pelota', titulo: 'Los juegos', bajada: 'Que no caiga, la ronda y la montañita.', ir: 'juegos' },
    { icono: 'mate', titulo: 'El mate', bajada: 'Pasa de mano en mano. El agua, gratis.', ir: 'pasala' },
  ]) + `<button class="boton-pill" type="button" data-ir="mapa">Recorrer el festival${ic('flecha')}</button>`,
  festival: () => cabeza('El festival.', 'Un día, tres playas.') + bajada('Artistas frente al mar, del amanecer a la noche, con el mate pasando de mano en mano.') +
    `<ul class="puntos">${MOMENTOS.map(m => `<li class="punto" style="--ic:${PLAYA[m.playa]}">${punto({ icono: m.icono, titulo: `${m.nombre} · ${m.hora}`, bajada: `${m.titular} ${m.bajada}` })}</li>`).join('')}</ul>`,
  juegos: () => cabeza(P2.juegos.titular, P2.juegos.acento) + bajada('Todos en círculo, una pelota y una sola regla. Los capitanes arman los equipos con la gente de la playa.'),
  ronda: () => cabeza(`${P2.ronda.titular} ${P2.ronda.acento}`, 'El momento para redes.') + bajada(P2.ronda.bajada),
  montanita: () => cabeza(P2.montanita.titular, P2.montanita.acento) + bajada(P2.montanita.bajada),
  pasala: () => cabeza(P2.pasala.titular, P2.pasala.acento) + bajada(P2.pasala.bajada) +
    `<div class="pases pases--v2">${P2.pasala.cosas.map(c => `<span class="pases__cosa${c.icono === 'mate' ? ' is-actual' : ''}"><span class="pases__icono">${ic(c.icono)}</span><span class="pases__nombre">${esc(c.nombre)}</span></span>`).join('')}</div>`,
  agua: () => cabeza(P2.agua.titular, P2.agua.acento) + `<p class="grados-v2"><span data-grados>0</span>°</p>` + bajada(P2.agua.bajada),
  capitanes: () => cabeza(P2.capitanes.titular, P2.capitanes.acento) + bajada(P2.capitanes.bajada) +
    `<ul class="estampillas" aria-label="Los capitanes, por playa">${CAPITANES.map((c, i) => `<li class="estampilla-cap" style="--c:${PLAYA[c.playa]};--rot:${[-4, 3, -2, 4, -3][i % 5]}deg" data-tip="Capitán por elegir"><span class="estampilla"><span class="estampilla__adentro">${SILUETA}</span></span></li>`).join('')}</ul>`,
  hablamos: () => {
    const cuerpo = `Hola, BIG. Vimos «Que dure» para ${MARCA.nombre}: el festival, los juegos, el mate y ${CAPITANES.length} capitanes. ¿Hablamos?`;
    return cabeza(P2.hablamos.titular, P2.hablamos.acento) + puntos([
      { icono: 'mapa', titulo: 'El festival', bajada: 'Chapadmalal, Pinamar y Mar del Plata, del amanecer a la noche.' },
      { icono: 'pelota', titulo: 'Los juegos', bajada: 'Que no caiga, la ronda más larga y el Mundial de la montañita.' },
      { icono: 'mate', titulo: 'El mate', bajada: `Pasala, y el agua a ${P2.agua.grados}° la ponemos nosotros.` },
      { icono: 'creadores', titulo: `${CAPITANES.length} capitanes BIG`, bajada: 'Uno por equipo, en cada playa.' },
    ]) + `<a class="boton-pill" href="mailto:${CONTACTO.mail}?subject=${encodeURIComponent(CONTACTO.asunto)}&body=${encodeURIComponent(cuerpo)}" data-tip="${esc(CONTACTO.mail)}">Escribinos${ic('mail')}</a>`;
  },
};

/* ═══ el mapa y la cámara ═══
   El mapa mide el viewBox del balneario por `base` (que lo cubre entero a zoom 1). La cámara es { x, y, z }: el
   transform del mapa. Para mirar un lugar, ese punto del dibujo va al «foco» de la pantalla (al lado de la postal). */
// el fondo de la portada: el sol, las olas y el sello (los mismos dibujos del deck)
$('[data-sol]').innerHTML = `<svg viewBox="-104 -104 208 208" aria-hidden="true"><path d="${T.rutaSol(0, 0, 100, 9)}"/></svg>`;
$('[data-olas]').innerHTML = T.fondoIdea();
$('[data-sello]').innerHTML = T.sello('QUE DURE · CRUZ DE MALTA · EN LA COSTA · ');
const portadaFondo = $('[data-portada-fondo]');
// se abre (o se cierra) en círculo desde la cruz
function abrirPortada(abierta, corte) {
  const r = objeto?.rectPantalla(), cx = r?.cx ?? innerWidth * .65, cy = r?.cy ?? innerHeight / 2, R = Math.hypot(innerWidth, innerHeight);
  gsap.killTweensOf(portadaFondo);
  if (corte || REDUCIDO) { gsap.set(portadaFondo, { clipPath: abierta ? `circle(0px at ${cx}px ${cy}px)` : `circle(${R}px at ${cx}px ${cy}px)`, visibility: abierta ? 'hidden' : 'visible' }); return; }
  gsap.set(portadaFondo, { visibility: 'visible' });
  gsap.fromTo(portadaFondo, { clipPath: `circle(${abierta ? R : 0}px at ${cx}px ${cy}px)` }, { clipPath: `circle(${abierta ? 0 : R}px at ${cx}px ${cy}px)`, duration: abierta ? 1.1 : .9, ease: abierta ? 'power3.in' : 'power3.out', onComplete: () => { if (abierta) gsap.set(portadaFondo, { visibility: 'hidden' }); } });
}
const mapa = $('[data-mapa]');
mapa.innerHTML = balneario();
const svgMapa = $('svg', mapa);
svgMapa.setAttribute('preserveAspectRatio', 'none');
const [VX, VY, VW, VH] = VISTA;
const cam = { x: 0, y: 0, z: 1 };
let base = 1;
function medirMapa() {
  base = Math.max(innerWidth / VW, innerHeight / VH);
  mapa.style.width = `${VW * base}px`;
  mapa.style.height = `${VH * base}px`;
  ZMIN = Math.min(innerWidth / VW, innerHeight / VH) / base;
}
// el punto del dibujo (coordenadas del viewBox) de un lugar del mundo
const enDibujo = lugar => P(...LUGARES[lugar]);
// el foco: dónde cae el lugar en la pantalla. Con postal, en el medio del espacio libre; sin postal, al centro
function foco(parada) {
  const sinPostal = parada.id === 'mapa';
  if (vertical()) return [innerWidth / 2, sinPostal ? innerHeight * .46 : 64 + (innerHeight * .44 - 64) / 2 + 10];
  if (sinPostal) return [innerWidth / 2, innerHeight * .5];
  const derecha = $('[data-postal]').getBoundingClientRect().right || innerWidth * .4;
  return [(derecha + innerWidth) / 2, innerHeight * .52];
}
// ZMIN se calcula con la pantalla: el balneario entero, sin recortar (ver medirMapa)
let ZMIN = 1; const ZMAX = 3.4;
// que el mapa siempre cubra la pantalla
// que el mapa cubra la pantalla; si se alejó tanto que queda más chico, va centrado
function limitar(c) {
  c.z = clamp(c.z, ZMIN, ZMAX);
  const W = VW * base * c.z, H = VH * base * c.z;
  c.x = W <= innerWidth ? (innerWidth - W) / 2 : clamp(c.x, innerWidth - W, 0);
  c.y = H <= innerHeight ? (innerHeight - H) / 2 : clamp(c.y, innerHeight - H, 0);
  return c;
}
function destino(parada) {
  const [sx, sy] = enDibujo(parada.lugar), [fx, fy] = foco(parada), z = parada.zoom;
  return limitar({ x: fx - (sx - VX) * base * z, y: fy - (sy - VY) * base * z, z });
}
// de un punto del dibujo a la pantalla, con la cámara actual (o con otra)
const aPantalla = ([sx, sy], c = cam) => [c.x + (sx - VX) * base * c.z, c.y + (sy - VY) * base * c.z];
function pintarCamara() {
  mapa.style.transform = `translate(${cam.x.toFixed(1)}px, ${cam.y.toFixed(1)}px) scale(${cam.z.toFixed(4)})`;
  pintarMarcadores();
  if (manual && objeto && !objeto.estado.viaje) objeto.poner(rectCruz(PARADAS[nav.i]));
}
// «manual»: la persona está moviendo el mapa (la cruz sigue al lugar y el velo se apaga)
let manual = false;
let viaje = null;
// el velo: al llegar a un lugar (acercamiento), despeja un círculo sobre él y aclara el resto
const velo = $('[data-velo]');
function ponerVelo(parada) {
  if (parada.zoom < 2) return;
  const [fx, fy] = aPantalla(enDibujo(parada.lugar));
  velo.style.setProperty('--fx', `${fx}px`); velo.style.setProperty('--fy', `${fy}px`);
  velo.style.setProperty('--fr', `${Math.round(Math.min(innerWidth, innerHeight) * (vertical() ? .2 : .19))}px`);
  velo.classList.add('is-vivo');
}
function moverCamara(parada, { corte = false } = {}) {
  const d = destino(parada);
  viaje?.kill();
  velo.classList.remove('is-vivo');
  if (corte || REDUCIDO) { Object.assign(cam, d); pintarCamara(); ponerVelo(parada); return; }
  // mientras viaja, el mapa va en su propia capa (rápido); al llegar se suelta para que se vuelva a dibujar nítido
  mapa.style.willChange = 'transform';
  viaje = gsap.to(cam, { ...d, duration: 1.7, ease: 'power3.inOut', onUpdate: pintarCamara, onComplete: () => { mapa.style.willChange = 'auto'; ponerVelo(parada); } });
}

/* ═══ los marcadores: un sticker por lugar, sobre el mapa (no escalan con el zoom) ═══ */
const marcadores = PARADAS.filter(p => p.marcador);
$('[data-marcadores]').innerHTML = marcadores.map(p => `<button class="marcador" type="button" data-ir="${p.id}" data-marcador="${p.id}" aria-label="${esc(p.nombre)}" data-tip="${esc(p.nombre)}"><span class="marcador__forma">${ic(p.marcador)}</span></button>`).join('');
let tapas = [];
function medirTapas() {
  tapas = ['[data-postal]', '[data-telefono]', '.barra', '.mando'].map(s => $(s)).filter(el => el && getComputedStyle(el).visibility !== 'hidden' && +getComputedStyle(el).opacity > .05).map(el => el.getBoundingClientRect());
}
function pintarMarcadores() {
  for (const p of marcadores) {
    const el = $(`[data-marcador="${p.id}"]`), [x, y] = aPantalla(P(...LUGARES[p.lugar], 9));
    el.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px)`;
    const tapado = tapas.some(r => x > r.left - 34 && x < r.right + 34 && y > r.top - 34 && y < r.bottom + 34);
    if (el._tapado !== tapado) { el._tapado = tapado; el.classList.toggle('is-tapado', tapado); }
  }
}

/* ═══ la cruz 3D: el pin del lugar ═══ */
let objeto = null;
async function cargarObjeto() {
  try {
    const prueba = document.createElement('canvas');
    if (!(prueba.getContext('webgl2') || prueba.getContext('webgl'))) throw new Error('sin webgl');
    const { crearObjeto } = await import('./objeto.js');
    objeto = crearObjeto($('.objeto'), { color: MARCA.estetica.rojo, hondo: MARCA.estetica.hondo, reducido: REDUCIDO });
  } catch (e) { console.warn('Sin 3D:', e.message); document.body.classList.add('sin-webgl'); }
}
// dónde flota: sobre la marca (en las vistas generales) o arriba y al costado del lugar (en los acercamientos)
function rectCruz(parada, c = cam) {
  if (parada.id === 'portada') {
    const [fx, fy] = foco(parada), hp = innerHeight * (vertical() ? .17 : .36);
    return { left: fx - hp / 2, top: fy - hp / 2 - (vertical() ? 0 : innerHeight * .02), width: hp, height: hp };
  }
  const lejos = parada.zoom < 1.6, k = c.z / parada.zoom;
  const h = (vertical() ? innerHeight * (parada.id === 'mapa' ? .12 : lejos ? .1 : .08) : innerHeight * (parada.id === 'mapa' ? .18 : lejos ? .17 : .13)) * clamp(k, .6, 1.4);
  const [lx, ly] = aPantalla(enDibujo(parada.lugar), c);
  // en los capitanes el teléfono va a la derecha: la cruz flota del otro lado
  const lado = parada.id === 'capitanes' ? -.55 : 1;
  const cx = lejos ? lx : lx + Math.min(innerWidth * .2, 300) * k * lado, cy = lejos ? ly - h * .62 : ly - innerHeight * (vertical() ? .1 : .24) * k;
  return { left: cx - h / 2, top: cy - h / 2, width: h, height: h };
}

/* ═══ navegación: un gesto, un paso ═══ */
function irA(n, { corte = false } = {}) {
  const i = typeof n === 'number' ? n : indice(n);
  if (i < 0 || i >= PARADAS.length) return;
  if (i === nav.i && !corte) return;
  ocultarTip();
  nav.i = i;
  const p = PARADAS[i];
  document.body.dataset.parada = p.id;
  const antes = document.body.dataset.pantalla;
  document.body.dataset.pantalla = pantallaDe(p.id);
  if (antes !== document.body.dataset.pantalla || corte) abrirPortada(p.id !== 'portada', corte);
  history.replaceState(null, '', `#${p.id}`);
  pintarPostal(p, corte);
  moverCamara(p, { corte });
  manual = false; document.body.classList.remove('explorando');
  if (objeto) { const r = rectCruz(p, destino(p)); if (corte) objeto.poner(r); else objeto.ir(r, { dur: 1.6, vueltas: 1, arco: .35 }); }
  $$('[data-marcador]').forEach(m => m.classList.toggle('is-actual', m.dataset.marcador === p.id));
  reels.parar();
  if (p.id === 'capitanes') setTimeout(() => { if (PARADAS[nav.i].id === 'capitanes') reels.empezar(); }, 900);
  pintarIsla(); pintarMando();
  setTimeout(() => { medirTapas(); pintarMarcadores(); }, corte ? 0 : 1100);
}
function pintarPostal(p, corte) {
  const postal = $('[data-postal]');
  const poner = () => {
    postal.innerHTML = POSTALES[p.id]?.() ?? '';
    postal.dataset.parada = p.id;
    if (p.id === 'agua') { const o = { v: 0 }, c = $('[data-grados]'); gsap.to(o, { v: P2.agua.grados, duration: REDUCIDO ? 0 : 1.6, delay: .3, ease: 'power3.out', onUpdate: () => { c.textContent = Math.round(o.v); } }); }
    if (!REDUCIDO) gsap.fromTo(postal.children, { y: 18, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: .6, stagger: .06, delay: corte ? 0 : .5, ease: 'power3.out' });
  };
  if (corte || REDUCIDO || !postal.children.length) poner();
  else gsap.to(postal.children, { y: -10, autoAlpha: 0, duration: .25, stagger: .02, onComplete: poner, overwrite: true });
}
function paso(dir) {
  if (!nav.listo) return;
  const id = PARADAS[nav.i].id;
  if (LUGAR.has(id) && dir < 0) { irA('mapa'); return; }
  const k = clamp(PANTALLAS3.indexOf(pantallaDe(id)) + dir, 0, PANTALLAS3.length - 1);
  if (PANTALLAS3[k] !== id) irA(PANTALLAS3[k]);
}
function entrar() { irA('mapa'); }

function pintarIsla() {
  const isla = $('[data-isla]');
  if (!isla.children.length) {
    isla.innerHTML = CAPITULOS.map(c => `<button class="isla__cap" type="button" data-cap="${c.id}" aria-label="${esc(c.nombre)}" data-tip="${esc(c.nombre)}">${ic(c.icono)}</button>`).join('');
    isla.addEventListener('click', e => { const b = e.target.closest('[data-cap]'); if (b) irA(b.dataset.cap); });
  }
  const actual = capDe(PARADAS[nav.i].id)?.id;
  $$('[data-cap]').forEach(b => { const a = b.dataset.cap === actual; b.classList.toggle('is-actual', a); b.toggleAttribute('aria-current', a); });
}
const NOMBRE = { portada: ['Que dure', 'sol'], mapa: ['El festival', 'mapa'], festival: ['El festival', 'mapa'], juegos: ['Que no caiga', 'pelota'], ronda: ['La ronda más larga', 'creadores'], montanita: ['Mundial de la montañita', 'montanita'], pasala: ['Pasala', 'mate'], agua: ['Agua a 75°', 'termo'], capitanes: ['Los capitanes', 'creadores'], hablamos: ['¿Hablamos?', 'coordinar'] };
function pintarMando() {
  const k = PANTALLAS3.indexOf(pantallaDe(PARADAS[nav.i].id)), sig = PANTALLAS3[k + 1], btn = $('[data-mando="adelante"]');
  btn.disabled = !sig;
  if (sig) { const [n, i] = NOMBRE[sig]; $('.mando__icono use').setAttribute('href', `#i-${i}`); btn.dataset.tip = n; btn.setAttribute('aria-label', `Siguiente: ${n}`); }
  $('[data-mando="atras"]').disabled = PARADAS[nav.i].id === 'portada';
  btn.classList.toggle('late', k === 0);
}
$('[data-mando="adelante"]').addEventListener('click', () => paso(1));
$('[data-mando="atras"]').addEventListener('click', () => paso(-1));
document.addEventListener('click', e => {
  const ir = e.target.closest('[data-ir]');
  if (ir) { if (!nav.adentro) { nav.adentro = true; document.body.classList.remove('sin-barra', 'en-portada'); $('.mando').classList.add('is-visible'); } irA(ir.dataset.ir); return; }
  if (e.target.closest('.logo')) { e.preventDefault(); irA(1); }
});

/* ═══ el mapa se maneja como el de un juego ═══
   - Arrastrar (mouse o un dedo) mueve el mapa, con inercia al soltar.
   - Pellizcar (trackpad o dos dedos) o ctrl + rueda acerca y aleja hacia donde está el puntero.
   - La rueda o el trackpad con dos dedos mueven el mapa.
   - Teclado: flechas o WASD mueven, + y − acercan, espacio y AvPág pasan de parada.
   - La cruz se agarra y se gira; en la portada, un toque a la cruz entra.
   Los pasos de la historia van por el mando, la isla, los marcadores y el teclado. */
function tomarMando() {
  if (!nav.adentro) return false;
  if (!manual) {
    manual = true; viaje?.kill(); velo.classList.remove('is-vivo'); mapa.style.willChange = 'transform';
    // explorando: el paquete y el teléfono salen para dejar ver el mapa entero
    document.body.classList.add('explorando');
    setTimeout(() => { medirTapas(); pintarMarcadores(); }, 520);
  }
  clearTimeout(tomarMando.t);
  tomarMando.t = setTimeout(() => { mapa.style.willChange = 'auto'; }, 260);
  return true;
}
function moverMapa(dx, dy) { if (!tomarMando()) return; cam.x += dx; cam.y += dy; limitar(cam); pintarCamara(); }
function acercar(factor, px = innerWidth / 2, py = innerHeight / 2) {
  if (!tomarMando()) return;
  const z = clamp(cam.z * factor, ZMIN, ZMAX), k = z / cam.z;
  cam.x = px - (px - cam.x) * k; cam.y = py - (py - cam.y) * k; cam.z = z;
  limitar(cam); pintarCamara();
}
let inercia = null;
function soltarInercia(vx, vy) {
  if (REDUCIDO || Math.hypot(vx, vy) < 60) return;
  const o = { vx, vy };
  inercia = gsap.to(o, { vx: 0, vy: 0, duration: .9, ease: 'power2.out', onUpdate() { moverMapa(o.vx / 60, o.vy / 60); } });
}

const punteros = new Map();
let agarre = null, arrastre = null, pellizco = null;
addEventListener('pointerdown', e => {
  if (!nav.listo || e.target.closest('button, a, .postal, .barra, .mando, .telefono')) return;
  inercia?.kill();
  punteros.set(e.pointerId, { x: e.clientX, y: e.clientY });
  if (punteros.size === 2) {
    const [a, b] = [...punteros.values()];
    pellizco = { d: Math.hypot(a.x - b.x, a.y - b.y), z: cam.z }; arrastre = null; return;
  }
  // la cruz primero: si se toca, se agarra
  if (objeto && !objeto.ocupada() && objeto.tocado(e.clientX, e.clientY)) {
    agarre = { id: e.pointerId, x: e.clientX, lx: e.clientX, t: performance.now(), lt: performance.now(), v: 0, movio: false };
    document.body.classList.add('agarrando'); return;
  }
  if (!nav.adentro) return;
  arrastre = { id: e.pointerId, lx: e.clientX, ly: e.clientY, lt: performance.now(), vx: 0, vy: 0, movio: false, x0: e.clientX, y0: e.clientY };
});
addEventListener('pointermove', e => {
  const pt = punteros.get(e.pointerId);
  if (pt) { pt.x = e.clientX; pt.y = e.clientY; }
  if (pellizco && punteros.size === 2) {
    const [a, b] = [...punteros.values()], d = Math.hypot(a.x - b.x, a.y - b.y);
    acercar(pellizco.z * d / pellizco.d / cam.z, (a.x + b.x) / 2, (a.y + b.y) / 2); return;
  }
  if (agarre && e.pointerId === agarre.id) {
    const ahora = performance.now(), dx = e.clientX - agarre.lx;
    agarre.movio ||= Math.abs(e.clientX - agarre.x) > 10;
    objeto.arrastrar(dx);
    agarre.v = dx / Math.max(1, ahora - agarre.lt) * 1000 / Math.max(80, objeto.rectPantalla().alto * .25);
    agarre.lx = e.clientX; agarre.lt = ahora; return;
  }
  if (arrastre && e.pointerId === arrastre.id) {
    const ahora = performance.now(), dx = e.clientX - arrastre.lx, dy = e.clientY - arrastre.ly, dt = Math.max(1, ahora - arrastre.lt);
    arrastre.movio ||= Math.hypot(e.clientX - arrastre.x0, e.clientY - arrastre.y0) > 4;
    if (arrastre.movio) { moverMapa(dx, dy); document.body.classList.add('moviendo-mapa'); }
    arrastre.vx = dx / dt * 1000; arrastre.vy = dy / dt * 1000;
    arrastre.lx = e.clientX; arrastre.ly = e.clientY; arrastre.lt = ahora; return;
  }
  if (!objeto || !nav.listo) return;
  const sobre = objeto.tocado(e.clientX, e.clientY);
  objeto.sobre(sobre); document.body.classList.toggle('sobre-objeto', sobre);
}, { passive: true });
function terminar(e) {
  punteros.delete(e.pointerId);
  if (punteros.size < 2) pellizco = null;
  if (agarre && e.pointerId === agarre.id) {
    const toque = !agarre.movio && performance.now() - agarre.t < 350;
    objeto.soltar(performance.now() - agarre.lt > 90 ? 0 : agarre.v);
    agarre = null; document.body.classList.remove('agarrando');
    if (toque) objeto.saltar();
  }
  if (arrastre && e.pointerId === arrastre.id) {
    if (arrastre.movio && performance.now() - arrastre.lt < 80) soltarInercia(arrastre.vx, arrastre.vy);
    arrastre = null; document.body.classList.remove('moviendo-mapa');
  }
}
addEventListener('pointerup', terminar);
addEventListener('pointercancel', terminar);
// la rueda: con ctrl (o el pellizco del trackpad) acerca; si no, mueve el mapa
addEventListener('wheel', e => {
  // adentro de la postal, si tiene para scrollear, scrollea ella
  const postal = e.target.closest?.('.postal');
  if (postal && postal.scrollHeight > postal.clientHeight + 2) return;
  e.preventDefault();
  const k = e.deltaMode === 1 ? 16 : 1;
  if (e.ctrlKey) acercar(Math.exp(-e.deltaY * k * .01), e.clientX, e.clientY);
  else moverMapa(-e.deltaX * k, -e.deltaY * k);
}, { passive: false });
addEventListener('keydown', e => {
  if (e.metaKey || e.ctrlKey || e.altKey || !nav.listo) return;
  const enBoton = e.target.closest?.('button, a'), paso_ = 90;
  const MOVER = { ArrowLeft: [paso_, 0], a: [paso_, 0], ArrowRight: [-paso_, 0], d: [-paso_, 0], ArrowUp: [0, paso_], w: [0, paso_], ArrowDown: [0, -paso_], s: [0, -paso_] };
  if (MOVER[e.key]) { e.preventDefault(); const [dx, dy] = MOVER[e.key]; gsap.to({ t: 0 }, { t: 1, duration: .25, ease: 'power2.out', onUpdate() { moverMapa(dx * .16, dy * .16); } }); }
  else if (e.key === '+' || e.key === '=') acercar(1.25);
  else if (e.key === '-' || e.key === '_') acercar(1 / 1.25);
  else if (['PageDown', 'n'].includes(e.key) || (e.key === ' ' && !enBoton)) { e.preventDefault(); paso(1); }
  else if (['PageUp', 'p'].includes(e.key)) { e.preventDefault(); paso(-1); }
  else if (e.key === 'Home') irA(1);
  else if (e.key === 'End') irA(PARADAS.length - 1);
  else if (e.key === 'c') volverAlLugar();
});
// los botones del mapa: acercar, alejar y volver al lugar de la parada
function volverAlLugar() { const p = PARADAS[nav.i]; manual = false; document.body.classList.remove('explorando'); setTimeout(() => { medirTapas(); pintarMarcadores(); }, 900); moverCamara(p); if (objeto) objeto.ir(rectCruz(p, destino(p)), { dur: 1.2, vueltas: 0, arco: .2 }); }
document.addEventListener('click', e => {
  const z = e.target.closest('[data-zoom]');
  if (z) { const f = +z.dataset.zoom > 0 ? 1.4 : 1 / 1.4, o = { z: cam.z }, z1 = clamp(cam.z * f, ZMIN, ZMAX); gsap.to(o, { z: z1, duration: .35, ease: 'power2.out', onUpdate() { acercar(o.z / cam.z); } }); }
  if (e.target.closest('[data-centrar]')) volverAlLugar();
});

addEventListener('hashchange', () => { const i = indice(location.hash.slice(1)); if (i >= 0) irA(i); });
addEventListener('resize', () => {
  medirMapa();
  const p = PARADAS[nav.i]; manual = false; Object.assign(cam, destino(p)); pintarCamara(); ponerVelo(p);
  if (objeto) objeto.poner(rectCruz(p)); medirTapas(); pintarMarcadores();
});

/* el tooltip: data-tip="título|bajada" */
const tip = $('.tip');
function ocultarTip() { tip.classList.remove('is-visible'); }
document.addEventListener('pointerover', e => {
  const el = e.target.closest?.('[data-tip]');
  if (!el || e.pointerType === 'touch') { ocultarTip(); return; }
  const [a, b] = el.dataset.tip.split('|');
  tip.innerHTML = esc(a) + (b ? `<small>${esc(b)}</small>` : '');
  const r = el.getBoundingClientRect();
  tip.style.left = `${clamp(r.left + r.width / 2, 80, innerWidth - 80)}px`;
  tip.style.top = `${r.top < 70 ? r.bottom + 44 : r.top}px`;
  tip.classList.add('is-visible');
});
document.addEventListener('pointerout', e => { if (e.target.closest?.('[data-tip]') && !e.relatedTarget?.closest?.('[data-tip]')) ocultarTip(); });

/* ═══ los reels de los capitanes (como en el deck) ═══ */
const reels = (() => {
  const lista = P2.capitanes.reels;
  let i = 0, barras = [], raf = 0;
  const video = () => $('[data-reel]');
  function cargar(k) {
    i = (k + lista.length) % lista.length;
    const r = lista[i], v = video();
    v.poster = `assets/reels/${r.id}.jpg`; v.src = `assets/reels/${r.id}.mp4`;
    $('[data-reel-titulo]').textContent = r.titulo;
    const a = $('[data-reel-cuenta]'); a.href = `https://www.instagram.com/reel/${r.id}/`; a.innerHTML = `${ic('instagram')}@${esc(r.cuenta)}`; a.dataset.tip = 'Ver en Instagram';
    barras.forEach((b, n) => { b.style.transform = `scaleX(${n < i ? 1 : 0})`; });
  }
  function avance() { const v = video(); if (v.duration) barras[i].style.transform = `scaleX(${Math.min(1, v.currentTime / v.duration)})`; raf = requestAnimationFrame(avance); }
  $('[data-avance]').innerHTML = lista.map(() => '<i><b></b></i>').join('');
  barras = $$('[data-avance] b');
  video().addEventListener('ended', () => { cargar(i + 1); video().play().catch(() => {}); });
  $('[data-telefono]').addEventListener('click', e => { if (e.target.closest('a')) return; cargar(i + 1); if (!REDUCIDO) video().play().catch(() => {}); });
  cargar(0);
  return {
    empezar() { if (REDUCIDO) return; video().play().catch(() => {}); cancelAnimationFrame(raf); raf = requestAnimationFrame(avance); },
    parar() { video().pause(); cancelAnimationFrame(raf); },
  };
})();

/* ═══ la carga ═══ */
const nivel = $('.carga__nivel');
const avanzar = v => nivel.setAttribute('y', String(100 - v));
async function arrancar() {
  medirMapa();
  Object.assign(cam, destino(PARADAS[0])); pintarCamara();
  pintarIsla(); pintarMando();
  avanzar(10);
  await Promise.all([document.fonts.ready, new Promise(r => { if (window.gsap) r(); else addEventListener('load', r, { once: true }); })]);
  avanzar(45);
  await cargarObjeto();
  avanzar(85);
  if (objeto) { objeto.poner(rectCruz(PARADAS[0])); await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r))); }
  avanzar(100);
  $('[data-carga-texto]').textContent = 'Listo';
  await new Promise(r => setTimeout(r, REDUCIDO ? 150 : 900));
  document.body.classList.remove('is-cargando');
  nav.listo = true;
  document.body.classList.remove('sin-barra');
  $('.mando').classList.add('is-visible');
  irA(Math.max(0, indice(location.hash.slice(1))), { corte: true });
}
arrancar();

window.__deck = { irA, paso, entrar, nav, get objeto() { return objeto; }, PARADAS: PARADAS.map(p => p.id) };
