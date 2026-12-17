// La lata de 7UP Pink Lemonade Zero en 3D: un único lienzo transparente y fijo sobre la página.
// La forma sale del contorno de la foto del producto (un torno con ese perfil) y la etiqueta es la foto de frente y la de
// dorso desenrolladas sobre el cilindro (assets/fotos/lata-etiqueta.webp). Arriba, la tapa de aluminio con su anilla.
// Dónde está y de qué tamaño lo deciden las anclas del DOM de cada parada (app.js): `ir(rect)` lo hace viajar.
// Para otra campaña, se cambia `armarObjeto()` por el objeto de la marca (una lata, una pelota, una cápsula).
import * as THREE from 'three';
import { RoomEnvironment } from './assets/vendor/RoomEnvironment.js';

const DIST = 20, FOV = 20; // cámara lejana y cerrada: casi sin deformación, el objeto se ve como un packshot

export function crearObjeto(canvas, { reducido = false, guardarCuadro = false } = {}) {
  // guardarCuadro: solo para el PDF (pdf.js), que necesita leer el lienzo después de dibujarlo
  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: 'high-performance', preserveDrawingBuffer: guardarCuadro });
  renderer.setClearColor(0x000000, 0);
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.NeutralToneMapping;

  const escena = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  escena.environment = pmrem.fromScene(new RoomEnvironment(), .04).texture;
  escena.environmentIntensity = .75;
  pmrem.dispose();
  const camara = new THREE.PerspectiveCamera(FOV, 1, 1, 60);
  camara.position.set(0, 0, DIST);
  const clave = new THREE.DirectionalLight('#fff2e2', 2.4);
  clave.position.set(-3, 4, 5);
  const contra = new THREE.DirectionalLight('#dfe6ff', 2.2);
  contra.position.set(4, 2, -4);
  escena.add(clave, contra, new THREE.HemisphereLight('#ffffff', '#6a4060', .5));

  // raíz: posición y escala en pantalla · inclina: el balanceo del viaje · gira: el giro sobre su eje
  const raiz = new THREE.Group(), inclina = new THREE.Group(), gira = new THREE.Group();
  inclina.add(gira); raiz.add(inclina); escena.add(raiz);
  const { tapa, lista } = armarObjeto(gira, { renderer });

  // la sombra de contacto: un degradé que no gira con el objeto
  const sombra = new THREE.Mesh(new THREE.PlaneGeometry(1.15, .32), new THREE.MeshBasicMaterial({ map: texturaSombra(), transparent: true, depthWrite: false, opacity: .55 }));
  sombra.position.set(0, -.5, -.2);
  raiz.add(sombra);

  /* ── estado ── */
  const e = { x: 0, y: 0, s: 1, giro: 0, vel: 0, auto: .5, sacude: 0, incl: 0, inclZ: 0, alza: 0, tapa: 0, visible: 1, sombra: 1 };
  let arrastrando = false, sobre = false;
  const alPx = () => 2 * DIST * Math.tan(THREE.MathUtils.degToRad(FOV / 2)) / innerHeight; // unidades por píxel
  // de un rectángulo de la pantalla a la posición y la escala del objeto (el alto del objeto = el alto del rect)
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
    return rayo.intersectObject(gira, true).length > 0;
  }

  let antes = performance.now() / 1000;
  function cuadro() {
    const t = performance.now() / 1000, dt = Math.min(.05, t - antes);
    antes = t;
    // el giro: el arrastre deja inercia que se apaga y vuelve al giro lento de siempre
    if (!arrastrando) e.vel += (e.auto - e.vel) * (1 - Math.exp(-dt * 1.6));
    if (!reducido || arrastrando) e.giro += e.vel * dt;
    gira.rotation.y = e.giro;
    const flota = reducido ? 0 : Math.sin(t * 1.3) * .012;
    raiz.position.set(e.x, e.y + (e.alza + flota + (sobre ? .025 : 0)) * e.s, 0);
    raiz.scale.setScalar(e.s);
    raiz.visible = e.visible > .01;
    inclina.rotation.set(-.06 + e.incl, 0, e.inclZ + (e.sacude ? Math.sin(t * 70) * e.sacude * .07 : 0));
    tapa.rotation.x = -e.tapa * 1.1;
    sombra.material.opacity = .5 * e.sombra * e.visible / (1 + e.alza * 4);
    sombra.scale.setScalar(1 + e.alza * .8);
    renderer.render(escena, camara);
  }
  let viva = true;
  (function bucle() { if (viva && !document.hidden) cuadro(); requestAnimationFrame(bucle); })();

  return {
    estado: e, tocado, renderer, listas: lista,
    // pantalla del objeto (para los destellos y la carga)
    rectPantalla() { const k = alPx(); return { cx: innerWidth / 2 + e.x / k, cy: innerHeight / 2 - e.y / k, alto: e.s / k }; },
    poner(r) { Object.assign(e, desdeRect(r)); },
    // el viaje: en arco, con un balanceo hacia donde va y un par de vueltas de más; llega asentado
    ir(r, { dur = 1.5, arco = .5, vueltas = 1, demora = 0 } = {}) {
      const d = desdeRect(r);
      if (reducido) { Object.assign(e, d); return gsap.timeline(); }
      const dx = d.x - e.x;
      const tl = gsap.timeline({ delay: demora });
      tl.to(e, { x: d.x, s: d.s, duration: dur, ease: 'power3.inOut' }, 0)
        .to(e, { y: d.y, duration: dur, ease: 'power2.inOut' }, 0)
        .to(e, { alza: arco, duration: dur * .45, ease: 'power2.out' }, 0)
        .to(e, { alza: 0, duration: dur * .55, ease: 'bounce.out' }, dur * .45)
        .to(e, { inclZ: -Math.sign(dx) * .18, duration: dur * .35, ease: 'sine.out' }, 0)
        .to(e, { inclZ: 0, duration: dur * .65, ease: 'elastic.out(1, .5)' }, dur * .35)
        .to(e, { giro: e.giro + Math.PI * 2 * vueltas * (dx >= 0 ? 1 : -1), duration: dur, ease: 'power2.inOut' }, 0);
      return tl;
    },
    sobre(v) { sobre = v; },
    arrastrar(dxPx) { arrastrando = true; const k = alPx(); const d = dxPx * k / Math.max(e.s * .3, .01); e.giro += d; e.vel = d * 60; },
    soltar(vel) { arrastrando = false; e.vel = THREE.MathUtils.clamp(vel, -24, 24); },
    // abrir: la lata se agita, salta y la anilla se levanta
    destapar() {
      return gsap.timeline()
        .to(e, { sacude: 1, duration: .1 }).to(e, { sacude: 0, duration: .5, ease: 'power2.in' })
        .to(e, { alza: .14, duration: .22, ease: 'power2.out' }, .1).to(e, { alza: 0, duration: .7, ease: 'bounce.out' }, .32)
        .to(e, { tapa: 1, duration: .25, ease: 'power3.out' }, .3).to(e, { tapa: 0, duration: .9, ease: 'elastic.out(1, .45)' }, 1.1);
    },
    apagar() { viva = false; },
  };
}

