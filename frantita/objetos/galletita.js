const ua={largo:6,ancho:4.3,alto:1.6},N=ua.alto,J=2.92,K=2.08,E=.46,za=.27,_a=.14,Sa=.02,k={ancho:.085,variacion:.045,alto:.08,suave:.15},j={bano:.11,crema0:.59,crema1:1.01,arriba:1.49,cascara:.07},O={x:2.85,z:2.02,arriba:{radio:1.72,prof:.3,anchos:[.25,.31,.35,.35,.31,.25],desfase:0},abajo:{radio:1.66,prof:.26,anchos:[.22,.28,.31,.31,.28,.22],desfase:.16},suave:.055},da=.4,fa=-.55,$=(a,e,t)=>{const o=Math.min(Math.max((t-a)/(e-a),0),1);return o*o*(3-2*o)};function ma(a,e,t){const o=Math.max(t-Math.abs(a-e),0)/t;return Math.min(a,e)-o*o*t*.25}function pa(a,e,t){const o=Math.max(t-Math.abs(a-e),0)/t;return Math.max(a,e)+o*o*t*.25}function X(a,e,t){let o=a*374761393+e*668265263+t*1440662683|0;return o=Math.imul(o^o>>>13,1274126177),o^=o>>>16,(o&16777215)/16777216}function aa(a,e,t){const o=Math.floor(a),i=Math.floor(e),c=Math.floor(t);let s=a-o,n=e-i,r=t-c;s=s*s*(3-2*s),n=n*n*(3-2*n),r=r*r*(3-2*r);const m=X(o,i,c),f=X(o+1,i,c),A=X(o,i+1,c),M=X(o+1,i+1,c),x=X(o,i,c+1),_=X(o+1,i,c+1),C=X(o,i+1,c+1),G=X(o+1,i+1,c+1),g=m+(f-m)*s,w=A+(M-A)*s,y=x+(_-x)*s,I=C+(G-C)*s,D=g+(w-g)*n,S=y+(I-y)*n;return(D+(S-D)*r)*2-1}function Oa(a=1){let e=a>>>0;return()=>{e=e+1831565813|0;let t=Math.imul(e^e>>>15,1|e);return t=t+Math.imul(t^t>>>7,61|t)^t,((t^t>>>14)>>>0)/4294967296}}function oa(a,e,t,o,i){const c=Math.abs(a)-t+i,s=Math.abs(e)-o+i,n=c>0?c:0,r=s>0?s:0;return Math.sqrt(n*n+r*r)+Math.min(Math.max(c,s),0)-i}function qa(a){const e=(a-.35)/.22,t=(a-1.22)/.22,o=(a-.8)/.17;return .02*Math.exp(-e*e)+.016*Math.exp(-t*t)-.024*Math.exp(-o*o)}function Ba(a,e,t){const i=oa(a,t,J,K,E)-qa(e);let c,s;e>N*.5?(c=e-N,s=za):(c=Sa-e,s=_a);const n=i+s,r=c+s,m=n>0?n:0,f=r>0?r:0;return Math.sqrt(m*m+f*f)+Math.min(Math.max(n,r),0)-s}function Ga(a,e,t){const o=aa(a*1.05,.5,t*1.05)*.6+aa(a*2.6+4,1.5,t*2.6)*.4,i=k.ancho+k.variacion*o,c=oa(a,t,J+i,K+i,E+i),s=k.alto*.5,n=c+s,r=Math.abs(e-s),m=n>0?n:0;return Math.sqrt(m*m+r*r)-s}function ta(a,e,t){const o=Ba(a,e,t);return e>k.alto+k.suave+.08?o:ma(o,Ga(a,e,t),k.suave)}const R=(()=>{let a=0,e=0;for(let t=0;t<720;t++){const o=t/720*Math.PI*2,i=Math.cos(o),c=Math.sin(o);oa(O.x+i*O.arriba.radio,O.z+c*O.arriba.radio,J,K,E)<0&&(a+=i,e+=c)}return a||e?Math.atan2(e,a):Math.atan2(-O.z,-O.x)})();function ha({radio:a,prof:e,anchos:t,desfase:o}){let c=0;for(let r=0;r<t.length;r++)c+=t[r]*2*.86;const s=[];let n=-c/2+o;for(const r of t){n+=r*.86;const m=R+n/a,f=Math.cos(m),A=Math.sin(m),M=a-e*.85;s.push(O.x+f*M,O.z+A*M,f,A,e,r),n+=r*.86}return s}const ga=ha(O.arriba),Ia=ha(O.abajo);function ra(a,e,t,o){const i=a-O.x,c=e-O.z;let s=Math.sqrt(i*i+c*c)-o;for(let n=0;n<t.length;n+=6){const r=a-t[n],m=e-t[n+1],f=t[n+2],A=t[n+3],M=t[n+4],x=t[n+5],_=(r*f+m*A)/M,C=(m*f-r*A)/x;s=ma(s,(Math.sqrt(_*_+C*C)-1)*Math.min(M,x),.05)}return s}const Da=a=>$(j.bano,j.bano+.09,a)*(1-$(j.crema0-.09,j.crema0,a))+$(j.crema1,j.crema1+.09,a)*(1-$(j.arriba-.09,j.arriba,a));function xa(a,e,t){const o=ra(a,t,ga,O.arriba.radio-O.arriba.prof),i=ra(a,t,Ia,O.abajo.radio-O.abajo.prof);let c=i+(o-i)*$(.42,1.18,e);const s=.5+.5*aa(a*4.1+9,0,t*4.1);c-=(.035*$(1.42,1.62,e)+.03*(1-$(0,.16,e)))*s;const n=(e-.8)/.17;c-=.04*Math.exp(-n*n);const r=Da(e),m=aa(a*2.6,e*2.6,t*2.6),f=aa(a*6.3+3,e*6.3,t*6.3);return c+(.012+.065*r)*(m*.6+(Math.abs(f)*2-1)*.4)}const Ma=O.arriba.radio+.45,na=(a,e)=>{const t=a-O.x,o=e-O.z;return t*t+o*o<Ma*Ma};function ja(a,e,t){const o=ta(a,e,t);return na(a,t)?pa(o,-xa(a,e,t),O.suave):o}function sa(a,e,t,o){const i=[a];for(let c=a;c<e;){let s=o;for(const[n,r,m]of t){const f=c<n?n-c:c>r?c-r:0;s=Math.min(s,m+f*.3)}c+=s,i.push(c)}return Float64Array.from(i)}function ya(a,e,t,o){const i=e.length,c=t.length,s=o.length,n=i,r=i*c,m=i-1,f=c-1,A=m*f,M=new Int32Array(m*f*(s-1)).fill(-1);let x=new Float32Array(1<<17),_=0;const C=[0,1,n,1+n,r,1+r,n+r,1+n+r],G=[0,1,2,3,4,5,6,7,0,2,1,3,4,6,5,7,0,4,1,5,2,6,3,7],g=new Float64Array(8);for(let u=0;u<s-1;u++)for(let d=0;d<f;d++)for(let h=0;h<m;h++){const z=h+d*n+u*r;let v=0;for(let p=0;p<8;p++){const U=a[z+C[p]];g[p]=U,U<0&&(v|=1<<p)}if(v===0||v===255)continue;const B=e[h],F=e[h+1],V=t[d],L=t[d+1],W=o[u],l=o[u+1];let b=0,Y=0,q=0,P=0;for(let p=0;p<24;p+=2){const U=G[p],Z=G[p+1];if((v>>U&1)===(v>>Z&1))continue;const T=g[U]/(g[U]-g[Z]),H=U&1?F:B,ca=U&2?L:V,la=U&4?l:W,ba=Z&1?F:B,wa=Z&2?L:V,Ca=Z&4?l:W;b+=H+T*(ba-H),Y+=ca+T*(wa-ca),q+=la+T*(Ca-la),P++}if(_*3+3>x.length){const p=new Float32Array(x.length*2);p.set(x),x=p}x[_*3]=b/P,x[_*3+1]=Y/P,x[_*3+2]=q/P,M[h+d*m+u*A]=_++}let w=new Uint32Array(1<<18),y=0;const I=(u,d)=>{const h=x[u*3]-x[d*3],z=x[u*3+1]-x[d*3+1],v=x[u*3+2]-x[d*3+2];return h*h+z*z+v*v};function D(u,d,h,z){if(y+6>w.length){const v=new Uint32Array(w.length*2);v.set(w),w=v}I(u,h)<I(d,z)?(w[y++]=u,w[y++]=d,w[y++]=h,w[y++]=u,w[y++]=h,w[y++]=z):(w[y++]=u,w[y++]=d,w[y++]=z,w[y++]=d,w[y++]=h,w[y++]=z)}const S=(u,d,h)=>M[u+d*m+h*A];for(let u=1;u<s-1;u++)for(let d=1;d<c-1;d++)for(let h=0;h<i-1;h++){const z=a[h+d*n+u*r],v=a[h+1+d*n+u*r];if(z<0==v<0)continue;const B=S(h,d-1,u-1),F=S(h,d,u-1),V=S(h,d,u),L=S(h,d-1,u);z<0?D(B,F,V,L):D(B,L,V,F)}for(let u=1;u<s-1;u++)for(let d=0;d<c-1;d++)for(let h=1;h<i-1;h++){const z=a[h+d*n+u*r],v=a[h+(d+1)*n+u*r];if(z<0==v<0)continue;const B=S(h-1,d,u-1),F=S(h-1,d,u),V=S(h,d,u),L=S(h,d,u-1);z<0?D(B,F,V,L):D(B,L,V,F)}for(let u=0;u<s-1;u++)for(let d=1;d<c-1;d++)for(let h=1;h<i-1;h++){const z=a[h+d*n+u*r],v=a[h+d*n+(u+1)*r];if(z<0==v<0)continue;const B=S(h-1,d-1,u),F=S(h,d-1,u),V=S(h,d,u),L=S(h-1,d,u);z<0?D(B,F,V,L):D(B,L,V,F)}return{pos:x.slice(0,_*3),idx:w.slice(0,y)}}function Aa(a,e,t){const o=a.pos.length/3,i=new Float32Array(o*3),c=new Float32Array(o),s=.003;for(let n=0;n<o;n++){const r=a.pos[n*3],m=a.pos[n*3+1],f=a.pos[n*3+2],A=e(r+s,m,f)-e(r-s,m,f),M=e(r,m+s,f)-e(r,m-s,f),x=e(r,m,f+s)-e(r,m,f-s),_=Math.sqrt(A*A+M*M+x*x)||1;i[n*3]=A/_,i[n*3+1]=M/_,i[n*3+2]=x/_,t&&na(r,f)&&(c[n]=Math.max(0,-ta(r,m,f)))}return a.nor=i,a.hondo=c,a}function Fa(a=1){const e=performance.now(),t=1/a,o=sa(-3.32,3.32,[[-3.4,-2.05,.068*t],[.85,3.4,.046*t]],.2*t),i=sa(-2.45,2.45,[[-2.6,-1.25,.068*t],[.05,2.6,.046*t]],.2*t),c=sa(-.08,1.72,[[-.2,.2,.026*t],[.2,1.8,.042*t]],.042*t),s=o.length,n=c.length,r=i.length,m=new Float32Array(s*n*r),f=new Float32Array(s*n*r);for(let C=0;C<r;C++){const G=i[C];for(let g=0;g<s;g++){const w=o[g],y=na(w,G);for(let I=0;I<n;I++){const D=c[I],S=g+s*(I+n*C),u=ta(w,D,G);m[S]=u,f[S]=y?pa(u,-xa(w,D,G),O.suave):u}}}const A=performance.now(),M=Aa(ya(m,o,c,i),ta,!1),x=Aa(ya(f,o,c,i),ja,!0),_=performance.now();return{entera:M,mordida:x,info:{grilla:[s,n,r],campoMs:Math.round(A-e),mallaMs:Math.round(_-A),triangulos:[M.idx.length/3,x.idx.length/3]}}}const ea={choco:"#3b2114",chocoOscuro:"#2b170e",chocoCorte:"#4a2a1a",galleta:"#dba65b",galletaClara:"#f0c980",corteza:"#b97c36",crema:"#f7eec6",cremaSombra:"#ecdcaa"},Q=a=>a.toFixed(4),Va=`
varying vec3 vPosG;
varying float vHondo;
varying float vEscala;
uniform vec3 uChoco, uChocoOscuro, uChocoCorte, uGalleta, uGalletaClara, uCorteza, uCrema, uCremaSombra;
const float Y_BANO = ${Q(j.bano)}, Y_CREMA0 = ${Q(j.crema0)}, Y_CREMA1 = ${Q(j.crema1)}, Y_ARRIBA = ${Q(j.arriba)}, CASCARA = ${Q(j.cascara)};
const float ALTO = ${Q(N)}, MEDIO_X = ${Q(J)}, MEDIO_Z = ${Q(K)};
float gAltura, gAlturaBano, gAO, gRugosidad, gAfuera, gVarBrillo;
vec3 gColor;
float hashT( vec3 p ) { p = fract( p * .3183099 + .1 ); p *= 17.0; return fract( p.x * p.y * p.z * ( p.x + p.y + p.z ) ); }
float ruidoT( vec3 x ) {
  vec3 i = floor( x ), f = fract( x ); f = f * f * ( 3.0 - 2.0 * f );
  return mix( mix( mix( hashT( i ), hashT( i + vec3( 1, 0, 0 ) ), f.x ), mix( hashT( i + vec3( 0, 1, 0 ) ), hashT( i + vec3( 1, 1, 0 ) ), f.x ), f.y ),
              mix( mix( hashT( i + vec3( 0, 0, 1 ) ), hashT( i + vec3( 1, 0, 1 ) ), f.x ), mix( hashT( i + vec3( 0, 1, 1 ) ), hashT( i + vec3( 1, 1, 1 ) ), f.x ), f.y ), f.z );
}
vec3 hash3T( vec3 p ) {
  p = vec3( dot( p, vec3( 127.1, 311.7, 74.7 ) ), dot( p, vec3( 269.5, 183.3, 246.1 ) ), dot( p, vec3( 113.5, 271.9, 124.6 ) ) );
  return fract( sin( p ) * 43758.5453123 );
}

vec2 porosT( vec3 p ) {
  vec3 i = floor( p ), f = fract( p ); float d = 8.0, id = 0.0;
  for ( int z = -1; z <= 1; z ++ ) for ( int y = -1; y <= 1; y ++ ) for ( int x = -1; x <= 1; x ++ ) {
    vec3 o = vec3( float( x ), float( y ), float( z ) ), h = hash3T( i + o ), r = o + h - f;
    float dd = dot( r, r );
    if ( dd < d ) { d = dd; id = h.z; }
  }
  return vec2( sqrt( d ), id );
}

float huecosT( vec3 p ) {
  vec3 q = p * 10.0;
  q += ( vec3( ruidoT( q * .7 ), ruidoT( q * .7 + 31.0 ), ruidoT( q * .7 + 57.0 ) ) - .5 ) * .9;
  vec2 a = porosT( q );
  float ra = mix( .1, .4, a.y );
  float h = 1.0 - smoothstep( ra * .3, ra, a.x );
  vec2 b = porosT( q * .36 + 17.0 );
  float rb = max( b.y - .74, 0.0 ) * 1.1;
  return max( h, .9 * ( 1.0 - smoothstep( rb * .35, rb + 1e-4, b.x ) ) * step( .001, rb ) );
}
vec3 perturbarT( vec3 surf_pos, vec3 surf_norm, vec2 dHdxy, float faceDirection ) {
  vec3 vSigmaX = normalize( dFdx( surf_pos.xyz ) ), vSigmaY = normalize( dFdy( surf_pos.xyz ) ), vN = surf_norm;
  vec3 R1 = cross( vSigmaY, vN ), R2 = cross( vN, vSigmaX );
  float fDet = dot( vSigmaX, R1 ) * faceDirection;
  vec3 vGrad = sign( fDet ) * ( dHdxy.x * R1 + dHdxy.y * R2 );
  return normalize( abs( fDet ) * surf_norm - vGrad );
}

void capasTita() {
  vec3 p = vPosG;
  float hondo = vHondo;
  float onda = ruidoT( vec3( p.x * 1.4, 0.0, p.z * 1.4 ) + 3.7 ) - .5;
  float y = p.y + onda * .05 + ( ruidoT( p * 9.0 + 1.3 ) - .5 ) * .022;
  float aa = max( fwidth( y ), .002 ), ah = max( fwidth( hondo ), .002 );
  float choco = 1.0 - smoothstep( Y_BANO - aa, Y_BANO + aa, y );
  choco = max( choco, smoothstep( Y_ARRIBA - aa, Y_ARRIBA + aa, y ) );
  choco = max( choco, 1.0 - smoothstep( CASCARA - ah, CASCARA + ah, hondo ) );
  float crema = smoothstep( Y_CREMA0 - aa, Y_CREMA0 + aa, y ) * ( 1.0 - smoothstep( Y_CREMA1 - aa, Y_CREMA1 + aa, y ) ) * ( 1.0 - choco );
  float galleta = max( 1.0 - choco - crema, 0.0 );
  float afuera = 1.0 - smoothstep( .012, .03, hondo );


  float n1 = ruidoT( p * 1.3 + 11.0 ), n2 = ruidoT( p * 4.1 + 5.0 );
  vec3 cChoco = mix( uChoco, uChocoOscuro, smoothstep( .2, .9, ruidoT( p * .7 + 3.0 ) ) * .35 );
  cChoco = mix( uChocoCorte * ( .9 + .2 * ruidoT( p * 38.0 ) ), cChoco, afuera );


  float hueco = 0.0, grano = .5;
  if ( galleta > .001 ) {
    hueco = huecosT( p );
    grano = ruidoT( p * 36.0 ) * .6 + ruidoT( p * 75.0 ) * .4;
  }
  float dCara = min( min( abs( y - Y_BANO ), abs( y - Y_CREMA0 ) ), min( abs( y - Y_CREMA1 ), abs( y - Y_ARRIBA ) ) );
  float corteza = max( 1.0 - smoothstep( 0.0, .09, dCara ), 1.0 - smoothstep( CASCARA, CASCARA + .1, hondo ) );
  vec3 cGalleta = mix( uGalletaClara, uGalleta, ruidoT( p * 3.3 + 2.0 ) );
  cGalleta = mix( cGalleta, uCorteza, corteza * .65 ) * ( .84 + .3 * grano ) * mix( 1.0, .76, hueco );


  vec3 cCrema = mix( uCrema, uCremaSombra, ruidoT( p * 5.0 + 9.0 ) * .55 + ( 1.0 - smoothstep( 0.0, .06, min( y - Y_CREMA0, Y_CREMA1 - y ) ) ) * .35 );

  gColor = cChoco * choco + cGalleta * galleta + cCrema * crema;
  gRugosidad = choco * mix( .55, .32 + ( n2 - .5 ) * .08, afuera ) + galleta * .88 + crema * .42;
  gAfuera = afuera * choco;
  gVarBrillo = ( n2 - .5 ) * .08;


  float olas = sin( dot( p.xz, vec2( .8, .6 ) ) * 7.0 + n1 * 4.0 ) * .5 + .5;
  float reja = ( 1.0 - smoothstep( 0.0, .03, p.y ) ) * smoothstep( .3, .5, abs( fract( p.x * 4.0 ) - .5 ) ) * -.004;


  vec2 qd = p.xz / vec2( MEDIO_X + .05, MEDIO_Z + .05 );
  float domo = .14 * max( 1.0 - qd.x * qd.x, 0.0 ) * max( 1.0 - qd.y * qd.y, 0.0 ) * smoothstep( ALTO - .45, ALTO - .04, p.y );
  gAlturaBano = ( olas * .0035 + n2 * .0028 + reja + domo ) * afuera;
  gAltura = galleta * ( -hueco * .03 + ( grano - .5 ) * .02 ) + crema * ( ruidoT( p * 11.0 ) - .5 ) * .005
          + choco * ( gAlturaBano + ( 1.0 - afuera ) * ( ruidoT( p * 30.0 ) - .5 ) * .006 );
  gAO = mix( 1.0, .7, hueco * galleta );
}
`,La=`
reflectedLight.indirectDiffuse *= gAO;
reflectedLight.directDiffuse *= mix( 1.0, gAO, .7 );
reflectedLight.directSpecular *= gAO;
{
  const vec3 LUM = vec3( .2126, .7152, .0722 ), TIBIO = vec3( 1.0, .9, .78 );
  float kE = mix( .38, 1.0, smoothstep( .05, .4, dot( reflectedLight.indirectSpecular, LUM ) ) );
  reflectedLight.indirectSpecular *= gAO * mix( vec3( 1.0 ), TIBIO * kE, gAfuera );
  #ifdef USE_CLEARCOAT
    float kC = mix( .38, 1.0, smoothstep( .05, .4, dot( clearcoatSpecularIndirect, LUM ) ) );
    clearcoatSpecularIndirect *= TIBIO * kC;
  #endif
}
`;function Ya(a){const e=new a.MeshPhysicalMaterial({color:"#ffffff",roughness:.32,metalness:0,clearcoat:.5,clearcoatRoughness:.18,specularColor:new a.Color("#ffe2c4"),specularIntensity:1}),t={};for(const[o,i]of Object.entries(ea))t["u"+o[0].toUpperCase()+o.slice(1)]={value:new a.Color(i)};return e.userData.uniforms=t,e.onBeforeCompile=o=>{Object.assign(o.uniforms,t),o.vertexShader=o.vertexShader.replace("#include <common>",`#include <common>
attribute float hondo;
varying vec3 vPosG;
varying float vHondo;
varying float vEscala;`).replace("#include <begin_vertex>",`#include <begin_vertex>
vPosG = position;
vHondo = hondo;
vEscala = length( ( modelViewMatrix * vec4( 1.0, 0.0, 0.0, 0.0 ) ).xyz );`),o.fragmentShader=o.fragmentShader.replace("#include <common>",`#include <common>
`+Va).replace("#include <color_fragment>",`#include <color_fragment>
capasTita();
diffuseColor.rgb = gColor;`).replace("#include <roughnessmap_fragment>",`#include <roughnessmap_fragment>
roughnessFactor = gRugosidad;`).replace("#include <normal_fragment_maps>",`#include <normal_fragment_maps>
normal = perturbarT( - vViewPosition, normal, vec2( dFdx( gAltura ), dFdy( gAltura ) ) * vEscala, faceDirection );`).replace("#include <clearcoat_normal_fragment_maps>",`#include <clearcoat_normal_fragment_maps>
#ifdef USE_CLEARCOAT
clearcoatNormal = perturbarT( - vViewPosition, clearcoatNormal, vec2( dFdx( gAlturaBano ), dFdy( gAlturaBano ) ) * vEscala, faceDirection );
#endif`).replace("#include <lights_physical_fragment>",`#include <lights_physical_fragment>
#ifdef USE_CLEARCOAT
material.clearcoat *= gAfuera;
material.clearcoatRoughness = clamp( material.clearcoatRoughness + gVarBrillo, .05, 1.0 );
#endif`).replace("#include <aomap_fragment>",`#include <aomap_fragment>
`+La)},e.customProgramCacheKey=()=>"galletita-tita-1",e}function va(a,e=1,t=1){const o=new a.IcosahedronGeometry(1,1),i=o.attributes.position;for(let r=0;r<i.count;r++){const m=i.getX(r),f=i.getY(r),A=i.getZ(r),M=.7+.55*X(Math.round(m*97)+t,Math.round(f*97),Math.round(A*97));i.setXYZ(r,m*M,f*M*e,A*M)}o.computeVertexNormals();const c=o.attributes.normal,s=new a.Vector3,n=new a.Vector3;for(let r=0;r<c.count;r++)n.set(i.getX(r),i.getY(r)/e,i.getZ(r)).normalize(),s.set(c.getX(r),c.getY(r),c.getZ(r)).lerp(n,.55).normalize(),c.setXYZ(r,s.x,s.y,s.z);return o}function Pa(a,{galleta:e=22,choco:t=10}={}){const o=e+t,i=new a.MeshStandardMaterial({color:"#ffffff",roughness:.92}),c=new a.MeshPhysicalMaterial({color:ea.choco,roughness:.36,clearcoat:.4,clearcoatRoughness:.3,specularColor:new a.Color("#ffe2c4")}),s=new a.InstancedMesh(va(a,.85,3),i,e),n=new a.InstancedMesh(va(a,.32,7),c,t);for(const l of[s,n])l.frustumCulled=!1,l.raycast=()=>{},l.instanceMatrix.setUsage(a.DynamicDrawUsage);const r=new a.Color,m=new a.Color(ea.galletaClara),f=new a.Color(ea.corteza);for(let l=0;l<e;l++)s.setColorAt(l,r.copy(m).lerp(f,l*.618%1*.55));const A=new a.Group;A.name="migas",A.add(s,n);const M=new Float32Array(o*3),x=new Float32Array(o*3),_=new Float32Array(o*3),C=new Float32Array(o*3),G=new Float32Array(o*3),g=new Float32Array(o),w=new Float32Array(o),y=new Uint8Array(o),I=new Uint8Array(o),D=new a.Matrix4,S=new a.Quaternion,u=new a.Euler,d=new a.Vector3,h=new a.Vector3,z=new a.Matrix4().makeScale(0,0,0);for(let l=0;l<e;l++)s.setMatrixAt(l,z);for(let l=0;l<t;l++)n.setMatrixAt(l,z);const v=Oa(7);let B=0;const F=55,V=.3;function L(l,b,Y){return oa(l,b,J-.06,K-.06,E)<0&&!(Y&&ra(l,b,ga,O.arriba.radio-O.arriba.prof)<.02)?N:oa(l,b,J+k.ancho,K+k.ancho,E+k.ancho)<0?k.alto:0}let W=!0;return{grupo:A,soltar(l,{cantidad:b=1,mordida:Y=!0}={}){W=Y;for(let q=0;q<o;q++){if(v()>b)continue;const P=q>=e;l(P,M,x,q*3,v);const p=P?.045+v()*.065:.05+v()*.1;G[q*3]=p*(.8+v()*.4),G[q*3+1]=p*(.8+v()*.4),G[q*3+2]=p*(.8+v()*.4),_[q*3]=v()*6.3,_[q*3+1]=v()*6.3,_[q*3+2]=v()*6.3,C[q*3]=(v()-.5)*26,C[q*3+1]=(v()-.5)*26,C[q*3+2]=(v()-.5)*26,g[q]=-v()*.05,w[q]=1.15+v()*.7,y[q]=1,I[q]=0}B=1},limpiar(){y.fill(0),B=0;for(let l=0;l<e;l++)s.setMatrixAt(l,z);for(let l=0;l<t;l++)n.setMatrixAt(l,z);s.instanceMatrix.needsUpdate=!0,n.instanceMatrix.needsUpdate=!0},actualizar(l){if(B){B=0,l=Math.min(l,1/30);for(let b=0;b<o;b++){const Y=b>=e,q=Y?n:s,P=Y?b-e:b;if(!y[b]){q.setMatrixAt(P,z);continue}if(g[b]+=l,g[b]>=w[b]){y[b]=0,q.setMatrixAt(P,z);continue}B++;const p=b*3;if(g[b]>0&&!I[b]){x[p+1]-=F*l,M[p]+=x[p]*l,M[p+1]+=x[p+1]*l,M[p+2]+=x[p+2]*l,_[p]+=C[p]*l,_[p+1]+=C[p+1]*l,_[p+2]+=C[p+2]*l;const H=L(M[p],M[p+2],W)+G[p+1]*.45;M[p+1]<H&&x[p+1]<0&&(M[p+1]=H,x[p+1]=-x[p+1]*V,x[p]*=.55,x[p+2]*=.55,C[p]*=.5,C[p+1]*=.5,C[p+2]*=.5,x[p+1]<1.2&&(I[b]=1,x[p+1]=0))}const U=w[b],Z=Math.max(g[b],0),T=Math.min(1,Z/.05)*(1-$(U-.32,U,Z));d.set(M[p],M[p+1],M[p+2]),S.setFromEuler(u.set(_[p],_[p+1],_[p+2])),h.set(G[p]*T,G[p+1]*T,G[p+2]*T),q.setMatrixAt(P,D.compose(d,S,h))}s.instanceMatrix.needsUpdate=!0,n.instanceMatrix.needsUpdate=!0}},get activas(){return B>0},dispose(){s.geometry.dispose(),n.geometry.dispose(),i.dispose(),c.dispose(),s.dispose(),n.dispose()}}}const ia=new Map;function Ua(a,e){if(ia.has(e))return ia.get(e);const{entera:t,mordida:o,info:i}=Fa(e),c=t.pos.length/3,s=(f,A)=>{const M=new Float32Array(f.length+A.length);return M.set(f),M.set(A,f.length),M},n=new Uint32Array(t.idx.length+o.idx.length);n.set(t.idx);for(let f=0;f<o.idx.length;f++)n[t.idx.length+f]=o.idx[f]+c;const r={position:new a.BufferAttribute(s(t.pos,o.pos),3),normal:new a.BufferAttribute(s(t.nor,o.nor),3),hondo:new a.BufferAttribute(s(t.hondo,o.hondo),1),index:new a.BufferAttribute(n,1),tramos:{entera:[0,t.idx.length],mordida:[t.idx.length,o.idx.length]},verticesEntera:c,info:i},m=new a.BufferGeometry;return m.setAttribute("position",r.position),m.computeBoundingBox(),m.computeBoundingSphere(),r.caja=m.boundingBox,r.esfera=m.boundingSphere,ia.set(e,r),r}function Na(a,e){const t=new a.BufferGeometry;return t.setAttribute("position",e.position),t.setAttribute("normal",e.normal),t.setAttribute("hondo",e.hondo),t.setIndex(e.index),t.boundingBox=e.caja.clone(),t.boundingSphere=e.esfera.clone(),t.setDrawRange(...e.tramos.entera),t}function ka(a,{migas:e=!0,detalle:t=1}={}){const o=Ua(a,t),i=Ya(a),c=new a.Group,s=new a.Group;c.name="galletita-tita",s.position.y=-N/2,c.add(s);const n=Na(a,o),r=new a.Mesh(n,i);r.name="galletita",r.raycast=()=>{};const m=new a.Mesh(new a.BoxGeometry(J*2,N,K*2),new a.MeshBasicMaterial);m.position.y=N/2,m.visible=!1,s.add(r,m);const f=e?Pa(a):null;f&&(f.grupo.position.y=-N/2,c.add(f.grupo));const A={mordida:0},M=new a.Vector3(O.x+Math.cos(R)*(O.arriba.radio-.1),N*.62,O.z+Math.sin(R)*(O.arriba.radio-.1)),x=new a.Matrix4,_=new a.Matrix4,C=new a.Vector3;function G(y){A.mordida=y?1:0,n.setDrawRange(...o.tramos[y?"mordida":"entera"])}function g(y,I,D,S,u){const d=R+(u()-.5)*1.4,h=O.arriba.radio-.08-u()*.28,z=y?u()<.6?j.arriba+u()*.1:u()*j.bano:j.bano+u()*u()*(j.arriba-j.bano);C.set(O.x+Math.cos(d)*h,z,O.z+Math.sin(d)*h).applyMatrix4(x),I[S]=C.x,I[S+1]=C.y,I[S+2]=C.z;const v=1.2+u()*3.4,B=(u()-.5)*2.4;D[S]=-Math.cos(d)*v-Math.sin(d)*B,D[S+1]=-.5+u()*3.5,D[S+2]=-Math.sin(d)*v+Math.cos(d)*B}function w(y=1){f&&(s.updateWorldMatrix(!0,!1),f.grupo.updateWorldMatrix(!0,!1),x.copy(_.copy(f.grupo.matrixWorld).invert()).multiply(s.matrixWorld),f.soltar(g,{cantidad:y,mordida:!0}))}return{grupo:c,cuerpo:s,malla:r,piezas:[m],material:i,medidas:ua,capas:j,migas:f,estado:A,puntoMordida:M,info:o.info,verticesEntera:o.verticesEntera,morder({migas:y=!0,cantidad:I=1}={}){G(!0),y&&w(I)},soltarMigas:w,fijar(y){G(y>=.5),f?.limpiar()},actualizar(y){f?.actualizar(y)},dispose(){i.dispose(),m.geometry.dispose(),m.material.dispose(),f?.dispose()}}}async function Xa({THREE:a,renderer:e,reducido:t=!1}){const o=ka(a,{migas:!t}),i=new a.Group,c=new a.Group,s=new a.Group,n=new a.Group,r=new a.Group;i.name="galletita",i.add(c),c.add(s),s.add(n),n.add(r),r.add(o.grupo),o.migas&&n.add(o.migas.grupo);const m=o.malla.geometry.attributes.position.array,f=new a.Matrix4().makeRotationX(da).multiply(new a.Matrix4().makeRotationY(fa)),A=new a.Box3,M=new a.Vector3;for(let l=0;l<o.verticesEntera*3;l+=3)A.expandByPoint(M.set(m[l],m[l+1]-N/2,m[l+2]).applyMatrix4(f));const x=A.max.y-A.min.y,_=A.max.x-A.min.x,C=1/x;A.getCenter(M),s.position.set(-M.x*C,-M.y*C,-M.z*C),s.scale.setScalar(C);const G=_/x,g={mordida:0,tiron:0,alto:0,aplaste:0,ladeo:0,vista:da},w=new a.Vector3(Math.cos(R+Math.PI),0,Math.sin(R+Math.PI)),y=new a.Vector3(-w.z,0,w.x),I=new a.Vector3().copy(w).multiplyScalar(-3.3),D=new a.Quaternion,S=new a.Vector3,u=new a.Vector3(0,-N/2,0);function d(){const l=o.cuerpo,b=g.tiron,Y=(b>0?b:b*.4)*.1;D.setFromAxisAngle(y,Y),l.quaternion.copy(D),S.copy(I).applyQuaternion(D),l.position.copy(u).add(I).sub(S),l.position.addScaledVector(w,b*.3),l.position.y+=b*.12;const q=Math.max(.4,1-g.aplaste),P=1/Math.sqrt(q);l.scale.set(P,q,P),r.position.y=g.alto,r.rotation.z=g.ladeo,s.rotation.x=g.vista,g.mordida>=.5!=o.estado.mordida>=.5&&o.fijar(g.mordida)}let h=0;function z({mordida:l=0}={}){return h++,gsap.killTweensOf(g),Object.assign(g,{mordida:l>=.5?1:0,tiron:0,alto:0,aplaste:0,ladeo:0}),o.fijar(g.mordida),d(),gsap.timeline()}function v(){if(t)return z({mordida:1});gsap.killTweensOf(g,"tiron,aplaste");const l=g.mordida>=.5,b=h;return gsap.timeline().to(g,{tiron:1,duration:.14,ease:"power2.in"}).set(g,{mordida:1}).call(()=>{b===h&&(d(),o.soltarMigas(l?.45:1))}).to(g,{tiron:0,duration:.56,ease:"elastic.out(1, .34)"}).fromTo(g,{aplaste:.1},{aplaste:0,duration:.5,ease:"elastic.out(1.2, .3)",immediateRender:!1},"<")}function B(){return t?gsap.timeline():(gsap.killTweensOf(g,"alto,aplaste,ladeo"),gsap.timeline().to(g,{aplaste:.2,duration:.07,ease:"power2.out"}).to(g,{aplaste:-.14,alto:1.4,duration:.17,ease:"power3.out"}).to(g,{ladeo:.12,duration:.17,ease:"sine.out"},"<").to(g,{alto:0,aplaste:-.05,duration:.14,ease:"power2.in"}).to(g,{ladeo:0,duration:.14,ease:"sine.in"},"<").to(g,{aplaste:.18,duration:.04,ease:"power1.out"}).to(g,{aplaste:0,duration:.2,ease:"elastic.out(1.1, .45)"}))}function F(){return z({mordida:0}),t?gsap.timeline():gsap.timeline().fromTo(g,{aplaste:-.12,alto:.6},{aplaste:0,alto:0,duration:.55,ease:"bounce.out"})}let V=!1;function L(){V=!0;let l=i;for(;l.parent;)l=l.parent;!l.isScene||!e?.compileAsync||e.compileAsync(i,new a.PerspectiveCamera,l).catch(()=>{})}const W=new a.Matrix4;return d(),{grupo:i,proporcion:G,piezas:o.piezas,estado:g,info:o.info,opcionesActor:{sombra:!0,frente:!0,mecer:.6,piso:-.5,anchoSombra:G*.92},actualizar(l,b){V||L();const Y=i.parent?i.parent.rotation.y:0;c.rotation.y=-Y,n.rotation.y=Y+fa,d(),o.actualizar(b)},acciones:{morder:v,saltar:B,reiniciar:F,fijar:z},fijar:z,reiniciar:F,puntoMordida:o.puntoMordida,enGrupo(l,b=new a.Vector3){return o.cuerpo.updateWorldMatrix(!0,!1),W.copy(i.matrixWorld).invert(),b.copy(l).applyMatrix4(o.cuerpo.matrixWorld).applyMatrix4(W)},galletita:o}}export{j as CAPAS,ua as MEDIDAS,Xa as armar,ka as armarGalletita,Fa as mallasGalletita};
