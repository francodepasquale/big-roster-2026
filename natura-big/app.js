// Natura × BIG (v2). El contenido es el del deck del equipo («Natura x BIG», ../materiales/base-original), simplificado
// con el sistema de Dean & Dennys v6; de la v1 «Te lo recomiendo» quedan solo los elementos visuales y el 3D.
// La carga (una hoja que se llena), la portada (la revista cerrada con Natura × B en la tapa: un toque la abre),
// la navegación (un gesto = un paso; las líneas son siete pasos, una página por línea), el viaje de los productos
// 3D entre las anclas, el círculo alrededor del producto, los fondos, los recuadros y la propuesta (lo elegido en
// formatos, creadores y fechas arma el brief del mail, como en el deck del equipo).
import { MARCA, CONTACTO, PORTADA, BIG, MARCAS, CREADORES, LINEAS, FORMATOS, CALENDARIO, PROPUESTAS, CIERRE } from './datos.js?v=3';
import { sprite } from './iconos.js';
import * as S from './sonido.js';
import { MODO_PDF, prepararBotonPdf, armarPdf } from './pdf.js';

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const REDUCIDO = matchMedia('(prefers-reduced-motion: reduce)').matches;
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const ic = (id, cls = 'i') => `<svg class="${cls}" aria-hidden="true"><use href="#i-${id}"/></svg>`;
const vertical = () => innerWidth <= 760 || innerWidth / innerHeight < .8;
const lista = a => a.length < 2 ? a.join('') : `${a.slice(0, -1).join(', ')} y ${a.at(-1)}`;

document.body.insertAdjacentHTML('afterbegin', sprite());
for (const [k, v] of Object.entries({ '--m-fondo': MARCA.estetica.fondo, '--m-primario': MARCA.estetica.primario, '--m-secundario': MARCA.estetica.secundario, '--m-suave': MARCA.estetica.suave, '--acento': MARCA.estetica.acento }))
  document.documentElement.style.setProperty(k, v);

/* ═══ el recorrido: el orden del deck del equipo, sin el proceso. Líneas y roster van juntos ═══ */
const PARADAS = ['portada', 'big', 'lineas', 'formatos', 'calendario', 'trabajos', 'conversemos'];
const CAPITULOS = [
  { id: 'big', icono: 'estrella', nombre: 'BIG' },
  { id: 'lineas', icono: 'libro', nombre: 'Líneas y roster' },
  { id: 'formatos', icono: 'video', nombre: 'Formatos' },
  { id: 'calendario', icono: 'calendario', nombre: 'Calendario' },
  { id: 'trabajos', icono: 'claqueta', nombre: 'Trabajos' },
  { id: 'conversemos', icono: 'mail', nombre: 'Conversemos' },
];
const PASOS = PARADAS.flatMap(p => p === 'lineas' ? LINEAS.map((_, k) => ({ parada: p, sub: k })) : [{ parada: p, sub: 0 }]);
const pasoDe = (parada, sub = 0) => PASOS.findIndex(x => x.parada === parada && x.sub === sub);
const nav = { i: 0, listo: false, adentro: false, moviendo: false };
const lineaPorId = Object.fromEntries(LINEAS.map(l => [l.id, l]));
// qué producto se ve en cada parada. En las líneas, el de la página; en el calendario, el de la fecha que se mira.
// En trabajos no hay producto: van las tapas de las propuestas
const PRODUCTO = { portada: 'tododia', big: 'aura', formatos: 'ekos', conversemos: 'una' };
const SIN_PRODUCTO = ['trabajos'];
let mesVisto = 0;
const productoDe = x => x.parada === 'lineas' ? LINEAS[x.sub].producto : x.parada === 'calendario' ? lineaPorId[CALENDARIO[mesVisto].l[0]].producto : PRODUCTO[x.parada] || 'tododia';
const CON_CIRCULO = ['lineas', 'calendario', 'conversemos'];

/* ═══ cifras (es-AR) ═══ */
const nf = (v, d = 0) => v.toLocaleString('es-AR', { minimumFractionDigits: d, maximumFractionDigits: d });
const miles = k => k >= 1000 ? `${nf(k / 1000, 1).replace(/,0$/, '')} M` : `${nf(k)} K`;
const CIFRA = { mas: n => `+${nf(n)}`, millones: n => `+${nf(n)} M` };
const RED = { instagram: 'Instagram', tiktok: 'TikTok', youtube: 'YouTube' };
const totalDe = c => Object.values(c.redes).reduce((a, b) => a + b, 0);
const porId = Object.fromEntries(CREADORES.map(c => [c.id, c]));
const lineaDe = Object.fromEntries(LINEAS.flatMap(l => l.creadores.map(id => [id, l])));
const comunidad = CREADORES.reduce((a, c) => a + totalDe(c), 0);
const caraHTML = c => `<span class="cara" style="--c:${lineaDe[c.id]?.c || MARCA.estetica.primario}" data-tip="${esc(c.nombre)}|${esc(c.r)}" aria-label="${esc(c.nombre)}"><span><img src="${esc(c.foto)}" alt=""></span></span>`;
const productoHTML = (l, { boton = false, i = 0 } = {}) => boton
  ? `<button class="cara cara--producto" type="button" role="tab" style="--c:${l.c}" data-tab="${i}" aria-selected="false" aria-label="${esc(l.linea)}" data-tip="${esc(l.linea)}"><span><img src="assets/productos/${l.producto}.webp" alt=""></span></button>`
  : `<span class="cara cara--producto" style="--c:${l.c}" data-tip="${esc(l.linea)}"><span><img src="assets/productos/${l.producto}.webp" alt=""></span></span>`;
