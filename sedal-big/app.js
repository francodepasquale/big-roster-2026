// Sedal × BIG · Una línea por mes. Sobre el deck base de BIG (vía Swiss Medical): la carga (el frasco que se llena),
// la portada (el frasco se agarra, se gira y un toque lo destapa), la navegación (un gesto = un paso), el viaje del frasco
// 3D entre las anclas de cada parada y los recuadros. La idea visual: la página toma el color de la línea que se está
// viendo y el frasco cambia de línea con ella (una vuelta: el cambio pasa de espaldas). Sin sonido.
// Los datos están en datos.js; el frasco en objeto.js; el PDF en pdf.js.
import { MARCA, CONTACTO, LINEAS, ROSTER, FORMATOS, CALENDARIO, PASOS, BIG, CIERRE, GIGANTES } from './datos.js';
import { sprite } from './iconos.js';
import { MODO_PDF, prepararBotonPdf, armarPdf } from './pdf.js';

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const REDUCIDO = matchMedia('(prefers-reduced-motion: reduce)').matches;
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const ic = (id, cls = 'i') => `<svg class="${cls}" aria-hidden="true"><use href="#i-${id}"/></svg>`;
const vertical = () => innerWidth <= 760 || innerWidth / innerHeight < .8;
const anima = () => !REDUCIDO && !MODO_PDF;

document.body.insertAdjacentHTML('afterbegin', sprite());
document.documentElement.style.setProperty('--marca', MARCA.estetica.marca);
document.documentElement.style.setProperty('--tinta', MARCA.estetica.tinta);

/* ═══ el recorrido ═══ */
const PARADAS = ['portada', 'idea', 'lineas', 'formatos', 'calendario', 'proceso', 'hablamos'];
const CAPITULOS = [
  { id: 'idea', icono: 'idea', nombre: 'La idea' },
  { id: 'lineas', icono: 'creadores', nombre: 'Líneas y creadoras' },
  { id: 'formatos', icono: 'video', nombre: 'Los formatos' },
  { id: 'calendario', icono: 'calendario', nombre: 'Calendario 2027' },
  { id: 'proceso', icono: 'plan', nombre: 'El proceso' },
  { id: 'hablamos', icono: 'coordinar', nombre: 'Conversemos' },
];
const nav = { i: 0, listo: false, adentro: false };

/* ═══ datos derivados (en un solo lugar) ═══ */
const linea = Object.fromEntries(LINEAS.map(l => [l.id, l]));
const porId = Object.fromEntries(ROSTER.map(c => [c.id, c]));
const MESES = { Ene: 'Enero', Feb: 'Febrero', Mar: 'Marzo', Abr: 'Abril', May: 'Mayo', Jun: 'Junio', Jul: 'Julio', Ago: 'Agosto', Sep: 'Septiembre', Oct: 'Octubre', Nov: 'Noviembre', Dic: 'Diciembre' };
const millones = n => (n >= 1e6 ? `${(n / 1e6).toFixed(1).replace('.', ',').replace(/,0$/, '')} M` : `${Math.round(n / 1e3)} K`);
const lista = a => (a.length < 2 ? a.join('') : `${a.slice(0, -1).join(', ')} y ${a.at(-1)}`);
const TOTAL = millones(ROSTER.reduce((s, c) => s + c.tot, 0)); // 40,9 M, como en el deck del equipo
const RED = { instagram: 'Instagram', tiktok: 'TikTok', youtube: 'YouTube' };
const foto = c => `assets/fotos/${c.f}`;
const caraHTML = (c, { boton = false, i = 0 } = {}) => {
  const l = linea[c.af];
  const dentro = `<img src="${esc(foto(c))}" alt="" style="object-position:${c.pos || '50% 20%'}">`;
  return boton
    ? `<button class="cara" type="button" role="tab" style="--cc:${l.c}" data-cara="${c.id}" data-i="${i}" aria-selected="false" aria-label="${esc(c.n)}" data-tip="${esc(c.n)}|${esc(c.r)}"><span>${dentro}</span></button>`
    : `<button class="cara" type="button" style="--cc:${l.c}" data-ver="${c.id}" aria-label="Ver a ${esc(c.n)}" data-tip="${esc(c.n)}|${esc(l.n)}"><span>${dentro}</span></button>`;
};
const muestra = (l, { boton = false, i = 0, chica = false, mini = false } = {}) => boton
  ? `<button class="muestra" type="button" role="tab" style="--mc:${l.c};--my:${l.my || '26.3%'}" data-linea="${l.id}" data-i="${i}" aria-selected="false" aria-label="${esc(l.n)}" data-tip="${esc(l.n)}|${esc(l.k)}"><img src="assets/sedal/${esc(l.img)}" alt=""></button>`
  : `<span class="muestra muestra--chica${mini ? ' muestra--mini' : ''}" style="--mc:${l.c};--my:${l.my || '26.3%'}" data-tip="${esc(l.n)}"><img src="assets/sedal/${esc(l.img)}" alt=""></span>`;

