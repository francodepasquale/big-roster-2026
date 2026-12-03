// El frasco de Sedal en 3D: un único lienzo transparente y fijo sobre la página plana (el patrón de la base de BIG).
// El frasco se arma con los packs reales de cada línea (assets/sedal): la foto se convierte en volumen (cada fila de la
// foto es un anillo ovalado del ancho de esa fila: el frasco chato de Sedal) y se proyecta de frente. Atrás lleva la misma
// foto barrida (sin textos espejados). La tapa a presión es una pieza aparte, con bisagra atrás: se abre y se cierra.
// Mide 1 de alto, centrado en el origen: el alto del ancla del DOM manda el tamaño.
// API: poner, ir, linea (cambia de línea con una vuelta: el cambio pasa de espaldas), destapar, arrastrar, soltar,
// sobre, tocado, rectPantalla, estado.
import * as THREE from 'three';
import { RoomEnvironment } from './assets/vendor/RoomEnvironment.js';

const DIST = 20, FOV = 20;
export const PROPORCION = .29; // ancho / alto del frasco (las anclas del CSS usan la misma proporción)
const FONDO = .56;            // el espesor del frasco, relativo a su ancho (es ovalado y chato)
const CORTE = .108;           // dónde termina la tapa, desde arriba (en las fotos de los packs)

const cargarImagen = url => new Promise((ok, mal) => {
  const im = new Image(); im.decoding = 'async';
  im.onload = () => ok(im); im.onerror = () => mal(new Error(`No cargó ${url}`));
  im.src = url;
});

