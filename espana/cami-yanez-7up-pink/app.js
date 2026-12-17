// BIG — Deck base. La carga, la portada (el objeto que se agarra y se destapa), la navegación (un gesto = un paso),
// el viaje del objeto 3D entre las anclas de cada parada, los fondos y los recuadros.
// Los datos y la estética de la marca están en datos.js; el objeto en objeto.js; el sonido en sonido.js.
import { MARCA, CONTACTO, IDEA, CAMI, JAVI, PIEZAS, REFERENCIA, OPCIONES, CALENDARIO, CIERRE } from './datos.js?v=20261217b';
import { sprite } from './iconos.js?v=20261217b';
import * as S from './sonido.js?v=20261217b';
import { MODO_PDF, prepararBotonPdf, armarPdf } from './pdf.js?v=20261217b';

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const REDUCIDO = matchMedia('(prefers-reduced-motion: reduce)').matches;
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const ic = (id, cls = 'i') => `<svg class="${cls}" aria-hidden="true"><use href="#i-${id}"/></svg>`;
const vertical = () => innerWidth <= 760 || innerWidth / innerHeight < .8;

document.body.insertAdjacentHTML('afterbegin', sprite());
// la estética de la marca, en variables CSS (styles.css las usa en fondos, formas, tinta y acento)
for (const [k, v] of Object.entries({ '--m-fondo': MARCA.estetica.fondo, '--m-primario': MARCA.estetica.primario, '--m-secundario': MARCA.estetica.secundario, '--m-suave': MARCA.estetica.suave, '--acento': MARCA.estetica.acento }))
  document.documentElement.style.setProperty(k, v);
document.querySelector('meta[name="theme-color"]').content = MARCA.estetica.primario;

/* ═══ el recorrido ═══ */
const PARADAS = ['portada', 'idea', 'cami', 'opciones', 'piezas', 'calendario', 'hablamos'];
const CAPITULOS = [
  { id: 'idea', icono: 'idea', nombre: 'La idea' },
  { id: 'cami', icono: 'estrella', nombre: 'Cami Yañez' },
  { id: 'opciones', icono: 'dupla', nombre: 'Las dos opciones' },
  { id: 'piezas', icono: 'video', nombre: 'Cómo se ve' },
  { id: 'calendario', icono: 'calendario', nombre: 'Cuándo' },
  { id: 'hablamos', icono: 'coordinar', nombre: '¿Hablamos?' },
];
const nav = { i: 0, listo: false, adentro: false, moviendo: false };

/* ═══ formato de cifras (es-ES: coma decimal, punto de miles) ═══ */
const nf = (v, d = 0) => v.toLocaleString('es-ES', { minimumFractionDigits: d, maximumFractionDigits: d, useGrouping: true });
const kSeg = k => `${nf(k, k < 100 ? 1 : 0)} K`;
const RED = { instagram: 'Instagram', tiktok: 'TikTok', youtube: 'YouTube' };
const caraHTML = (c, t) => {
  const dentro = c.foto ? `<img src="${esc(c.foto)}" alt="">` : esc(c.nombre.slice(0, 1));
  return `<span class="cara" style="--c:${c.c};${t ? `--t:${t}px` : ''}" data-tip="${esc(c.nombre)}" aria-label="${esc(c.nombre)}"><span>${dentro}</span></span>`;
};
const PERSONAS = { cami: CAMI, javi: JAVI };
const filaHTML = f => `<li class="fila"><span class="icono-caja">${ic(f.icono)}</span>
  <span><span class="fila__titulo">${esc(f.titulo)}</span><span class="fila__bajada">${esc(f.bajada)}</span></span><span></span></li>`;

