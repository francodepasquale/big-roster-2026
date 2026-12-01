// BIG — Calendario de adviento. La carga (una estrella en punto cruz), la portada (la estrella sobre la puerta tejida:
// se agarra, se gira y un toque la enciende y abre las hojas), la navegación (un gesto = un paso), el viaje de la
// estrella 3D entre las anclas de cada parada, las 24 puertas, los combos, el regalo y el árbol de polaroids.
// El contenido está en datos.js; la estrella en objeto.js; el tejido en tejido.js; el sonido en sonido.js.
import { MARCA, CONTACTO, IDEA, HISTORIAS, CREADORES, COMBOS, BENEFICIOS, CIERRE } from './datos.js';
import { sprite } from './iconos.js';
import * as S from './sonido.js';
import { guarda, campo, caraPuerta, superficie, parcheB, ladrillos, aURL, tamano } from './tejido.js';

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const REDUCIDO = matchMedia('(prefers-reduced-motion: reduce)').matches;
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const ic = (id, cls = 'i') => `<svg class="${cls}" aria-hidden="true"><use href="#i-${id}"/></svg>`;
const vertical = () => innerWidth <= 760 || innerWidth / innerHeight < .8;

document.body.insertAdjacentHTML('afterbegin', sprite());
const E = MARCA.estetica, L = MARCA.lana;
for (const [k, v] of Object.entries({ '--m-fondo': E.fondo, '--m-primario': E.primario, '--m-secundario': E.secundario, '--m-suave': E.suave, '--acento': E.acento, '--bordo': L.bordo, '--verde-lana': L.verde, '--celeste': L.celeste }))
  document.documentElement.style.setProperty(k, v);

/* ═══ hoy: la puerta del día (en diciembre, la fecha real; antes, la 1; después del 24, la 24). ?dia=7 lo fuerza ═══ */
const AHORA = new Date();
const EN_DICIEMBRE = AHORA.getMonth() === 11;
const forzado = +new URLSearchParams(location.search).get('dia');
const DIA_HOY = forzado >= 1 && forzado <= 24 ? forzado : EN_DICIEMBRE ? Math.min(24, AHORA.getDate()) : 1;
const ES_HOY = forzado >= 1 || (EN_DICIEMBRE && AHORA.getDate() <= 24);

/* ═══ el recorrido ═══ */
const PARADAS = ['portada', 'idea', 'historias', 'calendario', 'combos', 'beneficios', 'hablamos'];
const CAPITULOS = [
  { id: 'idea', icono: 'estrella', nombre: 'La idea' },
  { id: 'historias', icono: 'puerta', nombre: 'Detrás de cada puerta' },
  { id: 'calendario', icono: 'calendario', nombre: 'Las 24 puertas' },
  { id: 'combos', icono: 'creadores', nombre: 'En equipo' },
  { id: 'beneficios', icono: 'regalo', nombre: 'Los beneficios' },
  { id: 'hablamos', icono: 'coordinar', nombre: '¿Hablamos?' },
];
const nav = { i: 0, listo: false, adentro: false, moviendo: false };

/* ═══ formato de cifras (es-AR: coma decimal) ═══ */
const nf = (v, d = 0) => v.toLocaleString('es-AR', { minimumFractionDigits: d, maximumFractionDigits: d });
const miles = k => k >= 1000 ? `${nf(k / 1000, k >= 10000 ? 1 : 2).replace(/,?0+$/, '')} M` : `${nf(k)} K`;
const sumaRedes = c => Object.values(c.redes).reduce((a, b) => a + b, 0);
const porId = Object.fromEntries(CREADORES.map(c => [c.id, c]));
const COMUNIDAD = CREADORES.reduce((a, c) => a + sumaRedes(c), 0);
const RED = { instagram: 'Instagram', tiktok: 'TikTok', youtube: 'YouTube' };
const encuadre = c => c.encuadre ? `--encuadre:${c.encuadre};` : '';
const caraHTML = c => `<span class="cara" style="${encuadre(c)}" data-tip="${esc(c.nombre)}|${esc(c.usuario)}" aria-label="${esc(c.nombre)}"><span><img src="${esc(c.foto)}" alt=""></span></span>`;
const polaHTML = (c, { pie = '&nbsp;', estilo = '' } = {}) => `<span class="pola" style="${encuadre(c)}${estilo}"><img src="${esc(c.foto)}" alt="" decoding="async"><span class="pola__pie">${pie}</span></span>`;
// el nombre escrito a mano en la polaroid: `corto` en datos.js si lo hay (p. ej. «Brisa» y no «Yo»), si no, el primer nombre
const nombreCorto = c => c.corto ?? c.nombre.split(' ')[0];