/* ═══ el color de la página: el de la línea en foco ═══ */
let lineaFoco = 'ceramidas';
function enfocar(id, { rapido = false } = {}) {
  const l = linea[id]; if (!l) return;
  lineaFoco = id;
  const r = document.documentElement.style;
  r.setProperty('--c', l.c); r.setProperty('--t', l.t);
  $('meta[name="theme-color"]').setAttribute('content', l.c);
  objeto?.linea(id, { rapido: rapido || MODO_PDF });
}

/* ═══ los títulos gigantes: detrás del frasco; cada uno se ajusta al ancho que tiene ═══ */
function partir(texto) {
  const t = texto.toLowerCase();
  if (t.length <= 13) return [t];
  const pal = t.split(' '), mitad = t.length / 2;
  let acum = 0, k = 0;
  for (; k < pal.length - 1; k++) { acum += pal[k].length + 1; if (acum >= mitad) break; }
  return [pal.slice(0, k + 1).join(' '), pal.slice(k + 1).join(' ')];
}
function gigante(nombre, lineas, { animar = true } = {}) {
  const el = $(`[data-gigante="${nombre}"]`); if (!el) return;
  const nuevo = lineas.map(l => `<span>${esc(l)}</span>`).join('');
  if (el.innerHTML === nuevo) return;
  el.innerHTML = nuevo;
  ajustar(el);
  if (animar && anima()) gsap.fromTo(el.children, { yPercent: 28, autoAlpha: 0 }, { yPercent: 0, autoAlpha: 1, duration: .7, stagger: .06, ease: 'power3.out' });
}
function ajustar(el) {
  el.style.fontSize = '100px';
  const ancho = el.clientWidth, mayor = Math.max(...$$('span', el).map(sp => sp.scrollWidth), 1);
  // el tamaño cuenta la historia: «ancho» ocupa toda la pantalla (la marca, el cierre), «enorme» llena el espacio
  // libre (el mes), «medio» nombra lo elegido (la línea) y «chico» acompaña (formatos, proceso)
  const n = el.children.length;
  const TOPE = { ancho: .5, enorme: .42, medio: .2, chico: .075 }[el.dataset.tam] ?? .2;
  const tope = innerHeight * (vertical() ? Math.min(.1, TOPE) : TOPE / (n > 1 && el.dataset.tam !== 'chico' ? 1.6 : 1));
  el.style.fontSize = `${Math.min(tope, 100 * ancho / mayor * .97)}px`;
}
const ajustarGigantes = () => $$('[data-gigante]').forEach(ajustar);
addEventListener('resize', ajustarGigantes);