/* ═══ los recuadros: se llenan una vez con los datos ═══ */
function armarRecuadros() {
  // la idea: el título en una píldora sobre la lata y tres tarjetas alrededor
  $('[data-idea-titulo]').textContent = IDEA.titulo;
  $('[data-idea-tarjetas]').innerHTML = IDEA.filas.map((f, i) => `
    <div class="tarjeta tarjeta--${i + 1}"><span class="icono-caja">${ic(f.icono)}</span>
      <span><span class="fila__titulo">${esc(f.titulo)}</span><span class="fila__bajada">${esc(f.bajada)}</span></span></div>`).join('');

  // Cami: solo sus estadísticas
  const total = CAMI.redes.reduce((a, r) => a + r.seguidores, 0);
  $('[data-cami-perfil]').innerHTML = `
    <div class="perfil__cabeza">${caraHTML(CAMI, 72)}<span class="perfil__texto"><span class="perfil__nombre">${esc(CAMI.nombre)}</span><span class="perfil__usuario">${esc(CAMI.usuario)}</span></span>
      <span class="total"><span class="total__cifra">${kSeg(total)}</span><span class="total__rotulo">${ic('creadores')}comunidad</span></span></div>`;
  $('[data-cami-redes]').innerHTML = CAMI.redes.map(r => `
    <div class="recuadro__panel stat" style="--c:${r.red === 'tiktok' ? '#4a0a2b' : '#e5126e'}">
      <span class="stat__red" data-tip="${RED[r.red]}">${ic(r.red)}</span>
      <span class="stat__cifra">${kSeg(r.seguidores)}</span>
      <span class="stat__mini" data-tip="Vistas medias por pieza">${ic('play')}${kSeg(r.vistas)}</span>
      <span class="stat__mini" data-tip="Interacción media">${ic('corazon')}${nf(r.interaccion, 1)} %</span>
    </div>`).join('');

  $('[data-piezas-dato]').innerHTML = `${ic('video')}2 reels`;
  $('[data-piezas]').innerHTML = PIEZAS.map((p, i) => `
    <button class="fila" type="button" role="tab" aria-selected="false" data-pieza="${p.id}" data-i="${i}">
      <span class="icono-caja" style="--c:${p.tono[0]}">${ic(p.icono)}</span>
      <span><span class="fila__titulo">${esc(p.titulo)}</span><span class="fila__bajada">${esc(p.bajada)}</span></span>
      <span class="fila__dato">${typeof p.cantidad === 'number' ? `× ${p.cantidad}` : p.cantidad === 'extra' ? `<span data-tip="Sin coste extra">${ic('regalo')}</span>` : `<span data-tip="En persona">${ic('presencia')}</span>`}</span></button>`).join('')
    + `<a class="fila fila--link" href="${esc(REFERENCIA)}" target="_blank" rel="noopener"><span class="icono-caja" style="--c:#2fb34a">${ic('instagram')}</span>
      <span><span class="fila__titulo">Una referencia</span><span class="fila__bajada">Así se ve un reel de este estilo</span></span><span class="fila__dato">${ic('extender')}</span></a>`;

  $('[data-opciones]').innerHTML = OPCIONES.map(o => `
    <div class="recuadro__panel opcion">
      <div class="opcion__cabeza"><span class="caras caras--apiladas">${o.caras.map(id => caraHTML(PERSONAS[id], 46)).join('')}</span><span class="opcion__titulo">${esc(o.titulo)}</span></div>
      <ul class="filas">${o.filas.map(filaHTML).join('')}</ul>
      <div class="precio"><span class="precio__cifra">${esc(o.precio)}</span><span class="precio__iva">+ IVA</span></div></div>`).join('');

  // el calendario: enero y febrero de 2027 en dos meses, cada día pintado con el color de su fase
  const dia = t => { const [y, m, d] = t.split('-').map(Number); return new Date(y, m - 1, d); };
  const fase = f => CALENDARIO.find(c => f >= dia(c.desde) && f <= dia(c.hasta));
  const mes = (y, m, nombre) => {
    const primero = new Date(y, m, 1), dias = new Date(y, m + 1, 0).getDate(), hueco = (primero.getDay() + 6) % 7;
    let celdas = '';
    for (let k = 0; k < hueco; k++) celdas += '<span></span>';
    for (let d = 1; d <= dias; d++) {
      const f = new Date(y, m, d), p = fase(f), oscuro = p && ['#4a0a2b', '#e5126e', '#2fb34a'].includes(p.c);
      celdas += `<span class="dia${p ? ' dia--fase' : ''}" style="${p ? `--c:${p.c};color:${oscuro ? '#fff' : 'var(--tinta)'}` : ''}"${p ? ` data-tip="${esc(p.que)}"` : ''}>${d}</span>`;
    }
    return `<div class="mes"><span class="mes__nombre">${nombre}</span><div class="mes__semana">${'LMXJVSD'.split('').map(l => `<span>${l}</span>`).join('')}</div><div class="mes__dias">${celdas}</div></div>`;
  };
  $('[data-meses]').innerHTML = mes(2027, 0, 'Enero 2027') + mes(2027, 1, 'Febrero 2027');
  const corto = t => dia(t).toLocaleDateString('es-ES', { day: 'numeric', month: 'short' }).replace('.', '');
  $('[data-momentos]').innerHTML = CALENDARIO.map(m => `
    <li class="fase"><i style="--c:${m.c}"></i><span><span class="fila__titulo">${esc(m.que)}</span><span class="fila__bajada">${corto(m.desde)} – ${corto(m.hasta)}</span></span></li>`).join('');

  $('[data-cierre-titulo]').textContent = CIERRE.titulo;
  $('[data-cierre-filas]').innerHTML = `
    <li class="fila"><span class="icono-caja" style="--c:#4a0a2b">${ic('mail')}</span><span><span class="fila__titulo">${esc(CONTACTO.mail)}</span><span class="fila__bajada">Contacto</span></span><span></span></li>
    <li class="fila"><span class="icono-caja">${ic('charla')}</span><span><span class="fila__titulo">${esc(CONTACTO.telefono)}</span><span class="fila__bajada">${esc(CONTACTO.nombre)}</span></span><span></span></li>`;
  const cuerpo = `Hola. Hemos visto la propuesta de Carnaval para 7UP Pink con Cami Yañez. ¿Hablamos?`;
  $('[data-mail]').href = `mailto:${CONTACTO.mail}?subject=${encodeURIComponent(CONTACTO.asunto)}&body=${encodeURIComponent(cuerpo)}`;
}

