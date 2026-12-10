// La mancuerna de Swiss Medical en 3D: un único lienzo transparente y fijo sobre la página plana.
// Mancuerna hexagonal de goma roja (el rojo Swiss), mango cromado con moleteado, collares pulidos y, en cada cara de
// afuera, los cuatro cuadrados del logo en relieve blanco. Mide 1 de alto (de cara plana a cara plana del hexágono)
// y ≈2,1 de largo, centrada en el origen: el alto del ancla del DOM manda el tamaño.
// API (la de la base): poner, ir, destapar (acá: levantarla y dejarla caer con peso), arrastrar, soltar, sobre, tocado.
import * as THREE from 'three';
import { RoomEnvironment } from './assets/vendor/RoomEnvironment.js';
import { RoundedBoxGeometry } from './assets/vendor/RoundedBoxGeometry.js';

const DIST = 20, FOV = 20;
export const LARGO = 2.1; // el ancho de la mancuerna en «altos» (las anclas del CSS usan la misma proporción)

export function crearObjeto(canvas, { color = '#c80032', reducido = false, guardarCuadro = false } = {}) {
  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: 'high-performance', preserveDrawingBuffer: guardarCuadro });
  renderer.setClearColor(0x000000, 0);
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.NeutralToneMapping;

  const escena = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  escena.environment = pmrem.fromScene(new RoomEnvironment(), .04).texture;
  escena.environmentIntensity = .85;
  pmrem.dispose();
  const camara = new THREE.PerspectiveCamera(FOV, 1, 1, 60);
  camara.position.set(0, 0, DIST);
  const clave = new THREE.DirectionalLight('#fff4ec', 2.1);
  clave.position.set(-3, 5, 5);
  const contra = new THREE.DirectionalLight('#ffe3ea', 2.4);
  contra.position.set(4, 3, -4);
  escena.add(clave, contra, new THREE.HemisphereLight('#ffffff', '#5a2a35', .55));

  // raíz: posición y escala · inclina: el balanceo del viaje y la mirada desde arriba · gira: el giro sobre su eje
  const raiz = new THREE.Group(), inclina = new THREE.Group(), gira = new THREE.Group();
  inclina.add(gira); raiz.add(inclina); escena.add(raiz);
  const cuerpo = new THREE.Group(); // la mancuerna (se achica cuando aparece el logo)
  gira.add(cuerpo);
  const piezas = armarMancuerna(cuerpo, { color, renderer });
  // el logo de Swiss Medical en 3D (10/12): en «Por qué Swiss» la mancuerna se vuelve el logo, para que no sea
  // siempre el mismo objeto con el mismo movimiento. Va en la raíz, sin la mirada desde arriba: de frente
  const logoSwiss = armarLogoSwiss(color);
  logoSwiss.visible = false;
  raiz.add(logoSwiss);
  piezas.push(...logoSwiss.children);

  // la sombra de contacto: en el piso de la mancuerna (gira con ella, así se acorta cuando queda de punta)
  const sombra = new THREE.Mesh(new THREE.PlaneGeometry(LARGO * 1.12, 1.25), new THREE.MeshBasicMaterial({ map: texturaSombra(), transparent: true, depthWrite: false, opacity: .5 }));
  sombra.rotation.x = -Math.PI / 2;
  sombra.position.y = -.5;
  sombra.raycast = () => {};
  sombra.renderOrder = -1;
  gira.add(sombra);

  // la colchoneta de Swiss Medical: los cuatro cuadrados del logo, blancos y mullidos, con la cruz entre ellos.
  // Aparece en «Entra Swiss» y ataja la mancuerna; desde ahí queda debajo («estás cubierto»). No gira con la mancuerna.
  const colchon = armarColchon();
  colchon.position.y = -.5;
  inclina.add(colchon);

  // reps: amplitud de las repeticiones (la técnica) · cae: la pose del imprevisto (se resbala y queda torcida)
  // colchon: 0 a 1, la colchoneta debajo
  const e = { x: 0, y: 0, s: 1, giro: -.5, vel: 0, auto: .3, incl: 0, inclZ: 0, alza: 0, rodar: 0, visible: 1, reps: 0, cae: 0, colchon: 0, forma: 0, formaHacia: 1 };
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
  function tocado(x, y) {
    p.set(x / innerWidth * 2 - 1, -(y / innerHeight) * 2 + 1);
    rayo.setFromCamera(p, camara);
    return rayo.intersectObjects(piezas, false).length > 0;
  }

  let antes = performance.now() / 1000;
  function cuadro() {
    const t = performance.now() / 1000, dt = Math.min(.05, t - antes);
    antes = t;
    if (!arrastrando) e.vel += (e.auto - e.vel) * (1 - Math.exp(-dt * 1.6));
    if (!reducido || arrastrando) e.giro += e.vel * dt;
    gira.rotation.y = e.giro;
    const flota = reducido ? 0 : Math.sin(t * 1.2) * .01;
    // una repetición lenta y prolija: sube, se sostiene arriba un instante y baja controlada
    const ciclo = reducido ? 0 : Math.pow(.5 - .5 * Math.cos(t * 2.6), 1.6);
    const rep = e.reps * ciclo * .34;
    const altoColchon = COLCHON_ALTO * Math.min(1, e.colchon);
    raiz.position.set(e.x + e.cae * .22 * e.s, e.y + (e.alza + rep + flota + (sobre ? .03 : 0) - e.cae * .1) * e.s, 0);
    colchon.visible = e.colchon > .01;
    colchon.scale.set(Math.max(.001, e.colchon), Math.max(.001, e.colchon), Math.max(.001, e.colchon));
    colchon.position.y = -.5 + COLCHON_ALTO / 2 - (e.alza + rep - e.cae * .1); // la colchoneta queda en el piso aunque la mancuerna suba
    gira.position.y = altoColchon;
    raiz.scale.setScalar(e.s);
    raiz.visible = e.visible > .01;
    // mirada desde arriba (≈20°) para que se lea el hexágono y el largo; el balanceo del viaje encima
    inclina.rotation.set(.36 + e.incl, 0, e.inclZ + e.cae * .38);
    gira.rotation.x = e.rodar;
    sombra.material.opacity = .5 * e.visible * (1 - Math.min(1, e.colchon) * .5) / (1 + (e.alza + rep) * 5);
    sombra.position.y = -.5 - (e.alza + rep) * .9;
    sombra.scale.setScalar(1 + e.alza * .6);
    // forma: 0 la mancuerna, 1 el logo. Son dos objetos distintos que se reemplazan en el lugar (10/12: sin
    // transformarse uno en otro): en la primera mitad sale el que está, en la segunda entra el otro con un rebote
    const f = Math.min(1, Math.max(0, e.forma));
    const sale = x => Math.max(.001, 1 - x * x * x);                                   // se va hacia adentro, rápido al final
    const entra = x => { const c = 1.9; return Math.max(.001, 1 + (c + 1) * (x - 1) ** 3 + c * (x - 1) ** 2); }; // aparece con rebote
    if (e.formaHacia === 0) { // vuelve a la mancuerna: primero se va el logo, después aparece ella
      logoSwiss.scale.setScalar(f > .5 ? sale((1 - f) * 2) : .001);
      cuerpo.scale.setScalar(f < .5 ? entra((.5 - f) * 2) : .001);
    } else {                  // va al logo: primero se va la mancuerna, después aparece él
      cuerpo.scale.setScalar(f < .5 ? sale(f * 2) : .001);
      logoSwiss.scale.setScalar(f > .5 ? entra(f * 2 - 1) : .001);
    }
    cuerpo.visible = cuerpo.scale.x > .002;
    logoSwiss.visible = logoSwiss.scale.x > .002;
    logoSwiss.rotation.set(-.12, reducido ? 0 : Math.sin(t * .7) * .45, 0); // se mece, siempre de frente
    logoSwiss.position.y = .08 + Math.sin(t * 1.4) * .025 * (reducido ? 0 : 1);
    sombra.visible = f < .5;
    renderer.render(escena, camara);
  }
  // el cuadro se dibuja en el mismo tic de GSAP que mueve los valores: nunca se pinta un valor viejo
  let viva = true;
  gsap.ticker.add(() => { if (viva && !document.hidden) cuadro(); });
  // el giro de los viajes se SUMA al giro libre (no lo pisa): dos viajes seguidos, el arrastre y la vuelta sola
  // conviven sin que el ángulo salte
  function girar(tl, ang, dur, pos = 0, ease = 'power2.inOut') {
    if (!ang) return;
    const g = { v: 0 }; let previo = 0;
    tl.to(g, { v: ang, duration: dur, ease, onUpdate() { e.giro += g.v - previo; previo = g.v; } }, pos);
  }

  return {
    estado: e, tocado, renderer,
    rectPantalla() { const k = alPx(); return { cx: innerWidth / 2 + e.x / k, cy: innerHeight / 2 - e.y / k, alto: e.s / k }; },
    poner(r) { Object.assign(e, desdeRect(r)); },
    ir(r, { dur = 1.5, arco = .5, vueltas = 1, demora = 0, giroDur, giroEase } = {}) {
      const d = desdeRect(r);
      if (reducido) { Object.assign(e, d); return gsap.timeline(); }
      const dx = d.x - e.x;
      gsap.killTweensOf(e, 'x,y,s,inclZ');
      const tl = gsap.timeline({ delay: demora });
      tl.to(e, { x: d.x, s: d.s, duration: dur, ease: 'power3.inOut' }, 0)
        .to(e, { y: d.y, duration: dur, ease: 'power2.inOut' }, 0)
        .to(e, { alza: arco, duration: dur * .45, ease: 'power2.out' }, 0)
        .to(e, { alza: 0, duration: dur * .55, ease: 'bounce.out' }, dur * .45)
        .to(e, { inclZ: -Math.sign(dx) * .14, duration: dur * .35, ease: 'sine.out' }, 0)
        .to(e, { inclZ: 0, duration: dur * .65, ease: 'elastic.out(1, .5)' }, dur * .35);
      girar(tl, Math.PI * vueltas * (dx >= 0 ? 1 : -1), giroDur ?? dur, 0, giroEase);
      return tl;
    },
    sobre(v) { sobre = v; },
    arrastrar(dxPx) { arrastrando = true; const k = alPx(); const d = dxPx * k / Math.max(e.s * .6, .01); e.giro += d; e.vel = d * 60; },
    soltar(vel) { arrastrando = false; e.vel = THREE.MathUtils.clamp(vel, -18, 18); },
    // levantar: sube como en una repetición, da una vuelta sobre el mango y cae con peso (rebote corto)
    destapar() {
      if (reducido) return gsap.timeline();
      return gsap.timeline()
        .to(e, { alza: .55, duration: .42, ease: 'power3.out' })
        .to(e, { rodar: e.rodar + Math.PI * 2, duration: .7, ease: 'power2.inOut' }, 0)
        .to(e, { inclZ: .1, duration: .3, ease: 'sine.out' }, 0)
        .to(e, { alza: 0, duration: .5, ease: 'bounce.out' }, .45)
        .to(e, { inclZ: 0, duration: .6, ease: 'elastic.out(1, .4)' }, .5)
        .add(() => { e.rodar %= Math.PI * 2; });
    },
    // los momentos del episodio, contados por la mancuerna (app.js los llama al pasar cada momento)
    momento(i) {
      if (reducido) { Object.assign(e, { reps: 0, cae: 0, colchon: i >= 3 ? 1 : 0 }); return; }
      gsap.killTweensOf(e, 'reps,cae,colchon,inclZ,alza,rodar');
      const tl = gsap.timeline();
      if (i === 0) tl.to(e, { reps: 1, cae: 0, colchon: 0, alza: 0, inclZ: 0, duration: .6, ease: 'power2.out' });
      if (i === 1) tl.to(e, { reps: .5, duration: .4 }).to(e, { inclZ: .16, duration: .25, ease: 'sine.out' }, 0).to(e, { inclZ: 0, duration: 1.1, ease: 'elastic.out(1, .35)' }, .3);
      if (i === 2) tl.to(e, { reps: 0, duration: .25 })
        .to(e, { alza: .22, inclZ: -.08, duration: .28, ease: 'power2.out' }, 0)
        .to(e, { alza: 0, inclZ: 0, cae: 1, duration: .7, ease: 'bounce.out' }, .28)
        .to(e, { rodar: e.rodar + .7, duration: .6, ease: 'power3.out' }, .28);
      if (i === 3) tl.to(e, { colchon: 1, duration: .7, ease: 'back.out(1.8)' })
        .to(e, { alza: .28, duration: .35, ease: 'power2.out' }, .1)
        .to(e, { cae: 0, rodar: Math.round(e.rodar / (Math.PI * 2)) * Math.PI * 2, duration: .5, ease: 'power2.inOut' }, .1)
        .to(e, { alza: 0, duration: .6, ease: 'bounce.out' }, .45);
      if (i === 4) tl.to(e, { reps: 0, cae: 0, colchon: 1, duration: .4 });
      return tl;
    },
    // el estado de cada parada fuera del episodio: con o sin colchoneta, con o sin repeticiones
    postura({ reps = 0, colchon = 0, forma = 0 } = {}) {
      gsap.killTweensOf(e, 'reps,cae,colchon,forma');
      if (reducido) { Object.assign(e, { reps: 0, cae: 0, colchon, forma }); return; }
      gsap.to(e, { reps, colchon, cae: 0, rodar: Math.round(e.rodar / (Math.PI * 2)) * Math.PI * 2, duration: .6, ease: colchon > e.colchon ? 'back.out(1.8)' : 'power2.out' });
      if (forma !== e.forma) { e.formaHacia = forma; gsap.to(e, { forma, duration: .9, delay: forma ? .4 : 0, ease: 'none' }); }
    },
    // levantar: n levantadas seguidas, una cada `cada` segundos (los entregables entran con cada una)
    levantar(n, cada = .5, demora = 0) {
      if (reducido) return;
      for (let k = 0; k < n; k++) gsap.timeline({ delay: demora + k * cada }).to(e, { alza: .32, duration: cada * .42, ease: 'power2.out' }).to(e, { alza: 0, duration: cada * .5, ease: 'power2.in' });
    },
    apagar() { viva = false; },
  };
}

