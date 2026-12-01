// pdf.js — «Descargar en PDF». El PDF se arma en el momento, desde el propio deck: así sale siempre al día con lo
// publicado. La página abre una copia del deck en un marco escondido de 1600 × 900 (?pdf=1, siempre el armado de
// escritorio, sin tocar la navegación de quien mira), que recorre las paradas y, en cada una, junta la foto del 3D
// (el canvas con preserveDrawingBuffer) con la de las capas de HTML encima (modern-screenshot), más una capa de texto
// invisible para que se pueda seleccionar y buscar. Las librerías son locales (assets/vendor, MIT).

const ANCHO = 1600, ALTO = 900, ESCALA = 1.5, CALIDAD = .84;
const ARCHIVO = 'Dean & Dennys × BIG — Propuesta.pdf';
// la portada interactiva (la caja cerrada y los ingredientes en el aire) no va: el PDF abre con la portada limpia
const FUERA = ['inicio', 'aire'];

/* ——— en la página: el botón ——— */
export function botonPDF(boton, { alEmpezar = () => {}, alTerminar = () => {} } = {}) {
  let marco = null, capa = null, oyente = null;
  const cerrar = () => {
    if (oyente) removeEventListener('message', oyente);
    marco?.remove(); capa?.remove();
    marco = capa = oyente = null;
    document.body.classList.remove('is-pdf');
    boton.removeAttribute('aria-busy');
    alTerminar();
  };
  boton.addEventListener('click', () => {
    if (marco) return;
    alEmpezar();
    document.body.classList.add('is-pdf');
    boton.setAttribute('aria-busy', 'true');
    capa = document.createElement('div');
    capa.className = 'pdf-capa';
    capa.setAttribute('role', 'status');
    capa.innerHTML = `<div class="pdf-capa__caja"><p class="pdf-capa__texto">Armando el PDF</p><p class="pdf-capa__n">Preparando</p>
      <div class="pdf-capa__barra" aria-hidden="true"><i></i></div><button class="pdf-capa__cancelar" type="button">Cancelar</button></div>`;
    capa.querySelector('.pdf-capa__cancelar').addEventListener('click', cerrar);
    const texto = capa.querySelector('.pdf-capa__n'), barra = capa.querySelector('.pdf-capa__barra i');
    marco = document.createElement('iframe');
    marco.className = 'pdf-marco';
    marco.setAttribute('aria-hidden', 'true');
    marco.tabIndex = -1;
    marco.width = ANCHO; marco.height = ALTO;
    const q = new URLSearchParams(location.search);
    q.set('pdf', '1');
    marco.src = `${location.pathname}?${q}`;
    oyente = e => {
      if (e.origin !== location.origin || e.source !== marco?.contentWindow) return;
      const d = e.data || {};
      if (d.tipo === 'pdf-avance') {
        texto.textContent = `Página ${d.i} de ${d.n}`;
        barra.style.transform = `scaleX(${d.i / d.n})`;
      } else if (d.tipo === 'pdf-listo') {
        texto.textContent = 'Listo';
        barra.style.transform = 'scaleX(1)';
        const url = URL.createObjectURL(d.blob);
        const a = Object.assign(document.createElement('a'), { href: url, download: ARCHIVO });
        document.body.append(a); a.click(); a.remove();
        setTimeout(() => URL.revokeObjectURL(url), 60000);
        setTimeout(cerrar, 500);
      } else if (d.tipo === 'pdf-error') {
        console.warn('pdf', d.mensaje);
        texto.textContent = 'No se pudo armar el PDF';
        setTimeout(cerrar, 2400);
      }
    };
    addEventListener('message', oyente);
    document.body.append(marco, capa);
  });
}

/* ——— en el marco: el recorrido ——— */
const cuadros = (n = 1) => new Promise(ok => { const f = () => (--n <= 0 ? ok() : requestAnimationFrame(f)); requestAnimationFrame(f); });
const esperar = ms => new Promise(ok => setTimeout(ok, ms));
function script(src) {
  return new Promise((ok, mal) => {
    const s = Object.assign(document.createElement('script'), { src, onload: ok, onerror: () => mal(new Error(src)) });
    document.head.append(s);
  });
}
const avisar = d => parent.postMessage(d, location.origin);

// cuánto dejar que se asiente cada parada (la caja, el ticket y las capas se suavizan; las cifras cuentan)
const ESPERA = n => (['comanda', 'cierre'].includes(n) ? 3200 : /^r\d/.test(n) ? 2000 : /^c\d/.test(n) ? 2800 : 2300);

