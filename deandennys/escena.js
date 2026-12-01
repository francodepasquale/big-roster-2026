// escena.js — la capa 3D del deck Dean & Dennys × BIG «Con todo»: un set de estudio de un solo color (pared y
// mesa), la caja real de Dean & Dennys, la Smash en 3D (hecha desde cero, burger.js), la B de BIG en 3D y el ticket.
//
//   import { crearEscena } from './escena.js';
//   const escena = await crearEscena(canvas, { movil, reducido, alAterrizar, alLinea });   // null si no hay WebGL
//   escena.estado = { cam, caja, burger, letra, ticket, set, puntero, oscuro }   // lo escribe el deck en cada cuadro
//   escena.render(t);  escena.medir();  escena.rectBurger();  escena.proyectar(x, y, z);  escena.aplastar(f)
//
// La luz es la de una foto de producto (la referencia de MTB): una clave dura desde la izquierda, baja, que deja la
// sombra larga a la derecha sobre la mesa; un entorno de estudio con cajas de luz para los brillos (el brillo grande
// del pan), contraluces finos y tone mapping ACES. Después, la película (pelicula.js): halación y grano.
// Todo en metros de mundo: la mesa es y = 0, la hamburguesa mide ~1,1 de ancho y la caja ~1,23.
import * as THREE from 'three';
import { SVGLoader } from './assets/vendor/SVGLoader.js';
import { crearSet, PALETAS } from './set.js';
import { crearCaja } from './caja.js';
import { crearBurger, MEDIDAS } from './burger.js';
import { crearTicket } from './ticket.js';
import { crearPelicula } from './pelicula.js';

const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
const num = (v, d) => (typeof v === 'number' && Number.isFinite(v) ? v : d);

// el entorno de los reflejos: un estudio oscuro con cajas de luz (la grande arriba a la izquierda, como la clave),
// dos tiras de contraluz, un techo suave y un rebote blanco a la derecha. Abajo, bandera negra (nada de verde en la comida)
function estudio(renderer) {
  const s = new THREE.Scene();
  const cuarto = new THREE.Mesh(new THREE.BoxGeometry(16, 9, 16), new THREE.MeshBasicMaterial({ color: new THREE.Color(.035, .033, .03), side: THREE.BackSide }));
  cuarto.position.y = 2.5;
  s.add(cuarto);
  const luz = (w, h, x, y, z, k, c = [1, .96, .9]) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(c[0] * k, c[1] * k, c[2] * k), side: THREE.DoubleSide }));
    m.position.set(x, y, z); m.lookAt(0, .5, 0); s.add(m);
  };
  luz(3.8, 2.6, -4.4, 3.8, 3.6, 9.5);        // caja de luz principal, del lado de la clave (el brillo del pan)
  luz(.9, 3.8, 4.8, 2.2, -2.6, 1.1);         // tira de contraluz derecha (apenas)
  luz(.8, 3.4, -5, 2, -2.6, 3.4);            // tira de contraluz izquierda
  luz(6, 1.6, 0, 6, .4, 1.4, [1, .98, .95]); // techo suave
  luz(2.8, 1.8, 4.6, 1.1, 3.4, 1.1);         // rebote blanco a la derecha
  luz(4.2, 1.4, .2, -.3, 5.2, 1.6);          // cartón blanco adelante y abajo (levanta la salsa, el queso y las sombras)
  const piso = new THREE.Mesh(new THREE.PlaneGeometry(16, 16), new THREE.MeshBasicMaterial({ color: new THREE.Color(.05, .045, .04) }));
  piso.rotation.x = -Math.PI / 2; piso.position.y = -1.9; s.add(piso);
  const pm = new THREE.PMREMGenerator(renderer);
  const t = pm.fromScene(s, .02).texture;
  pm.dispose();
  return t;
}

