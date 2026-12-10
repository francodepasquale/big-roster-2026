// Swiss Medical × BIG · Entrená tranquilo. Sobre el deck base de BIG: la carga (una línea fina; después entra la mancuerna),
// la portada (la mancuerna se agarra, se gira y un toque la levanta), la navegación (un gesto = un paso), el viaje de la
// mancuerna 3D entre las anclas de cada parada, los fondos con los cuadrados del logo y los recuadros.
// Los datos están en datos.js; la mancuerna en objeto.js; el PDF en pdf.js. Sin sonido (pedido del 3/12/2026).
import { MARCA, CONTACTO, IDEA, EPISODIO, PRODUCTOS, CREADORES, PORQUE, ENTREGABLES, CIERRE, GIGANTES } from './datos.js';
import { sprite } from './iconos.js';
import { MODO_PDF, armarPdf } from './pdf.js';

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const REDUCIDO = matchMedia('(prefers-reduced-motion: reduce)').matches;
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const ic = (id, cls = 'i') => `<svg class="${cls}" aria-hidden="true"><use href="#i-${id}"/></svg>`;
const vertical = () => innerWidth <= 760 || innerWidth / innerHeight < .8;

document.body.insertAdjacentHTML('afterbegin', sprite());
const E = MARCA.estetica;
for (const [k, v] of Object.entries({ '--m-fondo': E.fondo, '--m-primario': E.primario, '--m-secundario': E.secundario, '--m-suave': E.suave, '--m-hondo': E.hondo, '--acento': E.acento }))
  document.documentElement.style.setProperty(k, v);

/* ═══ el recorrido ═══ */
// «Qué incluye y cuándo» se sacó el 10/12/2026 (pedido de Tomás); enero pasó al cierre
const PARADAS = ['portada', 'idea', 'episodio', 'productos', 'creadores', 'porque', 'hablamos'];
const CAPITULOS = [
  { id: 'idea', icono: 'idea', nombre: 'La idea' },
  { id: 'episodio', icono: 'video', nombre: 'Así es un episodio' },
  { id: 'productos', icono: 'escudo', nombre: 'Qué comunicamos' },
  { id: 'creadores', icono: 'creadores', nombre: 'Los creadores' },
  { id: 'porque', icono: 'medalla', nombre: 'Por qué Swiss' },
  { id: 'hablamos', icono: 'coordinar', nombre: '¿Arrancamos?' },
];
const nav = { i: 0, listo: false, adentro: false, moviendo: false };

/* ═══ cifras (es-AR) ═══ */
const nf = (v, d = 0) => v.toLocaleString('es-AR', { minimumFractionDigits: d, maximumFractionDigits: d });
const miles = k => k >= 1000 ? `${nf(k / 1000, 1).replace(/,0$/, '')} M` : `${nf(k, k % 1 ? 1 : 0)} K`;
// la comunidad total, en un solo lugar: la suma de las redes con cifra (12,6 M), que el equipo redondea a «+12 M»
const comunidad = CREADORES.reduce((a, c) => a + Object.values(c.redes).reduce((x, y) => x + (y || 0), 0), 0);
const COMUNIDAD = `+${Math.floor(comunidad / 1000)} M`;
const porId = Object.fromEntries(CREADORES.map(c => [c.id, c]));
const RED = { instagram: 'Instagram', tiktok: 'TikTok', youtube: 'YouTube', twitch: 'Twitch' };
const caraHTML = (c, { boton = false, i = 0, t = '' } = {}) => {
  const dentro = c.foto ? `<img src="${esc(c.foto)}" alt="" style="object-position:${c.foco || '50% 20%'}">` : esc(c.nombre.split(' ').map(p => p[0]).join('').slice(0, 2));
  return boton
    ? `<button class="cara" type="button" role="tab" style="--c:${c.c}" data-cara="${c.id}" data-i="${i}" aria-selected="false" aria-label="${esc(c.nombre)}" data-tip="${esc(c.nombre)}|${esc(c.rol)}"><span>${dentro}</span></button>`
    : `<span class="cara" style="--c:${c.c}" data-tip="${esc(t || c.nombre)}" aria-label="${esc(c.nombre)}"><span>${dentro}</span></span>`;
};

