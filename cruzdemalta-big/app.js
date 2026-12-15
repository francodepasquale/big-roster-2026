// BIG × Cruz de Malta · Que dure. La carga (la cruz que se llena), la portada (la cruz que se agarra y salta),
// la navegación (un gesto = un paso), el viaje de la cruz 3D entre las anclas de cada parada, el mapa de la costa
// con sus pines, los fondos de trazo y las piezas que se usan: el pase, el vóley que no tiene que caer y el agua a 75°.
// Los textos están en datos.js; la cruz en objeto.js y cruz.js; los dibujos en trazos.js. Sin sonido.
import { MARCA, CONTACTO, PANTALLAS, MOMENTOS, CAPITANES } from './datos.js';
import { ICONOS, sprite } from './iconos.js';
import { rutaSVG } from './cruz.js';
import * as T from './trazos.js';
import { balneario } from './balneario.js';

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const REDUCIDO = matchMedia('(prefers-reduced-motion: reduce)').matches;
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const ic = (id, cls = 'i') => `<svg class="${cls}" aria-hidden="true"><use href="#i-${id}"/></svg>`;
const vertical = () => innerWidth <= 760 || innerWidth / innerHeight < .8;

// los íconos propios de la playa y del mate, en la misma grilla de 24 y el mismo trazo que el set (iconos.js)
Object.assign(ICONOS, {
  mate: ['M7.5 9a4.5 1.4 0 1 0 9 0a4.5 1.4 0 1 0-9 0z', 'M7.5 9v1.4a4.5 1.4 0 0 0 9 0V9', 'M7.8 10.8C4.6 12.6 3.6 15.6 4.4 18c.8 2.2 3.8 3.4 7.6 3.4s6.8-1.2 7.6-3.4c.8-2.4-.2-5.4-3.4-7.2', 'M13 8.6 16.4 2', 'M15.4 1.8h2.4'],
  pelota: ['M2 12a10 10 0 1 0 20 0a10 10 0 1 0 -20 0z', 'M12 2c-2.6 3.4-3 7-1 10', 'M11 12c4 .6 7.6-.6 10.4-3.6', 'M11 12c-2 3.6-5.2 5.8-8.6 6.2'],
  termo: ['M8 7h8v12.5a2.5 2.5 0 0 1-2.5 2.5h-3A2.5 2.5 0 0 1 8 19.5z', 'M9.5 7V3.5h5V7', 'M14.5 4.5H17l1 1', 'M8 11h8'],
  protector: ['M9 7h6v12.5a2.5 2.5 0 0 1-2.5 2.5h-1A2.5 2.5 0 0 1 9 19.5z', 'M10 7V4.5h4V7', 'M10.5 2h3', 'M9 12h6', 'M11.5 15h1'],
  balde: ['M5 9h14l-1.6 12H6.6z', 'M5 9c0-4.6 14-4.6 14 0', 'M18 7.5l3-5'],
  // la montañita: el mate con la yerba amontonada de un lado y la bombilla del otro
  montanita: ['M5 10.5c-1 4 0 7.6 3 9.6 1.1.7 2.5 1.1 4 1.1s2.9-.4 4-1.1c3-2 4-5.6 3-9.6', 'M5 10.5h14', 'M5.6 10.4 9.4 5l3.2 2.6L15 5.6', 'M16 10.4 18.4 3', 'M17.6 2.6h2'],
  castillo: ['M3 21h18', 'M5 21v-8h2v2h2v-2h2v2h2v-2h2v2h2v-2h2v8', 'M10 13V7h4v6', 'M12 7V3l3 1-3 1'],
});
document.body.insertAdjacentHTML('afterbegin', sprite());
for (const [k, v] of Object.entries(MARCA.estetica)) document.documentElement.style.setProperty(`--${k}`, v);

/* ═══ el recorrido ═══ */
// el orden sigue los tres pilares de la idea: el festival, los juegos y el mate; después, los capitanes y el cierre
const PARADAS = ['portada', 'idea', 'amanecer', 'tarde', 'noche', 'juegos', 'ronda', 'montanita', 'pasala', 'agua', 'capitanes', 'hablamos'];
const CAPITULOS = [
  { id: 'idea', icono: 'sol', nombre: 'Que dure', paradas: ['idea'] },
  { id: 'amanecer', icono: 'mapa', nombre: 'El festival', paradas: ['amanecer', 'tarde', 'noche'] },
  { id: 'juegos', icono: 'pelota', nombre: 'Los juegos', paradas: ['juegos', 'ronda', 'montanita'] },
  { id: 'pasala', icono: 'mate', nombre: 'El mate', paradas: ['pasala', 'agua'] },
  { id: 'capitanes', icono: 'creadores', nombre: 'Los capitanes', paradas: ['capitanes'] },
  { id: 'hablamos', icono: 'coordinar', nombre: '¿Hablamos?', paradas: ['hablamos'] },
];
// el nombre y el ícono de cada parada en el botón de adelante (si no, el del capítulo)
const PARADA = {
  juegos: ['Que no caiga', 'pelota'], ronda: ['La ronda más larga', 'creadores'], montanita: ['Mundial de la montañita', 'montanita'],
  pasala: ['Pasala', 'mate'], agua: ['Agua a 75°', 'termo'],
};
const capDe = parada => CAPITULOS.find(c => c.paradas.includes(parada));
const MOMENTO = Object.fromEntries(MOMENTOS.map(m => [m.id, m]));
const esMomento = nombre => !!MOMENTO[nombre];
// el fondo de cada parada (los tres momentos comparten el mapa)
const fondoDe = nombre => esMomento(nombre) ? 'dia' : nombre;
const nav = { i: 0, listo: false, adentro: false };