/* ── la lata: un torno con el perfil de la foto, la etiqueta desenrollada y la tapa de aluminio ── */
// perfil: [radio, alto] de abajo hacia arriba, con alto 1 y centrado (sale de la silueta de la foto del frente)
const PERFIL = [[0.2224, -0.5], [0.22796, -0.48876], [0.23828, -0.47753], [0.25616, -0.46629], [0.27244, -0.45506], [0.27998, -0.44382], [0.28316, -0.43258], [0.28356, -0.42135], [0.28356, -0.41011], [0.28396, -0.39888], [0.28435, -0.38764], [0.28396, -0.3764], [0.28396, -0.36517], [0.28356, -0.35393], [0.28356, -0.3427], [0.28356, -0.33146], [0.28435, -0.32022], [0.28435, -0.30899], [0.28356, -0.29775], [0.28396, -0.28652], [0.28396, -0.27528], [0.28396, -0.26404], [0.28396, -0.25281], [0.28396, -0.24157], [0.28356, -0.23034], [0.28435, -0.2191], [0.28396, -0.20787], [0.28435, -0.19663], [0.28396, -0.18539], [0.28435, -0.17416], [0.28396, -0.16292], [0.28396, -0.15169], [0.28396, -0.14045], [0.28396, -0.12921], [0.28396, -0.11798], [0.28435, -0.10674], [0.28435, -0.09551], [0.28396, -0.08427], [0.28435, -0.07303], [0.28396, -0.0618], [0.28356, -0.05056], [0.28435, -0.03933], [0.28435, -0.02809], [0.28435, -0.01685], [0.28396, -0.00562], [0.28435, 0.00562], [0.28435, 0.01685], [0.28435, 0.02809], [0.28435, 0.03933], [0.28396, 0.05056], [0.28435, 0.0618], [0.28435, 0.07303], [0.28435, 0.08427], [0.28435, 0.09551], [0.28435, 0.10674], [0.28435, 0.11798], [0.28396, 0.12921], [0.28435, 0.14045], [0.28435, 0.15169], [0.28435, 0.16292], [0.28475, 0.17416], [0.28435, 0.18539], [0.28435, 0.19663], [0.28435, 0.20787], [0.28435, 0.2191], [0.28435, 0.23034], [0.28475, 0.24157], [0.28435, 0.25281], [0.28396, 0.26404], [0.28435, 0.27528], [0.28435, 0.28652], [0.28435, 0.29775], [0.28475, 0.30899], [0.28435, 0.32022], [0.28435, 0.33146], [0.28316, 0.3427], [0.27998, 0.35393], [0.27482, 0.36517], [0.26926, 0.3764], [0.26211, 0.38764], [0.25496, 0.39888], [0.2498, 0.41011], [0.24226, 0.42135], [0.2359, 0.43258], [0.23114, 0.44382], [0.22836, 0.45506], [0.22796, 0.46629], [0.23471, 0.47753], [0.23511, 0.48876], [0.2228, 0.5]];
function armarObjeto(g, { renderer }) {
  const pts = [new THREE.Vector2(0, -.5), ...PERFIL.map(([r, y]) => new THREE.Vector2(r, y)), new THREE.Vector2(0, .5)];
  const geo = new THREE.LatheGeometry(pts, 128);
  // la etiqueta se pega por altura (v = alto), no por largo del perfil, para que no se deforme en los cuellos
  const uv = geo.attributes.uv, pos = geo.attributes.position;
  for (let k = 0; k < uv.count; k++) uv.setY(k, pos.getY(k) + .5);
  geo.computeVertexNormals();
  const lista = new Promise(listo => {
    const tex = new THREE.TextureLoader().load('assets/fotos/lata-etiqueta.webp', () => listo(), undefined, () => listo());
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = renderer.capabilities.getMaxAnisotropy();
    tex.wrapS = THREE.RepeatWrapping;
    // la foto ya trae su luz: el material suma solo un brillo de aluminio barnizado
    const cuerpo = new THREE.Mesh(geo, new THREE.MeshPhysicalMaterial({ map: tex, color: '#8a8a8a', emissive: '#ffffff', emissiveMap: tex, emissiveIntensity: .62, roughness: .42, metalness: 0, clearcoat: .5, clearcoatRoughness: .22, envMapIntensity: .35 }));
    g.add(cuerpo);
  });
  // la tapa de aluminio, apenas hundida bajo el borde, con su anilla
  const alu = new THREE.MeshPhysicalMaterial({ color: '#d9dce1', metalness: 1, roughness: .28, clearcoat: .4 });
  const rTapa = PERFIL[PERFIL.length - 1][0];
  const disco = new THREE.Mesh(new THREE.CylinderGeometry(rTapa * .96, rTapa * .96, .004, 96), alu);
  disco.position.y = .494;
  const borde = new THREE.Mesh(new THREE.TorusGeometry(rTapa * .97, .007, 12, 96), alu);
  borde.rotation.x = Math.PI / 2; borde.position.y = .5;
  g.add(disco, borde);
  const tapa = new THREE.Group();
  const forma = new THREE.Shape();
  forma.absellipse(0, 0, .05, .032, 0, Math.PI * 2);
  forma.holes.push(Object.assign(new THREE.Path(), {}).absellipse(0, -.006, .028, .015, 0, Math.PI * 2));
  const anilla = new THREE.Mesh(new THREE.ExtrudeGeometry(forma, { depth: .004, bevelEnabled: false }), alu);
  anilla.rotation.x = -Math.PI / 2;
  anilla.position.set(0, 0, .045);
  tapa.add(anilla);
  tapa.position.set(0, .499, 0);
  g.add(tapa);
  return { tapa, lista };
}

function texturaSombra() {
  // un círculo difuso; el plano achatado lo vuelve una elipse
  const c = document.createElement('canvas');
  c.width = c.height = 256;
  const g = c.getContext('2d');
  const gr = g.createRadialGradient(128, 128, 6, 128, 128, 128);
  gr.addColorStop(0, 'rgba(30,20,50,.9)');
  gr.addColorStop(.4, 'rgba(30,20,50,.32)');
  gr.addColorStop(1, 'rgba(30,20,50,0)');
  g.fillStyle = gr; g.fillRect(0, 0, 256, 256);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}
