// El objeto protagonista en 3D: la cruz de Cruz de Malta, como un pin esmaltado. Un único lienzo transparente y
// fijo sobre la página plana (el patrón de la pelota de Pelao Khe × Red Bull): la cruz recorre el deck entre las
// anclas del DOM de cada parada, se agarra y se gira con inercia. En el mapa, además, tres cruces chicas marcan
// las playas (`marcas`), como pines.
// La forma sale de cruz.js (trazada sobre el logo); el monograma MC del centro se dibuja en un lienzo.
import * as THREE from 'three';
import { RoomEnvironment } from './assets/vendor/RoomEnvironment.js';
import { recorrer, ARO, ARO_MC } from './cruz.js';

const DIST = 20, FOV = 20; // cámara lejana y cerrada: casi sin deformación, como un packshot
const VUELTA = Math.PI * 2;

export function crearObjeto(canvas, { color = '#be1a32', hondo = '#8c1222', reducido = false, guardarCuadro = false } = {}) {
  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: 'high-performance', preserveDrawingBuffer: guardarCuadro });
  renderer.setClearColor(0x000000, 0);
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.NeutralToneMapping;

  const escena = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  escena.environment = pmrem.fromScene(new RoomEnvironment(), .04).texture;
  escena.environmentIntensity = .8;
  pmrem.dispose();
  const camara = new THREE.PerspectiveCamera(FOV, 1, 1, 60);
  camara.position.set(0, 0, DIST);
  const clave = new THREE.DirectionalLight('#fff4e4', 2.6);
  clave.position.set(-3, 4, 6);
  const contra = new THREE.DirectionalLight('#dcecff', 2.4);
  contra.position.set(4, 2, -5);
  escena.add(clave, contra, new THREE.HemisphereLight('#ffffff', '#7a5a3a', .55));

  const materiales = crearMateriales({ color, hondo, renderer });
  const geo = geometriaCruz();

  // raíz: posición y escala en pantalla · inclina: el balanceo del viaje · gira: el giro sobre su eje
  const raiz = new THREE.Group(), inclina = new THREE.Group(), gira = new THREE.Group();
  inclina.add(gira); raiz.add(inclina); escena.add(raiz);
  gira.add(armarCruz(geo, materiales));

  const sombra = new THREE.Mesh(new THREE.PlaneGeometry(1.05, .26), new THREE.MeshBasicMaterial({ map: texturaSombra(), transparent: true, depthWrite: false, opacity: .5 }));
  sombra.position.set(0, -.56, -.3);
  raiz.add(sombra);

  /* ── las marcas del mapa: tres cruces chicas, quietas y de frente, que giran apenas ── */
  const marcas = [0, 1, 2].map(i => {
    const g = new THREE.Group(), cruz = armarCruz(geo, materiales);
    const s = new THREE.Mesh(sombra.geometry, sombra.material.clone());
    s.position.set(0, -.56, -.3);
    g.add(cruz, s);
    g.visible = false;
    escena.add(g);
    return { g, cruz, s, x: 0, y: 0, k: 0, ver: 0, f: i * 1.7 };
  });

  /* ── estado ── */
  // giro: la cruz siempre vuelve de frente (un resorte hacia la vuelta entera más cercana), con un vaivén suave encima
  const e = { x: 0, y: 0, s: 1, giro: 0, vel: 0, incl: 0, inclZ: 0, alza: 0, salto: 0, visible: 1, viaje: 0 };
  let arrastrando = false, sobre = false, saltando = null, alzaSobre = 0;
  const alPx = () => 2 * DIST * Math.tan(THREE.MathUtils.degToRad(FOV / 2)) / innerHeight;
  // de un rectángulo de la pantalla a la posición y la escala (el alto de la cruz = el alto del rect)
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
  // ¿el puntero está sobre la cruz? Un círculo estable alrededor de su centro (no el rayo contra la malla: entre los
  // brazos hay huecos y el hover se prendía y apagaba al pasar, y la cruz saltaba). Ya adentro, el círculo crece un
  // poco para que no titile en el borde.
  function tocado(x, y) {
    if (e.visible < .01) return false;
    const k = alPx(), cx = innerWidth / 2 + e.x / k, cy = innerHeight / 2 - e.y / k, r = e.s / k * (sobre ? .52 : .44);
    return Math.hypot(x - cx, y - cy) < r;
  }
  void rayo; void p;

  let antes = performance.now() / 1000;
  function cuadro() {
    const t = performance.now() / 1000, dt = Math.min(.05, t - antes);
    antes = t;
    // suelta, la cruz gira libre y se frena por rozamiento; cuando ya va lenta, un resorte amortiguado (sin rebote)
    // la deja de frente en la vuelta entera más cercana
    if (!arrastrando && !e.viaje) {
      if (Math.abs(e.vel) > 2.2) e.vel *= Math.exp(-dt * 2.2);
      else {
        const frente = Math.round(e.giro / VUELTA) * VUELTA;
        e.vel += ((frente - e.giro) * 16 - e.vel * 8) * dt;
      }
      e.giro += e.vel * dt;
    }
    gira.rotation.y = e.giro + e.salto * VUELTA + (reducido ? 0 : Math.sin(t * .7) * .3);
    const flota = reducido ? 0 : Math.sin(t * 1.3) * .014;
    // el hover levanta la cruz apenas y con suavidad (antes saltaba de golpe)
    alzaSobre += ((sobre ? 1 : 0) - alzaSobre) * (1 - Math.exp(-dt * (reducido ? 60 : 7)));
    raiz.position.set(e.x, e.y + (e.alza + flota + alzaSobre * .02) * e.s, 0);
    raiz.scale.setScalar(e.s);
    raiz.visible = e.visible > .01;
    inclina.rotation.set(-.08 + e.incl, 0, e.inclZ);
    sombra.material.opacity = .45 * e.visible / (1 + e.alza * 4);
    sombra.scale.setScalar(1 + e.alza * .8);
    for (const m of marcas) {
      m.g.visible = m.ver > .01;
      if (!m.g.visible) continue;
      m.g.position.set(m.x, m.y + (reducido ? 0 : Math.sin(t * 1.6 + m.f) * .02 * m.k), 0);
      m.g.scale.setScalar(m.k * m.ver);
      m.cruz.rotation.y = reducido ? .5 : .5 + Math.sin(t * .7 + m.f) * .5;
      m.s.material.opacity = .4 * m.ver;
    }
    renderer.render(escena, camara);
  }
  let viva = true;
  (function bucle() { if (viva && !document.hidden) cuadro(); requestAnimationFrame(bucle); })();

  return {
    estado: e, tocado, renderer,
    rectPantalla() { const k = alPx(); return { cx: innerWidth / 2 + e.x / k, cy: innerHeight / 2 - e.y / k, alto: e.s / k }; },
    poner(r) { Object.assign(e, desdeRect(r)); },
    // el viaje: en arco, con un balanceo hacia donde va y vueltas de más; llega asentado
    ir(r, { dur = 1.5, arco = .5, vueltas = 1, demora = 0 } = {}) {
      const d = desdeRect(r);
      if (reducido) { Object.assign(e, d); return gsap.timeline(); }
      const dx = d.x - e.x;
      if (saltando) { saltando.kill(); saltando = null; e.salto = 0; }
      arrastrando = false;
      const tl = gsap.timeline({ delay: demora, onStart: () => { e.viaje = 1; e.vel = 0; }, onComplete: () => { e.viaje = 0; } });
      const giro0 = Math.round(e.giro / VUELTA) * VUELTA;
      tl.to(e, { x: d.x, s: d.s, duration: dur, ease: 'power3.inOut' }, 0)
        .to(e, { y: d.y, duration: dur, ease: 'power2.inOut' }, 0)
        .to(e, { alza: arco, duration: dur * .45, ease: 'power2.out' }, 0)
        .to(e, { alza: 0, duration: dur * .55, ease: 'bounce.out' }, dur * .45)
        .to(e, { inclZ: -Math.sign(dx) * .18, duration: dur * .35, ease: 'sine.out' }, 0)
        .to(e, { inclZ: 0, duration: dur * .65, ease: 'elastic.out(1, .5)' }, dur * .35)
        .to(e, { giro: giro0 + VUELTA * vueltas * (dx >= 0 ? 1 : -1), duration: dur, ease: 'power2.inOut' }, 0);
      return tl;
    },
    sobre(v) { sobre = v; },
    // mientras viaja o salta no se agarra (si no, el arrastre y la animación se pisan y la cruz tiembla)
    ocupada: () => !!e.viaje || !!saltando,
    arrastrar(dxPx) { arrastrando = true; const k = alPx(); const d = dxPx * k / Math.max(e.s * .3, .01); e.giro += d; e.vel = 0; },
    soltar(vel) { arrastrando = false; e.vel = THREE.MathUtils.clamp(vel, -14, 14); },
    // el toque: la cruz salta en el lugar y da una vuelta entera sobre su eje, como una moneda; cae de frente
    saltar() {
      if (reducido || saltando || e.viaje) return null;
      saltando = gsap.timeline({ onComplete: () => { e.salto = 0; saltando = null; } })
        .set(e, { salto: 0, vel: 0 })
        .to(e, { alza: .28, duration: .32, ease: 'power2.out' })
        .to(e, { salto: 1, duration: .7, ease: 'power2.inOut' }, 0)
        .to(e, { alza: 0, duration: .5, ease: 'bounce.out' }, .32);
      return saltando;
    },
    // las cruces chicas del mapa: rects en pantalla (o null para esconderlas)
    marcas(rects, { demora = 0 } = {}) {
      const k = alPx();
      marcas.forEach((m, i) => {
        const r = rects?.[i];
        if (!r) { gsap.to(m, { ver: 0, duration: reducido ? 0 : .3, ease: 'power2.in', overwrite: true }); return; }
        const d = desdeRect(r);
        if (m.ver < .01) Object.assign(m, { x: d.x, y: d.y, k: d.s });
        gsap.to(m, { x: d.x, y: d.y, k: d.s, ver: 1, duration: reducido ? 0 : .7, delay: reducido ? 0 : demora + i * .12, ease: 'back.out(2.2)', overwrite: true });
      });
      void k;
    },
    apagar() { viva = false; },
  };
}