// los colores de cada playa (el aro de las estampillas) y de cada momento (la viñeta)
const PLAYA = {
  chapadmalal: { nombre: 'Chapadmalal', c: 'var(--rojo)', hora: 'Amanecer', icono: 'amanecer' },
  pinamar: { nombre: 'Pinamar', c: 'var(--faja)', hora: 'Tarde', icono: 'sol' },
  mardelplata: { nombre: 'Mar del Plata', c: 'var(--cielo)', hora: 'Noche', icono: 'estrella' },
};
const TONO = { amanecer: ['var(--amanecer)', 'var(--rojo)'], tarde: ['var(--cielo)', '#fff'], noche: ['var(--noche)', 'var(--celeste)'] };
const P = PANTALLAS;
const SILUETA = '<svg viewBox="0 0 40 40" aria-hidden="true"><circle cx="20" cy="16" r="7.5" fill="currentColor"/><path d="M5 41c1-10 7-15.5 15-15.5S34 31 35 41z" fill="currentColor"/></svg>';

/* ═══ las pantallas: el texto de cada parada, directo sobre el fondo (sin recuadros) ═══
   .titular (mayúsculas grandes) > .acento (la serif del paquete) > .bajada > .puntos (ícono, título y una línea) */
const punto = p => `<span class="punto__icono">${ic(p.icono)}</span><span><b class="punto__titulo">${esc(p.titulo)}</b><span class="punto__bajada">${esc(p.bajada)}</span></span>`;
const puntos = ps => ps?.length ? `<ul class="puntos" data-in>${ps.map(p => p.ir ? `<li><button class="punto punto--ir" type="button" data-ir="${p.ir}">${punto(p)}</button></li>` : `<li class="punto">${punto(p)}</li>`).join('')}</ul>` : '';
// los stickers de cada titular (de los afiches de verano): forma, color, ícono, lugar (centro, en % del bloque del
// titular) y giro. `ic` es el color del ícono si no va en papel.
const STICKERS = {
  idea: [{ forma: 'festón', c: 'rojo', icono: 'sol', x: 104, y: 4, r: 12 }, { forma: 'circulo', c: 'verde', icono: 'mate', x: 72, y: -40, r: -10 }],
  amanecer: [{ forma: 'arco', c: 'rojo', icono: 'amanecer', x: 105, y: 2, r: 8 }],
  tarde: [{ forma: 'circulo', c: 'cielo', icono: 'pelota', x: 106, y: 66, r: -8 }],
  noche: [{ forma: 'estallido', c: 'sol', icono: 'musica', x: 107, y: -4, r: 10, ic: 'noche' }],
  juegos: [{ forma: 'circulo', c: 'rojo', icono: 'pelota', x: 105, y: 0, r: 10 }],
  ronda: [{ forma: 'arco', c: 'rojo', icono: 'camara', x: 106, y: 62, r: 6 }],
  montanita: [{ forma: 'estallido', c: 'rojo', icono: 'montanita', x: 104, y: 76, r: -10 }],
  pasala: [{ forma: 'festón', c: 'sol', icono: 'mate', x: 106, y: 0, r: -12, ic: 'verde' }, { forma: 'cuadrado', c: 'verde', icono: 'pelota', x: 44, y: -42, r: -9 }],
  agua: [{ forma: 'festón', c: 'rojo', icono: 'termo', x: 106, y: 66, r: -8 }],
  capitanes: [{ forma: 'estallido', c: 'sol', icono: 'creadores', x: 104, y: 0, r: 12, ic: 'verde' }],
  hablamos: [{ forma: 'cruz', c: 'rojo', x: 105, y: -2, r: 14 }, { forma: 'circulo', c: 'sol', icono: 'mate', x: 62, y: -44, r: -10, ic: 'bordo' }],
};
const stickers = id => (STICKERS[id] || []).map(s => `<span class="sticker" data-in style="--xp:${s.x / 100};--y:${s.y}%;--r:${s.r}deg;--c:var(--${s.c});--ic:var(--${s.ic || 'papel'})">${T.sticker({ ...s, cruz: rutaSVG(100) })}</span>`).join('');

// el ancho real del titular (la línea más larga), para que los stickers caigan sobre las letras y no sobre la columna
function medirTitulos() {
  for (const b of $$('.bloque-titulo')) {
    const r = document.createRange(); r.selectNodeContents($('.titular', b));
    const rs = [...r.getClientRects()].filter(x => x.width > 0);
    if (rs.length) b.style.setProperty('--ancho', `${Math.max(...rs.map(x => x.right)) - Math.min(...rs.map(x => x.left))}px`);
  }
}
addEventListener('resize', () => requestAnimationFrame(medirTitulos));

function pantalla(id, d, { extra = '', antes = '' } = {}) {
  $(`[data-pantalla="${id}"]`).innerHTML = `<div class="pantalla__texto">
    <div class="bloque-titulo"><h2 class="titular" id="t-${id}" data-in>${esc(d.titular)}</h2>${stickers(id)}</div>
    ${d.acento ? `<p class="acento" data-in>${esc(d.acento)}</p>` : ''}
    ${antes}
    ${d.bajada ? `<p class="bajada" data-in>${esc(d.bajada)}</p>` : ''}
    ${puntos(d.puntos)}${extra}</div>`;
  $(`.capa[data-capa="${id}"]`).setAttribute('aria-labelledby', `t-${id}`);
}

