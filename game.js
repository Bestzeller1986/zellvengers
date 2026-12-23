// Zellvengers. Aufbau: Grafik und Modelle, Inhalte, Spielablauf, Mehrspieler, Menüs, Steuerung.
import * as T from 'three';
import {mergeGeometries} from './vendor/jsm/utils/BufferGeometryUtils.js';
import {EffectComposer} from './vendor/jsm/postprocessing/EffectComposer.js';
import {RenderPass} from './vendor/jsm/postprocessing/RenderPass.js';
import {UnrealBloomPass} from './vendor/jsm/postprocessing/UnrealBloomPass.js';
import {ShaderPass} from './vendor/jsm/postprocessing/ShaderPass.js';
import {OutputPass} from './vendor/jsm/postprocessing/OutputPass.js';

const $=s=>document.querySelector(s),TAU=Math.PI*2,V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z);
const rnd=(a,b)=>a+Math.random()*(b-a),clamp=T.MathUtils.clamp,lerp=T.MathUtils.lerp;
const calm=matchMedia('(prefers-reduced-motion: reduce)').matches;
// fester Zufall, damit die Modelle immer gleich aussehen
let sd=7;const R=(a=0,b=1)=>{sd=(sd*16807)%2147483647;return a+(sd/2147483647)*(b-a)};

const SC=.62;
const phone=Math.min(innerWidth,innerHeight)<600;
const ren=new T.WebGLRenderer({antialias:false,powerPreference:'high-performance'});
let ratio=Math.min(devicePixelRatio||1,phone?1.6:1.5);
ren.toneMapping=T.ACESFilmicToneMapping;ren.toneMappingExposure=.98;document.body.prepend(ren.domElement);
const cv=ren.domElement,scene=new T.Scene(),cam=new T.PerspectiveCamera(42,1,.5,400);
const uT={value:0};

// ---------- Licht und Spiegelungen ----------
const env=new T.Scene();{
  const p=(c,i,x,y,z,w,h)=>{const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({color:new T.Color(c).multiplyScalar(i),side:T.DoubleSide}));m.position.set(x,y,z);m.lookAt(0,0,0);env.add(m);return m};
  env.background=new T.Color('#0b0e14');p('#ffffff',9,0,20,6,16,5);p('#7db4ff',5,-22,6,-4,6,22);p('#ff7a45',5,22,3,-6,6,22);p('#9fc7ff',2.5,0,6,24,26,3);p('#ffffff',3,8,14,-18,12,3);
}
scene.environment=new T.PMREMGenerator(ren).fromScene(env,.03).texture;scene.environmentIntensity=.75;
const key=new T.DirectionalLight('#fff1de',2.6);key.position.set(-10,22,8);scene.add(key);
const rim=new T.DirectionalLight('#5aa0ff',3);rim.position.set(12,4,-24);scene.add(rim);
const flashL=[0,1,2].map(()=>{const l=new T.PointLight('#ffa050',0,40,1.6);scene.add(l);return l});

// ---------- Oberflächen ----------
function hullTex(base,dark,glow){
  const N=1024,mk=()=>{const c=document.createElement('canvas');c.width=c.height=N;return c},a=mk(),e=mk(),b=mk(),r=mk(),A=a.getContext('2d'),E=e.getContext('2d'),B=b.getContext('2d'),Q=r.getContext('2d');
  A.fillStyle=base;A.fillRect(0,0,N,N);E.fillStyle='#000';E.fillRect(0,0,N,N);B.fillStyle='#999';B.fillRect(0,0,N,N);Q.fillStyle='#0a0';Q.fillStyle='rgb(0,110,235)';Q.fillRect(0,0,N,N);
  const cut=(x,y,w,h,d)=>{
    if(d>0&&(w>60||h>60)&&R()<.93){if(w>h){const k=Math.round(w*R(.3,.7)/8)*8;cut(x,y,k,h,d-1);cut(x+k,y,w-k,h,d-1)}else{const k=Math.round(h*R(.3,.7)/8)*8;cut(x,y,w,k,d-1);cut(x,y+k,w,h-k,d-1)}return}
    const l=R();A.fillStyle=l<.16?dark:`rgba(${l>.6?'255,255,255':'0,0,0'},${R(0,.13)})`;A.fillRect(x,y,w,h);const g=Math.round(R(125,190));B.fillStyle=`rgb(${g},${g},${g})`;B.fillRect(x,y,w,h);Q.fillStyle=`rgb(0,${Math.round(R(70,150))},235)`;Q.fillRect(x,y,w,h);
    A.strokeStyle='rgba(0,0,0,.75)';A.lineWidth=3;A.strokeRect(x,y,w,h);A.strokeStyle='rgba(255,255,255,.16)';A.lineWidth=1.5;A.strokeRect(x+3,y+3,w-5,h-5);B.strokeStyle='#222';B.lineWidth=5;B.strokeRect(x,y,w,h);
    if(R()<.3&&w>40&&h>30){for(let i=6;i<h-6;i+=9){A.fillStyle='rgba(0,0,0,.6)';A.fillRect(x+8,y+i,w-16,4);B.fillStyle='#333';B.fillRect(x+8,y+i,w-16,4)}}
    else if(R()<.22&&w>40){for(let i=8;i<w-10;i+=11)if(R()<.75){E.fillStyle=glow;E.fillRect(x+i,y+h/2-3,5,6)}}
    else for(const[u,v]of[[7,7],[w-7,7],[7,h-7],[w-7,h-7]]){B.fillStyle='#fff';B.beginPath();B.arc(x+u,y+v,2.5,0,TAU);B.fill()}
  };cut(0,0,N,N,9);
  for(let i=0;i<260;i++){A.strokeStyle=`rgba(${R()<.5?'0,0,0':'230,220,200'},${R(.04,.22)})`;A.lineWidth=R(.6,2);const x=R(0,N),y=R(0,N);A.beginPath();A.moveTo(x,y);A.lineTo(x+R(-26,26),y+R(-90,90));A.stroke()}
  const t=(c,s)=>{const x=new T.CanvasTexture(c);x.wrapS=x.wrapT=T.RepeatWrapping;x.anisotropy=8;if(s)x.colorSpace=T.SRGBColorSpace;return x};
  return{map:t(a,1),emissiveMap:t(e,1),bumpMap:t(b),roughnessMap:t(r),metalnessMap:null};
}
function metal(base,dark,glow,scale=.16,o={}){const h=hullTex(base,dark,glow);for(const k of['map','emissiveMap','bumpMap','roughnessMap'])h[k].repeat.set(scale,scale);
  return new T.MeshStandardMaterial({...h,metalness:.82,roughness:1,bumpScale:2.2,emissive:'#fff',emissiveIntensity:3.2,...o})}