const redesHTML = c => Object.entries(c.redes).map(([red, k]) => `<span class="red" data-tip="${RED[red]}">${ic(red)}${miles(k)}</span>`).join('');

/* ═══ la propuesta: formatos, creadores y fechas elegidos (se recuerdan en el navegador, si se puede) ═══ */
const CLAVE = 'natura-big-sel';
const sel = { f: new Set(), c: new Set(), d: new Set() };
try { const g = JSON.parse(localStorage.getItem(CLAVE) || '{}'); for (const k of 'fcd') (g[k] || []).forEach(v => sel[k].add(v)); } catch { /* sin datos o sin acceso */ }
const guardar = () => { try { localStorage.setItem(CLAVE, JSON.stringify({ f: [...sel.f], c: [...sel.c], d: [...sel.d] })); } catch { /* modo privado */ } };
const sumarHTML = (k, id, [no, si]) => `<button class="sumar" type="button" data-sumar="${k}:${id}" aria-pressed="${sel[k].has(id)}" aria-label="Sumar a la propuesta"${no ? '' : ' data-tip="Sumar a la propuesta"'}><span class="tilde">${ic('mas', 'i i--no')}${ic('tilde', 'i i--si')}</span><span data-no>${no}</span><span data-si>${si}</span></button>`;
function alternar(k, id) {
  sel[k].has(id) ? sel[k].delete(id) : sel[k].add(id);
  guardar();
  S.sonar(sel[k].has(id) ? 'agarrar' : 'soltar');
  $$(`[data-sumar="${k}:${id}"]`).forEach(b => b.setAttribute('aria-pressed', String(sel[k].has(id))));
  pintarElegidos();
}
// las marcas de «elegido» en listas y meses, los estados de cada recuadro y el cierre
function pintarElegidos() {
  $$('[data-formato]').forEach(b => b.classList.toggle('is-sumado', sel.f.has(b.dataset.formato)));
  $$('[data-mes]').forEach(b => b.classList.toggle('is-sumado', sel.d.has(b.dataset.mes)));
  $('[data-formatos-estado]').textContent = sel.f.size ? `${sel.f.size} en la propuesta` : `${FORMATOS.length} formatos`;
  $('[data-calendario-estado]').textContent = sel.d.size ? `${sel.d.size} ${sel.d.size > 1 ? 'fechas' : 'fecha'} en la propuesta` : `${CALENDARIO.length} fechas`;
  pintarCierre();
}

/* ═══ los recuadros: se llenan una vez con los datos ═══ */
function armarRecuadros() {
  $('[data-portada-kicker]').textContent = PORTADA.kicker;
  $('[data-portada-bajada]').textContent = PORTADA.bajada;

  // la agencia
  $('[data-big-titulo]').textContent = BIG.titulo;
  $('[data-big-bajada]').textContent = BIG.bajada;
  $('[data-big-cifras]').innerHTML = BIG.cifras.map((n, i) => `
    <li class="fila"><span class="icono-caja">${ic(n.icono)}</span><span class="fila__titulo">${esc(n.titulo)}</span>
      <span class="numero" data-cifra="${i}" data-n="${n.n}" data-formato-cifra="${n.formato}">${CIFRA[n.formato](n.n)}</span></li>`).join('');
  const logos = MARCAS.map(([n, a]) => `<img src="assets/marcas/${a}" alt="${esc(n)}" data-tip="${esc(n)}" loading="lazy" decoding="async">`).join('');
  $('[data-marcas]').innerHTML = `<div class="cinta__pista">${logos}${logos.replace(/alt="[^"]*"/g, 'alt="" aria-hidden="true"')}</div>`;
  $('[data-big-estado]').textContent = BIG.categoria;

  // líneas y roster: las pestañas son los productos
  $('[data-lineas-tabs]').innerHTML = LINEAS.map((l, i) => productoHTML(l, { boton: true, i })).join('');

  // formatos
  $('[data-formatos]').innerHTML = FORMATOS.map((f, i) => `
    <button class="fila fila--opcion" type="button" role="tab" aria-selected="false" data-formato="${f.id}" data-i="${i}">
      <span class="icono-caja">${ic(f.icono)}</span>
      <span class="fila__titulo">${esc(f.t)}</span>
      <span class="fila__dato fila__dato--texto">${esc(f.k)}<span class="marca-sumado">${ic('tilde')}</span></span></button>`).join('');
  $('[data-pantalla-foto]').src = porId[FORMATOS[0].cr[0]].foto; // una <img> sin src rompe la foto del PDF

  // calendario
  $('[data-meses]').innerHTML = CALENDARIO.map((m, i) => `
    <button class="mes" type="button" role="tab" aria-selected="false" data-mes="${m.id}" data-i="${i}" aria-label="${esc(m.t)}, ${m.m} ${m.y}" data-tip="${esc(m.t)}">
      <b>${m.m}</b><span>${m.y}</span><i class="marca-sumado">${ic('tilde')}</i></button>`).join('');

  // trabajos
  $('[data-recortes]').innerHTML = PROPUESTAS.map((p, i) => `<figure class="recorte recorte--${i}"><img src="${esc(p.img)}" alt=""></figure>`).join('');
  $('[data-propuestas]').innerHTML = PROPUESTAS.map(p => `
    <li class="fila fila--campana"><span class="miniatura"><img src="${esc(p.img)}" alt=""></span>
      <span><span class="fila__titulo">${esc(p.t)}</span><span class="fila__bajada">${esc(p.marca)} · ${esc(p.d)}</span></span><span></span></li>`).join('');
  $('[data-trabajos-estado]').textContent = `${PROPUESTAS.length} propuestas`;

  // cierre
  $('[data-cierre-titulo]').textContent = CIERRE.titulo;
  $('[data-cierre-bajada]').textContent = CIERRE.bajada;
  $('[data-mail-texto]').textContent = CONTACTO.mail;
  verFormato(0, { sonar: false });
  verMes(0, { sonar: false });
  pintarElegidos();
}

