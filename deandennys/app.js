// app.js — Dean & Dennys × BIG «Con todo» (v5). Pantalla fija, un gesto = un paso. Un set de estudio verde manzana
// con la caja real de Dean & Dennys y la Smash en 3D (hecha desde cero). Arranca como termina: la caja cerrada con la
// comanda encima. Al primer gesto el ticket se va, la caja se abre y la hamburguesa sale, se arma, gira en su caja al
// lado de la B de BIG, se rearma explotada en el juego de la receta, gira con la campaña 360 y crece con la comanda.
import { MARCA, CAPITULO, BIG, NUMEROS, MARCAS, RUBROS, ESPANA, REELS, SERVICIOS, PASOS, ETAPAS, PROPUESTAS, COMBOS, PEDIDO_SUGERIDO, BASE_COMANDA, CONTACTO, CIERRE } from './datos.js';
import { ROSTER } from './roster.js';
import * as S from './sonido.js';

const gsap = window.gsap;
const REDUCIDO = matchMedia('(prefers-reduced-motion: reduce)').matches;
const M = REDUCIDO ? 0 : 1;
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const el = (tag, cls, html) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html !== undefined) e.innerHTML = html; return e; };
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const lerp = (a, b, t) => a + (b - a) * t;
const suave5 = t => t * t * t * (t * (t * 6 - 15) + 10);
const esMovil = () => innerWidth <= 760 || innerWidth / innerHeight <= .8;
const reloj = () => performance.now() / 1000;
const icono = (id, vb = '0 0 48 48') => `<svg viewBox="${vb}" aria-hidden="true"><use href="#${id}"/></svg>`;
const ui = id => `<svg viewBox="0 0 16 16" aria-hidden="true" class="${id}"><use href="#${id}"/></svg>`;
const DOM = {};
const Q = new URLSearchParams(location.search);
const PALETA = Q.get('paleta') === 'negro' ? 'negro' : 'verde';
document.body.dataset.paleta = PALETA;
// la copia escondida que arma el PDF (ver pdf.js): sin sonido, sin barra, el 3D con preserveDrawingBuffer
const MODO_PDF = Q.has('pdf') && window.parent !== window;
if (MODO_PDF) document.documentElement.classList.add('modo-pdf');

const enteros = n => Math.round(n).toLocaleString('es-AR');
function corto(n) {
  if (n >= 1e6) return `${(n / 1e6).toFixed(1).replace('.', ',').replace(/,0$/, '')} M`;
  if (n >= 1e3) return `${Math.round(n / 1e3)} K`;
  return enteros(n);
}
const FORMATOS = { enteros, corto, mas: n => `+${Math.round(n).toLocaleString('es-AR', { useGrouping: 'always' })}`, millones: n => `+${Math.round(n)} M` };
const redCifra = v => v.replace('.', ',');
const RED = { instagram: 'Instagram', tiktok: 'TikTok', youtube: 'YouTube' };
const usuarioDe = url => { try { return '@' + new URL(url).pathname.split('/').filter(Boolean).pop().replace(/^@/, ''); } catch (e) { return ''; } };
const TOTAL_SEGUIDORES = ROSTER.reduce((s, t) => s + t.tot, 0);

/* ——— capítulos y paradas ——— */
const P_RECETA = PASOS.map((_, i) => `r${i + 1}`);
const P_CAMPANA = ETAPAS.map((_, i) => `c${i + 1}`);
const CAPITULOS = [
  { id: 'inicio', nombre: 'Portada', parada: 'inicio', ing: 'ing-tapa' },
  { id: 'marca', nombre: 'La marca', parada: 'marca', ing: 'ic-local' },
  { id: 'capitulo', nombre: 'Próximo capítulo', parada: 'capitulo', ing: 'ic-estrella5' },
  { id: 'big', nombre: 'BIG', parada: 'big', ing: 'logo-b', vb: '0 0 98 109' },
  { id: 'menu', nombre: 'El menú', parada: 'menu', ing: 'ic-personas' },
  { id: 'receta', nombre: 'La receta', parada: 'r1', ing: 'ing-cheddar' },
  { id: 'campana', nombre: 'Campaña 360', parada: 'c1', ing: 'ic-alcance' },
  { id: 'trabajos', nombre: 'Nuestra cocina', parada: 'propuestas', ing: 'ic-claqueta' },
  { id: 'comanda', nombre: 'La comanda', parada: 'comanda', ing: 'ing-ticket' },
];
const DESTINOS = { '': 'inicio', inicio: 'inicio', aire: 'aire', portada: 'portada', marca: 'marca', capitulo: 'capitulo', big: 'big', menu: 'menu', receta: 'r1', campana: 'c1', trabajos: 'propuestas', comanda: 'comanda', cierre: 'cierre' };
const CAPITULO_DE = {
  inicio: 0, aire: 0, portada: 0, marca: 1, capitulo: 2, big: 3, menu: 4, propuestas: 7, comanda: 8, cierre: 8,
  ...Object.fromEntries(P_RECETA.map(n => [n, 5])), ...Object.fromEntries(P_CAMPANA.map(n => [n, 6])),
};

/* ——— la hamburguesa: qué capas hay en cada parada ——— */
const TODAS = ['pan', 'salsa', 'carne2', 'cheddar2', 'carne1', 'cheddar1', 'lechuga', 'cebolla', 'tapa'];
const modos = (pila, espera = []) => Object.fromEntries(TODAS.map(id => [id, pila.includes(id) ? 'pila' : espera.includes(id) ? 'espera' : 'fuera']));
const LLENA = modos(TODAS);
const hastaPaso = i => PASOS.slice(0, i + 1).flatMap(p => p.capas);
const CAPAS_DE = {
  // el arranque: la hamburguesa armada adentro de la caja cerrada (al volver, cae de nuevo a la caja antes de cerrarla)
  inicio: modos(TODAS),
  aire: Object.fromEntries(TODAS.map(id => [id, 'aire'])),
  portada: LLENA, marca: LLENA, capitulo: LLENA, big: LLENA,
  menu: modos([]),
  // la receta explotada: lo que ya se sumó, apilado en la caja; lo que falta espera arriba, en orden
  ...Object.fromEntries(P_RECETA.map((n, i) => [n, modos(hastaPaso(i), TODAS)])),
  ...Object.fromEntries(P_CAMPANA.map(n => [n, LLENA])),
  propuestas: LLENA, cierre: LLENA,
};
// la pila de la isla: llena, salvo en la receta (el avance del juego) y en la comanda (más el ticket)
const PILA_ISLA = ['pan', 'salsa', 'carne', 'cheddar', 'lechuga', 'cebolla', 'tapa'];
const ISLA_RECETA = ['pan', 'salsa', 'carne', 'cheddar', 'cebolla', 'tapa'];

/* ——— la comanda ——— */
const comanda = { serv: new Set(COMBOS.find(c => c.id === PEDIDO_SUGERIDO).serv), gente: [] };
const comboActual = () => COMBOS.find(c => c.serv.length === comanda.serv.size && c.serv.every(s => comanda.serv.has(s))) || null;
const porNombre = Object.fromEntries(ROSTER.map(t => [t.n, t]));
const modosComanda = () => modos([...BASE_COMANDA, ...SERVICIOS.filter(s => comanda.serv.has(s.id)).flatMap(s => s.capas)]);

/* ——— armado del contenido ——— */
const PILA_SVG = `<svg class="pila" viewBox="0 0 34 30" aria-hidden="true">
  <rect class="pila__plato" x="1" y="28.2" width="24" height="1.4" rx=".7"/>
  <path class="pila__c pila__c--pan" d="M3.6 21.6h18.8c.9 0 1.6.7 1.6 1.6v.6c0 2.3-1.9 4.2-4.2 4.2H6.2C3.9 28 2 26.1 2 23.8v-.6c0-.9.7-1.6 1.6-1.6z"/>
  <path class="pila__c pila__c--salsa" d="M2.6 19.6c2.1-1.1 4.2-1.1 6.3 0s4.2 1.1 6.3 0 4.2-1.1 6.3 0c.9.5 1.6.6 2.2.4v1.6H2.6z"/>
  <path class="pila__c pila__c--carne" d="M3 15.4c1.5-.7 3-.2 4.4-.6 1.5-.4 2.8-.9 4.4-.4 1.5.4 2.9.7 4.4.3 1.6-.5 3.4.1 4.1 1.2.6.9.3 1.7.8 2.5-.9.8-2.5.6-3.8.9-1.4.4-2.7.9-4.4.5-1.5-.4-2.9-.8-4.4-.3-1.6.5-3.4.1-4.4-.9-.8-.8-.4-1.8-.9-2.6.2-.3.4-.5.8-.6z"/>
  <path class="pila__c pila__c--cheddar" d="M2 12.6h22l-1.4 1.8c-.3.4-.9.6-.9 1.2v1.6a1 1 0 0 1-2 0v-1.2c-2.5.4-5 .4-7.5 0v.6a1 1 0 0 1-2 0v-.9c-1.2-.4-2.6-.9-3.5-1.7z"/>
  <path class="pila__c pila__c--lechuga" d="M2.2 11.8c1-1.6 2.2-1.9 3.4-1 .8-1.6 2.1-1.9 3.4-.7.9-1.5 2.2-1.8 3.4-.6 1.1-1.3 2.4-1.4 3.5-.1 1.2-1.1 2.5-1 3.5.4.8-.2 1.6.1 2.3.9-.8 1.6-2.2 2.3-4.2 2.2H5.6c-1.6 0-2.8-.4-3.4-1.3z"/>
  <path class="pila__c pila__c--cebolla" d="M2.6 9.2c1.4-2 2.8-2 4 0s2.8 2 4.2 0 2.8-2 4.2 0 2.8 2 4.2 0 2.4-1.6 3.6-.4"/>
  <path class="pila__c pila__c--tapa" d="M2.2 7.6C2.2 3.9 7 1 13 1s10.8 2.9 10.8 6.6c0 .5-.4.8-.9.8H3.1c-.5 0-.9-.3-.9-.8z"/>
  <path class="pila__c pila__c--ticket" d="M27 13.5h6v13.6l-1-.8-1 .8-1-.8-1 .8-1-.8-1 .8z"/>
</svg>`;

function armarIsla() {
  $('.isla__pila').innerHTML = PILA_SVG;
  DOM.pila = Object.fromEntries([...PILA_ISLA, 'ticket'].map(k => [k, $(`.isla .pila__c--${k}`)]));
  const indice = $('.indice');
  for (const c of CAPITULOS) {
    const a = el('a', '', `<span class="icono">${icono(c.ing, c.vb)}</span><span>${c.nombre}</span>`);
    a.href = c.id === 'inicio' ? '#' : `#${c.id}`;
    a.dataset.ir = c.id;
    indice.append(a);
  }
}

function armarTextos() {
  $('.marca__lineas').innerHTML = MARCA.lineas.map(l => `<li>${l}</li>`).join('');
  $('.capitulo__linea').textContent = CAPITULO;
  $('.big__texto').textContent = BIG;
  $('.big__cifras').innerHTML = NUMEROS.map(n => `<div><dd data-cifra="${n.n}" data-formato="${n.formato}">${FORMATOS[n.formato](n.n)}</dd><dt>${n.titulo}</dt></div>`).join('');
  const logos = MARCAS.map(m => `<img src="assets/marcas/${m[1]}" alt="${esc(m[0])}" loading="lazy" decoding="async">`).join('');
  $('.big__cinta').innerHTML = logos + logos.replace(/alt="[^"]*"/g, 'alt=""');
  $('.cierre__texto').textContent = CIERRE;
  $('.cierre__contacto').innerHTML = [
    ['ic-mail', CONTACTO.mail, 'Mail', `mailto:${CONTACTO.mail}`],
    ['red-instagram', CONTACTO.ig.usuario, 'Instagram', CONTACTO.ig.url],
    ['ic-web', CONTACTO.web.t, 'Web', CONTACTO.web.url],
  ].map(([ic, t, nombre, href]) => `<li><a href="${href}"${href.startsWith('http') ? ' target="_blank" rel="noopener"' : ''} aria-label="${nombre}: ${t}">${icono(ic)}<span>${t}</span><svg class="ir" viewBox="0 0 16 16" aria-hidden="true"><use href="#flecha"/></svg></a></li>`).join('');
}

