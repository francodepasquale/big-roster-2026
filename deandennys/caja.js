// caja.js — la caja real de Dean & Dennys: cartón negro mate, el logo en relieve seco (sin tinta: se lee solo por
// el brillo y la sombra del relieve), interior negro y cantos del cartón. Tipo almeja: la tapa gira sobre la
// bisagra de atrás. El prensado del logo también se ve en la cara de adentro de la tapa (como en la caja de MTB):
// abierta, la tapa mira a cámara y la luz rasante de la clave dibuja el relieve.
// v4: como las almejas de verdad (la de MTB y la de Dean & Dennys), la base es alta atrás (en la bisagra) y baja
// adelante: los costados son trapecios y la tapa los completa. Con el frente bajo, la carne y el cheddar quedan a la
// vista por encima del borde (antes la pared de adelante tapaba la carne de abajo).
//
//   const caja = await crearCaja({ aniso });
//   caja.raiz (en mundo, el piso de la caja en y = 0);  caja.actualizar(dt, { abre: 0..1 })
//   caja.medidas = { ancho, fondo, altoBase, altoFrente, altoTapa, piso, alto }
import * as THREE from 'three';

// HB: alto de la base atrás (la bisagra); HF: alto de la base adelante. Cerrada mide HB + HL en todo su largo
const W = 1.2, D = 1.2, HB = .2, HF = .1, HL = .62, T = .014;
const ABRE_MAX = THREE.MathUtils.degToRad(106);

function lienzo(n, dibujar) {
  const c = document.createElement('canvas'); c.width = c.height = n;
  dibujar(c.getContext('2d', { willReadFrequently: true }), n);
  return c;
}
// ruido de fibra del cartón (alto): suma de manchas y rayitas finas
function alturaFibra(g, n, semilla = 3) {
  let s = semilla;
  const r = () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
  g.fillStyle = '#808080'; g.fillRect(0, 0, n, n);
  for (let i = 0; i < n * 3; i++) {
    const x = r() * n, y = r() * n, l = 2 + r() * 10, a = r() * Math.PI;
    g.strokeStyle = `rgba(${r() < .5 ? 255 : 0},${r() < .5 ? 255 : 0},${r() < .5 ? 255 : 0},${.05 + r() * .08})`;
    g.lineWidth = .6 + r();
    g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l); g.stroke();
  }
}
// alto → mapa de normales (convención de three: verde hacia +v)
function normales(g, n, fuerza) {
  const d = g.getImageData(0, 0, n, n), p = d.data, h = new Float32Array(n * n);
  for (let i = 0; i < n * n; i++) h[i] = p[i * 4] / 255;
  const H = (x, y) => h[((y + n) % n) * n + ((x + n) % n)];
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
    const dx = (H(x + 1, y) - H(x - 1, y)) * fuerza, dy = (H(x, y + 1) - H(x, y - 1)) * fuerza;
    // la fila de la imagen crece hacia abajo (v decrece): dh/dv = -dy
    let nx = -dx, ny = dy, nz = 1;
    const l = Math.hypot(nx, ny, nz); nx /= l; ny /= l; nz /= l;
    const o = (y * n + x) * 4;
    p[o] = (nx * .5 + .5) * 255; p[o + 1] = (ny * .5 + .5) * 255; p[o + 2] = (nz * .5 + .5) * 255; p[o + 3] = 255;
  }
  g.putImageData(d, 0, 0);
}

const cargar = (url) => new Promise((ok, mal) => { const i = new Image(); i.onload = () => ok(i); i.onerror = mal; i.src = url; });