/* ═══ los títulos gigantes: detrás de la mancuerna y de los teléfonos; cada uno se ajusta al ancho que tiene ═══ */
function armarGigantes() {
  $$('[data-gigante]').forEach(el => { el.innerHTML = (GIGANTES[el.dataset.gigante] || []).map(l => `<span>${esc(l)}</span>`).join(''); });
}
function ajustarGigantes() {
  // la escala de la interfaz (--z en styles.css): 1 en 1440×880; crece en pantallas grandes, nunca baja de .92
  const z = vertical() ? 1 : Math.min(1.4, Math.max(.92, Math.min(innerWidth / 1440, innerHeight / 880)));
  document.documentElement.style.setProperty('--z', z.toFixed(3));
  $$('[data-gigante]').forEach(el => {
    el.style.fontSize = '100px';
    const ancho = el.clientWidth, mayor = Math.max(...$$('span', el).map(sp => sp.scrollWidth), 1);
    const tope = innerHeight * (vertical() ? .085 : el.dataset.gigante === 'idea' ? .2 : .15);
    el.style.fontSize = `${Math.min(tope, 100 * ancho / mayor * .98)}px`;
    // dónde termina el título del episodio: el teléfono arranca debajo (10/12, tapaba el «después»)
    if (el.dataset.gigante === 'episodio') document.documentElement.style.setProperty('--tope-episodio', `${el.offsetTop + el.offsetHeight}px`);
    // y en cada parada, el 3D nunca arranca encima de su título (--tope en la capa, lo usa .ancla)
    $(`.capa[data-capa="${el.dataset.gigante}"]`)?.style.setProperty('--tope', `${el.offsetTop + el.offsetHeight}px`);
  });
}
addEventListener('resize', ajustarGigantes);

/* ═══ los recuadros: se llenan una vez con los datos ═══ */
function armarRecuadros() {
  armarGigantes();
  $('[data-chip-comunidad]').innerHTML = `<span class="chip-dato__cifra">${COMUNIDAD}</span><span class="chip-dato__pie"><span class="caras caras--apiladas">${CREADORES.map(c => caraHTML(c)).join('')}</span>de comunidad</span>`;
  // la idea: el insight en tinta y las dos protecciones en dos tarjetas
  const [insight, tecnica, swiss] = IDEA.filas;
  $('[data-idea-titulo]').textContent = IDEA.titulo;
  $('[data-idea-insight]').innerHTML = `<span class="insight">${ic(insight.icono)}<span><b>${esc(insight.titulo)}.</b>${insight.bajada ? ' ' + esc(insight.bajada) : ''}</span></span>`;
  $('[data-idea-capas]').innerHTML = [tecnica, swiss].map((f, i) => `
    <div class="tarjeta${i ? ' tarjeta--roja' : ''}"><span class="icono-caja">${ic(f.icono)}</span>
      <span class="tarjeta__titulo">${esc(f.titulo)}</span><span class="tarjeta__texto">${esc(f.bajada)}</span></div>`).join('');

  // el episodio: la línea de los cinco momentos
  $('[data-momentos]').innerHTML = `<span class="linea__riel"><i data-linea-avance></i></span>` + EPISODIO.map((m, i) => `
    <button class="linea__paso${m.pantalla === 'swiss' ? ' linea__paso--swiss' : ''}" type="button" role="tab" aria-selected="false" data-momento="${i}" aria-label="${esc(m.titulo)}" data-tip="${esc(m.titulo)}">${ic(m.icono)}</button>`).join('');

  // los creadores: cuatro teléfonos con su reel real
  $('[data-reels]').innerHTML = CREADORES.map((c, i) => `
    <button class="reel" type="button" role="tab" aria-selected="false" data-cara="${c.id}" data-i="${i}" aria-label="${esc(c.nombre)}" style="--c:${c.c}">
      <span class="reel__telefono"><span class="reel__pantalla">
        <img src="${esc(c.reel.img)}" alt="">
        ${MODO_PDF ? '' : `<video muted loop playsinline preload="none" poster="${esc(c.reel.img)}" data-video="${i}"><source src="${esc(c.reel.video)}" type="video/mp4"></video>`}
        <span class="reel__vistas">${ic('play')}${esc(c.reel.vistas)}</span>
      </span></span>
      <span class="reel__nombre">${caraHTML(c, { t: c.nombre })}<span><b>${esc(c.nombre)}</b>${esc(c.rol)}</span></span>
    </button>`).join('');
  // (la cifra de comunidad ya está en la idea: acá no se repite)

  // por qué Swiss: seis tarjetas
  $('[data-porque-titulo]').textContent = PORQUE.titulo;
  $('[data-porque-filas]').innerHTML = PORQUE.filas.map(f => `
    <div class="tarjeta tarjeta--chica"><span class="icono-caja">${ic(f.icono)}</span>
      <span class="tarjeta__titulo">${esc(f.titulo)}</span></div>`).join(''); // 10/12: solo títulos


  // el cierre
  $('[data-cierre-titulo]').textContent = CIERRE.titulo;
  $('[data-cierre-bajada]').textContent = CIERRE.bajada;
  const episodios = ENTREGABLES.filas[0];
  // el cierre no vuelve a resumir el deck: los cuatro creadores y Swity, listos para arrancar
  $('[data-cierre-filas]').innerHTML = `
    <li class="fila"><span class="icono-caja">${ic('calendario')}</span><span><span class="fila__titulo">${esc(ENTREGABLES.cuando.titulo)}</span><span class="fila__bajada">${esc(ENTREGABLES.cuando.bajada)}</span></span></li>
    <li class="fila fila--cierre"><span class="caras caras--cierre">${CREADORES.map(c => caraHTML(c)).join('')}</span><span class="swity" data-tip="Swity|${esc(CIERRE.swity.frase)}"><img src="${esc(CIERRE.swity.img)}" alt="Swity, la mascota de Swiss Medical"></span></li>`;
  const cuerpo = `Hola, BIG. Vimos «${MARCA.campana}» para ${MARCA.nombre}: ${CREADORES.length} creadores y ${ENTREGABLES.filas[0].num} episodios colaborativos para enero. ¿Hablamos?`;
  $('[data-mail]').dataset.tip = CONTACTO.mail;
  $('[data-mail]').href = `mailto:${CONTACTO.mail}?subject=${encodeURIComponent(CONTACTO.asunto)}&body=${encodeURIComponent(cuerpo)}`;
}