function armar() {
  $('[data-silueta]').setAttribute('d', rutaSVG(100));

  pantalla('idea', P.idea);
  for (const m of MOMENTOS) {
    const [c, t] = TONO[m.id];
    pantalla(m.id, m, { extra: `<div class="momento__vineta estampilla" style="--c:${c};--t:${t}" data-in><div class="estampilla__adentro">${T.vineta(m.id)}</div></div>` });
  }
  pantalla('pasala', P.pasala, {
    extra: `<div class="pases" data-pases data-in>${P.pasala.cosas.map((c, i) => `<span class="pases__cosa${c.icono === 'mate' ? ' is-mate' : ''}" data-cosa="${i}"><span class="pases__icono">${ic(c.icono)}</span><span class="pases__nombre">${esc(c.nombre)}</span></span>`).join('')}<i class="pases__salto" data-salto></i></div>`,
  });
  pantalla('juegos', P.juegos);
  pantalla('ronda', P.ronda);
  pantalla('montanita', P.montanita);
  $('[data-pelota]').innerHTML = `<svg viewBox="0 0 100 100" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" class="trazo"><circle class="cuerpo" cx="50" cy="50" r="42"/><g filter="url(#trazo)">${T.PIEZA.pelota}</g></svg>`;
  pantalla('agua', P.agua);
  // los capitanes: una fila de estampillas (lugares para elegir) con su playa debajo, en la columna del texto
  pantalla('capitanes', P.capitanes, {
    extra: `<ul class="estampillas" aria-label="Los capitanes, por playa" data-in>${CAPITANES.map((cap, i) => {
      const p = PLAYA[cap.playa];
      return `<li class="estampilla-cap" style="--c:${p.c};--rot:${[-4, 3, -2, 4, -3][i % 5]}deg" data-tip="Capitán por elegir|${esc(p.nombre)}">
        <span class="estampilla"><span class="estampilla__adentro">${SILUETA}</span></span>
        <span class="estampilla-cap__playa">${ic(p.icono)}${esc(p.nombre)}</span></li>`;
    }).join('')}</ul>`,
  });
  reels.armar();

  const cuerpo = `Hola, BIG. Vimos «Que dure» para ${MARCA.nombre}: tres playas, juegos, agua a ${P.agua.grados}° y ${CAPITANES.length} capitanes. ¿Hablamos?`;
  // el cierre repite los tres pilares (y los capitanes), en el mismo orden que el deck
  const resumen = [
    { icono: 'mapa', titulo: 'El festival', bajada: 'Chapadmalal, Pinamar y Mar del Plata, del amanecer a la noche.' },
    { icono: 'pelota', titulo: 'Los juegos', bajada: 'Que no caiga, la ronda más larga y el Mundial de la montañita.' },
    { icono: 'mate', titulo: 'El mate', bajada: `Pasala, y el agua a ${P.agua.grados}° la ponemos nosotros.` },
    { icono: 'creadores', titulo: `${CAPITANES.length} capitanes BIG`, bajada: 'Uno por equipo, en cada playa.' },
  ];
  pantalla('hablamos', { ...P.hablamos, puntos: resumen }, {
    extra: `<a class="boton-pill" data-mail data-in href="mailto:${CONTACTO.mail}?subject=${encodeURIComponent(CONTACTO.asunto)}&body=${encodeURIComponent(cuerpo)}" data-tip="${esc(CONTACTO.mail)}">Escribinos${ic('mail')}</a>`,
  });

  // los dibujos de trazo de cada fondo
  const DIBUJOS = { idea: T.fondoIdea, pasala: T.fondoPasala, ronda: T.fondoRonda, juegos: T.fondoJuegos, montanita: T.fondoMontanita, agua: T.fondoAgua };
  for (const [k, f] of Object.entries(DIBUJOS)) $(`[data-dibujo="${k}"]`).innerHTML = f();
  // la ronda: el mate que recorre la orilla (animación del propio SVG, sin JS por cuadro)
  const ronda = $('[data-dibujo="ronda"] svg');
  ronda.setAttribute('preserveAspectRatio', 'xMidYMid slice');
  if (!REDUCIDO) ronda.insertAdjacentHTML('beforeend', `<g class="ronda__mate"><circle r="30" fill="var(--sol)" stroke="var(--papel)" stroke-width="4"/><g transform="translate(-21 -21) scale(.42)" stroke-width="6">${T.PIEZA.mate}</g><animateMotion dur="14s" repeatCount="indefinite" path="${T.ORILLA.replace(/(-?\d+)\s(-?\d+)/g, (_, x, y) => `${x} ${+y - 70}`)}"/></g>`);

  // las formas llenas: el sol de rayos ondulados, las hojas de yerba tono sobre tono y el sello de la idea
  $$('[data-sol]').forEach(el => { el.innerHTML = `<svg viewBox="-104 -104 208 208" aria-hidden="true"><path d="${T.rutaSol(0, 0, 100, 9)}"/></svg>`; });
  const HOJAS = {
    pasala: [[40, 820, 520, -38], [520, 980, 460, -70], [980, 180, 420, 160], [-60, 260, 380, -10], [760, 760, 300, -120]],
    agua: [[-40, 140, 520, 18], [-80, 760, 460, -30], [1060, 980, 420, -140]],
  };
  $$('[data-hojas]').forEach(el => { el.innerHTML = `<svg viewBox="0 0 1200 900" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${HOJAS[el.dataset.hojas].map(h => T.hojaLlena(...h)).join('')}</svg>`; });
  $('[data-sello]').innerHTML = T.sello('QUE DURE · CRUZ DE MALTA · EN LA COSTA · ');
  // la portada: el balneario del festival en isométrico
  const dibujoBalneario = balneario();
  $$('[data-balneario]').forEach(el => { el.innerHTML = dibujoBalneario; });

  // el mapa de la costa y sus pines (con el nombre de cada playa en una píldora)
  $('[data-mapa-svg]').innerHTML = T.mapa();
  const [w, h] = T.MAPA_VB;
  $('[data-pines]').innerHTML = MOMENTOS.map(m => {
    const [x, y] = T.PLAYAS[m.playa];
    return `<span class="mapa__pin" data-pin="${m.playa}" style="left:${x / w * 100}%;top:${y / h * 100}%"><button class="mapa__nombre" type="button" data-ir="${m.id}" aria-label="${esc(m.nombre)}, ${esc(m.hora.toLowerCase())}">${ic(m.icono)}${esc(m.nombre)}</button></span>`;
  }).join('');
}