// la B de BIG en 3D: el isologo extruido, con bisel, en crema (como una pieza de cerámica esmaltada)
function letraB() {
  const d = document.querySelector('#logo-b path')?.getAttribute('d');
  const grupo = new THREE.Group();
  if (!d) return grupo;
  const ruta = new SVGLoader().parse(`<svg xmlns="http://www.w3.org/2000/svg"><path d="${d}"/></svg>`).paths[0];
  const g = new THREE.ExtrudeGeometry(SVGLoader.createShapes(ruta), { depth: 26, bevelEnabled: true, bevelSize: 2.2, bevelThickness: 3.2, bevelSegments: 5, curveSegments: 24 });
  g.center();
  // el SVG tiene la y hacia abajo: se espeja y se da vuelta el orden de los triángulos para que miren afuera
  const k = 1 / 109;
  g.scale(k, -k, k);
  const p = g.attributes.position;
  for (let i = 0; i < p.count; i += 3) {
    const a = [p.getX(i), p.getY(i), p.getZ(i)];
    p.setXYZ(i, p.getX(i + 2), p.getY(i + 2), p.getZ(i + 2));
    p.setXYZ(i + 2, ...a);
  }
  g.deleteAttribute('normal');
  g.computeVertexNormals();
  g.computeBoundingBox();
  const m = new THREE.Mesh(g, new THREE.MeshPhysicalMaterial({ color: new THREE.Color('#f4ead8'), roughness: .3, metalness: 0, clearcoat: .6, clearcoatRoughness: .18, envMapIntensity: .95 }));
  m.castShadow = true; m.receiveShadow = true;
  m.position.y = -g.boundingBox.min.y;
  grupo.add(m);
  return grupo;
}