/* ═══ los recuadros: se llenan una vez con los datos ═══ */
function armarRecuadros() {
  for (const [k, v] of Object.entries(GIGANTES)) gigante(k, v, { animar: false });

  // la idea
  $('[data-idea-titulo]').textContent = 'Ocho líneas, una creadora para cada una.';
  $('[data-idea-bajada]').textContent = 'Doce creadoras y ocho líneas para explorar un trabajo mensual o semestral.';
  $('[data-idea-panel]').innerHTML = `
    <div class="fila fila--grande"><span class="caras caras--apiladas">${ROSTER.map(c => caraHTML(c)).join('')}</span>
      <span class="fila__dato"><span class="cifra-chica" data-contar="${TOTAL}">${TOTAL}</span></span></div>
    <p class="fila__bajada fila__bajada--pie">seguidores sumados en Instagram, TikTok y YouTube</p>
    <div class="fila fila--grande"><span class="muestras muestras--fila">${LINEAS.map(l => muestra(l, { chica: true })).join('')}</span>
      <span class="fila__dato"><span class="cifra-chica" data-contar="12">12</span></span></div>
    <p class="fila__bajada fila__bajada--pie">meses, con una línea foco por mes</p>`;

  // las líneas: el estante
  $('[data-muestras="lineas"]').innerHTML = LINEAS.map((l, i) => muestra(l, { boton: true, i })).join('');


  // los formatos: el selector de seis
  $('[data-formatos]').innerHTML = FORMATOS.map((f, i) => `
    <button class="selector__op" type="button" role="tab" aria-selected="false" data-formato="${i}" aria-label="${esc(f.t)}" data-tip="${esc(f.t)}|${esc(f.k)}">${ic(f.icono)}</button>`).join('');

  // el calendario: doce meses en dos semestres (dos filas)
  $('[data-meses]').innerHTML = CALENDARIO.map((m, i) => {
    const l = linea[m.l];
    return `<button class="mes" type="button" role="tab" aria-selected="false" data-mes="${i}" style="--mc:${l.c};--mt:${l.t}" aria-label="${MESES[m.m]}: ${esc(m.t)}" data-tip="${MESES[m.m]}|${esc(l.n)}">${m.m}</button>`;
  }).join('');

  // el proceso
  $('[data-pasos]').innerHTML = PASOS.map(p => `
    <div class="tarjeta tarjeta--chica"><span class="icono-caja">${ic(p.icono)}</span>
      <span class="tarjeta__titulo">${esc(p.t)}</span><span class="tarjeta__texto">${esc(p.d)}</span></div>`).join('');

  // el cierre: BIG, sus números, Unilever y las marcas
  $('[data-cierre-titulo]').textContent = CIERRE.titulo;
  $('[data-cierre-bajada]').textContent = CIERRE.bajada;
  $('[data-numeros]').innerHTML = BIG.numeros.map(n => `
    <div class="numero"><span class="numero__cifra" data-n="${n.n}" data-pre="${n.pre}" data-suf="${n.suf}">${n.pre}${n.n.toLocaleString('es-AR')}${n.suf}</span><span class="numero__texto">${esc(n.t)}</span></div>`).join('');
  $('[data-unilever]').innerHTML = `
    <div class="fila fila--unilever"><span class="logos">${BIG.unilever.logos.map(([n, f]) => `<img src="assets/marcas/${f}" alt="${esc(n)}" data-tip="${esc(n)}">`).join('')}</span>
      <span class="fila__titulo">${esc(BIG.unilever.texto)}</span></div>
    <div class="contactos">
      <a class="contacto" href="${CONTACTO.instagram.url}" target="_blank" rel="noopener" data-tip="Instagram|${CONTACTO.instagram.usuario}">${ic('instagram')}${esc(CONTACTO.instagram.usuario)}</a>
      <a class="contacto" href="${CONTACTO.web.url}" target="_blank" rel="noopener" data-tip="La web de BIG">${ic('mundo')}${esc(CONTACTO.web.nombre)}</a>
    </div>`;
  const logos = BIG.marcas.map(([n, f]) => `<img src="assets/marcas/${f}" alt="${esc(n)}" loading="lazy">`).join('');
  $('[data-cinta]').innerHTML = `<div class="cinta__tira">${logos}${logos.replace(/alt="[^"]*"/g, 'alt="" aria-hidden="true"')}</div>`;
  const cuerpo = `Hola, BIG. Vimos la propuesta para ${MARCA.nombre}: ${ROSTER.length} creadoras y ${LINEAS.length} líneas, con una línea foco por mes. ¿Hablamos?`;
  $('[data-mail]').dataset.tip = CONTACTO.mail;
  $('[data-mail]').href = `mailto:${CONTACTO.mail}?subject=${encodeURIComponent(CONTACTO.asunto)}&body=${encodeURIComponent(cuerpo)}`;
}

const entrar = (sel, extra = {}) => { if (anima()) gsap.fromTo(sel, { y: 10, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: .45, stagger: .05, ease: 'power2.out', ...extra }); };