/* ── el episodio: los cinco momentos pasan solos en el teléfono; al lado, el momento en grande ── */
let momentoActual = 0, relojMomentos = null;
const DUR_MOMENTO = 3800;
function elegirMomento(i, { sonar = true } = {}) {
  momentoActual = (i + EPISODIO.length) % EPISODIO.length;
  const m = EPISODIO[momentoActual];
  $$('[data-momento]').forEach(b => { const k = +b.dataset.momento; b.setAttribute('aria-selected', String(k === momentoActual)); b.classList.toggle('is-hecho', k < momentoActual); });
  $('[data-linea-avance]').style.transform = `scaleX(${momentoActual / (EPISODIO.length - 1)})`;
  const g = $('[data-momento-grande]');
  g.classList.toggle('momento--swiss', m.pantalla === 'swiss');
  g.innerHTML = `<span class="icono-caja">${ic(m.icono)}</span><span class="momento__titulo">${esc(m.titulo)}</span>`; // la línea la dice el teléfono: acá va solo el nombre del momento
  pintarPantalla(m);
  if (objeto && PARADAS[nav.i] === 'episodio') { if (MODO_PDF) Object.assign(objeto.estado, { reps: 0, cae: 0, colchon: momentoActual >= 3 ? 1 : 0 }); else objeto.momento(momentoActual); }
  if (!REDUCIDO && !MODO_PDF) gsap.fromTo(g.children, { y: 10, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: .45, stagger: .06, ease: 'power2.out' });
  clearTimeout(relojMomentos);
  if (PARADAS[nav.i] === 'episodio' && !MODO_PDF) relojMomentos = setTimeout(() => elegirMomento(momentoActual + 1, { sonar: false }), DUR_MOMENTO);
}
// el teléfono del episodio pasa el reel real de cada creador (en el PDF, su cuadro fijo)
const fondoReel = c => {
  const foco = `style="object-position:${c.reel.foco || '50% 50%'}"`;
  return MODO_PDF || REDUCIDO
    ? `<img src="${esc(c.reel.img)}" alt="" ${foco}>`
    : `<video src="${esc(c.reel.video)}" data-desde="${c.reel.desde || 0}" poster="${esc(c.reel.img)}" muted autoplay loop playsinline preload="auto" ${foco}></video>`;
};
function pintarPantalla(m) {
  const capa = $('[data-pantalla-capa]');
  const c = m.creador ? porId[m.creador] : null;
  if (m.pantalla === 'foto') {
    capa.className = 'pantalla pantalla--foto';
    capa.innerHTML = `${fondoReel(c)}<span class="pantalla__usuario">${caraHTML(c)}${esc(c.usuario)}</span><span class="pantalla__linea">${esc(m.linea)}</span>`;
  } else if (m.pantalla === 'swiss') {
    capa.className = 'pantalla pantalla--swiss';
    capa.innerHTML = `<span class="pantalla__logo"><b></b><b></b><b></b><b></b></span><span class="pantalla__grande">${esc(m.linea)}</span><span class="pantalla__marca">Swiss Medical</span>`;
  } else {
    capa.className = 'pantalla pantalla--comentario';
    capa.innerHTML = `${fondoReel(c)}<span class="pantalla__burbuja">${caraHTML(c)}<span><b>${esc(c.usuario)}</b>${esc(m.linea)}</span></span>
      <span class="pantalla__respuestas">${CREADORES.filter(x => x !== c).map(x => caraHTML(x)).join('')}${ic('charla')}</span>`;
  }
  const v = $('video', capa); // arranca donde el creador ya está en cuadro
  if (v && +v.dataset.desde) { const ir = () => { v.currentTime = +v.dataset.desde; }; if (v.readyState >= 1) ir(); else v.addEventListener('loadedmetadata', ir, { once: true }); }
  const av = $('[data-avance]');
  av.innerHTML = EPISODIO.map((_, k) => `<i><b style="transform:scaleX(${k < momentoActual ? 1 : 0})"></b></i>`).join('');
  if (!REDUCIDO && !MODO_PDF) {
    gsap.to($$('b', av)[momentoActual], { scaleX: 1, duration: DUR_MOMENTO / 1000, ease: 'none' });
    gsap.fromTo(capa.children, { y: 14, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: .5, stagger: .08, ease: 'power2.out' });
  } else $$('b', av)[momentoActual].style.transform = 'none';
}

