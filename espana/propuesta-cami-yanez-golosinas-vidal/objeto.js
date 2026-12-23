// El objeto protagonista en 3D: un único lienzo transparente y fijo sobre la página (el patrón de la pelota de
// Pelao Khe × Red Bull). La página es plana (HTML y CSS con la estética de la marca); acá vive solo el objeto,
// muy cuidado: material, luz, etiqueta, la tapa, el giro con inercia y la sombra de contacto.
// Dónde está y de qué tamaño lo deciden las anclas del DOM de cada parada (app.js): `ir(rect)` lo hace viajar.
// Para otra campaña, se cambia `armarObjeto()` por el objeto de la marca (una lata, una pelota, una cápsula).
import * as THREE from 'three';
import { RoomEnvironment } from './assets/vendor/RoomEnvironment.js';

const DIST = 20, FOV = 20; // cámara lejana y cerrada: casi sin deformación, el objeto se ve como un packshot

export function crearObjeto(canvas, { color = '#d8294f', hoja = '#4ea54b', tinta = '#173b67', marca = 'Vidal', reducido = false, guardarCuadro = false } = {}) {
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
  clave.position.set(-3, 4, 6);
  const contra = new THREE.DirectionalLight('#dfe6ff', 2.2);
  contra.position.set(4, 2, -4);
  escena.add(clave, contra, new THREE.HemisphereLight('#ffffff', '#3a4f7a', .55));

  // raíz: posición y escala en pantalla · inclina: el balanceo del viaje · gira: el giro sobre su eje
  const raiz = new THREE.Group(), inclina = new THREE.Group(), gira = new THREE.Group();
  inclina.add(gira); raiz.add(inclina); escena.add(raiz);
  const golosinas = armarGolosinas(gira, { color, hoja, renderer });
  let actual = 'fresa';
  for (const [k, gl] of Object.entries(golosinas)) gl.grupo.visible = k === actual;

  // la sombra de contacto: un degradé que no gira con el objeto
  const sombra = new THREE.Mesh(new THREE.PlaneGeometry(.9, .26), new THREE.MeshBasicMaterial({ map: texturaSombra(), transparent: true, depthWrite: false, opacity: .55 }));
  sombra.position.set(0, -.52, -.2);
  raiz.add(sombra);

  /* ── estado ── */
  const e = { x: 0, y: 0, s: 1, giro: 0, vel: 0, auto: .5, incl: 0, inclZ: 0, alza: 0, tapa: 0, visible: 1, sombra: 1, pop: 0, aplasta: 0, salto: 0 };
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
    inclina.rotation.set(-.06 + e.incl, 0, e.inclZ);
    const gl = golosinas[actual];
    // la estrella del árbol salta al tocarlo; la corona de la fresa no se mueve (la fresa rebota entera)
    const saltaTapa = actual !== 'fresa' ? e.tapa : 0;
    gl.tapa.position.y = gl.tapaY + saltaTapa * .28;
    gl.tapa.rotation.z = saltaTapa * .45;
    gl.tapa.rotation.y = saltaTapa * 1.2;
    // el cambio de golosina: se encoge con un giro y la nueva aparece con rebote. Encima, el rebote de goma del
    // toque: se aplasta (aplasta > 0) o se estira (aplasta < 0), apoyada en su base
    const k = Math.max(.001, 1 - e.pop);
    gira.scale.set(k * (1 + .14 * e.aplasta), k * (1 - .2 * e.aplasta), k * (1 + .14 * e.aplasta));
    gira.position.y = -.5 * (1 - gira.scale.y / k) + e.salto;
    sombra.material.opacity = .5 * e.sombra * e.visible / (1 + e.alza * 4);
    sombra.scale.setScalar(1 + e.alza * .8);
    renderer.render(escena, camara);
  }
  let viva = true;
  (function bucle() { if (viva && !document.hidden) cuadro(); requestAnimationFrame(bucle); })();

  return {
    estado: e, tocado, renderer,
    // pantalla del objeto (para los destellos y la carga)
    rectPantalla() { const k = alPx(); return { cx: innerWidth / 2 + e.x / k, cy: innerHeight / 2 - e.y / k, alto: e.s / k }; },
    poner(r) { Object.assign(e, desdeRect(r)); },
    // el viaje: en arco, con un balanceo hacia donde va y un par de vueltas de más; llega asentado
    // cambiar de golosina (sin animación): 'fresa' o 'gomita-roja', 'gomita-naranja', 'gomita-amarilla', 'gomita-verde', 'gomita-azul'
    golosina(nombre) { if (!golosinas[nombre]) return; golosinas[actual].grupo.visible = false; actual = nombre; golosinas[actual].grupo.visible = true; },
    get actual() { return actual; },
    ir(r, { dur = 1.5, arco = .5, vueltas = 1, demora = 0, golosina } = {}) {
      const d = desdeRect(r);
      const cambia = golosina && golosina !== actual && golosinas[golosina];
      if (reducido) { Object.assign(e, d); if (cambia) this.golosina(golosina); return gsap.timeline(); }
      const dx = d.x - e.x;
      const tl = gsap.timeline({ delay: demora });
      tl.to(e, { x: d.x, s: d.s, duration: dur, ease: 'power3.inOut' }, 0)
        .to(e, { y: d.y, duration: dur, ease: 'power2.inOut' }, 0)
        .to(e, { alza: arco, duration: dur * .45, ease: 'power2.out' }, 0)
        .to(e, { alza: 0, duration: dur * .55, ease: 'bounce.out' }, dur * .45)
        .to(e, { inclZ: -Math.sign(dx) * .18, duration: dur * .35, ease: 'sine.out' }, 0)
        .to(e, { inclZ: 0, duration: dur * .65, ease: 'elastic.out(1, .5)' }, dur * .35)
        .to(e, { giro: e.giro + Math.PI * 2 * vueltas * (dx >= 0 ? 1 : -1), duration: dur, ease: 'power2.inOut' }, 0);
      if (cambia) tl.to(e, { pop: 1, duration: dur * .28, ease: 'back.in(2)' }, dur * .12)
        .call(() => this.golosina(golosina), null, dur * .4)
        .to(e, { pop: 0, duration: dur * .5, ease: 'elastic.out(1, .5)' }, dur * .42);
      return tl;
    },
    sobre(v) { sobre = v; },
    arrastrar(dxPx) { arrastrando = true; const k = alPx(); const d = dxPx * k / Math.max(e.s * .3, .01); e.giro += d; e.vel = d * 60; },
    soltar(vel) { arrastrando = false; e.vel = THREE.MathUtils.clamp(vel, -24, 24); },
    // al tocarla: rebote de gominola. Se aplasta, salta estirándose con una vuelta entera, cae, se aplasta otra
    // vez y se queda temblando como la goma. En el árbol, además, salta la estrella
    destapar() {
      const tl = gsap.timeline();
      tl.to(e, { aplasta: 1, duration: .16, ease: 'power2.out' })
        .to(e, { aplasta: -.7, salto: .22, duration: .26, ease: 'power2.out' })
        .to(e, { giro: e.giro + Math.PI * 2, duration: .7, ease: 'power2.inOut' }, '<')
        .to(e, { aplasta: 0, salto: 0, duration: .3, ease: 'power2.in' }, '-=.38')
        .to(e, { aplasta: .7, duration: .1, ease: 'power1.out' })
        .to(e, { aplasta: 0, duration: 1.1, ease: 'elastic.out(1.2, .28)' });
      if (actual !== 'fresa') tl.to(e, { tapa: 1, duration: .28, ease: 'power3.out' }, .3).to(e, { tapa: 0, duration: .9, ease: 'elastic.out(1, .45)' }, .9);
      return tl;
    },
    apagar() { viva = false; },
  };
}