/* ——— el menú: el tablero ——— */
const MENU = { filtro: 'Todos', pagina: 0, porPagina: 12, cols: 3, filas: 4 };
const filtrados = () => ROSTER.filter(t => MENU.filtro === 'Todos' || t.g.includes(MENU.filtro));
function armarMenu() {
  const tabs = $('.tablero__secciones');
  for (const r of RUBROS.filter(r => r === 'Todos' || ROSTER.some(t => t.g.includes(r)))) {
    const b = el('button', 'seccion', r);
    b.type = 'button';
    b.setAttribute('role', 'tab');
    b.setAttribute('aria-selected', String(r === MENU.filtro));
    b.addEventListener('click', () => { if (MENU.filtro === r) return; MENU.filtro = r; MENU.pagina = 0; S.sonar('toque'); $$('.seccion').forEach(x => x.setAttribute('aria-selected', String(x === b))); pintarMenu(1); });
    tabs.append(b);
  }
  $('[data-n-talentos]').textContent = ROSTER.length;
  $('[data-n-seguidores]').textContent = `${Math.round(TOTAL_SEGUIDORES / 1e6)} M`;
  $('.tablero__espana').textContent = ESPANA;
  $$('[data-pagina]').forEach(b => b.addEventListener('click', () => paginar(+b.dataset.pagina)));
  const lista = $('.tablero__lista');
  lista.addEventListener('click', e => { const b = e.target.closest('.plato'); if (b) abrirFicha(b.dataset.n); });
  let x0 = null, y0 = 0;
  const tablero = $('.tablero');
  tablero.addEventListener('pointerdown', e => { x0 = e.clientX; y0 = e.clientY; }, { passive: true });
  tablero.addEventListener('pointerup', e => {
    if (x0 === null) return;
    const dx = e.clientX - x0, dy = e.clientY - y0;
    x0 = null;
    if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.4) paginar(dx < 0 ? 1 : -1);
  }, { passive: true });
  let acum = 0, tAcum = 0;
  tablero.addEventListener('wheel', e => {
    if (Math.abs(e.deltaX) <= Math.abs(e.deltaY)) return;
    const ahora = performance.now();
    if (ahora - tAcum > 400) acum = 0;
    tAcum = ahora; acum += e.deltaX;
    if (Math.abs(acum) > 60) { paginar(acum > 0 ? 1 : -1); acum = -Math.sign(acum) * 400; }
  }, { passive: true });
}
function medirMenu() {
  const lista = $('.tablero__lista');
  const ancho = lista.clientWidth, alto = lista.clientHeight;
  if (!ancho || !alto) return;
  const movil = esMovil();
  const cols = movil ? 1 : ancho > 980 ? 3 : ancho > 560 ? 2 : 1;
  const filaMin = movil ? 56 : 68, gap = 2;
  const filas = Math.max(3, Math.floor((alto + gap) / (filaMin + gap)));
  const fila = Math.floor((alto - gap * (filas - 1)) / filas);
  lista.style.setProperty('--cols', cols);
  lista.style.setProperty('--fila', `${Math.min(fila, movil ? 62 : 78)}px`);
  const antes = MENU.porPagina;
  Object.assign(MENU, { cols, filas, porPagina: cols * filas });
  if (antes !== MENU.porPagina) { MENU.pagina = Math.min(MENU.pagina, paginas() - 1); pintarMenu(0); }
}
const paginas = () => Math.max(1, Math.ceil(filtrados().length / MENU.porPagina));
function paginar(d) {
  const n = clamp(MENU.pagina + d, 0, paginas() - 1);
  if (n === MENU.pagina) return;
  MENU.pagina = n;
  S.sonar('pagina', d);
  pintarMenu(d);
}
function platoHTML(t) {
  const en = comanda.gente.includes(t.n);
  return `<li><button type="button" class="plato${en ? ' is-pedido' : ''}" data-n="${esc(t.n)}" aria-label="${esc(t.n)}, ${esc(t.r)}, ${corto(t.tot)} seguidores${en ? ', en la comanda' : ''}">
    <span class="plato__cara"><img src="assets/fotos/${t.f}" alt="" loading="lazy" decoding="async" style="object-position:50% ${t.o || '24%'}"><b>${ui('tilde')}</b></span>
    <span><span class="plato__nombre">${esc(t.n)}</span><span class="plato__rubro">${esc(t.r)}</span></span>
    <span class="plato__precio">${corto(t.tot)}</span></button></li>`;
}
function pintarMenu(dir = 0) {
  const lista = $('.tablero__lista');
  const items = filtrados().slice(MENU.pagina * MENU.porPagina, (MENU.pagina + 1) * MENU.porPagina);
  const poner = () => {
    lista.innerHTML = items.map(platoHTML).join('');
    if (dir && !REDUCIDO) gsap.fromTo($$('.plato', lista), { rotationX: -88 * Math.sign(dir || 1), autoAlpha: 0 }, { rotationX: 0, autoAlpha: 1, duration: .5, ease: 'back.out(1.4)', stagger: .018 });
  };
  const viejos = $$('.plato', lista);
  if (dir && viejos.length && !REDUCIDO) gsap.to(viejos, { rotationX: 88 * Math.sign(dir), autoAlpha: 0, duration: .2, ease: 'power2.in', stagger: .008, onComplete: poner });
  else poner();
  const n = paginas();
  $('.paginas__puntos').innerHTML = Array.from({ length: n }, (_, i) => `<i class="${i === MENU.pagina ? 'is-actual' : ''}"></i>`).join('');
  $('.paginas').classList.toggle('is-una', n < 2);
  const [antes, despues] = $$('[data-pagina]');
  antes.disabled = MENU.pagina === 0;
  despues.disabled = MENU.pagina >= n - 1;
}
function marcarPlatos() { for (const b of $$('.plato')) b.classList.toggle('is-pedido', comanda.gente.includes(b.dataset.n)); }

/* ——— ficha del talento ——— */
const ficha = $('.ficha');
let abierto = null;
function abrirFicha(n) {
  const t = abierto = porNombre[n];
  if (!t) return;
  S.sonar('abrir');
  const foto = $('.ficha__foto'), reel = $('.ficha__reel');
  foto.src = `assets/fotos/${t.f}`;
  foto.style.objectPosition = `50% ${t.o || '24%'}`;
  foto.alt = t.n;
  reel.classList.remove('is-listo');
  reel.removeAttribute('src');
  if (REELS[t.n]) {
    reel.poster = `assets/reels/${REELS[t.n]}.jpg`;
    reel.src = `assets/reels/${REELS[t.n]}.mp4`;
    reel.muted = !S.puedeSonar();
    reel.play().catch(() => { reel.muted = true; reel.play().catch(() => {}); });
  }
  $('.ficha__nombre').textContent = t.n;
  $('.ficha__rubro').textContent = t.r;
  $('.ficha__bio').textContent = t.b || '';
  $('.ficha__redes').innerHTML = t.redes.map(([k, v, u]) => `<li><a href="${esc(/^https:\/\//.test(u) ? u : '#')}" target="_blank" rel="noopener" aria-label="${RED[k] || k}">${icono('red-' + k)}<span class="u">${esc(usuarioDe(u))}</span><b>${esc(redCifra(v))}</b></a></li>`).join('');
  $('.ficha__total').textContent = `${corto(t.tot)} de seguidores`;
  pintarBotonFicha();
  lenis?.stop();
  ficha.showModal();
}
function pintarBotonFicha() {
  if (!abierto) return;
  const b = $('[data-sumar-ficha]');
  const en = comanda.gente.includes(abierto.n);
  b.setAttribute('aria-pressed', String(en));
  b.innerHTML = en ? `${ui('tilde')}<span>En la comanda</span>` : `${ui('mas')}<span>Sumar a la comanda</span>`;
}
ficha.addEventListener('close', () => {
  const reel = $('.ficha__reel');
  reel.pause(); reel.removeAttribute('src'); reel.load();
  S.sonar('cerrar');
  lenis?.start();
  abierto = null;
});
ficha.addEventListener('click', e => { if (e.target === ficha) ficha.close(); });
$('.ficha__cerrar').addEventListener('click', () => ficha.close());
$('.ficha__reel').addEventListener('playing', e => e.target.classList.add('is-listo'));
$('[data-sumar-ficha]').addEventListener('click', () => { if (abierto) persona(abierto.n); });
function persona(n) {
  const i = comanda.gente.indexOf(n);
  if (i < 0) comanda.gente.push(n); else comanda.gente.splice(i, 1);
  S.sonar('sumar', i < 0 ? 1 : 0);
  marcarPlatos();
  pintarBotonFicha();
  pintarComanda();
}

/* ——— la receta: el juego. A la derecha, los seis ingredientes en orden: el activo grande (su etapa y una línea),
   los demás chicos. Elegir uno (o deslizar) lo suma a la caja; lo que falta espera arriba, explotado ——— */
function armarReceta() {
  $('.receta__pasos').innerHTML = PASOS.map((p, i) => `<li><button type="button" class="paso" data-paso="${i}" aria-current="false"><span class="paso__icono">${icono(p.icono)}</span><span class="paso__texto"><span class="paso__ing">${p.ing}</span><span class="paso__etapa">${p.t}</span><span class="paso__linea">${p.d}</span></span></button></li>`).join('');
  $('.receta__pasos').addEventListener('click', e => {
    const b = e.target.closest('.paso');
    if (!b) return;
    S.sonar('toque');
    irParadaNombre(P_RECETA[+b.dataset.paso]);
  });
}

/* ——— la campaña 360 ——— */
const MINIS = {
  creadores: () => `<div class="mini mini--creadores"><div class="mini__caras">${['Pelao Khe', 'Juli Savioli', 'Benja Calero', 'Dulce Pink'].map(n => `<img src="assets/fotos/${porNombre[n].f}" alt="" loading="lazy" style="object-position:50% ${porNombre[n].o || '24%'}">`).join('')}</div><span class="mini__nota">${icono('ic-personas')}${ROSTER.length} talentos</span></div>`,
  redes: () => `<div class="mini mini--redes"><div class="mini__cab"><span class="mini__avatar"><img src="assets/img/dd-blanco.webp" alt=""></span><span><b>deandennys</b><small>Colaboración pagada</small></span></div><img class="mini__foto" src="assets/img/manos.jpg" alt="" loading="lazy" style="object-position:62% 50%"><div class="mini__acciones">${icono('ic-corazon')}${icono('ic-comentario')}${icono('ic-compartir')}</div></div>`,
  paid: () => `<div class="mini mini--paid"><div class="mini__cab"><span class="mini__avatar"><img src="assets/img/dd-blanco.webp" alt=""></span><span><b>Dean &amp; Dennys</b><small>Publicidad</small></span></div><img class="mini__foto" src="assets/img/bandeja.jpg" alt="" loading="lazy"><span class="mini__cta">Pedir ahora</span></div>`,
  dooh: () => `<div class="mini mini--dooh"><div class="mini__pantalla"><img class="mini__logo" src="assets/img/dd-blanco.webp" alt=""><img class="mini__burger" src="assets/burger/entera.webp" alt=""></div><span class="mini__poste"></span></div>`,
  delivery: () => `<div class="mini mini--delivery"><b class="mini__titulo">Tu pedido</b><div class="mini__item"><img src="assets/burger/entera.webp" alt=""><b>Smash Burger</b><span>1</span></div><span class="mini__boton">Confirmar pedido</span></div>`,
  medicion: () => `<div class="mini mini--medicion"><div class="mini__barras">${[['Alcance', 92], ['Interacción', 71], ['Tráfico a delivery', 58], ['Costo por resultado', 40]].map(([x, w]) => `<span class="mini__barra">${x}<i style="width:${w}%"></i></span>`).join('')}</div><svg viewBox="0 0 200 40" aria-hidden="true" preserveAspectRatio="none"><path d="M2 36C30 33 40 26 62 27S100 13 122 16 160 6 198 3" fill="none" stroke="#77c145" stroke-width="3" stroke-linecap="round" vector-effect="non-scaling-stroke"/></svg></div>`,
};
const ICONO_ETAPA = { creadores: 'ic-personas', redes: 'ic-corazon', paid: 'ic-objetivo', dooh: 'ic-pantalla', delivery: 'ic-moto', medicion: 'ic-reporte' };
function armarCampana() {
  $('.campana__orbita').innerHTML = ETAPAS.map((e, i) => `<article class="orbita__pieza" data-i="${i}" aria-label="${esc(e.t)}">${MINIS[e.id]()}<b class="orbita__nombre">${e.t}</b></article>`).join('');
  $('.campana__puntos').innerHTML = ETAPAS.map((e, i) => `<li><button type="button" data-i="${i}" aria-label="${esc(e.t)}">${icono(ICONO_ETAPA[e.id])}</button></li>`).join('');
  $('.campana__puntos').addEventListener('click', e => { const b = e.target.closest('button'); if (b) { S.sonar('toque'); irParadaNombre(P_CAMPANA[+b.dataset.i]); } });
  $('.campana__orbita').addEventListener('click', e => { const p = e.target.closest('.orbita__pieza'); if (p) { S.sonar('toque'); irParadaNombre(P_CAMPANA[+p.dataset.i]); } });
  DOM.piezas = $$('.orbita__pieza');
  DOM.piezasSet = DOM.piezas.map(p => ({ x: gsap.quickSetter(p, 'x', 'px'), y: gsap.quickSetter(p, 'y', 'px'), s: gsap.quickSetter(p, 'scale'), r: gsap.quickSetter(p, 'rotation', 'deg') }));
}
let orbita = 0;   // el ángulo de la órbita (en piezas), se acerca a la activa
const orbitaVista = { op: [], z: [], m: [] };
function pintarOrbita(u, dt, visible) {
  if (!DOM.piezas) return;
  const n = NOMBRES[cercana(u)];
  const i = P_CAMPANA.indexOf(n);
  const meta = i >= 0 ? i : (orbita | 0);
  // gira por el camino corto
  let d = meta - orbita;
  d = ((d % 6) + 9) % 6 - 3;
  orbita += d * (REDUCIDO ? 1 : 1 - Math.exp(-dt * 5));
  if (!visible) return;
  const movil = esMovil();
  // el rectángulo de la hamburguesa en pantalla (la real, proyectada; sin 3D, la foto)
  let rb;
  if (escena) rb = escena.rectBurger();
  else { const r = $('.plano__burger').getBoundingClientRect(); rb = { x: r.left, y: r.top, w: r.width, h: r.height * .8 }; }
  const cx = rb.x + rb.w / 2, cy = rb.y + rb.h / 2;
  const w0 = DOM.piezas[0].offsetWidth, h0 = DOM.piezas[0].offsetHeight;
  // un anillo visto desde arriba: adelante (la activa, más grande) queda debajo de la hamburguesa, atrás queda
  // arriba y a los costados afuera de su ancho. Los radios salen de las medidas reales: en reposo nada la pisa
  const sDe = (z) => .58 + (z + 1) * .25;
  const gap = movil ? 10 : 18;
  const ry = rb.h / 2 + h0 * sDe(1) / 2 + gap;
  let rx = Math.max(rb.w / 2 + w0 * sDe(0) / 2 + gap * 1.5, (rb.w / 2 + w0 * sDe(.5) / 2 + gap) / Math.sin(Math.PI / 3));
  // que las de los costados no se salgan de la pantalla (en el teléfono)
  rx = Math.min(rx, Math.min(cx, innerWidth - cx) - w0 * sDe(0) / 2 - 8);
  DOM.piezas.forEach((p, k) => {
    const a = ((k - orbita) / 6) * Math.PI * 2;
    const z = Math.cos(a);                 // 1 = al frente
    const s = sDe(z);
    const px = cx + Math.sin(a) * rx, py = cy + z * ry;
    const set = DOM.piezasSet[k];
    set.x(px - w0 / 2); set.y(py - h0 / 2); set.s(s); set.r(Math.sin(a) * -6);
    const zi = Math.round(50 + z * 40);
    if (orbitaVista.z[k] !== zi) { orbitaVista.z[k] = zi; p.style.zIndex = zi; }
    // mientras gira, la que pasa por detrás de la hamburguesa se apaga (la tapa ella); en reposo ninguna la pisa
    const pisa = z < 0 && Math.abs(px - cx) < rb.w / 2 + w0 * s / 2 - 4 && py + h0 * s / 2 > rb.y + 4;
    const op = pisa ? 0 : 1;
    if (orbitaVista.op[k] !== op) { orbitaVista.op[k] = op; p.style.opacity = op; p.style.visibility = op ? '' : 'hidden'; }
  });
}
function pintarCampanaActiva(i) {
  const e = ETAPAS[i];
  if (!e || DOM.campanaActiva === i) return;
  DOM.campanaActiva = i;
  const nombre = $('.campana__nombre'), texto = $('.campana__texto');
  const poner = () => { nombre.textContent = e.t; texto.textContent = e.d; };
  if (REDUCIDO || !listo) poner();
  else gsap.timeline().to([nombre, texto], { autoAlpha: 0, y: -8, duration: .16, ease: 'power2.in' }).call(poner).to([nombre, texto], { autoAlpha: 1, y: 0, duration: .32, ease: 'power3.out', stagger: .05 });
  $$('.campana__puntos button').forEach((b, k) => b.setAttribute('aria-current', String(k === i)));
}