/* ── la colchoneta: cuatro cuadrados redondeados de goma, como el logo (la cruz queda entre ellos) ── */
const COLCHON_ALTO = .16;
function armarColchon() {
  const g = new THREE.Group();
  const lado = 1.12, sep = .1;
  // goma oscura de gimnasio (la tinta de la marca): contrasta con el rojo de la mancuerna y con los fondos claros
  const mat = new THREE.MeshPhysicalMaterial({ color: '#2b2530', roughness: .78, sheen: .4, sheenColor: new THREE.Color('#7a5a66'), sheenRoughness: .7 });
  const geo = new RoundedBoxGeometry(lado, COLCHON_ALTO, lado, 4, .06);
  for (const [x, z] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) {
    const m = new THREE.Mesh(geo, mat);
    m.position.set(x * (lado + sep) / 2, 0, z * (lado + sep) / 2 * .62);
    m.scale.z = .62;
    m.raycast = () => {};
    g.add(m);
  }
  return g;
}

/* ── el logo de Swiss Medical: cuatro cuadrados redondeados en rojo, con la cruz blanca (el aire) entre ellos ── */
function armarLogoSwiss(color) {
  const g = new THREE.Group();
  const lado = .5, sep = .09, fondo = .2;
  const mat = new THREE.MeshPhysicalMaterial({ color, roughness: .42, clearcoat: .5, clearcoatRoughness: .3, sheen: .15, sheenColor: new THREE.Color('#ff6f8c') });
  const geo = new RoundedBoxGeometry(lado, lado, fondo, 5, .11);
  for (const [x, y] of [[-1, 1], [1, 1], [-1, -1], [1, -1]]) {
    const m = new THREE.Mesh(geo, mat);
    m.position.set(x * (lado + sep) / 2, y * (lado + sep) / 2, 0);
    g.add(m);
  }
  return g;
}