/* ── qué comunicamos: el selector abre la frase del producto y sus tres razones ── */
let productoActual = 0;
function elegirProducto(i, { sonar = true } = {}) {
  // 10/12: sin selector. Los tres mensajes a la vista a la vez: el producto y su frase
  productoActual = 0;
  const filas = $('[data-producto-filas]');
  if (!filas.children.length) filas.innerHTML = PRODUCTOS.map(p => `<div class="tarjeta mensaje"><span class="icono-caja">${ic(p.icono)}</span><span class="mensaje__producto">${esc(p.nombre)}</span><p class="mensaje__frase">${esc(p.frase)}</p></div>`).join('');
  if (!REDUCIDO && !MODO_PDF && !sonar) gsap.fromTo(filas.children, { y: 16, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: .5, stagger: .12, delay: .9, ease: 'power2.out' });
}
// el resumen para el PDF: los tres productos con su frase, en las tres tarjetas
function resumirProductos() {
  elegirProducto(0); // ya son los tres a la vista
}

/* ── creadores: el teléfono elegido pasa al frente, corre su reel y abre el perfil ── */
let creadorActual = 0;
function elegirCreador(i, { sonar = true } = {}) {
  creadorActual = (i + CREADORES.length) % CREADORES.length;
  const c = CREADORES[creadorActual];
  $$('[data-cara]').forEach(b => b.setAttribute('aria-selected', String(+b.dataset.i === creadorActual)));
  tocarReel();
  if (objeto && nav.adentro && PARADAS[nav.i] === 'creadores' && !vertical() && !MODO_PDF) setTimeout(() => objeto.ir(anclaCreador(), { dur: .8, arco: .35, vueltas: 0 }), 60);
  const redes = Object.entries(c.redes).map(([red, k]) => `
    <a class="fila fila--link" href="${esc(c.links[red])}" target="_blank" rel="noopener" data-tip="${RED[red]}|${esc(c.usuario)}">
      <span class="icono-caja" style="--c:${c.c}">${ic(red)}</span><span class="fila__titulo">${k == null ? `<span class="fila__suave">${RED[red]}</span>` : miles(k)}</span><span class="fila__dato">${ic('flecha')}</span></a>`).join('');
  const p = $('[data-perfil]');
  p.style.setProperty('--c', c.c);
  p.innerHTML = `
    <div class="perfil__cabeza"><span class="perfil__bajada">${esc(c.bajada)}</span></div>
    <div class="filas">${redes}
      <a class="fila fila--link" href="${esc(c.reel.url)}" target="_blank" rel="noopener"><span class="icono-caja" style="--c:${c.c}">${ic('play')}</span><span class="fila__titulo">Ver el reel</span><span class="fila__dato">${ic('flecha')}</span></a></div>`;
  if (!REDUCIDO && !MODO_PDF) gsap.fromTo(p.children, { y: 8, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: .45, stagger: .05, ease: 'power2.out' });
}
// solo corre el reel del elegido y solo en su parada; siempre mudo (el deck no tiene sonido)
function tocarReel() {
  const aca = PARADAS[nav.i] === 'creadores';
  $$('[data-video]').forEach(v => {
    const elegido = aca && +v.dataset.video === creadorActual;
    if (elegido) {
      if (v.preload !== 'auto') {
        v.preload = 'auto'; v.load();
        const desde = CREADORES[+v.dataset.video].reel.desde; // el de Juli arranca cuando ella ya está en cuadro
        if (desde) v.addEventListener('loadedmetadata', () => { v.currentTime = desde; }, { once: true });
      }
      v.muted = true;
      v.play().catch(() => {});
      v.classList.add('is-viva');
    } else if (!v.paused || v.classList.contains('is-viva')) { v.pause(); v.classList.remove('is-viva'); }
  });
}
function resumirCreadores() {
  $('[data-perfil]').innerHTML = `<ul class="filas filas--resumen">${CREADORES.map(c => `
    <li class="fila">${caraHTML(c)}<span><span class="fila__titulo">${esc(c.nombre)}</span><span class="fila__bajada">${esc(c.usuario)} · ${esc(c.rol)}</span></span>
      <span class="fila__dato">${Object.entries(c.redes).filter(([, k]) => k != null).slice(0, 2).map(([red, k]) => `<span class="red">${ic(red)}${miles(k)}</span>`).join('')}</span></li>`).join('')}</ul>`;
}