export async function crearObjeto(canvas, { lineas, inicial, reducido = false, guardarCuadro = false, avance = () => {} } = {}) {
  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: 'high-performance', preserveDrawingBuffer: guardarCuadro });
  renderer.setClearColor(0x000000, 0);
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.NeutralToneMapping;
  const aniso = renderer.capabilities.getMaxAnisotropy();

  const escena = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  escena.environment = pmrem.fromScene(new RoomEnvironment(), .04).texture;
  escena.environmentIntensity = .7;
  pmrem.dispose();
  const camara = new THREE.PerspectiveCamera(FOV, 1, 1, 60);
  camara.position.set(0, 0, DIST);
  const clave = new THREE.DirectionalLight('#fff6ee', 1.6);
  clave.position.set(-3, 4, 5);
  const contra = new THREE.DirectionalLight('#ffffff', 2.6);
  contra.position.set(4, 3, -4);
  escena.add(clave, contra, new THREE.HemisphereLight('#ffffff', '#7a4060', .45));

  // raíz: posición y escala · inclina: la inclinación de packshot y el balanceo del viaje · gira: el giro sobre su eje
  const raiz = new THREE.Group(), inclina = new THREE.Group(), gira = new THREE.Group();
  inclina.add(gira); raiz.add(inclina); escena.add(raiz);

  // los frascos de cada línea: se arman todos al cargar (la carga real los cuenta) y se muestra uno
  const frascos = {};
  let hechos = 0;
  await Promise.all(lineas.map(async l => {
    const img = await cargarImagen(`assets/sedal/${l.img}`);
    frascos[l.id] = armarFrasco(img, { aniso, corte: l.corte ?? CORTE });
    frascos[l.id].grupo.visible = false;
    gira.add(frascos[l.id].grupo);
    avance(++hechos / lineas.length);
  }));
  let actual = inicial || lineas[0].id, pedido = actual;
  frascos[actual].grupo.visible = true;

  // la sombra: una elipse difusa debajo (el frasco flota apenas, como en un packshot)
  const sombra = new THREE.Mesh(new THREE.PlaneGeometry(.62, .2), new THREE.MeshBasicMaterial({ map: texturaSombra(), transparent: true, depthWrite: false, opacity: .4 }));
  sombra.position.set(0, -.6, -.3);
  sombra.raycast = () => {};
  raiz.add(sombra);

  /* ── estado ── */
  // giro: el giro sobre su eje (vuelve solo al frente) · tilt: la inclinación de packshot (la pone cada parada)
  // tapa: 0 cerrada, 1 abierta · libre: el resorte que lo devuelve de frente (se apaga durante los giros animados)
  const e = { x: 0, y: 0, s: 1, giro: 0, vel: 0, libre: 1, incl: 0, inclZ: 0, tilt: -.2, alza: 0, tapa: 0, visible: 1, sway: 1, auto: 0, asoma: 0, invita: 1 };
  let arrastrando = false, sobre = false;
  const alPx = () => 2 * DIST * Math.tan(THREE.MathUtils.degToRad(FOV / 2)) / innerHeight;
  function desdeRect(r) {
    const k = alPx();
    return { x: (r.left + r.width / 2 - innerWidth / 2) * k, y: -(r.top + r.height / 2 - innerHeight / 2) * k, s: r.height * k };
  }
  function tamano() {
    renderer.setSize(innerWidth, innerHeight, false);
    camara.aspect = innerWidth / innerHeight;
    camara.updateProjectionMatrix();
  }
  tamano();
  addEventListener('resize', tamano);

  const rayo = new THREE.Raycaster(), p = new THREE.Vector2();
  // tocado: primero el rayo contra el frasco; con el puntero ya encima, alcanza con estar dentro de su rectángulo (un poco
  // más grande): así el vaivén y la flotación no lo hacen entrar y salir del hover a cada cuadro (temblaba)
  function tocado(x, y) {
    p.set(x / innerWidth * 2 - 1, -(y / innerHeight) * 2 + 1);
    rayo.setFromCamera(p, camara);
    if (rayo.intersectObject(frascos[actual].grupo, true).length > 0) return true;
    if (!sobre) return false;
    const k = 2 * DIST * Math.tan(THREE.MathUtils.degToRad(FOV / 2)) / innerHeight;
    const cx = innerWidth / 2 + e.x / k, cy = innerHeight / 2 - e.y / k, alto = e.s / k;
    return Math.abs(x - cx) < alto * .3 && Math.abs(y - cy) < alto * .58;
  }

  let antes = performance.now() / 1000;
  const VUELTA = Math.PI * 2;
  function cuadro() {
    const t = performance.now() / 1000, dt = Math.min(.05, t - antes);
    antes = t;
    // el giro: el arrastre deja inercia; cuando se calma, un resorte lo devuelve de frente (la etiqueta siempre vuelve)
    if (!arrastrando && e.libre) {
      if (Math.abs(e.vel) > 2.2) e.vel *= Math.exp(-dt * 1.4);
      else { const meta = Math.round(e.giro / VUELTA) * VUELTA; e.vel += ((meta - e.giro) * 18 - e.vel * 6.5) * dt; }
      e.giro += e.vel * dt;
    }
    const vaiven = reducido ? 0 : Math.sin(t * .7) * .32 * e.sway;
    gira.rotation.y = e.giro + vaiven;
    const flota = reducido ? 0 : Math.sin(t * 1.1) * .012;
    raiz.position.set(e.x, e.y + (e.alza + flota) * e.s, 0);
    raiz.scale.setScalar(e.s);
    raiz.visible = e.visible > .01;
    inclina.rotation.set(.1 + e.incl, 0, e.tilt + e.inclZ);
    // el hover no mueve el frasco: la tapa se entreabre un poco, como invitando a abrirlo
    e.asoma += ((sobre && e.invita ? .16 : 0) - e.asoma) * (1 - Math.exp(-dt * 10));
    const f = frascos[actual];
    f.tapa.rotation.x = -Math.max(e.tapa, e.asoma) * 1.85;
    sombra.material.opacity = .32 * e.visible / (1 + Math.max(0, e.alza) * 5);
    sombra.scale.setScalar(1 + Math.max(0, e.alza) * .6);
    renderer.render(escena, camara);
  }
  let viva = true;
  (function bucle() { if (viva && !document.hidden) cuadro(); requestAnimationFrame(bucle); })();

  // un giro animado: apaga el resorte mientras dura y lo deja de frente al terminar
  const girar = (tl, vueltas, dur, pos = 0, ease = 'power2.inOut') => {
    const meta = Math.round(e.giro / VUELTA) * VUELTA + VUELTA * vueltas;
    tl.call(() => { e.libre = 0; e.vel = 0; }, null, pos)
      .to(e, { giro: meta, duration: dur, ease }, pos)
      .call(() => { e.libre = 1; e.vel = 0; }, null, pos + dur);
  };
  function mostrar(id) {
    if (!frascos[id] || id === actual) return;
    frascos[actual].grupo.visible = false;
    e.tapa = 0;
    actual = id;
    frascos[actual].grupo.visible = true;
  }

  return {
    estado: e, tocado, renderer,
    get lineaActual() { return pedido; },
    rectPantalla() { const k = alPx(); return { cx: innerWidth / 2 + e.x / k, cy: innerHeight / 2 - e.y / k, alto: e.s / k }; },
    poner(r) { Object.assign(e, desdeRect(r)); },
    // el viaje: en arco, con un balanceo hacia donde va y una vuelta; llega asentado
    ir(r, { dur = 1.4, arco = .35, vueltas = 1, tilt = -.2, demora = 0 } = {}) {
      const d = desdeRect(r);
      if (reducido) { Object.assign(e, d, { tilt }); return gsap.timeline(); }
      const dx = d.x - e.x;
      const tl = gsap.timeline({ delay: demora });
      tl.to(e, { x: d.x, s: d.s, duration: dur, ease: 'power3.inOut' }, 0)
        .to(e, { y: d.y, duration: dur, ease: 'power2.inOut' }, 0)
        .to(e, { tilt, duration: dur, ease: 'power2.inOut' }, 0)
        .to(e, { alza: arco, duration: dur * .45, ease: 'power2.out' }, 0)
        .to(e, { alza: 0, duration: dur * .55, ease: 'back.out(2)' }, dur * .45)
        .to(e, { inclZ: -Math.sign(dx) * .16, duration: dur * .35, ease: 'sine.out' }, 0)
        .to(e, { inclZ: 0, duration: dur * .65, ease: 'elastic.out(1, .5)' }, dur * .35);
      if (vueltas) girar(tl, vueltas * (dx >= 0 ? 1 : -1), dur);
      return tl;
    },
    // cambiar de línea: una vuelta entera y el frasco cambia cuando queda de espaldas
    linea(id, { rapido = false } = {}) {
      if (!frascos[id]) return;
      pedido = id;
      if (id === actual) return;
      if (reducido || rapido) { mostrar(id); return; }
      gsap.killTweensOf(e, 'alza');
      const tl = gsap.timeline();
      girar(tl, 1, .8, 0, 'power2.inOut');
      tl.call(() => mostrar(pedido), null, .4)
        .to(e, { alza: .08, duration: .3, ease: 'power2.out' }, 0)
        .to(e, { alza: 0, duration: .5, ease: 'back.out(2.4)' }, .3);
    },
    sobre(v) { sobre = v; },
    arrastrar(dxPx) { arrastrando = true; e.libre = 1; const k = alPx(); const d = dxPx * k / Math.max(e.s * .2, .01); e.giro += d; e.vel = d * 60; },
    soltar(vel) { arrastrando = false; e.vel = THREE.MathUtils.clamp(vel, -22, 22); },
    // destapar: la tapa a presión se abre, el frasco salta apenas y la tapa vuelve a cerrar con un resorte
    destapar({ quedar = .55 } = {}) {
      if (reducido) return gsap.timeline();
      gsap.killTweensOf(e, 'tapa');
      return gsap.timeline()
        .to(e, { tapa: 1, duration: .32, ease: 'back.out(2.2)' })
        .to(e, { alza: .06, duration: .2, ease: 'power2.out' }, 0)
        .to(e, { alza: 0, duration: .5, ease: 'back.out(2)' }, .2)
        .to(e, { tapa: 0, duration: .75, ease: 'elastic.out(1, .55)' }, `+=${quedar}`);
    },
    apagar() { viva = false; },
  };
}