/* ── piezas: pasan solas en el teléfono del set, una por una ── */
let piezaActual = 0, relojPiezas = null;
function elegirPieza(i, { sonar = true } = {}) {
  piezaActual = (i + PIEZAS.length) % PIEZAS.length;
  $$('[data-pieza]').forEach(b => b.setAttribute('aria-selected', String(+b.dataset.i === piezaActual)));
  pintarPantalla(PIEZAS[piezaActual]);
  if (sonar) S.sonar('deslizar', 1);
  clearTimeout(relojPiezas);
  if (PARADAS[nav.i] === 'piezas') relojPiezas = setTimeout(() => elegirPieza(piezaActual + 1), 4500);
}

// el teléfono: la foto de Cami, el gancho de la pieza abajo (sin tapar su cara) y la barra de avance
function pintarPantalla(p) {
  const pan = $('[data-pantalla]');
  pan.style.setProperty('--t1', p.tono[0]); pan.style.setProperty('--t2', p.tono[1]);
  $('[data-pantalla-gancho]').textContent = p.pantalla;
  $('[data-pantalla-cara]').innerHTML = `${caraHTML(CAMI, 30)}<span>${esc(CAMI.usuario)}</span>`;
  const av = $('[data-avance]');
  av.innerHTML = PIEZAS.map((_, k) => `<i><b style="transform:scaleX(${k < piezaActual ? 1 : 0})"></b></i>`).join('');
  const b = $$('b', av)[piezaActual];
  if (!REDUCIDO) gsap.fromTo(b, { scaleX: 0 }, { scaleX: 1, duration: 4.5, ease: 'none' }); else b.style.transform = 'none';
  if (!REDUCIDO) gsap.fromTo('[data-pantalla-gancho]', { y: 14, opacity: 0 }, { y: 0, opacity: 1, duration: .5, ease: 'back.out(2)' });
}