/* ═══ la cruz 3D ═══ */
let objeto = null;
async function cargarObjeto() {
  try {
    const prueba = document.createElement('canvas');
    if (!(prueba.getContext('webgl2') || prueba.getContext('webgl'))) throw new Error('sin webgl');
    const { crearObjeto } = await import('./objeto.js');
    objeto = crearObjeto($('.objeto'), { color: MARCA.estetica.rojo, hondo: MARCA.estetica.hondo, reducido: REDUCIDO });
  } catch (e) {
    console.warn('Sin 3D:', e.message);
    document.body.classList.add('sin-webgl');
  }
}
// el rectángulo donde va la cruz: el ancla de la capa o, en el mapa, el pin de la playa (la cruz parada sobre él)
function rectPin(playa, k) {
  const caja = $('[data-pines]').getBoundingClientRect(), pin = $(`[data-pin="${playa}"]`).getBoundingClientRect();
  const h = Math.max(caja.height * k, vertical() ? 46 : 70);
  return { left: pin.left - h / 2, top: pin.top - h * .98, width: h, height: h };
}
function ancla(nombre) {
  if (esMomento(nombre)) return rectPin(MOMENTO[nombre].playa, .19);
  return $(`.capa[data-capa="${nombre}"] [data-ancla]`).getBoundingClientRect();
}
// las cruces chicas del mapa: en las playas que no son la del momento
function marcarPlayas(nombre, demora = 0) {
  if (!objeto) return;
  if (!esMomento(nombre)) { objeto.marcas(null); return; }
  objeto.marcas(MOMENTOS.map(m => m.id === nombre ? null : rectPin(m.playa, .085)), { demora });
  $$('[data-pin]').forEach(p => p.classList.toggle('is-actual', p.dataset.pin === MOMENTO[nombre].playa));
}
addEventListener('resize', () => {
  if (!objeto || !nav.listo) return;
  objeto.poner(ancla(PARADAS[nav.i]));
  marcarPlayas(PARADAS[nav.i]);
  if (PARADAS[nav.i] === 'juegos') juego.medir();
});

function pintarFondo(nombre) {
  const f = fondoDe(nombre);
  $$('[data-fondo]').forEach(el => el.classList.toggle('is-vivo', el.dataset.fondo === f));
}

/* ═══ la portada: la cruz y los brillos del verano. Sin texto ═══
   La cruz se agarra y se gira con inercia; los brillos se corren del puntero. Un toque a la cruz, un gesto, ↓ o
   Enter la hacen saltar: los brillos estallan y el cielo de la idea se abre en círculo desde la cruz. */
const brillos = [];
function armarBrillos() {
  const caja = $('[data-brillos]');
  for (let i = 0; i < 7; i++) {
    const el = document.createElement('i');
    el.className = 'brillo-suelto';
    const t = 16 + ((i * 37) % 46);
    const ang = i / 7 * Math.PI * 2 + .3, rad = .26 + ((i * 13) % 10) / 46;
    el.style.cssText = `width:${t}px;height:${t}px`;
    el.innerHTML = `<svg viewBox="-1 -1 2 2">${T.brillo(0, 0, 1, '')}</svg>`;
    caja.append(el);
    brillos.push({ el, t, bx: .5 + Math.cos(ang) * rad * (innerHeight / innerWidth) * 1.3, by: .5 + Math.sin(ang) * rad, x: 0, y: 0, f: Math.random() * 6 });
  }
}
const puntero = { x: -1e4, y: -1e4 };
function moverBrillos(t) {
  for (const g of brillos) {
    let x = g.bx * innerWidth + Math.sin(t * .6 + g.f) * 10, y = g.by * innerHeight + Math.cos(t * .5 + g.f) * 12;
    const dx = x - puntero.x, dy = y - puntero.y, d = Math.hypot(dx, dy);
    if (d < 180 && !REDUCIDO) { const k = (180 - d) / 180 * 60; x += dx / d * k; y += dy / d * k; }
    g.x += (x - g.x) * .12; g.y += (y - g.y) * .12;
    g.el.style.transform = `translate(${g.x - g.t / 2}px,${g.y - g.t / 2}px) rotate(${Math.sin(t * .8 + g.f) * 14}deg)`;
  }
}
(function bucleBrillos() { if (!nav.adentro && !document.hidden) moverBrillos(performance.now() / 1000); if (!nav.adentro) requestAnimationFrame(bucleBrillos); })();