/* ——— nuestra cocina ——— */
const ESTAMPAS = [[0, 0, .2, -4], [1, 0, -.3, 3], [2, 0, .4, -2], [0, 1, -.4, 3], [1, 1, .3, -3], [2, 1, -.2, 4]];
function armarTrabajos() {
  const caja = $('.estampillas');
  caja.innerHTML = PROPUESTAS.map((p, i) => `<div class="estampilla" data-i="${i}"><span class="estampilla__papel"><img class="estampilla__foto" src="assets/trabajos/${p.img}" alt="" loading="lazy" draggable="false"><span class="estampilla__pie"><span>${esc(p.t)}</span><span>${esc(p.marca)}</span></span></span></div>`).join('');
  for (const e of $$('.estampilla')) arrastrable(e);
  activarPropuesta(0);
}
function ubicarEstampas() {
  const caja = $('.estampillas');
  const w = caja.clientWidth, h = caja.clientHeight;
  const movil = esMovil();
  const cols = movil ? 2 : 3, filas = movil ? 3 : 2;
  const gap = movil ? 10 : 22;
  const ancho = Math.max(80, Math.min((w - gap * (cols - 1)) / cols, ((h - gap * (filas - 1)) / filas - 40) / .625, 300));
  const alto = ancho * .625 + 40;
  const sobraX = (w - ancho * cols - gap * (cols - 1)) / 2, sobraY = (h - alto * filas - gap * (filas - 1)) / 2;
  $$('.estampilla').forEach((e, i) => {
    const [c0, f0, corre, giro] = ESTAMPAS[i];
    const col = movil ? i % 2 : c0, fila = movil ? Math.floor(i / 2) : f0;
    e.style.setProperty('--ancho', `${ancho}px`);
    e.style.left = `${sobraX + col * (ancho + gap) + corre * gap}px`;
    e.style.top = `${sobraY + fila * (alto + gap) + (col % 2 ? gap * .5 : 0)}px`;
    e.dataset.giro = giro;
    gsap.set(e, { rotation: giro, x: 0, y: 0 });
  });
}
function activarPropuesta(i) {
  if (DOM.propuesta === i) return;
  DOM.propuesta = i;
  const p = PROPUESTAS[i];
  $('.propuestas__activa').innerHTML = `<b>${esc(p.marca)}</b>${esc(p.d)}`;
}
function arrastrable(e) {
  let x0 = 0, y0 = 0, tomada = false, vx = 0, ultX = 0, ultT = 0, quieta = true;
  const i = +e.dataset.i;
  const setX = gsap.quickSetter(e, 'x', 'px'), setY = gsap.quickSetter(e, 'y', 'px'), setR = gsap.quickSetter(e, 'rotation', 'deg');
  e.addEventListener('pointerenter', () => activarPropuesta(i));
  e.addEventListener('pointerdown', ev => {
    tomada = true; quieta = true;
    x0 = ev.clientX; y0 = ev.clientY; ultX = ev.clientX; ultT = performance.now(); vx = 0;
    gsap.killTweensOf(e);
    e.setPointerCapture(ev.pointerId);
    e.classList.add('is-tomada');
    activarPropuesta(i);
    S.sonar('tarjeta', i);
  });
  e.addEventListener('pointermove', ev => {
    if (!tomada) return;
    const dx = ev.clientX - x0, dy = ev.clientY - y0;
    if (Math.hypot(dx, dy) > 4) quieta = false;
    const ahora = performance.now();
    vx = lerp(vx, (ev.clientX - ultX) / Math.max(1, ahora - ultT), .4);
    ultX = ev.clientX; ultT = ahora;
    setX(dx); setY(dy); setR(+e.dataset.giro + clamp(vx * 9, -14, 14));
  });
  const soltar = () => {
    if (!tomada) return;
    tomada = false;
    e.classList.remove('is-tomada');
    if (!REDUCIDO) gsap.to(e, { x: 0, y: 0, rotation: +e.dataset.giro, duration: 1.05, ease: 'elastic.out(1, .55)' });
    else gsap.set(e, { x: 0, y: 0, rotation: +e.dataset.giro });
    if (!quieta) S.sonar('tarjeta', i + 2);
  };
  e.addEventListener('pointerup', soltar);
  e.addEventListener('pointercancel', soltar);
}

/* ——— la comanda y el ticket ——— */
function armarComanda() {
  const combos = $('.comanda__combos');
  for (const c of COMBOS) {
    const b = el('button', 'combo', c.t);
    b.type = 'button';
    b.setAttribute('role', 'radio');
    b.dataset.combo = c.id;
    b.addEventListener('click', () => { comanda.serv = new Set(c.serv); S.sonar('sumar', 1); pintarComanda(); });
    combos.append(b);
  }
  $('.comanda__servicios').innerHTML = SERVICIOS.map(s => `<li><button type="button" class="servicio" data-serv="${s.id}" aria-pressed="false"><span class="servicio__icono">${icono(s.icono)}</span><span><span class="servicio__nombre">${s.t}</span><span class="servicio__ing">${s.ing}</span></span><span class="servicio__marca">${ui('mas')}${ui('tilde')}</span></button></li>`).join('');
  $('.comanda__servicios').addEventListener('click', e => {
    const b = e.target.closest('.servicio');
    if (!b) return;
    const id = b.dataset.serv, si = !comanda.serv.has(id);
    comanda.serv[si ? 'add' : 'delete'](id);
    S.sonar('sumar', si ? 1 : 0);
    pintarComanda();
  });
  $('[data-copiar]').addEventListener('click', copiar);
  $('[data-enviar]').addEventListener('click', () => { S.sonar('campanita', 2); S.sonar('enviar'); });
  $('[data-hablamos]').addEventListener('click', () => { S.sonar('campanita', 1); S.sonar('enviar'); });
}
function talentosHTML() {
  const g = comanda.gente;
  const caras = g.slice(0, 6).map(n => `<img src="assets/fotos/${porNombre[n].f}" alt="" style="object-position:50% ${porNombre[n].o || '24%'}">`).join('');
  const resto = g.length > 6 ? `<b>+${g.length - 6}</b>` : '';
  const texto = g.length ? `${g.length} ${g.length === 1 ? 'talento' : 'talentos'} · ${corto(g.reduce((s, n) => s + porNombre[n].tot, 0))} de seguidores` : 'A elegir del menú';
  return `<span><span class="t">Talentos</span><span class="b">${texto}</span>${g.length ? `<span class="comanda__caras">${caras}${resto}</span>` : ''}</span><button class="boton boton--claro" type="button" data-ir-menu>Ver el menú${ui('flecha')}</button>`;
}
function lineasTicket() {
  const fecha = new Date().toLocaleDateString('es-AR', { day: '2-digit', month: '2-digit', year: 'numeric' });
  const combo = comboActual();
  const L = [
    { tipo: 'titulo', t: 'COMANDA' },
    { tipo: 'fila', t: 'Fecha', der: fecha },
    { tipo: 'fila', t: 'Mesa', der: 'Dean & Dennys' },
    { tipo: 'fila', t: 'Cocina', der: 'BIG' },
    { tipo: 'sep' },
    { tipo: 'izq', t: `1 x BIG ${combo ? combo.t.toUpperCase() : 'A MEDIDA'}`, peso: 500 },
  ];
  for (const s of SERVICIOS) if (comanda.serv.has(s.id)) L.push({ tipo: 'sangria', t: s.corto });
  if (!comanda.serv.size) L.push({ tipo: 'sangria', t: 'Servicios a definir' });
  L.push({ tipo: 'sep' }, { tipo: 'izq', t: 'TALENTOS', peso: 500 });
  const g = comanda.gente;
  if (!g.length) L.push({ tipo: 'sangria', t: 'A elegir del menú' });
  else {
    g.slice(0, 8).forEach(n => L.push({ tipo: 'fila', sangria: true, t: n.length > 17 ? n.slice(0, 16) + '…' : n, der: corto(porNombre[n].tot) }));
    if (g.length > 8) L.push({ tipo: 'sangria', t: `y ${g.length - 8} más` });
    L.push({ tipo: 'fila', t: 'Seguidores', der: corto(g.reduce((s, n) => s + porNombre[n].tot, 0)), peso: 500 });
  }
  L.push({ tipo: 'sep' }, { tipo: 'izq', t: 'Incluye brief, cronograma' }, { tipo: 'izq', t: 'y reporte. Inversión: a' }, { tipo: 'izq', t: 'definir según el alcance.' }, { tipo: 'firma', t: '¡Marche una BIG!' });
  return L;
}
const COLS = 30;
function lineaPlana(l) {
  const centrar = s => ' '.repeat(Math.max(0, Math.floor((COLS - s.length) / 2))) + s;
  switch (l.tipo) {
    case 'titulo': case 'grande': case 'firma': return centrar(l.t);
    case 'sep': return '-'.repeat(COLS);
    case 'vacia': return '';
    case 'sangria': return '  ' + l.t;
    case 'fila': { const izq = (l.sangria ? '  ' : '') + l.t; return izq + ' '.repeat(Math.max(1, COLS - izq.length - (l.der || '').length)) + (l.der || ''); }
    default: return l.t;
  }
}
function textoComanda() {
  const combo = comboActual();
  const serv = SERVICIOS.filter(s => comanda.serv.has(s.id)).map(s => `- ${s.t}`).join('\n') || '- A definir';
  const gente = comanda.gente.map(n => `- ${n} (${corto(porNombre[n].tot)} de seguidores)`).join('\n') || '- A elegir del menú';
  return `Hola, BIG:\n\nEsta es la comanda de Dean & Dennys.\n\nCombo: ${combo ? combo.t : 'A medida'}\nServicios:\n${serv}\n\nTalentos:\n${gente}\n\n¡Marche una BIG!\n`;
}
let ticketVisto = false;
function pintarComanda() {
  const combo = comboActual();
  $$('.combo').forEach(b => b.setAttribute('aria-checked', String(!!combo && b.dataset.combo === combo.id)));
  $$('.servicio').forEach(b => b.setAttribute('aria-pressed', String(comanda.serv.has(b.dataset.serv))));
  $('.comanda__talentos').innerHTML = talentosHTML();
  const L = lineasTicket();
  $('.ticket-plano pre').textContent = L.map(lineaPlana).join('\n');
  $('.inicio__ticket pre').textContent = $('.ticket-plano pre').textContent;
  $('#ticket-texto').textContent = `Comanda: ${combo ? 'combo ' + combo.t : 'a medida'}, ${comanda.serv.size} servicios y ${comanda.gente.length} talentos.`;
  const asunto = encodeURIComponent('Dean & Dennys × BIG · Comanda');
  $('[data-enviar]').href = `mailto:${CONTACTO.mail}?subject=${asunto}&body=${encodeURIComponent(textoComanda())}`;
  $('[data-hablamos]').href = `mailto:${CONTACTO.mail}?subject=${encodeURIComponent('Dean & Dennys × BIG · ¿Hablamos?')}&body=${encodeURIComponent(textoComanda())}`;
  if (escena && ticketVisto) escena.ticket.imprimir(L);
}
document.addEventListener('click', e => { if (e.target.closest('[data-ir-menu]')) { S.sonar('paso', -1); irA('menu'); } });
async function copiar(e) {
  const b = e.currentTarget, txt = textoComanda();
  let ok = false;
  try { await navigator.clipboard.writeText(txt); ok = true; } catch (_) {
    const a = document.createElement('textarea');
    a.value = txt; document.body.append(a); a.select();
    try { ok = document.execCommand('copy'); } catch (_) { /* nada */ }
    a.remove();
  }
  const sp = b.querySelector('span');
  sp.textContent = ok ? 'Copiada' : 'No se pudo';
  S.sonar(ok ? 'sumar' : 'cerrar', 1);
  setTimeout(() => { sp.textContent = 'Copiar'; }, 1800);
}