/* ── las golosinas de Vidal. Todas miden 1 de alto y están centradas: así el ancla del DOM manda el tamaño.
   Cada una tiene su «tapa» (lo que salta al tocarla): la corona de la fresa, la estrella del árbol. ── */
function armarGolosinas(g, { color, hoja, renderer }) {
  const golosinas = { fresa: armarFresa(g, { color, hoja, renderer }) };
  // el árbol de gominola de Vidal (goma con azúcar), decorado con bolitas de goma brillantes y la estrella de
  // Vidal arriba. Dos colores de árbol, como en la bolsa: verde y rojo
  const azucar = texturaAzucar(renderer), granito = texturaGranito();
  const BOLAS = { rosa: '#ff3d8b', morada: '#8a3bd6', verde: '#8fdc3c' };
  golosinas['arbol-verde'] = armarArbol(g, { color: '#46b52f', bolas: [BOLAS.rosa, BOLAS.morada, '#ff6db1'], azucar, granito });
  golosinas['arbol-rojo'] = armarArbol(g, { color: '#e8394f', bolas: [BOLAS.verde, BOLAS.morada, '#ffffff'], azucar, granito });
  // las bolitas sueltas (para las fotos de los fondos)
  for (const [k, c] of Object.entries(BOLAS)) golosinas[`bola-${k}`] = armarBolaSuelta(g, { color: c });
  return golosinas;
}