/* ── líneas y creadoras: la línea elegida pinta la página, cambia el frasco y el título gigante; abajo, sus creadoras ── */
let lineaActual = 0;
function elegirLinea(i, { creadora = null } = {}) {
  lineaActual = (i + LINEAS.length) % LINEAS.length;
  const l = LINEAS[lineaActual];
  $$('[data-muestras="lineas"] [data-linea]').forEach(b => b.setAttribute('aria-selected', String(+b.dataset.i === lineaActual)));
  enfocar(l.id);
  gigante('lineas', partir(l.n));
  const meses = CALENDARIO.filter(m => m.l === l.id).map(m => MESES[m.m]);
  $('[data-linea-frase]').innerHTML = `<span class="frase__k">${esc(l.k)}</span><p class="frase">${esc(l.d)}</p>
    <p class="frase__texto">${esc(l.i)}.</p><span class="frase__k frase__k--pie">${ic('calendario')}${esc(lista(meses))}</span>`;
  entrar('[data-linea-frase] > *');
  // sus creadoras (una o dos): la pedida, o la primera
  const quienes = ROSTER.filter(c => c.af === l.id);
  const id = creadora && quienes.some(c => c.id === creadora) ? creadora : quienes[0].id;
  elegirCreadora(ROSTER.findIndex(c => c.id === id));
}
// la creadora elegida: su clip en el teléfono (al lado del frasco de su línea), su ficha y su idea para la línea
let creadoraActual = 0;
function elegirCreadora(i) {
  creadoraActual = (i + ROSTER.length) % ROSTER.length;
  const c = ROSTER[creadoraActual];
  const quienes = ROSTER.filter(x => x.af === c.af);
  pintarTelefono(c);
  $('[data-perfil]').innerHTML = `
    <div class="perfil__cabeza">
      <span class="caras caras--linea" role="tablist" aria-label="Creadoras de la línea">${quienes.map(x => caraHTML(x, { boton: true, i: ROSTER.indexOf(x) })).join('')}</span>
      <span class="perfil__total" data-tip="Seguidores|Instagram, TikTok y YouTube" data-contar="${millones(c.tot)}">${millones(c.tot)}</span></div>
    <span class="perfil__nombre">${esc(c.n)}</span><span class="perfil__rol">${esc(c.r)}</span>
    <div class="redes">${c.redes.map(([red, n, url]) => `<a class="red" href="${esc(url)}" target="_blank" rel="noopener" data-tip="${RED[red]}">${ic(red)}<span data-contar="${esc(n)}">${esc(n)}</span></a>`).join('')}</div>
    <p class="idea__texto">${esc(c.p)}</p>`;
  $$('[data-perfil] [data-cara]').forEach(b => b.setAttribute('aria-selected', String(+b.dataset.i === creadoraActual)));
  entrar('[data-perfil] > *');
  // si recién se llega a la parada, espera a que entre el recuadro; si se cambia de creadora, cuenta enseguida
  contar($('[data-perfil]'), { demora: performance.now() - (irA.desde || 0) < 300 ? .8 : .15, dur: 1.1 });
}
// una cara de otra parada lleva a su línea, con ella elegida
function verCreadora(id) {
  const c = porId[id]; if (!c) return;
  lineaActual = LINEAS.findIndex(l => l.id === c.af);
  if (PARADAS[nav.i] === 'lineas') elegirLinea(lineaActual, { creadora: id });
  else { verCreadora.id = id; irA('lineas'); }
}
// el resumen del PDF: las ocho líneas, cada una con su frase y sus creadoras
function resumirLineas() {
  $('[data-muestras="lineas"]').hidden = true;
  $('[data-linea-frase]').innerHTML = `<p class="frase">Ocho líneas, una creadora para cada una.</p>`;
  $('[data-perfil]').innerHTML = `<ul class="filas filas--resumen">${LINEAS.map(l => { const q = ROSTER.filter(c => c.af === l.id); return `
    <li class="fila">${muestra(l, { chica: true })}<span><span class="fila__titulo">${esc(l.n)}</span><span class="fila__bajada">${esc(lista(q.map(c => c.n)))}</span></span>
      <span class="caras caras--apiladas">${q.map(c => caraHTML(c)).join('')}</span></li>`; }).join('')}</ul>`;
}
function pintarTelefono(c) {
  const t = $('[data-telefono]');
  const video = c.clip && !MODO_PDF && !REDUCIDO;
  t.innerHTML = `<img src="${esc(foto(c))}" alt="" style="object-position:${c.pos || '50% 20%'}">
    ${video ? `<video muted loop playsinline autoplay preload="auto" poster="${esc(foto(c))}"><source src="assets/video/${esc(c.clip)}" type="video/mp4"></video>` : ''}
    <span class="telefono__usuario">${esc(c.n)}</span>`;
  const v = $('video', t);
  if (v) { v.muted = true; v.addEventListener('playing', () => v.classList.add('is-viva'), { once: true }); if (PARADAS[nav.i] === 'lineas') v.play().catch(() => {}); }
  if (anima()) gsap.fromTo(t, { scale: 1.04, autoAlpha: .4 }, { scale: 1, autoAlpha: 1, duration: .5, ease: 'power2.out' });
}
function tocarVideo() {
  const v = $('[data-telefono] video');
  if (!v) return;
  if (PARADAS[nav.i] === 'lineas') v.play().catch(() => {}); else v.pause();
}