// agarrar y girar la cruz (en todas las paradas; en la portada, un toque entra)
let agarre = null;
const moverSobre = { ultimo: false };
addEventListener('pointerdown', e => {
  if (!objeto || !nav.listo || e.target.closest('button, a, .pantalla__texto, .cancha, .estampillas, .barra, .mando')) return;
  if (objeto.ocupada() || !objeto.tocado(e.clientX, e.clientY)) return;
  agarre = { id: e.pointerId, x: e.clientX, lx: e.clientX, t: performance.now(), lt: performance.now(), v: 0, movio: false };
  document.body.classList.add('agarrando');
});
addEventListener('pointermove', e => {
  puntero.x = e.clientX; puntero.y = e.clientY;
  if (agarre && e.pointerId === agarre.id) {
    const ahora = performance.now(), dx = e.clientX - agarre.lx;
    agarre.movio ||= Math.abs(e.clientX - agarre.x) > 10;
    objeto.arrastrar(dx);
    agarre.v = dx / Math.max(1, ahora - agarre.lt) * 1000 / Math.max(80, objeto.rectPantalla().alto * .25);
    agarre.lx = e.clientX; agarre.lt = ahora;
    return;
  }
  if (!objeto || !nav.listo) return;
  const sobre = objeto.tocado(e.clientX, e.clientY);
  if (sobre !== moverSobre.ultimo) { objeto.sobre(sobre); document.body.classList.toggle('sobre-objeto', sobre); moverSobre.ultimo = sobre; }
}, { passive: true });
addEventListener('pointerup', e => {
  if (!agarre || e.pointerId !== agarre.id) return;
  const toque = !agarre.movio && performance.now() - agarre.t < 350;
  objeto.soltar(performance.now() - agarre.lt > 90 ? 0 : agarre.v);
  agarre = null;
  document.body.classList.remove('agarrando');
  if (toque) { if (!nav.adentro) entrar(); else objeto.saltar(); }
});

function entrar() {
  if (nav.adentro || !nav.listo) return;
  nav.adentro = true;
  if (!objeto || REDUCIDO) { llegar(true); return; }
  objeto.saltar();
  const { cx, cy, alto } = objeto.rectPantalla();
  const caja = $('[data-estallido]');
  for (let i = 0; i < 20; i++) {
    const el = document.createElement('i'), t = 12 + Math.random() * 30, a = Math.random() * Math.PI * 2, d = 140 + Math.random() * Math.max(innerWidth, innerHeight) * .45;
    el.style.cssText = `width:${t}px;height:${t}px`;
    el.innerHTML = `<svg viewBox="-1 -1 2 2">${T.brillo(0, 0, 1, '')}</svg>`;
    el.querySelector('path').style.fill = ['var(--sol)', 'var(--sol)', 'var(--papel)', 'var(--rojo)'][i % 4];
    caja.append(el);
    gsap.fromTo(el, { x: cx - t / 2, y: cy - alto * .1 - t / 2, scale: .2, rotation: 0 }, { x: cx - t / 2 + Math.cos(a) * d, y: cy - alto * .1 - t / 2 + Math.sin(a) * d - 60, scale: 1, rotation: 90, opacity: 0, duration: 1.1 + Math.random() * .6, ease: 'power3.out', delay: .2, onComplete: () => el.remove() });
  }
  brillos.forEach(g => gsap.to(g.el, { scale: 0, duration: .5, ease: 'back.in(2)', delay: Math.random() * .2 }));
  const revela = $('.revela');
  gsap.set(revela, { visibility: 'visible', clipPath: `circle(0px at ${cx}px ${cy}px)` });
  gsap.to(revela, { clipPath: `circle(${Math.hypot(innerWidth, innerHeight)}px at ${cx}px ${cy}px)`, duration: 1.3, delay: .5, ease: 'power3.in', onComplete: () => { pintarFondo(PARADAS[nav.i]); gsap.set(revela, { visibility: 'hidden' }); } });
  setTimeout(() => llegar(false), 950);
}
function llegar(rapido) {
  nav.adentro = true;
  document.body.classList.remove('sin-barra', 'en-portada');
  $('.mando').classList.add('is-visible');
  const destino = PARADAS.indexOf(location.hash.slice(1));
  irA(destino > 0 ? destino : 1, { corte: rapido });
}

/* ═══ navegación: un gesto, un paso ═══ */
function irA(n, { corte = false } = {}) {
  const i = typeof n === 'number' ? n : PARADAS.indexOf(n);
  if (i < 1 || i >= PARADAS.length || !nav.adentro) return;
  const desde = nav.i;
  if (i === desde && !corte) return;
  ocultarTip();
  if (agarre) { agarre = null; document.body.classList.remove('agarrando'); }
  nav.i = i;
  const nombre = PARADAS[i], antes = PARADAS[desde];
  document.body.dataset.parada = nombre;
  history.replaceState(null, '', `#${nombre}`);
  pintarFondo(nombre);
  const enMapa = esMomento(nombre) && esMomento(antes);
  if (objeto) {
    if (corte) objeto.poner(ancla(nombre));
    else objeto.ir(ancla(nombre), { dur: enMapa ? 1.3 : 1.5, vueltas: Math.abs(i - desde) > 1 ? 2 : 1, arco: enMapa ? .7 : vertical() ? .25 : .45 });
    marcarPlayas(nombre, corte ? 0 : enMapa ? .2 : .8);
  }
  const demora = corte ? .3 : enMapa ? .45 : .7;
  $$('.capa').forEach(c => {
    const viva = c.dataset.capa === nombre;
    c.classList.toggle('is-viva', viva);
    gsap.to(c, { autoAlpha: viva ? 1 : 0, duration: REDUCIDO ? 0 : viva ? .6 : .28, delay: viva ? demora : 0, ease: 'power2.out', overwrite: true });
    if (viva && !REDUCIDO) gsap.fromTo($$('[data-in]', c), { y: 26, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: .8, delay: demora, stagger: .07, ease: 'power3.out', overwrite: true });
  });
  pases.parar(); juego.parar(); reels.parar(); clearTimeout(irA.grados);
  if (nombre === 'capitanes') setTimeout(() => { if (PARADAS[nav.i] === 'capitanes') reels.empezar(); }, demora * 1000);
  if (nombre === 'pasala') setTimeout(() => { if (PARADAS[nav.i] === 'pasala') pases.empezar(); }, demora * 1000 + 200);
  if (nombre === 'juegos') setTimeout(() => { if (PARADAS[nav.i] === 'juegos') juego.empezar(); }, demora * 1000);
  if (nombre === 'agua') irA.grados = setTimeout(contarGrados, demora * 1000 + 150);
  pintarIsla();
  pintarMando();
  clearTimeout(irA.t);
  irA.t = setTimeout(esperar, 1400);
}
function paso(dir) {
  if (!nav.listo) return;
  if (!nav.adentro) { if (dir > 0) entrar(); return; }
  const sig = clamp(nav.i + dir, 1, PARADAS.length - 1);
  if (sig === nav.i) return;
  irA(sig);
}
function esperar() { $('[data-mando="adelante"]').classList.toggle('late', nav.adentro && nav.i <= 2); }