/* ——— contar cifras ——— */
function contar(raiz, dura = 1.2) {
  for (const e of $$('[data-cifra]', raiz)) {
    const fin = parseFloat(e.dataset.cifra);
    const f = FORMATOS[e.dataset.formato] || enteros;
    if (REDUCIDO) { e.textContent = f(fin); continue; }
    const o = { v: 0 };
    gsap.killTweensOf(e.__o || {});
    e.__o = o;
    gsap.to(o, { v: fin, duration: dura, ease: 'power3.out', onUpdate: () => { e.textContent = f(o.v); } });
  }
}

/* ——— tramos, paradas y guion de scroll ——— */
let unidad = innerHeight;
const TRAMOS = {};
let TOTAL = 0;
function medirTramos() {
  const sonda = el('div');
  sonda.style.cssText = 'position:absolute;top:0;height:100vh;width:1px;visibility:hidden';
  document.body.append(sonda);
  unidad = sonda.offsetHeight || innerHeight;
  sonda.remove();
  let s = 0;
  for (const t of $$('.tramo')) {
    const l = parseFloat(getComputedStyle(t).getPropertyValue('--largo')) / 100;
    TRAMOS[t.dataset.tramo] = { s, l, el: t };
    s += l;
  }
  TOTAL = s;
}
const en = (n, f) => TRAMOS[n].s + f * TRAMOS[n].l;
const repartir = (nombres, tramo) => Object.fromEntries(nombres.map((n, i) => [n, en(tramo, (i + .5) / nombres.length)]));
let P = {}, PARADAS = [], NOMBRES = [];
function armarParadas() {
  P = {
    inicio: 0, aire: en('aire', 0), portada: en('portada', .5), marca: en('marca', .5), capitulo: en('capitulo', .5), big: en('big', .5), menu: en('menu', .5),
    ...repartir(P_RECETA, 'receta'), ...repartir(P_CAMPANA, 'campana'),
    propuestas: en('trabajos', .5), comanda: en('comanda', .3), cierre: en('comanda', .75),
  };
  NOMBRES = Object.keys(P).sort((a, b) => P[a] - P[b]);
  PARADAS = NOMBRES.map(n => P[n]);
}

let GUION = null;
function armarGuion() {
  if (GUION) { GUION.revert(); GUION.kill(); }
  const G = gsap.timeline({ paused: true, defaults: { ease: 'none' } });
  const capaMuestra = (n, a) => G.fromTo(`.capa.${n}`, { autoAlpha: 0 }, { autoAlpha: 1, duration: .04, immediateRender: true }, a);
  const capaOculta = (n, a) => G.fromTo(`.capa.${n}`, { autoAlpha: 1 }, { autoAlpha: 0, duration: .04, immediateRender: false }, a);
  const lineasEntran = (sel, a, b) => G.fromTo(`${sel} .l > span`, { yPercent: 112 * M, autoAlpha: M ? 1 : 0 }, { yPercent: 0, autoAlpha: 1, duration: b - a, ease: 'power3.out', stagger: (b - a) * .14, immediateRender: true }, a);
  const lineasSalen = (sel, a, b) => G.fromTo(`${sel} .l > span`, { yPercent: 0, autoAlpha: 1 }, { yPercent: -118 * M, autoAlpha: 0, duration: b - a, ease: 'power2.in', immediateRender: false }, a);
  const sube = (sel, a, b, y = 36) => G.fromTo(sel, { autoAlpha: 0, y: y * M }, { autoAlpha: 1, y: 0, duration: b - a, ease: 'power3.out', immediateRender: true }, a);
  const baja = (sel, a, b, y = -30) => G.fromTo(sel, { autoAlpha: 1, y: 0 }, { autoAlpha: 0, y: y * M, duration: b - a, ease: 'power2.in', immediateRender: false }, a);
  const hijos = (sel, a, d = .18, y = 14) => G.fromTo(sel, { autoAlpha: 0, y: y * M }, { autoAlpha: 1, y: 0, duration: d, ease: 'power2.out', stagger: { amount: Math.min(.12, .03 * ($$(sel).length - 1)) }, immediateRender: true }, a);
  // la cinta: las tres copias entran corridas desde los costados
  const cintaEntra = (sel, a, b) => {
    G.fromTo(`${sel} .cinta > span`, { xPercent: i => [-18, 0, 18][i] * M, autoAlpha: 0 }, { xPercent: 0, autoAlpha: 1, duration: b - a, ease: 'power3.out', immediateRender: true }, a);
  };
  const cintaSale = (sel, a, b) => G.fromTo(`${sel} .cinta > span`, { autoAlpha: 1, yPercent: 0 }, { autoAlpha: 0, yPercent: -40 * M, duration: b - a, ease: 'power2.in', immediateRender: false }, a);
  // la palabra en script se escribe (se destapa de izquierda a derecha)
  const manoEscribe = (sel, a, b) => G.fromTo(`${sel} .trazo`, { clipPath: M ? 'inset(-20% 100% -30% -10%)' : 'inset(-20% -10% -30% -10%)' }, { clipPath: 'inset(-20% -10% -30% -10%)', duration: b - a, ease: 'power2.inOut', immediateRender: true }, a);
  const manoSale = (sel, a, b) => G.fromTo(sel, { autoAlpha: 1 }, { autoAlpha: 0, duration: b - a, immediateRender: false }, a);

  // el arranque: la caja cerrada con la comanda (sin WebGL, la comanda de papel se levanta y sale de cuadro)
  const ua = P.aire;
  G.fromTo('.inicio__ticket', { xPercent: -50, yPercent: -50, rotation: -2.5, autoAlpha: 1 }, { xPercent: -50, yPercent: -170 * M - 50, rotation: M ? 7 : -2.5, autoAlpha: 0, duration: ua * .42, ease: 'power2.in', immediateRender: true }, ua * .04);
  G.fromTo('.inicio__tocar', { autoAlpha: 1 }, { autoAlpha: 0, duration: .05, immediateRender: false }, ua * .05);
  capaOculta('inicio', ua * .5);
  capaMuestra('aire', ua - .3);
  G.fromTo('.aire__tocar', { autoAlpha: 1 }, { autoAlpha: 0, duration: .05, immediateRender: false }, ua + .05);
  capaOculta('aire', ua + .4);

  // portada: entra cuando la hamburguesa ya está armada (retenPortada)
  const up = P.portada;
  capaMuestra('portada', up - .3);
  cintaEntra('.portada', up - .26, up - .06);
  manoEscribe('.portada__mano', up - .14, up + .02);
  cintaSale('.portada', up + .16, up + .36);
  manoSale('.portada__mano', up + .14, up + .3);
  capaOculta('portada', up + .46);

  const um = P.marca;
  capaMuestra('marca', um - .5);
  lineasEntran('.marca__cifra', um - .44, um - .16);
  hijos('.marca__lineas li', um - .3);
  lineasSalen('.marca__cifra', um + .14, um + .34);
  baja('.marca__lineas', um + .16, um + .36);
  capaOculta('marca', um + .46);

  const uc = P.capitulo;
  capaMuestra('capitulo', uc - .5);
  cintaEntra('.capitulo', uc - .44, uc - .18);
  sube('.capitulo__por', uc - .3, uc - .1, 0);
  sube('.capitulo__linea', uc - .3, uc - .08, 16);
  cintaSale('.capitulo', uc + .14, uc + .34);
  baja('.capitulo__por, .capitulo__linea', uc + .16, uc + .34);
  capaOculta('capitulo', uc + .46);

  const ub = P.big;
  capaMuestra('big', ub - .5);
  lineasEntran('.big__titulo', ub - .44, ub - .16);
  sube('.big__texto', ub - .34, ub - .12, 16);
  hijos('.big__cifras > div', ub - .3);
  sube('.big__marcas', ub - .3, ub - .1, 20);
  lineasSalen('.big__titulo', ub + .14, ub + .34);
  baja('.big__texto, .big__cifras, .big__marcas', ub + .16, ub + .36);
  capaOculta('big', ub + .46);

  const un = P.menu;
  capaMuestra('menu', un - .5);
  G.fromTo('.tablero', { autoAlpha: 0, y: 70 * M, rotationX: M ? 8 : 0, transformPerspective: 1400 }, { autoAlpha: 1, y: 0, rotationX: 0, duration: .32, ease: 'power3.out', immediateRender: true }, un - .44);
  baja('.tablero', un + .16, un + .4, -50);
  capaOculta('menu', un + .46);

  const r1 = P[P_RECETA[0]], r6 = P[P_RECETA.at(-1)];
  capaMuestra('receta', r1 - .5);
  lineasEntran('.receta__col .titular', r1 - .44, r1 - .18);
  manoEscribe('.receta__mano', r1 - .3, r1 - .08);
  hijos('.receta__pasos li', r1 - .34, .2, 16);
  lineasSalen('.receta__col .titular', r6 + .14, r6 + .34);
  baja('.receta__mano, .receta__pasos', r6 + .16, r6 + .36);
  capaOculta('receta', r6 + .46);

  const c1 = P[P_CAMPANA[0]], c6 = P[P_CAMPANA.at(-1)];
  capaMuestra('campana', c1 - .5);
  lineasEntran('.campana__col .titular', c1 - .44, c1 - .18);
  sube('.campana__activa, .campana__puntos', c1 - .34, c1 - .12, 14);
  G.fromTo('.campana__orbita', { autoAlpha: 0, scale: M ? .9 : 1 }, { autoAlpha: 1, scale: 1, duration: .26, ease: 'back.out(1.3)', immediateRender: true }, c1 - .36);
  lineasSalen('.campana__col .titular', c6 + .14, c6 + .34);
  baja('.campana__activa, .campana__puntos, .campana__orbita', c6 + .16, c6 + .36);
  capaOculta('campana', c6 + .46);

  const pr = P.propuestas;
  capaMuestra('propuestas', pr - .5);
  lineasEntran('.propuestas__col .titular', pr - .44, pr - .16);
  sube('.propuestas__activa', pr - .3, pr - .1, 14);
  G.fromTo('.estampilla', { autoAlpha: 0, yPercent: 60 * M, scale: M ? 1.12 : 1 }, { autoAlpha: 1, yPercent: 0, scale: 1, duration: .26, ease: 'back.out(1.5)', stagger: .03, immediateRender: true }, pr - .4);
  G.fromTo('.estampilla', { autoAlpha: 1 }, { autoAlpha: 0, duration: .16, immediateRender: false }, pr + .18);
  lineasSalen('.propuestas__col .titular', pr + .14, pr + .34);
  baja('.propuestas__activa', pr + .16, pr + .34);
  capaOculta('propuestas', pr + .46);

  const uq = P.comanda;
  capaMuestra('comanda', uq - .5);
  lineasEntran('.comanda__col .titular', uq - .44, uq - .18);
  hijos('.combo, .servicio, .comanda__talentos, .comanda__acciones', uq - .34, .2, 12);
  lineasSalen('.comanda__col .titular', uq + .14, uq + .34);
  baja('.comanda__combos, .comanda__servicios, .comanda__talentos, .comanda__acciones', uq + .16, uq + .36);
  capaOculta('comanda', uq + .46);

  const ux = P.cierre;
  capaMuestra('cierre', ux - .5);
  cintaEntra('.cierre', ux - .42, ux - .16);
  hijos('.cierre__texto, .cierre__contacto li, .cierre__col .boton', ux - .3);

  G.set({}, {}, TOTAL);
  GUION = G;
}