/* ═══ el tejido: los lienzos de tejido.js como reglas de la hoja (nunca en variables CSS) ═══ */
const LANAS = { rojo: [E.primario, E.suave], verde: [L.verde, E.suave], crudo: [E.suave, E.primario], bordo: [L.bordo, E.suave] };
// cada puerta con su lana, sin un orden que se note (como un calendario hecho a mano)
const LANA_DE = 'rojo verde crudo rojo bordo verde crudo bordo rojo crudo verde bordo rojo verde bordo crudo rojo bordo verde crudo rojo crudo bordo verde'.split(' ');
const carasPuertas = {};
let caraGrande = '';
// adentro de cada puerta: una caja con techo, piso y paredes en perspectiva (así el hueco tiene profundidad)
const PAREDES = '<i class="pared pared--techo"></i><i class="pared pared--piso"></i><i class="pared pared--izq"></i><i class="pared pared--der"></i>';
// en la hoja: el picaporte dorado y las dos bisagras
const HERRAJES = '<i class="puerta__picaporte"></i><i class="puerta__bisagra"></i><i class="puerta__bisagra puerta__bisagra--abajo"></i>';
async function tejerTodo(avance) {
  const reglas = [];
  const regla = async (nombre, { lienzo, cols, filas }) => reglas.push(`.tejido--${nombre}{background-image:url(${await aURL(lienzo)});background-size:${tamano(cols, filas)}}`);
  await regla('guarda-roja', guarda(E.primario, E.suave, undefined, { tercero: L.verde }));
  avance(.3);
  await regla('guarda-verde', guarda(L.verde, E.suave, undefined, { tercero: E.primario }));
  await regla('campo-verde', campo(L.verde, E.suave, E.primario));
  await regla('liso-rojo', campo(E.primario, E.suave, E.suave, 24, 18));
  // la casa del calendario: el techo verde con puntitos y rombos chicos (que no se cortan en la pendiente) y la chimenea de ladrillos tejidos
  await regla('techo', guarda(L.verde, E.suave, ['liso', 'puntos', 'puntos', 'liso', 'diamantes', 'liso', 'puntos', 'puntos', 'liso', 'zigzag', 'liso'], { tercero: E.primario }));
  await regla('ladrillos', ladrillos('#9c2a22', E.suave));
  // la B de BIG tejida, en la etiqueta del regalo
  const b = await aURL(parcheB(E.suave, E.primario));
  reglas.push(`.regalo__etiqueta{background-image:url(${b});background-size:100% 100%}`);
  // papel crema y fieltro bordó: quietos, para los fondos planos, el armario y la luz de la puerta
  const sup = async (selector, color, op) => { const { lienzo, lado } = superficie(color, op); reglas.push(`${selector}{background-image:url(${await aURL(lienzo)});background-size:${lado}px ${lado}px}`); };
  await sup('.fondo--papel', E.fondo, { ruido: 6, fibras: 900, alfa: .045, manchas: 0 });
  await sup('.fondo--bordo, .armario', L.bordo, { ruido: 9, fibras: 2600, largo: [3, 9], alfa: .045, manchas: 20 });
  await sup('.luz', '#84161f', { ruido: 9, fibras: 2600, largo: [3, 9], alfa: .045, manchas: 20 });
  await sup('.puerta__marco', '#4a060b', { lado: 256, ruido: 10, fibras: 1400, largo: [3, 8], alfa: .08 });
  await sup('.pola', '#fffaf0', { lado: 256, ruido: 5, fibras: 260, largo: [4, 12], alfa: .035, manchas: 4 });
  avance(.6);
  const style = document.createElement('style');
  style.textContent = reglas.join('\n');
  document.head.append(style);
  for (let n = 1; n <= 24; n++) {
    const [fondo, dibujo] = LANAS[LANA_DE[n - 1]];
    carasPuertas[n] = await aURL(caraPuerta(n, fondo, dibujo));
    if (n % 6 === 0) avance(.6 + n / 24 * .4);
  }
  // la puerta grande (la de hoy): el doble de puntos y más grandes, para que el tejido se vea nítido
  { const [fondo, dibujo] = LANAS[LANA_DE[DIA_HOY - 1]]; caraGrande = await aURL(caraPuerta(DIA_HOY, fondo, dibujo, { escala: 2, punto: 22 })); }
}

