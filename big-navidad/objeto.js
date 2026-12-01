// El objeto protagonista en 3D: la estrella de papel plegado que corona el árbol. Un único lienzo transparente y fijo
// sobre la página (el patrón de la pelota de Pelao Khe × Red Bull). La página es plana (HTML y CSS: el tejido, el
// papel crema, las polaroids); acá vive solo la estrella, muy cuidada: el papel con fibra, los pliegues marcados, la
// luz de la tarde y un halo cálido cuando se enciende.
// Dónde está y de qué tamaño lo deciden las anclas del DOM de cada parada (app.js): `ir(rect)` la hace viajar.
import * as THREE from 'three';
import { RoomEnvironment } from './assets/vendor/RoomEnvironment.js';
import { SVGLoader } from './assets/vendor/SVGLoader.js';

const DIST = 20, FOV = 20; // cámara lejana y cerrada: casi sin deformación, como un packshot

export function crearObjeto(canvas, { color = '#f2b632', reducido = false, svgB = null, rojo = '#b51f2c' } = {}) {
  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: 'high-performance', premultipliedAlpha: true });
  renderer.setClearColor(0x000000, 0);
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.NeutralToneMapping;

  const escena = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  escena.environment = pmrem.fromScene(new RoomEnvironment(), .04).texture;
  escena.environmentIntensity = .55;
  pmrem.dispose();
  const camara = new THREE.PerspectiveCamera(FOV, 1, 1, 60);
  camara.position.set(0, 0, DIST);
  // luz de tarde de verano: una clave cálida y rasante que marca los pliegues, y un contraluz más frío
  const clave = new THREE.DirectionalLight('#fff0d6', 3.1);
  clave.position.set(-4, 5, 4);
  const contra = new THREE.DirectionalLight('#ffe2c0', 1.6);
  contra.position.set(5, -1, -3);
  const relleno = new THREE.DirectionalLight('#ffd9b0', .5);
  relleno.position.set(3, -3, 5);
  escena.add(clave, contra, relleno, new THREE.HemisphereLight('#fff6e8', '#7a2a20', .55));

  // raíz: posición y escala en pantalla · inclina: el balanceo del viaje · gira: el giro sobre su eje
  const raiz = new THREE.Group(), inclina = new THREE.Group(), gira = new THREE.Group();
  inclina.add(gira); raiz.add(inclina); escena.add(raiz);
  const { papel } = armarEstrella(gira, { color, renderer });

  // el halo: un resplandor cálido detrás de la estrella cuando se enciende (no gira con ella)
  const halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: texturaHalo(), transparent: true, depthWrite: false, opacity: 0 }));
  halo.scale.setScalar(2.4);
  halo.position.z = -.6;
  raiz.add(halo);

  // la sombra de contacto: muy suave, la estrella flota
  const sombra = new THREE.Mesh(new THREE.PlaneGeometry(1, .26), new THREE.MeshBasicMaterial({ map: texturaSombra(), transparent: true, depthWrite: false, opacity: .3 }));
  sombra.position.set(0, -.62, -.3);
  raiz.add(sombra);

  // la B de BIG en 3D, con gorro navideño: acompaña a la estrella en la portada y después vive en el logo de la barra
  const raizB = new THREE.Group(), giraB = new THREE.Group();
  raizB.add(giraB); escena.add(raizB);
  if (svgB) armarMarca(giraB, svgB, { rojo });
  const eB = { x: 0, y: 0, s: 0, alza: 0, giro: 0, visible: 0 };

  /* ── estado ── */
  const e = { x: 0, y: 0, s: 1, giro: 0, vel: 0, auto: .5, sobreK: 0, incl: 0, inclZ: 0, alza: 0, voltea: 0, brillo: 0, visible: 1, sombra: 1 };
  let arrastrando = false, sobre = false;
  const alPx = () => 2 * DIST * Math.tan(THREE.MathUtils.degToRad(FOV / 2)) / innerHeight; // unidades por píxel
  // de un rectángulo de la pantalla a la posición y la escala del objeto (el alto de la estrella = el alto del rect)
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
    // siempre de frente: sin giro continuo (de canto la estrella queda como un rombo finito). El arrastre deja inercia
    // que se apaga, y después vuelve sola a la vuelta entera más cercana. Encima, un vaivén suave
    if (!arrastrando) {
      e.vel *= Math.exp(-dt * 2.4);
      e.giro += e.vel * dt;
      if (Math.abs(e.vel) < 1.2) { const frente = Math.round(e.giro / (Math.PI * 2)) * Math.PI * 2; e.giro += (frente - e.giro) * (1 - Math.exp(-dt * 3.2)); }
    } else e.giro += 0;
    e.sobreK += ((sobre ? 1 : 0) - e.sobreK) * (1 - Math.exp(-dt * 8));
    const vaiven = reducido ? 0 : Math.sin(t * .7) * .22 * (1 - e.sobreK * .6);
    gira.rotation.y = e.giro + vaiven;
    gira.rotation.z = reducido ? 0 : Math.sin(t * 9) * .045 * e.sobreK;
    const flota = reducido ? 0 : Math.sin(t * 1.3) * .018;
    raiz.position.set(e.x, e.y + (e.alza + flota + e.sobreK * .04) * e.s, 0);
    raiz.scale.setScalar(e.s);
    raiz.visible = e.visible > .01;
    inclina.rotation.set(-.1 + e.incl + e.voltea * Math.PI * 2, 0, e.inclZ + (reducido ? 0 : Math.sin(t * .9) * .035));
    // el papel se enciende: un poco de luz propia y el halo detrás
    const late = reducido ? 1 : 1 + Math.sin(t * 2.2) * .08;
    papel.emissiveIntensity = (e.brillo + e.sobreK * .35) * .55 * late;
    halo.material.opacity = Math.min(1, e.brillo * .9 * late) * e.visible;
    halo.scale.setScalar(2.1 + e.brillo * .6);
    sombra.material.opacity = .3 * e.sombra * e.visible / (1 + e.alza * 4);
    sombra.scale.setScalar(1 + e.alza * .8);
    // la B: se mece apenas (no da la vuelta entera: así siempre se lee de frente)
    raizB.visible = eB.visible > .01 && eB.s > 0;
    raizB.position.set(eB.x, eB.y + (eB.alza + (reducido ? 0 : Math.sin(t * 1.6 + 1) * .02)) * eB.s, 0);
    raizB.scale.setScalar(eB.s);
    giraB.rotation.set(-.06, eB.giro + (reducido ? 0 : Math.sin(t * .9) * .32), reducido ? 0 : Math.sin(t * 1.3) * .04);
    renderer.render(escena, camara);
  }
  let viva = true;
  (function bucle() { if (viva && !document.hidden) cuadro(); requestAnimationFrame(bucle); })();

  return {
    estado: e, tocado, renderer,
    // dónde está en la pantalla (para los destellos)
    rectPantalla() { const k = alPx(); return { cx: innerWidth / 2 + e.x / k, cy: innerHeight / 2 - e.y / k, alto: e.s / k }; },
    poner(r) { Object.assign(e, desdeRect(r)); },
    // el viaje: en arco, con un balanceo hacia donde va y un par de vueltas de más; llega asentada
    ir(r, { dur = 1.5, arco = .5, vueltas = 1, demora = 0 } = {}) {
      const d = desdeRect(r);
      if (reducido) { Object.assign(e, d); return gsap.timeline(); }
      const dx = d.x - e.x;
      const tl = gsap.timeline({ delay: demora });
      tl.to(e, { x: d.x, s: d.s, duration: dur, ease: 'power3.inOut' }, 0)
        .to(e, { y: d.y, duration: dur, ease: 'power2.inOut' }, 0)
        .to(e, { alza: arco, duration: dur * .45, ease: 'power2.out' }, 0)
        .to(e, { alza: 0, duration: dur * .55, ease: 'back.out(2.2)' }, dur * .45)
        .to(e, { inclZ: -Math.sign(dx) * .2, duration: dur * .35, ease: 'sine.out' }, 0)
        .to(e, { inclZ: 0, duration: dur * .65, ease: 'elastic.out(1, .5)' }, dur * .35)
        .to(e, { giro: e.giro + Math.PI * 2 * vueltas * (dx >= 0 ? 1 : -1), duration: dur, ease: 'power2.inOut' }, 0);
      return tl;
    },
    sobre(v) { sobre = v; },
    arrastrar(dxPx) { arrastrando = true; const k = alPx(); const d = dxPx * k / Math.max(e.s * .3, .01); e.giro += d; e.vel = d * 60; },
    soltar(vel) { arrastrando = false; e.vel = THREE.MathUtils.clamp(vel, -24, 24); },
    // encenderse: da una vuelta de carnero, se prende y queda brillando (en la portada abre las puertas)
    destapar() {
      const tl = gsap.timeline();
      if (reducido) { e.brillo = .45; return tl; }
      tl.to(e, { alza: .25, duration: .3, ease: 'power2.out' }, 0)
        .to(e, { voltea: e.voltea + 1, duration: .95, ease: 'power3.inOut' }, 0)
        .to(e, { brillo: 1.25, duration: .35, ease: 'power2.out' }, .15)
        .to(e, { alza: 0, duration: .7, ease: 'back.out(2)' }, .45)
        .to(e, { brillo: .45, duration: 1.4, ease: 'power2.inOut' }, .7);
      return tl;
    },
    // un destello chico (al abrir una puerta del calendario)
    guino() {
      if (reducido) return;
      gsap.timeline().to(e, { brillo: Math.max(e.brillo, .2) + .6, duration: .18, ease: 'power2.out' })
        .to(e, { brillo: e.brillo, duration: .9, ease: 'power2.inOut' })
        .to(e, { giro: e.giro + Math.PI * 2, duration: 1.1, ease: 'power3.out' }, 0);
    },
    encendida(v) { gsap.to(e, { brillo: v, duration: 1.2, ease: 'power2.inOut' }); },
    // la B con gorro: se pone en un rectángulo de la pantalla o viaja hasta él (por ejemplo, al logo de la barra)
    marca: {
      estado: eB,
      poner(r) { Object.assign(eB, desdeRect(r), { visible: 1 }); },
      ir(r, { dur = 1.4, arco = .6 } = {}) {
        const d = desdeRect(r);
        eB.visible = 1;
        if (reducido) { Object.assign(eB, d); return gsap.timeline(); }
        return gsap.timeline()
          .to(eB, { x: d.x, s: d.s, duration: dur, ease: 'power3.inOut' }, 0)
          .to(eB, { y: d.y, duration: dur, ease: 'power2.inOut' }, 0)
          .to(eB, { alza: arco, duration: dur * .45, ease: 'power2.out' }, 0)
          .to(eB, { alza: 0, duration: dur * .55, ease: 'back.out(2)' }, dur * .45)
          .to(eB, { giro: eB.giro + Math.PI * 2, duration: dur, ease: 'power2.inOut' }, 0);
      },
      salto() { if (!reducido) gsap.timeline().to(eB, { alza: .22, duration: .18, ease: 'power2.out' }).to(eB, { alza: 0, duration: .5, ease: 'bounce.out' }); },
    },
    apagar() { viva = false; },
  };
}

