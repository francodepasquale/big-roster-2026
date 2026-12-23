// BIG — Cami Yañez × Vidal. La carga, la portada (la fresa que se agarra y salta), la navegación (un gesto = un paso),
// el viaje de la fresa 3D entre las anclas de cada parada, los fondos, el maniquí del look y el teléfono de las
// referencias. Los datos y la estética están en datos.js; la fresa en objeto.js; el sonido en sonido.js.
import { MARCA, CONTACTO, IDEA, LOOK, REFERENCIAS, PIEZAS, CREADORA, CIERRE, GOLOSINA_POR_PARADA, COLORES_DEDOS, COLORES_POR_PARADA, PIEZAS_TEXTO } from './datos.js';
import { sprite, ICONOS } from './iconos.js';
import * as S from './sonido.js';
import { MODO_PDF, prepararBotonPdf, armarPdf } from './pdf.js';

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const REDUCIDO = matchMedia('(prefers-reduced-motion: reduce)').matches;
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
// los íconos van con sus trazos en línea (no <use>): así salen también en el PDF, que no resuelve <use>
const ic = (id, cls = 'i') => `<svg class="${cls}" viewBox="0 0 24 24" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round">${(ICONOS[id] || []).map(d => `<path d="${d}"/>`).join('')}</g></svg>`;
const vertical = () => innerWidth <= 760 || innerWidth / innerHeight < .8;

document.body.insertAdjacentHTML('afterbegin', sprite());
const E = MARCA.estetica;
for (const [k, v] of Object.entries({ '--m-fondo': E.fondo, '--m-primario': E.primario, '--m-secundario': E.secundario, '--m-suave': E.suave, '--m-verde-suave': E.verdeSuave, '--acento': E.acento, '--fresa': E.fresa, '--hoja': E.hoja }))
  document.documentElement.style.setProperty(k, v);

/* ═══ el recorrido ═══ */
const PARADAS = ['portada', 'idea', 'look', 'referencias', 'piezas', 'cami', 'hablamos'];
const CAPITULOS = [
  { id: 'idea', icono: 'idea', nombre: 'La idea' },
  { id: 'look', icono: 'pincel', nombre: 'De la golosina al look' },
  { id: 'referencias', icono: 'play', nombre: 'Las referencias' },
  { id: 'piezas', icono: 'video', nombre: 'Las piezas' },
  { id: 'cami', icono: 'creadores', nombre: 'Cami' },
  { id: 'hablamos', icono: 'coordinar', nombre: '¿Hablamos?' },
];
const nav = { i: 0, listo: false, adentro: false, moviendo: false };

/* ═══ formato de cifras (es-ES) ═══ */
const nf = (v, d = 0) => v.toLocaleString('es-ES', { minimumFractionDigits: d, maximumFractionDigits: d, useGrouping: true });
const K = n => n >= 1e6 ? `${nf(n / 1e6, 1)} M` : `${nf(Math.round(n / 1000))} K`;
const comunidad = CREADORA.redes.reduce((a, r) => a + r.seguidores, 0);
const totalPiezas = PIEZAS.reduce((a, p) => a + p.cantidad, 0);
const RED = { instagram: 'Instagram', tiktok: 'TikTok', youtube: 'YouTube' };

// la onda de Vidal: el trazado se copia dentro de cada forma de fondo (html-to-image, el del PDF, no resuelve <use>)
const ONDA = document.getElementById('onda').getAttribute('d');
$$('.onda use').forEach(u => u.outerHTML = `<path d="${ONDA}"/>`);

/* ═══ los dedos: la información en formas de golosina (la uña lleva el ícono). Se llenan una vez con los datos ═══ */
// un dedo: uña (ícono, cara o miniatura), título y bajada, y un dato al final. Gira y se corre un poco para que
// quede suelto, como golosinas sobre la mesa
const GIROS = [-2.2, 1.6, -1, 2.4, -1.8];
const CORRES = [0, 26, 8, 34, 14];
function dedo({ una, titulo, bajada = '', dato = '', i = 0, color, etiqueta = 'li', attrs = '', clase = '', paleta = COLORES_DEDOS }) {
  const c = color || paleta[i % paleta.length];
  return `<${etiqueta} class="dedo ${clase}" style="--d:${c};--r:${GIROS[i % GIROS.length]}deg;--x:${CORRES[i % CORRES.length]}px" ${attrs}>
    <span class="dedo__una">${una}</span>
    <span class="dedo__texto"><span class="dedo__titulo">${titulo}</span>${bajada ? `<span class="dedo__bajada">${bajada}</span>` : ''}</span>
    ${dato ? `<span class="dedo__dato">${dato}</span>` : ''}</${etiqueta}>`;
}
const caraCami = (t = 52) => `<span class="cara" style="--c:${E.fresa};--t:${t}px" data-tip="${esc(CREADORA.nombre)}|${esc(CREADORA.usuario)}"><span><img src="${esc(CREADORA.cara)}" alt=""></span></span>`;