/* ═══ los recuadros y las escenas: se arman una vez con los datos ═══ */
function armar() {
  // la idea
  $('[data-idea-titulo]').textContent = IDEA.titulo;
  $('[data-idea-filas]').innerHTML = filasHTML(IDEA.filas);
  $('[data-idea-estado]').textContent = 'BIG · Diciembre 2026';

  // detrás de cada puerta: la puerta de hoy, abierta
  $('[data-historias-titulo]').textContent = HISTORIAS.titulo;
  $('[data-historias-filas]').innerHTML = filasHTML(HISTORIAS.filas);
  $('[data-historias-estado]').textContent = ES_HOY ? `Hoy se abre la puerta ${DIA_HOY}` : 'Del 1 al 24 de diciembre';
  const hoy = CREADORES[DIA_HOY - 1], [fondoHoy] = LANAS[LANA_DE[DIA_HOY - 1]];
  $('[data-puerta-grande]').insertAdjacentHTML('afterbegin', `
    <span class="puerta__marco"></span>
    <span class="puerta__hueco">${PAREDES}<i class="puerta__lampara"></i>${polaHTML(hoy, { pie: esc(nombreCorto(hoy)) })}<i class="puerta__sombra"></i></span>
    <span class="puerta__hoja" style="--lana:${fondoHoy}"><img src="${caraGrande}" alt="">${HERRAJES}<span class="puerta__dorso"></span><span class="puerta__canto"></span></span>`);

  // las 24 puertas
  $('[data-armario]').insertAdjacentHTML('beforeend', CREADORES.map((c, i) => {
    const n = i + 1, [fondo] = LANAS[LANA_DE[i]];
    return `<button class="puerta${n === DIA_HOY && ES_HOY ? ' is-hoy' : ''}" type="button" role="tab" aria-selected="false" data-puerta="${n}" aria-label="Puerta ${n}: ${esc(c.nombre)}" style="--lana:${fondo}">
      <span class="puerta__hueco">${PAREDES}${polaHTML(c, { estilo: `--r:${[-5, 4, -2, 6, -6, 3][i % 6]}deg;` })}<i class="puerta__sombra"></i></span>
      <span class="puerta__hoja"><img src="${carasPuertas[n]}" alt="">${HERRAJES}<span class="puerta__dorso"></span><span class="puerta__canto"></span></span></button>`;
  }).join(''));
  $('[data-calendario-dato]').innerHTML = `<span data-tip="Comunidad de los 24">${ic('creadores')}${miles(COMUNIDAD)}</span>`;

  // los combos
  $('[data-combos-titulo]').textContent = COMBOS.titulo;
  $('[data-combos-bajada]').textContent = COMBOS.bajada;
  $('[data-combos]').innerHTML = COMBOS.lista.map((k, i) => {
    const cs = k.creadores.map(id => porId[id]);
    return `<button class="fila fila--combo" type="button" role="tab" aria-selected="false" data-combo="${i}">
      <span class="caras caras--apiladas">${cs.map(caraHTML).join('')}</span>
      <span class="fila__titulo">${esc(k.nombre)}</span>
      <span class="fila__dato">${miles(cs.reduce((a, c) => a + sumaRedes(c), 0))}</span></button>`;
  }).join('');

  // los beneficios
  $('[data-beneficios-titulo]').textContent = BENEFICIOS.titulo;
  $('[data-beneficios-filas]').innerHTML = filasHTML(BENEFICIOS.filas);
  $('[data-beneficios-estado]').textContent = 'Solo en diciembre';

  // el cierre: el árbol de polaroids y todo junto
  const giros = [[-3], [-6, 5], [4, -3, 7], [-7, 3, -4, 6]];
  let k = 0;
  $('[data-arbol]').insertAdjacentHTML('beforeend', giros.map(fila => `<div class="arbol__fila">${fila.map(r => polaHTML(porId[CIERRE.arbol[k++]], { estilo: `--r:${r}deg;` })).join('')}</div>`).join(''));
  $('[data-cierre-titulo]').textContent = CIERRE.titulo;
  $('[data-cierre-pregunta]').textContent = CIERRE.pregunta;
  $('[data-cierre-filas]').innerHTML = `
    <li class="fila"><span class="icono-caja">${ic('creadores')}</span><span class="fila__titulo">${CREADORES.length} creadores</span><span class="caras caras--apiladas">${CREADORES.slice(0, 5).map(caraHTML).join('')}<span class="mas">+${CREADORES.length - 5}</span></span></li>
    <li class="fila"><span class="icono-caja">${ic('diana')}</span><span class="fila__titulo">${miles(COMUNIDAD)} de comunidad</span><span class="fila__dato">${Object.keys(RED).map(r => `<span data-tip="${RED[r]}">${ic(r)}</span>`).join('')}</span></li>
    <li class="fila"><span class="icono-caja">${ic('dupla')}</span><span class="fila__titulo">Combos en equipo</span><span class="fila__dato">${COMBOS.lista.length}</span></li>
    <li class="fila"><span class="icono-caja">${ic('regalo')}</span><span class="fila__titulo">Beneficios de temporada</span><span class="fila__dato">${BENEFICIOS.filas.map(b => `<span data-tip="${esc(b.titulo)}|${esc(b.bajada)}">${ic(b.icono)}</span>`).join('')}</span></li>`;
  $('[data-mail-texto]').textContent = CONTACTO.mail;
  const cuerpo = `Hola, BIG. Vimos el calendario de adviento: ${CREADORES.length} creadores, combos en equipo y beneficios de diciembre. ¿Hablamos?`;
  $('[data-mail]').href = `mailto:${CONTACTO.mail}?subject=${encodeURIComponent(CONTACTO.asunto)}&body=${encodeURIComponent(cuerpo)}`;
}
const filasHTML = filas => filas.map(f => `
  <li class="fila"><span class="icono-caja">${ic(f.icono)}</span>
    <span><span class="fila__titulo">${esc(f.titulo)}</span><span class="fila__bajada">${esc(f.bajada)}</span></span><span></span></li>`).join('');