function pintarIsla() {
  const isla = $('[data-isla]');
  if (!isla.children.length) {
    isla.innerHTML = CAPITULOS.map(c => `<button class="isla__cap" type="button" data-cap="${c.id}" aria-label="${esc(c.nombre)}" data-tip="${esc(c.nombre)}">${ic(c.icono)}</button>`).join('');
    isla.addEventListener('click', e => { const b = e.target.closest('[data-cap]'); if (b) { irA(b.dataset.cap); } });
  }
  const actual = capDe(PARADAS[nav.i])?.id;
  $$('[data-cap]').forEach(b => { const a = b.dataset.cap === actual; b.classList.toggle('is-actual', a); b.toggleAttribute('aria-current', a); });
}
function pintarMando() {
  const sigParada = PARADAS[nav.i + 1], sig = sigParada && capDe(sigParada);
  const btn = $('[data-mando="adelante"]');
  btn.disabled = !sig;
  if (sig) {
    const nombre = esMomento(sigParada) ? `${MOMENTO[sigParada].nombre} · ${MOMENTO[sigParada].hora}` : PARADA[sigParada]?.[0] ?? sig.nombre;
    const icono = esMomento(sigParada) ? MOMENTO[sigParada].icono : PARADA[sigParada]?.[1] ?? sig.icono;
    $('.mando__icono use').setAttribute('href', `#i-${icono}`); btn.dataset.tip = nombre; btn.setAttribute('aria-label', `Siguiente: ${nombre}`);
  }
  $('[data-mando="atras"]').disabled = nav.i <= 1;
}
$('[data-mando="adelante"]').addEventListener('click', () => paso(1));
$('[data-mando="atras"]').addEventListener('click', () => paso(-1));
document.addEventListener('click', e => {
  const ir = e.target.closest('[data-ir]');
  if (ir) { irA(ir.dataset.ir); return; }
  if (e.target.closest('[data-entrar]')) entrar();
  if (e.target.closest('.logo')) { e.preventDefault(); irA(1); }
});
addEventListener('hashchange', () => { const i = PARADAS.indexOf(location.hash.slice(1)); if (i > 0 && nav.adentro) irA(i); });

/* ═══ pasala: el pase salta de una cosa a la otra hasta llegar al mate, y vuelve a empezar ═══ */
/* ═══ los reels de los capitanes: un solo teléfono que los pasa uno detrás del otro (sin sonido) ═══
   La barra de arriba avanza con el video (solo se escribe el transform, no se lee nada del DOM por cuadro).
   Un toque al teléfono pasa al siguiente. Con movimiento reducido queda la primera portada, quieta. */
const reels = (() => {
  const lista = PANTALLAS.capitanes.reels;
  let i = 0, barras = [], raf = 0;
  const video = () => $('[data-reel]');
  function cargar(k) {
    i = (k + lista.length) % lista.length;
    const r = lista[i], v = video();
    v.poster = `assets/reels/${r.id}.jpg`;
    v.src = `assets/reels/${r.id}.mp4`;
    $('[data-reel-titulo]').textContent = r.titulo;
    const a = $('[data-reel-cuenta]');
    a.href = `https://www.instagram.com/reel/${r.id}/`;
    a.innerHTML = `${ic('instagram')}@${esc(r.cuenta)}`;
    a.dataset.tip = 'Ver en Instagram';
    barras.forEach((b, n) => { b.style.transform = `scaleX(${n < i ? 1 : 0})`; });
  }
  function avance() {
    const v = video();
    if (v.duration) barras[i].style.transform = `scaleX(${Math.min(1, v.currentTime / v.duration)})`;
    raf = requestAnimationFrame(avance);
  }
  return {
    armar() {
      $('[data-avance]').innerHTML = lista.map(() => '<i><b></b></i>').join('');
      barras = $$('[data-avance] b');
      video().addEventListener('ended', () => { cargar(i + 1); video().play().catch(() => {}); });
      $('[data-telefono]').addEventListener('click', e => { if (e.target.closest('a')) return; cargar(i + 1); if (!REDUCIDO) video().play().catch(() => {}); });
      cargar(0);
    },
    empezar() { if (REDUCIDO) return; video().play().catch(() => {}); cancelAnimationFrame(raf); raf = requestAnimationFrame(avance); },
    parar() { video()?.pause(); cancelAnimationFrame(raf); },
  };
})();