// el cierre: lo elegido (o, si no se eligió nada, la propuesta entera) y el brief del mail, como en el deck del equipo
function pintarCierre() {
  const f = FORMATOS.filter(x => sel.f.has(x.id)), c = CREADORES.filter(x => sel.c.has(x.id)), d = CALENDARIO.filter(x => sel.d.has(x.id));
  const gente = c.length ? c : CREADORES;
  const fila = (icono, titulo, dato) => `<li class="fila"><span class="icono-caja">${ic(icono)}</span><span class="fila__titulo">${titulo}</span>${dato}</li>`;
  $('[data-cierre-filas]').innerHTML =
    fila('video', f.length ? f.map(x => esc(x.t)).join(' · ') : `${FORMATOS.length} formatos`, `<span class="fila__dato">${(f.length ? f : FORMATOS).map(x => `<span data-tip="${esc(x.t)}">${ic(x.icono)}</span>`).join('')}</span>`)
    + fila('creadores', `${gente.length} ${gente.length > 1 ? 'creadores' : 'creador'} · ${miles(gente.reduce((a, x) => a + totalDe(x), 0))}`, `<span class="caras caras--apiladas">${gente.map(caraHTML).join('')}</span>`)
    + fila('calendario', d.length ? d.map(x => esc(x.t)).join(' · ') : `${CALENDARIO.length} fechas`, '<span></span>')
    + fila('mundo', `<a href="${CONTACTO.ig.url}" target="_blank" rel="noopener">${CONTACTO.ig.usuario}</a> · <a href="${CONTACTO.web.url}" target="_blank" rel="noopener">${CONTACTO.web.t}</a>`, '<span></span>');
  const cuerpo = ['Hola BIG, queremos avanzar con una propuesta para Natura.', '',
    `Formatos: ${lista(f.map(x => x.t)) || 'a definir'}`, `Creadores: ${lista(c.map(x => x.nombre)) || 'a definir'}`,
    `Fechas: ${lista(d.map(x => `${x.t} (${x.m} ${x.y})`)) || 'a definir'}`, '', 'Quedamos atentos.'].join('\n');
  $('[data-mail]').href = `mailto:${CONTACTO.mail}?subject=${encodeURIComponent(CONTACTO.asunto)}&body=${encodeURIComponent(cuerpo)}`;
}

/* ── la agencia: las cifras cuentan al llegar y las marcas pasan solas ── */
function contarCifras() {
  S.sonar('contar');
  $$('[data-cifra]').forEach((el, i) => {
    const o = { v: 0 }, n = +el.dataset.n, fmt = CIFRA[el.dataset.formatoCifra];
    gsap.to(o, { v: n, duration: REDUCIDO ? 0 : 1.6, delay: .15 * i, ease: 'power3.out', onUpdate: () => { el.textContent = fmt(Math.round(o.v)); } });
  });
}