/* ── los formatos: el frasco va pasando por las tres líneas que mejor se lucen ── */
let formatoActual = 0, relojFormato = null;
function elegirFormato(i) {
  formatoActual = (i + FORMATOS.length) % FORMATOS.length;
  const f = FORMATOS[formatoActual];
  $$('[data-formato]').forEach(b => b.setAttribute('aria-selected', String(+b.dataset.formato === formatoActual)));
  gigante('formatos', partir(f.t));
  $('[data-formato-frase]').innerHTML = `<span class="frase__k">${ic('diana')}${esc(f.k)}</span><p class="frase frase--chica">${esc(f.t)}</p><p class="frase__texto">${esc(f.d)}</p>`;
  $('[data-formato-filas]').innerHTML = `<div class="filas">
    ${f.e.map(([icono, t]) => `<div class="fila"><span class="icono-caja">${ic(icono)}</span><span class="fila__titulo">${esc(t)}</span><span></span></div>`).join('')}
    <div class="fila fila--par"><span class="caras caras--chicas">${f.cr.map(id => caraHTML(porId[id])).join('')}</span><span class="muestras muestras--fila">${f.l.map(id => muestra(linea[id], { chica: true })).join('')}</span></div></div>`;
  entrar('[data-formato-frase] > *, [data-formato-filas] .fila');
  // el frasco: las tres líneas del formato, una por vez
  clearInterval(relojFormato);
  let k = 0;
  enfocar(f.l[0]);
  if (anima() && PARADAS[nav.i] === 'formatos') relojFormato = setInterval(() => { if (PARADAS[nav.i] !== 'formatos') return clearInterval(relojFormato); enfocar(f.l[++k % f.l.length]); }, 2600);
}
function resumirFormatos() {
  $('[data-formatos]').hidden = true;
  $('[data-formato-frase]').innerHTML = `<p class="frase">Seis formatos para contar cada línea.</p>`;
  $('[data-formato-filas]').innerHTML = `<div class="grilla grilla--resumen">${FORMATOS.map(f => `
    <div class="tarjeta tarjeta--chica"><span class="icono-caja">${ic(f.icono)}</span><span class="tarjeta__titulo">${esc(f.t)}</span>
      <span class="tarjeta__texto">${esc(f.k)} · ${esc(lista(f.cr.map(id => porId[id].n.split(' ')[0])))}</span></div>`).join('')}</div>`;
}

/* ── el calendario: un mes, su línea, su momento y sus tres creadoras ── */
let mesActual = 0;
function elegirMes(i) {
  mesActual = (i + CALENDARIO.length) % CALENDARIO.length;
  const m = CALENDARIO[mesActual], l = linea[m.l];
  $$('[data-mes]').forEach(b => b.setAttribute('aria-selected', String(+b.dataset.mes === mesActual)));
  enfocar(m.l);
  gigante('calendario', [MESES[m.m].toLowerCase()]);
  $('[data-mes-panel]').innerHTML = `<span class="frase__k">${esc(MESES[m.m])} 2027 · ${mesActual < 6 ? 'primer' : 'segundo'} semestre</span>
    <p class="frase frase--chica">${esc(m.t)}</p><p class="frase__texto">${esc(m.d)}</p>
    <div class="mes__pie"><span class="idea__linea">${muestra(l, { chica: true })}${esc(l.n)}</span><span class="caras caras--chicas">${m.cr.map(id => caraHTML(porId[id])).join('')}</span></div>`;
  entrar('[data-mes-panel] > *');
}
function resumirCalendario() {
  $('[data-mes-panel]').innerHTML = `<ul class="filas filas--resumen filas--dos">${CALENDARIO.map(m => { const l = linea[m.l]; return `
    <li class="fila">${muestra(l, { chica: true })}<span><span class="fila__titulo">${MESES[m.m]} · ${esc(m.t)}</span><span class="fila__bajada">${esc(l.n)}</span></span><span></span></li>`; }).join('')}</ul>`;
  $('[data-mes-panel]').classList.remove('panel--linea');
  $('[data-meses]').closest('.recuadro__panel').hidden = true;
}

