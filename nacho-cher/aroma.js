import*as o from"three";const T=`
attribute vec4 aRnd; attribute float aTipo;
uniform float uTiempo; uniform float uAroma; uniform vec2 uAncla; uniform float uLado; uniform float uAspecto;
uniform float uTanH; uniform float uProfFoco; uniform float uPx; uniform float uReducido;
varying float vA; varying vec3 vCol; varying float vNitidez;
const float PI2 = 6.2831853;
vec3 enCamara(vec2 ndc, float prof) { return vec3(ndc.x * uTanH * uAspecto * prof, ndc.y * uTanH * prof, -prof); }
void main() {
  float t = uTiempo * (1.0 - uReducido);
  vec2 ndc; float prof; float a;
  if (aTipo < 0.5) {
    // \u2014\u2014\u2014 estela: fase a lo largo del recorrido
    float u = fract(aRnd.x + t * mix(0.035, 0.06, aRnd.y));
    // recorrido: del frasco hacia arriba y hacia su borde, con dos ondas que cambian despacio
    vec2 destino = vec2(uLado * 1.08, 1.12);
    vec2 base = mix(uAncla, destino, smoothstep(0.0, 1.0, u));
    base.y += sin(u * 3.14159) * 0.22;                                // panza hacia arriba
    vec2 dir = normalize(destino - uAncla + 1e-4);
    vec2 perp = vec2(-dir.y, dir.x);
    float onda = sin(u * 7.0 + t * 0.35 + aRnd.z * 0.6) * 0.09 + sin(u * 13.0 - t * 0.21) * 0.04;
    float abre = mix(0.015, 0.2, u);                                  // se ensancha al alejarse
    ndc = base + perp * (onda + (aRnd.w - 0.5) * 2.0 * abre) + dir * (aRnd.z - 0.5) * 0.06;
    // remolino suave
    ndc += vec2(sin(t * 0.6 + aRnd.w * PI2), cos(t * 0.5 + aRnd.z * PI2)) * 0.012 * u;
    prof = uProfFoco * mix(1.04, 1.5, aRnd.y);                       // un poco detr\xE1s del frasco
    a = smoothstep(0.0, 0.08, u) * (1.0 - smoothstep(0.62, 1.0, u));
  } else {
    // \u2014\u2014\u2014 ambiente: elegido sobre los bordes (aRnd.x elige borde y posici\xF3n; el centro queda casi vac\xEDo)
    float e = aRnd.x;
    float s = aRnd.y * 2.0 - 1.0;
    float adentro = aRnd.z;                                           // cu\xE1nto se mete hacia el centro
    if (e < 0.32) ndc = vec2(-1.0 + adentro * 0.42, s);
    else if (e < 0.64) ndc = vec2(1.0 - adentro * 0.42, s);
    else if (e < 0.86) ndc = vec2(s, 1.0 - adentro * 0.36);
    else ndc = vec2(s, -1.0 + adentro * 0.3);
    // deriva: sube despacio y ondula; vuelve a entrar por abajo
    float sube = fract(aRnd.w + t * mix(0.006, 0.02, aRnd.z));
    ndc.y = mod(ndc.y + 1.0 + sube * 2.0, 2.2) - 1.1;
    ndc.x += sin(t * 0.3 + aRnd.w * PI2) * 0.025;
    float capa = fract(aRnd.w * 7.31);
    prof = capa < 0.82 ? uProfFoco * mix(1.15, 2.4, fract(aRnd.y * 3.7)) : uProfFoco * mix(0.55, 0.75, fract(aRnd.x * 5.1));
    a = 0.75 * (0.6 + 0.4 * sin(t * mix(0.6, 1.8, aRnd.z) + aRnd.y * PI2));
  }
  vec3 p = enCamara(ndc, prof);
  gl_Position = projectionMatrix * vec4(p, 1.0);
  // desenfoque: cuanto m\xE1s lejos del plano de foco, m\xE1s grande y m\xE1s tenue
  float coc = abs(prof - uProfFoco) / uProfFoco;
  float tam = mix(1.4, 2.6, fract(aRnd.z * 9.1)) + coc * 26.0;
  gl_PointSize = tam * uPx;
  vNitidez = clamp(1.0 - coc * 2.2, 0.0, 1.0);
  float energia = 1.0 / (1.0 + coc * coc * 18.0);
  vA = a * uAroma * energia * mix(1.0, 1.8, vNitidez);
  // color c\xE1lido: champa\xF1a, durazno y oro, alguno casi blanco
  float c = fract(aRnd.y * 13.7);
  vCol = c < 0.4 ? vec3(1.0, 0.86, 0.66) : (c < 0.75 ? vec3(1.0, 0.74, 0.52) : (c < 0.92 ? vec3(1.0, 0.8, 0.42) : vec3(1.0, 0.96, 0.9)));
}`,C=`
varying float vA; varying vec3 vCol; varying float vNitidez;
void main() {
  vec2 q = gl_PointCoord - 0.5;
  float r = length(q) * 2.0;
  if (r > 1.0) discard;
  // n\xEDtidas: punto con n\xFAcleo brillante; desenfocadas: disco con borde apenas marcado (bokeh)
  float punto = exp(-r * r * 9.0);
  float disco = smoothstep(1.0, 0.82, r) * (0.75 + 0.25 * smoothstep(0.55, 0.92, r));
  float f = mix(disco * 0.55, punto * 2.4, vNitidez);
  float k = f * vA;
  gl_FragColor = vec4(vCol * k, 0.0);
}`;export function crearAroma({movil:x=!1}={}){const t=x?420:1100,R=.58,c=new o.BufferGeometry,y=new Float32Array(t*3),n=new Float32Array(t*4),v=new Float32Array(t);let d=777;const i=()=>(d=d*16807%2147483647,d/2147483647);for(let e=0;e<t;e++)n[e*4]=i(),n[e*4+1]=i(),n[e*4+2]=i(),n[e*4+3]=i(),v[e]=e<t*R?0:1;c.setAttribute("position",new o.BufferAttribute(y,3)),c.setAttribute("aRnd",new o.BufferAttribute(n,4)),c.setAttribute("aTipo",new o.BufferAttribute(v,1));const a={uTiempo:{value:0},uAroma:{value:0},uAncla:{value:new o.Vector2(.4,-.1)},uLado:{value:1},uAspecto:{value:1.6},uTanH:{value:.14},uProfFoco:{value:75},uPx:{value:1},uReducido:{value:0}},A=new o.ShaderMaterial({vertexShader:T,fragmentShader:C,uniforms:a,transparent:!0,depthWrite:!1,depthTest:!0,blending:o.CustomBlending,blendEquation:o.AddEquation,blendSrc:o.OneFactor,blendDst:o.OneFactor}),u=new o.Points(c,A);u.frustumCulled=!1,u.renderOrder=30;const r=new o.Vector2(.4,-.1);let s=1,m=!1;return{puntos:u,uniforms:a,actualizar({t:e,aroma:p,anclaNdc:l,aspecto:g,tanH:P,profFoco:h,pr:z,reducido:b,dt:w}){if(a.uTiempo.value=e,a.uAroma.value=p,l){const f=!m||b?1:1-Math.exp(-(w||.016)*2.2);m=!0,r.x+=(l.x-r.x)*f,r.y+=(l.y-r.y)*f;const F=l.x>=-.1?1:-1;s+=(F-s)*f}a.uAncla.value.copy(r),a.uLado.value=s,a.uAspecto.value=g,a.uTanH.value=P,a.uProfFoco.value=h,a.uPx.value=z,a.uReducido.value=b?1:0,u.visible=p>.002}}}