export async function crearEscena(canvas, opciones = {}) {
  const movil = !!opciones.movil;
  const reducido = !!opciones.reducido;
  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: false, powerPreference: 'high-performance', preserveDrawingBuffer: !!opciones.captura });
  } catch (e) {
    return null;
  }
  if (!renderer.getContext || !renderer.getContext()) return null;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = num(opciones.exposicion, 1.05);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  const aniso = Math.min(8, renderer.capabilities.getMaxAnisotropy());
  let pr = Math.min(window.devicePixelRatio || 1, 2);

  const scene = new THREE.Scene();
  scene.environment = estudio(renderer);
  const camera = new THREE.PerspectiveCamera(24, 1, .1, 80);
  camera.position.set(0, 1, 6);

  const set = crearSet({ movil });
  set.pintar(PALETAS[opciones.paleta || 'verde']);
  scene.add(set.grupo);

  // luces: la clave dura desde la izquierda y baja (sombra larga a la derecha, como en el estudio), el relleno suave
  // y un contraluz que separa el pan y la caja negra de la pared
  // más baja que antes (unos 28°): la sombra se estira a la derecha, como en la foto de MTB
  const DIR_CLAVE = new THREE.Vector3(-5, 3, 2.5).normalize();
  const clave = new THREE.DirectionalLight(0xfff1e2, 2.9);
  clave.castShadow = true;
  const TAM = movil ? 1024 : 2048;
  clave.shadow.mapSize.set(TAM, TAM);
  clave.shadow.bias = -.00025; clave.shadow.normalBias = .006;
  scene.add(clave, clave.target);
  const relleno = new THREE.HemisphereLight(0xfff6ea, 0x5a5042, .5);
  scene.add(relleno);
  // el contraluz viene del mismo lado que la clave (como en la foto de MTB): el borde de luz y el brillo del pan
  // quedan a la izquierda, la derecha cae a la sombra
  const contra = new THREE.DirectionalLight(0xfff8f0, 1.25);
  contra.position.set(-3, 3.6, -4.4);
  scene.add(contra);
  // relleno de frente (desde la cámara, sin sombra): que lo que queda en la sombra de la clave no se empaste
  const frente = new THREE.DirectionalLight(0xfff4e8, .4);
  frente.position.set(.6, 1.1, 6);
  scene.add(frente);

  const [caja, burger] = await Promise.all([
    crearCaja({ aniso }),
    crearBurger({ aniso, reducido, movil, alAterrizar: opciones.alAterrizar }),
  ]);
  scene.add(caja.raiz, burger.raiz);
  const letra = letraB();
  scene.add(letra);
  const ticket = crearTicket({ movil, reducido, alLinea: opciones.alLinea });
  scene.add(ticket.raiz);
  const pelicula = crearPelicula(renderer, { movil });

  let W = 2, H = 2;
  function medir() {
    W = Math.max(2, Math.round(canvas.clientWidth || window.innerWidth));
    H = Math.max(2, Math.round(canvas.clientHeight || window.innerHeight));
    renderer.setPixelRatio(pr);
    renderer.setSize(W, H, false);
    camera.aspect = W / H;
    camera.updateProjectionMatrix();
    set.medir(W, H, pr);
    const db = renderer.getDrawingBufferSize(new THREE.Vector2());
    pelicula.medir(db.x / pr, db.y / pr, pr);
  }
  medir();

  const escena = {
    estado: {
      cam: { p: [0, 1.1, 6], m: [0, .5, 0], fov: 24 },
      caja: { x: 0, z: 0, ry: 0, abre: 1, s: 1 },
      burger: { x: 0, y: 0, z: 0, s: 1, ry: 0, enCaja: 1, modos: {}, abre: 0, destacar: [], desorden: 0, vapor: 0, giro: 0, sube: 0 },
      letra: { x: 2, y: 0, z: 0, s: .6, ry: 0, v: 0 },
      ticket: { x: 1.4, y: 0, z: .4, ancho: .8, v: 0, corte: 0, ry: 0, acostado: 0, plano: .4, cuelgaMax: .74 },
      set: { paleta: opciones.paleta || 'verde', luz: [0, 1.2, 2.6] },
      puntero: { x: 0, y: 0 },
      oscuro: 0,
    },
    medir, burger, caja, ticket, letra, renderer, camera, set, scene, pelicula, luces: { clave, relleno, contra, frente },
    get calidad() { return { pr, fps }; },
    rectBurger, proyectar, aplastar: (f) => burger.aplastar(f),
  };

  // suavizado (la interpolación entre paradas la hace el deck; esto solo evita saltos)
  const S = { cam: null, caja: null, burger: null, letra: null, ticket: null, pu: { x: 0, y: 0 } };
  const v3 = (a) => [num(a?.[0], 0), num(a?.[1], 0), num(a?.[2], 0)];
  function suave(dst, src, claves, a) { for (const k of claves) dst[k] = dst[k] === undefined ? num(src[k], 0) : dst[k] + (num(src[k], dst[k]) - dst[k]) * a; }
  const CC = ['x', 'z', 'ry', 'abre', 's'], CB = ['x', 'y', 'z', 's', 'ry', 'enCaja', 'sube'], CL = ['x', 'y', 'z', 's', 'ry', 'v'], CT = ['x', 'y', 'z', 'ancho', 'v', 'ry', 'acostado', 'plano', 'cuelgaMax'];

  const _v = new THREE.Vector3();
  function proyectar(x, y, z) {
    _v.set(x, y, z).project(camera);
    return { x: (_v.x * .5 + .5) * W, y: (-_v.y * .5 + .5) * H, z: _v.z };
  }
  // el rectángulo de la hamburguesa en pantalla (para tocarla)
  function rectBurger() {
    const rp = burger.raiz.position, s = burger.raiz.scale.x;
    const R = MEDIDAS.radio, A = MEDIDAS.alto;
    const pts = [[-R, 0, 0], [R, 0, 0], [0, A, 0], [-R, A, 0], [R, A, 0], [0, 0, R], [0, A, -R]].map(([x, y, z]) => proyectar(rp.x + x * s, rp.y + y * s, rp.z + z * s));
    const xs = pts.map((p) => p.x), ys = pts.map((p) => p.y);
    return { x: Math.min(...xs), y: Math.min(...ys), w: Math.max(...xs) - Math.min(...xs), h: Math.max(...ys) - Math.min(...ys) };
  }

  // la sombra de la clave se ajusta a lo que hay en cuadro (más definición: sombras de contacto entre capas)
  const _eje = { x: new THREE.Vector3(), y: new THREE.Vector3(), z: new THREE.Vector3() }, _mat = new THREE.Matrix4(), _o = new THREE.Vector3(), _d = new THREE.Vector3();
  const ARRIBA = new THREE.Vector3(0, 1, 0);
  let marcoSombra = '';
  function ajustarSombra(esferas) {
    if (!esferas.length) esferas.push([0, .4, 0, 1]);
    let cx = 0, cz = 0;
    for (const e of esferas) { cx += e[0]; cz += e[2]; }
    cx /= esferas.length; cz /= esferas.length;
    clave.target.position.set(cx, 0, cz);
    clave.position.set(cx, 0, cz).addScaledVector(DIR_CLAVE, 14);
    _mat.lookAt(clave.position, clave.target.position, ARRIBA);
    _mat.extractBasis(_eje.x, _eje.y, _eje.z);
    let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity;
    for (const [x, y, z, r] of esferas) {
      _d.set(x, y, z).sub(clave.position);
      const lx = _d.dot(_eje.x), ly = _d.dot(_eje.y);
      x0 = Math.min(x0, lx - r); x1 = Math.max(x1, lx + r); y0 = Math.min(y0, ly - r); y1 = Math.max(y1, ly + r);
    }
    // redondeado a pasos chicos: no tiembla cuando nada se mueve
    const q = (v) => Math.round(v * 20) / 20;
    const c = clave.shadow.camera;
    const clv = `${q(x0)}|${q(x1)}|${q(y0)}|${q(y1)}|${q(cx)}|${q(cz)}`;
    if (clv !== marcoSombra) {
      marcoSombra = clv;
      Object.assign(c, { left: q(x0) - .05, right: q(x1) + .05, bottom: q(y0) - .05, top: q(y1) + .05, near: 2, far: 26 });
      c.updateProjectionMatrix();
    }
  }

  let tPrev = null, fps = 60, acc = 0, n = 0, malos = 0;
  function render(t) {
    t = num(t, 0);
    const dt = tPrev === null ? 1 / 60 : clamp(t - tPrev, .0001, .05);
    tPrev = t;
    const E = escena.estado;
    const a = (vel) => 1 - Math.exp(-dt * vel);
    if (!S.cam) {
      S.cam = { p: v3(E.cam.p), m: v3(E.cam.m), fov: num(E.cam.fov, 24) };
      S.caja = {}; S.burger = {}; S.letra = {}; S.ticket = {};
      suave(S.caja, E.caja, CC, 1); suave(S.burger, E.burger, CB, 1); suave(S.letra, E.letra, CL, 1); suave(S.ticket, E.ticket, CT, 1);
    }
    const kc = a(16);
    for (let i = 0; i < 3; i++) { S.cam.p[i] += (num(E.cam.p[i], S.cam.p[i]) - S.cam.p[i]) * kc; S.cam.m[i] += (num(E.cam.m[i], S.cam.m[i]) - S.cam.m[i]) * kc; }
    S.cam.fov += (num(E.cam.fov, 24) - S.cam.fov) * kc;
    suave(S.caja, E.caja, CC, a(16));
    suave(S.burger, E.burger, CB, a(18));
    suave(S.letra, E.letra, CL, a(14));
    suave(S.ticket, E.ticket, CT, a(14));
    const pu = E.puntero || { x: 0, y: 0 };
    S.pu.x += (clamp(num(pu.x, 0), -1, 1) - S.pu.x) * a(4);
    S.pu.y += (clamp(num(pu.y, 0), -1, 1) - S.pu.y) * a(4);

    // ——— cámara: la toma más un paralaje leve con el puntero
    const [px, py, pz] = S.cam.p, [mx, my, mz] = S.cam.m;
    camera.position.set(px + S.pu.x * .1, py - S.pu.y * .05, pz);
    camera.lookAt(mx + S.pu.x * .03, my, mz);
    if (Math.abs(camera.fov - S.cam.fov) > .01) { camera.fov = S.cam.fov; camera.updateProjectionMatrix(); }

    // ——— set: la paleta (y la mezcla entre dos, en el viaje de una parada a otra) y la luz de la pared
    const pa = PALETAS[E.set?.paleta] || PALETAS.verde, pb = PALETAS[E.set?.paletaB] || pa;
    set.pintar(pa, pb, clamp(num(E.set?.mezcla, 0), 0, 1));
    const luz = E.set?.luz || [0, 1.2, 2.6];
    set.luz(luz[0], luz[1], luz[2]);

    // ——— caja
    const c = S.caja;
    caja.raiz.position.set(c.x, 0, c.z);
    caja.raiz.rotation.y = c.ry;
    caja.raiz.scale.setScalar(Math.max(1e-4, c.s));
    caja.raiz.visible = c.s > .01;
    caja.actualizar(dt, { abre: E.caja.abre, inmediato: reducido });

    // ——— hamburguesa: en la caja (sigue a la caja) o suelta
    const b = S.burger;
    const enCaja = clamp(b.enCaja, 0, 1);
    const bx = b.x + (c.x - b.x) * enCaja, bz = b.z + (c.z - b.z) * enCaja;
    // (apenas separada del piso de la caja o de la mesa: apoya sin compartir el plano)
    const by = b.y + (caja.medidas.piso * c.s - b.y) * enCaja + (b.sube || 0) + .0006;
    burger.raiz.position.set(bx, by, bz);
    burger.raiz.rotation.y = c.ry * enCaja;
    // adentro de la caja, la hamburguesa se escala con ella (siempre entra)
    burger.raiz.scale.setScalar(Math.max(1e-4, b.s * (1 + (c.s - 1) * enCaja)));
    const vaiven = reducido ? 0 : Math.sin(t * .5) * .04;
    burger.giro.rotation.y = num(b.ry, 0) + num(E.burger.giro, 0) + vaiven * (1 - enCaja) + S.pu.x * .12;
    // adentro de la caja cerrada no se ve
    burger.raiz.visible = b.s > .01 && !(enCaja > .9 && caja.abre < .035);
    burger.actualizar(dt, reducido ? 0 : t, { ...E.burger, techo: 2.4, piso: 0 });

    // ——— la B
    const l = S.letra;
    letra.position.set(l.x, l.y, l.z);
    letra.scale.setScalar(Math.max(1e-4, l.s * clamp(l.v, 0, 1)));
    letra.rotation.y = l.ry;
    letra.visible = l.v > .01 && l.s > .01;

    // ——— ticket
    ticket.actualizar(dt, t, { ...S.ticket, corte: E.ticket.corte, arriba: E.ticket.arriba, despega: E.ticket.despega }, { puntero: S.pu });

    // ——— la sombra: se ajusta a lo que hay en cuadro (esferas aproximadas de cada objeto)
    const esf = [];
    if (caja.raiz.visible && Math.abs(c.x) < 3.4) esf.push([c.x, .42 * c.s, c.z - .1 * c.s, .98 * c.s]);
    if (burger.raiz.visible) {
      let alto = .3;
      for (const k of burger.capas) if (k.o.visible) alto = Math.max(alto, k.o.position.y + k.alto);
      alto = Math.min(alto, 2.6);
      esf.push([bx, by + alto * .5 * b.s, bz, Math.max(.64, alto * .55) * b.s]);
    }
    if (letra.visible && Math.abs(l.x) < 3.4) esf.push([l.x, .55 * l.s, l.z, .7 * l.s]);
    if (ticket.raiz.visible) { const lt = ticket.largoMundo * (S.ticket.v || 1); esf.push([S.ticket.x, S.ticket.y + lt * .5 * (1 - S.ticket.acostado), S.ticket.z, Math.max(.55, lt * .62)]); }
    ajustarSombra(esf);

    // ——— oscurecido (con la ficha abierta): baja las luces
    const osc = (1 - .45 * clamp(num(E.oscuro, 0), 0, 1)) * num(escena.luzDirecta, 1);
    clave.intensity = 2.9 * osc; relleno.intensity = .5 * osc; contra.intensity = 1.25 * osc; frente.intensity = .4 * osc;

    renderer.render(scene, camera);
    pelicula.dibujar(renderer, { vineta: .22 + .3 * (1 - osc) });

    acc += dt; n++;
    if (acc > 1) {
      fps = n / acc;
      if (!opciones.captura && fps < 48 && pr > 1) { malos++; if (malos >= 2) { pr = Math.max(1, pr - .25); medir(); malos = 0; } } else malos = 0;
      acc = 0; n = 0;
    }
  }
  escena.render = render;
  // v5: compilar todos los materiales antes de mostrar nada (también lo que arranca oculto: la hamburguesa adentro de
  // la caja cerrada, la B, el espiral de la salsa). Si no, el primer gesto trababa un momento al abrir la caja
  // (y un dibujado entero con todo a la vista: sube las texturas a la placa y compila los programas de la sombra, que
  // compile() no hace; el primer gesto trababa un cuarto de segundo al aparecer la hamburguesa)
  escena.precompilar = () => {
    const ocultos = [];
    scene.traverse((o) => { if (!o.visible) { ocultos.push(o); o.visible = true; } });
    const influencias = [];
    scene.traverse((o) => { if (o.morphTargetInfluences) { influencias.push([o, o.morphTargetInfluences[0]]); o.morphTargetInfluences[0] = .5; } });
    try {
      renderer.compile(scene, camera);
      scene.traverse((o) => { if (o.material) for (const m of [].concat(o.material)) for (const k of ['map', 'normalMap', 'roughnessMap', 'aoMap', 'clearcoatRoughnessMap', 'clearcoatNormalMap', 'emissiveMap']) if (m[k]) renderer.initTexture(m[k]); });
      renderer.render(scene, camera);
    } catch (e) { /* nada */ }
    for (const [o, v] of influencias) o.morphTargetInfluences[0] = v;
    for (const o of ocultos) o.visible = false;
  };
  return escena;
}