/* ——— 3D: una toma por parada (en metros de mundo) ———
   cam = { p: posición, m: a dónde mira, fov }; caja = { x, z, ry, abre, s }; burger = { x, y, z, s, ry, enCaja, sube, abre, vapor }
   letra = la B { x, y, z, s, ry, v }; ticket = { x, y, z, ancho, v, acostado, ry }; luz = la luz de la pared [x, y, radio]
   La hamburguesa mide ~1,1 × 0,68 y entra en la caja (1,23 × 1,23): nunca flota, siempre apoyada en la caja o en la mesa.
   La portada toma la posición y la luz de la foto de MTB (la que marcó Tomás): la caja cerca del borde de la mesa, en
   tres cuartos (se ven el frente y el lado izquierdo), la tapa abierta mirando a cámara con el logo en relieve por
   dentro, la cámara baja con el canto de la mesa a la vista, la clave desde la izquierda y la sombra larga a la derecha. */
const FUERA_IZQ = -4.2, FUERA_DER = 4.4;
const T0 = {
  cam: { p: [0, 1.32, 4.9], m: [0, .62, 0], fov: 24 },
  caja: { x: 0, z: 0, ry: 0, abre: 1, s: 1 },
  burger: { x: 0, y: 0, z: 0, s: 1, ry: 0, enCaja: 1, sube: 0, abre: 0, vapor: .25 },
  letra: { x: FUERA_DER, y: 0, z: 0, s: .8, ry: 0, v: 0 },
  ticket: { x: 1.5, y: 0, z: .3, ancho: .62, v: 0, acostado: 0, ry: -.18, plano: .4, cuelgaMax: .74 },
  luz: [0, 1.25, 2.6],
  set: null,
};
// el ticket del cierre se apoya en la tapa cerrada: el punto donde dobla es el borde de adelante de la tapa (arriba,
// a .82 de la mesa y a .614 del centro de la caja), corrido `dx` a lo ancho, y gira con la caja (el doblez queda
// paralelo al borde)
const TAPA = { alto: .821, frente: .614 };
const sobreTapa = (c, dx = 0) => ({ x: c.x + Math.cos(c.ry) * dx + Math.sin(c.ry) * TAPA.frente, y: TAPA.alto, z: c.z - Math.sin(c.ry) * dx + Math.cos(c.ry) * TAPA.frente, ry: c.ry });
function toma(o = {}) {
  const r = {};
  for (const k of Object.keys(T0)) r[k] = T0[k] === null ? (o[k] || null) : Array.isArray(T0[k]) ? (o[k] || T0[k]) : { ...T0[k], ...(o[k] || {}) };
  if (o.cam) r.cam = { ...T0.cam, ...o.cam };
  return r;
}
// v5: el arranque es el plano del cierre (la caja cerrada con el relieve, la comanda apoyada sobre la tapa y cayendo
// por el borde de adelante, la sombra larga). Al primer gesto el ticket se va, la caja se abre y la cámara baja a la
// toma de MTB de la portada
const CAJA_FINAL = { x: .95, z: .05, ry: -.12 };
const TOMAS = {
  inicio: toma({ cam: { p: [.72, 2.55, 6.0], m: [.9, .58, 0] }, caja: { ...CAJA_FINAL, abre: 0 }, burger: { vapor: 0 }, ticket: { ...sobreTapa(CAJA_FINAL, .14), ancho: .56, v: 1, acostado: 1, plano: .27 }, luz: [.9, 1.2, 2.4] }),
  aire: toma({ cam: { p: [-.1, 1.05, 8.6], m: [0, 1.06, .5] }, caja: { z: .5, ry: .42 }, burger: { vapor: 0 }, luz: [0, 1.5, 3] }),
  portada: toma({ cam: { p: [-.2, 1.02, 7.0], m: [0, .66, .5] }, caja: { z: .5, ry: .42 }, burger: { vapor: .5 }, luz: [-.1, 1.15, 2.6] }),
  marca: toma({ cam: { p: [.7, 3.5, 5.9], m: [.62, .32, 0] }, caja: { x: 1.05, z: .1, ry: -.32, abre: 0 }, burger: { vapor: 0 }, luz: [1.1, 1.2, 2.6] }),
  // la caja abierta con la hamburguesa gira como en una vidriera; al lado, la B
  capitulo: toma({ cam: { p: [0, 1.52, 7.5], m: [0, .84, 0] }, caja: { x: -1.08, z: -.15, ry: .25, abre: 1 }, burger: { vapor: .3 }, letra: { x: 1.12, y: 0, z: -.1, s: .84, v: 1 } }),
  big: toma({ cam: { p: [.4, 1.55, 6.8], m: [.5, .86, 0] }, caja: { x: FUERA_IZQ, abre: 0 }, burger: { vapor: 0 }, letra: { x: 1.2, y: 0, z: 0, s: 1.3, v: 1 }, luz: [1.2, 1.3, 2.6] }),
  // el menú cuelga en la pared de azulejo negro de los locales
  menu: toma({ cam: { p: [0, 1.6, 7.2], m: [0, .9, 0] }, caja: { x: FUERA_IZQ, abre: 0 }, letra: { x: FUERA_DER, v: 0, s: 1 }, set: 'negro' }),
  // la receta: la caja al centro, lo apilado adentro y lo que falta arriba, explotado
  ...Object.fromEntries(P_RECETA.map((n, i) => [n, toma({ cam: { p: [0, 1.3, 7.5], m: [0, 1.0 - i * .045, 0] }, caja: { x: 0, z: 0, ry: -.1, abre: 1 }, burger: { vapor: i >= 3 ? .4 : .15 }, luz: [0, 1.4, 2.6] })])),
  // la 360: la hamburguesa sola sobre la mesa (apoyada), con las piezas girando alrededor
  ...Object.fromEntries(P_CAMPANA.map(n => [n, toma({ cam: { p: [.45, 1.95, 7.6], m: [.5, .48, 0] }, caja: { x: FUERA_DER, z: -.4, abre: 0 }, burger: { x: .55, y: 0, z: 0, enCaja: 0, vapor: .25 }, luz: [.6, 1.2, 2.6] })])),
  propuestas: toma({ cam: { p: [0, 1.6, 7.2], m: [0, .9, 0] }, caja: { x: FUERA_DER, abre: 0 }, burger: { vapor: 0 } }),
  // el ticket parado a la derecha, más grande que en la v3 (se lee entero)
  comanda: toma({ cam: { p: [.6, 1.6, 6.9], m: [.66, .8, 0] }, caja: { x: .42, z: 0, ry: -.1, abre: 1 }, burger: { vapor: .4 }, ticket: { x: 1.86, y: 0, z: .42, ancho: .7, v: 1, ry: -.24 }, luz: [.7, 1.2, 2.6] }),
  // el cierre: la caja cerrada y el ticket acostado sobre la tapa, delante del logo, con la punta que cae por el borde
  // de adelante: la firma «¡Marche una BIG!» queda de frente
  cierre: toma({ cam: { p: [.72, 2.55, 6.0], m: [.9, .58, 0] }, caja: { ...CAJA_FINAL, abre: 0 }, burger: { vapor: 0 }, ticket: { ...sobreTapa(CAJA_FINAL, .14), ancho: .56, v: 1, acostado: 1, plano: .27 }, luz: [.9, 1.2, 2.4] }),
};
// en el teléfono: el producto arriba, la letra abajo
const TOMAS_MOVIL = {
  // en el teléfono el arranque va más cerca: la caja de borde a borde y la comanda con presencia
  inicio: { cam: { p: [0, 2.35, 7.55], m: [-.02, .37, .05] }, caja: { x: 0, z: .05, ry: -.12 }, ticket: { ...sobreTapa({ x: 0, z: .05, ry: -.12 }, .05), ancho: .64, plano: .3 } },
  aire: { cam: { p: [-.1, 1.3, 11.6], m: [0, 1.06, .5] } },
  portada: { cam: { p: [-.2, 1.5, 11.2], m: [0, .5, .5] } },
  marca: { cam: { p: [.1, 5.2, 11.4], m: [.05, .62, 0] }, caja: { x: .05, z: .1, ry: -.32 } },
  capitulo: { cam: { p: [.04, 1.9, 13.6], m: [.04, .58, 0] }, caja: { x: -.26, s: .72 }, letra: { x: .64, s: .5 } },
  big: { cam: { p: [0, 1.3, 7.8], m: [0, .2, 0] }, letra: { x: 0, s: 1.1 } },
  menu: { cam: { p: [0, 1.2, 7.8], m: [0, .7, 0] } },
  ...Object.fromEntries(P_RECETA.map((n, i) => [n, { cam: { p: [0, 1.6, 12.2], m: [0, 1.02 - i * .05, 0] } }])),
  ...Object.fromEntries(P_CAMPANA.map(n => [n, { cam: { p: [0, 2.3, 14.6], m: [0, .3, 0] }, burger: { x: 0 } }])),
  comanda: { cam: { p: [0, 1.9, 12.6], m: [0, -.05, 0] }, caja: { x: -.5 }, ticket: { x: .8, ancho: .58, z: .3 } },
  cierre: { cam: { p: [0, 3.0, 10.4], m: [0, .4, 0] }, caja: { x: 0 }, ticket: { ...sobreTapa({ x: 0, z: .05, ry: -.12 }, .06), ancho: .54 } },
};
function mezclar(a, b) {
  if (!b) return a;
  const r = { ...a };
  for (const [k, v] of Object.entries(b)) r[k] = v && typeof v === 'object' && !Array.isArray(v) ? mezclar(a[k] || {}, v) : v;
  return r;
}
let CLAVES = [];
function armarClaves() {
  const movil = esMovil();
  CLAVES = NOMBRES.map(n => ({ u: P[n], n, t: movil ? mezclar(TOMAS[n], TOMAS_MOVIL[n]) : TOMAS[n] }));
}
function tramoActual(u) {
  let i = CLAVES.findIndex(k => k.u > u + 1e-6);
  if (i === -1) i = CLAVES.length;
  const A = CLAVES[Math.max(0, i - 1)], B = CLAVES[Math.min(CLAVES.length - 1, i)];
  const t = B.u > A.u ? clamp((u - A.u) / (B.u - A.u)) : 0;
  return { A: A.t, B: B.t, An: A.n, Bn: B.n, t, k: suave5(t) };
}
const cercana = u => PARADAS.reduce((m, q, j) => (Math.abs(q - u) < Math.abs(PARADAS[m] - u) ? j : m), 0);

const INTRO = { abre: 1, luz: 1, cam: 1 };
const puntero = { x: 0, y: 0, sx: 0, sy: 0, giro: 0, vgiro: 0 };
addEventListener('pointermove', e => {
  if (e.pointerType !== 'mouse') return;
  puntero.x = e.clientX / innerWidth * 2 - 1;
  puntero.y = e.clientY / innerHeight * 2 - 1;
}, { passive: true });
let inclinacionBase = null;
function alInclinar(e) {
  if (e.gamma == null) return;
  if (!inclinacionBase) inclinacionBase = { g: e.gamma, b: e.beta };
  puntero.x = clamp((e.gamma - inclinacionBase.g) / 22, -1, 1);
  puntero.y = clamp((e.beta - inclinacionBase.b) / 26, -1, 1);
}
function pedirInclinacion() {
  const D = window.DeviceOrientationEvent;
  if (!D || !matchMedia('(pointer: coarse)').matches) return;
  if (typeof D.requestPermission === 'function') D.requestPermission().then(r => { if (r === 'granted') addEventListener('deviceorientation', alInclinar); }).catch(() => {});
  else addEventListener('deviceorientation', alInclinar);
}
addEventListener('touchend', pedirInclinacion, { once: true, passive: true });

const lerpV = (a, b, k) => a.map((v, i) => lerp(v, b[i], k));
/* el ticket del arranque se va (s: 0 apoyado en la tapa → 1 afuera del cuadro). Primero se despega entero, hacia arriba
   y adelante, sin cambiar de forma (el papel tiene cuerpo): nada vuelve hacia la caja. Ya despegado se endereza (se
   abre el doblez del borde), gira apenas y sale por arriba, cada vez más rápido, como si alguien se lo llevara */