/* ── el techo de la casa: un triángulo con las puntas redondeadas (como una tela rellena, no un vértice filoso).
   clip-path: path() trabaja en píxeles, así que se recalcula cuando cambia el tamaño ── */
function trianguloRedondeado(w, h, rPunta, rAlero) {
  const A = [w / 2, 0], B = [w, h], C = [0, h];
  const hacia = (p, q, r) => { const dx = q[0] - p[0], dy = q[1] - p[1], l = Math.hypot(dx, dy); return [p[0] + dx / l * r, p[1] + dy / l * r]; };
  const f = n => n.toFixed(1);
  const a1 = hacia(A, C, rPunta), a2 = hacia(A, B, rPunta), b1 = hacia(B, A, rAlero), b2 = hacia(B, C, rAlero * .6), c1 = hacia(C, B, rAlero * .6), c2 = hacia(C, A, rAlero);
  return `path("M${f(a2[0])} ${f(a2[1])} L${f(b1[0])} ${f(b1[1])} Q${f(B[0])} ${f(B[1])} ${f(b2[0])} ${f(b2[1])} L${f(c1[0])} ${f(c1[1])} Q${f(C[0])} ${f(C[1])} ${f(c2[0])} ${f(c2[1])} L${f(a1[0])} ${f(a1[1])} Q${f(A[0])} ${f(A[1])} ${f(a2[0])} ${f(a2[1])} Z")`;
}
const techos = new ResizeObserver(entradas => {
  for (const { target: el } of entradas) {
    const w = el.offsetWidth, h = el.offsetHeight;
    if (w && h) el.style.clipPath = trianguloRedondeado(w, h, h * .32, h * .42);
  }
});
$$('.casa__techo, .casa__reborde').forEach(el => techos.observe(el));