/* ═══ el objeto 3D: la mancuerna ═══ */
let objeto = null;
async function cargarObjeto() {
  try {
    const prueba = document.createElement('canvas');
    if (!(prueba.getContext('webgl2') || prueba.getContext('webgl'))) throw new Error('sin webgl');
    const { crearObjeto } = await import('./objeto.js?v=6');
    objeto = crearObjeto($('.objeto'), { color: E.primario, reducido: REDUCIDO, guardarCuadro: MODO_PDF });
  } catch (e) {
    console.warn('Sin 3D:', e.message);
    document.body.classList.add('sin-webgl');
  }
}
const ancla = nombre => (nombre === 'creadores' && !vertical() ? anclaCreador() : $(`.capa[data-capa="${nombre}"] [data-ancla]`).getBoundingClientRect());
// en «Los creadores», la mancuerna se apoya arriba del teléfono del creador elegido: va pasando de mano en mano
function anclaCreador() {
  const r = $(`.reel[data-i="${creadorActual}"] .reel__telefono`).getBoundingClientRect();
  // nunca encima del título gigante (10/12): si no entra entre el título y el teléfono, se achica
  const titulo = Math.max(0, ...$$('[data-gigante="creadores"] span').map(s => s.getBoundingClientRect().bottom));
  const h = Math.max(22, Math.min(innerHeight * .075, r.width * .36, r.top - 14 - titulo - 10)), w = h * 2.1;
  return { left: r.left + r.width / 2 - w / 2, top: r.top - h - 14, width: w, height: h };
}
// la postura de la mancuerna en cada parada: la historia del episodio contada por el objeto
const POSTURA = { idea: { reps: 0 }, productos: { colchon: 1 }, creadores: { colchon: 1 }, porque: { forma: 1 }, entregables: { colchon: 1 }, hablamos: { colchon: 1 } };
addEventListener('resize', () => { if (objeto && nav.listo) objeto.poner(ancla(PARADAS[nav.i])); });

/* ═══ los fondos: se cruzan al cambiar de parada ═══ */
function pintarFondo(nombre) {
  // mientras se abre el círculo, la portada queda debajo entera (si se apagara, se vería el cambio por fuera del círculo)
  $$('[data-fondo]').forEach(f => f.classList.toggle('is-vivo', f.dataset.fondo === nombre || (f.dataset.fondo === 'portada' && pintarFondo.abriendo)));
}

/* ═══ la portada: solo la mancuerna sobre el rosa. Sin texto ni adornos ═══
   Se agarra y se gira con inercia. Un toque, un gesto, ↓ o Enter la levantan y el papel de la idea se abre desde ella. */
const puntero = { x: -1e4, y: -1e4 };