/* ── líneas y roster: una página por línea ── */
let lineaActual = 0;
function pintarLinea(k, { animar = true } = {}) {
  lineaActual = k;
  const l = LINEAS[k];
  $$('[data-tab]').forEach(b => b.setAttribute('aria-selected', String(+b.dataset.tab === k)));
  const t = $('[data-linea-titulo]');
  t.textContent = l.linea; t.style.setProperty('--c', l.c);
  $('[data-linea-pagina]').innerHTML = LINEAS.map((_, j) => `<i class="punto${j === k ? ' is-actual' : ''}"></i>`).join('');
  $('[data-linea-estado]').textContent = `${CREADORES.length} creadores · ${miles(comunidad)}`;
  $('[data-capa="lineas"] .estado').style.setProperty('--c', l.c);
  const caja = $('[data-linea]');
  caja.style.setProperty('--c', l.c);
  caja.innerHTML = `
    <p class="panel__bajada">${esc(l.d)}</p>
    <ul class="creadores">${l.creadores.map(id => { const c = porId[id]; return `
      <li class="creador">${caraHTML(c)}
        <span class="creador__nombre"><span class="fila__titulo">${esc(c.nombre)}</span><span class="creador__redes">${redesHTML(c)}</span></span>
        ${sumarHTML('c', c.id, ['', ''])}
        <span class="creador__por">${esc(c.p)}</span></li>`; }).join('')}</ul>`;
  $('[data-linea-sig]').firstChild.textContent = k < LINEAS.length - 1 ? LINEAS[k + 1].linea : 'Formatos';
  document.documentElement.style.setProperty('--pagina', l.pagina);
  document.documentElement.style.setProperty('--pagina-forma', l.forma);
  document.documentElement.style.setProperty('--marcador', l.c);
  if (animar && !REDUCIDO) gsap.fromTo(caja.children, { y: 10, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: .5, stagger: .06, ease: 'power2.out' });
}
// el resumen para el PDF: las siete líneas con sus creadores en una lista
function resumirLineas() {
  $('[data-linea-titulo]').textContent = 'Líneas y roster';
  $('[data-linea-titulo]').style.removeProperty('--c');
  $('[data-linea-pagina]').innerHTML = '';
  $('[data-linea-sig]').style.display = 'none';
  $('[data-linea]').innerHTML = `<ul class="filas filas--resumen">${LINEAS.map(l => `
    <li class="fila">${productoHTML(l)}<span><span class="fila__titulo">${esc(l.linea)}</span><span class="fila__bajada">${l.creadores.map(id => esc(porId[id].nombre)).join(' · ')}</span></span>
      <span class="caras caras--apiladas">${l.creadores.map(id => caraHTML(porId[id])).join('')}</span></li>`).join('')}</ul>`;
}

/* ── formatos: el que se mira va al detalle y al teléfono, que pasa sus creadores ── */
let formatoVisto = 0, creadorVisto = 0, relojTelefono = null;
function verFormato(i, { sonar = true } = {}) {
  formatoVisto = i; creadorVisto = 0;
  const f = FORMATOS[i];
  $$('[data-formato]').forEach(b => b.setAttribute('aria-selected', String(+b.dataset.i === i)));
  const det = $('[data-formato-detalle]');
  det.innerHTML = `<p class="detalle__texto">${esc(f.d)}</p>
    <div class="detalle__pie"><span class="caras caras--apiladas caras--medianas">${f.cr.map(id => caraHTML(porId[id])).join('')}</span>${sumarHTML('f', f.id, ['Sumar a la propuesta', 'En la propuesta'])}</div>`;
  if (sonar && !REDUCIDO) gsap.fromTo(det.children, { y: 6, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: .4, stagger: .05 });
  pintarPantalla();
  if (sonar) S.sonar('deslizar', 1);
}
function pintarPantalla() {
  const f = FORMATOS[formatoVisto], c = porId[f.cr[creadorVisto]];
  const foto = $('[data-pantalla-foto]');
  foto.src = c.foto;
  if (!REDUCIDO) gsap.fromTo(foto, { scale: 1.08, opacity: .4 }, { scale: 1, opacity: 1, duration: .8, ease: 'power2.out' });
  $('[data-pantalla-icono]').innerHTML = ic(f.icono);
  $('[data-pantalla-cara]').innerHTML = `${caraHTML(c)}<span>${esc(c.nombre)}</span>`;
  $('[data-avance]').innerHTML = f.cr.map((_, j) => `<i><b style="transform:scaleX(${j < creadorVisto ? 1 : 0})"></b></i>`).join('');
  const b = $$('[data-avance] b')[creadorVisto];
  if (!REDUCIDO) gsap.fromTo(b, { scaleX: 0 }, { scaleX: 1, duration: 3, ease: 'none' });
  else b.style.transform = 'none';
  clearTimeout(relojTelefono);
  if (PASOS[nav.i]?.parada === 'formatos') relojTelefono = setTimeout(() => { creadorVisto = (creadorVisto + 1) % f.cr.length; pintarPantalla(); }, 3000);
}