let ticketAfuera = 0, vueloTicket = 0, parTicket = null;
function ticketSaliendo(T, caja, s) {
  const fx = Math.sin(caja.ry), fz = Math.cos(caja.ry);
  const e1 = suave5(clamp(s / .3)), e2 = clamp((s - .22) / .78);
  const adelante = .1 * e1 + .45 * e2, sube = .2 * e1 + 2.6 * e2 * e2;
  return {
    ...T,
    x: T.x + fx * adelante + .32 * e2, y: T.y + sube, z: T.z + fz * adelante,
    acostado: 1 - .48 * suave5(clamp((s - .14) / .5)), ry: T.ry + .35 * e2,
    despega: clamp(s / .06), v: s < .985 ? 1 : 0,
  };
}
function aplicar3D(u, dt, t) {
  const e = escena.estado;
  const { A, B, k, An, Bn, t: tt } = tramoActual(u);
  const mez = (o, q) => Object.fromEntries(Object.keys(A[o]).map(c => [c, typeof A[o][c] === 'number' ? lerp(A[o][c], B[o][c] ?? A[o][c], q) : A[o][c]]));
  e.cam = { p: lerpV(A.cam.p, B.cam.p, k), m: lerpV(A.cam.m, B.cam.m, k), fov: lerp(A.cam.fov, B.cam.fov, k) };
  // el arranque ↔ el aire: primero se va el ticket, después se abre la caja y recién con la tapa abierta sale la
  // hamburguesa. De vuelta, al revés: la hamburguesa cae a la caja, la caja se cierra y el ticket baja a la tapa
  const arranque = An === 'inicio' && Bn === 'aire';
  // la caja abre o cierra más rápido que el viaje (se ve el gesto entero)
  // la comanda ↔ el cierre: primero se cierra la caja (con la hamburguesa adentro) y recién con la tapa cerrada el
  // ticket pasa por arriba y se apoya; de vuelta, al revés: el ticket se levanta, vuelve a su lugar y la caja se abre.
  // Así el ticket nunca atraviesa la tapa
  const aCierre = An === 'comanda' && Bn === 'cierre';
  const kc = arranque ? clamp((tt - .42) / .33) : aCierre ? clamp(tt / .38) : clamp((tt - .1) / .5);
  e.caja = mez('caja', k);
  e.caja.abre = lerp(A.caja.abre, B.caja.abre, suave5(kc)) * INTRO.abre;
  // (con la hamburguesa todavía afuera de la caja, la tapa no baja)
  if ((arranque || aCierre) && !escena.burger.completa) e.caja.abre = 1;
  const b = mez('burger', k);
  // la capa de la parada más cercana (cambian al pasar la mitad del viaje)
  let cerca = tt < .5 ? An : Bn;
  if (arranque && cerca === 'aire' && escena.caja.abre < .85) cerca = 'inicio';
  const nombre = destinoViaje === 'portada' && origenViaje === 'aire' && reloj() < viajeHasta ? 'portada' : cerca;
  b.modos = nombre === 'comanda' ? modosComanda() : CAPAS_DE[nombre];
  b.destacar = [];
  b.desorden = 0;
  // en el próximo capítulo la caja abierta gira como en una vidriera (la hamburguesa adentro) y la B la acompaña
  const enCapitulo = (An === 'capitulo' ? 1 - k : 0) + (Bn === 'capitulo' ? k : 0);
  e.caja.ry += REDUCIDO ? 0 : enCapitulo * Math.sin(t * .5) * .42;
  b.giro = puntero.giro;
  e.burger = b;
  const l = mez('letra', k);
  l.ry = (REDUCIDO ? -.3 : Math.sin(t * .55 + .4) * .55 - .2) * (1 - (Bn === 'big' ? k : 0) * .4) + puntero.sx * .2;
  e.letra = l;
  e.ticket = { ...mez('ticket', k), corte: nombre === 'cierre' || nombre === 'inicio' ? 1 : 0, despega: 0 };
  // (si el viaje saltea el tramo —un salto largo o una rueda rápida— el vuelo igual termina por su camino: el ticket
  // nunca va derecho de la tapa a su lugar ni al revés)
  if (aCierre) parTicket = { A, B };
  const sigueVuelo = !aCierre && parTicket && (An === 'cierre' ? vueloTicket < .997 : vueloTicket > .003);
  if (aCierre || sigueVuelo) {
    const { A: PA, B: PB } = aCierre ? { A, B } : parTicket;
    // el vuelo solo avanza con la tapa cerrada; si la tapa sigue abierta (la hamburguesa todavía entrando), el ticket
    // espera parado. De vuelta recorre el mismo camino al revés y la tapa no se abre hasta que el ticket volvió a su lugar
    const meta = escena.caja.abre < .02 ? (aCierre ? suave5(clamp((tt - .4) / .6)) : An === 'cierre' ? 1 : 0) : 0;
    vueloTicket = REDUCIDO ? meta : vueloTicket + (meta - vueloTicket) * (1 - Math.exp(-dt * 4));
    if (Math.abs(meta - vueloTicket) < .002) vueloTicket = meta;
    if (vueloTicket > .003) e.caja.abre = 0;
    const kt = vueloTicket;
    // el camino, en el marco de la caja: sube parado por encima de todo; va a un punto delante de la caja y alto, y ahí,
    // lejos de la caja, se dobla (el papel acostado a medias ocupa lugar detrás del doblez); ya doblado entra hasta el
    // borde de adelante, todavía en el aire, y baja derecho a apoyarse. Ningún tramo pasa por adentro de la caja
    const fx = Math.sin(PB.caja.ry), fz = Math.cos(PB.caja.ry);
    const S0 = [Math.max(PA.ticket.x, Math.max(e.caja.x, PA.caja.x) + 1.25), PA.ticket.y, PA.ticket.z], S1 = [S0[0], S0[1] + 1.25, S0[2]];
    const bordeT = [PB.ticket.x, PB.ticket.y, PB.ticket.z];
    const H = [bordeT[0] + fx * .95, bordeT[1] + .45, bordeT[2] + fz * .95], E1 = [bordeT[0], bordeT[1] + .12, bordeT[2]];
    const ka = suave5(clamp(kt / .22)), kb = suave5(clamp((kt - .25) / .27)), kA = suave5(clamp((kt - .42) / .2));
    const kc2 = suave5(clamp((kt - .66) / .18)), kd = suave5(clamp((kt - .86) / .14));
    let q = lerpV(S0, S1, ka); q = lerpV(q, H, kb); q = lerpV(q, E1, kc2); q = lerpV(q, bordeT, kd);
    const mt = Object.fromEntries(Object.keys(PA.ticket).map(c => [c, typeof PA.ticket[c] === 'number' ? lerp(PA.ticket[c], PB.ticket[c] ?? PA.ticket[c], kb) : PA.ticket[c]]));
    e.ticket = { ...mt, x: q[0], y: q[1], z: q[2], acostado: lerp(PA.ticket.acostado, PB.ticket.acostado, kA), plano: lerp(PA.ticket.plano, PB.ticket.plano, kA), corte: kt > .02 ? 1 : 0, despega: 0 };
  } else vueloTicket = An === 'cierre' ? 1 : 0;
  // la caja que llega a la comanda (desde la derecha) no pasa a través del ticket: el ticket aparece cuando la caja ya
  // pasó; y de ida, se va antes de que la caja vuelva a salir
  if (An === 'propuestas' && Bn === 'comanda') {
    const kv = suave5(clamp((tt - .8) / .2));
    e.ticket = { ...e.ticket, v: B.ticket.v * kv, y: e.ticket.y + (1 - kv) * .6 };
  }
  // y por las dudas: un ticket parado nunca queda dentro de la caja (se corre a su derecha)
  if (!arranque && !((aCierre || sigueVuelo) && vueloTicket > .003) && (e.ticket.acostado || 0) < .5 && Math.abs(e.ticket.z - e.caja.z) < 1.2) {
    e.ticket.x = Math.max(e.ticket.x, e.caja.x + 1.25 * (e.caja.s || 1));
  }
  if (arranque) {
    // mientras la tapa esté abierta (o cerrándose), el ticket se queda afuera; cuando cierra, baja de nuevo a la tapa
    ticketAfuera += ((escena.caja.abre > .02 ? 1 : 0) - ticketAfuera) * (REDUCIDO ? 1 : 1 - Math.exp(-dt * 5));
    e.ticket = { ...ticketSaliendo(A.ticket, A.caja, Math.max(clamp(tt / .42), ticketAfuera)), corte: 1 };
  } else ticketAfuera = An === 'inicio' && tt < .01 ? 0 : 1;
  e.set = { paleta: A.set || PALETA, paletaB: B.set || PALETA, mezcla: k, luz: lerpV(A.luz, B.luz, k) };
  // sobre el azulejo negro la barra pasa a crema
  const oscuro = PALETA === 'negro' || (k < .5 ? A.set : B.set) === 'negro';
  if (oscuro !== DOM.setOscuro) { DOM.setOscuro = oscuro; document.body.classList.toggle('set-oscuro', oscuro); }
  puntero.sx += (puntero.x - puntero.sx) * .06;
  puntero.sy += (puntero.y - puntero.sy) * .06;
  puntero.vgiro *= Math.exp(-dt * 3);
  if (!arrastrando) puntero.giro += (-puntero.giro * 6 + puntero.vgiro) * Math.min(dt, .05);
  e.puntero = { x: REDUCIDO ? 0 : puntero.sx, y: REDUCIDO ? 0 : puntero.sy };
  e.oscuro = ficha.open ? 1 : 0;
}

/* sin WebGL: la foto de la hamburguesa sigue a las paradas */
let planoVisto = '';
function aplicarPlano(u) {
  const n = NOMBRES[cercana(u)];
  if (planoVisto === n) return;
  planoVisto = n;
  const caja = $('.plano__burger');
  const movil = esMovil();
  const POS = { inicio: [1.3, .6, .2], aire: [.5, .5, .34], portada: [.5, .62, .34], marca: [.7, .6, .3], capitulo: [.32, .55, .26], big: [1.3, .6, .2], menu: [1.3, .6, .2], comanda: [.52, .6, .26], cierre: [.6, .62, .3], propuestas: [1.3, .6, .2] };
  const [x, y, w] = POS[n] || (n.startsWith('r') ? [.5, .62, .26] : [.58, .6, .28]);
  const ancho = (movil ? Math.min(.8, w * 2.2) : w) * innerWidth;
  caja.style.width = `${ancho}px`;
  caja.style.transform = `translate(${(movil ? .5 : x) * innerWidth - ancho / 2}px, ${(movil ? .3 : y) * innerHeight - ancho * .3}px)`;
  caja.style.opacity = x > 1 ? 0 : 1;
}

/* ——— por cuadro ——— */
let escena = null, lenis = null, listo = false;
let capituloPintado = null, islaPintada = '';
function actualizarIsla(u) {
  const n = NOMBRES[cercana(u)];
  const k = CAPITULO_DE[n] ?? 0;
  if (k !== capituloPintado) {
    capituloPintado = k;
    const c = CAPITULOS[k];
    if (listo) {
      const hash = c.id === 'inicio' ? '' : `#${c.id}`;
      if (hash !== location.hash) history.replaceState(null, '', hash || location.pathname + location.search);
    }
    $('.isla__capitulo').textContent = c.nombre;
    $$('.indice a').forEach((a, j) => a.classList.toggle('is-actual', j === k));
  }
  // la pila: llena; en la receta, el avance del juego; en la comanda, más el ticket
  const ri = P_RECETA.indexOf(n);
  const pone = ri >= 0 ? ISLA_RECETA.slice(0, ri + 1).concat(ri >= 4 ? ['lechuga'] : []) : PILA_ISLA.concat(k === 8 ? ['ticket'] : []);
  const nuevo = ri >= 0 ? ISLA_RECETA[ri] : k === 8 ? 'ticket' : null;
  const clave = pone.join() + '|' + nuevo;
  if (clave === islaPintada) return;
  islaPintada = clave;
  for (const [ing, nodo] of Object.entries(DOM.pila)) {
    nodo.classList.toggle('is-puesta', pone.includes(ing));
    nodo.classList.toggle('is-actual', nuevo === ing);
  }
}
function actualizarListas(u) {
  const n = NOMBRES[cercana(u)];
  const ri = P_RECETA.indexOf(n);
  if (ri >= 0 && DOM.recetaPaso !== ri) {
    DOM.recetaPaso = ri;
    DOM.pasos.forEach((b, j) => {
      b.classList.toggle('is-activo', j === ri);
      b.classList.toggle('is-hecho', j < ri);
      b.classList.toggle('is-futuro', j > ri);
      b.setAttribute('aria-current', String(j === ri));
    });
    // en el teléfono la lista es una fila de íconos y el activo se lee arriba de ella
    const p = PASOS[ri];
    $('.receta__activo').innerHTML = `<span class="paso__ing">${p.ing}</span><span class="paso__etapa">${p.t}</span><span class="paso__linea">${p.d}</span>`;
  }
  const ci = P_CAMPANA.indexOf(n);
  if (ci >= 0) pintarCampanaActiva(ci);
}