const pases = (() => {
  let reloj = null, i = 0, puntos = null, tl = null;
  const salto = () => $('[data-salto]');
  const marcar = k => $$('[data-cosa]').forEach(c => c.classList.toggle('is-actual', +c.dataset.cosa === k));
  function medir() {
    const caja = $('[data-pases]').getBoundingClientRect();
    puntos = $$('[data-cosa]').map(c => { const r = c.firstElementChild.getBoundingClientRect(); return { x: r.left - caja.left + r.width / 2 - 7, y: r.top - caja.top - 10 }; });
  }
  function pasar() {
    const n = PANTALLAS.pasala.cosas.length, a = puntos[i], sig = (i + 1) % n, b = puntos[sig];
    const el = salto(), o = { t: 0 }, alto = 30;
    if (sig === 0) { i = 0; marcar(0); el.style.transform = `translate(${b.x}px,${b.y}px)`; reloj = setTimeout(pasar, 900); return; }
    tl = gsap.to(o, { t: 1, duration: .55, ease: 'power1.inOut', onUpdate: () => {
      const x = a.x + (b.x - a.x) * o.t, y = a.y + (b.y - a.y) * o.t - Math.sin(o.t * Math.PI) * alto;
      el.style.transform = `translate(${x}px,${y}px)`;
    }, onComplete: () => { i = sig; marcar(i); reloj = setTimeout(pasar, i === n - 1 ? 1800 : 520); } });
  }
  return {
    empezar() { medir(); i = 0; marcar(0); salto().style.transform = `translate(${puntos[0].x}px,${puntos[0].y}px)`; if (!REDUCIDO) reloj = setTimeout(pasar, 600); else marcar(PANTALLAS.pasala.cosas.length - 1); },
    parar() { clearTimeout(reloj); tl?.kill(); },
  };
})();

/* ═══ que no caiga: la pelota se juega de verdad. Cada toque la levanta; si toca la arena, vuelve a cero ═══ */
const juego = (() => {
  const caja = () => $('[data-juego]'), bola = () => $('[data-pelota]');
  let w = 0, h = 0, b = 58, piso = 0, raf = 0, antes = 0, toques = 0, record = 0;
  const e = { x: 0, y: 0, vx: 0, vy: 0, giro: 0, vg: 0, enJuego: false };
  const pintar = () => { bola().style.transform = `translate(${e.x}px,${e.y}px) rotate(${e.giro}deg)`; };
  const cuenta = () => { $('[data-toques]').textContent = toques; $('[data-record]').textContent = record; };
  // la cancha es el cuadro del dibujo de la red: el piso es la línea de arena (89 %) y la pelota no pasa los postes
  let izq = 0, der = 0, g = 1500;
  function medir() { const r = caja().getBoundingClientRect(); w = r.width; h = r.height; b = bola().offsetWidth; piso = h * .89 - b; izq = w * .1; der = w * .9 - b; g = Math.max(1500, h * 4.2); }
  function cuadro(t) {
    const dt = Math.min(.033, (t - antes) / 1000); antes = t;
    if (e.enJuego) {
      e.vy += g * dt; e.x += e.vx * dt; e.y += e.vy * dt; e.giro += e.vg * dt;
      if (e.x < izq) { e.x = izq; e.vx = Math.abs(e.vx) * .8; }
      if (e.x > der) { e.x = der; e.vx = -Math.abs(e.vx) * .8; }
      if (e.y < -b * .4) { e.y = -b * .4; e.vy = Math.abs(e.vy) * .3; }
      if (e.y >= piso) {
        e.y = piso; e.vy = -e.vy * .32; e.vx *= .6; e.vg *= .5;
        if (toques > 0) { record = Math.max(record, toques); toques = 0; cuenta(); caja().classList.add('is-cayo'); setTimeout(() => caja().classList.remove('is-cayo'), 700); }
        if (Math.abs(e.vy) < 60) { e.vy = 0; e.enJuego = false; }
      }
    } else {
      // quieta en la arena, con un leve balanceo que invita
      e.giro = Math.sin(t / 500) * 6;
    }
    pintar();
    raf = requestAnimationFrame(cuadro);
  }
  function golpe(px, py) {
    const cx = e.x + b / 2, cy = e.y + b / 2;
    if (Math.hypot(px - cx, py - cy) > b * 1.1) return;
    e.enJuego = true;
    e.vy = -Math.sqrt(2 * g * h * (.5 + Math.random() * .12));
    e.vx = clamp((cx - px) * 9 + (Math.random() - .5) * 260, -w * .7, w * .7);
    e.vg = e.vx * 1.4;
    toques++; cuenta();
  }
  addEventListener('pointerdown', ev => {
    if (PARADAS[nav.i] !== 'juegos' || !ev.target.closest('[data-juego]')) return;
    const r = caja().getBoundingClientRect();
    golpe(ev.clientX - r.left, ev.clientY - r.top);
  });
  return {
    medir,
    empezar() { medir(); Object.assign(e, { x: (w - b) / 2, y: piso, vx: 0, vy: 0, enJuego: false }); toques = 0; cuenta(); pintar(); if (!REDUCIDO) { antes = performance.now(); raf = requestAnimationFrame(cuadro); } },
    parar() { cancelAnimationFrame(raf); },
  };
})();

/* ═══ agua a 75°: el arco se llena y la cifra cuenta ═══ */
function contarGrados() {
  const o = { v: 0 }, cifra = $('[data-grados]');
  gsap.to(o, { v: PANTALLAS.agua.grados, duration: REDUCIDO ? 0 : 1.8, ease: 'power3.out', onUpdate: () => { cifra.textContent = Math.round(o.v); } });
}