/* ── la mancuerna ── */
function armarMancuerna(g, { color, renderer }) {
  const aniso = renderer.capabilities.getMaxAnisotropy();
  const piezas = [];
  // la goma: rugosidad alta, un poco de brillo y una textura fina de poro (sin dibujo que se deslice)
  const poro = texturaPoro();
  const goma = new THREE.MeshPhysicalMaterial({ color: new THREE.Color(color).multiplyScalar(.62), roughness: .66, roughnessMap: poro, bumpMap: poro, bumpScale: .5, clearcoat: .12, clearcoatRoughness: .55, sheen: .12, sheenColor: new THREE.Color('#ff6f8c'), sheenRoughness: .7, envMapIntensity: .55 });
  const cromo = new THREE.MeshPhysicalMaterial({ color: '#d9dce1', metalness: 1, roughness: .16 });
  const molete = texturaMoleteado();
  molete.anisotropy = aniso;
  const mango = new THREE.MeshPhysicalMaterial({ color: '#c3c7cd', metalness: 1, roughness: .34, roughnessMap: molete, bumpMap: molete, bumpScale: 1.2 });

  // la cabeza: un prisma hexagonal con bisel, de cara plana abajo (como apoya en el piso). 1 de alto de plano a plano
  const R = 1 / Math.sqrt(3) - .035, BISEL = .035, ANCHO = .36;
  const hex = new THREE.Shape();
  for (let k = 0; k < 6; k++) { const a = k / 6 * Math.PI * 2; k ? hex.lineTo(R * Math.cos(a), R * Math.sin(a)) : hex.moveTo(R, 0); }
  hex.closePath();
  const geoCabeza = new THREE.ExtrudeGeometry(hex, { depth: ANCHO, bevelEnabled: true, bevelThickness: BISEL, bevelSize: BISEL, bevelSegments: 5, curveSegments: 1 });
  geoCabeza.translate(0, 0, -ANCHO / 2);
  geoCabeza.rotateY(Math.PI / 2); // el eje del prisma pasa a ser X (el largo de la mancuerna)
  geoCabeza.computeVertexNormals();

  const MEDIO = .56; // medio largo del mango a la vista
  const xCabeza = MEDIO + .05 + ANCHO / 2 + BISEL;
  const logo = texturaLogo();
  logo.anisotropy = aniso;
  for (const lado of [-1, 1]) {
    const cabeza = new THREE.Mesh(geoCabeza, goma);
    cabeza.position.x = lado * xCabeza;
    g.add(cabeza); piezas.push(cabeza);
    // el collar pulido entre la cabeza y el mango
    const collar = new THREE.Mesh(new THREE.CylinderGeometry(.15, .15, .06, 48), cromo);
    collar.rotation.z = Math.PI / 2;
    collar.position.x = lado * (MEDIO + .03);
    g.add(collar); piezas.push(collar);
    // la tapa de afuera: un disco cromado chato con el logo de Swiss Medical en blanco
    const tapa = new THREE.Mesh(new THREE.CylinderGeometry(.2, .2, .018, 64), cromo);
    tapa.rotation.z = Math.PI / 2;
    tapa.position.x = lado * (xCabeza + ANCHO / 2 + BISEL + .006);
    g.add(tapa); piezas.push(tapa);
    const sello = new THREE.Mesh(new THREE.CircleGeometry(.17, 64), new THREE.MeshPhysicalMaterial({ map: logo, transparent: true, roughness: .4, clearcoat: .6, polygonOffset: true, polygonOffsetFactor: -2 }));
    sello.rotation.y = lado * Math.PI / 2;
    sello.position.x = lado * (xCabeza + ANCHO / 2 + BISEL + .0165);
    g.add(sello);
  }
  // el peso, impreso en blanco en la cara de arriba de cada cabeza
  const peso = texturaPeso();
  peso.anisotropy = aniso;
  const ladoHex = R + BISEL * .4;
  for (const lado of [-1, 1]) {
    const placa = new THREE.Mesh(new THREE.PlaneGeometry(ANCHO * .9, ladoHex * .8), new THREE.MeshPhysicalMaterial({ map: peso, transparent: true, roughness: .5, polygonOffset: true, polygonOffsetFactor: -2 }));
    placa.rotation.x = -Math.PI / 2;
    placa.rotation.z = lado > 0 ? Math.PI / 2 : -Math.PI / 2;
    placa.position.set(lado * xCabeza, .5 + .001, 0);
    g.add(placa);
  }
  // el mango: cilindro con moleteado en dos tramos y un anillo liso en el medio
  const geoMango = new THREE.CylinderGeometry(.085, .085, MEDIO * 2, 48, 1, true);
  const barra = new THREE.Mesh(geoMango, mango);
  barra.rotation.z = Math.PI / 2;
  g.add(barra); piezas.push(barra);
  const anillo = new THREE.Mesh(new THREE.CylinderGeometry(.088, .088, .16, 48, 1, true), cromo);
  anillo.rotation.z = Math.PI / 2;
  g.add(anillo);
  return piezas;
}