// la fresa: goma translúcida y brillante, con relieve suave de semillas y la corona de hojas en punta
function armarFresa(g, { color, hoja, renderer }) {
  const grupo = new THREE.Group();
  g.add(grupo);
  const base = -.5;
  const P = [[0, 0], [.07, .02], [.17, .09], [.26, .2], [.33, .32], [.375, .45], [.39, .56], [.375, .66], [.33, .73], [.24, .785], [.12, .812], [0, .815]];
  // el perfil suavizado, con muchos puntos: las semillas son relieve de verdad (cada una brilla como la goma)
  const curva = new THREE.SplineCurve(P.map(([x, y]) => new THREE.Vector2(x, y)));
  const geo = new THREE.LatheGeometry(curva.getSpacedPoints(140), 220, 0, Math.PI * 2);
  relieveSemillas(geo);
  // la goma: se deja atravesar por la luz (transmission) y brilla por dentro (emisivo suave), con barniz
  const goma = new THREE.MeshPhysicalMaterial({
    color, roughness: .18, clearcoat: 1, clearcoatRoughness: .04, transmission: .55, thickness: .6, ior: 1.42,
    attenuationColor: new THREE.Color(color), attenuationDistance: .35,
    emissive: new THREE.Color(color), emissiveIntensity: .22, sheen: .6, sheenRoughness: .35, sheenColor: new THREE.Color('#ffb3c4'),
    specularIntensity: 1,
  });
  const cuerpo = new THREE.Mesh(geo, goma);
  cuerpo.position.y = base;
  cuerpo.scale.z = .76;
  grupo.add(cuerpo);

  const PIV = .74;
  const tapa = new THREE.Group();
  const corona = new THREE.Group();
  corona.position.y = -PIV; corona.scale.z = .76;
  tapa.add(corona);
  const verde = new THREE.MeshPhysicalMaterial({
    color: hoja, roughness: .18, clearcoat: 1, clearcoatRoughness: .05, transmission: .45, thickness: .4, ior: 1.42,
    attenuationColor: new THREE.Color(hoja), attenuationDistance: .3, emissive: new THREE.Color(hoja), emissiveIntensity: .18,
    sheen: .5, sheenColor: new THREE.Color('#d6ffc4'), bumpMap: texturaNervios(renderer), bumpScale: 1,
  });
  const capPerfil = [[.392, .6], [.39, .62], ...P.filter(([, y]) => y > .62).map(([x, y]) => [x * 1.035 + .008, y + .014]), [0, .84]].map(([x, y]) => new THREE.Vector2(x, y));
  const cap = new THREE.LatheGeometry(capPerfil, 220);
  const pos = cap.attributes.position, HOJAS = 7;
  for (let k = 0; k < pos.count; k++) {
    const y = pos.getY(k);
    if (y > .63) continue;
    const phi = Math.atan2(pos.getX(k), pos.getZ(k));
    const f = ((phi / (Math.PI * 2)) * HOJAS % 1 + 1) % 1;
    const punta = Math.pow(1 - Math.abs(f * 2 - 1), 2.2);
    pos.setY(k, y - .2 * punta + .04);
    const enc = 1 - .05 * punta;
    pos.setX(k, pos.getX(k) * enc); pos.setZ(k, pos.getZ(k) * enc);
  }
  cap.computeVertexNormals();
  corona.add(new THREE.Mesh(cap, verde));
  const rabo = new THREE.Mesh(new THREE.CylinderGeometry(.02, .03, .09, 16), verde);
  rabo.position.y = .865; rabo.rotation.z = .25;
  corona.add(rabo);
  const tapaY = base + PIV;
  tapa.position.y = tapaY;
  grupo.add(tapa);
  return { grupo, tapa, tapaY };
}