/* gestos: rueda, trackpad y dedo (el algoritmo de la base: un chorro de eventos = un gesto) */
const nuevoGesto = (t, dir) => ({ t, dir, acum: 0, armado: true, hist: [], pico: 0, decayo: false, disparo: -1e9 });
const prom = (h, n) => { const v = h.slice(-n); return v.reduce((a, b) => a + b, 0) / v.length; };
let gesto = nuevoGesto(-1e9, 0);
function gestoDelta(dy, dedo) {
  if (!nav.listo) return;
  const ahora = performance.now(), dir = Math.sign(dy), m = Math.abs(dy);
  if (!dir) return;
  if (dir !== gesto.dir || (!dedo && ahora - gesto.t > 220)) gesto = nuevoGesto(ahora, dir);
  gesto.t = ahora;
  if (!dedo) {
    const h = gesto.hist; h.push(m); if (h.length > 50) h.shift();
    const ya = prom(h, 5); gesto.pico = Math.max(gesto.pico, ya);
    if (ya < gesto.pico * .55) gesto.decayo = true;
    if (!gesto.armado && gesto.decayo && h.length > 10 && ya > prom(h, 40) * 1.2 + .4 && ahora - gesto.disparo > 350) { gesto.armado = true; gesto.acum = 0; }
  }
  if (!gesto.armado) return;
  gesto.acum += m;
  if (gesto.acum > (dedo ? 36 : 12)) {
    Object.assign(gesto, { armado: false, decayo: false, pico: gesto.hist.length ? prom(gesto.hist, 5) : 0, disparo: ahora });
    paso(dir);
  }
}
function scrolleable(target, dy) {
  for (let n = target; n && n !== document.body; n = n.parentElement) {
    if (n.hasAttribute?.('data-scroll-libre') && n.scrollHeight > n.clientHeight + 2) {
      if ((dy > 0 && n.scrollTop + n.clientHeight < n.scrollHeight - 1) || (dy < 0 && n.scrollTop > 0)) return true;
      return 'tope';
    }
  }
  return false;
}
addEventListener('wheel', e => {
  const dy = e.deltaY * (e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? innerHeight : 1);
  const dx = e.deltaX * (e.deltaMode === 1 ? 16 : 1);
  if (scrolleable(e.target, dy) === true) return;
  e.preventDefault();
  if (Math.abs(dx) > Math.abs(dy)) return;
  gestoDelta(dy, false);
}, { passive: false });
let toque = null;
addEventListener('touchstart', e => {
  const t = e.touches[0];
  toque = { x: t.clientX, y: t.clientY, ly: t.clientY, eje: null };
  gesto = nuevoGesto(performance.now(), 0);
}, { passive: true });
addEventListener('touchmove', e => {
  if (!toque) return;
  const t = e.touches[0], dy = toque.ly - t.clientY;
  if (!toque.eje && Math.hypot(t.clientX - toque.x, t.clientY - toque.y) > 8) toque.eje = Math.abs(t.clientX - toque.x) > Math.abs(t.clientY - toque.y) ? 'x' : 'y';
  const s = scrolleable(e.target, dy);
  toque.ly = t.clientY;
  if (s === true) return;
  if (e.cancelable) e.preventDefault();
  if (s === 'tope' && Math.abs(t.clientY - toque.y) < 90) return;
  if (toque.eje !== 'y') return;
  gestoDelta(dy, true);
}, { passive: false });
addEventListener('touchend', () => { toque = null; }, { passive: true });

addEventListener('keydown', e => {
  if (e.metaKey || e.ctrlKey || e.altKey || !nav.listo) return;
  const enBoton = e.target.closest?.('button, a');
  if (['ArrowDown', 'PageDown'].includes(e.key) || (e.key === ' ' && !enBoton) || (e.key === 'Enter' && !nav.adentro && !enBoton)) { e.preventDefault(); paso(1); }
  else if (['ArrowUp', 'PageUp'].includes(e.key)) { e.preventDefault(); paso(-1); }
  else if (e.key === 'Home' && nav.adentro) { e.preventDefault(); irA(1); }
  else if (e.key === 'End' && nav.adentro) { e.preventDefault(); irA(PARADAS.length - 1); }
  else if (esMomento(PARADAS[nav.i]) && ['ArrowRight', 'ArrowLeft'].includes(e.key)) paso(e.key === 'ArrowRight' ? 1 : -1);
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
  const abajo = r.top < 70;
  tip.style.left = `${clamp(r.left + r.width / 2, 80, innerWidth - 80)}px`;
  tip.style.top = `${abajo ? r.bottom + 44 : r.top}px`;
  tip.classList.add('is-visible');
});
document.addEventListener('pointerout', e => { if (e.target.closest?.('[data-tip]') && !e.relatedTarget?.closest?.('[data-tip]')) ocultarTip(); });


/* ═══ la carga: real (fuentes, GSAP, el módulo de la cruz y su primer cuadro), como el rojo que llena la silueta ═══ */
const nivel = $('.carga__nivel');
let progreso = 0;
const avanzar = v => { progreso = Math.max(progreso, v); nivel.setAttribute('y', String(100 - progreso)); };
async function arrancar() {
  armar();
  armarBrillos();
  pintarIsla(); pintarMando();
  pintarFondo('portada');
  const t0 = performance.now();
  avanzar(8);
  await Promise.all([
    document.fonts.ready.then(() => { medirTitulos(); avanzar(30); }),
    new Promise(r => { if (window.gsap) r(); else addEventListener('load', r, { once: true }); }).then(() => avanzar(45)),
  ]);
  await cargarObjeto();
  avanzar(80);
  if (objeto) {
    objeto.poner(ancla('portada'));
    await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)));
  }
  avanzar(100);
  $('[data-carga-texto]').textContent = 'Listo';
  await new Promise(r => setTimeout(r, Math.max(0, (REDUCIDO ? 200 : 1300) - (performance.now() - t0))));
  document.body.classList.remove('is-cargando');
  document.body.classList.add('en-portada');
  nav.listo = true;
  if (PARADAS.indexOf(location.hash.slice(1)) > 0 || !objeto) llegar(true);
}
arrancar();

window.__deck = { irA, paso, entrar, nav, get objeto() { return objeto; }, PARADAS };