/* ── las 24 puertas: abrir una muestra su creador en el recuadro; las abiertas quedan abiertas ── */
let puertaActual = DIA_HOY, algunaAbierta = false;
function abrirPuerta(n, { sonar = true } = {}) {
  puertaActual = ((n - 1 + 24) % 24) + 1;
  algunaAbierta = true;
  const c = CREADORES[puertaActual - 1];
  $$('[data-puerta]').forEach(b => {
    const es = +b.dataset.puerta === puertaActual;
    b.setAttribute('aria-selected', String(es));
    if (es) b.classList.add('is-abierta');
  });
  const redes = Object.entries(c.redes);
  const p = $('[data-perfil]');
  p.innerHTML = `
    <div class="perfil__cabeza"><span class="perfil__dia">${puertaActual}</span>
      <span><span class="perfil__nombre">${esc(c.nombre)}</span><span class="perfil__usuario">${esc(c.usuario)}</span></span>${caraHTML(c)}</div>
    <div class="redes" style="--n:${redes.length}">${redes.map(([r, k]) => `<span class="red" data-tip="${RED[r]}">${ic(r)}<b>${miles(k)}</b><span class="sr-only">en ${RED[r]}</span></span>`).join('')}</div>
    <div class="rubro">${ic('chispas')}${esc(c.rubro)}</div>`;
  $('[data-calendario-estado]').textContent = `${puertaActual} de diciembre${puertaActual === DIA_HOY && ES_HOY ? ' · hoy' : ''}`;
  if (!REDUCIDO) gsap.fromTo(p.children, { y: 8, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: .45, stagger: .05, ease: 'power2.out' });
  if (sonar) { S.sonar('puerta', puertaActual); objeto?.guino(); }
}

/* ── los combos: el recuadro elige; las polaroids se cambian sobre el tejido ── */
let comboActual = 0;
const LUGARES = [{ x: 0, y: .16, r: -8, cinta: -5 }, { x: 1.02, y: 0, r: 2, cinta: 3 }, { x: 2.04, y: .12, r: 9, cinta: -2 }];
function elegirCombo(i, { sonar = true } = {}) {
  comboActual = (i + COMBOS.lista.length) % COMBOS.lista.length;
  const k = COMBOS.lista[comboActual], cs = k.creadores.map(id => porId[id]);
  $$('[data-combo]').forEach(b => b.setAttribute('aria-selected', String(+b.dataset.combo === comboActual)));
  const trio = $('[data-trio]');
  $$('.pola', trio).forEach(el => el.remove());
  trio.insertAdjacentHTML('beforeend', cs.map((c, j) => polaHTML(c, { pie: esc(nombreCorto(c)), estilo: `--x:calc(var(--w) * ${LUGARES[j].x});--y:calc(var(--w) * ${LUGARES[j].y});--r:${LUGARES[j].r}deg;--cinta:${LUGARES[j].cinta}deg;` })).join(''));
  if (!REDUCIDO) gsap.fromTo($$('.pola', trio), { y: -40, autoAlpha: 0, rotation: (j) => (j - 1) * 10 }, { y: 0, autoAlpha: 1, rotation: 0, duration: .7, stagger: .09, ease: 'back.out(1.6)' });
  // la comunidad sumada, red por red
  const suma = {};
  for (const c of cs) for (const [r, v] of Object.entries(c.redes)) suma[r] = (suma[r] || 0) + v;
  const total = Object.values(suma).reduce((a, b) => a + b, 0);
  $('[data-combo-redes]').innerHTML = `<li class="redes" style="--n:${Object.keys(suma).length}">${Object.entries(suma).map(([r, v]) => `<span class="red" data-tip="${RED[r]}">${ic(r)}<b>${miles(v)}</b><span class="sr-only">en ${RED[r]}</span></span>`).join('')}</li>`;
  $('[data-combos-estado]').textContent = `${miles(total)} de comunidad sumada`;
  if (sonar) S.sonar('polaroid');
}