let agarre = null;
addEventListener('pointerdown', e => {
  if (!objeto || !nav.listo || e.target.closest('button, a, .recuadro, .barra, .mando')) return;
  if (!objeto.tocado(e.clientX, e.clientY)) return;
  agarre = { id: e.pointerId, x: e.clientX, lx: e.clientX, t: performance.now(), lt: performance.now(), v: 0, movio: false };
  document.body.classList.add('agarrando');
 
});
addEventListener('pointermove', e => {
  puntero.x = e.clientX; puntero.y = e.clientY;
  if (agarre && e.pointerId === agarre.id) {
    const ahora = performance.now(), dx = e.clientX - agarre.lx;
    agarre.movio ||= Math.abs(e.clientX - agarre.x) > 6;
    objeto.arrastrar(dx);
    agarre.v = dx / Math.max(1, ahora - agarre.lt) * 1000 / Math.max(80, objeto.rectPantalla().alto * .5);
    agarre.lx = e.clientX; agarre.lt = ahora;
    return;
  }
  if (!objeto || !nav.listo) return;
  const sobre = objeto.tocado(e.clientX, e.clientY);
  if (sobre !== moverSobre.ultimo) { objeto.sobre(sobre); document.body.classList.toggle('sobre-objeto', sobre); moverSobre.ultimo = sobre; }
}, { passive: true });
const moverSobre = { ultimo: false };
addEventListener('pointerup', e => {
  if (!agarre || e.pointerId !== agarre.id) return;
  const toque = !agarre.movio && performance.now() - agarre.t < 350;
  objeto.soltar(performance.now() - agarre.lt > 90 ? 0 : agarre.v);
  agarre = null;
  document.body.classList.remove('agarrando');
  if (toque) { if (!nav.adentro) destapar(); else objeto.destapar(); }
});

function destapar() {
  if (nav.adentro || !nav.listo) return;
  nav.adentro = true;
  if (!objeto || REDUCIDO) { llegar(true); return; }
 
  objeto.destapar();
  // la portada es simple: la mancuerna se levanta y la primera parada se abre en círculo desde ella. El círculo
  // recorta el fondo real de esa parada (no un color plano encima): no hay nada que aparezca antes ni que salte después
  const { cx, cy } = objeto.rectPantalla();
  const destino = PARADAS.indexOf(location.hash.slice(1));
  const f = $(`[data-fondo="${PARADAS[destino > 0 ? destino : 1]}"]`);
  const radio = Math.hypot(Math.max(cx, innerWidth - cx), Math.max(cy, innerHeight - cy));
  f.style.transition = 'none';
  gsap.set(f, { zIndex: 1, clipPath: `circle(0px at ${cx}px ${cy}px)` });
  f.classList.add('is-vivo');
  pintarFondo.abriendo = true;
  gsap.to(f, { clipPath: `circle(${radio}px at ${cx}px ${cy}px)`, duration: 1.1, delay: .6, ease: 'power2.inOut', onComplete: () => {
    gsap.set(f, { clearProps: 'clipPath,zIndex' }); f.style.transition = '';
    pintarFondo.abriendo = false; pintarFondo(PARADAS[nav.i]);
  } });
  setTimeout(() => llegar(false), 1150);
}
function llegar(rapido) {
  nav.adentro = true;
  // la barra y el mando entran cuando el círculo ya cubrió la pantalla (antes asomaban sobre la portada)
  const mostrar = () => { document.body.classList.remove('sin-barra', 'en-portada'); $('.mando').classList.add('is-visible'); };
  if (rapido) mostrar(); else setTimeout(mostrar, 650);
  const destino = PARADAS.indexOf(location.hash.slice(1));
  irA(destino > 0 ? destino : 1, { corte: rapido });
}