function armarRecuadros() {
  $('[data-idea-titulo]').textContent = IDEA.titulo;
  $('[data-arbol]').innerHTML = `<img class="arbol__img" src="assets/img/golosinas/arbol-grande-rojo.webp" alt="Un arbolito de gominola de Vidal, decorado con bolitas de colores">` + IDEA.filas.map((f, i) => `<p class="guirnalda guirnalda--${i + 1}"><span class="guirnalda__icono">${ic(f.icono)}</span><span><b>${esc(f.titulo)}</b><small>${esc(f.bajada)}</small></span></p>`).join('');
  $('[data-idea-filas]').innerHTML = IDEA.filas.map((f, i) => dedo({ una: ic(f.icono), titulo: esc(f.titulo), bajada: esc(f.bajada), i })).join('');

  $('[data-look-titulo]').textContent = LOOK.titulo;
  $('[data-claves]').innerHTML = LOOK.claves.map((k, i) => dedo({ una: ic(k.icono), titulo: esc(k.titulo), bajada: esc(k.bajada), i, paleta: COLORES_POR_PARADA.look })).join('');
  $('[data-look-abierto]').outerHTML = dedo({ una: ic('coordinar'), titulo: esc(LOOK.abierto), i: 4, color: '#ffffff', etiqueta: 'p', clase: 'dedo--nota' });

  $('[data-refs]').innerHTML = REFERENCIAS.map((r, i) => dedo({
    una: `<img src="${esc(r.poster)}" alt="">`, titulo: esc(r.titulo), bajada: esc(r.bajada), dato: ic('play'), i: i + 1, paleta: COLORES_POR_PARADA.referencias,
    etiqueta: 'button', clase: 'dedo--miniatura', attrs: `type="button" role="tab" aria-selected="false" data-ref="${r.id}" data-i="${i}"`,
  })).join('');
  $('[data-pantalla-cara]').innerHTML = `${caraCami(32)}<span>${esc(CREADORA.usuario)}</span>`;

  // TikTok e Instagram van juntos en un solo dedo; el detalle de cada uno, al final
  $('[data-piezas]').innerHTML = dedo({
    una: `<span class="una-doble">${PIEZAS.map(p => ic(p.icono)).join('')}</span>`, titulo: esc(PIEZAS_TEXTO.titulo), bajada: esc(PIEZAS_TEXTO.bajada),
    dato: PIEZAS.map(p => `<span data-tip="${esc(p.titulo)}">${ic(p.icono)}× ${p.cantidad}</span>`).join(''), i: 3, paleta: COLORES_POR_PARADA.piezas,
  });

  $('[data-cami-titulo]').textContent = CREADORA.titulo;
  $('[data-cami-foto]').innerHTML = `<img src="${esc(CREADORA.foto)}" alt="${esc(CREADORA.nombre)}">`;
  $('[data-cami-perfil]').innerHTML = [
    dedo({ una: caraCami(48), titulo: esc(CREADORA.nombre), bajada: esc(CREADORA.usuario), dato: `${ic('pin')}${esc(CREADORA.lugar)}`, i: 3, clase: 'dedo--cara', paleta: COLORES_POR_PARADA.cami }),
    ...CREADORA.redes.map((r, k) => dedo({
      una: `<a href="${esc(r.link)}" target="_blank" rel="noopener" aria-label="${RED[r.red]}" data-tip="${RED[r.red]}|${esc(CREADORA.usuario)}">${ic(r.red)}</a>`,
      titulo: `<span class="cifra">${K(r.seguidores)}</span>`, bajada: `${K(r.vistas)} vistas medias · ${nf(r.interaccion, 1)} % de interacción`, i: k, paleta: COLORES_POR_PARADA.cami,
    })),
    dedo({ una: ic('chispas'), titulo: esc(CREADORA.rubro), i: 2, paleta: COLORES_POR_PARADA.cami }),
  ].join('');

  $('[data-cierre-titulo]').textContent = CIERRE.titulo;
  $('[data-cierre-filas]').innerHTML = [
    dedo({ una: caraCami(48), titulo: `${esc(CREADORA.nombre)} × ${esc(MARCA.nombre)}`, bajada: esc(IDEA.titulo), dato: `${K(comunidad)} ${ic('creadores')}`, i: 0, clase: 'dedo--cara' }),
    dedo({ una: ic('video'), titulo: `${totalPiezas} piezas`, dato: PIEZAS.map(p => `<span data-tip="${esc(p.titulo)}">${ic(p.icono)}</span>`).join(''), i: 1 }),
    dedo({ una: `<a href="mailto:${esc(CONTACTO.mail)}" aria-label="Mail">${ic('mail')}</a>`, titulo: esc(CONTACTO.nombre), bajada: esc(CONTACTO.mail), i: 2 }),
    dedo({ una: `<a href="tel:+34${CONTACTO.telefono.replace(/\s/g, '')}" aria-label="Teléfono">${ic('celular')}</a>`, titulo: `<span class="cifra">${esc(CONTACTO.telefono)}</span>`, i: 3 }),
  ].join('');
  const cuerpo = `Hola, Julieta. Hemos visto la propuesta de ${CREADORA.nombre} para ${MARCA.nombre}. ¿Hablamos?`;
  $('[data-mail]').dataset.tip = CONTACTO.mail;
  $('[data-mail]').href = `mailto:${CONTACTO.mail}?subject=${encodeURIComponent(CONTACTO.asunto)}&body=${encodeURIComponent(cuerpo)}`;
}