/* ── la estrella: cinco puntas plegadas en papel (una bipirámide de diez caras por lado, con los pliegues marcados) ── */
function armarEstrella(g, { color, renderer }) {
  // mide 1 de alto y está centrada: así el ancla del DOM manda el tamaño
  const R = 1 / (1 + Math.sin(Math.PI * .3)), r = R * .46, prof = R * .34;
  const cy = -(R - R * Math.sin(Math.PI * .3)) / 2;
  const borde = [];
  for (let i = 0; i < 10; i++) {
    const a = Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? r : R;
    borde.push(new THREE.Vector3(Math.cos(a) * rr, Math.sin(a) * rr + cy, 0));
  }
  const frente = new THREE.Vector3(0, cy, prof), atras = new THREE.Vector3(0, cy, -prof);
  const pos = [], uv = [];
  const pone = v => { pos.push(v.x, v.y, v.z); uv.push(v.x / (2 * R) + .5, (v.y - cy) / (2 * R) + .5); };
  for (let i = 0; i < 10; i++) {
    const a = borde[i], b = borde[(i + 1) % 10];
    pone(frente); pone(a); pone(b);
    pone(atras); pone(b); pone(a);
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  geo.computeVertexNormals(); // sin índices: cada cara con su normal, los pliegues quedan marcados

  const fibra = texturaPapel();
  fibra.anisotropy = renderer.capabilities.getMaxAnisotropy();
  const papel = new THREE.MeshPhysicalMaterial({
    color, roughness: .7, roughnessMap: fibra, bumpMap: fibra, bumpScale: 1.6,
    sheen: .55, sheenColor: new THREE.Color('#fff2cf'), sheenRoughness: .6,
    emissive: new THREE.Color('#ff9a1f'), emissiveIntensity: 0, flatShading: true,
  });
  const estrella = new THREE.Mesh(geo, papel);
  g.add(estrella);
  // los filos del pliegue: una línea apenas más clara sobre cada arista que sale del centro
  const filos = [];
  for (let i = 0; i < 10; i++) filos.push(frente, borde[i], atras, borde[i]);
  const lineas = new THREE.LineSegments(new THREE.BufferGeometry().setFromPoints(filos), new THREE.LineBasicMaterial({ color: '#ffe7a8', transparent: true, opacity: .35 }));
  g.add(lineas);
  return { papel };
}

/* ── la B de BIG: el isologo extruido (verde pino con laca) y un gorro de Papá Noel de fieltro rojo, con el borde y el pompón
   de peluche blanco, apenas caído hacia la derecha. El conjunto mide 1 de alto y queda centrado ── */
function armarMarca(g, svg, { rojo }) {
  // el SVG tiene la y hacia abajo: se da vuelta antes de leerlo, así las caras quedan bien orientadas
  const volteado = svg.replace(/<path/, '<g transform="scale(1,-1)"><path').replace('</svg>', '</g></svg>');
  const formas = new SVGLoader().parse(volteado).paths.flatMap(p => SVGLoader.createShapes(p));
  const geo = new THREE.ExtrudeGeometry(formas, { depth: 20, bevelEnabled: true, bevelThickness: 4, bevelSize: 2.6, bevelSegments: 5, curveSegments: 28 });
  geo.computeBoundingBox();
  const bb = geo.boundingBox, alto = bb.max.y - bb.min.y, k = .66 / alto;
  geo.translate(-(bb.min.x + bb.max.x) / 2, -(bb.min.y + bb.max.y) / 2, -(bb.min.z + bb.max.z) / 2);
  geo.scale(k, k, k);
  const ancho = bb.max.x - bb.min.x; // ojo: translate y scale ya actualizaron bb, así que acá está en la escala final
  const b = new THREE.Mesh(geo, new THREE.MeshPhysicalMaterial({ color: '#23643f', roughness: .45, clearcoat: .6, clearcoatRoughness: .2, envMapIntensity: .4 }));
  const conjunto = new THREE.Group();
  conjunto.add(b);

  // el gorro: justo del ancho de la B, para bordearla por arriba sin pasarse. Un cono de fieltro que se cae hacia un costado,
  // el borde de peluche y el pompón
  const R = Math.min(.25, ancho * .42), H = R * 1.65;
  const gorro = new THREE.Group();
  const cono = new THREE.ConeGeometry(R, H, 48, 18, true);
  const pos = cono.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const y = pos.getY(i), t = (y + H / 2) / H;
    pos.setX(i, pos.getX(i) * (1 - t * .06) + t * t * R * .7);
    pos.setY(i, y - t * t * t * R * .32);
  }
  cono.computeVertexNormals();
  const fieltro = new THREE.MeshPhysicalMaterial({ color: rojo, roughness: .85, sheen: 1, sheenColor: new THREE.Color('#ff9a9a'), sheenRoughness: .5, side: THREE.DoubleSide });
  const peluche = new THREE.MeshPhysicalMaterial({ color: '#fbf6ec', roughness: 1, sheen: 1, sheenColor: new THREE.Color('#ffffff'), sheenRoughness: .3 });
  const capucha = new THREE.Mesh(cono, fieltro);
  capucha.position.y = H / 2 + .04;
  const borde = new THREE.Mesh(new THREE.TorusGeometry(R, R * .24, 24, 64), peluche);
  borde.rotation.x = Math.PI / 2;
  borde.scale.set(1, 1, 1.15);
  const pompon = new THREE.Mesh(new THREE.SphereGeometry(R * .28, 32, 24), peluche);
  pompon.position.set(R * .7, H + .04 - R * .32, 0);
  gorro.add(capucha, borde, pompon);
  gorro.position.set(-ancho * .1, .33 + .01, .02);
  gorro.rotation.z = .08;
  conjunto.add(gorro);

  // centrar el conjunto y llevarlo a 1 de alto
  const caja = new THREE.Box3().setFromObject(conjunto), c = caja.getCenter(new THREE.Vector3()), tam = caja.getSize(new THREE.Vector3());
  conjunto.position.sub(c);
  const env = new THREE.Group(); env.add(conjunto); env.scale.setScalar(1 / tam.y);
  g.add(env);
}

