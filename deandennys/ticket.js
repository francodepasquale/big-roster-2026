// ticket.js — la comanda: un ticket de papel térmico que sale de la ranura de una impresora y se imprime línea por
// línea, con el borde de arriba dentado, un sello redondo de Dean & Dennys × BIG y el cierre escrito a mano.
// v4: el papel es una malla de verdad, no un plano con una luz pintada. Se curva como el papel que sale del rollo,
// tiene pliegues suaves en la geometría (lomos y valles, no quiebres: deforman el papel sin borrar ninguna letra),
// recibe la luz y las sombras del set y proyecta la suya. En el cierre se corta, se acuesta sobre la tapa de la caja
// y la punta cae por el borde de adelante: la firma «¡Marche una BIG!» queda de frente a cámara.
//
//   const t = crearTicket({ movil, reducido, alLinea });
//   t.imprimir(lineas)   // [{ tipo: 'titulo'|'fila'|'sep'|'izq'|'sangria'|'grande'|'vacia'|'firma'|'sello', t, der }]
//   t.actualizar(dt, tiempo, est)
//     est: { x, y, z (la ranura o, acostado, el borde de la tapa donde dobla), ancho, v, corte, ry, acostado, plano, cuelgaMax }
//     acostado 0..1: de parado (en la impresora) a acostado; plano: cuánto papel (mundo) queda acostado sobre la tapa
//     (lo demás cae por el borde, hasta cuelgaMax)
import * as THREE from 'three';

const CW = 1024, CH = 3000, MARGEN = 74, COLS = 30;
const ARRIBA = 120, ABAJO = 170, DIENTE = 26, PROF = 16;
const PAPEL = '#f6f3ea', TINTA = '#1f2120', VERDE = '#5fa437';
const NU = 24, NV = 150;          // la grilla del papel (a lo ancho y a lo largo)
const RB = .032;                  // el radio con que el papel dobla sobre el borde de la tapa
const VENCE = .14;                // colgado no queda a plomo: se separa unos 8° de la caja (el papel tiene cuerpo)

const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
const suave = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };

// el arrugado fino (mapa de normales, muy suave): pliegues al azar que suben o bajan el papel y un ruido mínimo
function arrugado(W = 512, H = 512) {
  const h = new Float32Array(W * H);
  let s = 41;
  const r = () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
  for (let k = 0; k < 30; k++) {
    const a = r() * Math.PI, nx = Math.cos(a), ny = Math.sin(a), cx = r() * W, cy = r() * H, f = (r() < .5 ? -1 : 1) * (.3 + r() * .7);
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      let dx = x - cx, dy = y - cy;
      dx -= Math.round(dx / W) * W; dy -= Math.round(dy / H) * H;
      const d = dx * nx + dy * ny;
      h[y * W + x] += f * Math.min(Math.abs(d), 60) / 60 * (d > 0 ? 1 : .6);
    }
  }
  const c = document.createElement('canvas'); c.width = W; c.height = H;
  const g = c.getContext('2d');
  const img = g.createImageData(W, H), p = img.data;
  const H_ = (x, y) => h[((y + H) % H) * W + ((x + W) % W)] + (Math.sin(x * .9 + y * .3) + Math.sin(y * .7 - x * .4)) * .004;
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const dx = (H_(x + 1, y) - H_(x - 1, y)) * 2.4, dy = (H_(x, y + 1) - H_(x, y - 1)) * 2.4;
    let nx = -dx, ny = dy, nz = 1; const l = Math.hypot(nx, ny, nz); nx /= l; ny /= l; nz /= l;
    const o = (y * W + x) * 4;
    p[o] = (nx * .5 + .5) * 255; p[o + 1] = (ny * .5 + .5) * 255; p[o + 2] = (nz * .5 + .5) * 255; p[o + 3] = 255;
  }
  g.putImageData(img, 0, 0);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.NoColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping;
  return t;
}