// los fondos, llenos de golosinas por todos lados: fresas de gominola en los verdes, y arbolitos de gominola con
// bolitas de colores en los demás (fotos de las mismas golosinas 3D del deck, en assets/img/golosinas).
// Posiciones fijas, con semilla
const FONDO_MEZCLA = ['arbol-verde-1', 'arbol-verde-2', 'arbol-rojo-1', 'arbol-rojo-2', 'arbol-verde-1', 'bola-rosa-1', 'bola-morada-1', 'bola-verde-1'];
function armarGomitas() {
  let s = 11; const azar = () => (s = (s * 16807) % 2147483647) / 2147483647;
  $$('[data-gomitas]').forEach(caja => {
    const fresas = caja.dataset.gomitas === 'fresas', piezas = [];
    for (let fila = 0; fila < 6; fila++) for (let col = 0; col < 9; col++) {
      const n = FONDO_MEZCLA[azar() * FONDO_MEZCLA.length | 0], bola = n.startsWith('bola');
      const x = (col + .15 + azar() * .7) / 9 * 100, y = (fila + .1 + azar() * .8) / 6 * 100;
      const t = fresas ? 38 + azar() * 70 : bola ? 22 + azar() * 22 : 50 + azar() * 60, r = azar() * 70 - 35;
      const src = fresas ? 'assets/img/fresa.png' : `assets/img/golosinas/${n}.webp`;
      piezas.push(`<img src="${src}" alt="" style="left:${x}%;top:${y}%;width:${t.toFixed(0)}px;--r:${r.toFixed(0)}deg;--f:${(azar() * 6).toFixed(2)}s">`);
    }
    caja.innerHTML = piezas.join('');
  });
}

/* ── las referencias: el vídeo elegido en el teléfono; la barra de arriba sigue su avance ── */
let refActual = 0;
const video = () => $('[data-video]');
function elegirRef(i, { sonar = true } = {}) {
  refActual = (i + REFERENCIAS.length) % REFERENCIAS.length;
  const r = REFERENCIAS[refActual], v = video();
  if (!v) return;
  $$('[data-ref]').forEach(b => b.setAttribute('aria-selected', String(+b.dataset.i === refActual)));
  $('[data-avance]').innerHTML = REFERENCIAS.map((_, k) => `<i><b style="transform:scaleX(${k < refActual ? 1 : 0})"></b></i>`).join('');
  if (!v.src.endsWith(r.video)) { v.poster = r.poster; v.src = r.video; }
  if (!MODO_PDF) v.play().catch(() => {});
  if (sonar) S.sonar('deslizar', 1);
}
function seguirVideo() {
  const v = video(), b = $$('[data-avance] b')[refActual];
  if (b && v.duration) b.style.transform = `scaleX(${v.currentTime / v.duration})`;
}
function pararVideo() { const v = video(); if (!v?.pause) return; v.pause(); v.muted = true; $('[data-audio]').classList.remove('is-activo'); }