/* ── el cierre: el frasco pasa por las ocho líneas ── */
let relojCierre = null;
function cicloCierre() {
  clearInterval(relojCierre);
  if (!anima()) return;
  let k = LINEAS.findIndex(l => l.id === lineaFoco);
  relojCierre = setInterval(() => { if (PARADAS[nav.i] !== 'hablamos') return clearInterval(relojCierre); enfocar(LINEAS[++k % LINEAS.length].id); }, 2400);
}
function contarNumeros() {
  $$('[data-numeros] [data-n]').forEach(el => {
    const n = +el.dataset.n, pre = el.dataset.pre, suf = el.dataset.suf;
    if (!anima()) { el.textContent = `${pre}${n.toLocaleString('es-AR')}${suf}`; return; }
    const o = { v: 0 };
    gsap.to(o, { v: n, duration: 1.6, delay: .9, ease: 'power3.out', onUpdate: () => { el.textContent = `${pre}${Math.round(o.v).toLocaleString('es-AR')}${suf}`; } });
  });
}
// las cifras cuentan desde cero cada vez que aparecen: data-contar="31,4 M" (el texto final, en formato es-AR)
function contar(scope, { demora = 0, dur = 1.3 } = {}) {
  $$('[data-contar]', scope).forEach(el => {
    const fin = el.dataset.contar, m = fin.match(/^([^\d]*)([\d.,]+)(.*)$/);
    if (!m || !anima()) { el.textContent = fin; return; }
    const [, pre, num, suf] = m, dec = (num.split(',')[1] || '').length, n = parseFloat(num.replace(/\./g, '').replace(',', '.'));
    const o = { v: 0 };
    gsap.killTweensOf(el._cuenta || {});
    el._cuenta = o;
    el.textContent = `${pre}${(0).toLocaleString('es-AR', { minimumFractionDigits: dec, maximumFractionDigits: dec })}${suf}`;
    gsap.to(o, { v: n, duration: dur, delay: demora, ease: 'power3.out', onUpdate: () => { el.textContent = `${pre}${o.v.toLocaleString('es-AR', { minimumFractionDigits: dec, maximumFractionDigits: dec })}${suf}`; }, onComplete: () => { el.textContent = fin; } });
  });
}

/* ═══ el objeto 3D: el frasco ═══ */
let objeto = null;
async function cargarObjeto(avance) {
  try {
    const prueba = document.createElement('canvas');
    if (!(prueba.getContext('webgl2') || prueba.getContext('webgl'))) throw new Error('sin webgl');
    const { crearObjeto } = await import('./objeto.js?v=1');
    objeto = await crearObjeto($('.objeto'), { lineas: LINEAS, inicial: lineaFoco, reducido: REDUCIDO, guardarCuadro: MODO_PDF, avance });
  } catch (e) {
    console.warn('Sin 3D:', e.message);
    document.body.classList.add('sin-webgl');
  }
}
const ancla = nombre => $(`.capa[data-capa="${nombre}"] [data-ancla]`).getBoundingClientRect();
// la inclinación de packshot en cada parada (como el pote de Lunéa): más marcada cuando está grande y solo
// (el frasco se inclina hacia el recuadro: arriba a la derecha si está a la izquierda, y al revés)
const TILT = { portada: -.16, idea: -.26, lineas: .16, formatos: -.2, calendario: .22, proceso: -.28, hablamos: .24 };
addEventListener('resize', () => { if (objeto && nav.listo) objeto.poner(ancla(PARADAS[nav.i])); });

/* ═══ los fondos ═══ */
function pintarFondo(nombre) {
  $$('[data-fondo]').forEach(f => f.classList.toggle('is-vivo', f.dataset.fondo === nombre));
}