/* ═══ navegación: un gesto, un paso ═══ */
// (la idea no: el centro es donde está Swity y la mancuerna le tapaba la cara al pasar)
const DAR_LUGAR = new Set(['productos', 'porque', 'entregables', 'hablamos']);
const LUGAR_T = 1.15; // cuándo la mancuerna se corre y entra el recuadro
// el centro de la pantalla con el tamaño del ancla un poco más grande: donde la mancuerna espera sola
function centro(r) {
  const h = r.height * 1.2, w = r.width * 1.2;
  return { left: innerWidth / 2 - w / 2, top: innerHeight / 2 - h / 2 + innerHeight * .03, width: w, height: h };
}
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
  pintarFondo(nombre);
  // «dar lugar»: en estas paradas la mancuerna llega primero al centro, sola, y cuando entra el recuadro se corre
  // para hacerle lugar (el recuadro entra desde la derecha al mismo tiempo, como si la empujara)
  irA.lugar?.kill();
  const lugar = DAR_LUGAR.has(nombre) && !corte && !REDUCIDO && !MODO_PDF && !vertical() && !!objeto;
  const demora = corte ? .35 : lugar ? LUGAR_T : .7;
  if (objeto) {
    if (corte) objeto.poner(ancla(nombre));
    else if (lugar) {
      // una sola vuelta larga que dura los dos tramos: la mancuerna nunca frena el giro entre el centro y su lugar
      objeto.ir(centro(ancla(nombre)), { dur: 1.1, vueltas: 1.6, arco: .4, giroDur: LUGAR_T - .2 + .8 });
      irA.lugar = gsap.delayedCall(LUGAR_T - .2, () => objeto.ir(ancla(nombre), { dur: .8, vueltas: 0, arco: .1 }));
    }
    else objeto.ir(ancla(nombre), { dur: 1.5, vueltas: Math.abs(i - desde) > 1 ? 2 : 1, arco: vertical() ? .25 : .45 });
    objeto.estado.auto = nombre === 'idea' ? .12 : nombre === 'hablamos' ? .55 : .3; // en la idea, quieta en el piso: Swity es el protagonista
    if (MODO_PDF || corte) Object.assign(objeto.estado, { reps: 0, cae: 0, ...(POSTURA[nombre] || { colchon: 0 }) });
    if (!MODO_PDF) { if (nombre === 'episodio') objeto.postura({ reps: 1 }); else objeto.postura(POSTURA[nombre]); }
    if (nombre === 'entregables') objeto.levantar(ENTREGABLES.filas.length + 1, .55, corte ? .4 : lugar ? LUGAR_T + 1 : 1.5); // después de acomodarse
  }
  $$('.capa').forEach(c => {
    const viva = c.dataset.capa === nombre;
    c.classList.toggle('is-viva', viva);
    gsap.to(c, { autoAlpha: viva ? 1 : 0, duration: REDUCIDO ? 0 : viva ? .6 : .28, delay: viva ? demora : 0, ease: 'power2.out', overwrite: true });
    if (viva && !REDUCIDO) {
      if (lugar) gsap.fromTo($('.recuadro', c), { x: 150, y: 0, scale: .97 }, { x: 0, scale: 1, duration: 1, delay: demora, ease: 'power3.out' });
      else gsap.fromTo($('.recuadro', c), { x: 0, y: 18, scale: .985 }, { y: 0, scale: 1, duration: .8, delay: demora, ease: 'power3.out' });
    }
  });
  clearTimeout(relojMomentos);
  if (nombre === 'episodio' && i !== desde) momentoActual = i > desde ? 0 : EPISODIO.length - 1; // de adelante, el primero; volviendo, el último
  if (nombre === 'episodio') setTimeout(() => { if (PARADAS[nav.i] === 'episodio') elegirMomento(momentoActual, { sonar: false }); }, demora * 600);
  if (nombre === 'productos') elegirProducto(productoActual, { sonar: false });
  if (nombre === 'creadores') elegirCreador(creadorActual, { sonar: false }); else tocarReel();
  if (nombre === 'entregables' && !REDUCIDO) gsap.fromTo('[data-entregables-filas] .cifra', { y: 18, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: .45, stagger: .55, delay: (corte ? .4 : lugar ? LUGAR_T + 1 : 1.5) + .2, ease: 'back.out(1.6)' }); // cada cifra entra arriba de una levantada
  pintarIsla();
  pintarMando();
  nav.moviendo = true;
  clearTimeout(irA.t);
  irA.t = setTimeout(() => { nav.moviendo = false; esperar(); }, 1400);
}
function paso(dir) {
  if (!nav.listo) return;
  if (!nav.adentro) { if (dir > 0) destapar(); return; }
  // en el episodio, «siguiente» y «anterior» recorren primero los cinco momentos (si vas rápido no te los perdés)
  if (PARADAS[nav.i] === 'episodio') {
    if (nav.moviendo) return; // mientras llega, el gesto no la saltea
    const m = momentoActual + dir;
    if (m >= 0 && m < EPISODIO.length) { elegirMomento(m); return; }
  }
  const sig = clamp(nav.i + dir, 1, PARADAS.length - 1);
  if (sig === nav.i) return;
 
  irA(sig);
}
function esperar() {
  $('[data-mando="adelante"]').classList.toggle('late', nav.adentro && nav.i <= 2);
}

