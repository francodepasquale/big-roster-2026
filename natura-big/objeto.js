// Los productos de Natura en 3D: un único lienzo transparente y fijo sobre la página (el patrón de la pelota de
// Pelao Khe × Red Bull). La página es plana (la revista, en HTML y CSS); acá viven solo los productos.
// Hay uno por línea (Tododia, Ekos, Chronos, Una, Kaiak, Essencial y Aura), armados con producto.js desde sus packshots, y se ve uno por vez:
// `mostrar(slug)` cambia de producto con un giro corto. Dónde está y de qué tamaño lo deciden las anclas del DOM
// de cada parada (app.js): `ir(rect)` lo hace viajar en arco.
// La foto va proyectada de frente: de atrás se leería espejada. Por eso el producto nunca da la vuelta entera:
// se balancea, se puede agarrar y girar, y un resorte lo trae siempre de frente.
import * as THREE from 'three';
import { RoomEnvironment } from './assets/vendor/RoomEnvironment.js';
import { cargarImagen, prepararProducto, FORMAS } from './producto.js';

const DIST = 20, FOV = 20; // cámara lejana y cerrada: casi sin deformación, el producto se ve como un packshot
const TOPE = 1.05;         // el giro máximo (radianes) antes de que se vea el costado de atrás

export async function crearObjeto(canvas, { productos, inicial, reducido = false, guardarCuadro = false, alCargar = () => {} }) {
  // guardarCuadro: solo para el PDF (pdf.js), que necesita leer el lienzo después de dibujarlo
  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: 'high-performance', preserveDrawingBuffer: guardarCuadro });
  renderer.setClearColor(0x000000, 0);
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.NeutralToneMapping;

  const escena = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  escena.environment = pmrem.fromScene(new RoomEnvironment(), .04).texture;
  escena.environmentIntensity = .7;
  pmrem.dispose();
  const camara = new THREE.PerspectiveCamera(FOV, 1, 1, 60);
  camara.position.set(0, 0, DIST);
  // luz cálida de papel: clave desde arriba a la izquierda y un contraluz que separa el borde del fondo claro
  const clave = new THREE.DirectionalLight('#fff1e6', 1.6);
  clave.position.set(-3, 4, 5);
  const contra = new THREE.DirectionalLight('#ffe2d2', 2.4);
  contra.position.set(3.5, 2, -4);
  escena.add(clave, contra, new THREE.HemisphereLight('#ffffff', '#7a5040', .45));

  // raíz: posición y escala en pantalla · inclina: el balanceo del viaje · gira: el giro sobre su eje
  const raiz = new THREE.Group(), inclina = new THREE.Group(), gira = new THREE.Group();
  inclina.add(gira); raiz.add(inclina); escena.add(raiz);

  // los cuatro productos, normalizados a 1 de alto y apoyados en y = -.5 (el ancla manda el tamaño)
  const piezas = {};
  const anis = renderer.capabilities.getMaxAnisotropy();
  const slugs = Object.keys(productos);
  let hechos = 0;
  await Promise.all(slugs.map(async slug => {
    const img = await cargarImagen(productos[slug]);
    const p = prepararProducto(img, { maxTextura: 1024, anisotropia: anis, forma: FORMAS[slug] });
    const g = p.nuevo(), cont = new THREE.Group();
    // los anchos (Aura Alba) se achican para no pasar de .66 de ancho: todos se ven del mismo peso
    const k = Math.min(1, .66 / (p.ancho / p.alto));
    g.scale.setScalar(k / p.alto);
    g.position.y = -.5;
    cont.add(g);
    cont.visible = false;
    cont.userData = { ancho: k * p.ancho / p.alto };
    gira.add(cont);
    piezas[slug] = cont;
    alCargar(++hechos / slugs.length);
  }));

  // la sombra de contacto: un degradé que no gira con el producto
  const sombra = new THREE.Mesh(new THREE.PlaneGeometry(1, .26), new THREE.MeshBasicMaterial({ map: texturaSombra(), transparent: true, depthWrite: false, opacity: .5 }));
  sombra.position.set(0, -.5, -.3);
  raiz.add(sombra);

  /* ── estado ── */
  const e = { x: 0, y: 0, s: 1, giro: 0, vel: 0, auto: .32, incl: 0, inclZ: 0, alza: 0, visible: 1, cambio: 1 };
  let actual = inicial || slugs[0];
  piezas[actual].visible = true;
  let arrastrando = false, sobre = false;
  const alPx = () => 2 * DIST * Math.tan(THREE.MathUtils.degToRad(FOV / 2)) / innerHeight; // unidades por píxel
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
  function tocado(x, y) {
    p.set(x / innerWidth * 2 - 1, -(y / innerHeight) * 2 + 1);
    rayo.setFromCamera(p, camara);
    return rayo.intersectObject(piezas[actual], true).length > 0;
  }

  let antes = performance.now() / 1000;
  function cuadro() {
    const t = performance.now() / 1000, dt = Math.min(.05, t - antes);
    antes = t;
    // el giro: un resorte que lo trae de frente, más un balanceo lento. Lo que deja el arrastre se apaga solo
    if (!arrastrando) {
      const meta = reducido ? 0 : Math.sin(t * .55) * e.auto;
      e.vel += ((meta - e.giro) * 9 - e.vel * 4.2) * dt;
      e.giro += e.vel * dt;
    }
    e.giro = THREE.MathUtils.clamp(e.giro, -TOPE, TOPE);
    gira.rotation.y = e.giro;
    const flota = reducido ? 0 : Math.sin(t * 1.3) * .012;
    raiz.position.set(e.x, e.y + (e.alza + flota + (sobre ? .02 : 0)) * e.s, 0);
    raiz.scale.setScalar(e.s);
    raiz.visible = e.visible > .01;
    inclina.rotation.set(-.04 + e.incl, 0, e.inclZ);
    // el cambio de producto: el que se va se achica, el que llega crece desde la base
    piezas[actual].scale.setScalar(Math.max(.001, e.cambio));
    sombra.material.opacity = .46 * e.visible * (.4 + .6 * e.cambio) / (1 + e.alza * 4);
    sombra.scale.set((piezas[actual].userData.ancho * 1.7 + .25) * (1 + e.alza * .8), 1, 1);
    renderer.render(escena, camara);
  }
  let viva = true;
  (function bucle() { if (viva && !document.hidden) cuadro(); requestAnimationFrame(bucle); })();

  return {
    estado: e, tocado, renderer,
    get actual() { return actual; },
    ancho() { return piezas[actual].userData.ancho; }, // el ancho del producto que se ve, con el alto = 1
    rectPantalla() { const k = alPx(); return { cx: innerWidth / 2 + e.x / k, cy: innerHeight / 2 - e.y / k, alto: e.s / k }; },
    poner(r) { Object.assign(e, desdeRect(r)); },
    // el viaje: en arco, con un balanceo hacia donde va y un medio giro que vuelve; llega asentado
    ir(r, { dur = 1.4, arco = .4, demora = 0 } = {}) {
      const d = desdeRect(r);
      if (reducido) { Object.assign(e, d); return gsap.timeline(); }
      const dx = d.x - e.x, lado = dx >= 0 ? 1 : -1;
      const tl = gsap.timeline({ delay: demora });
      tl.to(e, { x: d.x, s: d.s, duration: dur, ease: 'power3.inOut' }, 0)
        .to(e, { y: d.y, duration: dur, ease: 'power2.inOut' }, 0)
        .to(e, { alza: arco, duration: dur * .45, ease: 'power2.out' }, 0)
        .to(e, { alza: 0, duration: dur * .55, ease: 'bounce.out' }, dur * .45)
        .to(e, { inclZ: -lado * .16, duration: dur * .35, ease: 'sine.out' }, 0)
        .to(e, { inclZ: 0, duration: dur * .65, ease: 'elastic.out(1, .5)' }, dur * .35);
      e.vel += lado * 5; // un empujón: gira hacia donde va y el resorte lo trae de frente
      return tl;
    },
    // cambia de producto con un giro corto: el que se va se achica, el que llega crece con rebote
    mostrar(slug, { dur = .7 } = {}) {
      if (!piezas[slug] || slug === actual) return gsap.timeline();
      if (reducido) { piezas[actual].visible = false; actual = slug; piezas[slug].visible = true; e.cambio = 1; return gsap.timeline(); }
      const tl = gsap.timeline();
      tl.to(e, { cambio: 0, duration: dur * .38, ease: 'power2.in', onComplete: () => {
        piezas[actual].visible = false; piezas[actual].scale.setScalar(1);
        actual = slug; piezas[slug].visible = true; e.vel -= 7;
      } }).to(e, { cambio: 1, duration: dur * .62 + .3, ease: 'back.out(2.2)' });
      return tl;
    },
    sobre(v) { sobre = v; },
    arrastrar(dxPx) { arrastrando = true; const k = alPx(); const d = dxPx * k / Math.max(e.s * .35, .01); e.giro += d; e.vel = d * 60; },
    soltar(vel) { arrastrando = false; e.vel = THREE.MathUtils.clamp(vel, -14, 14); },
    // saltar: el gesto de la portada y del toque. Sube, gira hacia un lado y cae con rebote
    saltar() {
      if (reducido) return gsap.timeline();
      e.vel += 9;
      return gsap.timeline().to(e, { alza: .22, duration: .26, ease: 'power2.out' }).to(e, { alza: 0, duration: .7, ease: 'bounce.out' });
    },
    apagar() { viva = false; },
  };
}

function texturaSombra() {
  // un círculo difuso; el plano achatado lo vuelve una elipse. Marrón de la tinta, no negro: el papel es cálido
  const c = document.createElement('canvas');
  c.width = c.height = 256;
  const g = c.getContext('2d');
  const gr = g.createRadialGradient(128, 128, 6, 128, 128, 128);
  gr.addColorStop(0, 'rgba(60,30,20,.9)');
  gr.addColorStop(.4, 'rgba(60,30,20,.3)');
  gr.addColorStop(1, 'rgba(60,30,20,0)');
  g.fillStyle = gr; g.fillRect(0, 0, 256, 256);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}