// la fibra del papel: ruido fino con hebras largas (sirve de relieve y de rugosidad)
function texturaPapel() {
  const c = document.createElement('canvas');
  c.width = c.height = 512;
  const g = c.getContext('2d');
  g.fillStyle = '#9a9a9a'; g.fillRect(0, 0, 512, 512);
  const img = g.getImageData(0, 0, 512, 512), d = img.data;
  for (let i = 0; i < d.length; i += 4) { const v = 140 + (Math.random() - .5) * 46; d[i] = d[i + 1] = d[i + 2] = v; }
  g.putImageData(img, 0, 0);
  for (let i = 0; i < 900; i++) {
    const x = Math.random() * 512, y = Math.random() * 512, a = Math.random() * Math.PI, l = 6 + Math.random() * 26;
    g.strokeStyle = `rgba(${Math.random() < .5 ? '255,255,255' : '40,40,40'},${.08 + Math.random() * .12})`;
    g.lineWidth = .6 + Math.random() * .8;
    g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l); g.stroke();
  }
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(1.6, 1.6);
  return t;
}

function texturaHalo() {
  const c = document.createElement('canvas');
  c.width = c.height = 256;
  const g = c.getContext('2d');
  const gr = g.createRadialGradient(128, 128, 0, 128, 128, 128);
  gr.addColorStop(0, 'rgba(255,214,120,.75)');
  gr.addColorStop(.3, 'rgba(255,190,90,.32)');
  gr.addColorStop(.65, 'rgba(255,170,70,.08)');
  gr.addColorStop(1, 'rgba(255,160,60,0)');
  g.fillStyle = gr; g.fillRect(0, 0, 256, 256);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

function texturaSombra() {
  const c = document.createElement('canvas');
  c.width = c.height = 256;
  const g = c.getContext('2d');
  const gr = g.createRadialGradient(128, 128, 6, 128, 128, 128);
  gr.addColorStop(0, 'rgba(40,6,10,.85)');
  gr.addColorStop(.4, 'rgba(40,6,10,.3)');
  gr.addColorStop(1, 'rgba(40,6,10,0)');
  g.fillStyle = gr; g.fillRect(0, 0, 256, 256);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}