/* ═══ la portada: solo el frasco sobre su color. Se agarra y se gira; un toque lo destapa ═══ */
let agarre = null;
const moverSobre = { ultimo: false };
addEventListener('pointerdown', e => {
  if (!objeto || !nav.listo || e.target.closest('button, a, .recuadro, .barra, .mando')) return;
  if (!objeto.tocado(e.clientX, e.clientY)) return;
  agarre = { id: e.pointerId, x: e.clientX, lx: e.clientX, t: performance.now(), lt: performance.now(), v: 0, movio: false };
  document.body.classList.add('agarrando');
});
addEventListener('pointermove', e => {
  if (agarre && e.pointerId === agarre.id) {
    const ahora = performance.now(), dx = e.clientX - agarre.lx;
    agarre.movio ||= Math.abs(e.clientX - agarre.x) > 6;
    objeto.arrastrar(dx);
    agarre.v = dx / Math.max(1, ahora - agarre.lt) * 1000 / Math.max(60, objeto.rectPantalla().alto * .2);
    agarre.lx = e.clientX; agarre.lt = ahora;
    return;
  }
  if (!objeto || !nav.listo) return;
  // sobre el frasco, o sobre el botón de abrir en la portada: la tapa se entreabre
  const sobre = objeto.tocado(e.clientX, e.clientY) || (!nav.adentro && !!e.target.closest?.('.abrir'));
  if (sobre !== moverSobre.ultimo) { objeto.sobre(sobre); document.body.classList.toggle('sobre-objeto', sobre); moverSobre.ultimo = sobre; }
}, { passive: true });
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
  document.body.classList.remove('en-portada'); // el botón de abrir se va enseguida
  if (!objeto || REDUCIDO) { llegar(true); return; }
  objeto.destapar({ quedar: .4 });
  // la tapa se abre y el color de la idea se abre en círculo desde el frasco
  const { cx, cy } = objeto.rectPantalla();
  const revela = $('.revela');
  gsap.set(revela, { visibility: 'visible', clipPath: `circle(0px at ${cx}px ${cy}px)` });
  gsap.to(revela, { clipPath: `circle(${Math.hypot(innerWidth, innerHeight)}px at ${cx}px ${cy}px)`, duration: 1.1, delay: .35, ease: 'power3.in', onComplete: () => { pintarFondo(PARADAS[nav.i]); gsap.set(revela, { visibility: 'hidden' }); } });
  setTimeout(() => llegar(false), 700);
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
  irA.desde = performance.now();
  document.body.dataset.lado = $(`.capa[data-capa="${nombre}"]`).dataset.lado || 'der'; // el mando va debajo del frasco
  history.replaceState(null, '', `#${nombre}`);
  pintarFondo(nombre);
  clearInterval(relojFormato); clearInterval(relojCierre);
  // la línea en foco de cada parada (el frasco y el color de la página)
  if (nombre === 'idea') { enfocar('ceramidas', { rapido: corte }); contar($('[data-idea-panel]'), { demora: corte ? .3 : .9, dur: 1.6 }); }
  if (nombre === 'lineas') { elegirLinea(lineaActual, { creadora: verCreadora.id }); verCreadora.id = null; }
  if (nombre === 'formatos') elegirFormato(formatoActual);
  if (nombre === 'calendario') elegirMes(mesActual);
  if (nombre === 'hablamos') { cicloCierre(); contarNumeros(); }
  tocarVideo();
  const demora = corte ? .3 : .65;
  if (objeto) {
    if (corte) { objeto.poner(ancla(nombre)); objeto.estado.tilt = TILT[nombre]; }
    else objeto.ir(ancla(nombre), { dur: 1.35, vueltas: Math.abs(i - desde) > 1 ? 2 : 1, arco: vertical() ? .15 : .3, tilt: TILT[nombre] });
  }
  $$('.capa').forEach(c => {
    const viva = c.dataset.capa === nombre;
    c.classList.toggle('is-viva', viva);
    gsap.to(c, { autoAlpha: viva ? 1 : 0, duration: REDUCIDO ? 0 : viva ? .6 : .28, delay: viva ? demora : 0, ease: 'power2.out', overwrite: true });
    if (viva && !REDUCIDO) gsap.fromTo($('.recuadro', c), { x: vertical() ? 0 : c.dataset.lado === 'izq' ? -60 : 60, y: vertical() ? 18 : 0, scale: .985 }, { x: 0, y: 0, scale: 1, duration: .9, delay: demora, ease: 'power3.out' });
  });
  pintarIsla();
  pintarMando();
  clearTimeout(irA.t);
  irA.t = setTimeout(esperar, 1400);
}
function paso(dir) {
  if (!nav.listo) return;
  if (!nav.adentro) { if (dir > 0) destapar(); return; }
  const sig = clamp(nav.i + dir, 1, PARADAS.length - 1);
  if (sig !== nav.i) irA(sig);
}
function esperar() { $('[data-mando="adelante"]').classList.toggle('late', nav.adentro && nav.i <= 2); }