// un montoncito de cuatro gominolas: tres en la base y una arriba, apoyada entre ellas. Al tocarlo salta entero.
// el árbol de gominola: la silueta de los arbolitos de Vidal (tres pisos con el borde ondulado y un tronquito),
// extruida con un bisel grande para que quede abombada como la goma, cubierta de azúcar. Encima, bolitas de goma
// brillantes de colores, por delante y por detrás, y la estrella amarilla de Vidal arriba (la «tapa»)
function armarArbol(g, { color, bolas, azucar, granito }) {
  const grupo = new THREE.Group();
  g.add(grupo);
  const der = [[0, .44], [.06, .37], [.13, .28], [.2, .19], [.15, .16], [.1, .155], [.18, .07], [.26, -.02], [.32, -.08], [.24, -.11], [.16, -.105], [.24, -.19], [.33, -.27], [.4, -.33], [.3, -.36], [.19, -.34], [.08, -.36], [.075, -.47]];
  const pts = [...der, ...der.slice().reverse().map(([x, y]) => [-x, y]).slice(1)].map(([x, y]) => new THREE.Vector2(x, y));
  const forma = new THREE.Shape();
  forma.moveTo(pts[0].x, pts[0].y);
  forma.splineThru([...pts.slice(1), pts[0]]);
  const PROF = .14, BISEL = .07;
  const geo = new THREE.ExtrudeGeometry(forma, { depth: PROF, bevelEnabled: true, bevelThickness: BISEL, bevelSize: .05, bevelSegments: 10, curveSegments: 10, steps: 1 });
  geo.translate(0, 0, -PROF / 2);
  geo.computeVertexNormals();
  const goma = new THREE.MeshPhysicalMaterial({
    color, roughness: .42, emissive: new THREE.Color(color), emissiveIntensity: .34, sheen: .3, sheenRoughness: .6, sheenColor: new THREE.Color('#ffffff'),
    clearcoat: .4, clearcoatRoughness: .35, bumpMap: azucar, bumpScale: 1.4,
  });
  const cuerpo = new THREE.Group();
  cuerpo.add(new THREE.Mesh(geo, goma));
  // el azúcar: la misma forma, apenas más grande, blanca solo en los granos
  const g2 = granito.clone(); g2.repeat.set(1.6, 1.6); g2.needsUpdate = true;
  const capa = new THREE.Mesh(geo, new THREE.MeshPhysicalMaterial({ color: '#ffffff', alphaMap: g2, transparent: true, opacity: .62, roughness: .3, clearcoat: .6, emissive: new THREE.Color('#ffffff'), emissiveIntensity: .12, depthWrite: false }));
  capa.scale.set(1.012, 1.012, 1.04);
  cuerpo.add(capa);
  // las bolitas: medio hundidas en la goma, por delante y por detrás
  const FRENTE = PROF / 2 + BISEL - .012;
  const LUGARES = [[0, .29, .034], [-.07, .22, .03], [.08, .2, .028], [-.13, .04, .036], [.12, .06, .034], [0, .1, .03], [.22, -.06, .03], [-.21, -.05, .03], [-.27, -.25, .038], [-.1, -.18, .036], [.1, -.24, .038], [.28, -.24, .034], [0, -.3, .03], [.04, -.06, .03]];
  LUGARES.forEach(([x, y, r], k) => {
    const c = bolas[k % bolas.length];
    const mat = new THREE.MeshPhysicalMaterial({ color: c, roughness: .16, clearcoat: 1, clearcoatRoughness: .05, emissive: new THREE.Color(c), emissiveIntensity: .22, sheen: .3 });
    const bola = new THREE.Mesh(new THREE.SphereGeometry(r * 1.35, 32, 16), mat);
    bola.position.set(x, y, FRENTE);
    cuerpo.add(bola);
    if (k % 2) { const atras = bola.clone(); atras.position.set(-x, y - .02, -FRENTE); cuerpo.add(atras); }
  });
  cuerpo.position.y = -.02;
  grupo.add(cuerpo);
  // la estrella de Vidal: amarilla, de goma con azúcar, arriba del todo
  const estrella = new THREE.Shape();
  for (let k = 0; k < 10; k++) {
    const a = Math.PI / 2 + k * Math.PI / 5, r = k % 2 ? .045 : .1;
    k ? estrella.lineTo(Math.cos(a) * r, Math.sin(a) * r) : estrella.moveTo(Math.cos(a) * r, Math.sin(a) * r);
  }
  const geoE = new THREE.ExtrudeGeometry(estrella, { depth: .05, bevelEnabled: true, bevelThickness: .03, bevelSize: .018, bevelSegments: 6 });
  geoE.translate(0, 0, -.025);
  const amarillo = new THREE.MeshPhysicalMaterial({ color: '#ffc61a', roughness: .4, emissive: new THREE.Color('#ffc61a'), emissiveIntensity: .3, clearcoat: .5, sheen: .4, sheenColor: new THREE.Color('#ffffff'), bumpMap: azucar, bumpScale: 1 });
  const tapa = new THREE.Group();
  tapa.add(new THREE.Mesh(geoE, amarillo));
  const tapaY = .46;
  tapa.position.y = tapaY;
  grupo.add(tapa);
  grupo.scale.setScalar(.95);
  return { grupo, tapa, tapaY };
}