/* ── calendario: la fecha que se mira muestra su texto, sus líneas y sus creadores; el producto 3D es el de su línea ── */
function verMes(i, { sonar = true } = {}) {
  mesVisto = i;
  const m = CALENDARIO[i];
  $$('[data-mes]').forEach(b => b.setAttribute('aria-selected', String(+b.dataset.i === i)));
  const det = $('[data-mes-detalle]');
  det.innerHTML = `<p class="detalle__titulo">${esc(m.t)}<span>${m.m} ${m.y}</span></p><p class="detalle__texto">${esc(m.d)}</p>
    <div class="detalle__pie"><span class="caras caras--apiladas caras--medianas">${m.l.map(id => productoHTML(lineaPorId[id])).join('')}${m.cr.map(id => caraHTML(porId[id])).join('')}</span>${sumarHTML('d', m.id, ['Sumar esta fecha', 'Fecha sumada'])}</div>`;
  if (sonar && !REDUCIDO) gsap.fromTo(det.children, { y: 6, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: .4, stagger: .05 });
  document.documentElement.style.setProperty('--marcador', lineaPorId[m.l[0]].c);
  if (sonar) S.sonar('deslizar', 1);
  if (objeto && PASOS[nav.i]?.parada === 'calendario') {
    const antes = objeto.actual, prod = lineaPorId[m.l[0]].producto;
    if (antes !== prod) { objeto.mostrar(prod); gsap.to(trazo, { strokeDashoffset: 1, duration: .2, overwrite: true, onComplete: () => setTimeout(() => marcar(true), 450) }); }
  }
}

/* ═══ los productos 3D ═══ */
let objeto = null;
async function cargarObjeto(alCargar) {
  try {
    const prueba = document.createElement('canvas');
    if (!(prueba.getContext('webgl2') || prueba.getContext('webgl'))) throw new Error('sin webgl');
    const { crearObjeto } = await import('./objeto.js');
    const productos = Object.fromEntries(LINEAS.map(l => [l.producto, `assets/productos/${l.producto}.webp`]));
    objeto = await crearObjeto($('.objeto'), { productos, inicial: 'tododia', reducido: REDUCIDO, guardarCuadro: MODO_PDF, alCargar });
  } catch (e) {
    console.warn('Sin 3D:', e.message);
    document.body.classList.add('sin-webgl');
  }
}
const ancla = nombre => $(`.capa[data-capa="${nombre}"] [data-ancla]`).getBoundingClientRect();
addEventListener('resize', () => { if (objeto && nav.listo) objeto.poner(ancla(PASOS[nav.i].parada)); marcar(false); });

/* ── el círculo de la consultora: se dibuja a mano alrededor del producto cuando llega ── */
const marcador = $('[data-marcador]'), trazo = $('path', marcador);
function marcar(dibujar = true) {
  const x = PASOS[nav.i];
  if (!nav.adentro || !x || !CON_CIRCULO.includes(x.parada) || !objeto) {
    marcador.classList.remove('is-visible');
    return;
  }
  // el círculo abraza al producto: su ancho sale del ancho del producto que se ve (Kaiak es más ancho que el labial)
  // el trazo ocupa el 83 % del ancho y el 88 % del alto del cuadro: se agranda para envolver al producto entero (si
  // queda más chico, pasa por detrás y se ven pedazos de línea sueltos)
  const r = ancla(x.parada), w = r.height * Math.max(.75, objeto.ancho() * 1.45 + .32), h = r.height * 1.34;
  Object.assign(marcador.style, { left: `${r.left + r.width / 2 - w / 2}px`, top: `${r.top + r.height / 2 - h / 2 - r.height * .03}px`, width: `${w}px`, height: `${h}px` });
  trazo.style.strokeWidth = `${3.4 * 200 / w}`;
  marcador.classList.add('is-visible');
  if (dibujar) gsap.fromTo(trazo, { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: REDUCIDO ? 0 : 1.1, ease: 'power2.inOut', overwrite: true, onStart: () => S.sonar('trazo') });
}

/* ═══ los fondos: cada parada es una página. Al pasar, la nueva entra con un pliegue de hoja ═══ */
function pintarFondo(nombre, dir = 1) {
  const nuevo = $(`[data-fondo="${nombre}"]`);
  if (nuevo.classList.contains('is-vivo')) return;
  $$('[data-fondo]').forEach(f => { f.classList.remove('is-arriba'); if (f !== nuevo && f.classList.contains('is-vivo')) f.classList.add('is-saliendo'); });
  nuevo.classList.add('is-vivo', 'is-arriba');
  const listo = () => $$('[data-fondo]').forEach(f => { if (f !== nuevo) f.classList.remove('is-vivo', 'is-saliendo'); });
  if (REDUCIDO || !nav.adentro) { gsap.set(nuevo, { clipPath: 'none' }); listo(); return; }
  const desde = dir > 0 ? 'inset(0 0 0 100%)' : 'inset(0 100% 0 0)';
  gsap.fromTo(nuevo, { clipPath: desde }, { clipPath: 'inset(0 0% 0 0%)', duration: 1.05, ease: 'power3.inOut', onComplete: () => { gsap.set(nuevo, { clipPath: 'none' }); listo(); } });
  const pl = $('.pliegue');
  gsap.fromTo(pl, { xPercent: dir > 0 ? 100 : -100, autoAlpha: 1, scaleX: dir > 0 ? 1 : -1 }, { xPercent: 0, duration: 1.05, ease: 'power3.inOut', onComplete: () => gsap.set(pl, { autoAlpha: 0 }) });
  S.sonar('hoja', dir);
}