let llegada = 0, paradaVista = -1;
const CARTELES = {
  inicio: 'Deslizá', aire: 'Deslizá y se arma', portada: 'Seguí bajando',
  ...Object.fromEntries(P_CAMPANA.slice(0, -1).map(n => [n, 'Girá a la siguiente'])),
};
function alLlegar(nombre) {
  // el arranque: la comanda que está pedida (si todavía no pasó por la comanda, la sugerida), ya impresa y cortada
  if (nombre === 'inicio' && escena && !ticketVisto) escena.ticket.imprimirYa(lineasTicket());
  if (nombre === 'marca') contar($('.marca__cifra'), 1);
  if (nombre === 'big') contar($('.big__cifras'), 1.3);
  if (nombre === 'menu') medirMenu();
  if (nombre === 'comanda') {
    if (escena && !ticketVisto) { ticketVisto = true; escena.ticket.imprimir([]); escena.ticket.imprimir(lineasTicket()); }
    ticketVisto = true;
  }
  if (nombre === 'cierre') { S.sonar('corte'); setTimeout(() => S.sonar('campanita', 2), 380); }
  $('.capa.big').classList.toggle('is-viva', nombre === 'big');
}
let paradaAnterior = 'inicio', cajaAntes = null;
function actualizarSiguiente(u, ahora) {
  const quieto = reloj() > viajeHasta && Math.abs(u - paradaActual) < .015;
  const i = PARADAS.findIndex(p => Math.abs(p - u) < .015);
  if (i !== paradaVista) {
    paradaVista = i;
    llegada = ahora;
    if (i >= 0 && listo) { alLlegar(NOMBRES[i], paradaAnterior); paradaAnterior = NOMBRES[i]; }
  }
  // la píldora no va en la receta: los ingredientes de la derecha ya guían
  const libre = i >= 0 && !['menu', 'comanda', 'cierre'].includes(NOMBRES[i]) && !P_RECETA.includes(NOMBRES[i]);
  const mostrar = listo && quieto && libre && i < PARADAS.length - 1 && ahora - llegada > (i <= 1 ? 1.6 : 2.8) && !indiceAbierto() && !ficha.open && (!esMovil() || NOMBRES[i] === 'aire' || NOMBRES[i] === 'inicio');
  if (mostrar) {
    const texto = CARTELES[NOMBRES[i]] || 'Seguí bajando';
    if (DOM.siguienteTexto !== texto) { DOM.siguienteTexto = texto; $('.siguiente__texto').textContent = texto; }
  }
  DOM.siguiente.classList.toggle('is-visible', mostrar);
}

let tAnterior = null;
function cuadro(time) {
  const dt = tAnterior === null ? 1 / 60 : clamp(time - tAnterior, 0, .1);
  tAnterior = time;
  if (lenis) lenis.raf(time * 1000);
  const u = (lenis ? lenis.scroll : scrollY) / unidad;
  const conBarra = listo && u > P.aire + (P.portada - P.aire) * .55;
  if (conBarra !== DOM.conBarra) { DOM.conBarra = conBarra; document.body.classList.toggle('sin-barra', !conBarra); }
  if (retenPortada && (!escena || REDUCIDO || escena.burger.completa || destinoViaje !== 'portada')) { retenPortada = false; soltadoEn = reloj(); }
  const objetivo = retenPortada ? Math.min(u, P.portada - .3) : u;
  uGuion = reloj() - soltadoEn < 1.6 ? uGuion + (objetivo - uGuion) * (1 - Math.exp(-dt * 4.5)) : objetivo;
  GUION?.time(clamp(uGuion, 0, GUION.duration()));
  actualizarIsla(u);
  actualizarListas(u);
  if (escena) {
    aplicar3D(u, dt, time);
    escena.render(time);
    // sonido de la caja al abrir o cerrar
    const ab = escena.caja.abre;
    if (cajaAntes !== null && listo) {
      if (cajaAntes < .5 && ab >= .5) S.sonar('caja', 1);
      if (cajaAntes > .5 && ab <= .5) S.sonar('caja', 0);
    }
    cajaAntes = ab;
    const n = NOMBRES[cercana(u)];
    pintarOrbita(u, dt, P_CAMPANA.includes(n) && Math.abs(u - P[n]) < .6);
  } else {
    aplicarPlano(u);
    const n = NOMBRES[cercana(u)];
    pintarOrbita(u, dt, P_CAMPANA.includes(n) && Math.abs(u - P[n]) < .6);
  }
  actualizarSiguiente(u, time);
}

/* ——— navegación: un gesto, un paso ——— */
const curvaPaso = t => { const r = .12, v = 1 / (r / 2 + (1 - r) / 3); return t < r ? v * t * t / (2 * r) : v * r / 2 + v * (1 - r) / 3 * (1 - ((1 - t) / (1 - r)) ** 3); };
let paradaActual = 0, viajeHasta = 0, viajeDir = 0, destinoViaje = null, origenViaje = null;
let retenPortada = false, soltadoEn = -10, uGuion = 0;
const uActual = () => (lenis ? lenis.animatedScroll : scrollY) / unidad;
function duracion(desde, hasta) {
  const d = Math.abs(hasta - desde);
  return clamp((1 + d * .45) * (hasta < desde ? .72 : 1), .8, 2.4);
}
function ir(u, rapido = false) {
  const desde = uActual();
  paradaActual = u;
  const destino = NOMBRES[PARADAS.indexOf(u)];
  const origen = NOMBRES[cercana(desde)];
  if (origen === 'inicio' && destino !== 'inicio') S.sonar('papel', 1);
  destinoViaje = destino; origenViaje = origen;
  retenPortada = destino === 'portada' && origen === 'aire' && !REDUCIDO && !!escena;
  if (!lenis) { scrollTo(0, u * unidad); return; }
  if (REDUCIDO) { viajeHasta = 0; lenis.scrollTo(u * unidad, { immediate: true, force: true }); return; }
  viajeDir = Math.sign(u - desde);
  // dentro de la receta y de la 360 los pasos son cortos (es la misma pantalla)
  const misma = (P_RECETA.includes(destino) && P_RECETA.includes(origen)) || (P_CAMPANA.includes(destino) && P_CAMPANA.includes(origen));
  let dur = rapido ? clamp(.6 + Math.abs(u - desde) * .12, .8, 2.2) : misma ? .9 : duracion(desde, u);
  if (destino === 'portada' && origen === 'aire') dur = 2.5;
  // el arranque: se ve al ticket despegarse e irse, después la caja que se abre (arranca suave, no de golpe)
  const arranca = destino === 'aire' && origen === 'inicio';
  if (arranca) dur = 2.3;
  viajeHasta = reloj() + dur;
  const curva = destino === 'portada' && origen === 'aire' ? (t => 1 - (1 - t) ** 3) : arranca ? (t => (t < .5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2)) : curvaPaso;
  lenis.scrollTo(u * unidad, { duration: dur, easing: curva, force: true, lock: false });
}
function paso(dir, teclado = false) {
  if (!listo) { saltarIntro(); return; }
  if (ficha.open) return;
  const u = uActual();
  const viajando = lenis && reloj() < viajeHasta;
  if (viajando && dir === viajeDir && !teclado && viajeHasta - reloj() > .35) return;
  const desde = viajando && dir === viajeDir ? paradaActual : u;
  const sig = dir > 0 ? PARADAS.find(p => p > desde + .02) : [...PARADAS].reverse().find(p => p < desde - .02);
  if (sig === undefined) return;
  S.sonar('paso', dir);
  ir(sig);
}
function saltar(u) { S.sonar('paso', 1); ir(u, true); }
function irA(id) { const n = DESTINOS[id]; if (n !== undefined && Math.abs(P[n] - paradaActual) > .01) saltar(P[n]); }
function irParadaNombre(n) { if (P[n] !== undefined && Math.abs(P[n] - paradaActual) > .01) ir(P[n]); }

const nuevoGesto = (t, dir) => ({ t, dir, acum: 0, armado: true, hist: [], pico: 0, decayo: false, disparo: -1e9 });
const prom = (h, n) => { const v = h.slice(-n); return v.reduce((a, b) => a + b, 0) / v.length; };
let gesto = nuevoGesto(-1e9, 0);
function virtualScroll({ deltaX, deltaY, event: ev }) {
  if (ev.cancelable && (ev.type === 'wheel' || ev.type === 'touchmove')) ev.preventDefault();
  if (document.body.classList.contains('is-pdf')) return false;
  if (indiceAbierto() || ficha.open || document.body.classList.contains('is-cargando')) return false;
  if (Math.abs(deltaX) > Math.abs(deltaY)) return false;
  const ahora = performance.now(), dir = Math.sign(deltaY), dedo = ev.type.startsWith('touch'), m = Math.abs(deltaY);
  if (ev.type === 'touchstart') { gesto = nuevoGesto(ahora, 0); return false; }
  if (!dir || ev.type === 'touchend') return false;
  if (arrastrando) return false;
  if (dir !== gesto.dir || (!dedo && ahora - gesto.t > 220)) gesto = nuevoGesto(ahora, dir);
  gesto.t = ahora;
  if (!dedo) {
    const h = gesto.hist;
    h.push(m);
    if (h.length > 50) h.shift();
    const ya = prom(h, 5);
    gesto.pico = Math.max(gesto.pico, ya);
    if (ya < gesto.pico * .55) gesto.decayo = true;
    if (!gesto.armado && gesto.decayo && h.length > 10 && ya > prom(h, 40) * 1.2 + .4 && ahora - gesto.disparo > 350) { gesto.armado = true; gesto.acum = 0; }
  }
  if (!gesto.armado) return false;
  gesto.acum += m;
  if (gesto.acum > (dedo ? 36 : 12)) {
    Object.assign(gesto, { armado: false, decayo: false, pico: gesto.hist.length ? prom(gesto.hist, 5) : 0, disparo: ahora });
    paso(dir);
  }
  return false;
}
let quietoT = null;
function asentar() {
  if (!lenis || reloj() < viajeHasta || indiceAbierto()) return;
  const u = lenis.animatedScroll / unidad;
  const cerca = PARADAS[cercana(u)];
  if (Math.abs(cerca - u) > .01) ir(cerca, true);
}

const islaCaja = $('.isla-caja'), islaBoton = $('.isla'), indice = $('.indice'), indiceFondo = $('.indice-fondo');
const indiceAbierto = () => islaCaja.classList.contains('is-abierta');
function abrirIndice(abrir, devolver = true) {
  islaCaja.classList.toggle('is-abierta', abrir);
  islaBoton.setAttribute('aria-expanded', String(abrir));
  indice.inert = !abrir;
  indice.setAttribute('aria-hidden', String(!abrir));
  indiceFondo.hidden = !abrir;
  if (abrir) { lenis?.stop(); indice.querySelector('a')?.focus({ preventScroll: true }); }
  else { lenis?.start(); if (devolver) islaBoton.focus({ preventScroll: true }); }
  S.sonar(abrir ? 'abrir' : 'cerrar');
}
islaBoton.addEventListener('click', () => abrirIndice(!indiceAbierto()));
indiceFondo.addEventListener('click', () => abrirIndice(false));
indice.addEventListener('click', e => {
  const a = e.target.closest('a');
  if (!a) return;
  e.preventDefault();
  abrirIndice(false, false);
  const id = a.dataset.ir;
  history.pushState(null, '', id === 'inicio' ? location.pathname + location.search : `#${id}`);
  irA(id);
});
$('.lockup').addEventListener('click', e => { e.preventDefault(); history.pushState(null, '', location.pathname + location.search); irA('inicio'); });

addEventListener('keydown', e => {
  if (e.target.closest('input, textarea')) return;
  if (document.body.classList.contains('is-pdf')) return;
  if (ficha.open) return;
  if (indiceAbierto()) {
    if (e.key === 'Escape') { e.preventDefault(); abrirIndice(false); }
    if (e.key === 'Tab') {
      const items = [...indice.querySelectorAll('a')];
      if (e.shiftKey && document.activeElement === items[0]) { e.preventDefault(); items.at(-1).focus(); }
      else if (!e.shiftKey && document.activeElement === items.at(-1)) { e.preventDefault(); items[0].focus(); }
    }
    return;
  }
  if (['ArrowDown', 'PageDown', 'ArrowRight'].includes(e.key) || (e.key === ' ' && !e.shiftKey)) { e.preventDefault(); paso(1, true); }
  else if (['ArrowUp', 'PageUp', 'ArrowLeft'].includes(e.key) || (e.key === ' ' && e.shiftKey)) { e.preventDefault(); paso(-1, true); }
  else if (e.key === 'Home') { e.preventDefault(); if (listo) saltar(0); else saltarIntro(); }
  else if (e.key === 'End') { e.preventDefault(); if (listo) saltar(PARADAS.at(-1)); else saltarIntro(); }
});

