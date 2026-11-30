import*as e from"three";import{RoundedBoxGeometry as Ee}from"./assets/vendor/addons/geometries/RoundedBoxGeometry.js";import{lienzo as H,textura as k,dibujarCHERCentrado as le,dibujarMonograma as Ye,MONO as ze,mascaraCentrada as Z,crearSombraContacto as De}from"./texturas.js";const F=(r,a,l)=>new e.Color().setRGB(r,a,l,e.LinearSRGBColorSpace);export const ORO=F(1,.79,.42);function Ne(r,a,l){return[[r,-(a-l)],[r,a-l],[r-l,a],[-(r-l),a],[-r,a-l],[-r,-(a-l)],[-(r-l),-a],[r-l,-a]]}function Ge(r,{plano:a=!0}={}){const l=[],n=r.map(({y:o,A:d,B:f,c:u})=>Ne(d,f,u).map(([p,m])=>new e.Vector3(p,o,m))),i=(o,d,f)=>{const u=new e.Vector3().subVectors(d,o).cross(new e.Vector3().subVectors(f,o)),p=new e.Vector3().add(o).add(d).add(f).multiplyScalar(1/3),m=new e.Vector3(p.x,0,p.z),P=(r[0].y+r[r.length-1].y)/2;Math.abs(u.y)>.98*u.length()?m.set(0,p.y-P,0):m.y=(p.y-P)*1e-4,u.dot(m)<0?l.push(o,f,d):l.push(o,d,f)};for(let o=0;o<n.length-1;o++){const d=n[o],f=n[o+1];for(let u=0;u<8;u++){const p=(u+1)%8;i(d[u],d[p],f[p]),i(d[u],f[p],f[u])}}for(const[o,d]of[[n[0],r[0].y],[n[n.length-1],r[r.length-1].y]]){const f=new e.Vector3(0,d,0);for(let u=0;u<8;u++)i(f,o[u],o[(u+1)%8])}const s=new Float32Array(l.length*3);l.forEach((o,d)=>{s[d*3]=o.x,s[d*3+1]=o.y,s[d*3+2]=o.z});let t=new e.BufferGeometry;return t.setAttribute("position",new e.BufferAttribute(s,3)),a||(t=Le(t)),t.computeVertexNormals(),t}function Le(r){const a=r.attributes.position,l=new Map,n=[],i=[];for(let t=0;t<a.count;t++){const o=`${a.getX(t).toFixed(4)},${a.getY(t).toFixed(4)},${a.getZ(t).toFixed(4)}`;l.has(o)||(l.set(o,n.length/3),n.push(a.getX(t),a.getY(t),a.getZ(t))),i.push(l.get(o))}const s=new e.BufferGeometry;return s.setAttribute("position",new e.Float32BufferAttribute(n,3)),s.setIndex(i),s}function ve(r,a=64){return new e.LatheGeometry(r.map(([l,n])=>new e.Vector2(Math.max(1e-4,l),n)),a)}function he(r,a,l,n=.05,i=.05,s=5){const t=[[0,a]];for(let o=0;o<=s;o++){const d=-Math.PI/2+o/s*Math.PI/2;t.push([r-n+Math.cos(d)*n,a+n+Math.sin(d)*n])}for(let o=0;o<=s;o++){const d=o/s*Math.PI/2;t.push([r-i+Math.cos(d)*i,l-i+Math.sin(d)*i])}return t.push([0,l]),t}function Oe(r,a,l){const n=a,i=Math.round(a*1.62),s=H(n,i),t=s.getContext("2d");t.fillStyle="#000",t.fillRect(0,0,n,i),t.fillStyle="#fff";const o=n*.62,d=(n-o)/2,f=i*.06;Ye(t,d,f,o);const u=f+o*(ze.alto+.052),p=o*(r==="texto-onyx"?.52:1),m=p*l.naturalHeight/l.naturalWidth;return Z(t,l,n/2,u+m/2,p,"#fff"),{canvas:s,anchoMarco:o/n,y0:f/i,alto:i/n}}function He(r){const a=r,l=Math.round(r*1.26/11.25),n=H(a,l),i=H(a,l),s=n.getContext("2d"),t=i.getContext("2d");s.fillStyle="#0c0a0a",s.fillRect(0,0,a,l),t.fillStyle="rgb(255, 120, 0)",t.fillRect(0,0,a,l);const o=l*.42;return s.fillStyle="#E9C47A",le(s,a/2,l*.5,o),t.fillStyle="rgb(255, 64, 255)",le(t,a/2,l*.5,o),{color:n,orm:i}}function We(r,a,l){const n=r,i=Math.round(r*11.25/8.8),s=n*2,t=i,o=H(s,t),d=H(s,t),f=o.getContext("2d"),u=d.getContext("2d"),p=l.rgb,m=f.createLinearGradient(0,0,0,t),P=u.createLinearGradient(0,0,0,t),W=p.length;for(let E=0;E<W;E+=2){const S=E/(W-1),[J,K,M]=p[E],v=.85,b=y=>Math.round(Math.min(1,(y*v+.5*(1-v))*1)*255);m.addColorStop(S,`rgb(${Math.round(b(J)*.95)}, ${Math.round(b(K)*.975)}, ${Math.min(255,Math.round(b(M)*1.04))})`);const x=Math.round((.92*(1-S)+.62*S)*255),w=Math.round((.1*(1-S)+.26*S)*255);P.addColorStop(S,`rgb(255, ${w}, ${x})`)}f.fillStyle=m,f.fillRect(0,0,s,t),u.fillStyle=P,u.fillRect(0,0,s,t);const V=n/2,$=n*.75/(598.5/140);return f.fillStyle="#E3B3C6",le(f,V,t*.476,$),u.fillStyle="rgb(255, 110, 0)",le(u,V,t*.476,$),Z(f,a["rocket-dieciocho"],V,t*.62,n*.44,"#F6F4F4"),Z(u,a["rocket-dieciocho"],V,t*.62,n*.44,"rgb(255, 120, 0)"),Z(f,a["rocket-rocket"],V,t*.692,n*.19,"#D9A5BB"),Z(u,a["rocket-rocket"],V,t*.692,n*.19,"rgb(255, 110, 0)"),{color:o,orm:d}}function $e(r){const a=r.attributes.uv,l=r.attributes.position,n=l.count/6;for(let i=0;i<l.count;i++){const s=Math.floor(i/n);let t=a.getX(i),o=a.getY(i);s===4?t=t*.5:s===2?(t=.5+t*.5,o=.995):s===3?(t=.5+t*.5,o=.005):t=.5+t*.5,a.setXY(i,Math.min(.999,Math.max(.001,t)),o)}return a.needsUpdate=!0,r}const Qe=`
varying vec3 vN; varying vec3 vP; varying float vY;
void main() {
  vec4 mv = modelViewMatrix * vec4(position, 1.0);
  vP = mv.xyz; vN = normalize(normalMatrix * normal); vY = position.y;
  gl_Position = projectionMatrix * mv;
}`,Ue=`
uniform float uNivel; uniform float uY0; uniform float uY1; uniform float uOpacidad;
uniform vec3 uClaro; uniform vec3 uProfundo; uniform vec3 uSuperficie;
uniform sampler2D tFondo; uniform vec2 uRes; uniform vec3 uAbsorbe; uniform float uTransluce;
varying vec3 vN; varying vec3 vP; varying float vY;
void main() {
  if (vY > uNivel) discard;
  vec3 v = normalize(-vP);
  float h = clamp((vY - uY0) / max(0.001, uY1 - uY0), 0.0, 1.0);
  vec3 col;
  if (gl_FrontFacing) {
    vec3 n = normalize(vN);
    float ndv = clamp(dot(n, v), 0.0, 1.0);
    col = mix(uProfundo, uClaro, smoothstep(0.08, 0.95, pow(ndv, 0.9)));
    col *= mix(0.86, 1.12, h) * 1.12;
    // resplandor central (la luz que atraviesa el jugo)
    col += uClaro * 0.18 * pow(ndv, 6.0);
    // transl\xFAcido: lo de atr\xE1s (el set) se ve a trav\xE9s, refractado y te\xF1ido; en los bordes hay m\xE1s espesor
    vec2 suv = gl_FragCoord.xy / uRes + n.xy * 0.045;
    vec3 atras = texture2D(tFondo, clamp(suv, 0.001, 0.999)).rgb;
    float espesor = mix(1.9, 0.75, ndv);
    vec3 pasa = atras * pow(uAbsorbe, vec3(espesor)) * 1.15;
    col = mix(col, pasa + col * 0.32, uTransluce);
    // la l\xEDnea del menisco: un filo claro justo bajo la superficie
    float men = smoothstep(uNivel - 0.22, uNivel - 0.015, vY) * step(vY, uNivel);
    col = mix(col, uSuperficie * 1.25, men * 0.5);
  } else {
    // por el corte se ve la superficie del l\xEDquido: m\xE1s clara, con un brillo que corre
    col = uSuperficie * (0.9 + 0.25 * v.y);
  }
  gl_FragColor = vec4(col, uOpacidad);
}`,Xe=`
attribute vec4 aRnd; attribute float aNacer; attribute float aTipo;
uniform float uSpray; uniform float uDur; uniform vec3 uBoquilla; uniform vec3 uEje; uniform vec3 uLado; uniform vec3 uArriba;
uniform float uEscala; uniform float uPx; uniform float uTiempo;
varying float vA; varying float vTipo; varying float vBrillo;
void main() {
  float edad = (uSpray - aNacer) * uDur;
  vTipo = aTipo;
  if (edad <= 0.0 || uSpray <= 0.0 || uSpray >= 1.0) { gl_Position = vec4(2.0, 2.0, 2.0, 1.0); gl_PointSize = 0.0; vA = 0.0; vBrillo = 0.0; return; }
  float esVelo = step(1.5, aTipo), esBrillo = step(0.5, aTipo) * (1.0 - esVelo);
  // chorro: velocidad inicial y freno exponencial (cm, espacio del frasco)
  float v0 = mix(62.0, 30.0, esVelo) * (0.75 + 0.5 * aRnd.x);
  float k = mix(4.2, 2.4, esVelo);
  float d = v0 * (1.0 - exp(-k * edad)) / k;
  // cono: \xE1ngulo y giro alrededor del eje
  float cono = mix(0.17, 0.42, esVelo) * sqrt(aRnd.y);
  float giro = aRnd.z * 6.2831853;
  vec3 perp = uLado * cos(giro) + uArriba * sin(giro);
  vec3 p = uBoquilla + uEje * d + perp * (d * tan(cono));
  // difusi\xF3n creciente y deriva: el aire tibio sube, las gotas grandes caen un poco
  float t2 = edad * edad;
  p += uArriba * (1.6 * t2 * (0.5 + aRnd.w)) - uArriba * (0.8 * t2 * step(0.8, aRnd.w));
  p += (uLado * sin(edad * 3.1 + aRnd.w * 9.0) + uArriba * cos(edad * 2.3 + aRnd.x * 7.0) + uEje * sin(edad * 1.7 + aRnd.y * 5.0)) * (0.55 * edad * (0.6 + aRnd.z));
  vec4 mv = modelViewMatrix * vec4(p, 1.0);
  gl_Position = projectionMatrix * mv;
  float vida = mix(0.85, 1.25, aRnd.w) * mix(1.0, 1.35, esVelo);
  float aparece = smoothstep(0.0, 0.05, edad);
  float se_va = 1.0 - smoothstep(vida * 0.3, vida, edad);
  float fin = 1.0 - smoothstep(0.86, 1.0, uSpray);
  vA = aparece * se_va * fin;
  float tam = mix(mix(0.035, 0.085, aRnd.x * aRnd.x), mix(0.035, 0.07, aRnd.x), esBrillo);
  tam = mix(tam, mix(1.1, 2.6, aRnd.x), esVelo);
  tam *= 1.0 + edad * mix(1.1, 1.4, esVelo);
  gl_PointSize = clamp(tam * uEscala * uPx / max(1.0, -mv.z), 0.0, 160.0);
  // las gotitas que cruzan la luz (arriba, hacia afuera) brillan m\xE1s; los destellos titilan
  vBrillo = mix(0.55, 1.0, smoothstep(-0.3, 0.6, dot(normalize(p - uBoquilla + 1e-4), uArriba)));
  vBrillo *= mix(0.42, 3.2 * (0.6 + 0.4 * sin(uTiempo * 23.0 + aRnd.y * 40.0)), esBrillo);
  vBrillo *= mix(1.0, 0.11, esVelo);
}`,Ze=`
uniform vec3 uColor; uniform float uOpacidad;
varying float vA; varying float vTipo; varying float vBrillo;
void main() {
  vec2 q = gl_PointCoord - 0.5;
  float r2 = dot(q, q) * 4.0;
  if (r2 > 1.0) discard;
  float a = vTipo > 0.5 && vTipo < 1.5 ? exp(-r2 * 7.0) : exp(-r2 * 3.2);
  float k = a * vA * vBrillo * uOpacidad;
  // suma luz y vela apenas lo de atr\xE1s (alfa bajo): niebla iluminada, no humo
  gl_FragColor = vec4(uColor * k, min(1.0, k * 0.18));
}`;function Je(r){const a=new e.BufferGeometry,l=new Float32Array(r*3),n=new Float32Array(r*4),i=new Float32Array(r),s=new Float32Array(r);let t=12345;const o=()=>(t=t*16807%2147483647,t/2147483647);for(let p=0;p<r;p++){n[p*4]=o(),n[p*4+1]=o(),n[p*4+2]=o(),n[p*4+3]=o();const m=o();s[p]=m<.05?2:m<.1?1:0,i[p]=.05+Math.pow(o(),1.35)*.31}a.setAttribute("position",new e.BufferAttribute(l,3)),a.setAttribute("aRnd",new e.BufferAttribute(n,4)),a.setAttribute("aNacer",new e.BufferAttribute(i,1)),a.setAttribute("aTipo",new e.BufferAttribute(s,1)),a.boundingSphere=new e.Sphere(new e.Vector3(0,10,0),60);const d={uSpray:{value:0},uDur:{value:1.4},uTiempo:{value:0},uBoquilla:{value:new e.Vector3},uEje:{value:new e.Vector3(-1,0,0)},uLado:{value:new e.Vector3(0,0,1)},uArriba:{value:new e.Vector3(0,1,0)},uEscala:{value:1},uPx:{value:800},uColor:{value:F(1,.93,.84)},uOpacidad:{value:1}},f=new e.ShaderMaterial({vertexShader:Xe,fragmentShader:Ze,uniforms:d,transparent:!0,depthWrite:!1,blending:e.CustomBlending,blendEquation:e.AddEquation,blendSrc:e.OneFactor,blendDst:e.OneMinusSrcAlphaFactor}),u=new e.Points(a,f);return u.frustumCulled=!1,u.renderOrder=20,{puntos:u,uniforms:d}}export function crearFrasco({movil:r=!1,aniso:a=8,mascaras:l}){const n=new e.Object3D;n.matrixAutoUpdate=!1;const i=new e.Group;n.add(i);const s=new e.MeshPhysicalMaterial({color:16777215,metalness:0,roughness:.015,transmission:1,thickness:2.4,ior:1.52,attenuationColor:new e.Color("#F7CDBF"),attenuationDistance:9,specularIntensity:1,envMapIntensity:1.5,dispersion:r?0:.4}),t=new e.MeshPhysicalMaterial({color:new e.Color("#0D0B0B"),metalness:0,roughness:.3,clearcoat:1,clearcoatRoughness:.06,envMapIntensity:1.25,specularIntensity:.9}),o=new e.MeshPhysicalMaterial({color:ORO,metalness:1,roughness:.13,envMapIntensity:1.3}),d=new e.MeshPhysicalMaterial({color:new e.Color("#050404"),metalness:0,roughness:.3,clearcoat:.7,clearcoatRoughness:.05,envMapIntensity:.22}),f={uNivel:{value:8.2},uY0:{value:2.15},uY1:{value:8.18},uOpacidad:{value:1},uClaro:{value:new e.Color("#FFB46A")},uProfundo:{value:new e.Color("#C9500F")},uSuperficie:{value:new e.Color("#FFB070")},tFondo:{value:null},uRes:{value:new e.Vector2(1,1)},uAbsorbe:{value:F(1,.6,.26)},uTransluce:{value:.62}},u=new e.ShaderMaterial({vertexShader:Qe,fragmentShader:Ue,uniforms:f,side:e.DoubleSide}),p=3.8,m=3,P=.9,W=Ge([{y:0,A:1.9,B:2,c:.6},{y:1.88,A:p,B:m,c:P},{y:7.92,A:p,B:m,c:P},{y:8.8,A:1.9,B:2,c:.6}]),V=Ge([{y:2.15,A:2.7,B:1.95,c:.8},{y:2.6,A:3.12,B:2.36,c:1},{y:7.5,A:3.12,B:2.36,c:1},{y:8.18,A:1.75,B:1.5,c:.55}],{plano:!1}),$=new e.CylinderGeometry(1.62,1.66,.3,48).translate(0,8.95,0),E=ve(he(1.775,9,10.84,.05,.08),72),S=new e.CylinderGeometry(1.79,1.79,1.24,96,1,!0,Math.PI,Math.PI*2).translate(0,9.74,0),J=ve(he(2.13,10.86,11.32,.16,.16,6),72),K=ve(he(1.4,11.3,12.66,.04,.42,7),64),M=new e.Shape,v=4.45/2,b=4.37,x=.28;M.moveTo(-v+x,0),M.lineTo(v-x,0),M.quadraticCurveTo(v,0,v,x),M.lineTo(v,b-x),M.quadraticCurveTo(v,b,v-x,b),M.lineTo(-v+x,b),M.quadraticCurveTo(-v,b,-v,b-x),M.lineTo(-v,x),M.quadraticCurveTo(-v,0,-v+x,0);const w=new e.Path,y=2.95/2,z=1.34,I=1.34+2.18,A=.1;w.moveTo(-y+A,z),w.lineTo(y-A,z),w.quadraticCurveTo(y,z,y,z+A),w.lineTo(y,I-A),w.quadraticCurveTo(y,I,y-A,I),w.lineTo(-y+A,I),w.quadraticCurveTo(-y,I,-y,I-A),w.lineTo(-y,z+A),w.quadraticCurveTo(-y,z,-y+A,z),M.holes.push(w);const se=new e.ExtrudeGeometry(M,{depth:.95-.12,bevelEnabled:!0,bevelThickness:.06,bevelSize:.06,bevelSegments:3,curveSegments:6});se.translate(0,12.3,-(.95-.12)/2);const ie=r?1024:2048,ye=Oe("texto-onyx",ie/2,l["texto-onyx"]),ge=Oe("texto-onyx-elixir",ie/2,l["texto-onyx-elixir"]),ke=k(ye.canvas,{srgb:!1,aniso:a}),Ie=k(ge.canvas,{srgb:!1,aniso:a}),Me=He(ie),Q=new e.MeshPhysicalMaterial({map:k(Me.color,{aniso:a}),metalnessMap:k(Me.orm,{srgb:!1,aniso:a}),roughnessMap:null,metalness:1,roughness:1,clearcoat:.5,clearcoatRoughness:.08,envMapIntensity:.5});Q.roughnessMap=Q.metalnessMap;const we=3.02,xe=(c,g,C)=>{const q=we/c.anchoMarco,T=q*c.alto,D=4.8+we*ze.alto/2+c.y0*T,N=new e.PlaneGeometry(q,T).translate(0,D-T/2,m+.004),L=new e.MeshPhysicalMaterial({color:C,metalness:1,roughness:.32,alphaMap:g,transparent:!0,depthWrite:!1,polygonOffset:!0,polygonOffsetFactor:-4,polygonOffsetUnits:-4,envMapIntensity:1.35}),B=new e.Mesh(N,L);return B.renderOrder=6,B},ee=new e.Group,ce=new e.Group,_e=new e.Mesh(W,s),ue=new e.Mesh(V,u);ue.renderOrder=-1,ee.add(ue,_e,new e.Mesh($,s),new e.Mesh(E,o),new e.Mesh(S,Q),new e.Mesh(J,o)),ce.add(new e.Mesh(K,o),new e.Mesh(se,d));const be=F(.92,.66,.3);ee.add(ce,xe(ye,ke,be));const oe=new e.Group,de=new e.Group;oe.add(new e.Mesh(W,t),new e.Mesh($,t),new e.Mesh(E,o),new e.Mesh(S,Q),new e.Mesh(J,o)),de.add(new e.Mesh(K,o),new e.Mesh(se,d)),oe.add(de,xe(ge,Ie,be));const te=new e.Group,ae=new e.Group,Ce=We(r?512:1024,l,l.rocketPerfil),ne=new e.MeshPhysicalMaterial({map:k(Ce.color,{aniso:a}),metalness:1,roughness:1,clearcoat:1,clearcoatRoughness:.05,envMapIntensity:1.15});ne.metalnessMap=ne.roughnessMap=k(Ce.orm,{srgb:!1,aniso:a});const je=$e(new Ee(8.8,11.25,4.6,4,.42)).translate(0,11.25/2,0),Be=H(256,256),fe=Be.getContext("2d"),U=fe.createLinearGradient(0,0,60,256);U.addColorStop(0,"#EEF1F6"),U.addColorStop(.35,"#D3D7DE"),U.addColorStop(.75,"#A1A6AE"),U.addColorStop(1,"#C2C7CF"),fe.fillStyle=U,fe.fillRect(0,0,256,256);const Re=new e.MeshPhysicalMaterial({map:k(Be,{aniso:a}),color:16777215,metalness:1,roughness:.07,envMapIntensity:1.2}),Se=new e.MeshPhysicalMaterial({color:F(.96,.6,.55),metalness:1,roughness:.15,envMapIntensity:1.3}),Ae=new e.MeshPhysicalMaterial({color:new e.Color("#1C1B1E"),roughness:.15,clearcoat:1,envMapIntensity:1});te.add(new e.Mesh(je,ne)),te.add(new e.Mesh(new e.CylinderGeometry(1.75,1.85,.12,48).translate(0,11.3,0),Ae)),ae.add(new e.Mesh(new e.CylinderGeometry(1.1,1.1,.98,48).translate(0,11.33+.49,0),Se)),ae.add(new e.Mesh(new Ee(6.2,2.78,3,4,.32).translate(0,12.3+1.39,0),Re)),te.add(ae);const pe=(c,g,C,q=[])=>{const T=[];for(const Y of[-c/2,c/2])for(const D of[0,g])for(const N of[-C/2,C/2])T.push(new e.Vector3(Y,D,N));for(const Y of q)T.push(Y);return T},G=[{grupo:ee,actuador:ce,puntos:pe(7.6,16.67,6),alto:16.67,boquilla:new e.Vector3(0,11.95,0),radioBoquilla:1.42,tinte:F(1,.86,.72),liquido:!0},{grupo:oe,actuador:de,puntos:pe(7.6,16.67,6),alto:16.67,boquilla:new e.Vector3(0,11.95,0),radioBoquilla:1.42,tinte:F(1,.9,.78),liquido:!1},{grupo:te,actuador:ae,puntos:pe(8.8,15.03,4.6),alto:15.03,boquilla:new e.Vector3(0,11.85,0),radioBoquilla:1.12,tinte:F(1,.9,.95),liquido:!1}];for(const c of G)c.centro=new e.Box3().setFromPoints(c.puntos).getCenter(new e.Vector3),c.grupo.visible=!1,i.add(c.grupo);G[0].grupo.visible=!0;const _=Je(r?1200:3200);i.add(_.puntos);const Te=De(e);n.add(Te.grupo);const j=[s,t,o,d,Q,ne,Re,Se,Ae];ee.traverse(c=>{c.isMesh&&c.material!==u&&!j.includes(c.material)&&j.push(c.material)}),oe.traverse(c=>{c.isMesh&&!j.includes(c.material)&&j.push(c.material)});for(const c of j)c.userData.opBase=c.opacity;let Pe=1;const Ke=new e.Quaternion,Ve=new e.Quaternion;return{raiz:n,giro:i,modelos:G,niebla:_,sombra:Te,materialesVidrio:[s],fondo(c,g,C){f.tFondo.value=c,f.uRes.value.set(g,C)},actualizar({indice:c=0,nivel:g=1,spray:C=0,t:q=0,escalaMundo:T=1,pxPorUnidad:Y=800,dirMundo:D=null,qMundo:N=null}){for(let h=0;h<G.length;h++)G[h].grupo.visible=h===c;const L=G[c];f.uNivel.value=2.15+(8.18-2.15)*Math.max(0,Math.min(1,g))+(g>=.999?.2:0),ue.visible=g>.002;const B=Math.max(0,Math.min(1,C)),qe=(h,me,O)=>{const X=Math.max(0,Math.min(1,(O-h)/(me-h)));return X*X*(3-2*X)},Fe=B>0&&B<1?qe(.02,.12,B)*(1-qe(.42,.58,B)):0;for(const h of G)h.actuador.position.y=h===L?-.22*Fe:0;const R=_.uniforms;if(R.uSpray.value=B,R.uTiempo.value=q,R.uEscala.value=T,R.uPx.value=Y,R.uColor.value.copy(L.tinte),_.puntos.visible=B>0&&B<1,_.puntos.visible&&D&&N){Ve.copy(N).invert();const h=D.clone().applyQuaternion(Ve).normalize(),me=new e.Vector3(0,1,0),O=new e.Vector3().crossVectors(h,me);O.lengthSq()<1e-4&&O.set(0,0,1),O.normalize();const X=new e.Vector3().crossVectors(O,h).normalize();R.uEje.value.copy(h),R.uLado.value.copy(O),R.uArriba.value.copy(X);const re=new e.Vector3(h.x,0,h.z);re.lengthSq()<1e-4&&re.set(-1,0,0),re.normalize(),R.uBoquilla.value.copy(L.boquilla).addScaledVector(re,L.radioBoquilla+.05),R.uBoquilla.value.y-=.22*Fe}},opacidad(c){if(f.uOpacidad.value=c,_.uniforms.uOpacidad.value=c,!(Math.abs(c-Pe)<1e-4)){Pe=c;for(const g of j){const C=g.userData.opBase??1,q=!!g.alphaMap;g.transparent=q||c<.999,g.opacity=C*c}u.transparent=c<.999}}}}