export async function recorrer(deck) {
  try {
    await script('assets/vendor/jspdf.umd.min.js');
    const { domToCanvas } = await import('./assets/vendor/modern-screenshot.mjs');
    const { jsPDF } = window.jspdf;
    const pdf = new jsPDF({ orientation: 'landscape', unit: 'px', format: [ANCHO, ALTO], hotfixes: ['px_scaling'], compress: true });
    pdf.setProperties({ title: 'Dean & Dennys × BIG — Propuesta', author: 'BIG', subject: 'La propuesta de BIG para Dean & Dennys' });
    pdf.setFont('helvetica', 'normal');

    // el PDF es un resumen: una página por sección. Lo que en la web va en pasos se junta en una (la receta, en su
    // último paso con las seis etapas a la vista; la 360, con las seis piezas; el menú, con todos los talentos;
    // la cocina, con los seis trabajos). Ver .modo-pdf en styles.css
    const nombres = deck.NOMBRES.filter(n => !FUERA.includes(n));
    const recetas = nombres.filter(n => /^r\d+$/.test(n)), campanas = nombres.filter(n => /^c\d+$/.test(n));
    const paginas = nombres.filter(n => (!recetas.includes(n) || n === recetas.at(-1)) && (!campanas.includes(n) || n === campanas[0])).map(n => ({ n }));
    deck.ticketYa();
    const escenario = document.querySelector('.escenario');
    const sprite = document.querySelector('svg.sprite');
    const fondo = getComputedStyle(document.documentElement).backgroundColor;

    for (let i = 0; i < paginas.length; i++) {
      const { n } = paginas[i];
      avisar({ tipo: 'pdf-avance', i: i + 1, n: paginas.length });
      deck.irParada(n); await esperar(ESPERA(n));
      await cuadros(2);

      const lienzo = document.createElement('canvas');
      lienzo.width = ANCHO * ESCALA; lienzo.height = ALTO * ESCALA;
      const ctx = lienzo.getContext('2d');
      ctx.fillStyle = fondo; ctx.fillRect(0, 0, lienzo.width, lienzo.height);
      const tres = document.querySelector('canvas.tres');
      if (deck.escena) ctx.drawImage(tres, 0, 0, lienzo.width, lienzo.height);
      else {
        const plano = await domToCanvas(document.querySelector('.plano'), { scale: ESCALA, width: ANCHO, height: ALTO });
        ctx.drawImage(plano, 0, 0, lienzo.width, lienzo.height);
      }
      // las capas de HTML: solo la que se ve (los íconos del sprite viajan con ella)
      const visible = nodo => !(nodo.classList?.contains('capa') && getComputedStyle(nodo).visibility === 'hidden') && !nodo.matches?.('.inicio__tocar, .aire__tocar');
      const copia = sprite.cloneNode(true);
      escenario.prepend(copia);
      try {
        const capas = await domToCanvas(escenario, { scale: ESCALA, width: ANCHO, height: ALTO, backgroundColor: null, filter: visible });
        ctx.drawImage(capas, 0, 0, lienzo.width, lienzo.height);
      } finally { copia.remove(); }

      if (i > 0) pdf.addPage([ANCHO, ALTO], 'landscape');
      pdf.addImage(lienzo.toDataURL('image/jpeg', CALIDAD), 'JPEG', 0, 0, ANCHO, ALTO, undefined, 'NONE');
      textoInvisible(pdf, escenario);
      enlaces(pdf, escenario);
    }
    avisar({ tipo: 'pdf-listo', blob: pdf.output('blob') });
  } catch (e) {
    avisar({ tipo: 'pdf-error', mensaje: String(e?.message || e) });
  }
}

/* ——— el texto, invisible y en su lugar: se puede seleccionar, copiar y buscar ——— */
const LATINO = /[^ -ɏ–-„•…€]/g;
function opacidad(nodo, tope) {
  let o = 1;
  for (let e = nodo; e && e !== tope.parentElement; e = e.parentElement) {
    const s = getComputedStyle(e);
    if (s.visibility === 'hidden' || s.display === 'none') return 0;
    o *= parseFloat(s.opacity);
  }
  return o;
}
function lineasDe(textoNodo) {
  const r = document.createRange(), palabras = [];
  const t = textoNodo.data;
  const re = /\S+/g;
  let m;
  while ((m = re.exec(t))) {
    r.setStart(textoNodo, m.index); r.setEnd(textoNodo, m.index + m[0].length);
    const c = r.getBoundingClientRect();
    if (c.width > 0 && c.height > 0) palabras.push({ t: m[0], x: c.left, y: c.top, d: c.right, b: c.bottom });
  }
  const lineas = [];
  for (const p of palabras) {
    const l = lineas.at(-1);
    if (l && Math.abs(p.y - l.y) < (l.b - l.y) * .5 && p.x >= l.d - 2) { l.t += ' ' + p.t; l.d = p.d; l.b = Math.max(l.b, p.b); }
    else lineas.push({ ...p });
  }
  return lineas;
}
function textoInvisible(pdf, raiz) {
  const recorrido = document.createTreeWalker(raiz, NodeFilter.SHOW_TEXT);
  const vistos = new Map();
  for (let nodo; (nodo = recorrido.nextNode());) {
    if (!nodo.data.trim()) continue;
    const padre = nodo.parentElement;
    if (!padre || padre.closest('svg, .sr-only, script, style')) continue;
    if (!vistos.has(padre)) vistos.set(padre, opacidad(padre, raiz));
    if (vistos.get(padre) < .5) continue;
    for (const l of lineasDe(nodo)) {
      if (l.d < 0 || l.x > ANCHO || l.b < 0 || l.y > ALTO) continue;
      const texto = l.t.replace(LATINO, '');
      if (!texto) continue;
      const alto = l.b - l.y, cuerpo = alto * .8;
      pdf.setFontSize(cuerpo * .75);
      const ancho = pdf.getTextWidth(texto);
      if (!ancho) continue;
      pdf.text(texto, l.x, l.b - alto * .22, { renderingMode: 'invisible', horizontalScale: (l.d - l.x) / ancho, baseline: 'alphabetic' });
    }
  }
}
function enlaces(pdf, raiz) {
  for (const a of raiz.querySelectorAll('a[href^="http"], a[href^="mailto:"]')) {
    const c = a.getBoundingClientRect();
    if (!c.width || !c.height || c.right < 0 || c.left > ANCHO || c.bottom < 0 || c.top > ALTO) continue;
    if (opacidad(a, raiz) < .5) continue;
    pdf.link(c.left, c.top, c.width, c.height, { url: a.href });
  }
}