function pintarIsla() {
  const isla = $('[data-isla]');
  if (!isla.children.length) {
    isla.innerHTML = CAPITULOS.map(c => `<button class="isla__cap" type="button" data-cap="${c.id}" aria-label="${esc(c.nombre)}" data-tip="${esc(c.nombre)}">${ic(c.icono)}</button>`).join('');
    isla.addEventListener('click', e => { const b = e.target.closest('[data-cap]'); if (b) { irA(b.dataset.cap); } });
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
  if (ir) { irA(ir.dataset.ir); return; }
  const cara = e.target.closest('[data-cara]');
  if (cara) { elegirCreador(+cara.dataset.i); return; }
  const mom = e.target.closest('[data-momento]');
  if (mom) { elegirMomento(+mom.dataset.momento); return; }
  const prod = e.target.closest('[data-prod]');
  if (prod) { elegirProducto(+prod.dataset.prod); return; }
  if (e.target.closest('[data-destapar]')) destapar();
  if (e.target.closest('.logo')) { e.preventDefault(); irA(1); }
});
addEventListener('hashchange', () => { const i = PARADAS.indexOf(location.hash.slice(1)); if (i > 0 && nav.adentro) irA(i); });

/* gestos: rueda, trackpad y dedo (un chorro de eventos = un gesto) */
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

/* teclado */
addEventListener('keydown', e => {
  if (e.metaKey || e.ctrlKey || e.altKey || !nav.listo) return;
  const enBoton = e.target.closest?.('button, a');
  const p = PARADAS[nav.i], lado = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
  if (['ArrowDown', 'PageDown'].includes(e.key) || (e.key === ' ' && !enBoton) || (e.key === 'Enter' && !nav.adentro && !enBoton)) { e.preventDefault(); paso(1); }
  else if (['ArrowUp', 'PageUp'].includes(e.key)) { e.preventDefault(); paso(-1); }
  else if (e.key === 'Home' && nav.adentro) { e.preventDefault(); irA(1); }
  else if (e.key === 'End' && nav.adentro) { e.preventDefault(); irA(PARADAS.length - 1); }
  else if (lado && p === 'creadores') elegirCreador(creadorActual + lado);
  else if (lado && p === 'episodio') elegirMomento(momentoActual + lado);
  else if (lado && p === 'productos') elegirProducto(productoActual + lado);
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


/* ═══ la carga: real, una línea fina; al terminar entra la mancuerna desde arriba y se apoya con peso ═══ */
const nivel = $('.carga__nivel');
let progreso = 0;
const avanzar = v => { progreso = Math.max(progreso, v); nivel.style.transform = `scaleX(${progreso / 100})`; };
async function arrancar() {
  if (MODO_PDF) document.body.classList.add('is-pdf');
  armarRecuadros();
  document.fonts.ready.then(ajustarGigantes);
  pintarIsla(); pintarMando();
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
  if (!MODO_PDF) await new Promise(r => setTimeout(r, Math.max(0, (REDUCIDO ? 150 : 500) - (performance.now() - t0))));
  const directo = PARADAS.indexOf(location.hash.slice(1)) > 0 || !objeto || MODO_PDF;
  if (objeto && !directo && !REDUCIDO) {
    // la entrada (10/12): primero aparece el logo de Swiss Medical, se queda un momento y se vuelve la mancuerna,
    // que da una vuelta y se asienta con un rebote corto
    const e = objeto.estado;
    Object.assign(e, { forma: .001 });
    gsap.timeline()
      .to(e, { forma: 1, duration: .8, ease: 'back.out(1.7)' }, .15)
      .to(e, { forma: 0, duration: 1.1, ease: 'power2.inOut' }, 1.9)
      .to(e, { alza: .45, duration: .5, ease: 'power2.out' }, 1.9)
      .to(e, { alza: 0, duration: .8, ease: 'bounce.out' }, 2.4)
      .to(e, { giro: e.giro + Math.PI * 2, duration: 1.6, ease: 'power3.out' }, 1.9);
  }
  document.body.classList.remove('is-cargando');
  document.body.classList.add('en-portada');
  nav.listo = true;
  if (directo) llegar(true);
  if (MODO_PDF) armarPdf(window.__deck, { titulo: `${MARCA.nombre} × BIG · ${MARCA.campana}` });
}
// el PDF ya está hecho (assets/pdf): los dos botones lo bajan directo, sin armarlo en el momento
arrancar();

// para las pruebas y el PDF: resumenPdf deja una parada en su versión resumida (una sola página);
// frentePdf, el giro de la mancuerna que la muestra de costado entera
const resumenPdf = {
  productos: resumirProductos,
  creadores: () => { elegirCreador(0, { sonar: false }); resumirCreadores(); },
  episodio: () => { clearTimeout(relojMomentos); elegirMomento(3, { sonar: false }); clearTimeout(relojMomentos); },
};
window.__deck = { irA, paso, destapar, nav, get objeto() { return objeto; }, PARADAS, resumenPdf, frentePdf: 0 };