/* ── el frasco de una línea, armado desde su foto ── */
function armarFrasco(img, { aniso, corte }) {
  const tx = prepararTextura(img, 1024);
  const k = 1 / tx.h, ancho = tx.w * k;
  const mapa = textura(tx.canvas, aniso);
  const mapaAtras = textura(barrida(tx.canvas), aniso);
  // la foto se proyecta de frente: cada vértice toma el píxel que tiene delante (u por x, v por alto)
  const proyectar = geo => {
    const pos = geo.attributes.position, uv = new Float32Array(pos.count * 2);
    for (let i = 0; i < pos.count; i++) { uv[i * 2] = pos.getX(i) / ancho + .5; uv[i * 2 + 1] = pos.getY(i); }
    geo.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
    geo.computeVertexNormals();
    return geo;
  };
  const piel = m => new THREE.MeshPhysicalMaterial({ map: m, emissive: 0xffffff, emissiveMap: m, emissiveIntensity: .32, roughness: .3, metalness: 0, clearcoat: .7, clearcoatRoughness: .16, envMapIntensity: .8 });
  const mats = [piel(mapa), piel(mapaAtras)];
  const yCorte = Math.round(tx.h * corte);
  const geoCuerpo = proyectar(volumen(tx, k, ancho, yCorte, tx.h - 1));
  const geoTapa = proyectar(volumen(tx, k, ancho, 0, yCorte));
  const grupo = new THREE.Group();
  const cuerpo = new THREE.Mesh(geoCuerpo, mats);
  cuerpo.position.y = -.5;
  grupo.add(cuerpo);
  // la tapa: con la bisagra atrás, arriba del cuerpo. Gira hacia atrás para abrirse
  geoTapa.computeBoundingBox();
  const bisagraY = 1 - yCorte * k, atras = geoTapa.boundingBox.min.z;
  geoTapa.translate(0, -bisagraY, -atras);
  const tapa = new THREE.Group();
  tapa.position.set(0, bisagraY - .5, atras);
  tapa.add(new THREE.Mesh(geoTapa, mats));
  grupo.add(tapa);
  // el pico: lo que se ve con la tapa abierta (un cilindro corto del color del pack, un poco más oscuro)
  const pico = new THREE.Mesh(new THREE.CylinderGeometry(.028, .034, .035, 32), new THREE.MeshPhysicalMaterial({ color: tx.canto.clone().multiplyScalar(.82), roughness: .35, clearcoat: .6 }));
  pico.position.y = bisagraY - .5 + .012;
  grupo.add(pico);
  return { grupo, tapa };
}
function textura(c, aniso) {
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = aniso; t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter;
  return t;
}
// atrás: la misma foto barrida de costado (sin letras), así al girar no aparecen textos espejados
function barrida(c0) {
  const c = document.createElement('canvas'); c.width = c0.width; c.height = c0.height;
  const g = c.getContext('2d');
  g.drawImage(c0, 0, 0);
  g.filter = `blur(${Math.round(c0.width * .07)}px)`;
  for (let k = 0; k < 3; k++) g.drawImage(c, 0, 0);
  g.filter = 'none';
  g.globalCompositeOperation = 'destination-in';
  g.drawImage(c0, 0, 0);
  return c;
}