export async function crearCaja({ aniso = 8 } = {}) {
  const logo = await cargar(new URL('./assets/img/dd-blanco.webp', import.meta.url).href);
  const tex = (c, rep = 1, color = false) => {
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = color ? THREE.SRGBColorSpace : THREE.NoColorSpace;
    t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rep, rep); t.anisotropy = aniso;
    return t;
  };
  // fibra (todas las caras)
  const fibra = lienzo(256, (g, n) => { alturaFibra(g, n); g.filter = 'blur(.6px)'; g.drawImage(g.canvas, 0, 0); g.filter = 'none'; normales(g, n, 2.2); });
  const nFibra = tex(fibra, 3);
  // la cara de arriba de la tapa: fibra + el logo en relieve (alto del alfa del logo, suavizado)
  const N = 1024;
  const altoTapa = lienzo(N, (g, n) => {
    alturaFibra(g, n, 11);
    // el logo: 62 % del ancho, centrado
    const lw = n * .62, lh = lw * logo.naturalHeight / logo.naturalWidth;
    const m = lienzo(n, (gm) => {
      gm.drawImage(logo, (n - lw) / 2, (n - lh) / 2 + n * .01, lw, lh);
      gm.globalCompositeOperation = 'source-in'; gm.fillStyle = '#fff'; gm.fillRect(0, 0, n, n);
    });
    // relieve: un escalón suave (blur) que sube sobre la fibra
    g.globalAlpha = .9; g.filter = 'blur(4px)'; g.drawImage(m, 0, 0); g.filter = 'blur(1.2px)'; g.globalAlpha = .55; g.drawImage(m, 0, 0);
    g.filter = 'none'; g.globalAlpha = 1;
  });
  const gT = altoTapa.getContext('2d', { willReadFrequently: true });
  // rugosidad: el relieve prensado brilla un poco más (canal verde)
  const rugoso = lienzo(N, (g, n) => {
    g.fillStyle = 'rgb(0,205,0)'; g.fillRect(0, 0, n, n);
    const d = gT.getImageData(0, 0, n, n).data, o = g.getImageData(0, 0, n, n), p = o.data;
    for (let i = 0; i < n * n; i++) { const v = Math.max(0, d[i * 4] / 255 - .52) * 2.1; p[i * 4 + 1] = 205 - Math.min(1, v) * 95; }
    g.putImageData(o, 0, 0);
  });
  // adentro de la tapa: el mismo logo en positivo, un poco más marcado (se lee con la caja abierta)
  const altoInt = lienzo(N, (g, n) => {
    alturaFibra(g, n, 23);
    // más cerca del borde de la tapa (abierta queda arriba, a la vista por encima de la hamburguesa)
    const lw = n * .56, lh = lw * logo.naturalHeight / logo.naturalWidth;
    const m = lienzo(n, (gm) => {
      gm.drawImage(logo, (n - lw) / 2, n * .13, lw, lh);
      gm.globalCompositeOperation = 'source-in'; gm.fillStyle = '#fff'; gm.fillRect(0, 0, n, n);
    });
    g.globalAlpha = .95; g.filter = 'blur(5px)'; g.drawImage(m, 0, 0); g.filter = 'blur(1.4px)'; g.globalAlpha = .7; g.drawImage(m, 0, 0);
    g.filter = 'none'; g.globalAlpha = 1;
  });
  const gI = altoInt.getContext('2d', { willReadFrequently: true });
  // el papel prensado queda apenas más claro y más satinado
  const claroInt = lienzo(N, (g, n) => {
    const d = gI.getImageData(0, 0, n, n).data, o = g.createImageData(n, n), p = o.data;
    for (let i = 0; i < n * n; i++) { const v = Math.min(1, Math.max(0, d[i * 4] / 255 - .52) * 2.2); p[i * 4] = 42 + v * 5; p[i * 4 + 1] = 38 + v * 4; p[i * 4 + 2] = 34 + v * 4; p[i * 4 + 3] = 255; }
    g.putImageData(o, 0, 0);
  });
  const rugInt = lienzo(N, (g, n) => {
    const d = gI.getImageData(0, 0, n, n).data, o = g.createImageData(n, n), p = o.data;
    for (let i = 0; i < n * n; i++) { const v = Math.min(1, Math.max(0, d[i * 4] / 255 - .52) * 2.2); p[i * 4] = 0; p[i * 4 + 1] = 220 - v * 90; p[i * 4 + 2] = 0; p[i * 4 + 3] = 255; }
    g.putImageData(o, 0, 0);
  });
  normales(gI, N, 4.2);
  normales(gT, N, 3.4);
  const nTapa = tex(altoTapa); nTapa.wrapS = nTapa.wrapT = THREE.ClampToEdgeWrapping;
  const nInt = tex(altoInt); nInt.wrapS = nInt.wrapT = THREE.ClampToEdgeWrapping;
  const cInt = tex(claroInt, 1, true); cInt.wrapS = cInt.wrapT = THREE.ClampToEdgeWrapping;
  const rInt = tex(rugInt); rInt.wrapS = rInt.wrapT = THREE.ClampToEdgeWrapping;
  const rTapa = tex(rugoso); rTapa.wrapS = rTapa.wrapT = THREE.ClampToEdgeWrapping;

  const NEGRO = new THREE.Color('#151515');
  const ext = new THREE.MeshStandardMaterial({ color: NEGRO, roughness: .74, metalness: 0, normalMap: nFibra, normalScale: new THREE.Vector2(.22, .22), envMapIntensity: .6 });
  const int = new THREE.MeshStandardMaterial({ color: new THREE.Color('#2a2622'), roughness: .86, metalness: 0, normalMap: nFibra, normalScale: new THREE.Vector2(.3, .3), envMapIntensity: .3 });
  const canto = new THREE.MeshStandardMaterial({ color: new THREE.Color('#3b3732'), roughness: .95, metalness: 0 });
  const tapaExt = new THREE.MeshStandardMaterial({ color: NEGRO, roughness: 1, roughnessMap: rTapa, metalness: 0, normalMap: nTapa, normalScale: new THREE.Vector2(.9, .9), envMapIntensity: .75 });
  const tapaInt = new THREE.MeshStandardMaterial({ map: cInt, roughness: 1, roughnessMap: rInt, metalness: 0, normalMap: nInt, normalScale: new THREE.Vector2(1.15, 1.15), envMapIntensity: .55 });

  // un panel: caja fina con materiales por cara [+x, -x, +y, -y, +z, -z]
  const panel = (w, h, d, mats) => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mats);
    m.castShadow = true; m.receiveShadow = true;
    return m;
  };
  // un costado en trapecio: la caja fina con el canto de arriba (o el de abajo) en pendiente. y0(z) e y1(z) son el
  // piso y el techo del panel según la z local (de -D/2 atrás a +D/2 adelante)
  const trapecio = (y0, y1, mats) => {
    const g = new THREE.BoxGeometry(T, 1, D);
    const p = g.attributes.position;
    for (let i = 0; i < p.count; i++) { const z = p.getZ(i); p.setY(i, p.getY(i) > 0 ? y1(z) : y0(z)); }
    g.computeVertexNormals();
    const m = new THREE.Mesh(g, mats);
    m.castShadow = true; m.receiveShadow = true;
    return m;
  };
  const enZ = (atras, adelante) => (z) => atras + (adelante - atras) * (z / D + .5);

  const raiz = new THREE.Group();
  const base = new THREE.Group();
  raiz.add(base);
  // base: piso y cuatro paredes (afuera = ext, adentro = int, bordes = canto). Alta atrás (HB) y baja adelante (HF)
  const piso = panel(W + 2 * T, T, D + 2 * T, [canto, canto, int, ext, canto, canto]); piso.position.set(0, T / 2, 0);
  base.add(piso);
  const frente = panel(W + 2 * T, HF, T, [canto, canto, canto, canto, ext, int]); frente.position.set(0, HF / 2, D / 2 + T / 2);
  const fondo = panel(W + 2 * T, HB, T, [canto, canto, canto, canto, int, ext]); fondo.position.set(0, HB / 2, -D / 2 - T / 2);
  const izq = trapecio(() => 0, enZ(HB, HF), [int, ext, canto, canto, canto, canto]); izq.position.set(-W / 2 - T / 2, 0, 0);
  const der = trapecio(() => 0, enZ(HB, HF), [ext, int, canto, canto, canto, canto]); der.position.set(W / 2 + T / 2, 0, 0);
  base.add(frente, fondo, izq, der);

  // tapa: gira sobre la bisagra (arriba de la pared de atrás)
  const bisagra = new THREE.Group();
  bisagra.position.set(0, HB, -D / 2 - T);
  raiz.add(bisagra);
  const tapa = new THREE.Group();
  bisagra.add(tapa);
  // en coordenadas de la bisagra: z de 0 (atrás) a D + 2T (adelante), y de 0 a HL; adelante baja hasta HF - HB
  const zc = D / 2 + T, BAJA = HF - HB;
  const techo = panel(W + 2 * T, T, D + 2 * T, [canto, canto, tapaExt, int, canto, canto]); techo.position.set(0, HL - T / 2, zc);
  const atras = panel(W + 2 * T, HL - T, T, [canto, canto, canto, canto, int, ext]); atras.position.set(0, (HL - T) / 2, T / 2);
  const tIzq = trapecio(enZ(0, BAJA), () => HL - T, [int, ext, canto, canto, canto, canto]); tIzq.position.set(-W / 2 - T / 2, 0, zc);
  const tDer = trapecio(enZ(0, BAJA), () => HL - T, [ext, int, canto, canto, canto, canto]); tDer.position.set(W / 2 + T / 2, 0, zc);
  // el frente de la tapa con la muesca para el dedo (baja hasta el borde de la base)
  const forma = new THREE.Shape();
  const fw = W + 2 * T, fh = HL - T - BAJA, rm = .06;
  forma.moveTo(-fw / 2, 0); forma.lineTo(-rm, 0); forma.absarc(0, 0, rm, Math.PI, 0, true); forma.lineTo(fw / 2, 0); forma.lineTo(fw / 2, fh); forma.lineTo(-fw / 2, fh); forma.closePath();
  const gFrente = new THREE.ExtrudeGeometry(forma, { depth: T, bevelEnabled: false, curveSegments: 24 });
  // grupos de Extrude: 0 = tapas (frente y dorso), 1 = canto
  const tFrente = new THREE.Mesh(gFrente, [ext, canto]);
  tFrente.castShadow = true; tFrente.receiveShadow = true;
  tFrente.position.set(0, BAJA, D + T);
  tapa.add(techo, atras, tIzq, tDer, tFrente);
  // la cara de adentro de la tapa con el logo: un plano apenas debajo del techo, mirando hacia abajo (cerrada) y a
  // cámara (abierta): u a lo ancho, v hacia el frente de la tapa (que abierta queda arriba)
  const gInt = new THREE.PlaneGeometry(W - .01, D - .01);
  gInt.rotateX(Math.PI / 2);
  const interior = new THREE.Mesh(gInt, tapaInt);
  interior.position.set(0, HL - T - .0012, zc);
  interior.receiveShadow = true;
  tapa.add(interior);
  // la tapa no recibe sombras: abierta, su cara interior queda pareja (la sombra dura de sus propios bordes
  // dibujaba un rectángulo de luz que distraía). El techo sí: cerrada, el ticket del cierre le deja su sombra de
  // contacto (abierta, su cara de adentro queda tapada por el plano del logo, que no recibe)
  for (const m of [atras, tIzq, tDer, tFrente]) m.receiveShadow = false;
  interior.receiveShadow = false;

  let abre = 0, va = 0;
  function actualizar(dt, est = {}) {
    const meta = Math.max(0, Math.min(1, est.abre ?? 0));
    // resorte un poco blando: la tapa rebota apenas al abrirse del todo
    const k = 70, w = Math.sqrt(k);
    va += (-(abre - meta) * k - va * w * 1.5) * Math.min(dt, .05);
    abre += va * Math.min(dt, .05);
    if (est.inmediato) { abre = meta; va = 0; }
    bisagra.rotation.x = -abre * ABRE_MAX;
    return abre;
  }
  return {
    raiz, base, tapa, bisagra, actualizar,
    get abre() { return abre; },
    medidas: { ancho: W + 2 * T, fondo: D + 2 * T, altoBase: HB, altoFrente: HF, altoTapa: HL, piso: T, alto: HB + HL },
  };
}