/* ═══ el objeto 3D ═══ */
let objeto = null;
async function cargarObjeto() {
  try {
    const prueba = document.createElement('canvas');
    if (!(prueba.getContext('webgl2') || prueba.getContext('webgl'))) throw new Error('sin webgl');
    const { crearObjeto } = await import('./objeto.js');
    objeto = crearObjeto($('.objeto'), { color: E.fresa, hoja: E.hoja, tinta: E.secundario, marca: MARCA.nombre, reducido: REDUCIDO, guardarCuadro: MODO_PDF });
  } catch (e) {
    console.warn('Sin 3D:', e.message);
    document.body.classList.add('sin-webgl');
  }
}

const ancla = nombre => $(`.capa[data-capa="${nombre}"] [data-ancla]`).getBoundingClientRect();
addEventListener('resize', () => { if (objeto && nav.listo) objeto.poner(ancla(PARADAS[nav.i])); });

/* ═══ los fondos: se cruzan al cambiar de parada ═══ */
function pintarFondo(nombre) {
  $$('[data-fondo]').forEach(f => f.classList.toggle('is-vivo', f.dataset.fondo === nombre));
}

/* ═══ la portada: el objeto y las gotas de la marca. Sin texto ═══
   El objeto se agarra y se gira con inercia; las gotas se corren del puntero. Un toque al objeto, un gesto, ↓ o Enter
   lo destapan: la tapa salta, las gotas estallan y el color de la idea se abre en círculo desde el objeto. */
const gotas = [];
function armarGotas() {
  const colores = [E.fresa, '#ffffff', E.suave, E.acento, '#ffffff', E.verdeSuave];
  const caja = $('[data-gotas]');
  for (let i = 0; i < 14; i++) {
    const el = document.createElement('i');
    el.className = 'gota';
    const t = 18 + ((i * 37) % 90);
    const ang = i / 14 * Math.PI * 2 + .4, rad = .3 + ((i * 13) % 10) / 40;
    el.style.cssText = i % 3 === 0 ? `width:${t * 1.3}px;height:${t * 1.7}px;background:url(assets/img/fresa.png) center/contain no-repeat;border-radius:0` : `width:${t}px;height:${t}px;background:${colores[i % colores.length]}`;
    caja.append(el);
    gotas.push({ el, t, bx: .5 + Math.cos(ang) * rad * (innerHeight / innerWidth) * 1.25, by: .5 + Math.sin(ang) * rad, x: 0, y: 0, f: Math.random() * 6 });
  }
}
const puntero = { x: -1e4, y: -1e4 };
function moverGotas(t) {
  for (const g of gotas) {
    let x = g.bx * innerWidth + Math.sin(t * .6 + g.f) * 10, y = g.by * innerHeight + Math.cos(t * .5 + g.f) * 12;
    const dx = x - puntero.x, dy = y - puntero.y, d = Math.hypot(dx, dy);
    if (d < 180 && !REDUCIDO) { const k = (180 - d) / 180 * 60; x += dx / d * k; y += dy / d * k; }
    g.x += (x - g.x) * .12; g.y += (y - g.y) * .12;
    g.el.style.transform = `translate(${g.x - g.t / 2}px,${g.y - g.t / 2}px)`;
  }
}
(function bucleGotas() { if (!nav.adentro && !document.hidden) moverGotas(performance.now() / 1000); if (!nav.adentro) requestAnimationFrame(bucleGotas); })();