/* ═══ la portada: la revista cerrada, sin texto ═══
   Las hojas de Natura flotan y se corren del puntero. El producto se agarra y se gira; un toque al producto o a la
   tapa (o un gesto, ↓ o Enter) abre la revista: la tapa gira sobre el lomo y la primera página crece desde adentro. */
const hojas = [];
function armarHojas() {
  const E = MARCA.estetica, colores = [E.suave, '#ffffff', E.suave, E.secundario, '#ffe6da'];
  const caja = $('[data-hojas]');
  for (let i = 0; i < 12; i++) {
    const el = document.createElement('i');
    el.className = 'hoja';
    const t = 22 + ((i * 37) % 70);
    const ang = i / 12 * Math.PI * 2 + .3, rad = .34 + ((i * 13) % 10) / 45;
    el.style.cssText = `width:${t}px;height:${t * 1.35}px;background:${colores[i % colores.length]}`;
    caja.append(el);
    hojas.push({ el, t, bx: .5 + Math.cos(ang) * rad * (innerHeight / innerWidth) * 1.3, by: .5 + Math.sin(ang) * rad, x: 0, y: 0, f: Math.random() * 6, r: (i * 47) % 360 });
  }
}
const puntero = { x: -1e4, y: -1e4 };
function moverHojas(t) {
  for (const g of hojas) {
    let x = g.bx * innerWidth + Math.sin(t * .5 + g.f) * 12, y = g.by * innerHeight + Math.cos(t * .4 + g.f) * 14;
    const dx = x - puntero.x, dy = y - puntero.y, d = Math.hypot(dx, dy);
    if (d < 180 && !REDUCIDO) { const k = (180 - d) / 180 * 60; x += dx / d * k; y += dy / d * k; }
    g.x += (x - g.x) * .1; g.y += (y - g.y) * .1;
    g.el.style.transform = `translate(${g.x - g.t / 2}px,${g.y - g.t * .67}px) rotate(${g.r + Math.sin(t * .7 + g.f) * 14}deg)`;
  }
}
(function bucleHojas() { if (!nav.adentro && !document.hidden) moverHojas(performance.now() / 1000); if (!nav.adentro) requestAnimationFrame(bucleHojas); })();

// agarrar y girar el producto (en todas las paradas; en la portada, un toque abre la revista)
let agarre = null;
addEventListener('pointerdown', e => {
  if (!nav.listo || e.target.closest('button, a, .recuadro, .barra, .mando')) return;
  if (!nav.adentro && e.target.closest('[data-tapa]') && !(objeto && objeto.tocado(e.clientX, e.clientY))) { abrir(); return; }
  if (!objeto || !objeto.tocado(e.clientX, e.clientY)) return;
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
    agarre.v = dx / Math.max(1, ahora - agarre.lt) * 1000 / Math.max(80, objeto.rectPantalla().alto * .3);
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
  if (toque) { if (!nav.adentro) abrir(); else { objeto.saltar(); S.sonar('saltar'); } }
  else S.sonar('soltar');
});

function abrir() {
  if (nav.adentro || !nav.listo) return;
  nav.adentro = true;
  if (!objeto || REDUCIDO) { $('[data-revista]').classList.add('is-abierta'); gsap.set('[data-revista]', { autoAlpha: 0 }); llegar(true); return; }
  S.sonar('destapar');
  const revista = $('[data-revista]'), rv = revista.getBoundingClientRect(), a = ancla('portada');
  // 1 · el producto está parado delante de la tapa: antes de que la tapa gire hacia afuera, salta a un costado
  // (a la derecha de la revista; en el teléfono, arriba y más chico), fuera del recorrido de la tapa
  const costado = vertical()
    ? { left: innerWidth / 2 - a.width * .25, top: Math.max(8, rv.top - a.height * .5), width: a.width * .5, height: a.height * .5 }
    : { left: Math.min(innerWidth - a.width * .9, rv.right + a.width * .15), top: a.top - a.height * .08, width: a.width, height: a.height };
  objeto.ir(costado, { dur: .75, arco: .35 });
  // 2 · la tapa gira sobre el lomo cuando el producto ya salió de adelante; las hojas se van volando
  gsap.to('[data-tapa]', { rotateY: -168, duration: 1.15, delay: .4, ease: 'power3.inOut' });
  hojas.forEach((g, i) => gsap.to(g.el, { y: `-=${innerHeight * .7}`, x: `+=${(i % 2 ? 1 : -1) * 80}`, rotate: `+=${120 + i * 12}`, opacity: 0, duration: 1.1 + (i % 4) * .15, ease: 'power2.in', delay: .3 + i * .02 }));
  // 3 · la revista crece hasta ser la página y el producto viaja a la primera parada
  gsap.to(revista, { scale: 2.6, autoAlpha: 0, duration: 1, delay: 1.35, ease: 'power3.in', onComplete: () => revista.classList.add('is-abierta') });
  setTimeout(() => llegar(false), 1550);
}
function llegar(rapido) {
  nav.adentro = true;
  document.body.classList.remove('sin-barra', 'en-portada');
  $('.mando').classList.add('is-visible');
  const destino = PARADAS.indexOf(location.hash.slice(1));
  irA(destino > 0 ? pasoDe(PARADAS[destino]) : 1, { corte: rapido });
}