// los pliegues grandes, en la geometría y pegados al papel (en coordenadas del papel: u de 0 a 1 a lo ancho, y en
// anchos de papel desde la punta de arriba del ticket, así viajan con el papel mientras se imprime). Cada pliegue es
// un lomo o un valle con la cresta redondeada: la pendiente es chica (unos 6°) y la luz cambia apenas sobre la letra
function pliegues(semilla = 7) {
  let s = semilla;
  const r = () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
  const L = [];
  for (let k = 0; k < 11; k++) {
    // la mayoría cruza el papel (como un ticket que se dobló y se volvió a abrir); algunos van en diagonal
    const a = k % 4 === 3 ? (r() - .5) * .5 + Math.PI / 2 : (r() - .5) * 1.0;
    L.push({ nx: Math.sin(a), ny: Math.cos(a), cu: .2 + r() * .6, cy: r() * 3, f: (r() < .5 ? -1 : 1) * (.009 + r() * .011), w: .055 + r() * .06 });
  }
  return (u, y) => {
    let h = 0;
    for (const p of L) {
      const d = Math.abs((u - p.cu) * p.nx + (y - p.cy) * p.ny);
      if (d < p.w) { const q = 1 - d / p.w; h += p.f * q * q * (3 - 2 * q); }
    }
    // y una ondulación larga: el papel nunca queda plano
    return h + .006 * Math.sin(y * 2.3 + u * 1.7) + .004 * Math.sin(u * 5.1 - y * 1.3);
  };
}