/* ── la textura: recorte al contenido, alfa achicado 1 px y color estirado hacia lo transparente (de L'Oréal) ── */
function prepararTextura(img, maxAlto) {
  const W = img.naturalWidth, H = img.naturalHeight;
  const c0 = document.createElement('canvas'); c0.width = W; c0.height = H;
  const g0 = c0.getContext('2d', { willReadFrequently: true });
  g0.drawImage(img, 0, 0);
  const todo = g0.getImageData(0, 0, W, H).data;
  let x0 = W, y0 = H, x1 = -1, y1 = -1;
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (todo[(y * W + x) * 4 + 3] > 127) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
  const k = Math.min(1, maxAlto / (y1 - y0 + 1)), w = Math.round((x1 - x0 + 1) * k), h = Math.round((y1 - y0 + 1) * k);
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  const g = c.getContext('2d', { willReadFrequently: true });
  g.imageSmoothingQuality = 'high';
  g.drawImage(img, x0, y0, x1 - x0 + 1, y1 - y0 + 1, 0, 0, w, h);
  const d = g.getImageData(0, 0, w, h), px = d.data, n = w * h;
  const a = new Uint8Array(n), t = new Uint8Array(n), a2 = new Uint8Array(n);
  for (let i = 0; i < n; i++) a[i] = px[i * 4 + 3];
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = y * w + x; t[i] = x === 0 || x === w - 1 ? 0 : Math.min(a[i - 1], a[i], a[i + 1]); }
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = y * w + x; a2[i] = y === 0 || y === h - 1 ? 0 : Math.min(t[i - w], t[i], t[i + w]); }
  const dist = new Uint8Array(n).fill(255), cola = new Int32Array(n);
  let ini = 0, fin = 0;
  for (let i = 0; i < n; i++) if (a2[i] > 8) { dist[i] = 0; cola[fin++] = i; }
  while (ini < fin) {
    const i = cola[ini++], dd = dist[i];
    if (dd >= 48) continue;
    const x = i % w, y = (i / w) | 0;
    for (const j of [x > 0 ? i - 1 : -1, x < w - 1 ? i + 1 : -1, y > 0 ? i - w : -1, y < h - 1 ? i + w : -1]) {
      if (j < 0 || dist[j] !== 255) continue;
      dist[j] = dd + 1; px[j * 4] = px[i * 4]; px[j * 4 + 1] = px[i * 4 + 1]; px[j * 4 + 2] = px[i * 4 + 2];
      cola[fin++] = j;
    }
  }
  let er = 0, eg = 0, eb = 0, en = 0;
  for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) {
    const i = y * w + x;
    if (a2[i] > 200 && (a2[i - 1] < 60 || a2[i + 1] < 60)) { er += px[i * 4]; eg += px[i * 4 + 1]; eb += px[i * 4 + 2]; en++; }
  }
  // el alfa queda lleno: el volumen ya tiene la forma del contorno y los cantos toman el color estirado
  for (let i = 0; i < n; i++) px[i * 4 + 3] = 255;
  g.putImageData(d, 0, 0);
  const canto = en ? new THREE.Color().setRGB(er / en / 255, eg / en / 255, eb / en / 255, THREE.SRGBColorSpace) : new THREE.Color(.8, .3, .5);
  return { canvas: c, alfa: a2, w, h, canto };
}