// agarrar y girar el objeto (en todas las paradas; en la portada, un toque lo destapa)
let agarre = null;
addEventListener('pointerdown', e => {
  if (!objeto || !nav.listo || e.target.closest('button, a, .zona, .barra, .mando, .telefono')) return;
  if (!objeto.tocado(e.clientX, e.clientY)) return;
  agarre = { id: e.pointerId, x: e.clientX, lx: e.clientX, t: performance.now(), lt: performance.now(), v: 0, movio: false };
  document.body.classList.add('agarrando');
  S.sonar('agarrar');
});
addEventListener('pointermove', e => {
  puntero.x = e.clientX; puntero.y = e.clientY;
  if (agarre && e.pointerId === agarre.id) {
    const ahora = performance.now(), dx = e.clientX - agarre.lx;
    agarre.movio ||= Math.abs(e.clientX - agarre.x) > 6;
    objeto.arrastrar(dx);
    agarre.v = dx / Math.max(1, ahora - agarre.lt) * 1000 / Math.max(80, objeto.rectPantalla().alto * .25);
    agarre.lx = e.clientX; agarre.lt = ahora;
    return;
  }
  if (!objeto || !nav.listo) return;
  const sobre = objeto.tocado(e.clientX, e.clientY);
  if (sobre !== moverSobre.ultimo) { objeto.sobre(sobre); document.body.classList.toggle('sobre-objeto', sobre); moverSobre.ultimo = sobre; if (sobre) S.sonar('sobre'); }
}, { passive: true });
const moverSobre = { ultimo: false };
addEventListener('pointerup', e => {
  if (!agarre || e.pointerId !== agarre.id) return;
  const toque = !agarre.movio && performance.now() - agarre.t < 350;
  objeto.soltar(performance.now() - agarre.lt > 90 ? 0 : agarre.v);
  agarre = null;
  document.body.classList.remove('agarrando');
  if (toque) { if (!nav.adentro) destapar(); else { objeto.destapar(); S.sonar('destapar'); } }
  else S.sonar('soltar');
});

function destapar() {
  if (nav.adentro || !nav.listo) return;
  nav.adentro = true;
  if (!objeto || REDUCIDO) { llegar(true); return; }
  S.sonar('destapar');
  objeto.destapar();
  // las gotas estallan desde el objeto y el color de la idea se abre en círculo
  const { cx, cy, alto } = objeto.rectPantalla();
  const caja = $('[data-estallido]');
  for (let i = 0; i < 22; i++) {
    const el = document.createElement('i'), t = 8 + Math.random() * 26, a = Math.random() * Math.PI * 2, d = 120 + Math.random() * Math.max(innerWidth, innerHeight) * .45;
    el.style.cssText = `width:${t}px;height:${t}px;background:${[E.fresa, E.suave, '#fff', E.acento, E.verdeSuave][i % 5]}`;
    caja.append(el);
    gsap.fromTo(el, { x: cx - t / 2, y: cy - alto * .42 - t / 2, scale: .2 }, { x: cx - t / 2 + Math.cos(a) * d, y: cy - alto * .42 - t / 2 + Math.sin(a) * d - 60, scale: 1, opacity: 0, duration: 1.1 + Math.random() * .6, ease: 'power3.out', delay: .15, onComplete: () => el.remove() });
  }
  gotas.forEach(g => gsap.to(g.el, { scale: 0, duration: .5, ease: 'back.in(2)', delay: Math.random() * .2 }));
  const revela = $('.revela');
  gsap.set(revela, { visibility: 'visible', clipPath: `circle(0px at ${cx}px ${cy}px)` });
  gsap.to(revela, { clipPath: `circle(${Math.hypot(innerWidth, innerHeight)}px at ${cx}px ${cy}px)`, duration: 1.3, delay: .45, ease: 'power3.in', onComplete: () => { pintarFondo(PARADAS[nav.i]); gsap.set(revela, { visibility: 'hidden' }); } });
  setTimeout(() => llegar(false), 900);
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
  nav.i = i;
  const nombre = PARADAS[i];
  document.body.dataset.parada = nombre;
  history.replaceState(null, '', `#${nombre}`);
  // el objeto viaja al ancla de la parada; el fondo se cruza
  pintarFondo(nombre);
  if (objeto) {
    if (corte) { objeto.poner(ancla(nombre)); objeto.golosina(GOLOSINA_POR_PARADA[nombre]); }
    else objeto.ir(ancla(nombre), { dur: 1.5, vueltas: Math.abs(i - desde) > 1 ? 2 : 1, arco: vertical() ? .25 : .45, golosina: GOLOSINA_POR_PARADA[nombre] });
    objeto.estado.auto = nombre === 'idea' || nombre === 'hablamos' ? .7 : .35;
  }
  const demora = corte ? .35 : .7;
  $$('.capa').forEach(c => {
    const viva = c.dataset.capa === nombre;
    c.classList.toggle('is-viva', viva);
    gsap.to(c, { autoAlpha: viva ? 1 : 0, duration: REDUCIDO ? 0 : viva ? .6 : .28, delay: viva ? demora : 0, ease: 'power2.out', overwrite: true });
    if (viva && !REDUCIDO) gsap.fromTo($$('.zona > .dedo, .dedos > .dedo, .zona__pie, .arbol__img, .guirnalda', c), { y: 34, scale: .7, autoAlpha: 0 }, { y: 0, scale: 1, autoAlpha: 1, duration: .7, delay: demora, stagger: .07, ease: 'back.out(1.7)', clearProps: 'transform', overwrite: true });
  });
  if (nombre === 'referencias') setTimeout(() => elegirRef(refActual, { sonar: false }), demora * 600);
  else pararVideo();
  S.ambiente(nombre === 'hablamos' ? .9 : 1);
  pintarIsla();
  pintarMando();
  nav.moviendo = true;
  clearTimeout(irA.t);
  irA.t = setTimeout(() => { nav.moviendo = false; esperar(); }, 1400);
}
function paso(dir) {
  if (!nav.listo) return;
  if (!nav.adentro) { if (dir > 0) destapar(); return; }
  const sig = clamp(nav.i + dir, 1, PARADAS.length - 1);
  if (sig === nav.i) return;
  S.sonar('paso', dir);
  irA(sig);
}
// cuando el deck espera un gesto, el botón de adelante late suave (solo al principio)
function esperar() {
  $('[data-mando="adelante"]').classList.toggle('late', nav.adentro && nav.i <= 2);
}