/* ── texturas (dibujadas acá: sin archivos de terceros) ── */
function texturaPoro() {
  const c = document.createElement('canvas'); c.width = c.height = 256;
  const g = c.getContext('2d'), img = g.createImageData(256, 256);
  for (let i = 0; i < img.data.length; i += 4) { const v = 150 + Math.random() * 60; img.data[i] = img.data[i + 1] = img.data[i + 2] = v; img.data[i + 3] = 255; }
  g.putImageData(img, 0, 0);
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(3, 3);
  return t;
}
function texturaMoleteado() {
  // el rombo del moleteado; el anillo liso lo tapa en el centro
  const c = document.createElement('canvas'); c.width = 64; c.height = 64;
  const g = c.getContext('2d');
  g.fillStyle = '#9a9a9a'; g.fillRect(0, 0, 64, 64);
  g.strokeStyle = '#3c3c3c'; g.lineWidth = 7;
  for (const s of [1, -1]) for (let k = -64; k <= 128; k += 32) { g.beginPath(); g.moveTo(k, s > 0 ? 0 : 64); g.lineTo(k + 64, s > 0 ? 64 : 0); g.stroke(); }
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(10, 22);
  return t;
}
function texturaLogo() {
  // los cuatro cuadrados del logo de Swiss Medical, blancos sobre el rojo de la tapa
  const c = document.createElement('canvas'); c.width = c.height = 512;
  const g = c.getContext('2d');
  g.fillStyle = '#c80032'; g.beginPath(); g.arc(256, 256, 256, 0, Math.PI * 2); g.fill();
  g.fillStyle = '#ffffff';
  const l = 128, sep = 22, o = 256 - l - sep / 2;
  for (const [x, y] of [[0, 0], [1, 0], [0, 1], [1, 1]]) { g.beginPath(); g.roundRect(o + x * (l + sep), o + y * (l + sep), l, l, 26); g.fill(); }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}
function texturaPeso() {
  const c = document.createElement('canvas'); c.width = 512; c.height = 256;
  const g = c.getContext('2d');
  g.fillStyle = 'rgba(255,255,255,.94)';
  g.font = '700 132px Archivo, Arial, sans-serif';
  g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillText('5 KG', 256, 136);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}
function texturaSombra() {
  // un rectángulo de puntas redondas muy difuso: la huella de la mancuerna en el piso
  const c = document.createElement('canvas'); c.width = 512; c.height = 256;
  const g = c.getContext('2d');
  g.filter = 'blur(22px)';
  g.fillStyle = 'rgba(60,10,25,.85)';
  g.beginPath(); g.roundRect(70, 70, 372, 116, 58); g.fill();
  g.filter = 'blur(8px)';
  g.fillStyle = 'rgba(40,5,15,.6)';
  g.beginPath(); g.roundRect(60, 100, 120, 56, 20); g.roundRect(332, 100, 120, 56, 20); g.fill();
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}