const glowMat=(c,i)=>new T.MeshBasicMaterial({color:new T.Color(c).multiplyScalar(i)});
const NOISE=`float h3(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float n3(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z);}
float fb(vec3 p){return n3(p)*.5+n3(p*2.1)*.27+n3(p*4.3)*.15+n3(p*8.7)*.08;}`;
// lebendige Haut: Poren, Falten und pulsierende Adern direkt im Shader
function flesh(o){
  const m=new T.MeshPhysicalMaterial({color:o.color,roughness:o.rough??.42,metalness:.05,clearcoat:o.coat??.8,clearcoatRoughness:.3,sheen:.4,sheenColor:new T.Color(o.sheen||'#803040')});
  m.onBeforeCompile=s=>{s.uniforms.uT=uT;s.uniforms.uV={value:new T.Color(o.vein).multiplyScalar(o.power??3)};
    s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vQ;').replace('#include <begin_vertex>','#include <begin_vertex>\nvQ=position;');
    s.fragmentShader=s.fragmentShader.replace('#include <common>',`#include <common>\nvarying vec3 vQ;uniform float uT;uniform vec3 uV;${NOISE}`)
     .replace('#include <color_fragment>',`#include <color_fragment>\nvec3 qq=vQ*${(o.scale??1.6).toFixed(2)};vec3 q2=qq*1.6;float fw=length(fwidth(q2));float f0=n3(q2)*.55+n3(q2*2.1)*.27+mix(.5,n3(q2*4.3),smoothstep(.22,.05,fw))*.12+mix(.5,n3(q2*8.7),smoothstep(.1,.03,fw))*.06;float rd=1.-abs(2.*n3(qq*.62+3.)-1.);diffuseColor.rgb*=mix(.12,1.7,smoothstep(.2,.75,f0));`)
     .replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>\n{vec3 a=dFdx(-vViewPosition),b=dFdy(-vViewPosition);vec3 r1=cross(b,normal),r2=cross(normal,a);float dt=dot(a,r1);vec3 gr=mix(.12,1.,smoothstep(.13,.03,fw))*sign(dt)*(dFdx(f0)*r1+dFdy(f0)*r2);normal=normalize(abs(dt)*normal-${(o.bump??1.1).toFixed(2)}*gr);}`)
     .replace('#include <emissivemap_fragment>',`#include <emissivemap_fragment>\nfloat ve=smoothstep(.93,1.,rd)*smoothstep(.35,.6,f0);totalEmissiveRadiance+=uV*ve*(.55+.45*sin(uT*3.2+vQ.y*1.7+vQ.x));`)};
  m.customProgramCacheKey=()=>'f'+JSON.stringify(o);return m;
}

// ---------- Bausteine ----------
const G=(g,x=0,y=0,z=0,rx=0,ry=0,rz=0,sx=1,sy=sx,sz=sx)=>{g=g.index?g.toNonIndexed():g;for(const k of Object.keys(g.attributes))if(!['position','normal','uv'].includes(k))g.deleteAttribute(k);
  return g.applyMatrix4(new T.Matrix4().compose(V(x,y,z),new T.Quaternion().setFromEuler(new T.Euler(rx,ry,rz)),V(sx,sy,sz)))};
const box=(w,h,d,...a)=>G(new T.BoxGeometry(w,h,d),...a),cyl=(a,b,h,n,...r)=>G(new T.CylinderGeometry(a,b,h,n),...r),sph=(r,...a)=>G(new T.SphereGeometry(r,24,16),...a);
// Platte von oben gezeichnet: Punkte [x,z], Dicke, Fase
function plate(pts,h,y=0,bev=.06,...a){const s=new T.Shape(pts.map(p=>new T.Vector2(p[0],-p[1])));const g=new T.ExtrudeGeometry(s,{depth:h,bevelEnabled:bev>0,bevelSize:bev,bevelThickness:bev,bevelSegments:2,curveSegments:4});g.rotateX(-Math.PI/2);g.translate(0,y,0);return G(g,...a)}
const both=f=>[f(1),f(-1)].flat();
function horn(pts,r0,r1=.01,seg=24,ribs=0){const c=new T.CatmullRomCurve3(pts.map(p=>V(...p))),g=new T.TubeGeometry(c,seg,1,10,false),p=g.attributes.position,v=V();
  for(let i=0;i<=seg;i++){const o=c.getPointAt(i/seg),r=lerp(r0,r1,(i/seg)**1.25)*(1+ribs*Math.sin(i*2.2)*.5);for(let j=0;j<=10;j++){const k=i*11+j;v.fromBufferAttribute(p,k).sub(o).multiplyScalar(r).add(o);p.setXYZ(k,v.x,v.y,v.z)}}g.computeVertexNormals();return G(g)}
function model(parts){const g=new T.Group();for(const[m,list]of parts)g.add(new T.Mesh(mergeGeometries(list),m));return g}
const jn=(()=>{const h=(x,y,z)=>{const s=Math.sin(x*127.1+y*311.7+z*74.7)*43758.5453;return s-Math.floor(s)},f=t=>t*t*(3-2*t);return(x,y,z)=>{const i=Math.floor(x),j=Math.floor(y),k=Math.floor(z),u=f(x-i),v=f(y-j),w=f(z-k),L=lerp;return L(L(L(h(i,j,k),h(i+1,j,k),u),L(h(i,j+1,k),h(i+1,j+1,k),u),v),L(L(h(i,j,k+1),h(i+1,j,k+1),u),L(h(i,j+1,k+1),h(i+1,j+1,k+1),u),v),w)}})();
function sculpt(w,h,fn){const g=new T.SphereGeometry(1,w,h),p=g.attributes.position,d=V();for(let i=0;i<p.count;i++){d.fromBufferAttribute(p,i).normalize();const o=fn(d.clone());p.setXYZ(i,o.x,o.y,o.z)}g.computeVertexNormals();
  // Naht der Kugel glätten
  const n=g.attributes.normal;for(let y=0;y<=h;y++){const a=y*(w+1),b=a+w,q=V(n.getX(a)+n.getX(b),n.getY(a)+n.getY(b),n.getZ(a)+n.getZ(b)).normalize();n.setXYZ(a,q.x,q.y,q.z);n.setXYZ(b,q.x,q.y,q.z)}return G(g)}

// ---------- Schiffe ----------
const TEAM=[['#ff5a1f','#ff7a30'],['#1fa8ff','#40b8ff'],['#b6ff2e','#b6ff2e'],['#e8102a','#ff3048'],['#ffb800','#ffc428'],['#8a2be0','#c060ff'],['#10c8a8','#2cf5d0'],['#f4ead0','#ffd98a'],['#c4601a','#ffa03a'],['#a8dcff','#9fe4ff'],['#d8289a','#ff5ad0'],['#2446e0','#5a86ff'],['#2c2a32','#ff3a10'],['#eef2ff','#ffc84a']];
const steel=metal('#8d969f','#30363d','#9fdcff',.3),black=new T.MeshStandardMaterial({color:'#15181c',metalness:.9,roughness:.38});
const glass=new T.MeshPhysicalMaterial({color:'#04121c',metalness:.3,roughness:.05,clearcoat:1,emissive:'#0a4a78',emissiveIntensity:.7});
const ice=new T.MeshPhysicalMaterial({color:'#8fd0ff',metalness:.15,roughness:.06,clearcoat:1,transparent:true,opacity:.86,emissive:'#1a5a9a',emissiveIntensity:.55,flatShading:true}),membrane=new T.MeshPhysicalMaterial({color:'#4a0d0c',transparent:true,opacity:.86,roughness:.4,side:T.DoubleSide,emissive:'#5a1003',emissiveIntensity:.55});
// Superschlag je Schiff: welle, salve, strahl oder schutz
const SUPER={welle:'Schockwelle',salve:'Raketenhagel',strahl:'Vernichterstrahl',schutz:'Schutzfeld'};
const SHIPS=[
 {n:'Falke',u:'welle',d:'Ausgewogener Jäger, damit geht es los.',v:[6,6,5],guns:[.35,1.15]},
 {n:'Titan',u:'salve',d:'Schwer gepanzert, vier Kanonen, etwas träge.',v:[3,8,9],guns:[1.18,1.42]},
 {n:'Phantom',u:'strahl',d:'Tarnjäger, sehr schnell, hält aber wenig aus.',v:[9,7,3],guns:[.2,.75]},
 {n:'Viper',u:'salve',d:'Vier Klingenflügel mit je einer Kanone. Klein und bissig.',v:[8,7,4],guns:[1.75,1.95]},
 {n:'Vollstrecker',u:'strahl',d:'Fliegende Festung mit sechs Rohren. Langsam, aber gnadenlos.',v:[2,10,8],guns:[.55,1.75]},
 {n:'Brutling',u:'welle',d:'Aus der Brutmutter geschnitten. Lebt noch.',v:[8,8,6],guns:[.4,.9]},
 {n:'Nova',u:'strahl',d:'Ein Reaktorring um eine Nadel. Niemand weiß, wer sie gebaut hat.',v:[10,7,5],guns:[.15,1.6]},
 {n:'Walküre',u:'schutz',d:'Die Legende. Alle Werte hoch, alle Flügel scharf.',v:[9,9,8],guns:[.5,1.5]},
 {n:'Skorpion',u:'salve',d:'Zwei Scheren vorn, und von oben sticht der Schwanz.',v:[7,9,8],guns:[.25,1.75]},
 {n:'Splitter',u:'welle',d:'Ein lebender Kristall. Zerbrechlich, aber blitzschnell.',v:[10,9,4],guns:[.4,1.4]},
 {n:'Zyklop',u:'strahl',d:'Um ein Auge des Molochs gebaut. Es sieht alles.',v:[7,10,7],guns:[.5,1.4]},
 {n:'Manta',u:'schutz',d:'Gleitet lautlos aus der Tiefe. Hält das ganze Team am Leben.',v:[9,8,9],guns:[.35,1.2]},
 {n:'Drache',u:'strahl',d:'Schwingen aus Knochen, im Hals brennt eine Sonne.',v:[9,10,8],guns:[.3,1.3]},
 {n:'Zellvenger',u:'salve',d:'Das Meisterstück. Nur für Piloten, die alles geschafft haben.',v:[10,10,9],guns:[.55,1.55]}
];
const paint0=metal('#dcdcdc','#33373c','#ffffff',.3,{metalness:.5}),paints=TEAM.map(c=>{const m=paint0.clone();m.color.set(c[0]);m.emissive.set(c[1]);return m}),glows=TEAM.map(c=>glowMat(c[1],2.6));
const deep=flesh({color:'#1c2f6a',vein:'#5a9aff',scale:1.9,bump:.5,power:2,sheen:'#4060d0'}),hide=flesh({color:'#4d2a55',vein:'#c060ff',scale:2,bump:.6,power:2.4,sheen:'#a050d0'}),claw=flesh({color:'#b9a58a',vein:'#000000',power:0,scale:2.4,bump:.4,rough:.5,coat:.3});
const HULL=[
 ()=>({fl:[[.62,.06,1.81,.17]],steel:[plate([[0,-2.5],[.2,-1.7],[.42,-.3],[.5,1],[.3,1.5],[-.3,1.5],[-.5,1],[-.42,-.3],[-.2,-1.7]],.3,-.12,.09),plate([[0,-1.1],[.24,-.2],[.26,1.35],[-.26,1.35],[-.24,-.2]],.26,.2,.07),
     ...both(s=>[plate([[.35*s,-.35],[1.9*s,.75],[2.15*s,1.35],[1.1*s,1.05],[.4*s,1.15]],.1,-.05,.04),box(.13,.13,1.5,1.15*s,.02,-.05),box(.34,.34,1.25,.62*s,.06,.85)])],
   paint:[plate([[0,-2.56],[.12,-1.9],[0,-1.3],[-.12,-1.9]],.12,.2,.03),...both(s=>[plate([[1.15*s,.2],[1.95*s,.74],[2.2*s,1.4],[1.5*s,1.15]],.14,-.03,.03),box(.05,.62,.85,.62*s,.45,1.05,-.35,0,-.28*s),plate([[.3*s,-1.3],[.95*s,-.75],[.98*s,-.5],[.36*s,-.75]],.07,0,.02),plate([[.45*s,-.1],[.8*s,.15],[.8*s,.8],[.48*s,.8]],.1,.16,.03)])],
   black:both(s=>[cyl(.2,.26,.5,16,.62*s,.06,1.55,Math.PI/2),cyl(.045,.045,1.1,8,1.15*s,.02,-1.1,Math.PI/2),cyl(.03,.03,.9,8,1.95*s,.02,.3,Math.PI/2),box(.2,.08,.5,.28*s,.36,.7)]),
   glass:[sph(1,0,.36,-.55,.1,0,0,.19,.2,.62)],glow:both(s=>[cyl(.18,.18,.04,16,.62*s,.06,1.81,Math.PI/2),box(.03,.03,.55,1.7*s,.1,.95,0,.5*s),box(.02,.05,.6,.45*s,.2,-.1)])}),
 ()=>({fl:[[.38,.1,1.78,.2],[1.35,.02,1.86,.24]],steel:[plate([[-.3,-1.5],[.3,-1.5],[.6,-.7],[.7,1.4],[-.7,1.4],[-.6,-.7]],.42,-.18,.1),...both(s=>[plate([[1.05*s,-2.2],[1.5*s,-2.2],[1.78*s,-1.2],[1.75*s,1.5],[.95*s,1.5],[.95*s,-1.2]],.44,-.22,.1),plate([[.55*s,-.5],[1.05*s,-.8],[1.05*s,.9],[.6*s,1.1]],.22,-.08,.05),plate([[1.7*s,-.2],[2.35*s,.35],[2.4*s,1.3],[1.7*s,1]],.16,-.05,.05)])],
   paint:[plate([[-.2,-1.52],[.2,-1.52],[.34,-1],[-.34,-1]],.12,.24,.03),...both(s=>[plate([[1.1*s,-1.5],[1.62*s,-1.5],[1.66*s,-.4],[1.06*s,-.4]],.12,.24,.04),plate([[2*s,.15],[2.36*s,.4],[2.42*s,1.32],[2.1*s,1.2]],.2,-.06,.03),box(.07,.75,.8,1.36*s,.5,1.1,-.4),plate([[1.1*s,.3],[1.62*s,.3],[1.62*s,.9],[1.1*s,.9]],.1,.28,.03)])],
   black:both(s=>[cyl(.27,.33,.5,18,1.35*s,.02,1.6,Math.PI/2),cyl(.2,.25,.45,16,.38*s,.1,1.55,Math.PI/2),cyl(.07,.07,1.5,10,1.18*s,.05,-2.7,Math.PI/2),cyl(.07,.07,1.5,10,1.42*s,.05,-2.7,Math.PI/2),cyl(.1,.1,.3,10,1.18*s,.05,-3.3,Math.PI/2),cyl(.1,.1,.3,10,1.42*s,.05,-3.3,Math.PI/2),box(.3,.12,1,.42*s,.32,.6)]),
   glass:[sph(1,0,.36,-.65,.12,0,0,.24,.2,.5)],glow:both(s=>[cyl(.25,.25,.04,18,1.35*s,.02,1.86,Math.PI/2),cyl(.18,.18,.04,16,.38*s,.1,1.78,Math.PI/2),box(.03,.05,1,.9*s,.18,0),box(.4,.03,.04,1.36*s,.38,-.2)])}),
 ()=>({fl:[[.3,.04,1.36,.13]],steel:[plate([[0,-2.9],[.3,-1.2],[.75,-.2],[2.5,1.7],[1.5,1.25],[.7,1.45],[0,1.1],[-.7,1.45],[-1.5,1.25],[-2.5,1.7],[-.75,-.2],[-.3,-1.2]],.14,-.06,.06),plate([[0,-1.9],[.24,-.8],[.42,.9],[0,1.05],[-.42,.9],[-.24,-.8]],.2,.1,.09)],
   paint:both(s=>[plate([[.62*s,-.12],[2.3*s,1.55],[1.5*s,1.1],[.7*s,.5]],.05,.12,.02),plate([[.05*s,-2.7],[.26*s,-1.2],[.14*s,-1.1]],.05,.12,.02),box(.035,.6,.75,.95*s,.35,1.05,-.45,0,-.6*s)]),
   black:both(s=>[box(.42,.16,.4,.3*s,.04,1.2),box(.12,.1,.9,.55*s,.12,.3),cyl(.035,.035,1,8,.75*s,.02,-.7,Math.PI/2)]),
   glass:[sph(1,0,.28,-.75,.1,0,0,.16,.16,.7)],glow:both(s=>[box(.36,.09,.04,.3*s,.04,1.41),box(.035,.03,2.4,1.62*s,.12,.72,0,.735*s),box(.03,.03,1.5,.2*s,.13,-1.75,0,.17*s)])}),
 // Viper: schmaler Rumpf, vier Klingen im X
 ()=>{const X4=f=>both(s=>[...f(s,1),...f(s,-1)]);return{fl:[[.26,.17,1.66,.13],[.26,-.17,1.66,.13]],steel:[plate([[0,-3],[.16,-2],[.34,-.4],[.36,1.2],[-.36,1.2],[-.34,-.4],[-.16,-2]],.3,-.15,.08),box(.3,.2,1.2,0,.26,.5),...X4((s,u)=>[plate([[.2*s,.1],[2*s,.95],[2.1*s,1.7],[.3*s,1.25]],.07,-.03,.03,0,.1*u,0,0,0,.42*s*u),cyl(.07,.09,1.1,10,1.85*s,.88*u,1,Math.PI/2)])],
   paint:[plate([[0,-3.02],[.11,-2.1],[0,-1.5],[-.11,-2.1]],.1,.17,.03),...X4((s,u)=>[plate([[1.15*s,.52],[2.02*s,.93],[2.13*s,1.72],[1.3*s,1.5]],.11,-.05,.03,0,.1*u,0,0,0,.42*s*u)])],
   black:X4((s,u)=>[cyl(.03,.03,1.5,8,1.85*s,.88*u,-.2,Math.PI/2),cyl(.16,.2,.4,14,.26*s,.17*u,1.4,Math.PI/2)]),glass:[sph(1,0,.24,-.75,.12,0,0,.17,.18,.62)],glow:X4((s,u)=>[cyl(.13,.13,.04,14,.26*s,.17*u,1.62,Math.PI/2),cyl(.05,.05,.04,10,1.85*s,.88*u,1.57,Math.PI/2)])}},
 // Vollstrecker: Hammerkopf mit sechs Rohren
 ()=>({fl:[[.55,.05,2.12,.26],[1.5,.05,1.56,.18]],steel:[plate([[-1.9,-1.7],[-1.5,-2.1],[1.5,-2.1],[1.9,-1.7],[1.9,-.9],[.9,-.6],[1,1.7],[-1,1.7],[-.9,-.6],[-1.9,-.9]],.5,-.25,.1),plate([[-.5,-.9],[.5,-.9],[.7,1.3],[-.7,1.3]],.36,.3,.08),...both(s=>[plate([[.95*s,.1],[2*s,.4],[2.1*s,1.2],[1*s,1.3]],.34,-.17,.07)])],
   paint:[plate([[-1.4,-2.02],[1.4,-2.02],[1.1,-1.35],[-1.1,-1.35]],.1,.28,.04),...both(s=>[plate([[1.35*s,.38],[1.98*s,.52],[2.04*s,1.15],[1.35*s,1.12]],.1,.2,.03),box(.1,.6,1,.8*s,.75,1,-.35,0,-.12*s),box(.42,.12,.7,1.55*s,.3,-1.3)])],
   black:both(s=>[...[.35,.75,1.6].map(x=>cyl(.08,.08,1.5,10,x*s,0,-2.75,Math.PI/2)),...[.35,.75,1.6].map(x=>cyl(.12,.12,.3,10,x*s,0,-3.4,Math.PI/2)),cyl(.32,.38,.5,18,.55*s,.05,1.85,Math.PI/2),cyl(.22,.27,.4,16,1.5*s,.05,1.35,Math.PI/2),box(.2,.1,.9,.3*s,.7,.6)]),
   glass:[sph(1,0,.55,-.85,.2,0,0,.3,.2,.42)],glow:both(s=>[cyl(.3,.3,.04,18,.55*s,.05,2.11,Math.PI/2),cyl(.2,.2,.04,16,1.5*s,.05,1.56,Math.PI/2),box(.03,.06,1.5,1*s,.3,.5),box(.8,.05,.04,1*s,.05,-2.2)])}),
 // Brutling: lebendes Schiff
 ()=>({fl:[[.3,.05,1.5,.18]],hide:[G(new T.SphereGeometry(1,40,28),0,0,.35,0,0,0,.62,.42,1.35),G(new T.SphereGeometry(1,32,22),0,.1,-.85,0,0,0,.46,.36,.75),...both(s=>[G(new T.SphereGeometry(1,24,18),.55*s,.02,.5,0,.3*s,0,.36,.28,.8),horn([[.4*s,0,.9],[1*s,.3,1.4],[1.5*s,.1,2.3],[1.3*s,-.1,3]],.16,.02,20,.2)])],
   claw:both(s=>[horn([[.3*s,-.05,-1.2],[.85*s,-.05,-1.8],[.75*s,-.1,-2.6],[.2*s,-.1,-3.1]],.15,.01,24,.15),horn([[.5*s,.1,-.2],[1.6*s,.45,-.2],[2.4*s,.2,.6],[2.5*s,0,1.7]],.17,.01,26,.2),horn([[.55*s,.1,.5],[1.5*s,.35,.7],[2*s,.15,1.5],[1.9*s,0,2.3]],.14,.01,22,.2),horn([[.2*s,.35,.1],[.35*s,.8,.5],[.3*s,1,1.2]],.1,.01,14,.2)]),
   glow:both(s=>[sph(.12,.24*s,.3,-1.3),sph(.07,.38*s,.2,-1.15),sph(.06,.12*s,.36,-1.12),sph(.17,.3*s,.05,1.42)])}),
 // Nova: Nadel im Reaktorring
 ()=>({fl:[[0,0,1.75,.2]],steel:[G(new T.CylinderGeometry(.04,.3,3,20),0,0,-1.5,-Math.PI/2),G(new T.CylinderGeometry(.3,.22,1.6,20),0,0,.8,-Math.PI/2),G(new T.TorusGeometry(1.7,.17,14,64),0,0,.35,Math.PI/2),...Array.from({length:6},(_,i)=>{const a=i*TAU/6+.52;return box(.62,.3,.36,Math.cos(a)*1.72,0,.35+Math.sin(a)*1.72,0,-a)})],
   paint:[...both(s=>[plate([[.24*s,-.3],[1.6*s,.1],[1.6*s,.6],[.24*s,.85]],.09,-.04,.03),plate([[1.75*s,-.25],[2.5*s,.5],[2.75*s,1.9],[1.85*s,1]],.1,-.05,.04)]),box(.06,.6,.8,0,.5,.95,-.4)],
   black:[cyl(.26,.3,.3,20,0,0,1.6,Math.PI/2),...both(s=>[cyl(.05,.05,1.2,10,1.6*s,0,-1.1,Math.PI/2)])],glass:[sph(1,0,.2,-.7,.1,0,0,.17,.17,.55)],glow:[G(new T.TorusGeometry(1.45,.05,10,64),0,0,.35,Math.PI/2),G(new T.TorusGeometry(1.7,.045,8,64),0,.17,.35,Math.PI/2),cyl(.24,.24,.04,20,0,0,1.77,Math.PI/2),sph(.2,0,.26,.35)]}),
 // Walküre: gestaffelte Federflügel
 ()=>({fl:[[.42,.05,1.66,.17],[0,.12,1.72,.15]],steel:[plate([[0,-2.9],[.26,-1.9],[.48,-.3],[.62,1.3],[-.62,1.3],[-.48,-.3],[-.26,-1.9]],.32,-.14,.09),plate([[0,-1.4],[.22,-.5],[.3,1.45],[-.3,1.45],[-.22,-.5]],.28,.2,.07),...both(s=>[plate([[.4*s,-.7],[1.5*s,-.2],[1.75*s,.5],[.5*s,.9]],.13,-.05,.05,0,0,0,0,0,.1*s)])],
   paint:[plate([[0,-2.94],[.18,-2],[0,-1.5],[-.18,-2]],.1,.18,.03),...both(s=>[...[0,1,2,3,4].map(k=>plate([[(1.35-k*.2)*s,-.15+k*.2],[(3-k*.28)*s,.75+k*.42],[(2.85-k*.28)*s,1.15+k*.42],[(1.15-k*.2)*s,.35+k*.2]],.05,.05-k*.02,.025,0,.02,0,0,0,(.14-k*.05)*s)),plate([[.24*s,-1.9],[1*s,-1.25],[.95*s,-1.05],[.34*s,-1.3]],.06,0,.02),box(.05,.8,.7,.5*s,.55,1,-.5,0,-.3*s)])],
   black:both(s=>[cyl(.2,.25,.45,16,.42*s,.05,1.42,Math.PI/2),cyl(.05,.05,1.6,10,1.5*s,.12,-.9,Math.PI/2),cyl(.035,.035,1.1,8,.5*s,0,-1.4,Math.PI/2)]),glass:[sph(1,0,.36,-.95,.1,0,0,.18,.19,.66)],
   glow:both(s=>[cyl(.17,.17,.04,16,.42*s,.05,1.65,Math.PI/2),cyl(.07,.07,.04,12,.06*s,.12,1.6,Math.PI/2),...[0,1,2,3,4].map(k=>box(.02,.02,1,(2.1-k*.24)*s,.27-k*.085,.42+k*.31,0,1.07*s,(.14-k*.05)*s)),box(.02,.04,.9,.36*s,.24,-.3)])}),
 // Skorpion: zwei Scheren, darüber der Stachel mit Kanone
 ()=>({fl:[[.4,.05,1.62,.18]],steel:[plate([[0,-1.7],[.45,-1.2],[.72,-.1],[.6,1.35],[-.6,1.35],[-.72,-.1],[-.45,-1.2]],.36,-.16,.1),...[0,1,2,3,4,5,6].map(i=>{const a=i/6*2.5;return cyl(.27-i*.026,.29-i*.026,.42,12,0,.35+Math.sin(a*.62)*1.35,1.25+Math.sin(a)*.5-i*.24,Math.PI/2-a*.5)}),...both(s=>[horn([[.45*s,0,-.5],[1.3*s,.12,-.55],[1.85*s,.08,-1.1],[1.75*s,0,-1.8]],.2,.15,20,.16),...[0,1,2].map(k=>horn([[.55*s,0,.1+k*.42],[1.35*s,.42,.15+k*.5],[1.95*s,-.12,.5+k*.62]],.1,.02,14,.1))])],
   paint:[plate([[-.3,-1.45],[.3,-1.45],[.5,-.75],[-.5,-.75]],.1,.24,.04),...[0,1,2].map(k=>plate([[-.52,-.55+k*.55],[.52,-.55+k*.55],[.46,-.14+k*.55],[-.46,-.14+k*.55]],.12,.24,.05)),...both(s=>[plate([[1.62*s,-1.7],[2.15*s,-1.9],[2.3*s,-2.7],[1.92*s,-3.4],[1.98*s,-2.6],[1.76*s,-2.2]],.2,-.08,.05),plate([[1.6*s,-1.75],[1.35*s,-2.1],[1.32*s,-2.7],[1.62*s,-3.25],[1.55*s,-2.6],[1.7*s,-2.2]],.2,-.08,.05)])],
   black:[cyl(.07,.1,1.3,12,0,1.62,-.85,Math.PI/2),...both(s=>[cyl(.2,.25,.4,16,.4*s,.05,1.42,Math.PI/2)])],glass:[sph(1,0,.34,-1.05,.12,0,0,.26,.16,.4)],glow:[sph(.14,0,1.62,-.18),cyl(.05,.05,.05,10,0,1.62,-1.52,Math.PI/2),...both(s=>[cyl(.18,.18,.04,16,.4*s,.05,1.63,Math.PI/2),sph(.07,.24*s,.3,-1.5),box(.03,.05,.7,1.95*s,.14,-2.35,0,.2*s)])]}),
 // Splitter: gewachsene Eiskristalle um einen Kern
 ()=>{const sh=(x,y,z,l,w,ry=0,rz=0,h=w)=>G(new T.OctahedronGeometry(1),x,y,z,0,ry,rz,w,h,l);return{fl:[[.3,0,1.6,.16]],steel:[box(.5,.2,1.5,0,-.12,.5),...both(s=>[box(1.3,.09,.16,.7*s,-.08,.55,0,-.35*s)])],
   ice:[sh(0,.05,-.7,2.3,.42,0,0,.36),sh(0,.42,.5,1.05,.2,0,0,.5),...both(s=>[sh(.62*s,0,.15,1.5,.27,-.16*s,.2*s),sh(1.2*s,.02,.45,1.55,.24,-.34*s,.2*s),sh(1.85*s,.06,.85,1.25,.2,-.55*s,.3*s),sh(2.4*s,.12,1.3,.85,.14,-.8*s,.3*s),sh(.5*s,.4,.85,.7,.13,-.3*s,-.5*s,.3)])],
   paint:both(s=>[plate([[.2*s,.3],[.95*s,.65],[1*s,1.1],[.25*s,1.3]],.1,-.02,.04)]),black:both(s=>[cyl(.16,.21,.45,14,.3*s,0,1.4,Math.PI/2)]),glow:[sph(.2,0,.16,.35),...both(s=>[cyl(.14,.14,.04,14,.3*s,0,1.64,Math.PI/2),sph(.08,.95*s,.02,.5),sph(.06,1.6*s,.05,.85)])]}},
 // Zyklop: ein Auge zwischen zwei Zangen
 ()=>({fl:[[.55,0,1.72,.2]],steel:[G(new T.SphereGeometry(.86,32,22),0,.02,.1,0,0,0,1,.78,1),G(new T.TorusGeometry(1.45,.2,10,40,Math.PI*1.35),0,0,.1,Math.PI/2,0,-Math.PI*.175),...both(s=>[plate([[1.2*s,-.55],[1.72*s,-.6],[1.62*s,-1.9],[1.02*s,-2.9],[1.18*s,-1.8]],.3,-.15,.08),box(.5,.18,.36,1*s,0,.35)])],
   paint:[G(new T.TorusGeometry(.9,.1,8,36),0,.14,-.12,.75),...both(s=>[plate([[1.55*s,-.3],[2.3*s,.5],[2.55*s,1.7],[1.9*s,1.15],[1.5*s,.7]],.13,-.06,.05),plate([[1.3*s,-.7],[1.66*s,-.7],[1.56*s,-1.8],[1.2*s,-2.3]],.08,.2,.03),box(.07,.7,.8,.75*s,.55,1,-.4,0,-.4*s)])],
   black:both(s=>[cyl(.26,.32,.55,18,.55*s,0,1.45,Math.PI/2),cyl(.05,.05,1,10,1.4*s,.02,-2.4,Math.PI/2)]),glass:[sph(.56,0,.26,-.42)],glow:[G(new T.TorusGeometry(.42,.06,8,30),0,.52,-.76,.95),sph(.17,0,.56,-.82),...both(s=>[cyl(.24,.24,.04,18,.55*s,0,1.73,Math.PI/2),box(.04,.05,1.1,1.45*s,.3,-1.35,0,-.12*s),box(.03,.04,1.2,2.2*s,.1,.9,0,.5*s)])]}),
 // Manta: Tiefenwesen mit Leuchtadern
 ()=>({fl:[[.34,.02,1.3,.15]],deep:[G(new T.SphereGeometry(1,40,28),0,.05,-.3,0,0,0,.72,.36,1.7),...both(s=>[G(sculpt(40,24,d=>V(d.x*1.75,d.y*.17*(1.25-Math.abs(d.x)),d.z*(1.25-.75*Math.max(0,d.x*s))+Math.max(0,d.x*s)**2*.95)),.95*s,.02,-.1,0,0,.1*s),horn([[.32*s,0,-1.6],[.5*s,.05,-2.3],[.3*s,0,-2.85]],.15,.03,16,.1)]),horn([[0,.05,1.1],[.1,.2,2],[-.1,.1,3],[.1,.3,3.9]],.15,.01,30,.1)],
   steel:[box(.5,.14,.9,0,.36,.4)],paint:[plate([[0,-1.5],[.2,-.9],[.16,.5],[-.16,.5],[-.2,-.9]],.1,.36,.04),...both(s=>[box(.05,.5,.7,.42*s,.5,.9,-.45,0,-.35*s)])],black:both(s=>[cyl(.17,.22,.5,14,.34*s,.02,1.1,Math.PI/2),cyl(.04,.04,1.1,8,1.2*s,.06,-1.2,Math.PI/2)]),
   glow:both(s=>[sph(.09,.4*s,.26,-1.35),cyl(.15,.15,.04,14,.34*s,.02,1.36,Math.PI/2),...[0,1,2,3,4,5].map(k=>sph(.075-k*.006,(.75+k*.33)*s,.23+k*.012,-.42+k*k*.045)),...[0,1,2,3].map(k=>sph(.05,(.8+k*.36)*s,.22+k*.02,.25+k*.1))])}),
 // Drache: Knochenschwingen und Glut im Hals
 ()=>({fl:[[.25,.05,1.5,.18]],black:[plate([[0,-2.3],[.24,-1.7],[.4,-.6],[.56,.3],[.36,1.4],[-.36,1.4],[-.56,.3],[-.4,-.6],[-.24,-1.7]],.4,-.2,.12),horn([[0,.1,1.2],[.2,.15,2],[-.15,.1,2.8],[.1,.25,3.6]],.22,.02,28,.3),...both(s=>[horn([[.4*s,.15,-.4],[1.3*s,.75,-.95],[2.3*s,.4,-.7],[3*s,.1,.3]],.15,.03,28,.12),...[0,1,2].map(k=>horn([[1.35*s,.72,-.9],[(1.05+k*.62)*s,.4,.2+k*.05],[(.75+k*.85)*s,.05,1.75-k*.32]],.07,.02,18))]),...[0,1,2,3].map(k=>G(new T.ConeGeometry(.09,.5,6),0,.45,-.5+k*.48,.6))],
   web:both(s=>[plate([[.4*s,-.35],[1.3*s,-.9],[2.3*s,-.66],[3*s,.3],[2.35*s,.62],[2.45*s,1.1],[1.75*s,.95],[1.6*s,1.45],[1.05*s,1.1],[.75*s,1.75],[.42*s,.9]],.015,.02,0,0,.34,0,0,0,.1*s)]),
   paint:[plate([[0,-2.35],[.17,-1.8],[.24,-1.1],[-.24,-1.1],[-.17,-1.8]],.12,.25,.04),...[0,1,2,3].map(k=>plate([[-.3,-.95+k*.55],[0,-1.12+k*.55],[.3,-.95+k*.55],[.24,-.55+k*.55],[-.24,-.55+k*.55]],.1,.27,.04))],
   claw:both(s=>[horn([[.2*s,.2,-1.75],[.5*s,.45,-1.4],[.6*s,.6,-.7]],.1,.01,18,.2),horn([[.24*s,-.05,-1.9],[.55*s,-.1,-2.4],[.3*s,-.12,-2.95]],.09,.01,16,.15)]),steel:both(s=>[cyl(.2,.25,.4,16,.25*s,.05,1.35,Math.PI/2)]),
   glow:both(s=>[sph(.075,.17*s,.28,-1.9),cyl(.18,.18,.04,16,.25*s,.05,1.56,Math.PI/2),box(.03,.05,1.5,.4*s,.2,.25,0,.1*s),box(.02,.02,.9,.92*s,.55,-.75,0,.98*s)])}),
 // Zellvenger: das Meisterstück mit dem Z auf dem Rücken
 ()=>({fl:[[.5,.05,1.9,.2],[1.35,.02,1.55,.14]],steel:[plate([[0,-3.2],[.24,-2.2],[.55,-.8],[.75,.9],[.5,1.65],[-.5,1.65],[-.75,.9],[-.55,-.8],[-.24,-2.2]],.36,-.16,.1),...both(s=>[plate([[.5*s,-.5],[1.6*s,-.1],[2.7*s,-1.3],[2.2*s,.6],[1.2*s,1.35],[.6*s,1.3]],.14,-.05,.05),plate([[.6*s,.7],[1.6*s,1],[2.3*s,2.1],[1.2*s,1.7]],.1,-.1,.04)])],
   paint:[plate([[0,-3.25],[.17,-2.3],[.36,-1.2],[-.36,-1.2],[-.17,-2.3]],.12,.2,.04),plate([[-.52,-.35],[.52,-.35],[.6,1.15],[-.6,1.15]],.1,.22,.05),...both(s=>[plate([[1.5*s,-.05],[2.74*s,-1.42],[2.3*s,.4],[1.75*s,.45]],.18,-.06,.03),plate([[1.7*s,1.1],[2.34*s,2.16],[1.9*s,1.8]],.14,-.11,.03),box(.07,.95,.9,.72*s,.65,1.2,-.45,0,-.35*s),plate([[.26*s,-2],[.95*s,-1.25],[.9*s,-1],[.4*s,-1.2]],.07,0,.02)])],
   black:both(s=>[cyl(.24,.3,.5,18,.5*s,.05,1.65,Math.PI/2),cyl(.16,.2,.4,14,1.35*s,.02,1.35,Math.PI/2),cyl(.05,.05,1.6,10,1.55*s,.1,-1,Math.PI/2),cyl(.05,.05,1.4,10,.55*s,.02,-1.6,Math.PI/2)]),glass:[sph(1,0,.36,-1,.1,0,0,.21,.19,.62)],
   glow:[box(.7,.05,.11,0,.36,.02),box(.7,.05,.11,0,.36,.82),box(.11,.05,.98,0,.36,.42,0,-.62),...both(s=>[cyl(.22,.22,.04,18,.5*s,.05,1.91,Math.PI/2),cyl(.14,.14,.04,14,1.35*s,.02,1.56,Math.PI/2),box(.03,.04,1.7,2.12*s,.16,-.62,0,-.72*s),box(.03,.04,1.1,1.95*s,.05,1.5,0,.55*s)])]})
];
function playerShip(type){
  const i=type,h=HULL[type](),g=model([[steel,h.steel],[paints[i],h.paint],[black,h.black],[glass,h.glass],[glows[i],h.glow],[hide,h.hide],[claw,h.claw],[ice,h.ice],[deep,h.deep],[membrane,h.web]].filter(x=>x[1]));
  // Triebwerksflamme
  const fl=new T.Mesh(mergeGeometries(h.fl.flatMap(([x,y,z,r])=>both(s=>[G(new T.ConeGeometry(r,1.9,14,1,true),x*s,y,z+.95,Math.PI/2)]))),new T.MeshBasicMaterial({color:new T.Color(TEAM[i][1]).multiplyScalar(1.5),transparent:true,opacity:.7,blending:T.AdditiveBlending,depthWrite:false,side:T.DoubleSide}));g.add(fl);g.userData.fl=fl;g.userData.ex=h.fl;return g;
}
const dark=metal('#4a4d55','#15161a','#ff3a20',.6),redG=glowMat('#ff2a12',5),
 skin=flesh({color:'#5b3a34',vein:'#9dff2e',scale:2.6,bump:.5,power:3}),greenG=glowMat('#a8ff2a',4),
 wing=new T.MeshPhysicalMaterial({color:'#8aa052',transparent:true,opacity:.42,roughness:.25,side:T.DoubleSide,emissive:'#5c8a12',emissiveIntensity:.5});
const MAKE={
 // Klingenjäger
 jaeger:()=>model([[dark,[plate([[0,1.5],[.28,.5],[.32,-1],[-.32,-1],[-.28,.5]],.3,-.1,.08),...both(s=>[plate([[.25*s,-.7],[1.35*s,-1],[1.75*s,.1],[1.25*s,1.7],[1.3*s,.2],[.85*s,-.25],[.28*s,.3]],.13,0,.04),box(.07,.5,.8,.35*s,.35,-.65,.3,0,-.4*s)])]],[black,both(s=>[cyl(.17,.22,.5,12,.2*s,.1,-1.15,Math.PI/2)])],[redG,[box(.34,.06,.12,0,.24,.6),...both(s=>[cyl(.13,.13,.05,12,.2*s,.1,-1.42,Math.PI/2),box(.03,.05,.9,1.42*s,.17,.35,0,-.25*s)])]]]),
 // Alien-Wespe
 wespe:()=>{const g=model([[skin,[G(new T.SphereGeometry(1,20,14),0,0,-.75,0,0,0,.42,.38,.85),G(new T.SphereGeometry(1,20,14),0,.1,.35,0,0,0,.46,.42,.5),sph(.34,0,.05,.95),horn([[0,0,-1.4],[0,.35,-1.9],[0,.9,-1.8]],.16),...both(s=>[horn([[.12*s,-.05,1.15],[.36*s,-.12,1.5],[.08*s,-.15,1.85]],.09),...[0,1,2].map(i=>horn([[.3*s,0,.55-i*.35],[1*s,.42,.7-i*.55],[1.35*s,-.4,.95-i*.75]],.09))])]],[greenG,both(s=>[sph(.13,.2*s,.22,1.12),sph(.07,.1*s,.32,1.03),sph(.06,.32*s,.14,1.05)])]]);
   g.userData.w=[1,-1].map(s=>{const m=new T.Mesh(plate([[0,0],[1*s,-.75],[2*s,-.95],[2.15*s,-.55],[1.2*s,.1],[.1*s,.25]],.01,0,0),wing);m.position.set(.15*s,.42,.25);g.add(m);return m});return g},
 // Kanonenboot
 panzer:()=>model([[dark,[plate([[-.9,-1.5],[.9,-1.5],[1.25,-.4],[.85,1.2],[-.85,1.2],[-1.25,-.4]],.5,-.2,.12),plate([[-.5,-1.1],[.5,-1.1],[.6,.3],[-.6,.3]],.35,.38,.08),...both(s=>[plate([[1.1*s,-1],[2.1*s,-.6],[2.1*s,.7],[1.1*s,.4]],.28,-.08,.08),box(.5,.5,1.5,1.75*s,.15,.1)])]],[black,both(s=>[cyl(.13,.13,1.5,10,1.75*s,.15,1.2,Math.PI/2),cyl(.1,.1,1.2,10,.3*s,.1,1.6,Math.PI/2)])],[redG,[sph(.27,0,.72,-.35),box(1.1,.07,.07,0,.35,1.02),...both(s=>[cyl(.2,.2,.05,12,.5*s,.05,-1.66,Math.PI/2)])]]])
};

// ---------- Endgegner ----------
function eyeball(r,iris){const g=new T.Group();g.add(new T.Mesh(new T.SphereGeometry(r,24,18),new T.MeshPhysicalMaterial({color:'#180505',roughness:.08,clearcoat:1})));
  const i=new T.Mesh(new T.CircleGeometry(r*.62,28),new T.ShaderMaterial({uniforms:{c:{value:new T.Color(iris)}},vertexShader:'varying vec2 u;void main(){u=uv-.5;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying vec2 u;uniform vec3 c;void main(){float r=length(u)*2.,a=atan(u.y,u.x);float s=.65+.35*sin(a*23.)*sin(a*7.+2.);float p=smoothstep(.1,.16,abs(u.x)*2.+pow(abs(u.y)*1.25,2.));gl_FragColor=vec4(mix(vec3(1.),c,r)*s*p*(1.-smoothstep(.8,1.,r))*3.6,1.);}'}));
  i.position.z=r*.83;g.add(i);return g}
const skin2=flesh({color:'#6b2a2c',vein:'#ff3a14',scale:.85,bump:1.1,power:1.8,sheen:'#c04050'}),bone=flesh({color:'#a8916c',vein:'#000000',power:0,scale:1.5,bump:.7,rough:.55,coat:.25,sheen:'#554433'}),boneD=flesh({color:'#57483c',vein:'#19d8ff',power:2.2,scale:1.1,bump:.9,rough:.5,coat:.4,sheen:'#223344'});
// Larve, Mine und Zerstörer
MAKE.schwarm=()=>model([[skin,[G(new T.SphereGeometry(1,16,12),0,0,0,0,0,0,.42,.36,.8),horn([[0,0,-.6],[.1,.1,-1.2],[-.1,.3,-1.7]],.2),...both(s=>[horn([[.15*s,0,.6],[.45*s,-.05,1],[.1*s,-.1,1.35]],.1)])]],[greenG,both(s=>[sph(.12,.17*s,.2,.55)])]]);
MAKE.mine=()=>model([[dark,[sph(.72),...[[1,0,0],[-1,0,0],[0,1,0],[0,0,1],[0,0,-1],[.7,.5,.7],[-.7,.5,.7],[.7,.5,-.7],[-.7,.5,-.7]].map(d=>{const v=V(...d).normalize(),g=new T.ConeGeometry(.16,.7,8);g.applyQuaternion(new T.Quaternion().setFromUnitVectors(V(0,1,0),v));g.translate(v.x*1,v.y*1,v.z*1);return G(g)})]],[redG,[G(new T.TorusGeometry(.74,.07,8,30),0,0,0,Math.PI/2),sph(.2,0,.68,.2)]]]);
MAKE.elite=()=>model([[dark,[plate([[0,2.9],[.7,1.4],[1,-2],[.6,-2.8],[-.6,-2.8],[-1,-2],[-.7,1.4]],.8,-.4,.14),plate([[-.5,.6],[.5,.6],[.7,-2],[-.7,-2]],.6,.5,.1),...both(s=>[plate([[.9*s,-.6],[2.6*s,.2],[3.4*s,2.4],[3.1*s,-1],[1*s,-2.2]],.4,-.2,.1),box(.12,1.2,1.4,1.1*s,.8,-1.7,.3,0,-.4*s),box(.7,.6,2.2,2.3*s,0,-.5)])]],[black,both(s=>[cyl(.16,.16,2,12,2.3*s,0,1.4,Math.PI/2),cyl(.3,.4,.6,16,.5*s,0,-3,Math.PI/2)])],[redG,[sph(.42,0,1,-.4),...both(s=>[box(.07,.08,2,.75*s,.52,.2,0,.12*s),cyl(.28,.28,.05,16,.5*s,0,-3.32,Math.PI/2),box(.06,.06,1.8,2.95*s,.25,.8,0,.4*s)])]]]);
// Gegner ab Sektor 4: Kreisel, Qualle, Lanze, Koloss und Felsbrocken
const crab=flesh({color:'#3a2a4a',vein:'#d05aff',scale:1.5,bump:.8,power:2.2,sheen:'#8a50c0'}),violG=glowMat('#c86aff',4),lava=flesh({color:'#4a4038',vein:'#ff6a1a',scale:1.15,bump:1,power:6,rough:.9,coat:0,sheen:'#332211'}),
 jelly=new T.MeshPhysicalMaterial({color:'#7a5ad8',transparent:true,opacity:.5,roughness:.12,clearcoat:1,side:T.DoubleSide,emissive:'#5a1ac0',emissiveIntensity:.8,depthWrite:false});
MAKE.kreisel=()=>model([[dark,[cyl(.62,.72,.34,20),...Array.from({length:8},(_,i)=>plate([[.55,-.2],[1.45,-.34],[1.15,.1],[.6,.24]],.07,-.03,.02,0,0,0,0,i*TAU/8))]],[black,[G(new T.TorusGeometry(.66,.12,8,28),0,.12,0,Math.PI/2)]],[redG,[sph(.3,0,.2,0,0,0,0,1,.7,1),...Array.from({length:8},(_,i)=>box(.05,.05,.5,Math.cos(i*TAU/8)*.98,.06,-Math.sin(i*TAU/8)*.98,0,i*TAU/8+Math.PI/2))]]]);
MAKE.qualle=()=>{const g=model([[violG,[sph(.34,0,.1,0),sph(.12,.35,.2,.4),sph(.12,-.35,.2,.4),sph(.1,0,.32,.5)]],[crab,[...Array.from({length:9},(_,i)=>{const a=i*TAU/9,c=Math.cos(a),s=Math.sin(a);return horn([[c*.7,0,s*.5],[c*.9,-.4,s*.6-.7],[c*.6,-.5,s*.5-1.7],[c*.85,-.3,s*.4-2.7]],.09,.01,18,.2)}),G(new T.TorusGeometry(1.02,.09,8,30),0,-.02,0,Math.PI/2)]]]);g.add(new T.Mesh(G(new T.SphereGeometry(1.08,26,14,0,TAU,0,Math.PI/2),0,0,0,0,0,0,1,1.05,1),jelly));return g};
MAKE.lanze=()=>model([[dark,[plate([[0,2.6],[.2,1.2],[.36,-.6],[.24,-1.5],[-.24,-1.5],[-.36,-.6],[-.2,1.2]],.3,-.14,.07),...both(s=>[plate([[.25*s,-.3],[1.1*s,-1.3],[1.45*s,-2.4],[.9*s,-1.9],[.25*s,-1.2]],.1,0,.03),box(.08,.7,.7,.3*s,.4,-1.1,.35,0,-.35*s)])]],[black,[cyl(.1,.13,2.6,12,0,.12,2.2,Math.PI/2),cyl(.17,.17,.3,12,0,.12,3.4,Math.PI/2)]],[redG,[box(.07,.06,2.2,0,.24,1),sph(.15,0,.12,3.55),...both(s=>[box(.04,.05,1,1.05*s,.13,-1.6,0,.3*s)])]]]);
MAKE.koloss=()=>model([[crab,[sculpt(70,46,d=>{let r=1+.16*jn(d.x*5,d.y*5,d.z*5)+.1*Math.max(0,Math.sin(d.z*14))*(d.y>0?1:0);return V(d.x*2.7*r,d.y*1.15*r,d.z*2.1*r)}),...both(s=>[horn([[2*s,.1,.8],[3.5*s,.7,1],[3.9*s,.3,2.6],[2.9*s,0,3.6]],.55,.42,26,.25),G(new T.SphereGeometry(1,18,14),2.7*s,.05,3.7,0,-.5*s,0,.62,.5,.85),...[0,1,2].map(k=>horn([[2.1*s,0,-.2-k*.7],[3.4*s,1.1,-.4-k*.9],[4.3*s,-.6,-.3-k*1.25]],.3,.03,20,.2))])]],[bone,[...both(s=>[horn([[2.9*s,.1,4.2],[3.3*s,.1,5],[2.6*s,0,5.7]],.3,.02,18,.1),horn([[2.4*s,.1,4.2],[1.9*s,.1,4.9],[2.3*s,0,5.6]],.24,.02,18,.1),horn([[.7*s,1.05,-.4],[1*s,1.9,-.9],[.9*s,2.4,-1.9]],.25,.02,18,.2),horn([[1.5*s,.9,-.2],[2.1*s,1.6,-.8],[2.2*s,1.9,-1.7]],.22,.02,18,.2)])]],[violG,both(s=>[sph(.27,.55*s,.75,1.72),sph(.16,1.1*s,.7,1.5),sph(.12,.25*s,1.02,1.42),box(.1,.12,1.1,1.2*s,1.16,-.2,0,.2*s)])]]);
MAKE.fels=()=>model([[lava,[sculpt(40,28,d=>d.clone().multiplyScalar(1.55+.75*jn(d.x*2.2+8,d.y*2.2,d.z*2.2)+.3*jn(d.x*6,d.y*6,d.z*6)))]]]);
MAKE.brocken=()=>model([[lava,[sculpt(22,16,d=>d.clone().multiplyScalar(.6+.5*jn(d.x*2.2+2,d.y*2.2,d.z*2.2)))]]]);
const BOSS=[
 ()=>{ // Brutmutter: Schlund mit drei Zahnreihen, Spinnenaugen, Fangarme
  const g=new T.Group(),face=V(0,-.12,1).normalize();
  g.add(new T.Mesh(sculpt(150,110,d=>{const a=d.angleTo(face);let r=3.3+.75*jn(d.x*2.4+5,d.y*2.4,d.z*2.4)+.35*jn(d.x*6,d.y*6+9,d.z*6);r+=.55*Math.max(0,Math.sin(d.y*9+Math.abs(d.x)*3))*(d.z<.7?1:.3);r+=.9*Math.exp(-((Math.abs(d.x)-.55)**2+(d.y-.5)**2)*9);if(a<.62)r*=lerp(.42,1,T.MathUtils.smoothstep(a,.42,.62));return d.multiply(V(1.25,.92,1)).multiplyScalar(r)}),skin2));
  const maw=new T.Mesh(new T.CircleGeometry(1.75,40),new T.ShaderMaterial({uniforms:{t:uT},vertexShader:'varying vec2 u;void main(){u=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:`varying vec2 u;uniform float t;${NOISE}void main(){float r=length(u),a=atan(u.y,u.x);float n=fb(vec3(cos(a)*2.,sin(a)*2.,1.5/(r+.15)+t*1.4));vec3 c=mix(vec3(3.,.7,.12),vec3(.35,.015,.01),smoothstep(0.,.55,r))*n*n*2.;gl_FragColor=vec4(c,1.);}`}));maw.position.set(0,-.35,1.85);maw.rotation.x=.12;g.add(maw);
  const lips=new T.Mesh(G(new T.TorusGeometry(2.05,.42,18,60)),skin2);lips.position.set(0,-.36,2.75);lips.rotation.x=.12;g.add(lips);
  g.userData.teeth=[0,1,2].map(k=>{const h=new T.Group(),n=[22,17,12][k],r=[1.95,1.62,1.2][k];const L=[];for(let i=0;i<n;i++){const a=i*TAU/n+k*.2,q=R(.75,1.3)*[1,.85,.65][k];const t=G(new T.ConeGeometry(.17*q,1.05*q,8));t.translate(0,.35*q,0);t.applyMatrix4(new T.Matrix4().makeRotationFromEuler(new T.Euler(.75,0,0)));t.applyMatrix4(new T.Matrix4().makeRotationZ(a+Math.PI/2));t.translate(Math.cos(a)*r,Math.sin(a)*r,0);L.push(t)}h.add(new T.Mesh(mergeGeometries(L),bone));h.position.set(0,-.36,2.85-k*.4);h.rotation.x=.12;g.add(h);return h});
  g.userData.eyes=[[1.35,2,2.35,.55],[-1.35,2,2.35,.55],[2.45,1.55,1.95,.42],[-2.45,1.55,1.95,.42],[.5,2.75,1.85,.36],[-.5,2.75,1.85,.36],[3.05,.75,1.75,.3],[-3.05,.75,1.75,.3],[1.9,2.75,1.35,.28],[-1.9,2.75,1.35,.28]].map(([x,y,z,r])=>{const e=eyeball(r,'#ffb400');e.position.set(x,y,z);g.add(e);const lid=new T.Mesh(G(new T.TorusGeometry(r*1.02,r*.28,10,26)),skin2);lid.position.set(x,y,z+r*.15);g.add(lid);return e});
  g.userData.claws=[1,-1].flatMap(s=>[[1.9,-1.9,.35],[2.9,-.7,0]].map(([x,y])=>{const c=new T.Group();c.position.set(x*s,y,2.1);c.add(new T.Mesh(horn([[0,0,0],[1.5*s,-.5,1],[1.3*s,-1.3,2.5],[-.3*s,-1.5,3.6]],.5,.02,30,.25),bone));c.userData.s=s;g.add(c);return c}));
  g.add(new T.Mesh(mergeGeometries(Array.from({length:9},(_,i)=>{const a=lerp(-1.25,1.25,i/8);return horn([[Math.sin(a)*3.2,Math.cos(a)*2.4+.5,-.3],[Math.sin(a)*4.6,Math.cos(a)*3.6+.9,-1.1],[Math.sin(a)*5.4,Math.cos(a)*4+1.7,-3]],.42,.02,20,.2)})),bone));
  const N=9,K=30,arms=new T.InstancedMesh(new T.SphereGeometry(1,16,12),flesh({color:'#5a2226',vein:'#ff3a14',scale:.9,bump:.25,power:.9,sheen:'#c04050'}),N*K);arms.frustumCulled=false;g.add(arms);const M=new T.Matrix4(),q=new T.Quaternion(),p=V(),s=V();
  g.userData.tick=t=>{for(let a=0;a<N;a++){const an=lerp(-.35,Math.PI+.35,a/(N-1)),dx=Math.cos(an),dy=-Math.abs(Math.sin(an))*.45+.1;p.set(dx*3,dy*3-.4,-.7);let dir=an,up=0;for(let k=0;k<K;k++){const f=k/K,w=Math.sin(t*1.7-k*.23+a*1.9)*f*.95;s.set(Math.cos(-dir)*.36,dy*.12+Math.sin(t*1.3+a+k*.2)*.08,.14+f*.3+w*.22);p.x+=dx*.33*(1-f*.5)+Math.cos(t*1.1+a*2+k*.21)*f*.2;p.y+=s.y;p.z+=s.z;const r=lerp(.78,.09,f**.8)*(1+.12*Math.sin(k*2.1));M.compose(p,q,s.set(r,r,r));arms.setMatrixAt(a*K+k,M)}}arms.instanceMatrix.needsUpdate=true;
    const o=.5+.5*Math.sin(t*2.1);g.userData.teeth.forEach((h,i)=>{h.rotation.z=(i%2?-1:1)*t*(.25+i*.15);h.scale.setScalar(lerp(.86,1.05,o))});g.userData.claws.forEach((c,i)=>{c.rotation.y=c.userData.s*(-.25+.32*Math.sin(t*2.1+i));c.rotation.z=c.userData.s*.12*Math.sin(t*1.6+i)});g.userData.eyes.forEach((e,i)=>{e.rotation.y=Math.sin(t*.8+(i>>1)*.6)*.3;e.rotation.x=.15+Math.sin(t*1.1+i)*.12;e.scale.y=Math.sin(t*.9+i*1.7)>.985?.15:1})};
  g.rotation.x=-.42;return g},
 ()=>{ // Schlachtschiff Kharon
  const g=new T.Group(),h=metal('#656c76','#1c1f24','#ffb060',.2,{bumpScale:3}),h2=metal('#7a2418','#1c1214','#ff6a20',.24),L=[],D=[],P=[],E=[];
  L.push(plate([[0,5.6],[1.1,3.4],[1.9,.2],[2.6,-3],[2.2,-6.5],[-2.2,-6.5],[-2.6,-3],[-1.9,.2],[-1.1,3.4]],1.3,-.7,.2),plate([[0,3.6],[.8,2],[1.35,-1],[1.5,-5.8],[-1.5,-5.8],[-1.35,-1],[-.8,2]],.8,.75,.16),plate([[-.9,-1.6],[.9,-1.6],[1.1,-5],[-1.1,-5]],1.1,1.6,.14),box(2.3,.7,1,0,3.1,-4.2),box(.8,1.1,.8,0,3.6,-4.5));
  for(const s of[1,-1]){L.push(plate([[2.1*s,-1],[5.4*s,.6],[6.6*s,3.6],[6.9*s,3.2],[6.9*s,-2.4],[5.4*s,-4.6],[2.3*s,-5]],.7,-.35,.16),plate([[3.2*s,-1.2],[5.2*s,-.1],[5.7*s,-2.6],[3.2*s,-3.8]],.45,.45,.1),box(1.15,1.15,4.4,6.4*s,.1,-1.6));P.push(plate([[5.95*s,.2],[6.75*s,3.9],[6.95*s,3.2],[6.95*s,.2]],.8,-.36,.06),plate([[1.2*s,3.2],[1.95*s,.2],[2.3*s,.2],[1.5*s,3.4]],.9,-.4,.05),box(.12,1.7,2,2.6*s,1.5,-5,-.3,0,-.35*s));
    D.push(cyl(.75,.95,1.4,24,1.1*s,0,-7,Math.PI/2),cyl(.5,.66,1.3,20,6.4*s,.1,-4.4,Math.PI/2),cyl(.17,.17,3.6,12,6.15*s,.35,2.3,Math.PI/2),cyl(.17,.17,3.6,12,6.7*s,.35,2.3,Math.PI/2));E.push(cyl(.7,.7,.06,24,1.1*s,0,-7.72,Math.PI/2),cyl(.46,.46,.06,20,6.4*s,.1,-5.08,Math.PI/2),box(.08,.1,3.2,2.75*s,.52,-2.6,0,.1*s),box(.07,.07,2.2,1.05*s,1.62,-.2,0,.2*s),box(.5,.12,.06,.55*s,3.2,-3.67))}
  for(let i=0;i<230;i++){const z=R(-6,2.6),w=z<-1?2.1:lerp(1.7,.8,(z+1)/3.6),side=R()<.4,x=side?R(2.8,6.2)*(R()<.5?1:-1):R(-w,w),y=side?(Math.abs(x)<5.3&&z<-1&&z>-3.4?.95:.4):Math.abs(x)<1.2&&z<1.6?1.6:.68;if(side&&(z<-4||z>-.2))continue;(R()<.35?D:L).push(box(R(.08,.42),R(.06,.34),R(.1,.7),x,y+.05,z))}
  for(let i=0;i<16;i++)D.push(cyl(.02,.03,R(.7,1.9),5,R(-1.1,1.1),4,R(-5,-4)));
  g.add(model([[h,L],[black,D],[h2,P],[glowMat('#ff7a28',4.5),E]]));
  const core=new T.Mesh(new T.SphereGeometry(.92,32,24),new T.ShaderMaterial({uniforms:{t:uT},vertexShader:'varying vec3 p,n;void main(){p=position;n=normalize(normalMatrix*normal);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:`varying vec3 p,n;uniform float t;${NOISE}void main(){float f=fb(p*2.6+vec3(0,t*.9,t*.5));gl_FragColor=vec4(mix(vec3(.9,.07,.01),vec3(3.6,1.4,.3),smoothstep(.35,.7,f))*(.5+.7*n.z),1.);}`}));core.position.set(0,1.75,.6);g.add(core);
  const ring=new T.Mesh(mergeGeometries([G(new T.TorusGeometry(1.2,.17,10,40)),...Array.from({length:8},(_,i)=>box(.3,.3,.5,Math.cos(i*TAU/8)*1.25,Math.sin(i*TAU/8)*1.25,0,0,0,i*TAU/8))]),black);ring.position.copy(core.position);ring.rotation.x=-Math.PI/2;g.add(ring);
  g.userData.tur=[[2.9,1.1,-2.4],[-2.9,1.1,-2.4],[4.6,1.15,-1.9],[-4.6,1.15,-1.9],[0,1.75,-1]].map(([x,y,z])=>{const t=model([[h,[cyl(.5,.6,.35,16,0,0,0),box(.75,.42,.9,0,.32,0)]],[black,both(s=>[cyl(.09,.11,1.7,10,.2*s,.35,1.1,Math.PI/2)])],[redG,[box(.3,.08,.05,0,.5,.47)]]]);t.position.set(x,y,z);g.add(t);return t});
  const gl=new T.Mesh(mergeGeometries([...both(s=>[G(new T.ConeGeometry(.7,5,20,1,true),1.1*s,0,-10.2,-Math.PI/2)]),...both(s=>[G(new T.ConeGeometry(.45,3.4,16,1,true),6.4*s,.1,-6.8,-Math.PI/2)])]),new T.MeshBasicMaterial({color:new T.Color('#ff6a20').multiplyScalar(1.6),transparent:true,opacity:.6,blending:T.AdditiveBlending,depthWrite:false,side:T.DoubleSide}));g.add(gl);
  g.userData.tick=(t,aim)=>{ring.rotation.z=t*1.6;gl.scale.z=1+.06*Math.sin(t*50);g.userData.tur.forEach((u,i)=>{u.rotation.y=lerp(u.rotation.y,Math.atan2(aim.x-g.position.x-u.position.x,aim.z-g.position.z-u.position.z),.06)});g.rotation.z=Math.sin(t*.7)*.09};
  g.rotation.x=.12;g.scale.setScalar(1.12);return g},
 ()=>{ // Knochenwurm: gehörnter Schädel mit langem Rippenleib
  const g=new T.Group(),head=new T.Group();g.add(head);const ga=(d,x,y,z,k)=>Math.exp(-((d.x-x)**2+(d.y-y)**2+(d.z-z)**2)*k);
  head.add(new T.Mesh(sculpt(150,110,d=>{const e=V(Math.abs(d.x),d.y,d.z);let r=2.25+.16*jn(d.x*5+3,d.y*5,d.z*5);r+=1.55*ga(e,0,-.32,.95,5)+.75*ga(e,.58,-.12,.78,16)+.6*ga(e,.4,.52,.72,14)-1.5*ga(e,.42,.17,.88,20)-.9*ga(e,.1,-.16,.98,60)-.75*ga(e,.95,-.15,.25,7);r+=.22*Math.max(0,Math.sin(d.y*13))*(d.z<.2?1:0);if(d.y<-.5)r*=.8;return d.multiply(V(1,1.02,1.18)).multiplyScalar(r)}),bone));
  const void0=new T.MeshBasicMaterial({color:'#020304'});for(const s of[1,-1]){const n=new T.Mesh(new T.SphereGeometry(1,16,12),void0);n.scale.set(.2,.42,.3);n.position.set(.24*s,-.38,3.02);n.rotation.set(-.3,0,.35*s);head.add(n)}
  const teeth=(n,w,y,z,s,up)=>Array.from({length:n},(_,i)=>{const f=i/(n-1)*2-1,q=(Math.abs(f)>.5&&Math.abs(f)<.78?1.75:1)*s*R(.85,1.1),t=G(new T.ConeGeometry(.15*s,1*q,8));t.translate(0,-.45*q,0);if(up)t.rotateX(Math.PI);t.rotateX(up?.15:-.12);t.translate(f*w,y,z-f*f*1.55);return t});
  head.add(new T.Mesh(mergeGeometries(teeth(15,1.35,-1.35,4.05,.85)),bone));
  const jaw=new T.Group();jaw.position.set(0,-1.2,.2);jaw.add(new T.Mesh(mergeGeometries([horn([[2.1,.4,-.4],[1.95,-.7,1.4],[1.15,-1,3],[0,-1.05,3.6]],.5,.42,30,.08),horn([[-2.1,.4,-.4],[-1.95,-.7,1.4],[-1.15,-1,3],[0,-1.05,3.6]],.5,.42,30,.08),...teeth(13,1.25,-.8,3.5,.8,1),horn([[0,-1.3,3.5],[0,-2,3.9],[0,-2.3,4.9]],.3)]),bone));head.add(jaw);
  head.add(new T.Mesh(mergeGeometries(both(s=>[horn([[1.3*s,1.6,.1],[3*s,2.8,-.7],[4.3*s,2.5,.9],[4.4*s,1.3,3]],.6,.02,40,.22),horn([[1.7*s,.6,-.6],[3.4*s,1,-1.6],[4.8*s,.2,-1.2],[5.4*s,-.9,.3]],.42,.02,34,.22),horn([[.55*s,2.15,.7],[.9*s,3.2,.1],[1.1*s,4.1,-1.5]],.32,.02,24,.2),horn([[2.1*s,-.6,1],[3*s,-1.2,1.4],[3.4*s,-2,2.6]],.26,.02,20,.2)])),boneD));
  const eyes=both(s=>{const h=new T.Mesh(new T.SphereGeometry(1,24,18),void0);h.scale.set(.72,.62,.5);h.position.set(.96*s,.52,1.72);h.rotation.z=-.3*s;head.add(h);const m=new T.Mesh(new T.SphereGeometry(.19,20,14),glowMat('#19e0ff',3));m.position.set(.9*s,.46,2.2);head.add(m);return m}),el=new T.PointLight('#19d0ff',5,7,2);el.position.set(0,.4,3.6);head.add(el);
  const throat=new T.Mesh(new T.SphereGeometry(1.2,24,16),glowMat('#0a6a9a',.8));throat.position.set(0,-1.5,1.1);head.add(throat);
  const seg=mergeGeometries([sph(1,0,0,0,0,0,0,.62,.55,.62),horn([[0,.4,0],[0,1.5,.2],[0,2.2,.9]],.3),...both(s=>[horn([[.5*s,0,0],[1.75*s,.05,-.1],[2.05*s,-1.1,-.15],[1.2*s,-2.1,-.05]],.25,.03,20,.12),horn([[.4*s,.3,0],[1.2*s,1.1,.2],[1.5*s,1.5,.8]],.16)])]);
  const K=44,body=new T.InstancedMesh(seg,boneD,K),marrow=new T.InstancedMesh(new T.SphereGeometry(.5,12,8),glowMat('#12b8ff',1.5),K);body.frustumCulled=marrow.frustumCulled=false;g.add(body,marrow);const M=new T.Matrix4(),q=new T.Quaternion(),s=V(),X=V(),Y=V(),Z=V();
  const path=(k,t)=>{const u=k*.42,f=Math.min(1,k/9);return V(Math.sin(u*.62-t*1.15)*(5.6*f+u*.16),1.1*f*Math.sin(u*.5-t*.7)+u*.12-.4,-1.6-u*.62+Math.cos(u*.62-t*1.15)*1.9*f-1.9*f)};
  g.userData.tick=t=>{for(let k=0;k<K;k++){const a=path(k,t),b=path(k+.6,t),r=lerp(1.12,.22,(k/K)**1.3);Z.copy(a).sub(b).normalize();X.crossVectors(Y.set(0,1,0),Z).normalize();Y.crossVectors(Z,X);M.makeBasis(X,Y,Z);q.setFromRotationMatrix(M);M.compose(a,q,s.set(r,r,r));body.setMatrixAt(k,M);M.compose(b,q,s.set(r,r,r*1.3));marrow.setMatrixAt(k,M)}body.instanceMatrix.needsUpdate=marrow.instanceMatrix.needsUpdate=true;
    jaw.rotation.x=.12+.26*(.5+.5*Math.sin(t*2.3));head.rotation.set(-.38+Math.sin(t*1.3)*.07,Math.sin(t*.9)*.24,Math.sin(t*.7)*.12);const b=.8+.2*Math.sin(t*9);eyes.forEach(e=>e.scale.setScalar(b));el.intensity=5*b};
  g.scale.setScalar(1.12);return g}
 ,()=>{ // Moloch: Maschinenauge in kreisenden Ringen
  const g=new T.Group(),h=metal('#a09cb4','#34303f','#c86aff',.5,{bumpScale:3}),h2=metal('#c8923a','#4a3010','#ffc05a',.5),ey=V(0,.5,.86).normalize();
  const L=[sph(2.45)],D=[],P=[],E=[];
  for(let i=0;i<150;i++){const d=V(R(-1,1),R(-1,1),R(-1,1)).normalize();if(d.dot(ey)>.72)continue;const m=box(R(.2,.7),R(.12,.4),R(.2,.7));m.applyQuaternion(new T.Quaternion().setFromUnitVectors(V(0,1,0),d));m.translate(d.x*2.48,d.y*2.48,d.z*2.48);(R()<.3?D:R()<.25?P:L).push(m)}
  for(let i=0;i<14;i++){const d=V(R(-1,1),R(.1,1),R(-1,-.1)).normalize(),m=cyl(.03,.09,R(1,2.2),6);m.applyQuaternion(new T.Quaternion().setFromUnitVectors(V(0,1,0),d));m.translate(d.x*3.2,d.y*3.2,d.z*3.2);D.push(m)}
  g.add(model([[h,L],[black,D],[h2,P]]));
  const eye=new T.Group();eye.quaternion.setFromUnitVectors(V(0,0,1),ey);g.add(eye);
  const iris=new T.Mesh(new T.CircleGeometry(1.75,48),new T.ShaderMaterial({uniforms:{t:uT},vertexShader:'varying vec2 u;void main(){u=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:`varying vec2 u;uniform float t;${NOISE}void main(){float r=length(u),a=atan(u.y,u.x);float p=.2+.07*sin(t*1.7);float s=.55+.45*sin(a*30.+sin(r*22.-t*3.)*1.5);float seg=step(.12,abs(fract(a*1.909+t*.25)-.5))*smoothstep(.7,.74,r);float n=n3(vec3(cos(a)*4.,sin(a)*4.,r*6.-t*2.));vec3 c=mix(vec3(3.4,1.6,3.6),vec3(.75,.06,1.5),smoothstep(p,.72,r))*s*(.4+n)*step(r,.7)+vec3(1.8,.5,2.6)*seg*.8;c*=smoothstep(p,p+.05,r);c+=vec3(3.,2.,3.4)*smoothstep(.06,0.,r);gl_FragColor=vec4(c,1.);}`}));iris.position.z=2.46;eye.add(iris);
  eye.add(new T.Mesh(mergeGeometries([G(new T.TorusGeometry(1.88,.3,12,48),0,0,2.3),...Array.from({length:12},(_,i)=>box(.42,.5,.7,Math.cos(i*TAU/12)*2.05,Math.sin(i*TAU/12)*2.05,2.2,0,0,i*TAU/12))]),h2));
  const lids=[1,-1].map(s=>{const m=new T.Mesh(G(new T.SphereGeometry(1.75,30,10,0,TAU,0,1.12),0,0,0,0,0,0,1,1,.6),h);m.position.set(0,0,2);m.userData.s=s;eye.add(m);return m});
  const rg=[[3.45,.2,18],[4.15,.24,22],[4.85,.17,26]].map(([r,w,n],k)=>{const q=new T.Group();q.add(model([[k===1?h2:h,[G(new T.TorusGeometry(r,w,8,72)),...Array.from({length:n},(_,i)=>box(w*2.6,w*2+R(0,.25),w*3.6,Math.cos(i*TAU/n)*r,Math.sin(i*TAU/n)*r,0,0,0,i*TAU/n))]],[violG,Array.from({length:n/2},(_,i)=>box(.1,.5,.1,Math.cos((i*2+1)*TAU/n)*(r+w*1.1),Math.sin((i*2+1)*TAU/n)*(r+w*1.1),0,0,0,(i*2+1)*TAU/n))]]));g.add(q);return q});
  const arms=both(s=>[0,1].map(k=>{const a=new T.Group();a.position.set((2.3-k*.5)*s,-.4,1-k*2);a.add(model([[h,[box(2.4,.5,.6,1.3*s,0,0),sph(.5,2.6*s,0,0),box(.5,.45,2.2,2.75*s,-.1,1.2)]],[black,[cyl(.2,.2,2.6,12,2.75*s,-.1,2.2,Math.PI/2),cyl(.12,.12,2.2,8,1.3*s,.34,.1,0,0,Math.PI/2)]],[h2,[plate([[2.35*s,2],[2.2*s,3],[2.6*s,3.9],[2.5*s,3]],.3,-.25,.05),plate([[3.15*s,2],[3.3*s,3],[2.9*s,3.9],[3*s,3]],.3,-.25,.05)]],[violG,[sph(.17,2.75*s,-.1,3.55),box(.1,.1,1.4,2.75*s,.18,1.1)]]]));a.userData={s,k};g.add(a);return a}));
  g.userData.tick=t=>{rg[0].rotation.set(1.9+Math.sin(t*.8)*.35,Math.sin(t*.5)*.4,t*.9);rg[1].rotation.set(1.2+Math.sin(t*.6)*.5,-t*.7,.3);rg[2].rotation.set(1.57+Math.sin(t*.4)*.3,Math.cos(t*.5)*.3,t*.6);const o=.35+.65*Math.min(1,Math.abs(Math.sin(t*.8))*3);lids.forEach(m=>m.rotation.x=m.userData.s>0?lerp(1,-.1,o):lerp(2.14,3.25,o));arms.forEach(a=>{const{s,k}=a.userData;a.rotation.y=s*(k?.5:.1)+Math.sin(t*1.2+k*2+s)*.18;a.rotation.z=Math.sin(t*.9+k+s)*.12});g.rotation.z=Math.sin(t*.5)*.07};
  g.scale.setScalar(1.18);return g},
 ()=>{ // Leviathan: Tiefseejäger mit Köderlicht
  const g=new T.Group(),deepS=flesh({color:'#173a40',vein:'#2affc0',scale:.95,bump:1,power:1.7,sheen:'#30a090'}),mint=glowMat('#5affd0',3.2),pin=new T.MeshPhysicalMaterial({color:'#d8f4e8',roughness:.12,clearcoat:1,emissive:'#1a6a58',emissiveIntensity:.5}),web=new T.MeshPhysicalMaterial({color:'#2a8a88',transparent:true,opacity:.55,roughness:.3,side:T.DoubleSide,emissive:'#0a5a50',emissiveIntensity:.8,depthWrite:false});
  const head=new T.Group();g.add(head);
  head.add(new T.Mesh(sculpt(140,100,d=>{const e=Math.abs(d.x);let r=2.75+.4*jn(d.x*3+2,d.y*3,d.z*3)+.18*jn(d.x*8,d.y*8,d.z*8);const m=Math.exp(-((d.y+.22)**2)*16)*T.MathUtils.smoothstep(d.z,.15,.6);r*=1-.55*m;r+=.55*Math.exp(-((e-.52)**2+(d.y-.55)**2+(d.z-.62)**2)*16);r+=.35*Math.max(0,Math.sin(d.z*11+e*4))*(d.y>.1?1:0)*(d.z<.4?1:0);return V(d.x*1.32*r,d.y*.92*r,d.z*1.15*r)}),deepS));
  const maw=new T.Mesh(new T.SphereGeometry(1,24,16),new T.MeshBasicMaterial({color:new T.Color('#062a24')}));maw.scale.set(2.3,.8,1.5);maw.position.set(0,-.6,.9);head.add(maw);const throat=new T.Mesh(new T.SphereGeometry(.55,16,12),mint);throat.position.set(0,-.62,1.9);throat.scale.set(1.6,.5,.6);head.add(throat);
  const row=(n,w,z,up,l)=>Array.from({length:n},(_,i)=>{const f=i/(n-1)*2-1,q=l*R(.45,1.3)*(1.15-.35*Math.abs(f)),t=G(new T.ConeGeometry(.17,q,8));t.translate(0,q*.45,0);if(!up)t.rotateX(Math.PI);t.rotateX(up?-.18:.2);t.rotateZ(-f*.25+R(-.18,.18));t.translate(f*w,0,z-f*f*1.9);return t});
  const up=new T.Mesh(mergeGeometries(row(12,2.5,2.9,0,1.9)),pin);up.position.set(0,.32,.05);head.add(up);
  const jaw=new T.Group();jaw.position.set(0,-1.15,.1);const J=new T.Mesh(mergeGeometries([horn([[2.9,.5,-.3],[2.9,-.1,1.6],[1.7,-.25,3.3],[0,-.3,3.95]],.62,.55,34,.1),horn([[-2.9,.5,-.3],[-2.9,-.1,1.6],[-1.7,-.25,3.3],[0,-.3,3.95]],.62,.55,34,.1),G(new T.SphereGeometry(1,24,14),0,-.55,1.4,0,0,0,2.5,.5,2.2)]),deepS);jaw.add(J,new T.Mesh(mergeGeometries(row(11,2.5,3.7,1,1.9).map(t=>t.translate(0,.1,0))),pin));head.add(jaw);
  const eyes=both(s=>{const e=eyeball(.72,'#5affd0');e.position.set(1.95*s,1.85,1.85);e.rotation.y=.35*s;head.add(e);const l=new T.Mesh(G(new T.TorusGeometry(.74,.2,10,26)),deepS);l.position.set(1.97*s,1.85,1.95);l.rotation.y=.35*s;head.add(l);return e});
  const rod=new T.Group();rod.position.set(0,2.3,.2);rod.add(new T.Mesh(horn([[0,0,0],[0,1.6,.3],[0,2.2,1.8],[0,1.5,3]],.2,.05,34,.15),deepS));const bulb=new T.Mesh(new T.SphereGeometry(.42,20,14),glowMat('#c8fff0',3.4));bulb.position.set(0,1.35,3.15);rod.add(bulb);const hx=['#5affd0','#2ac0ff'].map((c,i)=>{const m=new T.Mesh(new T.SphereGeometry(.75+i*.45,20,14),new T.MeshBasicMaterial({color:c,transparent:true,opacity:.22-i*.1,blending:T.AdditiveBlending,depthWrite:false}));m.position.copy(bulb.position);rod.add(m);return m});head.add(rod);
  head.add(new T.Mesh(mergeGeometries([...both(s=>[...[0,1,2,3,4].map(k=>sph(.11-k*.01,(2.9+k*.1)*s,.9-k*.22,1.2-k*.75)),...[0,1,2,3].map(k=>sph(.08,(1.1+k*.35)*s,2.35-k*.18,.1-k*.35))])]),mint));
  head.add(new T.Mesh(mergeGeometries([...Array.from({length:7},(_,i)=>horn([[0,2.2-i*.05,-.4-i*.4],[0,3.4-i*.12,-1-i*.5],[0,3.9-i*.2,-2-i*.55]],.16,.01,14)),...both(s=>[horn([[2.6*s,1.2,-.4],[3.6*s,2,-1.2],[4*s,2.3,-2.4]],.3,.02,20,.2),horn([[3*s,.3,-.2],[4.2*s,.6,-1],[4.9*s,.5,-2.3]],.26,.02,20,.2)])]),pin));
  const fins=both(s=>[[3.3,.1,-.8,1],[2.6,.2,-2.6,.7]].map(([x,y,z,k])=>{const f=new T.Group();f.position.set(x*s*.85,y,z);f.scale.setScalar(k);f.add(new T.Mesh(plate([[0,.6],[1.4*s,.3],[3*s,-.6],[3.9*s,-2.2],[3*s,-1.9],[2.7*s,-2.9],[1.9*s,-2.2],[1.4*s,-3],[.8*s,-2],[0,-1.8]],.02,0,0),web),new T.Mesh(mergeGeometries([[3.9,-2.2],[2.7,-2.9],[1.4,-3],[3,-.6]].map(([u,v])=>horn([[0,0,0],[u*.5*s,.15,v*.35],[u*s,0,v]],.12,.02,16,.1))),deepS));f.userData.s=s;g.add(f);return f}));
  const K=30,body=new T.InstancedMesh(mergeGeometries([sph(1,0,0,0,0,0,0,1,.75,.75),horn([[0,.5,0],[0,1.4,-.1],[0,2,-.7]],.2),...both(s=>[horn([[.8*s,0,0],[1.6*s,.1,-.2],[2.1*s,0,-.9]],.18)])]),deepS,K),dots=new T.InstancedMesh(mergeGeometries(both(s=>[sph(.11,.75*s,.5,.1),sph(.08,.42*s,.7,.1)])),mint,K);body.frustumCulled=dots.frustumCulled=false;g.add(body,dots);
  const M=new T.Matrix4(),q=new T.Quaternion(),s=V(),X=V(),Y=V(),Z=V(),path=(k,t)=>{const f=Math.min(1,k/8);return V(Math.sin(k*.27-t*1.6)*(1.6+k*.13)*f,.1+Math.sin(k*.2-t)*.5*f+k*.05,-1.6-13*(1-(1-Math.min(k,30)/31)**1.7))};
  g.userData.tick=t=>{for(let k=0;k<K;k++){const a=path(k,t),b=path(k+.6,t),r=lerp(2.1,.25,(k/K)**.8);Z.copy(a).sub(b).normalize();X.crossVectors(Y.set(0,1,0),Z).normalize();Y.crossVectors(Z,X);M.makeBasis(X,Y,Z);q.setFromRotationMatrix(M);M.compose(a,q,s.set(r,r,r));body.setMatrixAt(k,M);dots.setMatrixAt(k,M)}body.instanceMatrix.needsUpdate=dots.instanceMatrix.needsUpdate=true;
    const o=.5+.5*Math.sin(t*1.7);jaw.rotation.x=.06+.34*o;head.rotation.set(-.2+Math.sin(t*1.1)*.05,Math.sin(t*.8)*.14,Math.sin(t*.6)*.07);rod.rotation.set(Math.sin(t*1.3)*.12,Math.sin(t*.9)*.3,0);const b=1+.18*Math.sin(t*5);hx.forEach(m=>m.scale.setScalar(b));fins.forEach((f,i)=>{f.rotation.z=f.userData.s*(.1+.3*Math.sin(t*1.8+(i%2)))});eyes.forEach((e,i)=>e.rotation.x=.25+Math.sin(t*.9+i)*.1)};
  return g},
 ()=>{ // Der Verschlinger: drei Köpfe vor einer schwarzen Sonne
  const g=new T.Group(),scale=flesh({color:'#3a1518',vein:'#ff5a10',scale:1.3,bump:1.1,power:2.6,sheen:'#c03020'}),ember=glowMat('#ffb040',4),hornM=flesh({color:'#2a2224',vein:'#ff3a00',power:1.2,scale:1.2,bump:.7,rough:.4,coat:.7,sheen:'#553030'});
  const hole=new T.Group();hole.position.set(0,.6,-6.5);hole.rotation.x=.55;g.add(hole);hole.add(new T.Mesh(new T.SphereGeometry(3.1,40,28),new T.MeshBasicMaterial({color:'#000'})));
  const disc=new T.Mesh(new T.RingGeometry(3.25,8.2,96,1),new T.ShaderMaterial({uniforms:{t:uT},transparent:true,depthWrite:false,blending:T.AdditiveBlending,side:T.DoubleSide,vertexShader:'varying vec2 p;void main(){p=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:`varying vec2 p;uniform float t;${NOISE}void main(){float r=length(p),a=atan(p.y,p.x);float k=(r-3.25)/4.95;float w=a+t*2.2/(.4+k)+k*5.;float n=fb(vec3(cos(w)*3.,sin(w)*3.,r*2.6));vec3 c=mix(vec3(2.6,1.7,.9),vec3(1.5,.18,.03),smoothstep(0.,.55,k));gl_FragColor=vec4(c*pow(1.-k,1.8)*smoothstep(.25,.7,n)*1.6,1.);}`}));hole.add(disc);
  const halo=new T.Mesh(new T.TorusGeometry(3.2,.09,10,80),glowMat('#ffc070',2.6));hole.add(halo);
  g.add(new T.Mesh(sculpt(110,80,d=>{let r=1.9+.5*jn(d.x*3,d.y*3+4,d.z*3)+.2*jn(d.x*7,d.y*7,d.z*7)+.25*Math.max(0,Math.sin(d.y*12));return V(d.x*1.75*r,d.y*.95*r,d.z*r-1.9)}),scale));
  const heart=new T.Mesh(new T.SphereGeometry(.75,24,16),ember);heart.position.set(0,1.1,-.25);g.add(heart);g.add(new T.Mesh(mergeGeometries(Array.from({length:8},(_,i)=>{const a=i*TAU/8;return horn([[Math.cos(a)*1.3,1+Math.sin(a)*.9,-.6],[Math.cos(a)*1.15,1.1+Math.sin(a)*.85,.2],[Math.cos(a)*.5,1.1+Math.sin(a)*.4,.55]],.2,.03,16,.15)})),bone));
  g.add(new T.Mesh(mergeGeometries(both(s=>[0,1,2,3].map(k=>horn([[(1.6+k*.35)*s,.6-k*.15,-2],[(3.4+k*.75)*s,2.3-k*.6,-2.8-k*.2],[(5+k*.55)*s,2.6-k*1,-1.6-k*.3],[(5.4+k*.3)*s,1.6-k*.9,.6-k*.55]],.45-k*.05,.02,34,.22)))),hornM));
  const skull=()=>{const h=new T.Group(),ga=(d,x,y,z,k)=>Math.exp(-((d.x-x)**2+(d.y-y)**2+(d.z-z)**2)*k);
    h.add(new T.Mesh(sculpt(84,60,d=>{const e=V(Math.abs(d.x),d.y,d.z);let r=1.05+.1*jn(d.x*7,d.y*7,d.z*7)+.95*ga(e,0,-.08,1,3.2)+.28*ga(e,.5,.45,.6,14)-.3*ga(e,.6,.2,.75,30)+.1*Math.max(0,Math.sin(d.z*16))*(d.y>.2?1:0);if(d.y<-.25)r*=.82;return V(d.x*.86*r,d.y*.72*r,d.z*1.12*r)}),scale));
    const T1=(n,w,z,up,l)=>Array.from({length:n},(_,i)=>{const f=i/(n-1)*2-1,q=l*R(.75,1.2)*(Math.abs(f)>.3&&Math.abs(f)<.6?1.5:1),t=G(new T.ConeGeometry(.075,q,6));t.translate(0,q*.45,0);if(!up)t.rotateX(Math.PI);t.translate(f*w,0,z-f*f*1.05);return t});
    const te=new T.Mesh(mergeGeometries(T1(13,.62,2.02,0,.5)),bone);te.position.y=-.32;h.add(te);const jaw=new T.Group();jaw.position.set(0,-.4,.15);jaw.add(new T.Mesh(mergeGeometries([horn([[.8,.1,-.2],[.72,-.15,.9],[.4,-.2,1.6],[0,-.2,1.9]],.24,.18,22,.1),horn([[-.8,.1,-.2],[-.72,-.15,.9],[-.4,-.2,1.6],[0,-.2,1.9]],.24,.18,22,.1)]),scale),new T.Mesh(mergeGeometries(T1(11,.55,1.85,1,.42)),bone));h.add(jaw);
    const fire=new T.Mesh(new T.SphereGeometry(.42,16,12),ember);fire.position.set(0,-.42,.75);fire.scale.set(1,.55,1.3);h.add(fire);
    h.add(new T.Mesh(mergeGeometries(both(s=>[horn([[.5*s,.6,-.1],[.95*s,1.2,-.8],[1*s,1.3,-2]],.24,.01,26,.22),horn([[.78*s,.25,-.3],[1.5*s,.45,-.9],[1.7*s,.2,-1.8]],.18,.01,22,.22),horn([[.75*s,-.2,.2],[1.2*s,-.5,-.1],[1.4*s,-.6,-.9]],.12,.01,18,.2)])),hornM),new T.Mesh(mergeGeometries(both(s=>[sph(.14,.56*s,.42,.95,0,.4*s,.4*s,1.5,.7,.8)])),ember));h.userData.jaw=jaw;return h};
  const heads=[[0,1.5,3,1.12],[4,.5,2,.95],[-4,.5,2,.95]].map(([x,y,z,k],i)=>{const h=skull();h.scale.setScalar(k);h.userData.p=[x,y,z];g.add(h);return h});
  const K=16,neck=new T.InstancedMesh(mergeGeometries([sph(1,0,0,0,0,0,0,.72,.66,.62),horn([[0,.5,0],[0,1.1,-.2],[0,1.3,-.8]],.2)]),scale,K*3);neck.frustumCulled=false;g.add(neck);const M=new T.Matrix4(),q=new T.Quaternion(),s=V(),X=V(),Y=V(),Z=V(),cu=new T.CubicBezierCurve3(V(),V(),V(),V()),a=V(),b=V();
  g.userData.tick=(t,aim)=>{heads.forEach((h,i)=>{const[x,y,z]=h.userData.p,w=t*1.1+i*2.1;h.position.set(x+Math.sin(w)*.7,y+Math.sin(w*1.3)*.5,z+Math.cos(w*.9)*.6);h.rotation.set(-.18+Math.sin(w*1.2)*.12,clamp(Math.atan2(aim.x-g.position.x-h.position.x,aim.z-g.position.z-h.position.z),-.7,.7)*.8,Math.sin(w*.8)*.15);h.userData.jaw.rotation.x=.1+.45*(.5+.5*Math.sin(t*2.2+i*1.7));
    cu.v0.set(Math.sign(x)*1.5,.2,-1.6);cu.v1.set(x*.75+Math.sin(w)*.8,1.9+Math.sin(w*.7)*.6,-2.6);cu.v2.set(h.position.x+Math.sin(w+1)*.5,h.position.y+1,h.position.z-3.2);cu.v3.set(h.position.x,h.position.y,h.position.z-.6);
    for(let k=0;k<K;k++){const f=k/(K-1);cu.getPoint(f,a);cu.getPoint(Math.min(1,f+.03),b);if(f>.97)cu.getPoint(.94,b),b.sub(a).multiplyScalar(-1).add(a);Z.copy(b).sub(a).normalize();X.crossVectors(Y.set(0,1,0),Z).normalize();Y.crossVectors(Z,X);M.makeBasis(X,Y,Z);q.setFromRotationMatrix(M);const r=lerp(1.35,.92,f);M.compose(a,q,s.set(r,r,r));neck.setMatrixAt(i*K+k,M)}});neck.instanceMatrix.needsUpdate=true;disc.rotation.z=t*.1;heart.scale.setScalar(1+.14*Math.sin(t*4)+.08*Math.sin(t*8))};
  g.scale.setScalar(1.1);return g}
];
const STAGE=[
 {n:'Brutmutter',sub:'Sektor 1: das Nest',a:'#ff4a2a',rim:'#48ff8a',ball:'#7dff2a',c:['#020806','#0c4a35','#8e1f18'],planet:['#2b1a18','#6d2f1c','#0a120c'],lava:0,fog:'#04100c'},
 {n:'Schlachtschiff Kharon',sub:'Sektor 2: Trümmerfeld',a:'#ff9a2a',rim:'#5aa0ff',ball:'#ff5a1a',c:['#04060c','#1d3a62','#c2521a'],planet:['#1a1210','#3a2018','#ff5a10'],lava:1,fog:'#070a12'},
 {n:'Knochenwurm',sub:'Sektor 3: der Abgrund',a:'#22d4ff',rim:'#ff3a6a',ball:'#ff2a6a',c:['#02040a','#0a3f66','#5a1240'],planet:['#0c1a26','#2a5a74','#9fe8ff'],lava:0,fog:'#030a12'},
 {n:'Moloch',sub:'Sektor 4: die Maschinenwelt',a:'#c07aff',rim:'#ffb03a',ball:'#c45aff',c:['#07040c','#3a1f66','#a8621a'],planet:['#17121c','#3c2f3a','#ffb02a'],lava:1,fog:'#0a0612'},
 {n:'Leviathan',sub:'Sektor 5: das Eismeer',a:'#4affc8',rim:'#7ab8ff',ball:'#38ffb0',c:['#010709','#0b5a5c','#27489a'],planet:['#6f93a8','#e4f4ff','#8affea'],lava:0,fog:'#021012'},
 {n:'Verschlinger',sub:'Sektor 6: die schwarze Sonne',a:'#ff3a2a',rim:'#ff6a2a',ball:'#ff3a1a',c:['#050102','#4a0c10','#d8601a'],planet:['#000000','#050101','#ff6a1a'],lava:0,sun:1,fog:'#0a0203'}
];

// ---------- Hintergrund, einmal gerechnet ----------
const bgRT=new T.WebGLRenderTarget(phone?1024:2048,phone?1024:2048,{type:T.HalfFloatType}),bgM=new T.ShaderMaterial({uniforms:{a:{value:new T.Color()},b:{value:new T.Color()},c:{value:new T.Color()},p1:{value:new T.Color()},p2:{value:new T.Color()},p3:{value:new T.Color()},lava:{value:0},sun:{value:0},s:{value:0}},
 vertexShader:'varying vec2 u;void main(){u=uv*2.-1.;gl_Position=vec4(position.xy,0.,1.);}',
 fragmentShader:`varying vec2 u;uniform vec3 a,b,c,p1,p2,p3;uniform float lava,sun,s;${NOISE}
 float F(vec3 p){return fb(p)+n3(p*17.)*.04+n3(p*34.)*.02;}
 void main(){vec3 q=vec3(u*1.7,s);vec3 w=vec3(F(q*1.4),F(q*1.4+7.),s);float d=F(q*1.5+w*2.4);float e=F(q*2.6-w*1.9+3.);
 vec3 col=a+b*pow(smoothstep(.32,.8,d),1.6)*1.5+c*pow(smoothstep(.45,.82,e),2.)*2.2;col*=.35+.9*smoothstep(.25,.6,F(q*3.3+w));
 for(int i=0;i<3;i++){float k=70.+float(i)*85.;vec2 g=u*k+float(i)*9.,f=fract(g)-.5;vec3 id=vec3(floor(g),float(i)+s);float h=h3(id);if(h>.965){vec2 o=vec2(h3(id+3.),h3(id+5.))-.5;float r=length(f-o*.6);col+=mix(vec3(.6,.8,1.),vec3(1.,.8,.6),h3(id+8.))*smoothstep(.16,0.,r)*(h-.965)*70.;}}
 vec2 pc=vec2(.3,.42);float R=.44;vec2 v=(u-pc)/R;float r=length(v);vec2 L=normalize(vec2(-.75,.5));
 if(r<1.){vec3 n=vec3(v,sqrt(1.-r*r));float h=F(n*2.6+s);float h2=F(n*vec3(3.,9.,3.)+h*2.);float li=max(0.,dot(n,normalize(vec3(L,.18))));vec3 k=mix(p1,p2,smoothstep(.35,.65,h2))*(.5+h);float cr=smoothstep(.93,1.,1.-abs(2.*n3(n*5.+h*1.5)-1.));vec3 o=k*pow(li,.8)*2.6;o+=lava*p3*cr*3.*(1.-li*.7);o+=mix(b,p3,.35)*pow(1.-n.z,3.)*(li*3.+.12);o+=sun*p3*pow(1.-n.z,5.)*2.5;col=mix(col,o,smoothstep(1.,.992,r));}
 else col+=mix(b,p3,.3)*exp(-(r-1.)*14.)*(.15+1.3*max(0.,dot(normalize(v),L)))+sun*p3*(exp(-(r-1.)*9.)*1.6+exp(-(r-1.)*2.2)*.35*(.5+F(vec3(normalize(v)*3.,r*2.))));
 gl_FragColor=vec4(pow(max(col,0.),vec3(1.12))*.62,1.);}`});
const bgScene=new T.Scene();bgScene.add(new T.Mesh(new T.PlaneGeometry(2,2),bgM));
const sky=new T.Mesh(new T.PlaneGeometry(1,1),new T.MeshBasicMaterial({map:bgRT.texture,fog:false,depthWrite:false,depthTest:false}));sky.renderOrder=-10;sky.position.z=-200;cam.add(sky);scene.add(cam);
scene.fog=new T.Fog('#000',46,115);
// Asteroiden und Sternenstaub für das Tempo
const rocks=new T.InstancedMesh(sculpt(26,18,d=>d.clone().multiplyScalar(.75+.55*jn(d.x*2+4,d.y*2,d.z*2)+.2*jn(d.x*6,d.y*6,d.z*6))),new T.MeshStandardMaterial({color:'#322d2a',roughness:.95}),90);rocks.frustumCulled=false;scene.add(rocks);
const RK=Array.from({length:90},()=>({x:rnd(-46,46),y:rnd(-26,-7),z:rnd(-90,14),s:Math.random()**3*2.6+.2,r:rnd(0,9),v:rnd(.7,1.2)}));
const DN=260,dustA=new Float32Array(DN*6),dust=new T.LineSegments(new T.BufferGeometry().setAttribute('position',new T.BufferAttribute(dustA,3)),new T.LineBasicMaterial({color:'#9fc4e0',transparent:true,opacity:.35,blending:T.AdditiveBlending,depthWrite:false}));dust.frustumCulled=false;scene.add(dust);
const DU=Array.from({length:DN},()=>[rnd(-34,34),rnd(-9,5),rnd(-70,16),rnd(50,95)]);

// ---------- Effekte ----------
const PN=2600,pp=new Float32Array(PN*3),pc=new Float32Array(PN*4),ps=new Float32Array(PN),P=Array.from({length:PN},()=>({t:0}));let pi=0;
const pg=new T.BufferGeometry();pg.setAttribute('position',new T.BufferAttribute(pp,3));pg.setAttribute('c',new T.BufferAttribute(pc,4));pg.setAttribute('s',new T.BufferAttribute(ps,1));
const pm=new T.ShaderMaterial({uniforms:{h:{value:800}},transparent:true,depthWrite:false,blending:T.AdditiveBlending,vertexShader:'attribute vec4 c;attribute float s;varying vec4 k;uniform float h;void main(){k=c;vec4 m=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*m;gl_PointSize=min(260.,s*h/-m.z);}',fragmentShader:'varying vec4 k;void main(){float r=length(gl_PointCoord-.5)*2.;if(r>1.)discard;float a=pow(1.-r,1.8);gl_FragColor=vec4(k.rgb*a*k.a,1.);}'});
const pts=new T.Points(pg,pm);pts.frustumCulled=false;scene.add(pts);
const col=new T.Color();
function spark(x,y,z,vx,vy,vz,t,s,c,drag=1.6){const p=P[pi];pi=(pi+1)%PN;p.x=x;p.y=y;p.z=z;p.vx=vx;p.vy=vy;p.vz=vz;p.t=p.T=t;p.s=s;p.c=c;p.d=drag}
const FIRE=[new T.Color('#ffd9a0').multiplyScalar(1.1),new T.Color('#ff8a2a').multiplyScalar(.85),new T.Color('#ff3a10').multiplyScalar(.7)];
const ringG=new T.RingGeometry(.94,1,64);ringG.rotateX(-Math.PI/2);
const rings=Array.from({length:14},()=>{const m=new T.Mesh(ringG,new T.MeshBasicMaterial({transparent:true,blending:T.AdditiveBlending,depthWrite:false,side:T.DoubleSide}));m.visible=false;scene.add(m);return m});let ri=0,li=0;
const chunkM=new T.InstancedMesh(new T.TetrahedronGeometry(.24),new T.MeshStandardMaterial({color:'#6a5c52',metalness:.7,roughness:.45,emissive:'#ff3a08',emissiveIntensity:.7}),160);chunkM.frustumCulled=false;scene.add(chunkM);const CH=Array.from({length:160},()=>({t:0}));let ci=0,shake=0;
function boom(x,y,z,k=1,tint){
  const n=Math.round(26*k);for(let i=0;i<n;i++){const v=V(rnd(-1,1),rnd(-.6,1),rnd(-1,1)).normalize().multiplyScalar(rnd(2,13)*Math.sqrt(k));spark(x,y,z,v.x,v.y,v.z,rnd(.25,.85)*Math.sqrt(k),rnd(.4,1.35)*k**.5,tint&&i%3===0?tint:FIRE[i%3],3)}
  for(let i=0;i<n*.7;i++){const v=V(rnd(-1,1),rnd(-.3,1),rnd(-1,1)).normalize().multiplyScalar(rnd(12,30));spark(x,y,z,v.x,v.y,v.z,rnd(.25,.6),rnd(.12,.3),FIRE[0],1.5)}
  spark(x,y,z,0,0,0,.12,4*k**.6,FIRE[1]);const r=rings[ri++%14];r.visible=true;r.position.set(x,y,z);r.userData={t:0,k:3.6*k**.7};r.material.color.copy(tint||FIRE[1]);
  for(let i=0;i<6*k;i++){const c=CH[ci++%160];Object.assign(c,{x,y,z,vx:rnd(-9,9),vy:rnd(-2,9),vz:rnd(-9,9),t:rnd(.6,1.3),r:rnd(0,9),s:rnd(.5,1.5)*Math.min(2,k)})}
  const l=flashL[li++%3];l.position.set(x,y+2,z);l.intensity=Math.min(170,70*k);shake=Math.min(1.2,shake+.1*k);snd(k>2?'big':'boom');
}

// ---------- Geschosse ----------
const mk=(g,m,n)=>{const i=new T.InstancedMesh(g,m,n);i.frustumCulled=false;i.setColorAt(0,new T.Color(1,1,1));scene.add(i);return i};
const shotM=mk(G(new T.CapsuleGeometry(.085,1.25,4,8),0,0,0,Math.PI/2),new T.MeshBasicMaterial(),260),ballO=mk(new T.SphereGeometry(.36,14,10),new T.MeshBasicMaterial({transparent:true,opacity:.7,blending:T.AdditiveBlending,depthWrite:false}),220),ballI=mk(new T.SphereGeometry(.19,12,8),new T.MeshBasicMaterial({color:new T.Color(1.3,1.3,1.3)}),220);
const misM=new T.InstancedMesh(mergeGeometries([cyl(.08,.08,.6,8,0,0,0,Math.PI/2),G(new T.ConeGeometry(.08,.2,8),0,0,-.4,-Math.PI/2),box(.4,.02,.16,0,0,.25),box(.02,.4,.16,0,0,.25)]),steel,90);misM.frustumCulled=false;scene.add(misM);
const beams=[0,1,2,3].map(i=>{const m=new T.Mesh(G(new T.CylinderGeometry(1,1,1,20,1,true),0,0,-.5,Math.PI/2),new T.ShaderMaterial({uniforms:{t:uT,c:{value:new T.Color(TEAM[i][1])},o:{value:0}},transparent:true,depthWrite:false,blending:T.AdditiveBlending,side:T.DoubleSide,vertexShader:'varying vec3 n,p;void main(){p=position;n=normalize(normalMatrix*normal);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying vec3 n,p;uniform float t,o;uniform vec3 c;void main(){float f=clamp(abs(n.z),.001,1.);float w=.75+.25*sin(p.z*60.+t*70.);gl_FragColor=vec4((c*pow(f,1.7)*1.15*w+vec3(1.5)*pow(f,9.))*o,1.);}'}));m.visible=false;scene.add(m);return m});

const itemC={gun:new T.Color('#ff8a1f'),shield:new T.Color('#36c8ff'),gem:new T.Color('#ffe14a'),turbo:new T.Color('#ff3ad0'),drone:new T.Color('#5affa0')};
const gemM=mk(new T.OctahedronGeometry(.26),new T.MeshPhysicalMaterial({color:'#ffd23a',metalness:.2,roughness:.08,clearcoat:1,emissive:'#c88a00',emissiveIntensity:.9}),80);
const podShell=mergeGeometries([G(new T.TorusGeometry(.72,.09,8,6),0,0,0,Math.PI/2),G(new T.TorusGeometry(.72,.09,8,6),0,.3,0,Math.PI/2,0,0,.8),G(new T.TorusGeometry(.72,.09,8,6),0,-.3,0,Math.PI/2,0,0,.8)]);
const pods={gun:[box(.13,.16,.75,-.16),box(.13,.16,.75,.16),box(.5,.2,.2,0,0,.25)],shield:[plate([[0,.42],[.34,.12],[.34,-.3],[0,-.42],[-.34,-.3],[-.34,.12]],.14,0,.03)],turbo:[plate([[.08,-.45],[-.3,.08],[-.04,.08],[-.1,.45],[.3,-.1],[.04,-.1]],.14,0,.02)],drone:[sph(.2),box(.8,.07,.2),box(.09,.09,.4,.36,0,-.1),box(.09,.09,.4,-.36,0,-.1)]};
const podM={};for(const k in pods)podM[k]=Array.from({length:4},()=>{const g=new T.Group();g.add(new T.Mesh(podShell,steel),new T.Mesh(mergeGeometries(pods[k].map(x=>x.clone())),new T.MeshBasicMaterial({color:itemC[k].clone().multiplyScalar(2.2)})));g.scale.setScalar(1.25);g.visible=false;scene.add(g);return g});
// Begleitdrohnen, zwei je Schiff
const drones=[0,1,2,3,4,5].map(()=>{const g=model([[steel,[sph(.2,0,0,0,0,0,0,1,.7,1.4),...both(s=>[box(.5,.05,.22,.3*s,0,.05),box(.07,.16,.5,.55*s,0,0)])]],[new T.MeshBasicMaterial({color:itemC.drone.clone().multiplyScalar(2.4)}),[sph(.1,0,.12,-.12),...both(s=>[box(.03,.05,.4,.55*s,.1,0)])]]]);g.visible=false;scene.add(g);return g});

// ---------- Spielinhalte: Level, Gegner, Preise ----------
const SECT=[{n:'Das Nest',c:'#5c1a16'},{n:'Trümmerfeld',c:'#6b3410'},{n:'Der Abgrund',c:'#0c4660'},{n:'Maschinenwelt',c:'#472a6e'},{n:'Eismeer',c:'#0d5450'},{n:'Schwarze Sonne',c:'#701414'}];
const BNAME=STAGE.map(s=>s.n);
// Welle: gegner:anzahl:formation, mit + gleichzeitig. Formationen: v = Keil, r = Reihe, s = von den Seiten, k = Kette
const LEVELS=[
 {n:'Erstkontakt',w:'wespe:4:v wespe:5:r jaeger:3:v wespe:6:k wespe:4:s jaeger:4:v wespe:6:v+jaeger:2:s'},
 {n:'Larvenregen',w:'schwarm:6:r wespe:5:v schwarm:8:k jaeger:4:s wespe:5:r+schwarm:5:v jaeger:4:v schwarm:10:r wespe:6:k+jaeger:3:v'},
 {n:'Minengürtel',w:'mine:4:r wespe:6:v mine:5:v+jaeger:3:s schwarm:9:k jaeger:5:v mine:6:r+wespe:4:s schwarm:8:r+jaeger:3:v mine:5:r+wespe:6:k'},
 {n:'Der Wächter',w:'jaeger:5:v schwarm:9:r panzer:1:r wespe:7:k mine:5:v+jaeger:3:s elite:1:r wespe:6:v+schwarm:6:r'},
 {n:'Brutmutter',boss:0,w:'wespe:6:v schwarm:10:k jaeger:5:v+mine:3:r wespe:7:s'},
 {n:'Schrottflug',w:'jaeger:5:v panzer:2:r mine:6:r jaeger:6:s panzer:1:r+jaeger:4:v schwarm:10:r jaeger:6:k+mine:4:r panzer:2:r+wespe:4:v'},
 {n:'Hinterhalt',w:'jaeger:6:s panzer:2:r+schwarm:6:v jaeger:7:k mine:7:v+jaeger:4:s panzer:3:r wespe:8:k+jaeger:4:v jaeger:8:s panzer:2:r+mine:5:r'},
 {n:'Kreuzfeuer',w:'panzer:3:r jaeger:7:v+mine:4:r schwarm:14:k panzer:2:r+jaeger:5:s elite:1:r jaeger:8:k+panzer:1:r mine:8:r+jaeger:5:v'},
 {n:'Zwillingswacht',w:'jaeger:7:s+schwarm:8:r panzer:3:r+mine:4:v jaeger:8:v elite:2:r schwarm:14:r+jaeger:4:s panzer:3:r+jaeger:5:v'},
 {n:'Schlachtschiff Kharon',boss:1,w:'jaeger:8:v panzer:3:r+schwarm:8:k mine:6:r+jaeger:6:s elite:1:r+jaeger:4:v'},
 {n:'Kaltes Licht',w:'wespe:9:k+mine:4:r schwarm:14:r panzer:3:r+wespe:5:v jaeger:9:s mine:8:r+schwarm:8:v elite:1:r+wespe:6:s panzer:3:r+jaeger:6:v'},
 {n:'Tausend Zähne',w:'schwarm:16:k schwarm:12:r+panzer:2:r wespe:10:v+mine:5:r schwarm:16:v+jaeger:5:s elite:2:r schwarm:18:r+panzer:2:r wespe:10:k+jaeger:6:v'},
 {n:'Sternengrab',w:'mine:10:r+jaeger:6:s panzer:4:r elite:2:r+schwarm:8:k jaeger:10:v+mine:6:r wespe:12:k+panzer:2:r elite:2:r+jaeger:6:s'},
 {n:'Kein Zurück',w:'jaeger:10:s+schwarm:10:r elite:2:r+mine:6:v panzer:4:r+wespe:8:k schwarm:20:k+jaeger:6:v elite:3:r panzer:4:r+jaeger:8:s'},
 {n:'Knochenwurm',boss:2,w:'schwarm:16:r+wespe:6:v elite:2:r panzer:4:r+jaeger:6:s mine:8:v+schwarm:10:k'},
 {n:'Sägewerk',w:'kreisel:3:r jaeger:8:v kreisel:4:s+schwarm:8:r panzer:3:r+kreisel:3:v mine:7:r+jaeger:6:s kreisel:6:r jaeger:9:k+kreisel:3:s'},
 {n:'Felssturz',w:'fels:3:r fels:4:r+jaeger:5:s kreisel:4:v+fels:3:r panzer:3:r+schwarm:10:k fels:6:r jaeger:8:v+fels:3:r elite:2:r'},
 {n:'Scharfschützen',w:'lanze:2:r jaeger:8:k+lanze:2:r kreisel:5:r lanze:3:r+schwarm:10:v panzer:3:r+lanze:2:r fels:4:r+jaeger:6:s lanze:4:r'},
 {n:'Fließband des Todes',w:'panzer:4:r+kreisel:3:v lanze:3:r+mine:6:r jaeger:10:s+fels:3:r kreisel:8:r elite:2:r+lanze:2:r panzer:4:r+schwarm:12:k elite:3:r'},
 {n:'Moloch',boss:3,w:'kreisel:6:r+jaeger:6:v lanze:3:r+fels:3:r panzer:4:r+kreisel:4:s elite:2:r+mine:6:v'},
 {n:'Unter dem Eis',w:'qualle:2:r wespe:9:v+qualle:2:r fels:4:r+schwarm:10:k qualle:4:r jaeger:8:s+lanze:2:r qualle:3:r+wespe:8:k kreisel:6:v+qualle:2:r'},
 {n:'Leuchtende Tiefe',w:'schwarm:16:r+qualle:2:r lanze:4:r wespe:12:k+fels:3:r qualle:5:r+mine:5:v koloss:1:r schwarm:18:v+lanze:3:r qualle:4:r+jaeger:8:s'},
 {n:'Koloss',w:'wespe:10:v+qualle:3:r fels:5:r+kreisel:4:s koloss:1:r+schwarm:8:k lanze:4:r+qualle:3:r panzer:4:r+wespe:10:k koloss:2:r'},
 {n:'Kein Licht mehr',w:'qualle:5:r+lanze:3:r kreisel:8:r+schwarm:10:k koloss:1:r+fels:4:r jaeger:12:s+qualle:3:r elite:2:r+wespe:8:v mine:10:r+lanze:4:r koloss:2:r'},
 {n:'Leviathan',boss:4,w:'qualle:5:r+wespe:8:s fels:5:r+lanze:3:r koloss:1:r+schwarm:12:r kreisel:7:v+qualle:3:r'},
 {n:'Ereignishorizont',w:'kreisel:7:s+lanze:3:r koloss:1:r+jaeger:8:v fels:6:r+qualle:4:r panzer:5:r+kreisel:5:v lanze:5:r+schwarm:14:k elite:3:r+mine:6:r'},
 {n:'Glutregen',w:'fels:7:r fels:5:r+kreisel:6:s koloss:2:r jaeger:14:k+lanze:4:r qualle:6:r+fels:4:r panzer:5:r+wespe:12:v elite:3:r+kreisel:5:r'},
 {n:'Alle gegen einen',w:'wespe:14:k+jaeger:8:s kreisel:9:r+lanze:4:r koloss:2:r+qualle:3:r schwarm:24:r+panzer:4:r elite:3:r+fels:4:r mine:12:r+kreisel:6:s koloss:2:r+lanze:4:r'},
 {n:'Letzte Bastion',w:'elite:3:r+lanze:3:r koloss:2:r+kreisel:6:v panzer:6:r+qualle:5:r fels:7:r+jaeger:10:s schwarm:26:k+lanze:5:r koloss:2:r+elite:2:r kreisel:10:r+wespe:12:v'},
 {n:'Verschlinger',boss:5,w:'jaeger:12:v+lanze:4:r koloss:2:r+schwarm:12:k kreisel:9:r+fels:5:r elite:3:r+qualle:4:r'}
];
const FOE={wespe:{hp:4,r:1.2,pts:150},jaeger:{hp:6,r:1.35,pts:200},panzer:{hp:22,r:1.8,pts:600},schwarm:{hp:1.5,r:.8,pts:80},mine:{hp:9,r:1.2,pts:180},elite:{hp:130,r:3.2,pts:3000},kreisel:{hp:14,r:1.3,pts:350},qualle:{hp:20,r:1.4,pts:500},lanze:{hp:12,r:1.4,pts:450},koloss:{hp:210,r:3.4,pts:5000},fels:{hp:26,r:2,pts:300},brocken:{hp:6,r:1.1,pts:100}},HUGE={elite:1,koloss:1};
const BOSSHP=[1300,2300,3600,4400,5200,6800],DIFFS=[{n:'Normal',hp:1,dmg:1,v:1,rate:1,pt:1},{n:'Hart',hp:1.35,dmg:1.35,v:1.18,rate:.78,pt:1.6},{n:'Albtraum',hp:1.8,dmg:1.8,v:1.36,rate:.6,pt:2.5}];
const UPS={
 laser:{n:'Laserkern',d:'Jeder Schuss trifft 12 % härter.',c:[60,120,220,360,540]},
 rakete:{n:'Raketenschacht',d:'Mehr Schaden, ab Stufe 3 mehr Raketen.',c:[80,160,280,440]},
 strahl:{n:'Plasmaspule',d:'Der Strahl feuert länger und öfter.',c:[100,200,340,500]},
 schild:{n:'Schildgenerator',d:'15 % mehr Schutzschild.',c:[60,120,220,360,540]},
 start:{n:'Waffenkammer',d:'Du startest mit einer höheren Waffenstufe.',c:[150,400,800]},
 superl:{n:'Superspeicher',d:'Der Superschlag lädt 12 % schneller.',c:[80,160,300,480]},
 drohne:{n:'Drohnenbucht',d:'Begleitdrohnen bleiben länger und schießen härter.',c:[120,260,420]},
 magnet:{n:'Sammelstrahl',d:'Zieht Beute von weiter weg an.',c:[40,90,180]}
};
const LOCK=[null,{b:0},{b:1},{c:200},{c:1000},{f:1},{s:50},{b:2},{c:3000},{w:15},{b:3},{b:4},{b:5},{all:1}],LTXT={b:['die Brutmutter','das Schlachtschiff Kharon','den Knochenwurm','den Moloch','den Leviathan','den Verschlinger']},WPN=['Zwillingslaser','Vierfachlaser','Suchraketen','Streulaser','Plasmastrahl'];

// ---------- Spielstand ----------
const KEY='zellvengers-1',save={name:'',ship:0,gems:0,done:LEVELS.map(()=>[0,0,0]),up:Object.fromEntries(Object.keys(UPS).map(k=>[k,0])),own:[0],diff:0,scores:[],sound:true,rev:0,sent:0,key:'',gifts:[],dev:'',led:{}};
// Einen anderen Stand dazunehmen: Freigespieltes geht nie verloren, Kristalle rechnet das Kassenbuch zusammen
// Kassenbuch je Gerät: [verdient, ausgegeben]. So lassen sich Stände von zwei Geräten zusammenlegen, ohne dass Kristalle verschwinden.
const sum=()=>Object.values(save.led).reduce((a,[e,x])=>a+e-x,0);
function settle(){save.dev=save.dev||Math.random().toString(36).slice(2,8);const d=save.gems-sum(),m=save.led[save.dev]=save.led[save.dev]||[0,0];if(d>0)m[0]+=d;else m[1]-=d}
function absorb(d){
  if(!d||typeof d!=='object'||Array.isArray(d))return false;const n=v=>Number.isFinite(v)?Math.max(0,Math.floor(v)):0,newer=n(d.rev)>save.rev||!save.rev&&!save.gems,led=d.led&&typeof d.led==='object'&&Object.keys(d.led).length?d.led:null;
  if(!save.dev&&/^[a-z0-9]{1,8}$/.test(d.dev))save.dev=d.dev;
  if(led){if(save.gems!==sum())settle();for(const k of Object.keys(led).slice(0,30))if(/^[a-z0-9]{1,8}$/.test(k)&&Array.isArray(led[k])){const m=save.led[k]||[0,0];save.led[k]=[Math.max(m[0],n(led[k][0])),Math.max(m[1],n(led[k][1]))]}save.gems=Math.max(0,sum())}else if(!save.gems&&!Object.keys(save.led).length)save.gems=n(d.gems);
  if(newer){for(const k of['diff','sound'])if(typeof d[k]===typeof save[k])save[k]=d[k];save.diff=clamp(save.diff|0,0,2)}
  for(const k in save.up)save.up[k]=Math.max(save.up[k],clamp(d.up?.[k]|0,0,UPS[k].c.length));
  if(Array.isArray(d.own))save.own=[...new Set([...save.own,...d.own.filter(i=>Number.isInteger(i)&&i>=0&&i<SHIPS.length)])].sort((a,b)=>a-b);
  if(Array.isArray(d.done))save.done=save.done.map((x,i)=>x.map((v,k)=>Math.max(v,clamp(d.done[i]?.[k]|0,0,3))));
  if(Array.isArray(d.gifts))save.gifts=[...new Set([...save.gifts,...d.gifts.map(String)])].slice(0,40);
  if(newer&&save.own.includes(d.ship))save.ship=d.ship;if(!save.name&&typeof d.name==='string')save.name=d.name.slice(0,12);if(!save.key&&/^[0-9a-f]{32}$/.test(d.key)){save.key=d.key;save.sent=n(d.sent)}
  const m=new Map();for(const q of[...save.scores,...cleanScores(d.scores)])m.set(q.id,q);save.scores=[...m.values()].sort((x,y)=>y.p-x.p).slice(0,20);save.rev=Math.max(save.rev,n(d.rev));return true}
// Zwei Ablagen auf dem Gerät. Erst wenn beide gelesen sind, wird geschrieben: ein leerer Start darf nie einen alten Stand überschreiben.
const readLocal=()=>{try{return JSON.parse(localStorage.getItem(KEY))}catch(e){return null}};
const idb=(mode,fn)=>new Promise((ok,no)=>{const o=indexedDB.open('zellvengers',1);o.onupgradeneeded=()=>o.result.createObjectStore('s');o.onerror=()=>no(o.error);o.onsuccess=()=>{const x=o.result.transaction('s',mode),q=fn(x.objectStore('s'));x.oncomplete=()=>{ok(q.result);o.result.close()};x.onerror=x.onabort=()=>{no(x.error);o.result.close()}}});
let ready=false,cloudT=0,found=absorb(readLocal());
function store(){settle();save.rev++;if(ready)write()}
function write(){const j=JSON.stringify(save);try{localStorage.setItem(KEY,j)}catch(e){}try{idb('readwrite',o=>o.put(j,'save')).catch(()=>{})}catch(e){}if(save.key){clearTimeout(cloudT);cloudT=setTimeout(syncSave,2500)}}
async function recover(){
  let j=null;try{j=await Promise.race([idb('readonly',o=>o.get('save')),new Promise(k=>setTimeout(k,2500))])}catch(e){}
  try{if(j)found=absorb(JSON.parse(j))||found}catch(e){}found=absorb(readLocal())||found;ready=true;if(found||save.rev){settle();write()}refresh();try{navigator.storage?.persist?.().catch(()=>{})}catch(e){}syncScores();syncSave(true)}
const refresh=()=>{if(state==='menu'&&['title','levels','shop','hangar','scores','safe'].includes(scr)&&document.activeElement?.tagName!=='INPUT')show(scr)};
// Online-Sicherung: der Schlüssel entsteht aus Spitzname und Geheimwort, das Wort selbst wird nirgends gespeichert
const hex=b=>[...new Uint8Array(b)].map(x=>x.toString(16).padStart(2,'0')).join('');
async function pilotKey(n,w){const e=new TextEncoder(),k=await crypto.subtle.importKey('raw',e.encode(w.trim().toLowerCase()),'PBKDF2',false,['deriveBits']);return hex(await crypto.subtle.deriveBits({name:'PBKDF2',hash:'SHA-256',salt:e.encode('zellvengers:'+n.trim().toLowerCase()),iterations:150000},k,128))}
let saving=false;
async function syncSave(look){
  const url=window.ZELL_SCORES;if(!url||!save.key||!ready||saving||navigator.onLine===false)return'aus';saving=true;let out='ok';const at=`${url}/saves/${save.key}.json`;
  const put=()=>{const rev=save.rev,{key,sent,scores,name,dev,...d}=save;return fetch(at,{method:'PUT',body:JSON.stringify({rev,j:JSON.stringify(d)})}).then(a=>{if(a.ok)save.sent=rev;return a})};
  const get=async()=>{const g=await fetch(at,{cache:'no-store'});if(!g.ok)throw g.status;const d=await g.json();if(!d)return false;const before=JSON.stringify([save.gems,save.up,save.own,save.done]);absorb({...JSON.parse(d.j),rev:d.rev,dev:''});if(JSON.stringify([save.gems,save.up,save.own,save.done])!==before)out='geladen';return true};
  try{let there=true;if(look)there=await get();if(!there||save.rev!==save.sent||out==='geladen'){let a=await put();if(!a.ok){await get();save.rev++;a=await put();if(!a.ok)throw a.status}}
    try{const j=JSON.stringify(save);localStorage.setItem(KEY,j);idb('readwrite',o=>o.put(j,'save')).catch(()=>{})}catch(e){}if(look&&!there)out='neu';if(out==='geladen')refresh()}catch(e){out=e===401?'gesperrt':'fehler'}
  saving=false;return out}
function cleanScores(a){const o=[];if(Array.isArray(a))for(const s of a.slice(0,60))if(s&&typeof s.id==='string'&&Number.isFinite(s.p)&&s.p>0&&s.p<1e10)o.push({id:s.id.slice(0,24),n:String(s.n||'Pilot').slice(0,12),p:Math.floor(s.p),w:clamp(s.w|0,0,9999),s:clamp(s.s|0,0,SHIPS.length-1),d:clamp(s.d|0,0,2)});return o}
// Tabellen von zwei Geräten zusammenlegen: gleiche Einträge nur einmal, die besten 20 bleiben
function mergeScores(a){const m=new Map();for(const s of[...save.scores,...cleanScores(a)])m.set(s.id,s);const old=JSON.stringify(save.scores);save.scores=[...m.values()].sort((x,y)=>y.p-x.p).slice(0,20);if(JSON.stringify(save.scores)!==old)store()}
// Gemeinsame Tabelle im Netz (Adresse steht in config.js). Ohne Netz bleibt alles auf dem Gerät und wird später nachgereicht.
let syncing=false;
async function syncScores(){
  const url=window.ZELL_SCORES;if(!url||syncing||navigator.onLine===false)return;syncing=true;
  try{const g=await fetch(url+'/scores.json',{cache:'no-store'});if(!g.ok)throw 0;const have=await g.json()||{};
    for(const s of[...save.scores])if(!have[s.id]){const a=await fetch(`${url}/scores/${encodeURIComponent(s.id)}.json`,{method:'PUT',body:JSON.stringify(s)});if(!a.ok&&a.status>=402)throw 0}
    mergeScores(Object.values(have).sort((a,b)=>b?.p-a?.p));if(scr==='scores')scores()}catch(e){}syncing=false}
addEventListener('online',()=>{syncScores();syncSave()});
const myName=()=>save.name.trim()||'Pilot';
const reached=d=>{let i=0;while(i<LEVELS.length&&save.done[i][d])i++;return i};

// ---------- Zustand ----------
const trail=TEAM.map(c=>new T.Color(c[1]));
const COUNT={wespe:22,jaeger:20,panzer:6,schwarm:30,mine:16,elite:3,kreisel:16,qualle:10,lanze:8,koloss:2,fels:10,brocken:20},pool={};
for(const k in MAKE){const proto=MAKE[k]();pool[k]=Array.from({length:COUNT[k]},()=>{const g=proto.clone();if(proto.userData.w)g.userData.w=g.children.slice(-2);g.visible=false;scene.add(g);return g})}
const models=[null,null,null];
let state='menu',scr='title',back='title',t=0,X=18,ZT=-17,ships=[],me=null,foes=[],shots=[],balls=[],mis=[],items=[],B=null,hurtT=0,warp=0,tgt=V(),ptr=null,playing=false,pauseBy='',fid=1;
let L=null; // laufendes Level: {i,endless,wave,...}
let evq=[];
const keys=new Set(),guest=()=>net.role==='guest',coop=()=>net.role!=='';
const emit=(...e)=>{if(net.role==='host'&&evq.length<900)evq.push(e.map(v=>typeof v==='number'?Math.round(v*100)/100:v))};
let bigT=0;function big(a,b){$('#big').textContent=a;const s=document.createElement('small');s.textContent=b||'';$('#big').append(s);$('#big').style.opacity=1;bigT=2}
let sector=-1;
function setSector(i){
  if(i===sector)return;sector=i;const s=STAGE[i],u=bgM.uniforms;u.a.value.set(s.c[0]);u.b.value.set(s.c[1]);u.c.value.set(s.c[2]);u.p1.value.set(s.planet[0]);u.p2.value.set(s.planet[1]);u.p3.value.set(s.planet[2]);u.lava.value=s.lava;u.sun.value=s.sun||0;u.s.value=i*13.7+2;
  const tm=ren.toneMapping;ren.toneMapping=T.NoToneMapping;ren.setRenderTarget(bgRT);ren.render(bgScene,cam);ren.setRenderTarget(null);ren.toneMapping=tm;rim.color.set(s.rim);scene.fog.color.set(s.fog);document.documentElement.style.setProperty('--a',s.a);
}
const maxHp=p=>Math.round((70+SHIPS[p.type].v[2]*8)*(1+.15*(p.up.schild||0)));
function clearField(){for(const f of foes)f.g.visible=false;foes=[];shots=[];balls=[];mis=[];items=[];if(B){scene.remove(B.g);B=null}for(const p of ships)scene.remove(p.g);ships=[];for(const b of beams)b.visible=false;for(const r of rings)r.visible=false;for(const k in podM)for(const g of podM[k])g.visible=false;for(const g of drones)g.visible=false;gemM.count=misM.count=shotM.count=ballO.count=ballI.count=0;for(const p of P)p.t=0;for(const c of CH)c.t=0;ps.fill(0);pg.attributes.s.needsUpdate=true}
// Normale Level laufen nach der Einführung noch einmal in größerer Besetzung durch
function longer(l){const w=l.w.split(' ');if(l.boss!=null)return w;const more=x=>x.split('+').map(p=>{const[k,n,f]=p.split(':');return HUGE[k]?p:`${k}:${Math.min({panzer:5,lanze:5,qualle:6,fels:7,kreisel:10}[k]||18,Math.ceil(n*(l.i>14?1.6:1.3)))}:${f}`}).join('+');return[...w,...w.slice(1).reverse().map(more)]}
// crew: [{slot,name,type,up}]
function begin(i,endless,diff,crew,mine){
  clearField();const n=crew.length;
  L={i,endless,diff,d:DIFFS[diff],wave:-1,waveT:0,q:[],t:0,score:0,combo:1,comboT:0,best:1,gems:0,gun:1,kills:0,hits:0,over:0,won:false,lives:n===1?1:0,boss:endless?-1:LEVELS[i].boss??-1,waves:endless?[]:longer({...LEVELS[i],i}),n,ended:false,bossHits:0};
  L.gun=1+Math.max(...crew.map(c=>c.up.start||0));L.pow=endless?1:1+Math.min(i,14)*.1+Math.max(0,i-14)*.1;L.turbo=0;
  ships=crew.map((c,k)=>{const g=playerShip(c.type);g.scale.setScalar(SC);scene.add(g);beams[c.slot].material.uniforms.c.value.set(TEAM[c.type][1]);const x=n===1?0:(k-(n-1)/2)*6;return{g,i:c.slot,name:c.name,type:c.type,up:c.up,x,z:2,tx:x,tz:2,vx:0,cd:.4,m:1,beamT:3,beam:0,dr:0,big:0,hp:0,down:false,safe:2.5,rev:0}});
  for(const p of ships)p.hp=p.max=maxHp(p);me=ships.find(p=>p.i===mine);tgt.set(me.x,0,me.z);ult=0;
  state='play';pauseBy='';warp=1;setSector(endless?0:Math.floor(i/5));leaveMenu();show(null);size();
  big(endless?'Highscore-Jagd':LEVELS[i].n,endless?'Halte so lange durch, wie du kannst':`Sektor ${Math.floor(i/5)+1}, Level ${i%5+1}`);snd('warn');
  $('#crew').replaceChildren(...ships.map(p=>{const d=document.createElement('div');d.textContent=p.name;d.style.setProperty('--k',TEAM[p.type][1]);const b=document.createElement('div');b.className='bar';b.append(document.createElement('i'));d.append(b);p.bar=b.firstChild;return d}));
  $('#tags').replaceChildren(...ships.filter(p=>p!==me).map(p=>{const s=document.createElement('span');s.textContent=p.name;p.tag=s;return s}));
}
// Highscore-Jagd: endlose Wellen, die immer härter werden, alle acht Wellen ein Endgegner
function endlessWave(w){
  if(w%8===7)return'BOSS'+(((w-7)/8)%BOSS.length);
  const lv=Math.min(1+w*.16,6),pick=a=>a[Math.floor(Math.random()*a.length)],f=()=>pick(['v','r','s','k']);
  const one=()=>{const k=pick(['wespe','jaeger','schwarm','schwarm',w>3?'mine':'wespe',w>5?'panzer':'jaeger',w>11?'elite':'jaeger',w>7?'kreisel':'schwarm',w>9?'fels':'jaeger',w>13?'lanze':'wespe',w>15?'qualle':'schwarm',w>21?'koloss':'jaeger']);const n={wespe:4+lv*1.2,jaeger:3+lv,schwarm:6+lv*2,mine:3+lv,panzer:1+lv*.5,elite:1+(lv>4),koloss:1,kreisel:2+lv,fels:2+lv*.6,lanze:1+lv*.5,qualle:1+lv*.6}[k];return`${k}:${Math.floor(n)}:${['elite','panzer','koloss','lanze','qualle','fels'].includes(k)?'r':f()}`};
  return w<2?one():one()+'+'+one();
}
function startWave(txt){
  if(txt.startsWith('BOSS')){spawnBoss(+txt[4]);return}
  for(const part of txt.split('+')){const[k,n,f]=part.split(':'),x0=rnd(-X*.5,X*.5),side=Math.random()<.5?1:-1;for(let i=0;i<+n;i++){const u=n==1?0:i/(n-1)*2-1;let x,z=-46,m=0,d=0;
    if(f==='v'){x=clamp(x0+u*Math.min(X*.7,n*1.7),-X,X);d=Math.abs(u)*.8}else if(f==='r'){x=u*X*(n<4?.5:.88);d=i*(k==='mine'?.35:.1)}else if(f==='k'){x=x0;d=i*.26}else{m=i%2?-side:side;x=-m*(X+5);z=rnd(-20,-9);d=(i>>1)*.55}
    if(HUGE[k]){m=0;z=-46;x=u*X*.55}L.q.push({k,x,z,m,d})}}
}
function addFoe(id,k,x,z,m){const g=pool[k].find(g=>!g.visible);if(!g)return;g.visible=true;const hp=FOE[k].hp*(L.pow+(L.endless?L.wave*(L.wave>15?.085:.06):0))*L.d.hp*(1+.45*(L.n-1));foes.push({id,g,k,hp,x,z,tx:x,tz:z,y:0,m,t:0,p:rnd(0,9),cd:rnd(.7,2),fl:0,hx:x});g.position.set(x,0,-90);emit('f',id,k,x,z,m)}
function spawnBoss(k){const g=models[k]||(models[k]=BOSS[k]());g.visible=true;scene.add(g);const hp=BOSSHP[k]*L.d.hp*(1+.75*(L.n-1))*(L.endless?.55+L.wave*.022:1);B={g,k,x:0,z:-70,y:0,hp,max:hp,t:0,flash:0,dead:0,beam:0,mode:0,mt:0,atk:0,c:0,n:0,cz:0};big(BNAME[k],'Endgegner');snd('warn');emit('B',k)}
const near=(x,z)=>{let b=null,d=1e9;for(const f of foes){const q=Math.hypot(f.x-x,f.z-z);if(q<d&&f.z<4){d=q;b=f}}return b};
function hitFoe(f,d){if(f.dead||f.t<0)return;f.fl=.07;if(guest())return;f.hp-=d;if(f.hp<=0)killFoe(f)}
function killFoe(f){
  f.dead=true;f.g.visible=false;const F=FOE[f.k],tint=['wespe','schwarm','qualle','koloss'].includes(f.k)?greenG.color.clone().multiplyScalar(.3):null;boom(f.x,0,f.z,{elite:4,koloss:4.5,panzer:2,fels:1.8,schwarm:.5,brocken:.6}[f.k]||1,tint);ult=Math.min(100,ult+Math.min(40,F.pts/70)*(L.n>1?.75:1)*(1+.12*(save.up.superl||0)));
  if(guest())return;emit('x',f.id);L.kills++;L.combo=Math.min(99,L.combo+1);L.comboT=2.8;L.best=Math.max(L.best,L.combo);L.score+=Math.round(F.pts*(1+L.combo*.1)*L.d.pt);
  if(f.k==='mine')for(let i=0;i<10;i++)ball(f.x,f.z,i*TAU/10,7);
  if(f.k==='fels'&&!B?.dead)for(const s of[1,-1])addFoe(fid++,'brocken',f.x+s,f.z,s);
  const u=L.kills;if(HUGE[f.k]){loot(f.x,f.z,u%2?'turbo':'drone');loot(f.x-1.5,f.z,'gun');loot(f.x+1.5,f.z,'shield');for(let i=0;i<6;i++)loot(f.x+rnd(-2,2),f.z,'gem')}else if(u%17===8)loot(f.x,f.z,'gun');else if(u%23===15)loot(f.x,f.z,'shield');else if(u%31===20)loot(f.x,f.z,'drone');else if(u%37===27)loot(f.x,f.z,'turbo');else if(Math.random()<(f.k==='panzer'?1:.38))loot(f.x,f.z,'gem')
}
let iid=1;function loot(x,z,k){const o={id:iid++,k,x:clamp(x,-X,X),z,vx:k==='gem'?rnd(-3,3):0,vz:k==='gem'?rnd(-6,0):-3,t:rnd(0,3)};items.push(o);emit('i',o.id,k,o.x,z,o.vx,o.vz)}
function take(o,p){
  o.d=1;if(o.k==='gem'){L.gems++;L.score+=50;snd('gem');return}
  snd('up');if(o.k==='gun'){if(L.gun<5){L.gun++;big(WPN[L.gun-1],'Waffe Stufe '+L.gun)}else{L.gems+=8;L.score+=2000;big('Voll aufgerüstet','8 Kristalle extra')}}else if(o.k==='turbo'){L.turbo=9;big('Turbofeuer','für alle, 9 Sekunden')}else if(o.k==='drone'){p.dr=16+4*(p.up.drohne||0);if(p===me)big('Begleitdrohnen','fliegen an deiner Seite')}else if(p===me&&!me.down)me.hp=Math.min(me.max,me.hp+me.max*.4);
  const r=rings[ri++%14];r.visible=true;r.position.set(p.x,0,p.z);r.userData={t:0,k:4};r.material.color.copy(itemC[o.k]);
}
function hitBoss(d){if(!B||B.dead||B.t<2.4)return;B.flash=.05;if(guest())return;B.hp-=d;L.score+=Math.round(d*4*L.d.pt);if(B.hp<=0){killBoss();emit('D')}}
function killBoss(){B.dead=.001;B.beam=0;balls=[];for(const f of foes.slice())killFoe(f);big('Vernichtet',BNAME[B.k]);if(!guest()){L.score+=Math.round(25000*L.d.pt);for(let i=0;i<22;i++)loot(B.x+rnd(-5,5),B.z+rnd(-2,4),'gem')}}
function ball(x,z,a,v){if(balls.length<215){v*=L.d.v;balls.push({x,z,vx:Math.sin(a)*v,vz:Math.cos(a)*v});emit('b',x,z,a,v)}}
function hurt(d){
  if(me.safe>0||me.down||L.over)return;me.safe=.9;me.hp-=d*L.d.dmg*(L.endless?1+L.wave*.022:1+Math.max(0,L.i-9)*.022);L.hits++;if(B&&!B.dead)L.bossHits++;shake=Math.min(1.2,shake+.5);L.myCombo=0;$('#hit').style.opacity=.6;snd('hurt');if(!coop())L.combo=1;
  for(let i=0;i<20;i++){const a=rnd(0,TAU);spark(me.x,0,me.z,Math.cos(a)*9,rnd(0,5),Math.sin(a)*9,.4,.35,itemC.shield,2)}
  if(me.hp<=0){me.hp=0;me.down=true;me.rev=0;boom(me.x,0,me.z,2.5);if(L.n>1)big('Abgeschossen','Ein Mitspieler muss ganz nah an dich heran');else if(L.lives>0){me.rev=1.5;big('Notstart','Letzte Reserve')}}
}
let ult=0;
function fireUlt(){if(state!=='play'||ult<100||me.down||L.over||pauseBy)return;ult=0;me.safe=2;ultFx(me.x,me.z,me);if(guest())net.toHost({t:'u',x:me.x,z:me.z});else ultHit(me)}
function ultFx(x,z,p){const k=SHIPS[p?.type??0].u,c=k==='schutz'?'#4ad8ff':k==='welle'?'#ffd23a':TEAM[p.type][1];for(let i=0;i<(k==='welle'?3:1);i++){const r=rings[ri++%14];r.visible=true;r.position.set(x,0,z);r.userData={t:-i*.12,k:46};r.material.color.set(c)}for(const b of balls)spark(b.x,0,b.z,0,4,0,.4,.6,FIRE[1]);balls=[];shake=1.2;snd('big');
  if(k==='salve')for(let i=0;i<22;i++){const a=(i/21-.5)*3.6;mis.push({x,y:0,z,vx:Math.sin(a)*24,vy:rnd(2,8),vz:-Math.cos(a)*16+6,t:-i*.012,d2:16+L.pow*5})}
  else if(k==='strahl'&&p){p.big=2.6;if(p===me)me.safe=2.8;snd('beam')}
  else if(k==='schutz'){if(!me.down){me.safe=5;me.hp=Math.min(me.max,me.hp+me.max*.5)}else{me.down=false;me.hp=me.max*.5;me.safe=5;me.rev=0}}}
function ultHit(p){const k=SHIPS[p?.type??0].u,m=k==='welle'?1:k==='schutz'?.6:.25;for(const f of foes.slice())if(f.t>0)hitFoe(f,(30+L.pow*12)*m);hitBoss(150*L.pow*m)}

// ---------- Endgegner-Angriffe (nur beim Gastgeber gerechnet) ----------
const alive=()=>ships.filter(p=>!p.down);
function aimAt(x,z){let b=null,d=1e9;for(const p of alive()){const q=Math.hypot(p.x-x,p.z-z)+rnd(0,4);if(q<d){d=q;b=p}}return b?Math.atan2(b.x-x,b.z-z):0}
const ATK={
 fan(z,dt,r){if(B.c<=0){B.c=.55*r;const a=aimAt(B.x,z),n=B.rage?4:3;for(let i=-n;i<=n;i++)ball(B.x,z,a+i*.17,12)}return B.mt>2.7},
 spiral(z,dt,r){if(B.c<=0){B.c=.08*r;B.n++;for(const s of[1,-1])ball(B.x+s*2.6,z-.5,Math.sin(B.n*.21)*1.15*s,10)}return B.mt>3},
 wall(z,dt,r){if(B.c<=0){B.c=.85*r;const h=rnd(-1,1);for(let i=0;i<20;i++){const a=-1.35+i*2.7/19;if(Math.abs(a-h)>.17)ball(B.x,z-1,a,8.5)}}return B.mt>2.8},
 brood(){if(!B.n){B.n=1;startWave(B.rage?'schwarm:9:v':'schwarm:6:v')}return B.mt>1.6},
 wing(){if(!B.n){B.n=1;startWave(B.rage?'jaeger:4:s+mine:3:r':'jaeger:3:s')}return B.mt>1.6},
 beam(z,dt){const p=alive()[0];if(B.mt<1.2){B.beam=.2;if(p)B.x+=clamp(p.x-B.x,-9*dt,9*dt)}else if(B.mt<3.2){B.beam=1;if(p)B.x+=clamp(p.x-B.x,-(B.rage?5:3.4)*dt,(B.rage?5:3.4)*dt)}else B.beam=0;return B.mt>3.5},
 charge(z,dt){if(!B.n){B.n=1;B.cx=alive()[0]?.x??0}if(B.mt<.9)B.x+=(B.cx-B.x)*dt*4;else if(B.mt<1.6)B.cz+=(17-B.cz)*dt*7;else B.cz+=-B.cz*dt*3;if(B.mt>2.8){B.cz=0;return true}},
 ring(z,dt,r){if(B.c<=0){B.c=.62*r;B.n++;const n=B.rage?26:20;for(let i=0;i<n;i++)ball(B.x,z-4,(i+(B.n%2)*.5)*TAU/n,8.5)}return B.mt>2.9},
 gitter(z,dt,r){if(B.c<=0){B.c=.95*r;B.n++;const g=B.n%2?rnd(-X*.8,0):rnd(0,X*.8),n=Math.round(X*2/1.7);for(let i=0;i<=n;i++){const x=-X+i*X*2/n;if(Math.abs(x-g)>2.1)ball(x,-30,0,10.5)}}return B.mt>3.6},
 kreuz(z,dt,r){if(B.c<=0){B.c=.1*r;B.n++;for(let i=0;i<4;i++)ball(B.x,z-3,B.n*.13+i*TAU/4,9.5)}return B.mt>3.4},
 saegen(){if(!B.n){B.n=1;startWave(B.rage?'kreisel:5:r':'kreisel:3:r')}return B.mt>1.8},
 tiefe(){if(!B.n){B.n=1;startWave(B.rage?'qualle:3:r+schwarm:6:v':'qualle:2:r+schwarm:4:v')}return B.mt>1.8},
 glut(){if(!B.n){B.n=1;startWave(B.rage?'fels:4:r+kreisel:2:s':'fels:3:r')}return B.mt>1.8},
 koepfe(z,dt,r){if(B.c<=0){B.c=.34*r;const h=[-4,0,4][B.n++%3],a=aimAt(B.x+h,z);for(let i=-2;i<=2;i++)ball(B.x+h,z-1,a+i*.14,12.5)}return B.mt>3.4},
 // Strahl wandert einmal quer über das Feld, an beiden Rändern bleibt ein sicherer Streifen
 schwenk(z,dt){const s=B.atk%2?1:-1,w=X*.68;if(B.mt<1.3){B.beam=B.mt>.5?.2:0;B.x+=(-s*w-B.x)*dt*5}else if(B.mt<4.1){B.beam=1;B.x=-s*w+s*w*2*(B.mt-1.3)/2.8}else B.beam=0;return B.mt>4.3},
 rain(z,dt,r){if(B.c<=0){B.c=.11*r;ball(rnd(-X,X),-30,rnd(-.12,.12),13)}return B.mt>3}
};
const PLAN=[['fan','brood','wall','spiral'],['fan','beam','wing','wall','spiral'],['spiral','charge','rain','fan','brood','charge'],
 ['ring','saegen','schwenk','kreuz','fan','gitter'],['tiefe','charge','spiral','ring','gitter','charge','rain'],['koepfe','glut','schwenk','ring','spiral','gitter','charge','kreuz']],FEST=['beam','charge','schwenk'];
function bossMove(dt){
  B.t+=dt;const e=1-Math.exp(-B.t*1.4),free=B.mode===0||!FEST.includes(PLAN[B.k][B.atk%PLAN[B.k].length]);
  if(free)B.x+=(Math.sin(B.t*.55)*X*.42-B.x)*dt*1.6;B.z=lerp(-70,ZT,e)+Math.sin(B.t*.9)*.7+B.cz;
  if(B.t<3.4)return;B.rage=B.hp<B.max*.5;const r=L.d.rate*(B.rage?.78:1);B.mt+=dt;B.c-=dt;
  if(!B.mode){if(B.mt>(B.rage?.45:.95)*r){B.mode=1;B.mt=0;B.n=0;B.c=0}}else if(ATK[PLAN[B.k][B.atk%PLAN[B.k].length]](B.z+4.5,dt,r)){B.atk++;B.mode=0;B.mt=0;B.beam=0}
}

// ---------- Ein Zeitschritt ----------
function update(dt){
  t+=dt;uT.value=t;L.t+=dt;hurtT-=dt;if(!guest()&&(L.comboT-=dt)<0)L.combo=1;if((bigT-=dt)<0)$('#big').style.opacity=0;$('#hit').style.opacity=Math.max(0,+$('#hit').style.opacity-dt*1.6);warp=Math.max(0,warp-dt*.55);
  const H=guest();
  // eigenes Schiff
  let kx=(keys.has('ArrowRight')||keys.has('KeyD'))-(keys.has('ArrowLeft')||keys.has('KeyA')),kz=(keys.has('ArrowDown')||keys.has('KeyS'))-(keys.has('ArrowUp')||keys.has('KeyW'));
  const gp=pad();if(gp){kx+=gp.x;kz+=gp.y;if(gp.b)fireUlt()}
  if(kx||kz){tgt.x=clamp(me.x+kx*4,-X,X);tgt.z=clamp(me.z+kz*4,-11,ZB)}
  const sp=(6+SHIPS[me.type].v[0]*1.3)*(me.down?.18:1);
  for(const p of ships){
    const ox=p.x;if(p===me){p.x+=(tgt.x-p.x)*Math.min(1,dt*sp);p.z+=(tgt.z-p.z)*Math.min(1,dt*sp);p.safe-=dt;if(!p.down&&!L.over)p.hp=Math.min(p.max,p.hp+dt*p.max*.008)}else{p.x+=(p.tx-p.x)*Math.min(1,dt*14);p.z+=(p.tz-p.z)*Math.min(1,dt*14)}
    p.vx=lerp(p.vx,(p.x-ox)/dt,Math.min(1,dt*9));p.g.position.set(p.x,p.down?-.8:Math.sin(t*2+p.i)*.12,p.z+warp*warp*18);p.g.rotation.set(0,clamp(-p.vx*.012,-.25,.25)+(p.down?t*1.5:0),clamp(-p.vx*.06,-1,1)+(p.down?Math.sin(t*3)*.6:0));
    p.g.visible=!(p===me&&p.safe>0&&Math.floor(t*16)%2)||p.down;const fl=p.g.userData.fl;fl.visible=!p.down;{const k=.8+.35*Math.random()+warp*1.5;fl.scale.z=k;fl.position.z=-1.5*(k-1)}
    const c=trail[p.type],sh=SHIPS[p.type],[g0,g1]=sh.guns,gun=L.gun;
    if(p.down){p.beam=0;if(Math.random()<.5)spark(p.x,0,p.z,rnd(-1,1),rnd(1,3),rnd(1,4),.7,.8,FIRE[2],1);
      if(p===me){if(L.n===1){if((p.rev-=dt)<0&&L.lives>0){L.lives--;p.down=false;p.hp=p.max;p.safe=3;balls=[];ult=100}}else if(!L.over){const q=ships.find(q=>q!==me&&!q.down&&Math.hypot(q.x-me.x,q.z-me.z)<3.4);p.rev=q?p.rev+dt:Math.max(0,p.rev-dt);if(p.rev>1.1){p.down=false;p.hp=p.max*.5;p.safe=2.5;p.rev=0;big('Gerettet','von '+q.name);snd('up')}}}
      continue}
    if(Math.random()<.8)for(const[ex]of p.g.userData.ex)for(const q of[-ex,ex])spark(p.x+q*SC,0,p.z+1.5,rnd(-.4,.4),0,rnd(14,20),.2,.4,c,0);
    if(L.over&&!L.won)continue;const D=(.65+sh.v[1]*.055)*(1+.12*(p.up.laser||0));
    if(p.dr>0){p.dr-=dt;if(!L.won&&(p.dc=(p.dc||0)-dt)<0){p.dc=.16;for(const q of[-1,1])shots.push({x:p.x+q*2.3,z:p.z-.6,c:p.type,v:0,d2:D*(.5+.12*(p.up.drohne||0))})}}
    if((p.cd-=dt)<0&&warp<.4&&!L.won){p.cd=(.1-gun*.006)*(L.turbo>0?.55:1);p.k=!p.k;for(const q of gun<2?[-g0,g0]:p.k?[-g1,g1]:[-g0,g0])shots.push({x:p.x+q*SC,z:p.z-1.5,c:p.type,v:0,d2:D*(gun>1?1.25:1)});if(gun>3&&p.k)for(const q of[-1,1])shots.push({x:p.x+q*1.1,z:p.z-1,c:p.type,d2:D,v:q*(gun>4?13:9)});spark(p.x+(p.k?g1:g0)*SC,.05,p.z-1.5,0,0,0,.06,.7,c);if(p===me)snd('shot')}
    if(gun>2&&(p.m-=dt)<0&&warp<.1&&!L.won){const r=p.up.rakete||0;p.m=1.8-r*.12;for(const q of gun>4||r>2?[-1,1,-1.8,1.8]:[-1,1])if(mis.length<38)mis.push({x:p.x+q,y:0,z:p.z,vx:q*9,vy:4,vz:3,t:0,d2:6*(1+.25*r)*(.65+sh.v[1]*.055)})}
    if(p===me){const s=p.up.strahl||0;if(gun>4&&!L.won){if(p.beam<=0)p.beamT-=dt;if(p.beamT<0){p.beam=p.bl=1.7+s*.3;p.beamT=8.5-s*.9;snd('beam')}}p.beam=Math.max(0,p.beam-dt)}
    p.big=Math.max(0,p.big-dt);
  }
  L.turbo-=dt;ships.forEach((p,k)=>{for(const j of[0,1]){const g=drones[p.i*2+j];g.visible=p.dr>0&&!p.down&&(p.dr>2||Math.floor(t*10)%2>0);if(g.visible){g.position.set(p.x+(j?2.3:-2.3),.2+Math.sin(t*4+j*2)*.15,p.z+.5);g.rotation.z=p.g.rotation.z*.7}}});
  for(let i=0;i<3;i++){const b=beams[i],p=ships.find(p=>p.i===i),bg=p&&p.big>0,on=p&&(p.beam>0||bg)&&!p.down;b.visible=!!on;if(!on)continue;const e=bg?Math.min(1,p.big*4,(2.6-p.big)*8+.1):Math.min(1,p.beam*4,((p.bl||9)-p.beam)*7+.1),onB=B&&!B.dead&&Math.abs(p.x-B.x)<4.4,len=onB?p.z-B.z-3:58,w=(bg?1.5:.36)*(1+.16*Math.sin(t*60))*e;b.position.set(p.x,0,p.z-1.6);b.scale.set(w,w,Math.max(1,len-1.6));b.material.uniforms.o.value=e;
    const D=46*(bg?4.5:1)*(1+.12*(p.up.laser||0))*(.65+SHIPS[p.type].v[1]*.055)*dt;if(onB){hitBoss(D);for(let k=0;k<3;k++)spark(p.x+rnd(-.4,.4),rnd(0,1),B.z+3.2,rnd(-14,14),rnd(0,12),rnd(2,14),.3,.22,FIRE[2],1)}for(const f of foes)if(Math.abs(f.x-p.x)<FOE[f.k].r+(bg?1.7:.4)&&f.z<p.z)hitFoe(f,D*1.3)}
  // Wellen
  if(!H&&!L.over){L.waveT+=dt;for(const q of L.q)if((q.d-=dt)<=0){q.x9=1;addFoe(fid++,q.k,q.x,q.z,q.m)}L.q=L.q.filter(q=>!q.x9);
    if(L.t>2.2&&!L.q.length&&!B){const hard=foes.some(f=>HUGE[f.k]),last=!L.endless&&L.wave>=L.waves.length-1;
      if(!last){const nx=L.endless?null:L.waves[L.wave+1];if(foes.length<=2&&L.waveT>1.1||L.waveT>(hard?14:7.5)&&foes.length<16){L.wave++;L.waveT=0;const w=nx||endlessWave(L.wave);if(L.endless&&L.wave%8===0&&L.wave){emit('S',(L.wave/8)%STAGE.length);setSector((L.wave/8)%STAGE.length);warp=.8}if(!w.startsWith('BOSS')||!foes.length)startWave(w);else L.wave--}}
      else if(!foes.length){if(L.boss>=0&&!L.bossDone)spawnBoss(L.boss);else finish(true)}}
    if(ships.every(p=>p.down)&&(L.n>1||L.lives<=0)){L.failT=(L.failT||0)+dt;if(L.failT>1)finish(false)}else L.failT=0}
  // Gegner
  for(const f of foes){f.t+=dt;f.fl-=dt;const ox=f.x,v=Math.sqrt(1+(L.i*.04))*L.d.v**.5;
    if(H){f.x+=(f.tx-f.x)*Math.min(1,dt*10);f.z+=(f.tz-f.z)*Math.min(1,dt*10)}
    else if(HUGE[f.k]){f.z+=((-9-f.id%3*2)-f.z)*dt*.9;f.x=clamp(f.hx+Math.sin(f.t*.6+f.p)*X*.35,-X,X)}
    else if(f.k==='schwarm'&&!f.m){const a=f.z<-4?aimAt(f.x,f.z):0;f.hx=lerp(f.hx===f.x?0:f.hx,Math.sin(a)*9,dt*2);f.z+=(f.z<-20?30:15)*v*dt;f.x+=(f.k&&f.z>-24?Math.sin(a)*7:0)*dt+Math.sin(f.t*6+f.p)*3*dt}
    else if(f.k==='kreisel'){f.dir=f.dir||(f.m?-Math.sign(f.x):f.id%2?1:-1);if(Math.abs(f.x)>X&&f.x*f.dir>0)f.dir*=-1;f.x+=f.dir*(f.z<-22?3:11)*v*dt;f.z+=(f.z<-22?26:7.5)*v*dt}
    else if(f.k==='qualle'){f.z+=(f.z<-20?22:3.6+2*Math.sin(f.t*2.6))*dt;f.x+=Math.sin(f.t*.9+f.p)*3*dt}
    else if(f.k==='lanze'){if(f.t<13)f.z+=(-21+f.id%3*2-f.z)*dt*1.6;else f.z+=30*dt;const a=f.t<13?alive()[0]:null;if(a)f.x+=clamp(a.x*.6+f.hx*.6-f.x,-4*dt,4*dt)}
    else if(f.k==='fels'){f.z+=(f.z<-26?22:7)*v*dt;f.x+=Math.sin(f.p*7)*2*dt}
    else if(f.k==='brocken'){f.z+=8*v*dt;f.x+=f.m*Math.max(1.5,7-f.t*6)*dt}
    else if(f.k==='mine'){f.z+=(f.z<-22?24:4.2)*v*dt;f.x+=Math.sin(f.t+f.p)*1.2*dt+f.m*3*dt}
    else if(f.m){f.x+=f.m*(f.k==='panzer'?5:11)*v*dt;f.z+=Math.sin(f.t*2.4+f.p)*7*dt+1.8*dt}
    else{f.z+=(f.k==='panzer'?6:(f.z<-18?28:14))*v*dt;f.x+=Math.sin(f.t*3+f.p)*4.5*dt}
    const g=f.g;g.position.set(f.x,f.y,f.z);g.scale.setScalar((f.k==='schwarm'?.85:f.k==='mine'?1:f.k==='panzer'?1.05:.95)*(f.fl>0?1.13:1));if(f.k==='mine')g.rotation.set(f.t*.7,f.t,0);else if(f.k==='kreisel')g.rotation.set(.12*Math.sin(f.t*5),f.t*14,0);else if(f.k==='fels'||f.k==='brocken')g.rotation.set(f.t*.8+f.p,f.t*.5,f.p);else if(f.k==='qualle'){const q=1+.12*Math.sin(f.t*5);g.scale.multiplyScalar(1.25);g.scale.x*=q;g.scale.z*=q;g.rotation.set(-.25,Math.sin(f.t)*.3,0)}else g.rotation.set(0,f.m*1.1,clamp((f.x-ox)/dt*-.05,-1,1));if(g.userData.w)g.userData.w.forEach((w,i)=>w.rotation.z=(i?-1:1)*Math.sin(t*48)*.6);
    if(!H&&!L.over&&(f.cd-=dt)<0&&f.z>-32&&f.z<0){const r=L.d.rate/(1+L.i*.03);if(f.k==='panzer'){f.cd=rnd(1.5,2.2)*r;const a=aimAt(f.x,f.z);for(const q of[-.2,0,.2])ball(f.x,f.z+1.8,a+q,11)}else if(f.k==='elite'){f.n=(f.n||0)+1;f.cd=(f.n%12<8?.16:1.1)*r;const a=aimAt(f.x,f.z);if(f.n%24<12)for(const s of[-2.3,2.3])ball(f.x+s,f.z+2,a,14);else for(const s of[1,-1])ball(f.x,f.z+2,Math.sin(f.n*.5)*.9*s,10)}else if(f.k==='koloss'){f.n=(f.n||0)+1;const c=f.n%10;f.cd=(c<6?.3:1.2)*r;if(c===7){for(const q of[-1,0,1])addFoe(fid++,'schwarm',f.x+q*2,f.z+2,0)}else if(c<6){const a=aimAt(f.x,f.z);for(const q of[-.3,-.1,.1,.3])ball(f.x+(c%2?2.6:-2.6),f.z+4,a+q,11.5)}else for(let i=0;i<16;i++)ball(f.x,f.z+1,i*TAU/16+f.n,8)}
      else if(f.k==='qualle'){f.cd=rnd(2.2,3)*r;for(let i=0;i<12;i++)ball(f.x,f.z,i*TAU/12+f.p,6.5)}
      else if(f.k==='lanze'){f.n=(f.n||0)+1;f.cd=(f.n%4?.13:2.3)*r;if(f.n%4===1)f.a=aimAt(f.x,f.z+3);ball(f.x,f.z+3.4,f.a??0,24)}
      else if(f.k==='wespe'||f.k==='jaeger'){f.cd=rnd(1.7,3)*r;ball(f.x,f.z+1.2,aimAt(f.x,f.z),12.5)}}
    const R=FOE[f.k].r;if(f.t>.2&&!me.down&&Math.hypot(f.x-me.x,f.z-me.z)<R+.35)hurt(f.k==='schwarm'||f.k==='brocken'?12:22);if(!H)for(const p of ships)if(!p.down&&!f.dead&&Math.hypot(f.x-p.x,f.z-p.z)<R+.4)hitFoe(f,HUGE[f.k]?25*dt:99);
    if(!H&&!f.dead&&(f.z>13||Math.abs(f.x)>X+15)){f.dead=true;emit('o',f.id)}if(f.dead)g.visible=false}
  foes=foes.filter(f=>!f.dead);
  // Endgegner
  if(B){B.flash-=dt;if(!B.dead){if(H){B.t+=dt;B.x+=(B.tx-B.x)*Math.min(1,dt*10)||0;B.z+=(B.tz-B.z)*Math.min(1,dt*10)||0}else if(!L.over)bossMove(dt)}
    else{B.dead+=dt;B.x+=rnd(-.09,.09);if(B.g.visible&&Math.random()<dt*15)boom(B.x+rnd(-5,5),rnd(0,3),B.z+rnd(-2,4),rnd(1,2.2));if(B.dead>2.3&&B.g.visible){B.g.visible=false;for(let i=0;i<7;i++)boom(B.x+rnd(-4,4),rnd(0,2),B.z+rnd(-3,3),4);shake=1.4}}
    B.g.position.set(B.x,B.dead?-B.dead*.6:0,B.z);B.g.userData.tick(t,V(me.x,0,me.z));
    if(!B.dead&&!me.down&&Math.hypot(me.x-B.x,me.z-B.z)<5)hurt(30);const b=beams[3];b.visible=B.beam>0;if(b.visible){const w=B.beam<1?.07:1+.08*Math.sin(t*50);b.position.set(B.x,0,16);b.scale.set(w,w,16-B.z-3);b.material.uniforms.o.value=B.beam<1?.7:1;if(B.beam===1){shake=Math.max(shake,.12);if(Math.abs(me.x-B.x)<1.25&&me.z>B.z)hurt(26)}}
    if(B.dead>3.2){scene.remove(B.g);B=null;L.bossDone=true;beams[3].visible=false}}else beams[3].visible=false;
  // Schüsse
  for(const q of shots){q.z-=64*dt;q.x+=q.v*dt;if(q.z<-54){q.d=1;continue}if(B&&!B.dead&&Math.abs(q.x-B.x)<4.6-Math.max(0,Math.abs(q.x-B.x)-3)&&q.z<B.z+3.4){q.d=1;hitBoss(1.1*q.d2);if(Math.random()<.6)spark(q.x,rnd(.2,1.2),B.z+3.5,rnd(-9,9),rnd(2,10),rnd(2,12),.28,.45,FIRE[pi%3],1);continue}
    for(const f of foes){const R=FOE[f.k].r;if(!f.dead&&Math.abs(f.x-q.x)<R&&Math.abs(f.z-q.z)<R+.6){q.d=1;hitFoe(f,1.1*q.d2);spark(q.x,.3,q.z,rnd(-7,7),4,rnd(0,9),.2,.5,FIRE[0]);break}}}
  shots=shots.filter(q=>!q.d);
  for(const m of mis){m.t+=dt;const f=near(m.x,m.z),gx=f?f.x:B?B.x:m.x,gz=f?f.z:B?B.z+2.5:-60,d=Math.hypot(gx-m.x,gz-m.z)||1,k=Math.min(1,dt*(m.t<.18?0:6));m.vx=lerp(m.vx,(gx-m.x)/d*30,k);m.vz=lerp(m.vz,(gz-m.z)/d*30,k);m.vy=lerp(m.vy,-m.y*4,dt*5);m.x+=m.vx*dt;m.y+=m.vy*dt;m.z+=m.vz*dt;spark(m.x,m.y,m.z,rnd(-.6,.6),0,rnd(1,3),.38,.42,FIRE[1+(pi%2)],1);
    if(d<1.6||m.t>2.6){m.d=1;if(f||B||m.z>-40)boom(m.x,m.y,m.z,.5);if(f)hitFoe(f,m.d2);else if(d<1.6)hitBoss(m.d2)}}mis=mis.filter(m=>!m.d);
  for(const b of balls){b.x+=b.vx*dt;b.z+=b.vz*dt;if(b.z>15||b.z<-46||Math.abs(b.x)>36)b.d=1;else if(!me.down&&Math.hypot(b.x-me.x,b.z-me.z)<.52){b.d=1;hurt(14)}}balls=balls.filter(b=>!b.d);
  // Beute
  for(const o of items){o.t+=dt;o.vz=Math.min(6.5,o.vz+7*dt);o.vx*=1-dt;o.x=clamp(o.x+o.vx*dt,-X,X);o.z+=o.vz*dt;
    for(const p of ships){if(p.down)continue;const d=Math.hypot(o.x-p.x,o.z-p.z),m=L.won?99:4.5+2.2*(p.up.magnet||0);if(d<m){const k=Math.min(1,dt*(L.won?5:7));o.x+=(p.x-o.x)*k;o.z+=(p.z-o.z)*k}if(d<1.1&&!o.d&&!H){emit('p',o.id,p.i);take(o,p)}if(L.won)break}if(o.z>14)o.d=1}items=items.filter(o=>!o.d);
  fx(dt);if(L.over&&(L.over-=dt)<=0&&!L.ended){L.ended=true;result()}
}
function finish(won){L.won=won;L.over=won?3:2.2;balls=[];if(won){big('Geschafft',L.endless?'':LEVELS[L.i].n);snd('up');if(me.down){me.down=false;me.hp=me.max*.3}}else big('Verloren',L.n>1?'Alle Schiffe zerstört':'Dein Schiff ist zerstört');if(!guest())emit('E',won?1:0)}
function fx(dt){
  for(let i=0;i<PN;i++){const p=P[i];if(p.t>0){p.t-=dt;const d=Math.max(0,1-p.d*dt);p.vx*=d;p.vy*=d;p.vz*=d;p.x+=p.vx*dt;p.y+=p.vy*dt;p.z+=p.vz*dt;const a=Math.max(0,p.t/p.T);pp[i*3]=p.x;pp[i*3+1]=p.y;pp[i*3+2]=p.z;pc[i*4]=p.c.r;pc[i*4+1]=p.c.g*(.35+.65*a);pc[i*4+2]=p.c.b*a;pc[i*4+3]=a;ps[i]=p.s*(1.35-.35*a)}else ps[i]=0}
  pg.attributes.position.needsUpdate=pg.attributes.c.needsUpdate=pg.attributes.s.needsUpdate=true;
  for(const r of rings)if(r.visible){const u=r.userData;u.t+=dt*(u.k>20?1.3:2.6);if(u.t>=1)r.visible=false;const q=clamp(u.t,0,1);r.scale.setScalar(u.k*(1-(1-q)**3)+.1);r.material.opacity=(u.k>20?.9:.45)*(1-q)**2}
  for(const l of flashL)l.intensity*=Math.max(0,1-dt*9);for(const c of CH)if(c.t>0){c.t-=dt;c.x+=c.vx*dt;c.y+=c.vy*dt;c.z+=c.vz*dt;c.r+=dt*12}
  for(const r of RK){r.z+=r.v*(16+sector*7+warp*70)*dt;r.r+=dt*.5;if(r.z>16){r.z=-90;r.x=rnd(-46,46)}}
  for(const d of DU){d[2]+=d[3]*(1+warp*2.5)*dt;if(d[2]>16){d[2]=-70;d[0]=rnd(-34,34)}}
}

// ---------- Malen ----------
const O=new T.Object3D(),q3=V();
function stars(len){DU.forEach((d,k)=>{const o=k*6;dustA[o]=dustA[o+3]=d[0];dustA[o+1]=dustA[o+4]=d[1];dustA[o+2]=d[2];dustA[o+5]=d[2]-(len||d[3]*(.018+warp*.09))});dust.geometry.attributes.position.needsUpdate=true}
function render(){
  let i=0;for(const q of shots){if(i>=260)break;O.position.set(q.x,.05,q.z);O.rotation.set(0,-q.v/64,0);O.scale.setScalar(1);O.updateMatrix();shotM.setMatrixAt(i,O.matrix);shotM.setColorAt(i++,col.set(TEAM[q.c][1]).multiplyScalar(2.6))}shotM.count=i;shotM.instanceMatrix.needsUpdate=true;shotM.instanceColor.needsUpdate=true;
  i=0;col.set(STAGE[sector].ball).multiplyScalar(1.5);O.rotation.set(0,0,0);for(const b of balls){O.position.set(b.x,.1,b.z);O.scale.setScalar(1+.14*Math.sin(t*22+i));O.updateMatrix();ballO.setMatrixAt(i,O.matrix);ballO.setColorAt(i,col);ballI.setMatrixAt(i++,O.matrix)}ballO.count=ballI.count=i;ballO.instanceMatrix.needsUpdate=ballI.instanceMatrix.needsUpdate=true;ballO.instanceColor.needsUpdate=true;
  i=0;const cnt={gun:0,shield:0,turbo:0,drone:0};for(const k in podM)for(const g of podM[k])g.visible=false;for(const o of items){if(o.k==='gem'){if(i>=80)continue;O.position.set(o.x,.2,o.z);O.rotation.set(0,o.t*4,.3);O.scale.set(1,1.5,1);O.updateMatrix();gemM.setMatrixAt(i++,O.matrix)}else{const g=podM[o.k][cnt[o.k]++];if(!g)continue;g.visible=true;g.position.set(o.x,.4,o.z);g.rotation.set(.45,Math.sin(o.t*2)*.5,0)}}gemM.count=i;gemM.instanceMatrix.needsUpdate=true;
  i=0;for(const m of mis){O.position.set(m.x,m.y,m.z);O.rotation.set(0,Math.atan2(-m.vx,-m.vz),0);O.scale.setScalar(1);O.updateMatrix();misM.setMatrixAt(i++,O.matrix)}misM.count=i;misM.instanceMatrix.needsUpdate=true;
  i=0;for(const c of CH)if(c.t>0){O.position.set(c.x,c.y,c.z);O.rotation.set(c.r,c.r*1.3,0);O.scale.setScalar(c.s*Math.min(1,c.t*3));O.updateMatrix();chunkM.setMatrixAt(i++,O.matrix)}chunkM.count=i;chunkM.instanceMatrix.needsUpdate=true;
  RK.forEach((r,k)=>{O.position.set(r.x,r.y,r.z);O.rotation.set(r.r,r.r*.7,0);O.scale.setScalar(r.s);O.updateMatrix();rocks.setMatrixAt(k,O.matrix)});rocks.instanceMatrix.needsUpdate=true;stars();
  scene.environmentIntensity=B&&B.flash>0?.95:.75;shake*=.9;const q=calm?0:shake;cam.position.copy(camP);cam.position.x+=me.x*follow+rnd(-q,q)*.5;cam.position.y+=rnd(-q,q)*.5;cam.lookAt(camL.x+me.x*follow*.8,camL.y,camL.z);cam.rotation.z+=-me.vx*.0011;sky.position.x=-me.x*.5;sky.position.y=Math.sin(t*.05)*4;comp.render();
  if(B&&!B.dead){$('#bn').textContent=BNAME[B.k];$('#bb').style.display='';$('#bb i').style.transform=`scaleX(${Math.max(0,B.hp/B.max)})`;$('#prog').textContent=''}else{$('#bn').textContent='';$('#bb').style.display='none';$('#prog').textContent=L.endless?`Welle ${Math.max(1,L.wave+1)}`:`Welle ${clamp(L.wave+1,1,L.waves.length)} von ${L.waves.length}`}
  for(const p of ships){p.bar.style.transform=`scaleX(${clamp(p.hp/p.max,0,1)})`;if(p.tag){q3.set(p.x,0,p.z+2.6).project(cam);p.tag.style.transform=`translate(${(q3.x+1)/2*innerWidth}px,${(1-q3.y)/2*innerHeight}px) translateX(-50%)`;p.tag.textContent=p.down?p.name+': Hilfe!':p.name}}
  $('#score div').textContent=L.score.toLocaleString('de-DE');$('#score span').textContent=L.combo>1?L.combo+'er-Serie':'';$('#gun').textContent=L.turbo>0?'Turbofeuer':WPN[L.gun-1];$('#gems').textContent=L.gems;document.querySelectorAll('#lv i').forEach((e,i)=>e.className=i<L.gun?'on':'');$('#ult').className=ult>=100?'on':'';$('#ult i').style.height=ult+'%';
}
// Menü-Hintergrund: das gewählte Schiff in der Werkhalle
const dock={};let see=save.ship;
function drawMenu(dt){
  t+=dt;uT.value=t;for(const o of[rocks,pts,chunkM,shotM,ballO,ballI,gemM,misM])o.visible=false;for(const k in dock)dock[k].visible=false;const ty=scr==='hangar'?see:save.ship,g=dock[ty]||(dock[ty]=(()=>{const g=playerShip(ty);scene.add(g);return g})()),tall=cam.aspect<.8;g.visible=true;
  g.position.set(tall?0:2,Math.sin(t*1.3)*.08+(tall?1.9:0),0);g.rotation.set(0,t*.45+2.5,Math.sin(t*.7)*.1);for(const d of DU){d[2]+=d[3]*.25*dt;if(d[2]>16)d[2]=-70}stars(.5);
  cam.position.set(0,3.8,tall?13:7.4);cam.lookAt(0,tall?-.6:0,0);sky.position.x=sky.position.y=0;scene.environmentIntensity=1.2;rim.color.set('#cfe4ff');comp.render();
}
function leaveMenu(){for(const k in dock)dock[k].visible=false;for(const o of[rocks,pts,chunkM,shotM,ballO,ballI,gemM,misM])o.visible=true;rim.color.set(STAGE[sector].rim)}

const VER=3;
// ---------- Mehrspieler: der Gastgeber rechnet, die Gäste zeigen an ----------
const net={role:'',peer:null,conns:[],code:'',slot:0,crew:[],diff:0,acc:0,
 can(){return!!window.RTCPeerConnection&&window.top===window},
 opts(){const q=new URLSearchParams(location.search).get('peer');if(!q)return{};const[h,p]=q.split(':');return{host:h,port:+p,path:'/',secure:false,config:{iceServers:[]}}},
 async lib(){if(window.Peer)return;await new Promise((ok,no)=>{const s=document.createElement('script');s.src='vendor/peerjs.min.js';s.onload=ok;s.onerror=no;document.head.append(s)})},
 self(slot){return{slot,name:myName(),type:save.ship,up:{...save.up},sc:save.scores}},
 msg(x){$('#lm').textContent=x},
 stop(why){const was=this.role;this.role='';for(const c of this.conns)try{c.close()}catch(e){}this.conns=[];try{this.peer?.destroy()}catch(e){}this.peer=null;this.crew=[];evq=[];if(was&&state==='play'){toMenu('lobby')}lobby();if(why)this.msg(why)},
 async host(){this.stop();this.msg('Raum wird aufgemacht …');try{await this.lib()}catch(e){return this.msg('Der Mehrspieler-Teil konnte nicht geladen werden.')}
  const A='ABCDEFGHJKMNPQRSTUVWXYZ';this.code=Array.from({length:4},()=>A[Math.floor(Math.random()*A.length)]).join('');const p=this.peer=new Peer('zellvengers-'+this.code,this.opts());
  p.on('open',()=>{this.role='host';this.slot=0;this.crew=[this.self(0)];this.msg('');lobby()});
  p.on('error',e=>{if(e.type==='unavailable-id')return this.host();if(!this.role)this.stop('Keine Verbindung. Ist das Internet an?')});
  p.on('connection',c=>{c.on('data',d=>this.fromGuest(c,d));c.on('close',()=>this.drop(c));c.on('error',()=>this.drop(c))})},
 drop(c){if(!this.conns.includes(c))return;this.conns=this.conns.filter(x=>x!==c);const s=c.slot,n=this.crew.find(p=>p.slot===s)?.name;this.crew=this.crew.filter(p=>p.slot!==s);this.sendCrew();lobby();this.msg(n+' ist weg.');if(state==='play'&&L){gone(s);emit('G',s)}},
 fromGuest(c,d){
  if(!d||typeof d!=='object')return;c.seen=Date.now();
  if(d.t==='h'){if(d.v!==VER){c.send({t:'no',m:'Ihr habt verschiedene Fassungen. Schließt das Spiel auf allen Geräten und öffnet es neu.'});return}const p=cleanPilot(d.me);if(c.slot==null){const free=[1,2].find(s=>!this.crew.some(p=>p.slot===s));if(free==null){c.send({t:'no',m:'Der Raum ist voll.'});return}if(state==='play'){c.send({t:'no',m:'Die anderen fliegen gerade. Versuch es nach dem Level nochmal.'});return}c.slot=free;this.conns.push(c)}
   p.slot=c.slot;this.crew=[...this.crew.filter(x=>x.slot!==c.slot),p].sort((a,b)=>a.slot-b.slot);mergeScores(d.me.sc);this.sendCrew();lobby()}
  else if(c.slot==null)return;
  else if(d.t==='p'&&state==='play'){const p=ships.find(p=>p.i===c.slot);if(p&&[d.x,d.z,d.h].every(Number.isFinite)){p.tx=clamp(d.x,-X,X);p.tz=clamp(d.z,-12,ZB);p.hp=clamp(d.h,0,p.max);p.down=!!d.d;if(d.b&&!p.beam)p.bl=9;p.beam=d.b?1:0}}
  else if(d.t==='u'&&state==='play'&&Number.isFinite(d.x)&&Number.isFinite(d.z)){const p=ships.find(p=>p.i===c.slot);ultFx(d.x,d.z,p);emit('U',d.x,d.z,c.slot);ultHit(p)}
 },
 sendCrew(){for(const c of this.conns)if(c.open)c.send({t:'l',you:c.slot,crew:this.crew.map(({slot,name,type,up})=>({slot,name,type,up})),sc:save.scores,lead:myName()})},
 send(m){for(const c of this.conns)if(c.open)c.send(m)},
 toHost(m){const c=this.conns[0];if(c&&c.open)c.send(m)},
 async join(code){code=code.toUpperCase().replace(/[^A-Z]/g,'');if(code.length!==4)return this.msg('Der Code hat vier Buchstaben.');this.stop();this.msg('Verbinde …');try{await this.lib()}catch(e){return this.msg('Der Mehrspieler-Teil konnte nicht geladen werden.')}
  const p=this.peer=new Peer(undefined,this.opts());let ok=false;const late=setTimeout(()=>{if(!ok&&this.peer===p)this.stop('Keine Antwort. Stimmt der Code, und ist der Raum noch offen?')},15000);
  p.on('error',e=>{clearTimeout(late);this.stop(e.type==='peer-unavailable'?'Diesen Raum gibt es nicht. Prüf den Code.':'Verbindung verloren.')});
  p.on('open',()=>{const c=p.connect('zellvengers-'+code,{reliable:true});c.on('open',()=>{this.conns=[c];c.send({t:'h',v:VER,me:this.self()})});c.on('data',d=>{ok=true;clearTimeout(late);this.fromHost(d,code)});c.on('close',()=>{if(this.peer===p)this.stop('Der Raum wurde geschlossen.')})})},
 fromHost(d,code){
  if(!d||typeof d!=='object')return;this.seen=Date.now();
  if(d.t==='no')return this.stop(String(d.m).slice(0,90));
  if(d.t==='l'){this.role='guest';this.code=code;this.slot=d.you;this.crew=(d.crew||[]).slice(0,3).map(p=>({...cleanPilot(p),slot:clamp(p.slot|0,0,2)}));this.lead=String(d.lead).slice(0,12);mergeScores(d.sc);this.msg('');lobby()}
  else if(d.t==='go'){this.crew=d.crew.slice(0,3).map(p=>({...cleanPilot(p),slot:clamp(p.slot|0,0,2)}));begin(clamp(d.i|0,0,LEVELS.length-1),!!d.e,clamp(d.d|0,0,2),this.crew,this.slot)}
  else if(d.t==='z'){if(state==='play'){pauseBy=d.on?this.lead+' macht Pause':'';if(d.on)big('Pause',pauseBy);else bigT=0}}
  else if(d.t==='m'){if(state==='play')toMenu('lobby')}
  else if(d.t==='s'&&state==='play'&&L)this.snap(d)
 },
 snap(d){
  for(const e of d.e)play(e);const m=new Map(foes.map(f=>[f.id,f]));for(const[id,x,z]of d.f){const f=m.get(id);if(f){f.tx=x;f.tz=z}}
  if(B&&d.b){[B.tx,B.tz,B.hp,B.beam]=d.b;B.max=1}for(const[s,x,z,h,dn,b]of d.p){const p=ships.find(p=>p.i===s);if(p&&p!==me){p.tx=x;p.tz=z;p.hp=h;p.down=!!dn;if(b&&!p.beam)p.bl=9;p.beam=b}}
  L.score=d.sc;L.combo=d.co;L.best=Math.max(L.best,d.co);L.wave=d.w;
 },
 tick(dt){
  if(!this.role||state!=='play')return;this.acc+=dt;if(this.acc<(this.role==='host'?.05:.033))return;this.acc=0;const r=v=>Math.round(v*100)/100;
  if(this.role==='guest')this.toHost({t:'p',x:r(me.x),z:r(me.z),h:r(me.hp),d:me.down?1:0,b:me.beam>0?1:0});
  else{this.send({t:'s',e:evq,f:foes.map(f=>[f.id,r(f.x),r(f.z)]),b:B&&!B.dead?[r(B.x),r(B.z),Math.round(B.hp/B.max*1000)/1000,B.beam]:0,p:ships.map(p=>[p.i,r(p.x),r(p.z),r(p.hp),p.down?1:0,p.beam>0?1:0]),sc:L.score,co:L.combo,w:L.wave});evq=[]}
 }
};
// Lebenszeichen: bricht eine Verbindung wortlos ab (Akku leer, Funkloch), merken es die anderen
let beatAt2=Date.now();
setInterval(()=>{if(!net.role)return;const n=Date.now(),slept=n-beatAt2>6000;beatAt2=n;
  if(net.role==='host'){net.send({t:'k'});for(const c of[...net.conns]){if(slept)c.seen=n;else if(n-(c.seen||n)>10000){net.drop(c);try{c.close()}catch(e){}}}}
  else{net.toHost({t:'k'});if(slept)net.seen=n;const q=n-(net.seen||n);if(q>25000)net.stop('Die Verbindung ist abgebrochen.');else if(q>5000&&state==='play')big('Verbindung stockt','Warte auf '+net.lead)}},1500);
function cleanPilot(p){p=p||{};const up={};for(const k in UPS)up[k]=clamp(p.up?.[k]|0,0,UPS[k].c.length);return{name:String(p.name||'Pilot').slice(0,12),type:clamp(p.type|0,0,SHIPS.length-1),up}}
function gone(s){const p=ships.find(p=>p.i===s);if(!p||p===me)return;scene.remove(p.g);p.tag?.remove();p.bar.parentNode.parentNode.remove();ships=ships.filter(q=>q!==p);boom(p.x,0,p.z,2)}
// Ereignisse des Gastgebers nachspielen
function play([k,...a]){
  if(k==='f'){if(!foes.some(f=>f.id===a[0])&&FOE[a[1]])addFoe(...a)}else if(k==='x'){const f=foes.find(f=>f.id===a[0]);if(f)killFoe(f)}else if(k==='o'){const f=foes.find(f=>f.id===a[0]);if(f)f.dead=true}
  else if(k==='b'){const[x,z,w,v]=a;balls.push({x,z,vx:Math.sin(w)*v,vz:Math.cos(w)*v})}else if(k==='i')items.push({id:a[0],k:a[1],x:a[2],z:a[3],vx:a[4],vz:a[5],t:0});else if(k==='p'){const o=items.find(o=>o.id===a[0]),p=ships.find(p=>p.i===a[1]);if(p)take(o||{k:'gem'},p)}
  else if(k==='B'){spawnBoss(a[0]);B.tx=0;B.tz=-70}else if(k==='D'){if(B)killBoss()}else if(k==='E')finish(!!a[0]);else if(k==='S')setSector(a[0]);else if(k==='U'){if(a[2]!==net.slot)ultFx(a[0],a[1],ships.find(p=>p.i===a[2]))}else if(k==='G')gone(a[0]);
}

// ---------- Abschluss eines Fluges ----------
function result(){
  const news=[],W=L.won,h=L.hits/1;let st=0;save.gems+=L.gems;
  if(L.endless){const e={id:Math.random().toString(36).slice(2,10)+Date.now().toString(36),n:L.n>1?ships.map(p=>p.name.slice(0,3)).join('+'):myName(),p:L.score,w:Math.max(1,L.wave+1),s:me.type,d:L.diff};if(L.n===1&&L.score>0){const top=save.scores[0]?.p||0;mergeScores([e]);syncScores();if(L.score>top)news.push('Neuer Highscore')}}
  else if(W){st=h<=2?3:h<=6?2:1;save.done[L.i][L.diff]=Math.max(save.done[L.i][L.diff],st);save.gems+=st*10}
  const own=(i)=>{if(!save.own.includes(i)){save.own.push(i);news.push('Freigespielt: '+SHIPS[i].n)}};
  if(W&&L.boss>=0){LOCK.forEach((l,i)=>{if(l?.b===L.boss)own(i)});if(L.boss===0&&!L.bossHits)own(5)}if(L.best>=50)own(6);if(L.endless&&L.wave+1>=15)own(9);if(save.done.every(d=>d.some(x=>x>2)))own(13);store();
  $('#rh').textContent=L.endless?`Welle ${Math.max(1,L.wave+1)}`:W?'Geschafft':'Abgeschossen';$('#rs').textContent=W?'★'.repeat(st)+'☆'.repeat(3-st):'';
  $('#rp').textContent=`${L.score.toLocaleString('de-DE')} Punkte, ${L.gems+(W?st*10:0)} Kristalle, beste Serie ${L.best}. ${L.hits===1?'Ein Treffer':L.hits+' Treffer'} kassiert.`;$('#ru').innerHTML=news.map(()=>'<div></div>').join('');[...$('#ru').children].forEach((d,i)=>d.textContent=news[i]);
  const nx=W&&!L.endless&&L.i<LEVELS.length-1,b=$('#rn');b.disabled=guest();b.textContent=guest()?`${net.lead} startet den nächsten Flug`:L.endless?'Nochmal jagen':nx?'Nächstes Level':W?'Zur Levelauswahl':'Nochmal';const{i,endless,diff}=L;b.onclick=()=>W&&!endless&&!nx?toMenu('levels'):launch(nx?i+1:i,endless,diff);
  state='menu';show('result');
}
function launch(i,endless,diff){
  if(net.role==='host'){net.crew=net.crew.map(p=>p.slot===0?net.self(0):p);const crew=net.crew.map(({slot,name,type,up})=>({slot,name,type,up}));evq=[];net.send({t:'go',i,e:endless,d:diff,crew});begin(i,endless,diff,crew,0)}
  else if(!net.role)begin(i,endless,diff,[{slot:0,name:myName(),type:save.ship,up:save.up}],0);
}
function toMenu(s){if(L&&state==='play'&&L.gems){save.gems+=L.gems;store()}if(net.role==='host'&&state==='play')net.send({t:'m'});state='menu';clearField();L=null;show(s||'title')}

// ---------- Bildschirme ----------
function show(id){
  if(id&&id!=='pause'&&id!=='result'&&state!=='play'&&L){clearField();L=null}
  scr=id;for(const s of document.querySelectorAll('.scr'))s.classList.toggle('on',s.id===id);document.body.classList.toggle('play',state==='play');document.body.classList.toggle('team',ships.length>1);$('#ult').style.visibility=$('#pz').style.visibility=id?'hidden':'';
  if(id==='title')$('#name').value=save.name;if(id==='levels')levels();if(id==='hangar'){see=save.ship;card()}if(id==='shop')shop();if(id==='scores'){scores();syncScores()}if(id==='lobby')lobby();if(id==='safe')safe();if(id==='title'){const b=$('#sv');b.textContent=save.key?'Spielstand online gesichert':'Spielstand sichern';b.classList.toggle('hint',!save.key)}if(id)$('#'+id).scrollTop=0;sndText();
}
const home=()=>net.role?'lobby':'title';
function levels(){
  for(const b of $('#diff').children){b.setAttribute('aria-pressed',+b.dataset.d===save.diff)}const r=reached(save.diff);
  $('#lvl').innerHTML=SECT.map((s,k)=>`<div class="sec" style="--c:${s.c}"><div style="display:block"><b>${s.n}</b>${BNAME[k]}</div><div>${LEVELS.slice(k*5,k*5+5).map((l,j)=>{const i=k*5+j,st=save.done[i][save.diff];return`<button data-l="${i}" ${i>r?'disabled':''} class="${i===r?'new':''}" aria-label="Level ${j+1}: ${l.n}">${l.boss!=null?'Boss':j+1}<small>${i>r?'':'★'.repeat(st)+'☆'.repeat(3-st)}</small></button>`}).join('')}</div></div>`).join('');
}
function card(){
  const s=SHIPS[see],l=LOCK[see],own=save.own.includes(see),b=$('#pick');$('#cnt').textContent=`Schiff ${see+1} von ${SHIPS.length}`;$('#info h1').textContent=s.n;$('#info p').textContent=`${s.d} Super: ${SUPER[s.u]}.`;
  $('#stats').innerHTML=['Tempo','Feuerkraft','Panzerung'].map((n,i)=>`<div class="st"><span>${n}</span><div class="bar"><i style="transform:scaleX(${s.v[i]/10})"></i></div></div>`).join('');
  $('#lock').textContent=own?'':l.c?`${l.c.toLocaleString('de-DE')} Kristalle, du hast ${save.gems.toLocaleString('de-DE')}`:l.b!=null?`Besiege ${LTXT.b[l.b]}`:l.w?`Erreiche Welle ${l.w} in der Highscore-Jagd`:l.all?'Hol in allen 30 Leveln drei Sterne':l.f?'Besiege die Brutmutter, ohne im Endkampf getroffen zu werden':'Schaffe eine 50er-Serie';
  b.disabled=own?see===save.ship:!(l.c&&save.gems>=l.c);b.textContent=own?see===save.ship?'Dein Schiff':'Auswählen':l.c?'Kaufen':'Gesperrt';
}
function shop(){document.querySelectorAll('.bank').forEach(e=>e.textContent=save.gems.toLocaleString('de-DE'));$('#ups').innerHTML=Object.entries(UPS).map(([k,u])=>{const l=save.up[k],f=l>=u.c.length;return`<div class="up"><b>${u.n}</b><p>${u.d}</p><div class="pp">${u.c.map((_,i)=>`<i class="${i<l?'on':''}"></i>`).join('')}</div><button data-u="${k}" ${f||save.gems<u.c[l]?'disabled':''}>${f?'Voll ausgebaut':u.c[l]+' Kristalle'}</button></div>`}).join('')}
function scores(){const o=$('#table');o.replaceChildren(...save.scores.slice(0,10).map((s,i)=>{const li=document.createElement('li');for(const x of[i+1+'.',s.n,s.p.toLocaleString('de-DE')]){const e=document.createElement('span');e.textContent=x;li.append(e)}const m=document.createElement('small');m.textContent=`Welle ${s.w}, ${DIFFS[s.d].n}`;li.append(m);return li}));$('#shint').textContent=save.scores.length?(window.ZELL_SCORES?navigator.onLine===false?'Du bist offline. Deine Punkte werden hochgeladen, sobald du wieder Netz hast.':'Alle sehen diese Tabelle.':'Sobald ihr euch in einem Raum trefft, gleichen sich eure Tabellen ab.'):'Noch keine Einträge. Die erste Jagd wartet.'}
const progress=()=>{const n=save.done.filter(d=>d.some(Boolean)).length,k=save.own.length;return`${n} Level, ${k===1?'ein Schiff':k+' Schiffe'}, ${save.gems.toLocaleString('de-DE')} Kristalle`};
function safe(){const on=!!save.key;$('#s0').style.display=on?'none':'';$('#s1').style.display=on?'':'none';$('#sn').value=save.name;$('#sp').textContent=progress();$('#sm').textContent='';$('#gm').textContent=''}
async function link(){
  const n=$('#sn').value.trim(),w=$('#sw').value.trim(),m=x=>$('#sm').textContent=x;if(!n)return m('Trag zuerst deinen Spitznamen ein.');if(w.length<4)return m('Das Geheimwort braucht mindestens vier Zeichen.');
  if(navigator.onLine===false)return m('Dafür brauchst du kurz Internet.');m('Einen Moment …');$('#sg').disabled=true;const old=save.key;let o;try{save.key=await pilotKey(n,w);save.name=n;o=await syncSave(true);for(let i=0;o==='aus'&&i<20;i++){await new Promise(k=>setTimeout(k,250));o=await syncSave(true)}}catch(e){o='fehler'}$('#sg').disabled=false;
  if(!['ok','neu','geladen'].includes(o)){save.key=old;return m(o==='gesperrt'?'Die Online-Sicherung ist noch nicht eingeschaltet.':'Das hat nicht geklappt. Ist das Internet an?')}
  $('#sw').value='';store();snd('up');safe();$('#sm').textContent=o==='neu'?'Neuer Pilot angelegt und gesichert. Merk dir das Geheimwort gut.':'Willkommen zurück! Dein Spielstand ist da.'}
async function redeem(){
  const c=$('#gc').value.toUpperCase().replace(/[^A-Z0-9]/g,''),m=x=>$('#gm').textContent=x;if(!c)return;const h=hex(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(c))),g=window.ZELL_GIFTS?.[h];
  if(!g)return m('Diesen Code gibt es nicht.');if(save.gifts.includes(h.slice(0,12)))return m('Den Code hast du schon eingelöst.');save.gifts.push(h.slice(0,12));save.gems+=g.gems|0;save.own=[...new Set([...save.own,...g.own||[]])].sort((a,b)=>a-b);save.done=save.done.map((x,i)=>i<g.levels?[Math.max(2,x[0]),x[1],x[2]]:x);store();snd('up');$('#gc').value='';safe();m('Eingelöst! Dein Stand: '+progress())}
function lobby(){
  const on=!!net.role,no=!net.can();$('#lobby [data-to=back]').textContent=on?'Raum verlassen':'Zurück';$('#l0').style.display=on?'none':'';$('#l1').style.display=on?'':'none';$('#mk').disabled=$('#jn').disabled=no;if(no)net.msg('Hier in der Vorschau geht nur Einzelspieler. Zusammen spielt ihr, sobald das Spiel auf eurer eigenen Adresse liegt.');
  if(!on)return;$('#lc').textContent=net.code;$('#lh').textContent=net.role==='host'?'Diesen Code tippen die anderen ein:':`Du bist im Raum von ${net.lead}.`;
  $('#lp').replaceChildren(...net.crew.map(p=>{const li=document.createElement('li');li.textContent=`${p.name}, ${SHIPS[p.type].n}`;li.style.setProperty('--k',TEAM[p.type][1]);return li}));const b=$('#lgo');b.disabled=net.role!=='host';b.textContent=net.role==='host'?'Level auswählen':`${net.lead} wählt das Level aus`;
}
function crewChanged(){if(net.role==='host'){net.crew=net.crew.map(p=>p.slot===0?net.self(0):p);net.sendCrew()}else if(net.role==='guest')net.toHost({t:'h',v:VER,me:net.self()})}
function sndText(){document.querySelectorAll('.snd').forEach(b=>b.textContent=save.sound?'Ton ist an':'Ton ist aus')}
function audio(){if(!save.sound)return;try{if(!ac){ac=new(window.AudioContext||window.webkitAudioContext)();const c=ac.createDynamicsCompressor();out=ac.createGain();out.gain.value=.55;out.connect(c).connect(ac.destination);noise=ac.createBuffer(1,ac.sampleRate,ac.sampleRate);const d=noise.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1}if(ac.state!=='running')ac.resume().catch(()=>{})}catch(e){}}
function pause(on){
  if(state!=='play'||L.over)return;if(on&&scr!=='pause'){if(!guest())pauseBy='ich';$('#pr').style.display=coop()?'none':'';$('#pq').textContent=guest()?'Raum verlassen':'Aufgeben';show('pause');if(net.role==='host')net.send({t:'z',on:1})}
  else if(!on&&scr==='pause'){pauseBy='';show(null);if(net.role==='host')net.send({t:'z',on:0})}
}
document.addEventListener('click',e=>{
  const b=e.target.closest('button');if(!b||b.disabled)return;audio();const d=b.dataset;
  if(d.to){if(d.to==='back'&&scr==='lobby'){net.stop();net.msg('');show('title')}else show(d.to==='back'?home():d.to)}else if(d.act==='endless')launch(0,true,save.diff);else if(d.l)launch(+d.l,false,save.diff);else if(d.d){save.diff=+d.d;store();levels()}
  else if(d.u){const u=d.u,c=UPS[u].c[save.up[u]];if(save.gems>=c){save.gems-=c;save.up[u]++;store();snd('up');shop();crewChanged()}}
  else if(b.classList.contains('snd')){save.sound=!save.sound;store();if(!save.sound&&ac)ac.suspend().catch(()=>{});else audio();sndText()}
});
$('#sg').onclick=link;$('#gg').onclick=redeem;$('#sw').addEventListener('keydown',e=>{if(e.key==='Enter')link()});$('#sx').onclick=()=>{save.key='';save.sent=0;store();safe()};
$('#name').addEventListener('input',e=>{save.name=e.target.value;store()});
$('#prev').onclick=()=>{see=(see+SHIPS.length-1)%SHIPS.length;card()};$('#next').onclick=()=>{see=(see+1)%SHIPS.length;card()};
$('#pick').onclick=()=>{const l=LOCK[see];if(!save.own.includes(see)){if(!l.c||save.gems<l.c)return;save.gems-=l.c;save.own.push(see)}save.ship=see;store();snd('up');card();crewChanged()};
$('#mk').onclick=()=>net.host();$('#jn').onclick=()=>net.join($('#code').value);$('#code').addEventListener('keydown',e=>{if(e.key==='Enter')net.join(e.target.value)});$('#lgo').onclick=()=>show('levels');
$('#pz').onclick=()=>pause(true);$('#pc').onclick=()=>pause(false);$('#pr').onclick=()=>{const{i,endless,diff}=L;state='menu';launch(i,endless,diff)};$('#pq').onclick=()=>guest()?net.stop('Du hast den Raum verlassen.'):toMenu(home());$('#rx').onclick=()=>{L=null;clearField();show(home())};
$('#ult').addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();fireUlt()});

// ---------- Steuerung ----------
function pad(){try{const g=[...(navigator.getGamepads?.()||[])].find(Boolean);if(!g)return null;const z=v=>Math.abs(v)<.18?0:v;return{x:z(g.axes[0]||0)+(g.buttons[15]?.pressed|0)-(g.buttons[14]?.pressed|0),y:z(g.axes[1]||0)+(g.buttons[13]?.pressed|0)-(g.buttons[12]?.pressed|0),b:g.buttons[0]?.pressed}}catch(e){return null}}
const ray=new T.Raycaster(),plane=new T.Plane(V(0,1,0),0),hitP=V(),nd=new T.Vector2();
const at=e=>{nd.set(e.clientX/innerWidth*2-1,1-e.clientY/innerHeight*2);ray.setFromCamera(nd,cam);return ray.ray.intersectPlane(plane,hitP)};
cv.addEventListener('pointerdown',e=>{audio();if(state==='play'&&e.pointerType!=='mouse'&&!ptr){ptr={id:e.pointerId,x:e.clientX,y:e.clientY};tgt.set(me.x,0,me.z);try{cv.setPointerCapture(e.pointerId)}catch(_){}}else if(e.pointerType==='mouse'&&e.button===2)fireUlt()});
cv.addEventListener('pointermove',e=>{if(state!=='play')return;if(e.pointerType==='mouse'){if(at(e)){tgt.x=clamp(hitP.x,-X,X);tgt.z=clamp(hitP.z,-11,ZB)}}else if(ptr&&ptr.id===e.pointerId){const k=viewW*2/innerWidth*1.45;tgt.x=clamp(tgt.x+(e.clientX-ptr.x)*k,-X,X);tgt.z=clamp(tgt.z+(e.clientY-ptr.y)*k*1.3,-11,ZB);ptr.x=e.clientX;ptr.y=e.clientY}});
for(const k of['pointerup','pointercancel'])addEventListener(k,e=>{audio();if(ptr&&ptr.id===e.pointerId)ptr=null});
for(const k of['touchstart','touchmove'])cv.addEventListener(k,e=>e.preventDefault(),{passive:false});
for(const k of['gesturestart','contextmenu'])document.addEventListener(k,e=>e.preventDefault());
addEventListener('keydown',e=>{if(e.target.tagName==='INPUT')return;if(state==='play'&&scr!=='pause'){if(/^(Arrow|Space)/.test(e.code))e.preventDefault();if(e.code==='Space'&&!e.repeat)fireUlt();if(/^(Arrow|Key[WASD])/.test(e.code))keys.add(e.code)}if(e.code==='Escape'||e.code==='KeyP')pause(scr!=='pause')});
addEventListener('keyup',e=>keys.delete(e.code));addEventListener('blur',()=>{keys.clear();if(!coop())pause(true)});
document.addEventListener('visibilitychange',()=>{if(document.hidden){pause(true);store();clearTimeout(cloudT);syncSave();ac?.suspend().catch(()=>{})}else audio()});

// ---------- Bildgröße ----------
const rt=new T.WebGLRenderTarget(4,4,{type:T.HalfFloatType,samples:phone?2:4}),comp=new EffectComposer(ren,rt),bloom=new UnrealBloomPass(new T.Vector2(4,4),.34,.42,1.05);comp.addPass(new RenderPass(scene,cam));
// einzelne fehlerhafte oder viel zu helle Bildpunkte abfangen, sonst macht das Leuchten daraus große weiße Flecken
comp.addPass(new ShaderPass({uniforms:{tDiffuse:{value:null}},vertexShader:'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:'varying vec2 u;uniform sampler2D tDiffuse;void main(){vec3 c=texture2D(tDiffuse,u).rgb;bool ok=c.r>=0.&&c.r<1000.&&c.g>=0.&&c.g<1000.&&c.b>=0.&&c.b<1000.;gl_FragColor=vec4(ok?min(c,vec3(5.)):vec3(0.),1.);}'}));comp.addPass(bloom);comp.addPass(new OutputPass());
const camP=V(),camL=V();let ZB=7,follow=.17,viewW=18;
function size(){
  const w=Math.max(1,innerWidth),h=Math.max(1,innerHeight),a=w/h;ren.setPixelRatio(ratio);ren.setSize(w,h,false);comp.setPixelRatio(ratio);comp.setSize(w,h);cam.aspect=a;cam.fov=a<.8?50:42;cam.updateProjectionMatrix();
  // Zu mehreren ist das Spielfeld auf allen Geräten gleich groß, schmale Bildschirme schwenken mit
  const tn=Math.tan(cam.fov*Math.PI/360),team=L&&L.n>1;X=team?14:a<.8?8.6:a<1.4?14:18;const D=clamp((X+1.5)/(tn*a),34,42),el=a<.8?.95:.82;ZT=team?-17:a<.8?-19:-17;ZB=team?4.8:a<.8?5.5:4.8;camL.set(0,0,-5);camP.set(0,Math.sin(el)*D,camL.z+Math.cos(el)*D);viewW=D*tn*a;follow=clamp((X+1.2-viewW*.86)/X,.17,.8);
  const H=2*200*tn*1.16,m=Math.max(H,H*a);sky.scale.set(m,m,1);pm.uniforms.h.value=h*ratio/(2*tn);
}
addEventListener('resize',size);

// ---------- Ton ----------
let ac,out,noise,ls={};
function snd(k){
  if(!save.sound||!ac||ac.state!=='running')return;const n=ac.currentTime;if(n-(ls[k]||0)<({shot:.085,boom:.06}[k]||.2))return;ls[k]=n;
  const osc=(f,f2,l,ty,v)=>{const o=ac.createOscillator(),g=ac.createGain();o.type=ty;o.frequency.setValueAtTime(f,n);o.frequency.exponentialRampToValueAtTime(f2,n+l);g.gain.setValueAtTime(v,n);g.gain.exponentialRampToValueAtTime(.0008,n+l);o.connect(g).connect(out);o.start();o.stop(n+l)};
  const nz=(l,f,f2,v)=>{const s=ac.createBufferSource(),q=ac.createBiquadFilter(),g=ac.createGain();s.buffer=noise;s.loop=true;q.type='lowpass';q.frequency.setValueAtTime(f,n);q.frequency.exponentialRampToValueAtTime(f2,n+l);g.gain.setValueAtTime(v,n);g.gain.exponentialRampToValueAtTime(.0008,n+l);s.connect(q).connect(g).connect(out);s.start(n,Math.random());s.stop(n+l)};
  if(k==='shot'){osc(1100,180,.09,'sawtooth',.045);nz(.05,5000,900,.05)}else if(k==='boom'){nz(.5,2400,90,.38);osc(130,30,.4,'sine',.4)}else if(k==='big'){nz(1.8,3200,50,.75);osc(90,20,1.5,'sine',.8)}else if(k==='gem')osc(1500,2300,.08,'sine',.09);else if(k==='up'){osc(300,1400,.45,'sawtooth',.12);osc(450,2100,.5,'square',.05)}else if(k==='hurt'){nz(.35,900,120,.5);osc(320,60,.3,'square',.12)}else if(k==='beam'){osc(70,190,1.8,'sawtooth',.16);osc(210,560,1.8,'sawtooth',.06);nz(1.8,1500,2600,.09)}else if(k==='warn'){osc(110,55,1.6,'sawtooth',.2);osc(116,50,1.6,'sawtooth',.2)}
}
let beat=0,beatAt=0;function music(){
  if(!save.sound||!ac||ac.state!=='running')return;if(beatAt<ac.currentTime-.3)beatAt=ac.currentTime+.05;const st=60/[142,152,164,148,158,172][Math.max(0,sector)]/4;
  while(beatAt<ac.currentTime+.15){const b=beat%16,n=beatAt,r=[41.2,41.2,49,36.7][(beat>>5)%4]*[1,1,1,.89,1.06,.94][Math.max(0,sector)];const o=ac.createOscillator(),q=ac.createBiquadFilter(),g=ac.createGain();o.type='sawtooth';o.frequency.value=r*(b%8===6?2:b%16===11?1.5:1)*2;q.type='lowpass';q.frequency.setValueAtTime(b%4===2?1300:520,n);q.frequency.exponentialRampToValueAtTime(110,n+st);g.gain.setValueAtTime(b%4?.17:.06,n);g.gain.exponentialRampToValueAtTime(.001,n+st);o.connect(q).connect(g).connect(out);o.start(n);o.stop(n+st);
    if(b%4===0){const k=ac.createOscillator(),h=ac.createGain();k.frequency.setValueAtTime(150,n);k.frequency.exponentialRampToValueAtTime(38,n+.12);h.gain.setValueAtTime(.55,n);h.gain.exponentialRampToValueAtTime(.001,n+.2);k.connect(h).connect(out);k.start(n);k.stop(n+.2)}
    if(b%8===4||b%4===2){const s=ac.createBufferSource(),f=ac.createBiquadFilter(),h=ac.createGain(),sn=b%8===4;s.buffer=noise;f.type='highpass';f.frequency.value=sn?1500:7000;h.gain.setValueAtTime(sn?.2:.06,n);h.gain.exponentialRampToValueAtTime(.001,n+(sn?.14:.04));s.connect(f).connect(h).connect(out);s.start(n,Math.random()*.5);s.stop(n+.15)}
    beat++;beatAt+=st}
}
// ---------- Schleife ----------
let old=0,slow=0,cnt=0;
function step(dt){if(state==='play'){if(!pauseBy)update(dt);if(state==='play'){net.tick(dt)}}}
function draw(dt){if(L&&ships.length)render();else drawMenu(dt)}
function loop(n){requestAnimationFrame(loop);const raw=(n-old)/1000;old=n;if(document.hidden)return;const dt=clamp(raw,.001,.04);step(dt);music();draw(dt);
  // langsamere Geräte bekommen automatisch weniger Auflösung statt Ruckeln
  cnt++;if(cnt>40&&raw<.3){slow=lerp(slow,raw,.05);if(slow>.024&&ratio>.8){ratio=Math.max(.8,ratio*.86);cnt=0;slow=.016;size()}}}
setSector(0);size();show('title');
const hash=location.hash.slice(1).toUpperCase();if(/^[A-Z]{4}$/.test(hash)){$('#code').value=hash;show('lobby')}
window.zell={absorb,syncSave,pilotKey,recover,progress,BOSS,MAKE,spawnBoss,setSector,addFoe,SHIPS,step,draw,launch,begin,net,save,store,result,get s(){return{state,scr,L,ships,me,foes,balls,items,B,ult,X,ZB}},tgt,LEVELS,gl:{cam,scene,comp,sky,playerShip,rim,V},syncScores,ulti(){ult=100;fireUlt()},gun(v){L.gun=v},show};
recover();$('#load').style.opacity=0;setTimeout(()=>$('#load').remove(),700);requestAnimationFrame(loop);
if('serviceWorker'in navigator&&window.isSecureContext&&window.top===window)navigator.serviceWorker.register('sw.js').catch(()=>{});
