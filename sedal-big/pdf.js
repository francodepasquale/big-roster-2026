// «Descargar en PDF»: el PDF se arma en el momento, desde el mismo deck publicado. No hay un PDF fijo que
// rehacer cada vez que el deck cambia: al republicar, el PDF ya sale con la versión nueva.
//
// Cómo funciona:
//  1. El botón abre el deck en un marco oculto de 1440×900 con «?pdf» (siempre en formato escritorio, aunque se
//     descargue desde un teléfono).
//  2. Adentro, el deck saltea la portada y la carga, esconde la barra, el mando y los tooltips, y recorre las paradas
//     sin animación. En cada una saca una foto del DOM y del objeto 3D (html-to-image, en assets/vendor).
//  3. Junta las fotos en un PDF horizontal, una página por parada en su versión resumida, y se lo pasa al botón,
//     que lo descarga.
//
// El PDF es un RESUMEN de la presentación, no una copia de cada estado: una página por parada, y lo que en el deck
// tiene varios pasos (cada creador, cada topping, cada vista del 360) va junto en esa única página.
//
// El contrato con el deck (app.js): `window.__deck` con `PARADAS`, `nav`, `irA(i, { corte: true })` y, opcionales,
// `resumenPdf` ({ parada: función que la deja en su versión resumida }), `paradasPdf` (las paradas que van) y
// `frentePdf` (el giro del objeto que muestra su frente, en radianes).
const ANCHO = 1440, ALTO = 900, ESCALA = 2, CALIDAD = .9;
export const MODO_PDF = new URLSearchParams(location.search).has('pdf');

const cuadros = (n = 2) => new Promise(r => { const f = () => (--n ? requestAnimationFrame(f) : r()); requestAnimationFrame(f); });
const esperar = ms => new Promise(r => setTimeout(r, ms));

/* ═══ afuera: el botón ═══ */
export function prepararBotonPdf(boton, { archivo = 'Deck' } = {}) {
  let marco = null;
  const terminar = () => {
    removeEventListener('message', oir);
    clearTimeout(terminar.t);
    marco?.remove(); marco = null;
    boton.removeAttribute('aria-busy');
    boton.style.removeProperty('--pdf');
  };
  function oir(e) {
    if (!marco || e.source !== marco.contentWindow) return;
    const d = e.data || {};
    if (d.tipo === 'pdf-avance') boton.style.setProperty('--pdf', d.v.toFixed(3));
    if (d.tipo === 'pdf-listo') { bajar(d.blob, `${archivo}.pdf`); terminar(); }
    if (d.tipo === 'pdf-error') { console.warn('PDF:', d.mensaje); terminar(); }
  }
  boton.addEventListener('click', () => {
    if (marco) return;
    boton.setAttribute('aria-busy', 'true');
    boton.style.setProperty('--pdf', '0');
    const url = new URL(location.href);
    url.searchParams.set('pdf', '1');
    url.hash = '';
    marco = document.createElement('iframe');
    marco.className = 'pdf-marco';
    marco.title = 'Armando el PDF';
    marco.setAttribute('aria-hidden', 'true');
    marco.tabIndex = -1;
    marco.style.cssText = `position:fixed;left:0;top:0;width:${ANCHO}px;height:${ALTO}px;border:0;opacity:0;pointer-events:none;z-index:-1`;
    addEventListener('message', oir);
    marco.src = url.href;
    document.body.append(marco);
    terminar.t = setTimeout(() => { console.warn('PDF: tardó demasiado'); terminar(); }, 120000);
  });
}
function bajar(blob, nombre) {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = nombre;
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 4000);
}