/* la isla (los capítulos) y el mando (atrás y adelante, con el ícono del que viene) */
function pintarIsla() {
  const isla = $('[data-isla]');
  if (!isla.children.length) {
    isla.innerHTML = CAPITULOS.map(c => `<button class="isla__cap" type="button" data-cap="${c.id}" aria-label="${esc(c.nombre)}" data-tip="${esc(c.nombre)}">${ic(c.icono)}</button>`).join('');
    isla.addEventListener('click', e => { const b = e.target.closest('[data-cap]'); if (b) { S.sonar('tic'); irA(b.dataset.cap); } });
  }
  $$('[data-cap]').forEach(b => { const a = b.dataset.cap === PARADAS[nav.i]; b.classList.toggle('is-actual', a); b.toggleAttribute('aria-current', a); });
}
function pintarMando() {
  const sig = CAPITULOS.find(c => c.id === PARADAS[nav.i + 1]);
  const btn = $('[data-mando="adelante"]');
  btn.disabled = !sig;
  if (sig) { $('.mando__icono use').setAttribute('href', `#i-${sig.icono}`); btn.dataset.tip = sig.nombre; btn.setAttribute('aria-label', `Siguiente: ${sig.nombre}`); }
  $('[data-mando="atras"]').disabled = nav.i <= 1;
}
$('[data-mando="adelante"]').addEventListener('click', () => paso(1));
$('[data-mando="atras"]').addEventListener('click', () => paso(-1));
document.addEventListener('click', e => {
  const ir = e.target.closest('[data-ir]');
  if (ir) { S.sonar('paso', 1); irA(ir.dataset.ir); return; }
  const ref = e.target.closest('[data-ref]');
  if (ref) { elegirRef(+ref.dataset.i); return; }
  if (e.target.closest('[data-audio]')) { const v = video(); v.muted = !v.muted; if (!v.muted) v.play().catch(() => {}); e.target.closest('[data-audio]').classList.toggle('is-activo', !v.muted); return; }
  if (e.target.closest('[data-destapar]')) destapar();
  if (e.target.closest('.logo')) { e.preventDefault(); S.sonar('tic'); irA(1); }
});
addEventListener('hashchange', () => { const i = PARADAS.indexOf(location.hash.slice(1)); if (i > 0 && nav.adentro) irA(i); });