function pintarIsla() {
  const isla = $('[data-isla]');
  if (!isla.children.length) {
    isla.innerHTML = CAPITULOS.map(c => `<button class="isla__cap" type="button" data-cap="${c.id}" aria-label="${esc(c.nombre)}" data-tip="${esc(c.nombre)}">${ic(c.icono)}</button>`).join('');
    isla.addEventListener('click', e => { const b = e.target.closest('[data-cap]'); if (b) irA(b.dataset.cap); });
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
  if (cara) { elegirCreadora(+cara.dataset.i); return; }
  // una cara en otra parada lleva a su ficha
  const ver = e.target.closest('[data-ver]');
  if (ver) { verCreadora(ver.dataset.ver); return; }
  const lin = e.target.closest('[data-linea]');
  if (lin) { elegirLinea(+lin.dataset.i); return; }
  const fo = e.target.closest('[data-formato]');
  if (fo) { elegirFormato(+fo.dataset.formato); return; }
  const me = e.target.closest('button[data-mes]');
  if (me) { elegirMes(+me.dataset.mes); return; }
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
  else if (lado && p === 'lineas') elegirLinea(lineaActual + lado);
  else if (lado && p === 'formatos') elegirFormato(formatoActual + lado);
  else if (lado && p === 'calendario') elegirMes(mesActual + lado);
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

/* ═══ la carga: real; el frasco se llena (cada pack armado suma) y después entra el frasco 3D ═══ */
const nivel = $('.carga__nivel');
let progreso = 0;
const avanzar = v => { progreso = Math.max(progreso, v); nivel.style.transform = `scaleY(${progreso / 100})`; };
async function arrancar() {
  if (MODO_PDF) document.body.classList.add('is-pdf');
  enfocar('ceramidas');
  armarRecuadros();
  document.fonts.ready.then(ajustarGigantes);
  pintarIsla(); pintarMando();
  pintarFondo('portada');
  const t0 = performance.now();
  avanzar(6);
  await Promise.all([
    document.fonts.ready.then(() => avanzar(18)),
    new Promise(r => { if (window.gsap) r(); else addEventListener('load', r, { once: true }); }).then(() => avanzar(26)),
  ]);
  await cargarObjeto(v => avanzar(26 + v * 66));
  avanzar(94);
  if (objeto) {
    objeto.poner(ancla('portada'));
    objeto.estado.tilt = TILT.portada;
    await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)));
  }
  avanzar(100);
  $('[data-carga-texto]').textContent = 'Listo';
  if (!MODO_PDF) await new Promise(r => setTimeout(r, Math.max(0, (REDUCIDO ? 150 : 650) - (performance.now() - t0))));
  const directo = PARADAS.indexOf(location.hash.slice(1)) > 0 || !objeto || MODO_PDF;
  // sin entrada animada: la línea de carga se va y el frasco aparece ya armado, quieto en su lugar
  document.body.classList.remove('is-cargando');
  document.body.classList.add('en-portada');
  nav.listo = true;
  if (directo) llegar(true);
  if (MODO_PDF) armarPdf(window.__deck, { titulo: `${MARCA.nombre} × BIG · ${MARCA.campana}` });
}
prepararBotonPdf($('[data-pdf]'), { archivo: `${MARCA.nombre} × BIG · ${MARCA.campana}` });
arrancar();

// para las pruebas y el PDF: resumenPdf deja una parada en su versión resumida (una sola página)
const resumenPdf = {
  lineas: () => { elegirLinea(0); resumirLineas(); gigante('lineas', ['ocho líneas'], { animar: false }); },
  formatos: () => { elegirFormato(0); resumirFormatos(); gigante('formatos', ['seis formatos'], { animar: false }); },
  calendario: () => { elegirMes(0); resumirCalendario(); gigante('calendario', ['2027'], { animar: false }); },
};
window.__deck = { irA, paso, destapar, nav, get objeto() { return objeto; }, PARADAS, resumenPdf, frentePdf: 0 };