/* ——— tocar la hamburguesa: se aplasta; arrastrarla la gira ——— */
let arrastrando = false;
function sobreBurger(x, y) {
  if (!escena) return false;
  const r = escena.rectBurger();
  return x > r.x && x < r.x + r.w && y > r.y && y < r.y + r.h;
}
let toque = null;
addEventListener('pointerdown', e => {
  if (!listo || e.button > 0) return;
  if (e.target.closest('a, button, .tablero, .estampilla, .orbita__pieza, dialog, .barra, .indice')) return;
  if (!sobreBurger(e.clientX, e.clientY)) return;
  toque = { x: e.clientX, y: e.clientY, ultX: e.clientX, mov: 0 };
}, { passive: true });
addEventListener('pointermove', e => {
  if (!toque) return;
  const dx = e.clientX - toque.ultX;
  toque.ultX = e.clientX;
  toque.mov += Math.abs(dx);
  if (toque.mov > 8) { arrastrando = true; puntero.giro = clamp(puntero.giro + dx * .008, -1.2, 1.2); puntero.vgiro = dx * .3; }
}, { passive: true });
addEventListener('pointerup', () => {
  if (!toque) return;
  const fue = toque;
  toque = null;
  if (arrastrando) { arrastrando = false; return; }
  if (fue.mov < 8 && !['aire', 'inicio'].includes(NOMBRES[cercana(uActual())])) { escena?.aplastar(1); S.sonar('smash', .8); }
}, { passive: true });

/* ——— sonido ——— */
function pintarSonido() {
  const on = S.sonidoPrendido(), suena = S.puedeSonar();
  $('.sonido').setAttribute('aria-pressed', String(on));
  document.body.classList.toggle('sin-sonido', !on);
  document.body.classList.toggle('sonido-bloqueado', S.sonidoBloqueado());
  const reel = $('.ficha__reel');
  if (reel) reel.muted = !suena;
  for (const b of $$('[data-activar-sonido]')) {
    b.classList.toggle('is-listo', suena);
    b.querySelector('.activar__texto').textContent = suena ? 'Sonido activado' : 'Activar sonido';
  }
}
$('.sonido').addEventListener('click', () => {
  if (S.sonidoBloqueado()) setTimeout(() => { S.sonar('prendido'); pintarSonido(); }, 80);
  else S.alternarSonido();
  pintarSonido();
});
for (const b of $$('[data-activar-sonido]')) {
  b.addEventListener('click', () => {
    if (!S.sonidoPrendido()) S.alternarSonido();
    setTimeout(() => { if (document.body.classList.contains('is-cargando')) S.plancha(true); S.sonar('carga', 3); pintarSonido(); }, 80);
    setTimeout(pintarSonido, 500);
  });
}
import('./pdf.js?v=1').then(m => m.botonPDF($('.pdf'), { alEmpezar: () => S.sonar('toque') }));
$('.aire__tocar').addEventListener('click', () => paso(1, true));
$('.inicio__tocar').addEventListener('click', () => paso(1, true));
for (const ev of ['pointerdown', 'keydown']) addEventListener(ev, () => setTimeout(pintarSonido, 120), { passive: true });

/* ——— la plancha del cargador ——— */
function carneCarga(p) {
  const cx = 120, cy = 84, r0 = 20 + p * 34, N = 84;
  let d = '';
  for (let i = 0; i <= N; i++) {
    const a = i / N * Math.PI * 2;
    const encaje = (Math.sin(a * 9 + 1.3) * .035 + Math.sin(a * 17 + .7) * .03 + Math.sin(a * 29 + 2.1) * .025) * (.2 + p * 1.6);
    const r = r0 * (1 + encaje);
    d += `${i ? 'L' : 'M'}${(cx + Math.cos(a) * r * (1 + p * .18)).toFixed(1)} ${(cy + Math.sin(a) * r * (.95 - p * .12)).toFixed(1)}`;
  }
  return d + 'Z';
}
const GRASA = Array.from({ length: 14 }, (_, i) => ({ a: i * 2.39, r: 1.05 + (i % 4) * .12, t: -1 }));
function grasaCarga(p, ahora) {
  const g = $('.cargador__grasa');
  if (!g.childElementCount) g.innerHTML = GRASA.map(() => '<circle r="0"/>').join('');
  const r0 = 20 + p * 34;
  [...g.children].forEach((c, i) => {
    const q = GRASA[i];
    if (ahora - q.t > .5 + (i % 3) * .2) { q.t = ahora - Math.random() * .2; q.a = Math.random() * Math.PI * 2; }
    const f = clamp((ahora - q.t) / .5);
    c.setAttribute('cx', (120 + Math.cos(q.a) * r0 * q.r * (1.2 + f * .25)).toFixed(1));
    c.setAttribute('cy', (84 + Math.sin(q.a) * r0 * q.r * .9).toFixed(1));
    c.setAttribute('r', (p > .05 ? (1 - f) * (1.2 + (i % 3) * .6) : 0).toFixed(2));
  });
}

/* ——— arranque ——— */
let avance = 0;
function tarea(promesa, peso) { return Promise.resolve(promesa).catch(e => console.warn('carga', e)).finally(() => { avance += peso; }); }
function imagenes(urls) {
  return Promise.all(urls.map(u => new Promise(ok => { const i = new Image(); i.onload = i.onerror = () => (i.decode ? i.decode().catch(() => {}).finally(ok) : ok()); i.src = u; })));
}
let introTL = null;
function saltarIntro() { introTL?.progress(1); }
// v5: el cargador se va y queda el arranque (el plano del cierre), quieto y entero desde el primer cuadro: el ticket ya
// impreso, las sombras y los materiales listos (se dibujó detrás del cargador)
function presentar() {
  return new Promise(ok => {
    const d = REDUCIDO ? 0 : 1;
    const tl = introTL = gsap.timeline({ onComplete: ok });
    tl.to('.cargador .activar, .cargador__texto, .cargador__n', { autoAlpha: 0, y: 8 * M, duration: .35 * d, stagger: .04 }, .25 * d);
    tl.to('.cargador__plancha', { autoAlpha: 0, scale: 1.04, duration: .5 * d, ease: 'power2.in' }, .4 * d);
    tl.call(() => { document.body.classList.remove('is-cargando'); S.plancha(false); }, [], .8 * d);
    tl.to('.cargador', { autoAlpha: 0, duration: .6 * d }, .8 * d);
  });
}
function rearmar() {
  const u = uActual();
  const destino = reloj() < viajeHasta ? paradaActual : u;
  const nombre = NOMBRES[cercana(destino)];
  medirTramos(); armarParadas(); armarGuion(); armarClaves();
  escena?.medir(); medirMenu(); ubicarEstampas();
  paradaActual = P[nombre];
  if (lenis) { lenis.resize(); lenis.scrollTo(paradaActual * unidad, { immediate: true, force: true }); } else scrollTo(0, paradaActual * unidad);
}

async function arrancar() {
  armarIsla(); armarTextos(); armarMenu(); armarReceta(); armarCampana(); armarTrabajos(); armarComanda();
  DOM.pasos = $$('.paso');
  S.avisarCambios(pintarSonido);
  pintarSonido();
  DOM.siguiente = $('.siguiente');
  const numero = $('.cargador__n'), cargador = $('.cargador'), carne = $('.cargador__carne');
  const tareas = [
    tarea(Promise.all([
      document.fonts.load('800 40px "Archivo"'), document.fonts.load('500 16px "Inter"'), document.fonts.load('600 16px "Inter"'),
      document.fonts.load('40px "Mr Dafoe"'), document.fonts.load('400 30px "DM Mono"'), document.fonts.load('500 30px "DM Mono"'),
    ]), .08),
    tarea(imagenes(['assets/img/dd-blanco.webp', ...ROSTER.slice(0, 18).map(t => `assets/fotos/${t.f}`)]), .1),
    tarea(Promise.all([document.fonts.ready]).then(() => (Q.has('sin3d') ? Promise.reject(new Error('sin3d')) : import('./escena.js?v=4')).then(async m => {
      escena = await m.crearEscena($('.tres'), {
        movil: esMovil(), reducido: REDUCIDO, paleta: PALETA, captura: MODO_PDF,
        alAterrizar: (id, f) => {
          S.sonar('golpe', id, f);
          if (id === 'carne2' || id === 'carne1') S.sonar('smash', .6 + f * .4);
          if (id === 'cebolla') S.sonar('crujir');
        },
        alLinea: () => { if (escena?.estado.ticket.v > .5) S.sonar('impresora'); },
      });
      if (!escena) throw new Error('sin WebGL');
      // el arranque, listo detrás del cargador: la comanda ya impresa (con las fuentes cargadas), las tomas y los
      // materiales compilados
      medirTramos(); armarParadas(); armarClaves();
      escena.ticket.imprimirYa(lineasTicket());
      escena.precompilar();
    })).catch(e => {
      if (!Q.has('sin3d')) console.warn('escena', e);
      escena = null;
      document.body.classList.add('sin-webgl');
    }), .82),
  ];
  const t0 = performance.now();
  let visto = 0, ultimoPaso = 0;
  await new Promise(ok => {
    Promise.all(tareas).then(() => { avance = 1; });
    (function dibujar() {
      const minimo = REDUCIDO ? 1 : Math.min(1, (performance.now() - t0) / 2400);
      const meta = Math.min(avance, minimo);
      visto += (meta - visto) * (REDUCIDO ? 1 : .08);
      if (meta >= 1 && visto > .995) visto = 1;
      numero.textContent = Math.round(visto * 100);
      carne.setAttribute('d', carneCarga(visto));
      grasaCarga(visto, performance.now() / 1000);
      // detrás del cargador se va dibujando el arranque (sombras, texturas y el ticket ya subidos a la placa)
      if (escena && CLAVES.length) { aplicar3D(0, 1 / 60, performance.now() / 1000); escena.render(performance.now() / 1000); }
      const pasoCarga = Math.floor(visto * 8);
      if (pasoCarga > ultimoPaso) { ultimoPaso = pasoCarga; S.sonar('carga', Math.min(4, pasoCarga >> 1)); }
      if (visto >= 1) { cargador.classList.add('is-lleno'); S.sonar('lista'); return ok(); }
      requestAnimationFrame(dibujar);
    })();
  });

  medirTramos(); armarParadas(); armarGuion(); armarClaves();
  medirMenu(); pintarMenu(0); ubicarEstampas(); pintarComanda();
  if (escena) { aplicar3D(0, 1 / 60, 0); escena.render(0); }
  if (window.Lenis) {
    history.scrollRestoration = 'manual';
    lenis = new window.Lenis({ lerp: .13, smoothWheel: true, autoRaf: false, virtualScroll });
    lenis.on('scroll', () => { clearTimeout(quietoT); quietoT = setTimeout(asentar, 240); });
    lenis.stop();
  }
  gsap.ticker.add(cuadro);
  gsap.ticker.lagSmoothing(0);
  let tTam = 0;
  addEventListener('resize', () => { clearTimeout(tTam); tTam = setTimeout(rearmar, 160); });
  const hash = location.hash.slice(1);
  const presentada = presentar();
  if (hash && hash !== 'inicio' && DESTINOS[hash]) saltarIntro();
  await presentada;
  listo = true;
  window.__listo = true;
  lenis?.start();
  if (hash && DESTINOS[hash]) {
    paradaActual = P[DESTINOS[hash]];
    paradaAnterior = DESTINOS[hash];
    lenis ? lenis.scrollTo(paradaActual * unidad, { immediate: true, force: true }) : scrollTo(0, paradaActual * unidad);
  }
  addEventListener('hashchange', () => irA(location.hash.slice(1)));
  if (MODO_PDF) import('./pdf.js?v=1').then(m => m.recorrer(window.__deck));
  addEventListener('popstate', () => irA(location.hash.slice(1)));
}

window.__deck = {
  get u() { return uActual(); }, get P() { return P; }, get PARADAS() { return PARADAS; }, get NOMBRES() { return NOMBRES; },
  get escena() { return escena; }, get lenis() { return lenis; }, get sonidos() { return S.registro; },
  get comanda() { return { serv: [...comanda.serv], gente: [...comanda.gente], combo: comboActual()?.t || null }; },
  get menu() { return { ...MENU, total: filtrados().length, paginas: paginas() }; },
  ticketYa() { ticketVisto = true; escena?.ticket.imprimirYa(lineasTicket()); },
  ir, paso, irA, saltar, saltarIntro, INTRO, persona, abrirFicha, paginar, PALETA,
  irParada(n, inmediato = true) {
    const u = P[n];
    paradaActual = u;
    destinoViaje = n;
    if (inmediato && lenis) lenis.scrollTo(u * unidad, { immediate: true, force: true });
    else ir(u);
  },
};

arrancar();