/* ═══ adentro: el deck en modo PDF ═══ */
export async function armarPdf(deck, { titulo = document.title } = {}) {
  const avisar = msg => (parent !== window ? parent : window).postMessage(msg, location.origin);
  try {
    await cargarScript('assets/vendor/html-to-image.js');
    await document.fonts.ready;
    const fuentes = await htmlToImage.getFontEmbedCSS(document.body);
    const fondo = getComputedStyle(document.body).backgroundColor;
    // las páginas: una por parada (menos la portada), cada una en su versión resumida si el deck la tiene.
    // `paradasPdf` (opcional) elige qué paradas van; por defecto, todas
    const pasos = deck.PARADAS.map((nombre, i) => ({ i, nombre })).filter(p => p.i > 0 && (!deck.paradasPdf || deck.paradasPdf.includes(p.nombre)));
    const paginas = [];
    await esperar(1200); // que termine de aparecer el objeto después de la carga
    for (const [k, paso] of pasos.entries()) {
      if (deck.nav.i !== paso.i) {
        deck.irA(paso.i, { corte: true });
        await esperar(900);
      }
      const resumir = deck.resumenPdf?.[paso.nombre];
      if (resumir) { await resumir(); await esperar(250); }
      terminarAnimaciones();
      // el objeto, quieto y de frente (con la etiqueta a la vista)
      const e = deck.objeto?.estado;
      if (e) { e.auto = 0; e.vel = 0; e.giro = Math.round(e.giro / (Math.PI * 2)) * Math.PI * 2 + (deck.frentePdf ?? 0); }
      await cuadros(3);
      const lienzo = await htmlToImage.toCanvas(document.body, {
        width: innerWidth, height: innerHeight, pixelRatio: ESCALA, backgroundColor: fondo, fontEmbedCSS: fuentes,
        style: { width: `${innerWidth}px`, height: `${innerHeight}px` },
        filter: n => !(n.classList && (n.classList.contains('sr-only') || n.classList.contains('carga') || (n.classList.contains('capa') && !n.classList.contains('is-viva')) || (n.classList.contains('fondo') && !n.classList.contains('is-vivo')))), // solo la parada a la vista: con todas, la foto pesa demasiado y no carga
      });
      paginas.push({ bytes: await bytesJpeg(lienzo), ancho: lienzo.width, alto: lienzo.height });
      avisar({ tipo: 'pdf-avance', v: (k + 1) / pasos.length });
    }
    avisar({ tipo: 'pdf-listo', blob: pdfDeJpegs(paginas, { titulo }) });
  } catch (e) {
    console.error(e);
    avisar({ tipo: 'pdf-error', mensaje: e.message });
  }
}
// todo lo que esté animando (entradas de recuadros, cifras que cuentan) termina ya; lo que se repite sigue igual
function terminarAnimaciones() {
  if (!window.gsap) return;
  gsap.globalTimeline.getChildren(true, true, true).forEach(t => { if (t.repeat?.() !== -1 && !t.parent?.repeat?.()) t.progress(1); });
}
function cargarScript(src) {
  if (window.htmlToImage) return Promise.resolve();
  return new Promise((ok, mal) => { const s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = () => mal(new Error(`no cargó ${src}`)); document.head.append(s); });
}
const bytesJpeg = lienzo => new Promise(r => lienzo.toBlob(async b => r(new Uint8Array(await b.arrayBuffer())), 'image/jpeg', CALIDAD));

/* un PDF mínimo: una página por foto JPEG (DCTDecode), en puntos (1 px = .75 pt) */
function pdfDeJpegs(paginas, { titulo = '' } = {}) {
  const enc = new TextEncoder(), partes = [], offsets = [];
  let largo = 0;
  const escribir = p => { const b = typeof p === 'string' ? enc.encode(p) : p; partes.push(b); largo += b.length; };
  const objeto = (n, cuerpo) => { offsets[n] = largo; escribir(`${n} 0 obj\n`); cuerpo(); escribir('\nendobj\n'); };
  // texto con tildes: UTF-16BE en hexadecimal
  const textoPdf = s => '<FEFF' + [...s].map(c => c.charCodeAt(0).toString(16).padStart(4, '0')).join('').toUpperCase() + '>';
  const n = paginas.length, base = 4; // 1 catálogo, 2 páginas, 3 info; después 3 objetos por página
  escribir('%PDF-1.4\n%\xE2\xE3\xCF\xD3\n');
  objeto(1, () => escribir('<< /Type /Catalog /Pages 2 0 R >>'));
  objeto(2, () => escribir(`<< /Type /Pages /Count ${n} /Kids [${paginas.map((_, k) => `${base + k * 3} 0 R`).join(' ')}] >>`));
  objeto(3, () => escribir(`<< /Title ${textoPdf(titulo)} /Producer (BIG) >>`));
  paginas.forEach((p, k) => {
    const pag = base + k * 3, cont = pag + 1, img = pag + 2;
    const w = +(ANCHO * .75).toFixed(2), h = +(ALTO * .75).toFixed(2);
    const dibujo = `q ${w} 0 0 ${h} 0 0 cm /F Do Q`;
    objeto(pag, () => escribir(`<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${w} ${h}] /Resources << /XObject << /F ${img} 0 R >> >> /Contents ${cont} 0 R >>`));
    objeto(cont, () => escribir(`<< /Length ${dibujo.length} >>\nstream\n${dibujo}\nendstream`));
    objeto(img, () => { escribir(`<< /Type /XObject /Subtype /Image /Width ${p.ancho} /Height ${p.alto} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${p.bytes.length} >>\nstream\n`); escribir(p.bytes); escribir('\nendstream'); });
  });
  const total = base + n * 3, xref = largo;
  escribir(`xref\n0 ${total}\n0000000000 65535 f \n`);
  for (let k = 1; k < total; k++) escribir(`${String(offsets[k]).padStart(10, '0')} 00000 n \n`);
  escribir(`trailer\n<< /Size ${total} /Root 1 0 R /Info 3 0 R >>\nstartxref\n${xref}\n%%EOF`);
  return new Blob(partes, { type: 'application/pdf' });
}