/* gestos: rueda, trackpad y dedo (el algoritmo afinado en L'Oréal: un chorro de eventos = un gesto) */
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
// ¿el gesto cae sobre algo que scrollea por su cuenta (un panel con más filas de las que entran)?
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
// en el dedo se cancela solo el touchmove: cancelar el touchstart anula los toques (botones, caras, objetos del set)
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

/* teclado */
addEventListener('keydown', e => {
  if (e.metaKey || e.ctrlKey || e.altKey || !nav.listo) return;
  const enBoton = e.target.closest?.('button, a');
  if (['ArrowDown', 'PageDown'].includes(e.key) || (e.key === ' ' && !enBoton) || (e.key === 'Enter' && !nav.adentro && !enBoton)) { e.preventDefault(); paso(1); }
  else if (['ArrowUp', 'PageUp'].includes(e.key)) { e.preventDefault(); paso(-1); }
  else if (e.key === 'Home' && nav.adentro) { e.preventDefault(); irA(1); }
  else if (e.key === 'End' && nav.adentro) { e.preventDefault(); irA(PARADAS.length - 1); }
  else if (PARADAS[nav.i] === 'referencias' && ['ArrowRight', 'ArrowLeft'].includes(e.key)) elegirRef(refActual + (e.key === 'ArrowRight' ? 1 : -1));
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

/* el botón de sonido */
function pintarSonido() {
  document.body.classList.toggle('sin-sonido', !S.sonidoPrendido());
  document.body.classList.toggle('sonido-bloqueado', S.sonidoBloqueado());
  $('.sonido').setAttribute('aria-pressed', String(S.sonidoPrendido()));
}
S.avisarCambios(pintarSonido);
$('.sonido').addEventListener('click', () => { S.alternarSonido(); pintarSonido(); });

/* ═══ la carga: real (fuentes, el módulo del objeto y su primer cuadro), dibujada como el nivel de la silueta ═══ */
const nivel = $('.carga__nivel');
let progreso = 0;
const avanzar = v => { progreso = Math.max(progreso, v); nivel.setAttribute('y', String(130 - progreso * 1.3)); };
async function arrancar() {
  if (MODO_PDF) document.body.classList.add('is-pdf');
  armarRecuadros();
  armarGotas();
  armarGomitas();
  if (!MODO_PDF) video().addEventListener('timeupdate', seguirVideo);
  pintarIsla(); pintarMando(); pintarSonido();
  pintarFondo('portada');
  const t0 = performance.now();
  avanzar(8);
  await Promise.all([
    document.fonts.ready.then(() => avanzar(30)),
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
  if (!MODO_PDF) await new Promise(r => setTimeout(r, Math.max(0, (REDUCIDO ? 200 : 1300) - (performance.now() - t0))));
  document.body.classList.remove('is-cargando');
  document.body.classList.add('en-portada');
  nav.listo = true;
  // un link directo a un capítulo (o sin 3D) saltea la portada
  if (PARADAS.indexOf(location.hash.slice(1)) > 0 || !objeto || MODO_PDF) llegar(true);
  // en el marco oculto del botón «Descargar en PDF»: recorre las paradas y arma el PDF (ver pdf.js)
  if (MODO_PDF) await prepararPdf();
  if (MODO_PDF) armarPdf(window.__deck, { titulo: `${CREADORA.nombre} × ${MARCA.nombre}` });
}
// en el marco del PDF: el vídeo pasa a ser su foto fija (html-to-image no dibuja vídeos)
async function prepararPdf() {
  const r = REFERENCIAS[0];
  $('[data-video]').outerHTML = `<img class="telefono__video" src="${r.poster}" alt="">`;
}
/* el botón «Descargar en PDF»: el PDF sale siempre de la versión publicada */
prepararBotonPdf($('[data-pdf]'), { archivo: `Cami Yañez x Vidal - BIG` });
arrancar();

// para revisar desde la consola o las pruebas, y para el PDF (pdf.js): resumenPdf deja una parada en su versión
// resumida (la referencia como foto fija)
const resumenPdf = {
  referencias: () => { const v = $('[data-video]'); if (v) { v.pause(); v.outerHTML = `<img class="telefono__video" src="${REFERENCIAS[refActual].poster}" alt="">`; } },
};
window.__deck = { irA, paso, destapar, nav, get objeto() { return objeto; }, PARADAS, resumenPdf, frentePdf: 0 };