// una bolita suelta (solo para las fotos de los fondos)
function armarBolaSuelta(g, { color }) {
  const grupo = new THREE.Group();
  g.add(grupo);
  const tapa = new THREE.Group();
  tapa.add(new THREE.Mesh(new THREE.SphereGeometry(.4, 48, 24), new THREE.MeshPhysicalMaterial({ color, roughness: .16, clearcoat: 1, clearcoatRoughness: .05, emissive: new THREE.Color(color), emissiveIntensity: .22 })));
  grupo.add(tapa);
  return { grupo, tapa, tapaY: 0 };
}

// los granos de azúcar (alphaMap de la capa de azúcar): cristales chicos al azar, más densos que grandes
function texturaGranito() {
  const c = document.createElement('canvas');
  c.width = c.height = 1024;
  const g = c.getContext('2d');
  g.fillStyle = '#000'; g.fillRect(0, 0, 1024, 1024);
  let s = 3; const azar = () => (s = (s * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < 26000; i++) {
    const t = azar() < .9 ? 1.5 + azar() * 2.5 : 4 + azar() * 4;
    const v = 140 + azar() * 115 | 0;
    g.fillStyle = `rgb(${v},${v},${v})`;
    g.save(); g.translate(azar() * 1024, azar() * 1024); g.rotate(azar() * Math.PI);
    g.fillRect(-t / 2, -t / 2, t, t * (.7 + azar() * .6)); g.restore();
  }
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(3, 1.5);
  return t;
}

// el azúcar: granos finos al azar (bump map de los dedos)
function texturaAzucar(renderer) {
  const c = document.createElement('canvas');
  c.width = c.height = 512;
  const g = c.getContext('2d');
  g.fillStyle = '#7a7a7a'; g.fillRect(0, 0, 512, 512);
  let semilla = 7; const azar = () => (semilla = (semilla * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < 9000; i++) {
    const v = 120 + azar() * 135 | 0;
    g.fillStyle = `rgb(${v},${v},${v})`;
    const t = 2 + azar() * 4;
    g.fillRect(azar() * 512, azar() * 512, t, t);
  }
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(9, 3); // la cúpula estira el mapa alrededor: así los granos quedan redondos
  t.anisotropy = renderer.capabilities.getMaxAnisotropy();
  return t;
}

// las semillas en relieve: filas en tresbolillo de cúpulas redondas, cada una con un hoyito abajo, como la gominola
function relieveSemillas(geo) {
  const pos = geo.attributes.position, FILAS = 8, POR_FILA = 13;
  for (let k = 0; k < pos.count; k++) {
    const x = pos.getX(k), y = pos.getY(k), z = pos.getZ(k), r = Math.hypot(x, z);
    if (r < .05 || y > .56 || y < .06) continue;
    const phi = Math.atan2(x, z);
    let alto = 0;
    const fila = (y - .08) / .46 * (FILAS - 1);
    for (const f of [Math.floor(fila), Math.ceil(fila)]) {
      if (f < 0 || f >= FILAS) continue;
      const yf = .08 + f / (FILAS - 1) * .46, n = Math.max(6, Math.round(POR_FILA * (r / .39)));
      const paso = Math.PI * 2 / n, desf = (f % 2) * paso / 2;
      const j = Math.round((phi - desf) / paso), dphi = phi - desf - j * paso;
      const dx = dphi * r, dy = y - yf, d = Math.hypot(dx / .048, dy / .05);
      if (d < 1) alto = Math.max(alto, .011 * Math.cos(d * Math.PI / 2) ** 1.4 - (dy < -.014 && d < .5 ? .004 : 0));
    }
    if (alto) { const k2 = (r + alto) / r; pos.setX(k, x * k2); pos.setZ(k, z * k2); }
  }
  geo.computeVertexNormals();
}

// el relieve de las semillas: filas de gotas en tresbolillo (bump map del cuerpo)
function texturaSemillas(renderer) {
  const c = document.createElement('canvas');
  c.width = 1024; c.height = 512;
  const g = c.getContext('2d');
  g.fillStyle = '#808080'; g.fillRect(0, 0, 1024, 512);
  const filas = 11, cols = 22;
  for (let f = 0; f < filas; f++) for (let k = 0; k < cols; k++) {
    const x = (k + (f % 2) * .5) / cols * 1024, y = 40 + f / filas * 400;
    const gr = g.createRadialGradient(x, y - 4, 1, x, y, 20);
    gr.addColorStop(0, '#ffffff'); gr.addColorStop(.55, '#b0b0b0'); gr.addColorStop(1, 'rgba(128,128,128,0)');
    g.fillStyle = gr;
    g.beginPath(); g.ellipse(x, y, 13, 16, 0, 0, Math.PI * 2); g.fill();
    g.fillStyle = 'rgba(60,60,60,.35)';
    g.beginPath(); g.ellipse(x, y + 12, 9, 4, 0, 0, Math.PI * 2); g.fill();
  }
  const t = new THREE.CanvasTexture(c);
  t.wrapS = THREE.RepeatWrapping;
  t.anisotropy = renderer.capabilities.getMaxAnisotropy();
  return t;
}
// los nervios de las hojas
function texturaNervios(renderer) {
  const c = document.createElement('canvas');
  c.width = c.height = 256;
  const g = c.getContext('2d');
  g.fillStyle = '#808080'; g.fillRect(0, 0, 256, 256);
  g.strokeStyle = '#4a4a4a'; g.lineWidth = 5;
  g.beginPath(); g.moveTo(128, 0); g.lineTo(128, 256); g.stroke();
  g.lineWidth = 3;
  for (let y = 20; y < 256; y += 34) { g.beginPath(); g.moveTo(128, y); g.lineTo(40, y + 40); g.moveTo(128, y); g.lineTo(216, y + 40); g.stroke(); }
  const t = new THREE.CanvasTexture(c);
  t.anisotropy = renderer.capabilities.getMaxAnisotropy();
  return t;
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