export function crearTicket({ movil = false, reducido = false, alLinea = () => {} } = {}) {
  const lienzo = document.createElement('canvas');
  lienzo.width = CW; lienzo.height = CH;
  const g = lienzo.getContext('2d');
  const tex = new THREE.CanvasTexture(lienzo);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  tex.minFilter = THREE.LinearMipmapLinearFilter;

  g.font = '400 100px "DM Mono", ui-monospace, monospace';
  const avance = g.measureText('M').width / 100;
  const T = (CW - MARGEN * 2) / (COLS * avance);
  const LH = Math.round(T * 1.42);

  // ——— el papel: una grilla que se deforma en cada cuadro (x a lo ancho, y a lo largo desde la ranura)
  const geo = new THREE.PlaneGeometry(1, 1, NU, NV);
  geo.translate(0, .5, 0);
  geo.setAttribute('color', new THREE.Float32BufferAttribute(new Float32Array(geo.attributes.position.count * 3).fill(1), 3));
  const micro = arrugado();
  const papelMat = new THREE.MeshStandardMaterial({
    map: tex, alphaTest: .5, side: THREE.DoubleSide, vertexColors: true,
    roughness: .52, metalness: 0, normalMap: micro, normalScale: new THREE.Vector2(.22, .22), envMapIntensity: .6,
    // el papel térmico es blanco y luminoso: un poco de brillo propio (la tinta, negra, no brilla)
    emissive: new THREE.Color(1, 1, 1), emissiveMap: tex, emissiveIntensity: .07,
  });
  const papel = new THREE.Mesh(geo, papelMat);
  papel.castShadow = true; papel.receiveShadow = true;
  papel.frustumCulled = false;
  const arr = pliegues();

  // la sombra de contacto sobre la tapa (abajo de la parte acostada): un rectángulo negro de bordes muy blandos
  const cs = document.createElement('canvas'); cs.width = 64; cs.height = 128;
  {
    const gc = cs.getContext('2d');
    gc.filter = 'blur(9px)'; gc.fillStyle = '#000'; gc.fillRect(14, 14, 36, 100);
  }
  const contacto = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(cs), transparent: true, opacity: 0, depthWrite: false, color: 0x000000 }));
  contacto.renderOrder = 2;

  // la impresora: una barra negra redondeada con la boca por donde sale el papel
  const boca = new THREE.Mesh(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshStandardMaterial({ color: '#101211', roughness: .45, metalness: .2 }));
  boca.castShadow = true; boca.receiveShadow = true;
  const raiz = new THREE.Group();
  const giro = new THREE.Group();
  // primero se acuesta (x) y después gira sobre la mesa (y): con el orden de three (XYZ) el giro lo hacía rolar de
  // costado y una punta se metía en la tapa de la caja
  giro.rotation.order = 'YXZ';
  raiz.add(giro);
  giro.add(papel, boca, contacto);

  // ——— impresión
  let lineas = [], impresas = 0, reloj = 0, alimentado = ARRIBA, cortado = 0;
  const clave = (l) => `${l.tipo}|${l.t || ''}|${l.der || ''}`;
  const totalPx = () => ARRIBA + lineas.reduce((s, l) => s + alto(l), 0) + ABAJO;
  const alto = (l) => (l.tipo === 'titulo' ? LH * 2.1 : l.tipo === 'firma' ? LH * 2.4 : l.tipo === 'sello' ? LH * 0.2 : l.tipo === 'sep' ? LH * .9 : LH);
  const yDe = (i) => ARRIBA + lineas.slice(0, i).reduce((s, l) => s + alto(l), 0);

  function papelBlanco(y0, y1) { g.fillStyle = PAPEL; g.fillRect(0, y0, CW, y1 - y0); }
  function dientes(y, arriba) {
    g.save();
    g.globalCompositeOperation = 'destination-out';
    g.beginPath();
    for (let x = 0; x <= CW + DIENTE; x += DIENTE) {
      const pico = arriba ? y : y + PROF, valle = arriba ? y + PROF : y;
      g.moveTo(x - DIENTE / 2, pico); g.lineTo(x, valle); g.lineTo(x + DIENTE / 2, pico);
      g.lineTo(x + DIENTE / 2, arriba ? y - 40 : y + PROF + 40); g.lineTo(x - DIENTE / 2, arriba ? y - 40 : y + PROF + 40);
      g.closePath();
    }
    g.fill();
    g.restore();
  }
  // tinta térmica: un poco irregular (algunas letras más claras)
  function tinta(alfa = 1) { g.fillStyle = TINTA; g.globalAlpha = alfa; }
  const mono = (k, peso = 400) => `${peso} ${Math.round(T * k)}px "DM Mono", ui-monospace, monospace`;
  function sello(cx, cy, r) {
    g.save();
    g.translate(cx, cy); g.rotate(-.18);
    g.fillStyle = VERDE; g.globalAlpha = .92;
    g.beginPath(); g.arc(0, 0, r, 0, Math.PI * 2); g.fill();
    g.globalAlpha = 1; g.strokeStyle = PAPEL; g.lineWidth = 3; g.beginPath(); g.arc(0, 0, r * .66, 0, Math.PI * 2); g.stroke();
    // texto alrededor
    const txt = 'DEAN & DENNYS × BIG · CON TODO · ';
    g.fillStyle = PAPEL; g.font = `700 ${Math.round(r * .2)}px "Archivo", sans-serif`;
    try { g.fontStretch = 'extra-condensed'; } catch (e) { /* nada */ }
    const paso = (Math.PI * 2) / txt.length;
    for (let i = 0; i < txt.length; i++) {
      g.save(); g.rotate(i * paso - Math.PI / 2); g.translate(0, -r * .82); g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(txt[i], 0, 0); g.restore();
    }
    // la B en el centro
    const b = document.querySelector('#logo-b path')?.getAttribute('d');
    if (b) {
      g.save(); const k = r * .9 / 109; g.scale(k, k); g.translate(-(59 + 98 / 2), -(667.5 + 109 / 2));
      g.fillStyle = PAPEL; g.fill(new Path2D(b)); g.restore();
    }
    try { g.fontStretch = 'normal'; } catch (e) { /* nada */ }
    g.restore();
  }
  function escribir(i) {
    const l = lineas[i];
    const y = yDe(i), h = alto(l);
    papelBlanco(y, y + h);
    const base = y + h * .72;
    g.textBaseline = 'alphabetic';
    tinta(.93 + ((i * 37) % 7) / 100);
    switch (l.tipo) {
      case 'titulo': {
        g.font = `800 ${Math.round(T * 2.4)}px "Archivo", sans-serif`;
        try { g.fontStretch = 'extra-condensed'; } catch (e) { /* nada */ }
        g.textAlign = 'left'; g.fillText(l.t, MARGEN, y + h * .78);
        try { g.fontStretch = 'normal'; } catch (e) { /* nada */ }
        if (l.der) { g.font = mono(1); g.textAlign = 'right'; g.fillText(l.der, CW - MARGEN, y + h * .78); }
        break;
      }
      case 'grande': g.font = mono(1.15, 500); g.textAlign = 'center'; g.fillText(l.t, CW / 2, base); break;
      case 'sep': {
        g.globalAlpha = .75;
        for (let x = MARGEN; x < CW - MARGEN; x += 22) g.fillRect(x, y + h * .5 - 2, 13, 5);
        break;
      }
      case 'vacia': break;
      case 'fila': {
        g.font = mono(1, l.peso || 400); g.textAlign = 'left'; g.fillText(l.t, MARGEN + (l.sangria ? T * avance * 2 : 0), base);
        if (l.der) { g.textAlign = 'right'; g.fillText(l.der, CW - MARGEN, base); }
        break;
      }
      case 'sangria': g.font = mono(1); g.textAlign = 'left'; g.fillText(l.t, MARGEN + T * avance * 2, base); break;
      case 'firma': {
        g.save(); g.translate(CW / 2, y + h * .66); g.rotate(-.06);
        g.font = `400 ${Math.round(T * 2.6)}px "Mr Dafoe", cursive`; g.textAlign = 'center'; g.fillText(l.t, 0, 0);
        g.restore();
        break;
      }
      case 'sello': break;
      default: g.font = mono(1, l.peso || 400); g.textAlign = 'left'; g.fillText(l.t, MARGEN, base);
    }
    g.globalAlpha = 1;
    if (l.tipo === 'titulo') sello(CW - MARGEN - 96, y - 6, 92);
  }

  function rehacer() {
    g.clearRect(0, 0, CW, CH);
    papelBlanco(0, CH);
    dientes(0, true);
  }
  rehacer();
  let sucio = true;

  // v5: el ticket ya impreso y cortado (el arranque: la comanda sobre la caja cerrada, desde el primer cuadro, sin
  // animación de impresión ni papel que se alimenta)
  function imprimirYa(nuevas) {
    lineas = nuevas.map((l) => ({ ...l }));
    rehacer();
    for (impresas = 0; impresas < lineas.length; impresas++) escribir(impresas);
    alimentado = totalPx();
    if (cortado) dientes(totalPx() - PROF, false);
    sucio = true;
    firma = '';
  }
  function imprimir(nuevas) {
    let k = 0;
    while (k < nuevas.length && k < lineas.length && clave(nuevas[k]) === clave(lineas[k])) k++;
    if (k === nuevas.length && nuevas.length === lineas.length) return;
    lineas = nuevas.map((l) => ({ ...l }));
    if (impresas > k) {
      impresas = k;
      papelBlanco(yDe(k), CH);
      // el sello está arriba: si se reimprime el título, se redibuja todo
      if (k === 0) rehacer();
      sucio = true;
    }
    if (reducido) { while (impresas < lineas.length) escribir(impresas++); sucio = true; }
  }

  // ——— la forma del papel en cada cuadro
  const P = geo.attributes.position, C = geo.attributes.color;
  let firma = '', largo = .1, despega = 0;
  function deformar(ancho, ac, cuelga, t) {
    const b = suave(.55, 1, ac);              // cuánto dobla sobre el borde (solo acostado)
    const parado = 1 - ac;
    const curva = .05 / Math.max(.5, ancho);
    const y0 = cuelga * b, thB = b * (Math.PI / 2 - VENCE), arco = RB * thB;
    const totalAnchos = alimentado / CW;
    // primero el arrugado (para apoyar los valles sobre la tapa, no los lomos adentro)
    let hMin = Infinity;
    const H = new Float32Array((NU + 1) * (NV + 1));
    for (let fila = 0; fila <= NV; fila++) {
      const v = 1 - fila / NV, yPapel = totalAnchos * (1 - v);
      const kA = 1 - .45 * ac;
      for (let i = 0; i <= NU; i++) { const u = i / NU, h = (arr(u, yPapel) + (.02 - .01 * ac) * Math.pow(2 * u - 1, 2)) * kA; H[fila * (NU + 1) + i] = h; if (h < hMin) hMin = h; }
    }
    for (let fila = 0; fila <= NV; fila++) {
      const v = 1 - fila / NV, d = v * largo;
      // la línea del medio del papel (en y, z locales) y su normal
      let Y, Z, nY = 0, nZ = 1;
      if (d >= cuelga) { Y = d - y0; Z = 0; }
      else {
        const s = cuelga - d, yb = cuelga - y0;
        if (s <= arco) { const f = s / RB; Y = yb - RB * Math.sin(f); Z = -RB * (1 - Math.cos(f)); nY = -Math.sin(f); nZ = Math.cos(f); }
        else {
          const e = s - arco, Ya = yb - RB * Math.sin(thB), Za = -RB * (1 - Math.cos(thB));
          // lo que cuelga se separa apenas de la caja y se abre hacia afuera (la memoria del rollo)
          Y = Ya - e * Math.cos(thB) - b * .42 * e * e; Z = Za - e * Math.sin(thB);
          nY = -Math.sin(thB); nZ = Math.cos(thB);
        }
      }
      // parado: la curva del papel que sale del rollo y una onda leve que lo mueve
      const onda = reducido ? 0 : Math.sin(d * 1.6 - t * 1.2) * .018 * v * parado;
      Z += (-curva * d * d) * parado + onda;
      for (let i = 0; i <= NU; i++) {
        const u = i / NU, k = fila * (NU + 1) + i;
        // acostado, los valles tocan la tapa (el arrugado siempre hacia arriba); parado, lomos y valles
        const h = (H[k] - hMin * ac) * ancho;
        P.setXYZ(k, (u - .5) * ancho, Y + nY * h, Z + nZ * h + .0025 * ac);
        // contacto: donde el papel apoya en la tapa queda un poco más oscuro (solo la parte acostada)
        const apoya = d >= cuelga ? b * (1 - suave(0, .008 * Math.max(.4, ancho / .5), h)) : 0;
        const o = 1 - .2 * apoya;
        C.setXYZ(k, o, o, o);
      }
    }
    P.needsUpdate = true; C.needsUpdate = true;
    geo.computeVertexNormals();
    geo.computeBoundingSphere();
    // la sombra de contacto: debajo de lo acostado
    const plano = Math.max(.01, largo - cuelga);
    contacto.visible = b > .02 && despega < .98;
    contacto.material.opacity = .55 * b * (1 - despega);
    contacto.position.set(0, cuelga - y0 + plano / 2, .0012);
    contacto.scale.set(ancho * 1.22, plano * 1.08, 1);
  }

  function actualizar(dt, t, est) {
    if (impresas < lineas.length) {
      reloj -= dt;
      if (reloj <= 0) { escribir(impresas); impresas++; reloj = .062; sucio = true; alLinea(impresas); }
    }
    const meta = impresas >= lineas.length && lineas.length ? totalPx() : yDe(impresas) + 22;
    alimentado += (meta - alimentado) * (reducido ? 1 : 1 - Math.exp(-dt * 16));
    const corte = est.corte ? 1 : 0;
    if (corte !== cortado) {
      cortado = corte;
      if (corte) dientes(totalPx() - PROF, false);
      else papelBlanco(totalPx() - PROF - 2, CH);
      sucio = true;
    }
    if (sucio) { tex.needsUpdate = true; sucio = false; }

    let ancho = Math.max(.05, est.ancho || .8);
    largo = ancho * (alimentado / CW);
    // la textura muestra solo lo impreso: la punta de arriba del papel es el principio del ticket
    const frac = alimentado / CH;
    tex.repeat.set(1, frac); tex.offset.set(0, 1 - frac);
    micro.repeat.set(1, 2.9 * frac); micro.offset.set(0, 2.9 * (1 - frac));
    const ac = clamp(est.acostado || 0, 0, 1);
    // v5: cuánto se levantó de la tapa (la sombra de contacto se va con él)
    const nuevoDespega = clamp(est.despega || 0, 0, 1);
    if (Math.abs(nuevoDespega - despega) > .001) { despega = nuevoDespega; firma = ''; }
    // acostado sobre la tapa: si el ticket es largo (una comanda con muchos talentos), se achica entero, así lo acostado
    // no tapa el logo de la tapa y la punta no llega a la mesa
    const cuelgaMax = est.cuelgaMax ?? .74;
    if (est.plano > 0 && ac > 0 && largo > est.plano + cuelgaMax) {
      const k = 1 - (1 - (est.plano + cuelgaMax) / largo) * ac;
      ancho *= k; largo *= k;
    }
    // lo que cae por el borde: queda acostado `plano` (lo de arriba del ticket, delante del logo de la tapa) y el resto
    // cae, sin pasar `cuelgaMax`
    const cuelga = clamp(est.plano > 0 ? largo - est.plano : (est.cuelga || 0), 0, Math.min(cuelgaMax, largo * .8));
    raiz.position.set(est.x || 0, est.y || 0, est.z || 0);
    raiz.visible = (est.v ?? 0) > .01;
    raiz.scale.setScalar(Math.max(1e-4, est.v ?? 0));
    giro.rotation.set(-ac * Math.PI / 2, (est.ry || 0), 0);
    if (raiz.visible) {
      // se rehace la forma solo si algo cambió (parado, la onda la mueve en cada cuadro)
      const clv = `${ancho.toFixed(4)}|${largo.toFixed(4)}|${ac.toFixed(3)}|${cuelga.toFixed(4)}|${ac < .999 && !reducido ? t.toFixed(3) : ''}`;
      if (clv !== firma) { firma = clv; deformar(ancho, ac, cuelga, t); }
    }
    // la boca de la impresora queda en la base (se va cuando el ticket se corta)
    boca.visible = !corte;
    boca.scale.set(ancho * 1.16, ancho * .07, ancho * .16);
    boca.position.set(0, ancho * .035 - .004, 0);
    return { ancho, largo, completo: impresas >= lineas.length };
  }

  return {
    raiz, imprimir, imprimirYa, actualizar,
    get impreso() { return impresas >= lineas.length; },
    get lineas() { return lineas; },
    get largoMundo() { return largo; },
  };
}