/* ═══ la lata en 3D (objeto.js) ═══ */
let objeto = null;
async function cargarObjeto() {
  try {
    const prueba = document.createElement('canvas');
    if (!(prueba.getContext('webgl2') || prueba.getContext('webgl'))) throw new Error('sin webgl');
    const { crearObjeto } = await import('./objeto.js?v=20261217b');
    objeto = crearObjeto($('.objeto'), { reducido: REDUCIDO, guardarCuadro: MODO_PDF });
    await objeto.listas;
  } catch (e) {
    console.warn('Sin 3D:', e.message);
    document.body.classList.add('sin-webgl');
  }
}
// el rectángulo del ancla de una parada (las capas ocultas igual tienen lugar en la página)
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
  const E = MARCA.estetica, colores = [E.suave, '#fff', E.acento, E.secundario, E.suave];
  const caja = $('[data-gotas]');
  for (let i = 0; i < 16; i++) {
    const el = document.createElement('i');
    el.className = 'gota';
    const t = 14 + ((i * 37) % 64);
    const ang = i / 16 * Math.PI * 2 + .4, rad = .3 + ((i * 13) % 10) / 40;
    el.style.cssText = `width:${t}px;height:${t}px;background:${colores[i % colores.length]}`;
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
  if (!objeto || !nav.listo || e.target.closest('button, a, .recuadro, .barra, .mando')) return;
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
  const E = MARCA.estetica, caja = $('[data-estallido]');
  for (let i = 0; i < 40; i++) {
    const el = document.createElement('i'), t = 8 + Math.random() * 26, a = Math.random() * Math.PI * 2, d = 120 + Math.random() * Math.max(innerWidth, innerHeight) * .45;
    el.style.cssText = `width:${t}px;height:${t}px;background:${[E.acento, E.suave, '#fff', '#ffd23f', E.secundario][i % 5]}`;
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
    objeto.estado.auto = nombre === 'idea' || nombre === 'hablamos' ? .6 : .3;
    if (corte) objeto.poner(ancla(nombre));
    else objeto.ir(ancla(nombre), { dur: 1.5, vueltas: Math.abs(i - desde) > 1 ? 2 : 1, arco: vertical() ? .25 : .45 });
    
  }
  const demora = corte ? .35 : .7;
  $$('.capa').forEach(c => {
    const viva = c.dataset.capa === nombre;
    c.classList.toggle('is-viva', viva);
    gsap.to(c, { autoAlpha: viva ? 1 : 0, duration: REDUCIDO ? 0 : viva ? .6 : .28, delay: viva ? demora : 0, ease: 'power2.out', overwrite: true });
    if (viva && !REDUCIDO) gsap.fromTo($('.recuadro', c), { y: 18, scale: .985 }, { y: 0, scale: 1, duration: .8, delay: demora, ease: 'power3.out' });
  });
  clearTimeout(relojPiezas);
  if (nombre === 'piezas') setTimeout(() => elegirPieza(piezaActual, { sonar: false }), demora * 600);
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
  const pieza = e.target.closest('[data-pieza]');
  if (pieza) { elegirPieza(+pieza.dataset.i); return; }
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
  else if (PARADAS[nav.i] === 'piezas' && ['ArrowRight', 'ArrowLeft'].includes(e.key)) elegirPieza(piezaActual + (e.key === 'ArrowRight' ? 1 : -1));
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

/* el confeti que cae, quieto en su lugar, en el cierre */
function armarLluvia() {
  const E = MARCA.estetica, caja = $('[data-lluvia]');
  caja.innerHTML = Array.from({ length: 26 }, (_, i) => `<i style="left:${(i * 37) % 100}%;top:${(i * 53) % 100}%;width:${10 + (i * 7) % 22}px;background:${[E.suave, '#fff', E.acento, '#ffd23f'][i % 4]};animation-delay:${-(i * .7) % 9}s"></i>`).join('');
}

/* ═══ la carga: real (fuentes, el módulo del objeto y su primer cuadro), dibujada como el nivel de la silueta ═══ */
const nivel = $('.carga__nivel');
let progreso = 0;
const avanzar = v => { progreso = Math.max(progreso, v); nivel.setAttribute('y', String(200 - progreso * 2)); };
async function arrancar() {
  if (MODO_PDF) document.body.classList.add('is-pdf');
  armarRecuadros();
  armarGotas();
  pintarIsla(); pintarMando(); pintarSonido();
  pintarFondo('portada');
  const t0 = performance.now();
  armarLluvia();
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
  if (MODO_PDF) armarPdf(window.__deck, { titulo: `BIG × ${MARCA.nombre}` });
}
/* el botón «Descargar en PDF»: el PDF sale siempre de la versión publicada */
prepararBotonPdf($('[data-pdf]'), { archivo: `BIG × ${MARCA.nombre}` });
arrancar();

// para revisar desde la consola o las pruebas
// para el PDF (pdf.js), que es un resumen y no una copia de cada estado:
// resumenPdf deja una parada en su versión resumida, una sola página (acá, todos los creadores en una lista);
// frentePdf, el giro del objeto que muestra su frente
const resumenPdf = { piezas: () => { elegirPieza(0, { sonar: false }); clearTimeout(relojPiezas); } };
window.__deck = { irA, paso, destapar, nav, get objeto() { return objeto; }, PARADAS, resumenPdf, frentePdf: 0, paradasPdf: PARADAS.slice(1) };