/* ═══ el objeto 3D: la estrella ═══ */
let objeto = null;
async function cargarObjeto() {
  try {
    const prueba = document.createElement('canvas');
    if (!(prueba.getContext('webgl2') || prueba.getContext('webgl'))) throw new Error('sin webgl');
    const { crearObjeto } = await import('./objeto.js');
    const svgB = await (await fetch('assets/img/big-isologo.svg')).text().catch(() => null);
    document.body.classList.add('con-3d');
    objeto = crearObjeto($('.objeto'), { color: E.acento, reducido: REDUCIDO, svgB, rojo: E.primario });
  } catch (e) {
    console.warn('Sin 3D:', e.message);
    document.body.classList.add('sin-webgl');
  }
}
// el rectángulo del ancla de una parada (las capas ocultas igual tienen lugar en la página)
// la B con gorro: en la portada, al lado de la estrella; después, en el logo de la barra (reemplaza a la B plana)
const anclaB = () => $('[data-ancla-b]').getBoundingClientRect();
const rectLogo = () => { const r = $('.logo').getBoundingClientRect(), y = document.body.classList.contains('sin-barra') ? 14 : 0; return { left: r.left + r.width * .14, top: r.top + y + r.height * .08, width: r.width * .72, height: r.height * .84 }; };
let bEnLogo = false;
function llevarBAlLogo(rapido) {
  if (!objeto) { mostrarInterfaz(); return; }
  if (rapido) { objeto.marca.poner(rectLogo()); bEnLogo = true; document.body.classList.add('logo-3d'); mostrarInterfaz(); return; }
  objeto.marca.ir(rectLogo(), { dur: 1.4 }).eventCallback('onComplete', () => { bEnLogo = true; document.body.classList.add('logo-3d'); mostrarInterfaz(); });
  setTimeout(() => S.sonar('estrella'), 1300);
}
// la interfaz (la barra con la B, los capítulos y el sonido, y el mando de abajo) aparece recién cuando la B 3D llega a su
// lugar: antes no hay nada de interfaz en pantalla
function mostrarInterfaz() {
  document.body.classList.remove('sin-barra');
  $('.mando').classList.add('is-visible');
}
$('.logo').addEventListener('pointerenter', () => { if (bEnLogo) objeto?.marca.salto(); });
const ancla = nombre => $(`.capa[data-capa="${nombre}"] [data-ancla]`).getBoundingClientRect();
addEventListener('resize', () => { if (objeto && nav.listo) { objeto.poner(ancla(PARADAS[nav.i])); objeto.marca.poner(bEnLogo || nav.adentro ? rectLogo() : anclaB()); } });

/* ═══ los fondos: se cruzan al cambiar de parada ═══ */
function pintarFondo(nombre) {
  $$('[data-fondo]').forEach(f => f.classList.toggle('is-vivo', f.dataset.fondo === nombre));
}

/* ═══ la carga: una estrella bordada en punto cruz; cada cruz es un pedazo de la carga real ═══ */
const cruces = [];
function armarCarga() {
  const N = 23, t = 100 / N, pts = [];
  for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? 23 : 49; pts.push([50 + Math.cos(a) * r, 55 + Math.sin(a) * r]); }
  const adentro = (x, y) => { let c = false; for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) { const [xi, yi] = pts[i], [xj, yj] = pts[j]; if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) c = !c; } return c; };
  const celdas = [];
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) if (adentro((x + .5) * t, (y + .5) * t)) celdas.push([x, y]);
  // se borda de abajo hacia arriba, como un nivel que sube
  celdas.sort((a, b) => b[1] - a[1] || a[0] - b[0]);
  const m = t * .2;
  $('[data-carga]').innerHTML = celdas.map(([x, y]) => { const x0 = x * t + m, y0 = y * t + m, x1 = (x + 1) * t - m, y1 = (y + 1) * t - m; return `<path d="M${x0.toFixed(1)} ${y0.toFixed(1)}L${x1.toFixed(1)} ${y1.toFixed(1)}M${x1.toFixed(1)} ${y0.toFixed(1)}L${x0.toFixed(1)} ${y1.toFixed(1)}"/>`; }).join('');
  cruces.push(...$$('[data-carga] path'));
}
let progreso = 0;
const avanzar = v => { progreso = Math.max(progreso, v); const n = Math.round(cruces.length * progreso / 100); cruces.forEach((c, i) => c.classList.toggle('is-hecho', i < n)); };