/* ═══ navegación: un gesto, un paso ═══ */
function irA(n, { corte = false } = {}) {
  const i = typeof n === 'number' ? n : pasoDe(n);
  if (i < 1 || i >= PASOS.length || !nav.adentro) return;
  const desde = nav.i, antes = PASOS[desde];
  if (i === desde && !corte) return;
  ocultarTip();
  nav.i = i;
  const x = PASOS[i], nombre = x.parada, mismaParada = antes && antes.parada === nombre && !corte;
  document.body.dataset.parada = nombre;
  history.replaceState(null, '', `#${nombre}`);
  if (nombre === 'lineas') pintarLinea(x.sub, { animar: mismaParada });
  else if (nombre === 'calendario') document.documentElement.style.setProperty('--marcador', lineaPorId[CALENDARIO[mesVisto].l[0]].c);
  else document.documentElement.style.setProperty('--marcador', nombre === 'conversemos' ? MARCA.estetica.secundario : MARCA.estetica.primario);
  pintarFondo(nombre, i >= desde ? 1 : -1);
  // el producto: si es otra parada, viaja al ancla; si cambia de línea, cambia de producto en el lugar
  if (objeto) {
    const prod = productoDe(x);
    if (corte) { objeto.poner(ancla(nombre)); objeto.mostrar(prod, { dur: 0 }); }
    else if (mismaParada) objeto.mostrar(prod);
    else { objeto.ir(ancla(nombre), { dur: 1.4, arco: vertical() ? .22 : .4 }); setTimeout(() => objeto.mostrar(prod), 380); }
    objeto.estado.auto = nombre === 'big' || nombre === 'conversemos' ? .42 : .3;
    gsap.to(objeto.estado, { visible: SIN_PRODUCTO.includes(nombre) ? 0 : 1, duration: corte || REDUCIDO ? 0 : .5, delay: SIN_PRODUCTO.includes(nombre) ? 0 : .3, overwrite: 'auto' });
  }
  if (mismaParada) {
    // misma página de la revista, otra línea: el fondo cambia de color y el círculo se vuelve a dibujar
    if (!REDUCIDO) gsap.fromTo('[data-capa="lineas"] .recuadro', { x: 10 * Math.sign(i - desde) }, { x: 0, duration: .6, ease: 'power3.out' });
    S.sonar('hoja', Math.sign(i - desde));
    gsap.to(trazo, { strokeDashoffset: 1, duration: .25, ease: 'power2.in', overwrite: true, onComplete: () => setTimeout(() => marcar(true), 450) });
  } else {
    const demora = corte ? .35 : .75;
    $$('.capa').forEach(c => {
      const viva = c.dataset.capa === nombre;
      c.classList.toggle('is-viva', viva);
      gsap.to(c, { autoAlpha: viva ? 1 : 0, duration: REDUCIDO ? 0 : viva ? .6 : .28, delay: viva ? demora : 0, ease: 'power2.out', overwrite: true });
      if (viva && !REDUCIDO) gsap.fromTo($('.recuadro', c), { y: 18, scale: .985 }, { y: 0, scale: 1, duration: .8, delay: demora, ease: 'power3.out' });
    });
    marcador.classList.remove('is-visible');
    gsap.set(trazo, { strokeDashoffset: 1 });
    clearTimeout(marcar.t);
    marcar.t = setTimeout(() => marcar(true), corte ? 200 : 1350);
    clearTimeout(relojTelefono);
    if (nombre === 'formatos') setTimeout(() => { creadorVisto = 0; pintarPantalla(); }, demora * 600);
    if (nombre === 'big') setTimeout(contarCifras, demora * 1000);
    if (nombre === 'trabajos' && !REDUCIDO) gsap.fromTo('.recorte', { y: 40, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: .9, stagger: .08, delay: demora, ease: 'back.out(1.4)' });
  }
  S.ambiente(nombre === 'conversemos' ? .9 : 1);
  pintarIsla();
  pintarMando();
  nav.moviendo = true;
  clearTimeout(irA.t);
  irA.t = setTimeout(() => { nav.moviendo = false; esperar(); }, mismaParada ? 700 : 1400);
}
function paso(dir) {
  if (!nav.listo) return;
  if (!nav.adentro) { if (dir > 0) abrir(); return; }
  const sig = clamp(nav.i + dir, 1, PASOS.length - 1);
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
  const p = PASOS[nav.i]?.parada;
  $$('[data-cap]').forEach(b => { const a = b.dataset.cap === p; b.classList.toggle('is-actual', a); b.toggleAttribute('aria-current', a); });
}
function pintarMando() {
  const sigPaso = PASOS[nav.i + 1];
  const btn = $('[data-mando="adelante"]');
  btn.disabled = !sigPaso;
  if (sigPaso) {
    const linea = sigPaso.parada === 'lineas' ? LINEAS[sigPaso.sub] : null;
    const cap = CAPITULOS.find(c => c.id === sigPaso.parada);
    $('.mando__icono use').setAttribute('href', `#i-${cap.icono}`);
    const nombre = linea ? linea.linea : cap.nombre;
    btn.dataset.tip = nombre; btn.setAttribute('aria-label', `Siguiente: ${nombre}`);
  }
  $('[data-mando="atras"]').disabled = nav.i <= 1;
}
$('[data-mando="adelante"]').addEventListener('click', () => paso(1));
$('[data-mando="atras"]').addEventListener('click', () => paso(-1));
document.addEventListener('click', e => {
  const ir = e.target.closest('[data-ir]');
  if (ir) { S.sonar('paso', 1); irA(ir.dataset.ir); return; }
  if (e.target.closest('[data-linea-sig]')) { paso(1); return; }
  const tab = e.target.closest('[data-tab]');
  if (tab) { S.sonar('cara', +tab.dataset.tab); irA(pasoDe('lineas', +tab.dataset.tab)); return; }
  const sumar = e.target.closest('[data-sumar]');
  if (sumar) { const [k, id] = sumar.dataset.sumar.split(':'); alternar(k, id); return; }
  const fmt = e.target.closest('[data-formato]');
  if (fmt) { verFormato(+fmt.dataset.i); return; }
  const mes = e.target.closest('[data-mes]');
  if (mes) { verMes(+mes.dataset.i); return; }
  if (e.target.closest('[data-destapar]')) abrir();
  if (e.target.closest('.logo')) { e.preventDefault(); S.sonar('tic'); irA(1); }
});
addEventListener('hashchange', () => { const p = PARADAS.indexOf(location.hash.slice(1)); if (p > 0 && nav.adentro && PASOS[nav.i].parada !== PARADAS[p]) irA(PARADAS[p]); });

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
// en el dedo se cancela solo el touchmove: cancelar el touchstart anula los toques (botones, caras, productos)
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
  else if (e.key === 'End' && nav.adentro) { e.preventDefault(); irA(PASOS.length - 1); }
  else if (['ArrowRight', 'ArrowLeft'].includes(e.key) && PASOS[nav.i]?.parada === 'lineas') paso(e.key === 'ArrowRight' ? 1 : -1);
  else if (PASOS[nav.i]?.parada === 'formatos' && ['ArrowRight', 'ArrowLeft'].includes(e.key)) verFormato((formatoVisto + (e.key === 'ArrowRight' ? 1 : FORMATOS.length - 1)) % FORMATOS.length);
  else if (PASOS[nav.i]?.parada === 'calendario' && ['ArrowRight', 'ArrowLeft'].includes(e.key)) verMes((mesVisto + (e.key === 'ArrowRight' ? 1 : CALENDARIO.length - 1)) % CALENDARIO.length);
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