/* ── el volumen: cada fila de la foto (entre yA y yB) es un anillo ovalado del ancho de esa fila (superelipse) y del
   espesor del frasco. Grupo 0, el frente (la foto); grupo 1, atrás (la foto barrida). Cierra arriba y abajo ── */
function volumen(tx, k, ancho, yA, yB) {
  const { alfa, w } = tx, lleno = (x, y) => alfa[y * w + x] > 128, FILAS = Math.max(8, Math.round((yB - yA) / 6)), N = 72, D = ancho * FONDO;
  const filas = [];
  for (let j = 0; j <= FILAS; j++) {
    const y = Math.round(yA + j * (yB - yA) / FILAS);
    let l = -1, r = -1;
    for (let x = 0; x < w; x++) if (lleno(x, y)) { if (l < 0) l = x; r = x; }
    if (l < 0) continue;
    filas.push({ y: 1 - y * k, x0: (l - w / 2) * k, x1: (r + 1 - w / 2) * k });
  }
  filas.reverse(); // de abajo hacia arriba
  const pos = [], frente = [], atras = [], ex = 2 / 2.6, sg = v => Math.sign(v) * Math.abs(v) ** ex;
  const anillo = f => { const c = (f.x0 + f.x1) / 2, rx = (f.x1 - f.x0) / 2, rz = Math.min(D / 2, rx); for (let i = 0; i < N; i++) { const a = i / N * Math.PI * 2; pos.push(c + rx * sg(Math.sin(a)), f.y, rz * sg(Math.cos(a))); } };
  filas.forEach(anillo);
  for (let j = 0; j < filas.length - 1; j++) for (let i = 0; i < N; i++) {
    const a = j * N + i, b = j * N + (i + 1) % N, c2 = a + N, d2 = b + N;
    (Math.cos((i + .5) / N * Math.PI * 2) > -.05 ? frente : atras).push(a, b, c2, b, d2, c2);
  }
  for (const [f, arriba] of [[filas[0], false], [filas[filas.length - 1], true]]) {
    const base = pos.length / 3; anillo(f); pos.push((f.x0 + f.x1) / 2, f.y, 0); const ctr = base + N;
    for (let i = 0; i < N; i++) { const a = base + i, b = base + (i + 1) % N; if (arriba) frente.push(a, ctr, b); else frente.push(a, b, ctr); }
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  geo.setIndex([...frente, ...atras]);
  geo.addGroup(0, frente.length, 0);
  geo.addGroup(frente.length, atras.length, 1);
  return geo;
}

function texturaSombra() {
  const c = document.createElement('canvas'); c.width = c.height = 256;
  const g = c.getContext('2d');
  const gr = g.createRadialGradient(128, 128, 4, 128, 128, 128);
  gr.addColorStop(0, 'rgba(60,10,40,.85)'); gr.addColorStop(.45, 'rgba(60,10,40,.3)'); gr.addColorStop(1, 'rgba(60,10,40,0)');
  g.fillStyle = gr; g.fillRect(0, 0, 256, 256);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  return t;
}