/* ═══ la portada: la estrella sobre la primera puerta tejida. Sin texto ═══
   La estrella se agarra y se gira con inercia. Un toque, un gesto, ↓ o Enter la encienden: da una vuelta, se prende,
   suenan los cascabeles y las dos hojas tejidas se abren hacia afuera. Atrás está el papel de la idea. */
let agarre = null;
addEventListener('pointerdown', e => {
  if (!objeto || !nav.listo || e.target.closest('button, a, .recuadro, .barra, .mando')) return;
  if (!objeto.tocado(e.clientX, e.clientY)) return;
  agarre = { id: e.pointerId, x: e.clientX, lx: e.clientX, t: performance.now(), lt: performance.now(), v: 0, movio: false };
  document.body.classList.add('agarrando');
  S.sonar('agarrar');
});
const moverSobre = { ultimo: false };
addEventListener('pointermove', e => {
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
addEventListener('pointerup', e => {
  if (!agarre || e.pointerId !== agarre.id) return;
  const toque = !agarre.movio && performance.now() - agarre.t < 350;
  objeto.soltar(performance.now() - agarre.lt > 90 ? 0 : agarre.v);
  agarre = null;
  document.body.classList.remove('agarrando');
  if (toque) { if (!nav.adentro) destapar(); else { objeto.guino(); S.sonar('estrella'); destellos(10); } }
  else S.sonar('soltar');
});

// estrellitas que salen de la estrella
function destellos(n = 24) {
  if (!objeto || REDUCIDO) return;
  const { cx, cy, alto } = objeto.rectPantalla(), caja = $('[data-estallido]');
  for (let i = 0; i < n; i++) {
    const el = document.createElement('i'), t = 8 + Math.random() * (n > 12 ? 22 : 14), a = Math.random() * Math.PI * 2;
    const d = alto * .5 + Math.random() * (n > 12 ? Math.max(innerWidth, innerHeight) * .42 : alto * 1.2);
    el.style.cssText = `width:${t}px;height:${t}px;background:${[E.acento, E.suave, '#fff6dc', E.acento][i % 4]}`;
    caja.append(el);
    gsap.fromTo(el, { x: cx - t / 2, y: cy - t / 2, scale: .2, rotation: 0 }, { x: cx - t / 2 + Math.cos(a) * d, y: cy - t / 2 + Math.sin(a) * d - 40, scale: 1, rotation: 90, opacity: 0, duration: 1 + Math.random() * .7, ease: 'power3.out', delay: .1, onComplete: () => el.remove() });
  }
}

function destapar() {
  if (nav.adentro || !nav.listo) return;
  nav.adentro = true;
  pintarFondo('idea');
  if (!objeto || REDUCIDO) { $('.portal').classList.add('is-abierto'); llegar(true); return; }
  S.sonar('cascabeles');
  objeto.destapar();
  destellos(26);
  // las hojas tejidas se abren hacia afuera
  gsap.to('.portal__hoja--izq', { rotationY: -108, duration: 1.7, delay: .35, ease: 'power3.inOut' });
  gsap.to('.portal__hoja--der', { rotationY: 108, duration: 1.7, delay: .35, ease: 'power3.inOut', onComplete: () => $('.portal').classList.add('is-abierto') });
  setTimeout(() => S.sonar('puerta', 1), 380);
  setTimeout(() => llegar(false), 1000);
  setTimeout(() => llevarBAlLogo(false), 1100);
}
function llegar(rapido) {
  nav.adentro = true;
  document.body.classList.remove('en-portada');
  if (rapido) { $('.portal').classList.add('is-abierto'); llevarBAlLogo(true); }
  if (objeto && rapido) objeto.estado.brillo = .45;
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
  history.replaceState(null, '', `${location.pathname}${location.search}#${nombre}`);
  pintarFondo(nombre);
  if (objeto) {
    if (corte) objeto.poner(ancla(nombre));
    else objeto.ir(ancla(nombre), { dur: 1.5, vueltas: Math.abs(i - desde) > 1 ? 2 : 1, arco: vertical() ? .25 : .45 });
    objeto.estado.auto = nombre === 'idea' ? .6 : .35;
    if (desde > 0) objeto.encendida(nombre === 'hablamos' ? 1 : nombre === 'historias' ? .7 : .45);
  }
  const demora = corte ? .35 : .7;
  $$('.capa').forEach(c => {
    const viva = c.dataset.capa === nombre;
    c.classList.toggle('is-viva', viva);
    gsap.to(c, { autoAlpha: viva ? 1 : 0, duration: REDUCIDO ? 0 : viva ? .6 : .28, delay: viva ? demora : 0, ease: 'power2.out', overwrite: true });
    if (viva && !REDUCIDO) gsap.fromTo($('.recuadro', c), { y: 18, scale: .985 }, { y: 0, scale: 1, duration: .8, delay: demora, ease: 'power3.out' });
  });
  // lo que pasa al llegar a cada parada
  if (nombre === 'historias' && !REDUCIDO) {
    const hoja = $('.puerta-grande .puerta__hoja');
    gsap.fromTo(hoja, { rotationY: 0 }, { rotationY: -70, duration: 1.3, delay: demora + .25, ease: 'power3.inOut', onStart: () => S.sonar('puerta', DIA_HOY) });
  }
  if (nombre === 'calendario' && !algunaAbierta) setTimeout(() => { if (PARADAS[nav.i] === 'calendario') abrirPuerta(DIA_HOY); }, (demora + .5) * 1000);
  if (nombre === 'combos') elegirCombo(comboActual, { sonar: false });
  if (nombre === 'hablamos' && !REDUCIDO) gsap.fromTo('.arbol .pola', { y: 30, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: .6, stagger: { each: .07, from: 'end' }, delay: demora, ease: 'back.out(1.5)' });
  S.ambiente(nombre === 'hablamos' ? 1.1 : 1);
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
  const puerta = e.target.closest('[data-puerta]');
  if (puerta) { abrirPuerta(+puerta.dataset.puerta); return; }
  const combo = e.target.closest('[data-combo]');
  if (combo) { elegirCombo(+combo.dataset.combo); return; }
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
// en el dedo se cancela solo el touchmove: cancelar el touchstart anula los toques (puertas, combos, botones)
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
  else if (PARADAS[nav.i] === 'calendario' && ['ArrowRight', 'ArrowLeft'].includes(e.key)) abrirPuerta(puertaActual + (e.key === 'ArrowRight' ? 1 : -1));
  else if (PARADAS[nav.i] === 'combos' && ['ArrowRight', 'ArrowLeft'].includes(e.key)) elegirCombo(comboActual + (e.key === 'ArrowRight' ? 1 : -1));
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

/* ═══ el arranque: la carga es real (fuentes, el tejido, las fotos de las puertas y el primer cuadro de la estrella) ═══ */
async function arrancar() {
  armarCarga();
  pintarIsla(); pintarMando(); pintarSonido();
  const t0 = performance.now();
  avanzar(4);
  await Promise.all([
    document.fonts.ready.then(() => avanzar(14)),
    new Promise(r => { if (window.gsap) r(); else addEventListener('load', r, { once: true }); }).then(() => avanzar(20)),
  ]);
  await tejerTodo(f => avanzar(20 + f * 30));
  armar();
  // las fotos de las polaroids
  const fotos = $$('.pola img, .cara img');
  let listas = 0;
  await Promise.all(fotos.map(img => (img.complete ? Promise.resolve() : new Promise(r => { img.onload = img.onerror = r; })).then(() => avanzar(50 + ++listas / fotos.length * 30))));
  await cargarObjeto();
  avanzar(90);
  if (objeto) {
    objeto.poner(ancla('portada'));
    objeto.marca.poner(anclaB());
    await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)));
  }
  avanzar(100);
  $('[data-carga-texto]').textContent = 'Listo';
  await new Promise(r => setTimeout(r, Math.max(0, (REDUCIDO ? 200 : 1500) - (performance.now() - t0))));
  document.body.classList.remove('is-cargando');
  nav.listo = true;
  // un link directo a un capítulo (o sin 3D) saltea la portada
  if (PARADAS.indexOf(location.hash.slice(1)) > 0 || !objeto) llegar(true);
}
arrancar();

// para revisar desde la consola o las pruebas
window.__deck = { irA, paso, destapar, abrirPuerta, elegirCombo, nav, get objeto() { return objeto; }, PARADAS, DIA_HOY };