/* ═══ la carga: real (fuentes, el módulo 3D y cada uno de los siete productos), dibujada como una hoja que se llena ═══ */
const nivel = $('.carga__nivel');
let progreso = 0;
const avanzar = v => { progreso = Math.max(progreso, v); nivel.setAttribute('y', String(160 - progreso * 1.6)); };
async function arrancar() {
  if (MODO_PDF) document.body.classList.add('is-pdf');
  armarRecuadros();
  pintarLinea(0, { animar: false });
  armarHojas();
  pintarIsla(); pintarMando(); pintarSonido();
  pintarFondo('portada');
  const t0 = performance.now();
  avanzar(8);
  await Promise.all([
    document.fonts.ready.then(() => avanzar(25)),
    new Promise(r => { if (window.gsap) r(); else addEventListener('load', r, { once: true }); }).then(() => avanzar(35)),
  ]);
  await cargarObjeto(f => avanzar(35 + f * 55));
  avanzar(92);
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
  if (PARADAS.indexOf(location.hash.slice(1)) > 0 || !objeto || MODO_PDF) { $('[data-revista]').classList.add('is-abierta'); gsap.set('[data-revista]', { autoAlpha: 0 }); llegar(true); }
  if (MODO_PDF) armarPdf(window.__deck, { titulo: `${MARCA.nombre} × BIG` });
}
prepararBotonPdf($('[data-pdf]'), { archivo: `${MARCA.nombre} × BIG` });
arrancar();

// para revisar desde la consola, las pruebas y el PDF (pdf.js): el PDF recorre PARADAS (una página por capítulo);
// resumenPdf deja una parada en su versión resumida (las siete líneas en una lista)
const resumenPdf = { lineas: resumirLineas };
window.__deck = {
  irA: (n, op) => irA(typeof n === 'string' ? pasoDe(n) : pasoDe(PARADAS[n]), op), paso, destapar: abrir, nav, PASOS, PARADAS, resumenPdf, frentePdf: 0,
  get objeto() { return objeto; }, sel,
};