/* ── la cruz: la forma extruida con bisel, el aro del centro en relieve y el monograma ── */
function geometriaCruz() {
  const forma = new THREE.Shape();
  recorrer({
    mover: ([x, y]) => forma.moveTo(x, y),
    linea: ([x, y]) => forma.lineTo(x, y),
    cuadratica: ([cx, cy], [x, y]) => forma.quadraticCurveTo(cx, cy, x, y),
    cubica: ([ax, ay], [bx, by], [x, y]) => forma.bezierCurveTo(ax, ay, bx, by, x, y),
  });
  const prof = .11;
  const g = new THREE.ExtrudeGeometry(forma, { depth: prof, bevelEnabled: true, bevelThickness: .035, bevelSize: .022, bevelSegments: 8, curveSegments: 28 });
  g.translate(0, 0, -prof / 2);
  g.computeVertexNormals();
  // mide 2 de alto: se lleva a 1 para que el ancla del DOM mande el tamaño
  g.scale(.5, .5, .5);
  const aro = new THREE.TorusGeometry(ARO * .5, .011, 14, 120);
  return { cruz: g, aro, cara: .5 * (prof / 2 + .035) };
}
function armarCruz(geo, mat) {
  const g = new THREE.Group();
  g.add(new THREE.Mesh(geo.cruz, mat.esmalte));
  for (const lado of [1, -1]) {
    const aro = new THREE.Mesh(geo.aro, mat.relieve);
    aro.position.z = lado * (geo.cara + .002);
    g.add(aro);
    const mc = new THREE.Mesh(new THREE.CircleGeometry(ARO_MC * .5 * 1.25, 64), mat.monograma);
    mc.position.z = lado * (geo.cara + .004);
    if (lado < 0) mc.rotation.y = Math.PI; // del lado de atrás también se lee derecho
    g.add(mc);
  }
  return g;
}
function crearMateriales({ color, hondo, renderer }) {
  const esmalte = new THREE.MeshPhysicalMaterial({ color, roughness: .3, metalness: 0, clearcoat: 1, clearcoatRoughness: .14, sheen: .25, sheenColor: new THREE.Color('#ffd9d9') });
  const relieve = new THREE.MeshPhysicalMaterial({ color: hondo, roughness: .36, clearcoat: .8, clearcoatRoughness: .2 });
  // el monograma MC: líneas del rojo hondo sobre transparente, como en el logo
  const c = document.createElement('canvas');
  c.width = c.height = 512;
  const x = c.getContext('2d');
  x.strokeStyle = hondo; x.lineCap = 'butt'; x.lineJoin = 'miter';
  const R = 256 / 1.25; // el círculo del monograma dentro del disco
  x.lineWidth = 18;
  x.beginPath(); x.arc(256, 256, R - 9, 0, Math.PI * 2); x.stroke();
  // la C: un arco abierto a la derecha
  x.lineWidth = 16;
  x.beginPath(); x.arc(256, 256, R * .78, Math.PI * .2, Math.PI * 1.8, false); x.stroke();
  // la M
  x.lineWidth = 15;
  x.beginPath();
  x.moveTo(256 - R * .5, 256 + R * .58); x.lineTo(256 - R * .5, 256 - R * .62);
  x.lineTo(256, 256 + R * .24); x.lineTo(256 + R * .5, 256 - R * .62); x.lineTo(256 + R * .5, 256 + R * .58);
  x.stroke();
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = renderer.capabilities.getMaxAnisotropy();
  const monograma = new THREE.MeshPhysicalMaterial({ map: tex, transparent: true, roughness: .38, clearcoat: .7, depthWrite: false });
  return { esmalte, relieve, monograma };
}

function texturaSombra() {
  const c = document.createElement('canvas');
  c.width = c.height = 256;
  const g = c.getContext('2d');
  const gr = g.createRadialGradient(128, 128, 6, 128, 128, 128);
  gr.addColorStop(0, 'rgba(60,30,20,.85)');
  gr.addColorStop(.4, 'rgba(60,30,20,.3)');
  gr.addColorStop(1, 'rgba(60,30,20,0)');
  g.fillStyle = gr; g.fillRect(0, 0, 256, 256);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}
