import*as e from"three";import{RectAreaLightUniformsLib as V}from"./assets/vendor/addons/lights/RectAreaLightUniformsLib.js";import{RoundedBoxGeometry as B}from"./assets/vendor/addons/geometries/RoundedBoxGeometry.js";const S=(i,r,t)=>new e.Color().setRGB(i,r,t,e.LinearSRGBColorSpace);export const MAGENTA=new e.Color("#D63C7A"),VIOLETA=new e.Color("#6B4BD6"),AMBAR=new e.Color("#FFB36B");const a={piso:-70,pared:-650,espesor:14,salon:-900,arco:{x:14,ancho:82,alto:124},columna:{x:-100,z:-560,r:19},plinto:{x:94,z:-505,w:58,h:30,d:40},esfera:{r:15},inclinacion:e.MathUtils.degToRad(-2.2)},G=`
varying vec3 vP; varying vec3 vN;
void main() {
  vec4 w = modelMatrix * vec4(position, 1.0);
  vP = w.xyz;
  vN = normalize(mat3(modelMatrix) * normal);
  gl_Position = projectionMatrix * viewMatrix * w;
}`,N=`
uniform vec3 uColor; uniform float uBrillo; uniform float uTiempo; uniform float uFiesta;
uniform vec3 uAcento; uniform vec3 uMagenta; uniform vec3 uVioleta; uniform vec3 uAmbar;
uniform vec3 uLuzDir; uniform vec3 uLuzCol; uniform vec3 uCam;
uniform vec4 uColumna; uniform vec4 uEsfera; uniform vec4 uPlinto; uniform float uPlintoAlto;
uniform vec4 uArco; uniform float uPiso; uniform float uPared; uniform float uSalon;
varying vec3 vP; varying vec3 vN;

float sombraCilindro(vec3 P, vec3 L, vec2 c, float r) {
  vec2 d = normalize(L.xz);
  vec2 toC = c - P.xz;
  float t = dot(toC, d);
  if (t <= 0.0) return 1.0;
  float dist = abs(toC.x * d.y - toC.y * d.x);
  float pen = r * 0.35 + t * 0.16;
  return smoothstep(r - pen, r + pen, dist);
}
float sombraEsfera(vec3 P, vec3 L, vec3 C, float r) {
  vec3 toC = C - P;
  float t = dot(toC, L);
  if (t <= 0.0) return 1.0;
  float d = length(toC - L * t);
  float pen = r * 0.4 + t * 0.14;
  return smoothstep(r - pen, r + pen, d);
}
// el plinto como una c\xE1psula horizontal (segmento en X)
float sombraCapsula(vec3 P, vec3 L, vec3 a, vec3 b, float r) {
  float mejor = 1.0;
  for (int i = 0; i < 4; i++) {
    vec3 C = mix(a, b, float(i) / 3.0);
    mejor = min(mejor, sombraEsfera(P, L, C, r));
  }
  return mejor;
}
// distancia al borde del arco (en la pared), negativa adentro
float distArco(vec2 p) {
  vec2 q = p - vec2(uArco.x, uPiso);
  float hw = uArco.y * 0.5, recto = uArco.z - hw;
  if (q.y < recto) return max(abs(q.x) - hw, -q.y);
  return length(vec2(q.x, q.y - recto)) - hw;
}
vec3 colorFiesta(float k) {
  float f = fract(k);
  return f < 0.33 ? uMagenta : (f < 0.66 ? uVioleta : uAcento);
}

void main() {
  vec3 N = normalize(vN);
  vec3 V = normalize(uCam - vP);
  vec3 L = normalize(uLuzDir);
  float salon = step(vP.z, uPared - 15.0);
  float esPiso = step(0.9, N.y) * step(vP.y, uPiso + 0.5);
  float esPared = step(0.9, N.z) * step(uPared - 1.0, vP.z) * step(vP.z, uPared + 1.0);

  if (salon > 0.5) {
    // \u2014\u2014\u2014 el sal\xF3n: penumbra tibia; con fiesta, un resplandor de colores que respira (los discos van despu\xE9s)
    float d = length((vP.xy - vec2(uArco.x, uPiso + 60.0)) / vec2(150.0, 110.0));
    vec3 tibio = uAmbar * 0.11 * exp(-d * d * 1.6);
    float late = 0.75 + 0.25 * sin(uTiempo * 2.1);
    vec3 col1 = mix(uMagenta, uVioleta, 0.5 + 0.5 * sin(uTiempo * 0.45 + vP.x * 0.01));
    vec3 fiesta = col1 * 0.55 * exp(-d * d * 1.2) * late;
    vec3 base = vec3(0.028, 0.016, 0.016);
    vec3 col = base + mix(tibio, tibio * 0.5 + fiesta, uFiesta);
    // piso del sal\xF3n: un poco m\xE1s claro cerca del arco
    col *= mix(1.0, 1.0 + 1.5 * exp(-(uPared - vP.z) / 60.0), esPiso);
    gl_FragColor = vec4(col, 1.0);
    return;
  }

  // \u2014\u2014\u2014 sombras de la luz principal
  float sh = 1.0;
  sh *= sombraCilindro(vP, L, uColumna.xy, uColumna.z);
  sh *= sombraEsfera(vP, L, uEsfera.xyz, uEsfera.w);
  vec3 pa = vec3(uPlinto.x - uPlinto.z * 0.55, uPiso + uPlintoAlto * 0.5, uPlinto.y);
  vec3 pb = vec3(uPlinto.x + uPlinto.z * 0.55, uPiso + uPlintoAlto * 0.5, uPlinto.y);
  sh *= sombraCapsula(vP, L, pa, pb, uPlintoAlto * 0.62);

  // \u2014\u2014\u2014 oclusi\xF3n (rincones y apoyos)
  float ao = 1.0;
  ao *= 1.0 - 0.34 * exp(-max(0.0, vP.y - uPiso) / 16.0) * esPared;
  ao *= 1.0 - 0.3 * exp(-max(0.0, vP.z - uPared) / 22.0) * esPiso;
  float dCol = length(vP.xz - uColumna.xy) - uColumna.z;
  ao *= 1.0 - 0.45 * exp(-max(0.0, dCol) / 9.0) * esPiso;
  vec2 dPl = abs(vP.xz - uPlinto.xy) - vec2(uPlinto.z, uPlinto.w) * 0.5;
  float dPlinto = length(max(dPl, 0.0));
  ao *= 1.0 - 0.42 * exp(-dPlinto / 8.0) * esPiso;
  float dEsf = length(vP - uEsfera.xyz) - uEsfera.w;
  ao *= 1.0 - 0.35 * exp(-max(0.0, dEsf) / 4.0) * step(0.9, N.y);
  // la parte de abajo de las cosas que miran al piso
  ao *= mix(1.0, 0.7, smoothstep(0.0, -1.0, N.y));

  // \u2014\u2014\u2014 luz principal (softbox grande arriba a la izquierda) + cielo y rebote
  float ndl = dot(N, L);
  float envuelve = max((ndl + 0.4) / 1.4, 0.0);
  float caida = clamp(1.05 - (vP.x + 40.0) / 900.0 + (vP.y - uPiso) / 700.0, 0.7, 1.35);
  vec3 luzPrincipal = uLuzCol * mix(envuelve, max(ndl, 0.0), 0.45) * sh * caida * (1.0 - 0.4 * uFiesta);
  vec3 cielo = mix(vec3(0.12, 0.085, 0.07), vec3(0.3, 0.26, 0.24), N.y * 0.5 + 0.5) * (1.0 - 0.3 * uFiesta);
  vec3 col = uColor * (luzPrincipal + cielo * ao) * mix(0.82, 1.0, ao);

  // \u2014\u2014\u2014 brillo de lo laqueado (columna, esfera)
  vec3 Hh = normalize(L + V);
  float spec = pow(max(dot(N, Hh), 0.0), mix(10.0, 120.0, uBrillo)) * uBrillo * sh;
  col += uLuzCol * spec * 0.9 * (1.0 - 0.4 * uFiesta);
  float fres = pow(1.0 - max(dot(N, V), 0.0), 3.0);
  col += vec3(0.95, 0.82, 0.68) * fres * uBrillo * 0.3;

  // \u2014\u2014\u2014 la luz del sal\xF3n que sale por el arco (tibia; con fiesta, de colores que cambian)
  vec3 centroArco = vec3(uArco.x, uPiso + uArco.z * 0.45, uPared - 30.0);
  vec3 toD = centroArco - vP;
  float dd = length(toD);
  vec3 Ld = toD / dd;
  float emite = max(dot(-Ld, vec3(0.0, 0.0, 1.0)), 0.0);
  float recibe = max(dot(N, Ld), 0.0);
  float area = uArco.y * uArco.z;
  float derrame = emite * recibe * area / (dd * dd + area * 0.25);
  vec3 colSalon = mix(uAmbar * 0.16, mix(uMagenta, uVioleta, 0.5 + 0.5 * sin(uTiempo * 0.5)) * 1.25, uFiesta);
  col += uColor * colSalon * derrame * mix(1.6, 2.6, uFiesta);

  // \u2014\u2014\u2014 el borde del arco te\xF1ido con la luz de acento
  float dA = distArco(vP.xy);
  float borde = exp(-max(0.0, dA) / 22.0) * esPared;
  col += uColor * uAcento * borde * (0.10 + 0.32 * uFiesta);
  // el canto interior del arco (la luz del sal\xF3n lo pega de lleno)
  float canto = (1.0 - esPared) * (1.0 - esPiso) * step(uPared - 15.0, vP.z) * step(vP.z, uPared + 1.0) * step(abs(N.z), 0.5);
  col += uColor * colSalon * canto * 1.4;

  // \u2014\u2014\u2014 manchitas de bola de espejos (solo con fiesta)
  if (uFiesta > 0.01) {
    vec3 manchas = vec3(0.0);
    vec2 q = esPiso > 0.5 ? vec2(vP.x, (vP.z - uPared) * -0.9 + uPiso) : vP.xy;
    for (int i = 0; i < 9; i++) {
      float fi = float(i);
      vec2 c = vec2(sin(uTiempo * (0.07 + fi * 0.011) + fi * 1.73) * 210.0, uPiso + 40.0 + cos(uTiempo * (0.05 + fi * 0.013) + fi * 2.31) * 75.0);
      float d = length(q - c);
      manchas += colorFiesta(fi * 0.37) * smoothstep(8.5, 3.0, d);
    }
    col += manchas * uFiesta * 1.5 * (esPiso + esPared);
  }
  gl_FragColor = vec4(col, 0.0);
}`;function d(i,r,t){return new e.ShaderMaterial({vertexShader:G,fragmentShader:N,uniforms:{...t,uColor:{value:new e.Color(i)},uBrillo:{value:r}}})}export function crearSet({movil:i=!1}={}){const r=new e.Scene,t=new e.PerspectiveCamera(16,1,20,3e3),o=a.arco,n={uTiempo:{value:0},uFiesta:{value:0},uAcento:{value:new e.Color("#D63C7A")},uMagenta:{value:MAGENTA.clone()},uVioleta:{value:VIOLETA.clone()},uAmbar:{value:AMBAR.clone()},uLuzDir:{value:new e.Vector3(-.52,.58,.63).normalize()},uLuzCol:{value:S(1.3,1.04,.76)},uCam:{value:new e.Vector3},uColumna:{value:new e.Vector4(a.columna.x,a.columna.z,a.columna.r,0)},uEsfera:{value:new e.Vector4(a.plinto.x,a.piso+a.plinto.h+a.esfera.r,a.plinto.z,a.esfera.r)},uPlinto:{value:new e.Vector4(a.plinto.x,a.plinto.z,a.plinto.w,a.plinto.d)},uPlintoAlto:{value:a.plinto.h},uArco:{value:new e.Vector4(o.x,o.ancho,o.alto,0)},uPiso:{value:a.piso},uPared:{value:a.pared},uSalon:{value:a.salon}},c=new e.Mesh(new e.PlaneGeometry(1600,900,1,1).rotateX(-Math.PI/2),d("#CF9A72",0,n));c.position.set(0,a.piso,-520);const l=new e.Shape;l.moveTo(-800,a.piso-20),l.lineTo(800,a.piso-20),l.lineTo(800,420),l.lineTo(-800,420),l.closePath();const s=new e.Path,u=o.ancho/2,f=o.alto-u;s.moveTo(o.x-u,a.piso-8),s.lineTo(o.x+u,a.piso-8),s.lineTo(o.x+u,a.piso+f),s.absarc(o.x,a.piso+f,u,0,Math.PI,!1),s.lineTo(o.x-u,a.piso-8),l.holes.push(s);const y=new e.ExtrudeGeometry(l,{depth:a.espesor,bevelEnabled:!1,curveSegments:32});y.translate(0,0,a.pared-a.espesor);const p=new e.Mesh(y,d("#E6BA8E",0,n)),F=new e.Mesh(new e.PlaneGeometry(900,600),d("#3a2420",0,n));F.position.set(0,a.piso+260,a.salon);const L=new e.Mesh(new e.CylinderGeometry(a.columna.r,a.columna.r,520,i?32:64),d("#B8743A",.75,n));L.position.set(a.columna.x,a.piso+260,a.columna.z);const v=a.plinto,T=new e.Mesh(new B(v.w,v.h,v.d,3,2.5),d("#3A2219",.35,n));T.position.set(v.x,a.piso+v.h/2,v.z);const E=new e.Mesh(new e.SphereGeometry(a.esfera.r,i?32:64,i?20:40),d("#C9A35A",.85,n));E.position.set(v.x,a.piso+v.h+a.esfera.r,v.z),r.add(c,p,F,L,T,E);const z=new e.Vector3,A=new e.Vector4;function R(){let x=1,m=1,h=0,P=0;for(const[C,b]of[[o.x-u,a.piso],[o.x+u,a.piso],[o.x-u,a.piso+o.alto],[o.x+u,a.piso+o.alto]]){z.set(C,b,a.pared).project(t);const w=(z.x+1)/2,g=(z.y+1)/2;x=Math.min(x,w),h=Math.max(h,w),m=Math.min(m,g),P=Math.max(P,g)}return A.set(x,m,h,P),A}return{escena:r,camara:t,uniforms:n,rectArco:A,actualizar({aspecto:x,puntero:m,t:h,fiesta:P,acento:C}){const b=m.x*5.5,w=-m.y*3.2;t.aspect=x,t.position.set(b,w,0);const g=-600;t.lookAt(b*.15,w*.15+Math.tan(a.inclinacion)*-g,g),t.updateProjectionMatrix(),t.updateMatrixWorld(),n.uCam.value.copy(t.position),n.uTiempo.value=h,n.uFiesta.value=P,n.uAcento.value.copy(C),R()}}}const q=`
uniform sampler2D tIn; uniform vec2 uDir; varying vec2 vUv;
void main() {
  vec4 c = texture2D(tIn, vUv) * 0.2270270270;
  c += texture2D(tIn, vUv + uDir * 1.3846153846) * 0.3162162162;
  c += texture2D(tIn, vUv - uDir * 1.3846153846) * 0.3162162162;
  c += texture2D(tIn, vUv + uDir * 3.2307692308) * 0.0702702703;
  c += texture2D(tIn, vUv - uDir * 3.2307692308) * 0.0702702703;
  gl_FragColor = c;
}`,M=`
varying vec2 vUv;
void main() { vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }`;export function crearDesenfoque(i){const r=new e.ShaderMaterial({vertexShader:M,fragmentShader:q,uniforms:{tIn:{value:null},uDir:{value:new e.Vector2}},depthTest:!1,depthWrite:!1}),t=new i(r);return{aplicar(o,n,c,l){const s=n.width,u=n.height;for(const f of l)r.uniforms.tIn.value=n.texture,r.uniforms.uDir.value.set(f/s,0),o.setRenderTarget(c),t.render(o),r.uniforms.tIn.value=c.texture,r.uniforms.uDir.value.set(0,f/u),o.setRenderTarget(n),t.render(o)},dispose(){r.dispose(),t.dispose()}}}const D=26,I=`
uniform sampler2D tSet; uniform vec4 uArco; uniform float uTiempo; uniform float uFiesta; uniform vec2 uRes;
uniform vec3 uAcento; uniform vec3 uMagenta; uniform vec3 uVioleta; uniform vec3 uAmbar;
uniform vec4 uD[${D}];
varying vec2 vUv;
void main() {
  vec4 s = texture2D(tSet, vUv);
  vec3 col = s.rgb;
  float mascara = s.a;
  if (mascara > 0.002) {
    vec2 a0 = uArco.xy, a1 = uArco.zw;
    vec2 tam = a1 - a0;
    float asp = uRes.x / uRes.y;
    vec3 bok = vec3(0.0);
    for (int i = 0; i < ${D}; i++) {
      vec4 d = uD[i];
      float fi = float(i);
      // posici\xF3n en el arco (0..1), deriva lenta; con fiesta se mueven m\xE1s y laten
      vec2 p = d.xy + vec2(sin(uTiempo * (0.11 + 0.05 * d.w) + fi * 1.9), cos(uTiempo * (0.09 + 0.04 * d.w) + fi * 2.7)) * mix(0.015, 0.07, uFiesta);
      vec2 c = a0 + p * tam;
      float rh = d.z * tam.y * 0.62;                                   // radio en alto de pantalla
      vec2 dq = (vUv - c) * vec2(asp, 1.0);
      float dist = length(dq) / max(1e-4, rh);
      float disco = smoothstep(1.0, 0.86, dist);
      float aro = smoothstep(0.62, 0.95, dist) * disco;
      float late = mix(1.0, 0.7 + 0.3 * sin(uTiempo * (2.2 + d.w) + fi * 1.3), uFiesta);
      vec3 cf = fi < 8.0 ? uMagenta : (fi < 15.0 ? uVioleta : (fi < 20.0 ? uAcento : uAmbar));
      vec3 cc = mix(uAmbar * vec3(1.0, 0.85, 0.7), cf, uFiesta * step(0.25, fract(d.w * 3.1)));
      // con fiesta 0 quedan pocos discos tibios y tenues
      float presente = mix(step(fract(d.w * 7.3), 0.38) * 0.22, 1.0, uFiesta);
      bok += cc * (disco * 0.5 + aro * 0.35) * presente * late;
    }
    col += bok * mascara * mix(0.5, 1.6, uFiesta);
  }
  gl_FragColor = vec4(col, 1.0);
}`;export function crearPlanoFondo(){const i=[];let r=4242;const t=()=>(r=r*16807%2147483647,r/2147483647);for(let l=0;l<D;l++)i.push(new e.Vector4(.06+t()*.88,.05+t()*.85,.035+t()*t()*.11,t()));const o={tSet:{value:null},uArco:{value:new e.Vector4(.4,.2,.6,.6)},uTiempo:{value:0},uFiesta:{value:0},uRes:{value:new e.Vector2(1,1)},uAcento:{value:new e.Color("#D63C7A")},uMagenta:{value:MAGENTA.clone()},uVioleta:{value:VIOLETA.clone()},uAmbar:{value:AMBAR.clone()},uD:{value:i}},n=new e.ShaderMaterial({vertexShader:M,fragmentShader:I,uniforms:o,depthTest:!1,depthWrite:!1}),c=new e.Mesh(new e.PlaneGeometry(2,2),n);return c.frustumCulled=!1,c.renderOrder=-1e3,{plano:c,uniforms:o}}export function crearEntorno(i){const r=new e.Scene,t=new e.Mesh(new e.SphereGeometry(60,48,24),new e.ShaderMaterial({side:e.BackSide,depthWrite:!1,vertexShader:"varying vec3 vD; void main(){ vD = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }",fragmentShader:`varying vec3 vD; void main(){
        float y = vD.y;
        vec3 suelo = vec3(0.52, 0.42, 0.33);
        vec3 hor = vec3(0.86, 0.74, 0.62);
        vec3 cielo = vec3(1.18, 1.1, 1.0);
        vec3 c = y < 0.0 ? mix(hor, suelo, smoothstep(0.0, 0.32, -y)) : mix(hor, cielo, smoothstep(0.0, 0.7, y));
        c *= 1.0 - 0.45 * exp(-pow((y + 0.1) / 0.06, 2.0)) * (1.0 - smoothstep(0.2, 0.8, vD.z));
        gl_FragColor = vec4(c, 1.0); }`}));r.add(t);const o=(l,s,u,f,y=16777215)=>{const p=new e.Mesh(new e.PlaneGeometry(l,s),new e.MeshBasicMaterial({color:new e.Color(y).multiplyScalar(u),side:e.DoubleSide}));p.position.set(...f),p.lookAt(0,0,0),r.add(p)};o(16,16,3.4,[0,22,-2],16774118),o(3.2,26,5.5,[-20,5,4],16773344),o(3.2,26,3.4,[20,5,2],16771548),o(26,12,1.6,[0,6,22],16774378),o(15,18,1.15,[-14,-3,13],16774120),o(34,14,1.1,[0,-9,19],16773602),o(16,12,1.05,[-15,-15,3],16772829),o(20,3,2.6,[0,12,-20],16770252),o(10,6,1.3,[12,-2,-20],16756848),o(3,16,3.4,[14,-6,14],16777215),o(3,18,3.6,[-16,3,-11],16774894),o(7,26,.03,[20,2,-9],1709588),o(7,26,.03,[-24,2,6],1709588),o(30,4,.05,[0,-3,-22],2366488);const n=new e.PMREMGenerator(i),c=n.fromScene(r,.025,.1,120);return n.dispose(),r.traverse(l=>{l.isMesh&&(l.geometry.dispose(),l.material.dispose())}),c.texture}export function crearLuces(i){V.init();const r=new e.RectAreaLight(16777215,0,30,70);r.position.set(-64,22,-132),r.lookAt(-6,0,-86);const t=new e.RectAreaLight(16777215,0,30,70);t.position.set(66,14,-128),t.lookAt(6,0,-86);const o=new e.RectAreaLight(16777215,0,70,18);o.position.set(-10,68,-78),o.lookAt(0,0,-90),i.add(r,t,o);const n=new e.Color,c=S(1,.82,.62);return{actualizar(l,s){r.color.copy(l),r.intensity=4.6+4*s,n.copy(c).lerp(MAGENTA.clone().lerp(VIOLETA,.45),s),t.color.copy(n),t.intensity=3.6+5*s,o.color.copy(c),o.intensity=2.4}}}const U=`
precision highp float;
uniform sampler2D tEscena; uniform sampler2D tBrillo;
uniform float uBrilloFuerza; uniform float uLuz; uniform float uGrano; uniform float uSemilla; uniform vec2 uRes;
varying vec2 vUv;
vec3 neutral(vec3 color) {
  const float INI = 0.8 - 0.04;
  const float DES = 0.15;
  float x = min(color.r, min(color.g, color.b));
  float off = x < 0.08 ? x - 6.25 * x * x : 0.04;
  color -= off;
  float pico = max(color.r, max(color.g, color.b));
  if (pico < INI) return color;
  float d = 1.0 - INI;
  float np = 1.0 - d * d / (pico + d - INI);
  color *= np / pico;
  float g = 1.0 - 1.0 / (DES * (pico - np) + 1.0);
  return mix(color, vec3(np), g);
}
vec3 aSRGB(vec3 c) {
  c = clamp(c, 0.0, 1.0);
  return mix(c * 12.92, 1.055 * pow(c, vec3(1.0 / 2.4)) - 0.055, step(0.0031308, c));
}
float hash(vec2 p) { vec3 p3 = fract(vec3(p.xyx) * 0.1031); p3 += dot(p3, p3.yzx + 33.33); return fract((p3.x + p3.y) * p3.z); }
void main() {
  vec3 c = texture2D(tEscena, vUv).rgb;
  vec3 b = texture2D(tBrillo, vUv).rgb * uBrilloFuerza;
  // halaci\xF3n: el brillo se abre tibio (rojizo en el borde), como en la pel\xEDcula
  c += b * vec3(1.0, 0.84, 0.72);
  c *= uLuz;
  c = neutral(max(c, 0.0));
  // color de cine actual: vibrancia (sube lo poco saturado), sin velo
  float l = dot(c, vec3(0.2126, 0.7152, 0.0722));
  float sat = max(c.r, max(c.g, c.b)) - min(c.r, min(c.g, c.b));
  c = max(mix(vec3(l), c, 1.0 + 0.3 * (1.0 - clamp(sat * 2.0, 0.0, 1.0))), 0.0);
  vec3 s = aSRGB(c);
  // contraste suave en S y negros apenas levantados
  s = mix(s, s * s * (3.0 - 2.0 * s), 0.2);
  s = s * 0.988 + 0.01 * uLuz;
  // vi\xF1eta muy suave
  vec2 q = (vUv - 0.5) * vec2(uRes.x / uRes.y, 1.0);
  float vig = smoothstep(0.55, 1.25, length(q * vec2(0.82, 1.0)));
  s *= 1.0 - vig * 0.16;
  // grano fin\xEDsimo que cambia en cada cuadro (no se desliza) + tramado
  float g = hash(gl_FragCoord.xy + uSemilla * 917.0) - 0.5;
  float lum = dot(s, vec3(0.333));
  s += g * uGrano * (0.6 + 0.4 * (1.0 - lum));
  gl_FragColor = vec4(s, 1.0);
}`;export function crearPaseFinal(i,r){const t={tEscena:{value:null},tBrillo:{value:null},uBrilloFuerza:{value:1},uLuz:{value:1},uGrano:{value:.014},uSemilla:{value:0},uRes:{value:new e.Vector2(1,1)}},o=new e.ShaderMaterial({vertexShader:M,fragmentShader:U,uniforms:t,depthTest:!1,depthWrite:!1});class n extends i{constructor(){super(),this.needsSwap=!1,this.fsQuad=new r(o),this.uniforms=t}render(l,s,u){t.tEscena.value=u.texture,l.setRenderTarget(this.renderToScreen?null:s),this.fsQuad.render(l)}dispose(){o.dispose(),this.fsQuad.dispose()}}return new n}export function crearContraluz(){const i=document.createElement("canvas");i.width=i.height=128;const r=i.getContext("2d"),t=r.createRadialGradient(64,64,0,64,64,64);t.addColorStop(0,"rgba(255,255,255,1)"),t.addColorStop(.4,"rgba(255,255,255,0.55)"),t.addColorStop(1,"rgba(255,255,255,0)"),r.fillStyle=t,r.fillRect(0,0,128,128);const o=new e.CanvasTexture(i);return{crear:()=>{const c=new e.Mesh(new e.PlaneGeometry(1,1),new e.MeshBasicMaterial({map:o,color:S(1,.84,.66),transparent:!0,depthWrite:!1,blending:e.AdditiveBlending,opacity:0}));return c.renderOrder=-8,c.frustumCulled=!1,c}}}
