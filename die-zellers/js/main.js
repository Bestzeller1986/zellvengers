import * as T from '../vendor/three.min.js';
import {baueLevel,TIEFE,CHECK,ORT,KAMERA,STIMMUNG,ARENA,BODEN,fest,lampen,gegnerStart,brezeln,verstecke,hebel,kisten,bretter,bewegt,hinweise} from './level.js';
import {Puppe,FIGUREN,REIHE,teil,gelenk} from './figur.js';
import {Schlaf,Krabb,Waechter,Reiter} from './gegner.js';
import {Bild,Teilchen,himmel,kegel,nebel,blaetter} from './bild.js';
import {M as MAT,stoff} from './stoff.js';
import {ton} from './ton.js';
import {netz} from './netz.js';
import {VORSPANN,SPRUECHE,RUFE,BOSS,ENDE} from './story.js';

const $=q=>document.querySelector(q),$$=q=>[...document.querySelectorAll(q)],klemm=(v,a,b)=>Math.max(a,Math.min(b,v)),misch=(a,b,k)=>a+(b-a)*k;
const handy=matchMedia('(pointer:coarse)').matches,wenig=matchMedia('(prefers-reduced-motion:reduce)').matches;
const lager={l(k,d){try{return JSON.parse(localStorage.getItem('zellers.'+k))??d}catch(e){return d}},s(k,v){try{localStorage.setItem('zellers.'+k,JSON.stringify(v))}catch(e){}}};

// ---------- Aufbau
const r=new T.WebGLRenderer({canvas:$('#bild'),alpha:true,powerPreference:'high-performance'});
const stufe=handy?1:2;let dpr=Math.min(devicePixelRatio||1,handy?1.7:1.75),guete=1;
const portraits={};{ // Porträts der Figuren
  r.setPixelRatio(1);r.setSize(260,340,false);r.setClearColor(0,0);const s=new T.Scene(),k=new T.PerspectiveCamera(24,260/340,.1,20);s.add(new T.HemisphereLight(0xaab4ff,0x6a4030,2.2));const l=new T.DirectionalLight(0xffd29a,4.2);l.position.set(3,3,4);s.add(l);const l2=new T.DirectionalLight(0x7f9cff,3);l2.position.set(-3,2,-3);s.add(l2);
  for(const id of REIHE){const p=new Puppe(id);s.add(p.g);p.zeig({x:0,y:0,z:0,vx:0,vz:0,vy:0,boden:true,dir:1,lampe:false},1,1);p.g.rotation.y=-.95;const h=.92*p.f.gr;k.position.set(0,h*.7,3.9);k.lookAt(0,h*.6,0);r.render(s,k);portraits[id]=r.domElement.toDataURL();p.raus()}}
const sz=new T.Scene();sz.fog=new T.FogExp2(0x34416e,.02);const kam=new T.PerspectiveCamera(38,1,.3,130);
r.shadowMap.enabled=true;r.shadowMap.type=T.PCFShadowMap;r.setClearColor(0,1);
const mond=new T.DirectionalLight(0xa9bcff,2.4);mond.castShadow=true;mond.shadow.mapSize.setScalar(handy?1024:2048);Object.assign(mond.shadow.camera,{left:-15,right:15,top:14,bottom:-12,near:1,far:60});mond.shadow.bias=-.0006;mond.shadow.normalBias=.04;sz.add(mond,mond.target);
const kante=new T.DirectionalLight(0x86a8ff,1.5);sz.add(kante,kante.target);const umg=new T.HemisphereLight(0x8c9cf0,0x7a4a38,1);sz.add(umg);
const LP=Array.from({length:handy?4:6},()=>{const l=new T.PointLight(0xffa347,0,10,1.8);sz.add(l);l.ziel=null;l.k=0;return l});
const kopfLicht=new T.PointLight(0x5fe6f0,0,9,1.7);sz.add(kopfLicht);
const spot=new T.SpotLight(0xffe2a8,0,13,.36,.55,1.3);spot.castShadow=!handy;if(!handy){spot.shadow.mapSize.setScalar(1024);spot.shadow.camera.near=.3;spot.shadow.bias=-.002}sz.add(spot,spot.target);const strahl=kegel(6.5,2.1,0xffdf9a,.24);sz.add(strahl);
const wspot=new T.SpotLight(0xffb85a,0,22,.27,.4,1);sz.add(wspot,wspot.target);const wstrahl=kegel(9,2.2,0xffbb60,.42);sz.add(wstrahl);
const bild=new Bild(r,stufe),tk=new Teilchen(sz),hm=himmel(sz),nb=nebel(sz,handy?16:26),bl=blaetter(sz,wenig?0:70);
baueLevel(sz);

function groesse(){const w=innerWidth,h=innerHeight;r.setPixelRatio(1);const p=dpr*guete,W=Math.max(2,Math.round(w*p)),H=Math.max(2,Math.round(h*p));r.setSize(W,H,false);bild.groesse(W,H);kam.aspect=w/h;kam.updateProjectionMatrix();tk.m.uniforms.h.value=H/(2*Math.tan(kam.fov*Math.PI/360))}
addEventListener('resize',groesse);

// Bewegliche Teile
const bauKiste=k=>{const g=new T.Group(),h=k.h,b=k.b,m=MAT.holz.clone();m.vertexColors=false;m.map=MAT.holz.map;m.color.set(0xd8a068);const e=m.clone();e.color.set(0x8a5e3c);teil(g,new T.BoxGeometry(b*.94,h*.94,2.1),m,0,h/2,0);for(const x of[-1,1])for(const y of[0,1])teil(g,new T.BoxGeometry(.13,.13,2.3),e,x*(b/2-.07),y*(h-.13)+.065,0);for(const x of[-1,1])for(const z of[-1,1])teil(g,new T.BoxGeometry(.13,h,.13),e,x*(b/2-.07),h/2,z*1.07);teil(g,new T.BoxGeometry(.1,Math.hypot(b,h)*.9,.08),e,0,h/2,1.08,0,0,Math.atan2(b,h));g.traverse(o=>o.receiveShadow=true);sz.add(g);return g};
for(const k of kisten){k.x0s=k.x;k.seq=0;k.g=bauKiste(k);k.q={kiste:k,x0:0,x1:0,y0:k.y,y1:k.y+k.h,z0:-3,z1:3};fest.push(k.q)}
const setzKiste=(k,x)=>{k.x=x;k.q.x0=x-k.b/2;k.q.x1=x+k.b/2;k.g.position.set(x,k.y,0)};kisten.forEach(k=>setzKiste(k,k.x));
for(const b of bretter){const g=b.g=new T.Group(),m=MAT.holz.clone();m.vertexColors=false;m.color.set(0xd8a068);for(let i=0;i<3;i++)teil(g,new T.BoxGeometry(.32,.1,3.5),m,-.35+i*.35,-.05,0,0,0,(i-1)*.03);g.position.set((b.x0+b.x1)/2,b.y1,0);g.traverse(o=>o.receiveShadow=true);sz.add(g);b.t=0;b.brett=true;fest.push(b)}
const tor=new T.Group();{const e=stoff(0x4a5260,.45);for(let i=0;i<9;i++)teil(tor,new T.CylinderGeometry(.05,.05,4.6,7),e,0,2.3,-1.6+i*.4);for(const y of[.5,2.3,4.1])teil(tor,new T.BoxGeometry(.08,.14,3.5),e,0,y,0);tor.position.set(86.3,0,0);sz.add(tor)}
const hb=new T.Group();{const s=gelenk(hb,0,0,0);teil(s,new T.CylinderGeometry(.035,.045,.9,8),stoff(0x8a94a0,.4),0,.45,0);teil(s,new T.SphereGeometry(.1,12,8),stoff(0xd8433a,.5),0,.95,0);hb.s=s;hb.position.set(hebel.x,hebel.y+.08,0);s.rotation.z=.6;sz.add(hb)}
const zaun=new T.Group();{const e=stoff(0x4a5260,.45);for(let i=0;i<9;i++)teil(zaun,new T.ConeGeometry(.09,2.6,6),e,0,1.3,-1.8+i*.45);zaun.position.set(ARENA[0]-.4,9,0);sz.add(zaun)}
const brGeo=(()=>{const p=[];for(let i=0;i<=26;i++){const t=i/26*Math.PI*2-Math.PI/2;p.push(new T.Vector3(Math.sin(t*2)*.19+Math.cos(t)*.13*Math.sign(Math.cos(t)||1)*(t>0&&t<Math.PI?1:-1),-Math.sin(t)*.2,Math.cos(t*2)*.03))}
  const q=[[0,-.06],[-.1,.05],[-.2,.1],[-.27,.02],[-.22,-.13],[-.08,-.2],[.08,-.2],[.22,-.13],[.27,.02],[.2,.1],[.1,.05],[0,-.06],[-.09,-.16]].map(([a,b],i)=>new T.Vector3(a,b,i<6?.02:-.02));const q2=[[0,-.06],[.09,-.16]].map(([a,b])=>new T.Vector3(a,b,0));return T.mergeGeometries([new T.TubeGeometry(new T.CatmullRomCurve3(q),50,.04,8),new T.TubeGeometry(new T.CatmullRomCurve3(q2),6,.035,8)])})();
const brMat=stoff(0xc8782f,.45);brMat.emissive.setHex(0x5a2a08);for(const b of brezeln){b.g=new T.Mesh(brGeo,brMat);b.g.castShadow=true;b.g.position.set(b.x,b.y,0);sz.add(b.g)}
const ring=new T.Mesh(new T.RingGeometry(.82,1,56),new T.MeshBasicMaterial({color:new T.Color(.6,3,3.4),transparent:true,opacity:.8,side:T.DoubleSide,depthWrite:false}));ring.rotation.x=-Math.PI/2;ring.visible=false;sz.add(ring);
const fassGeo=(()=>{const p=[];for(let i=0;i<=8;i++)p.push(new T.Vector2(.34+Math.sin(i/8*Math.PI)*.09,i/8*1.5-.75));const g=new T.LatheGeometry(p,14);g.rotateX(Math.PI/2);return g})(),fassMat=MAT.holz.clone();fassMat.vertexColors=false;fassMat.color.set(0xd89a60);const faesser=[];

const gegner=gegnerStart.map((d,i)=>{const e=new(d.t==='krabb'?Krabb:Schlaf)(d,i);sz.add(e.g);return e});
const waechter=new Waechter();sz.add(waechter.g);const boss=new Reiter();sz.add(boss.g,boss.kopf);

// ---------- Spielstand
let lage='titel',zeit=0,nummer=lager.l('figur','amelie');if(!FIGUREN[nummer])nummer='amelie';
const ich={x:1.6,y:7,z:0,vx:0,vy:0,vz:0,b:.24,H:1,dir:1,boden:true,a:'',at:0,nr:0,lampe:false,akku:1,leben:4,unv:0,duck:false,tot:false,totT:0,coy:0,puf:0,kombo:0,spr:0,sperr:0,entd:0,takt:0,hits:{},cp:0};
let puppe=null,spiel={zeit:0,brez:new Set(),tor:false,bossTot:false,endeT:0,ort:-1,spr:new Set(),tipp:-1,gesehen:new Map(),tode:0},halt=0,ruck=0,weh=0,dunkel=1,dunkelZ=0,morgen=0;
const fig=()=>FIGUREN[nummer],mitspieler=new Map(),geschosse=[];
function nimm(id){nummer=id;puppe?.raus();puppe=new Puppe(id).rein(sz);lager.s('figur',id);const f=fig();ich.H=1;ich.leben=Math.min(ich.leben,f.leben);hudNeu()}
const familie=REIHE.map((id,i)=>{const p=new Puppe(id).rein(sz);p.s={x:[24.9,25.9,28.75,29.75,30.65][i],y:7.2,z:.55+(i%2)*.3,vx:0,vy:0,vz:0,boden:true,dir:i>2?-1:1,lampe:false};return p});

const eing={mx:0,mz:0,jump:false,jumpH:false,hit:false,roll:false,duck:false,lampe:false,wechsel:false};
const tasten=new Set();
function bewege(k,dx,dz,dt){ // Körper gegen Quader; gibt berührte Wand zurück
  const b=k.b,H=k.duck||k.a==='rolle'?.62:k.H;let wand=null;const ueb=(s,x,y,z)=>!s.aus&&x+b>s.x0&&x-b<s.x1&&z+b*.8>s.z0&&z-b*.8<s.z1&&y+H>s.y0&&y<s.y1;
  if(dx){let x=k.x+dx;for(const s of fest)if(ueb(s,x,k.y,k.z)){const h=s.y1-k.y;if(h<=.3&&h>0&&!fest.some(q=>q!==s&&ueb(q,x,s.y1+.01,k.z))){k.y=s.y1;continue}wand=s;x=dx>0?s.x0-b-.001:s.x1+b+.001}k.x=x}
  if(dz){const z=klemm(k.z+dz,-TIEFE,TIEFE);if(!fest.some(s=>ueb(s,k.x,k.y,z)&&s.y1-k.y>.05))k.z=z}
  const war=k.vy;k.vy=Math.max(-19,k.vy-24*dt);let y=k.y+k.vy*dt;k.boden=false;k.auf=null;for(const s of fest)if(ueb(s,k.x,y,k.z)){if(k.vy<=0&&k.y>=s.y1-.32){y=s.y1;k.vy=0;k.boden=true;k.auf=s}else if(k.vy>0&&k.y+H<=s.y0+.2){y=s.y0-H-.001;k.vy=0}}k.y=y;k.fall=war;return wand}
const bodenUnter=(x,y)=>fest.some(s=>!s.aus&&x>s.x0&&x<s.x1&&s.y1<=y+.4&&s.y1>y-1);
const alle=()=>{const l=[ich];for(const m of mitspieler.values())l.push(m.s);return l};
const W={gegner,get spieler(){return alle()},bodenUnter,schieb:(e,dx,dz,dt)=>bewege(e,dx,dz,dt),
  naechster(e,weit,hoch=2.6){let b=null;for(const p of alle()){if(p.tot)continue;const d=Math.abs(p.x-e.x)+Math.abs(p.z-e.z)*.5;if(d<weit&&Math.abs(p.y-e.y)<hoch+(e.st==='kreis'?3:0)&&(!b||d<b.d)){b={x:p.x,y:p.y,z:p.z,vx:p.vx,d}}}return b},
  beleuchtet(e){return alle().some(p=>p.lampe&&!p.tot&&(e.x-p.x)*p.dir>-.2&&(e.x-p.x)*p.dir<(p.opa?9:7.5)&&Math.abs(e.y-p.y)<3.4)}};

const stossen=n=>{ruck=Math.max(ruck,wenig?n*.3:n)};
function schaden(n,dir,grund){if(ich.unv>0||ich.tot||ich.a==='rolle'&&ich.at<.38||lage!=='spiel')return;ich.leben-=n;weh=1;stossen(.3);ton.weh();halt=.06;ich.kombo=0;if(ich.leben<=0)return sterben(grund);ich.unv=1.3;ich.a='weh';ich.at=0;ich.vx=dir*6;ich.vy=4;hudNeu()}
function sterben(){if(ich.tot)return;ich.leben=0;ich.tot=true;ich.totT=0;ich.a='weg';ich.at=0;ich.lampe=false;spiel.tode++;hudNeu()}
function aufstehen(){let cp=CHECK[ich.cp],x=cp.x,y=cp.y;
  if(!netz.an||![...mitspieler.values()].some(m=>!m.s.tot)){zurueck(cp.x)}else if(boss.st!=='weg'&&boss.st!=='jagd'&&!spiel.bossTot){x=ARENA[0]+1.5;y=BODEN}
  Object.assign(ich,{x,y,z:0,vx:0,vy:0,vz:0,tot:false,a:'',at:0,leben:fig().leben,unv:1.5,akku:1,entd:0,duck:false});puppe.neu=true;kamHart=true;faesser.forEach(f=>sz.remove(f.g));faesser.length=0;hudNeu()}
function zurueck(x){if(!netz.chef)return;for(const e of gegner)if(e.start.x>x-4)e.neu();if(!spiel.bossTot)boss.neu();for(const k of kisten)if(!spiel.tor&&k.x>x)setzKiste(k,k.x0s)}
function neuesSpiel(cp=0,brez=[]){spiel={zeit:0,brez:new Set(brez),tor:cp>=3,bossTot:false,endeT:0,ort:-1,spr:new Set(SPRUECHE.filter(s=>s.x<CHECK[cp].x-1)),tipp:-1,gesehen:new Map(),tode:0};ich.cp=cp;ich.hits={};gegner.forEach(e=>e.neu());boss.neu();kisten.forEach(k=>{k.seq=0;setzKiste(k,k.x0s)});brezeln.forEach((b,i)=>b.g.visible=!spiel.brez.has(i));morgen=0;aufstehen();ich.unv=0;ich.dir=1}

function trefferAuf(e,n,x,y,z,schwer){const dir=ich.x<e.x?1:-1,lebte=e.st!=='tot';if(!netz.chef)ich.hits[e.id]=(ich.hits[e.id]||0)+n;e.treffer(n,e.id==='boss'?ich.dir:dir,W);ton.treffer(schwer,nummer);halt=schwer?.09:.05;stossen(schwer?.22:.1);tk.stoss(schwer?16:9,x,y,z,{f:[3,1.9,.7],v:4,s:.07,l:.4});if(e.vx!==undefined&&schwer)e.vx*=1.4;return lebte}
const ziele=()=>gegner.filter(e=>e.st!=='tot'&&Math.abs(e.x-ich.x)<14);
function hauen(){const f=fig(),weit=f.reichweite;let traf=false;
  for(const e of ziele()){const dx=(e.x-ich.x)*ich.dir,g=e.gross>1?.3:0;if(dx>-.45&&dx<weit+g&&Math.abs(e.z-ich.z)<1&&e.y-ich.y<1.35&&ich.y-e.y<1.7){trefferAuf(e,f.schaden+(ich.nr===2?1:0),e.x-ich.dir*.2,Math.min(e.y+1.1,ich.y+.9),e.z+.2,f.schaden>1||ich.nr===2);traf=true}}
  if(boss.kopfFrei&&boss.t>.8){const dx=(boss.kx-ich.x)*ich.dir;if(dx>-.6&&dx<weit+.25&&Math.abs(ich.z)<1.4&&ich.y-boss.ky<1){trefferAuf(boss,f.schaden+(ich.nr===2?1:0),boss.kx,boss.ky,.3,true);traf=true}}
  for(const q of faesser)if(!q.weg&&Math.abs(q.x-ich.x-ich.dir*.5)<weit*.8&&Math.abs(q.y-ich.y)<1.2){fassWeg(q);traf=true}
  if(!traf)ton.schwung(f.schaden>1)}
function werfen(s,f,eigen){const dir=s.dir;let vy=1.6,vz=0;if(eigen){let b=null;const zl=ziele().map(e=>({x:e.x,y:e.y+(e.gross?1.1:.3),z:e.z}));if(boss.kopfFrei)zl.push({x:boss.kx,y:boss.ky,z:0});for(const e of zl){const d=(e.x-s.x)*dir;if(d>-.2&&d<9&&Math.abs(e.y-s.y)<3.6&&(!b||d<b.d))b={...e,d}}if(b){const t=Math.max(.05,b.d/13);vy=(b.y-s.y-.75)/t+4.5*t;vz=(b.z-s.z)/t}}
  const m=f.wurf==='stein'?new T.Mesh(new T.IcosahedronGeometry(.075,0),stoff(0xb8b4ac)):new T.Mesh(new T.BoxGeometry(.24,.09,.17,3,1,3),stoff(0xf0d8a0));m.castShadow=true;sz.add(m);geschosse.push({g:m,x:s.x+dir*.35,y:s.y+.75,z:s.z,vx:dir*13,vy:klemm(vy,-8,9),vz:klemm(vz,-5,5),l:1.1,eigen,n:f.schaden+(eigen&&ich.nr===2?1:0)});ton.wurf()}
function fassWeg(q){q.weg=true;sz.remove(q.g);ton.knack();tk.stoss(14,q.x,q.y+.3,q.z,{f:[.75,.45,.22],v:4,s:.11,l:.7,g:9})}

// ---------- Schritt der Figur
const kante2={};const neu=k=>{const v=eing[k]&&!kante2[k];kante2[k]=eing[k];return v};
function schrittIch(dt){const p=ich,f=fig();p.at+=dt;p.unv=Math.max(0,p.unv-dt);p.takt-=dt;p.kombo-=dt;p.sperr-=dt;const jump=neu('jump'),hit=neu('hit'),roll=neu('roll'),lamp=neu('lampe'),wech=neu('wechsel');
  if(p.tot){p.totT+=dt;p.vx*=1-dt*5;bewege(p,p.vx*dt,0,dt);if(p.totT>.7)dunkelZ=1;if(p.totT>1.5){aufstehen();dunkelZ=0}return}
  if(p.a==='jubel'){p.vx=p.vz=0;bewege(p,0,0,dt);return}
  if(wech)wechsle();
  if(lamp&&(p.akku>.08||f.laterne)){p.lampe=!p.lampe;ton.klick()}
  if(p.lampe&&!f.laterne){p.akku-=dt*.085;if(p.akku<=0){p.akku=0;p.lampe=false;ton.klick()}}else p.akku=Math.min(1,p.akku+dt*.2);
  if(p.a==='klettern'){const k=Math.min(1,p.at/.34);p.x=misch(p.kl.x0,p.kl.x1,Math.max(0,k-.45)/.55);p.y=misch(p.kl.y0,p.kl.y1,Math.min(1,k/.75));p.vx=p.vy=p.vz=0;if(k>=1){p.a='';p.boden=true}return}
  const frei=!p.a||p.a==='schlag';let mx=eing.mx,mz=eing.mz;const l=Math.hypot(mx,mz);if(l>1){mx/=l;mz/=l}
  const eng=fest.some(s=>!s.aus&&p.x+p.b>s.x0&&p.x-p.b<s.x1&&s.y0<p.y+1.02&&s.y0>p.y+.3&&p.z+.2>s.z0&&p.z-.2<s.z1);p.duck=p.boden&&(eing.duck||eng&&p.a!=='rolle')&&p.a!=='rolle';
  if(roll&&frei&&p.takt<=0){p.a='rolle';p.at=0;p.takt=f.doppel?.55:.72;if(Math.abs(mx)>.2)p.dir=Math.sign(mx);p.rz=mz;ton.rolle();tk.stoss(6,p.x,p.y+.1,p.z,{f:[.5,.48,.5],v:1.5,s:.18,g:0,w:2,a:.35})}
  if(hit&&!p.duck&&(!p.a||p.a==='schlag'&&p.at>f.takt*.62)){p.nr=p.kombo>0?(p.nr+1)%3:0;p.a='schlag';p.at=0;p.los=false;p.kombo=f.takt+.4;let b=null;for(const e of ziele()){const d=Math.abs(e.x-p.x);if(d<2.2&&Math.abs(e.y-p.y)<2&&(!b||d<b.d))b={d,e}}if(b&&Math.abs(mx)<.3)p.dir=b.e.x>p.x?1:-1}
  if(p.a==='schlag'){const k=p.at/f.takt;if(k>.34&&!p.los){p.los=true;if(f.wurf)werfen(p,f,true);else hauen()}if(k>=1)p.a=''}
  if(p.a==='weh'&&p.at>.32)p.a='';
  let zx=mx*(p.duck?1.9:f.lauf)*(p.a==='schlag'?.55:1),zz=mz*(p.duck?1.5:f.lauf*.72);
  if(p.a==='rolle'){zx=p.dir*(p.at<.34?8.2*(f.rolle||1):4);zz=(p.rz||0)*4;p.vx=zx;if(p.at>.42)p.a=''}
  else if(p.a!=='weh'){if(p.sperr<=0){const a=p.boden?42:24;p.vx+=klemm(zx-p.vx,-a*dt,a*dt)}if(Math.abs(mx)>.15&&p.a!=='schlag'&&p.sperr<=0)p.dir=Math.sign(mx)}else p.vx*=1-dt*4;
  p.vz+=klemm(zz-p.vz,-34*dt,34*dt);
  p.coy=p.boden?.11:p.coy-dt;p.puf=jump?.13:p.puf-dt;if(p.boden)p.spr=f.doppel?1:0;
  if(p.puf>0&&p.a!=='weh'){if(p.coy>0&&!eng){p.vy=8.5;p.coy=p.puf=0;p.halt=true;p.a=p.a==='rolle'?'':p.a;ton.sprung();tk.stoss(4,p.x,p.y+.05,p.z,{f:[.5,.5,.55],v:1.2,s:.14,g:0,w:2,a:.3})}
    else if(f.wand&&p.anWand>0&&!p.boden){p.vy=8.3;p.dir=-p.wd;p.vx=-p.wd*5.4;p.sperr=.2;p.puf=0;p.halt=true;ton.sprung2();tk.stoss(6,p.x+p.wd*.2,p.y+.3,p.z,{f:[.6,.6,.7],v:1.6,s:.14,g:0,a:.4})}
    else if(p.spr>0&&!p.boden&&p.coy<=0){p.spr--;p.vy=7.9;p.puf=0;p.halt=true;ton.sprung2();tk.stoss(10,p.x,p.y,p.z,{f:[2.2,1.4,.5],v:2,s:.06,g:2})}}
  if(!eing.jumpH&&p.vy>3.2&&p.halt)p.vy-=dt*34;if(p.vy<=0)p.halt=false;
  const vx=p.vx,vor=p.boden,fv=p.vy;const w=bewege(p,p.vx*dt,p.vz*dt,dt);p.anWand=w?.14:(p.anWand||0)-dt;if(w){p.wd=Math.sign(vx)||p.dir;
    if(w.kiste&&p.boden&&Math.abs(mx)>.2){const k=w.kiste,x=klemm(k.x+p.wd*1.5*dt,k.min,k.max);if(x!==k.x){setzKiste(k,x);k.seq++;p.vx=p.wd*1.5;p.schub=.1;if(Math.random()<dt*5)ton.r(.2,{f:240,v:.08})}}
    if(!p.boden&&mx*p.wd>.2&&p.a!=='rolle'&&p.a!=='weh'){const h=w.y1-p.y;if(h>.25&&h<1.32&&p.vy<6.5&&!w.aus){const x1=p.x+p.wd*.62;if(!fest.some(s=>!s.aus&&x1+.2>s.x0&&x1-.2<s.x1&&w.y1+.05+.9>s.y0&&w.y1+.05<s.y1)){p.a='klettern';p.at=0;p.kl={x0:p.x,x1,y0:p.y,y1:w.y1+.002};p.dir=p.wd;ton.schritt('holz')}}}
    if(Math.abs(p.vx)>1&&p.a!=='klettern'&&!w.kiste)p.vx=0}
  if(p.boden&&!vor){ton.landen(-fv);p.stauch=.82;if(fv<-9){tk.stoss(8,p.x,p.y+.05,p.z,{f:[.5,.5,.55],v:2,s:.2,g:0,w:2,a:.35});stossen(.06)}}p.stauch=misch(p.stauch||1,1,Math.min(1,dt*10));
  if(p.boden&&p.a!=='rolle'){p.geh=(p.geh||0)+Math.abs(p.vx)*dt+Math.abs(p.vz)*dt;if(p.geh>(p.duck?.8:.98)){p.geh=0;if(!p.duck)ton.schritt(p.x<13?'holz':p.x<53?'holz':p.x<122?'stein':p.x>258?'stein':'erde')}}
  if(p.auf?.brett&&!p.auf.t)p.auf.t=.001;
  if(p.y<(p.x<50.7?1.5:p.x<130?-3:p.x<165?0:5.6))sterben();
  if(p.x<-2.6)p.x=-2.6;
  // Speicherpunkte
  for(let i=p.cp+1;i<CHECK.length;i++)if(p.x>CHECK[i].x&&(p.boden)){p.cp=i;if(!netz.an)lager.s('stand',{cp:i,brez:[...spiel.brez]});if(p.leben<f.leben){p.leben=f.leben;ton.heil();hudNeu()}tk.stoss(14,p.x,p.y+.4,p.z,{f:[2.4,1.7,.6],v:1.5,g:-1,l:1.2,s:.05})}
  brezeln.forEach((b,i)=>{if(!spiel.brez.has(i)&&Math.abs(b.x-p.x)<.6&&Math.abs(b.y-p.y-.5)<.85){spiel.brez.add(i);b.g.visible=false;p.leben=Math.min(f.leben,p.leben+1);ton.brezel();tk.stoss(14,b.x,b.y,0,{f:[2.6,1.5,.4],v:2.4,s:.06});hudNeu()}});
  if(!spiel.tor&&Math.abs(p.x-hebel.x)<.6&&p.y>hebel.y-.2&&p.y<hebel.y+1)torAuf();
  // Oma heilt langsam alle in ihrer Nähe
  const heiler=[...mitspieler.values()].some(m=>m.id==='oma'&&!m.s.tot&&Math.abs(m.s.x-p.x)<4)||f.heilt;if(heiler&&p.leben<f.leben&&p.unv<=0){p.heil=(p.heil||0)+dt;if(p.heil>9){p.heil=0;p.leben++;ton.heil();tk.stoss(10,p.x,p.y+.7,p.z,{f:[.7,2.4,1],v:1,g:-2,l:1});hudNeu()}}else p.heil=0}
function torAuf(){spiel.tor=true;spiel.torT=0;ton.hebel();stossen(.1)}

function wechsle(id){const i=REIHE.indexOf(nummer),belegt=[...mitspieler.values()].map(m=>m.id);let n=id;if(!n)for(let k=1;k<5;k++){const c=REIHE[(i+k)%5];if(!belegt.includes(c)){n=c;break}}if(!n||n===nummer)return;const anteil=ich.leben/fig().leben;nimm(n);ich.leben=Math.max(1,Math.round(anteil*fig().leben));ich.a='';ton.klick();tk.stoss(18,ich.x,ich.y+.6,ich.z,{f:[2,1.6,1],v:2.6,g:0,s:.07});hudNeu();if(fig().laterne===undefined&&ich.akku<=0)ich.lampe=false;sag(fig().name,FIGUREN[n].text+'.')}

// ---------- Welt
function schrittWelt(dt){const chef=netz.chef,P=alle();spiel.zeit+=dt;
  for(const e of gegner){const nah=P.some(p=>Math.abs(p.x-e.x)<24);const alt=e.lst??e.st;if(chef){if(nah||e.st==='tot')e.denk(dt,W)}else{e.t+=dt;if(e.nx!==undefined){const k=Math.min(1,dt*13);e.x+=(e.nx-e.x)*k;e.y+=(e.ny-e.y)*k;e.z+=(e.nz-e.z)*k}}
    if(!nah&&e.st!=='tot'){e.g.visible=Math.abs(e.x-kam.position.x)<32}else if(e.st!=='tot')e.g.visible=true;
    if(e.st!==alt)laut(e,alt);e.lst=e.st;if(nah||e.st==='tot')e.zeig(dt,zeit);
    if(e.st==='tot'&&e instanceof Schlaf&&e.t>.8&&e.t<1.7&&Math.random()<dt*9)tk.neu(e.x+Math.random()*.5,e.y+.6,e.z,{f:[1.6,1.6,2.2],v:.4,vy:1.2,g:-.4,l:1,s:.09});
    const h=!ich.tot&&e.trifftIch(ich);if(h)schaden(h.n,h.dir)}
  // Nachtwächter
  if(P.some(p=>p.x>80&&p.x<128)){if(chef)waechter.denk(dt);else waechter.t+=dt;waechter.zeig(dt,zeit);if(ich.x>89.6&&ich.x<119&&!ich.tot){const imL=Math.abs(ich.x-waechter.x)<1.75,vers=ich.duck&&verstecke.some(v=>Math.abs(v-ich.x)<1.15);if(imL&&!vers){if(ich.entd===0)ton.entdeckt();ich.entd+=dt/.75;if(ich.entd>=1){ich.entd=0;weh=1;ton.wumm();sag('Nachtwächter','Zu Bett, zu Bett!');sterben()}}else ich.entd=Math.max(0,ich.entd-dt*.8)}else ich.entd=0}
  // Reiter
  const alt=boss.lst??boss.st;if(chef){if(!spiel.bossTot){if(boss.st==='weg'&&P.some(p=>!p.tot&&p.x>176&&p.x<200))boss.jagdStart(Math.min(...P.filter(p=>p.x>172&&!p.tot).map(p=>p.x)));if(boss.st==='weg'&&P.some(p=>!p.tot&&p.x>267))boss.kampfStart(P.length);if(boss.st!=='weg'&&boss.st!=='jagd'&&boss.st!=='ende'&&P.every(p=>p.tot)&&P.length>1)boss.neu()}boss.denk(dt,W)}
  else{boss.t+=dt;if(boss.welle>=0)boss.welle+=dt*8;if(boss.nx!==undefined){boss.x+=(boss.nx-boss.x)*Math.min(1,dt*13);boss.z+=(boss.nz-boss.z)*Math.min(1,dt*13)}}
  if(boss.st!==alt){if(['steig','jagd','warte'].includes(boss.st))ton.wiehern();if(boss.st==='wurf')ton.feuer();if(boss.st==='schmerz'||boss.st==='ende'){ton.wumm();stossen(.4);halt=.14}if(boss.st==='ende')spiel.bossTot=true}boss.lst=boss.st;boss.zeig(dt,zeit);
  if((boss.st==='jagd'||boss.st==='ritt')){boss.hf=(boss.hf||0)+dt;if(boss.hf>.12){boss.hf=0;const d=Math.abs(boss.x-ich.x);ton.huf(klemm(1.4-d/16,.12,1));if(d<8)stossen(.05);tk.stoss(5,boss.x-boss.dir*.6,BODEN+.1,boss.z,{f:[.42,.38,.36],v:2,s:.3,g:0,w:2,a:.4})}}
  if(boss.g.visible){const s=boss.s.getWorldPosition(new T.Vector3());if(Math.random()<dt*40)tk.neu(s.x,s.y+.8,s.z,{f:[.4,2,2.4],v:.5,vy:1.7,g:-1,l:.6,s:.16});const k=boss.kopf.position;if(Math.random()<dt*24)tk.neu(k.x,k.y+.3,k.z,{f:[.4,2,2.4],v:.4,vy:1.2,g:-1,l:.5,s:.1})}
  if(boss.welle>0&&!boss.wt){boss.wt=true;ton.feuer()}if(boss.welle<=0)boss.wt=false;ring.visible=boss.welle>.05;if(ring.visible){ring.scale.setScalar(boss.welle);ring.position.set(boss.kx,BODEN+.09,0);ring.material.opacity=klemm(1.3-boss.welle/8,.1,.9)}
  {const h=!ich.tot&&boss.trifftIch(ich);if(h)schaden(h.n,h.dir)}
  bewegt.zu1.aus=['weg','jagd','ende'].includes(boss.st)||ich.x<ARENA[0]+.3;zaun.position.y+=((bewegt.zu1.aus?6.2:9)-zaun.position.y)*Math.min(1,dt*6);
  if(spiel.bossTot){spiel.endeT+=dt;morgen=Math.min(1,morgen+dt*.13);if(spiel.endeT>1.2&&!ich.tot&&ich.a!=='jubel'&&ich.boden){ich.a='jubel';ich.lampe=false}if(spiel.endeT>4.5&&lage==='spiel')geschichte(ENDE,schluss)}
  // Tor
  bewegt.tor.aus=spiel.tor;tor.position.y+=((spiel.tor?4.4:0)-tor.position.y)*Math.min(1,dt*1.6);hb.s.rotation.z+=((spiel.tor?-.7:.6)-hb.s.rotation.z)*Math.min(1,dt*8);
  // Bretter
  for(const b of bretter){if(b.t>0){b.t+=dt;if(b.t>.62&&!b.aus){b.aus=true;ton.knack()}b.g.position.x=(b.x0+b.x1)/2+(b.aus?0:Math.sin(b.t*60)*.025);b.g.position.y=b.y1-(b.aus?(b.t-.62)**2*9:0);b.g.visible=b.t<2;if(b.t>3.4){b.t=0;b.aus=false;b.g.visible=true;b.g.position.y=b.y1}}}
  // Fässer im Weinberg (nur für die eigene Figur)
  spiel.fz=(spiel.fz||0)+dt;if(spiel.fz>3.6&&!ich.tot&&!gegner.some(e=>e.kp&&!['schlaf','tot'].includes(e.st)&&Math.abs(e.x-ich.x)<5)){for(const[a,b,x,y]of[[123.5,134.5,136.4,2.7],[141.6,149.5,151,5.4],[155.7,158.4,166,8]])if(ich.x>a&&ich.x<b){spiel.fz=0;const g=new T.Mesh(fassGeo,fassMat);g.castShadow=g.receiveShadow=true;sz.add(g);faesser.push({g,x,y:y+1.1,z:-3.4,vy:0,b:.3,H:.8,l:9});ton.r(.5,{f:180,v:.16})}}
  for(const q of faesser){if(q.weg)continue;q.l-=dt;q.z=Math.min(0,q.z+dt*4);if(q.z>-1.8||1){const z=q.z;q.z=0;bewege(q,-(z<-.5?.8:3.5)*dt,0,dt);q.z=z;if(q.boden&&q.fall<-3)q.vy=-q.fall*.32}q.g.position.set(q.x,q.y+.4,q.z);q.g.rotation.z+=dt*8;if(!ich.tot&&q.z>-1&&Math.abs(q.x-ich.x)<.55&&Math.abs(q.y+.4-ich.y-.4)<.72&&ich.unv<=0&&ich.a!=='rolle'){schaden(1,-1);fassWeg(q)}else if(q.l<0||q.y<-3||q.x<122.8)fassWeg(q)}for(let i=faesser.length;i--;)if(faesser[i].weg)faesser.splice(i,1);
  // Geschosse
  for(const g of geschosse){g.l-=dt;g.vy-=9*dt;g.x+=g.vx*dt;g.y+=g.vy*dt;g.z+=g.vz*dt;g.g.position.set(g.x,g.y,g.z);g.g.rotation.z-=dt*14;if(g.eigen){for(const e of ziele())if(Math.abs(e.x-g.x)<.5&&Math.abs(e.z-g.z)<.6&&g.y>e.y-.25&&g.y<e.y+(e.H||1)*(e.gross||1)+.2){trefferAuf(e,g.n,g.x,g.y,g.z,g.n>1);g.l=0;break}if(g.l>0&&boss.kopfFrei&&boss.t>.8&&Math.hypot(boss.kx-g.x,boss.ky-g.y)<.62){trefferAuf(boss,g.n,g.x,g.y,.3,true);g.l=0}}
    if(g.l>0&&fest.some(s=>!s.aus&&g.x>s.x0&&g.x<s.x1&&g.y>s.y0&&g.y<s.y1)){g.l=0;tk.stoss(5,g.x,g.y,g.z,{f:[.7,.65,.6],v:2,s:.07})}if(g.l<=0)sz.remove(g.g)}for(let i=geschosse.length;i--;)if(geschosse[i].l<=0)geschosse.splice(i,1)}
function laut(e,alt){const d=Math.abs(e.x-ich.x);if(d>15)return;if(e instanceof Krabb){if(e.st==='kreis'&&alt==='sitz'||e.st==='sturz')ton.kraechz();if(e.st==='fall')ton.kraechz();if(e.st==='tot')tk.stoss(16,e.x,e.y+.3,e.z,{f:[.16,.18,.3],v:3,s:.13,g:2,l:1})}
  else{if(e.st==='wach')ton.gaehn();if(e.st==='aus')ton.aushol();if(e.st==='zu')ton.schwung(true);if(e.st==='tot'){ton.namen();sag(e.name,RUFE[e.i%RUFE.length]);tk.stoss(22,e.x,e.y+1.2,e.z,{f:[2.4,1.9,.9],v:2.6,g:-.6,l:1.3,s:.06})}}}

// ---------- Mehrspieler
netz.neu=()=>{for(const[id,m]of mitspieler)if(!netz.andere.get(id)?.sp){m.p.raus();mitspieler.delete(id)}
  for(const[id,s]of netz.andere){if(!s.sp||!Array.isArray(s.p)||!FIGUREN[s.f])continue;let m=mitspieler.get(id);if(m&&m.id!==s.f){m.p.raus();mitspieler.delete(id);m=null}if(!m){m={id:s.f,p:new Puppe(s.f).rein(sz),s:{x:+s.p[0]||0,y:+s.p[1]||0,z:+s.p[2]||0,at:0,dir:1}};mitspieler.set(id,m)}const q=m.s,v=s.p.map(Number);Object.assign(q,{tx:v[0],ty:v[1],tz:v[2],vx:v[3]||0,vy:v[4]||0,vz:v[5]||0,dir:v[6]<0?-1:1,boden:!!(v[7]&1),duck:!!(v[7]&2),lampe:!!(v[7]&4),tot:!!(v[7]&8),opa:s.f==='opa',nr:v[8]||0});const a=typeof s.a==='string'?s.a:'';if(a!==q.a||s.n!==q.n){q.a=a;q.at=0;q.n=s.n;if(a==='schlag'&&FIGUREN[s.f].wurf)q.wurf=true}
    const ges=spiel.gesehen.get(id)||{};if(s.h)for(const[k,n]of Object.entries(s.h)){const d=n-(ges[k]||0);if(d>0&&d<40&&netz.chef){const e=k==='boss'?boss:gegner.find(g=>g.id===k);e?.treffer(d,q.dir,W)}ges[k]=n}spiel.gesehen.set(id,ges);
    if(s.tor&&!spiel.tor&&lage==='spiel')torAuf();if(s.k)for(const k of kisten){const w=s.k[k.id];if(w&&w[1]>k.seq){k.seq=w[1];setzKiste(k,klemm(+w[0]||k.x,k.min,k.max))}}}
  if(!netz.chef){const w=netz.chefStand();if(w&&w.nr!==spiel.wnr){spiel.wnr=w.nr;const da=new Set();for(const d of w.g||[]){gegner[d[0]]?.setzDaten(d);da.add(d[0])}for(const i of w.tt||[])if(!da.has(i)&&gegner[i]&&gegner[i].st!=='tot'){gegner[i].hp=0;gegner[i].setz('tot');gegner[i].t=5}if(w.b)boss.setzDaten(w.b);if(Math.abs(w.wt-waechter.t)>.12)waechter.t=w.wt;if(w.bt)spiel.bossTot=true}}
  raumListe()};
netz.ab=t=>{sag('Raum',t);raumMeldung(t);raumZeig()};
let sendeT=0,wnr=0,an=0,letzteA='';
function senden(dt){netz.spielt=['spiel','pause','text2'].includes(lage);sendeT+=dt;if(!netz.an||sendeT<.05)return;sendeT=0;const p=ich;if(p.a!==letzteA||p.a==='schlag'&&p.at<.06&&p.schlagZ!==p.nr){an++;letzteA=p.a}p.schlagZ=p.a==='schlag'?p.nr:-1;const r2=v=>Math.round(v*100)/100;const s={f:nummer,p:[r2(p.x),r2(p.y),r2(p.z),r2(p.vx),r2(p.vy),r2(p.vz),p.dir,(p.boden?1:0)|(p.duck?2:0)|(p.lampe?4:0)|(p.tot?8:0),p.nr],a:p.a,n:an,h:ich.hits,tor:spiel.tor?1:0,k:Object.fromEntries(kisten.filter(k=>k.seq).map(k=>[k.id,[r2(k.x),k.seq]]))};
  if(netz.spielt&&netz.chef){const P=alle();s.w={nr:++wnr,g:gegner.filter(e=>P.some(q=>Math.abs(q.x-e.x)<26)&&!(e.st==='tot'&&e.t>3)).map(e=>e.daten()),tt:gegner.filter(e=>e.st==='tot').map(e=>e.i),b:boss.daten(),wt:r2(waechter.t),bt:spiel.bossTot?1:0}}netz.schick(s)}
function zeigMit(dt){for(const m of mitspieler.values()){const q=m.s,k=Math.min(1,dt*12);if(Math.abs(q.tx-q.x)>4||Math.abs(q.ty-q.y)>4){q.x=q.tx;q.y=q.ty;q.z=q.tz;m.p.neu=true}q.x+=(q.tx-q.x)*k+q.vx*dt*.5;q.y+=(q.ty-q.y)*Math.min(1,dt*16);q.z+=(q.tz-q.z)*k;q.at+=dt;if(q.wurf&&q.at>.12){q.wurf=false;werfen(q,FIGUREN[m.id],false)}m.p.zeig(q,dt,zeit)}}

// ---------- Kamera, Licht, Stimmung
let kamHart=true;const kp=new T.Vector3(),kz=new T.Vector3();
const tab=(t,x)=>{let i=0;while(i<t.length-2&&x>t[i+1][0])i++;const a=t[i],b=t[i+1],k=klemm((x-a[0])/(b[0]-a[0]),0,1);return[a,b,k*k*(3-2*k)]};
const fa=new T.Color(),fb=new T.Color(),MORGEN=new T.Color(0xe8a878),v3=new T.Vector3(),v4=new T.Vector3(),xA=new T.Vector3(1,0,0);let schwanken=0;
function kamera(dt){const titel=lage!=='spiel'&&lage!=='text2'&&lage!=='pause'&&lage!=='ende';let tx,ty,tz,lx,ly,lz;const hoch=kam.aspect<1?klemm(1.05/kam.aspect,1,2.1):1;
  if(titel){const s=Math.sin(zeit*.12);const auf=lage==='wahl'||lage==='raum'||lage==='text'?1:0;tx=27.5+s*1.1;ty=8.75;tz=9.2*(kam.aspect<1?2.15:1);lx=27.5+s*.4;ly=kam.aspect<1?9:8.75;lz=0}
  else{const[a,b,k]=tab(KAMERA,ich.x),d=misch(a[1],b[1],k)*hoch,h=misch(a[2],b[2],k),bl=misch(a[3],b[3],k);let vor=ich.dir*.9+ich.vx*.16;let mitte=ich.x;if(boss.st==='jagd'&&ich.x>172)vor=1.1-klemm((ich.x-boss.x)*.12,0,1.3);if(ich.x>ARENA[0]-1&&!['weg','jagd'].includes(boss.st)){mitte=misch(ich.x,klemm(boss.st==='blind'?boss.kx:boss.x,ich.x-8,ich.x+8),.34);vor=0}
    kam.gy??=ich.y;const gy=ich.boden||ich.y<kam.gy||ich.a==='klettern'?ich.y:Math.max(kam.gy,ich.y-1.5);kam.gy+=(gy-kam.gy)*Math.min(1,dt*(ich.y<kam.gy-1?9:4));if(kamHart)kam.gy=ich.y;
    lx=klemm(mitte+vor,2.2,284);ly=kam.gy+bl;lz=ich.z*.3-.3;tx=lx-.5;ty=kam.gy+h;tz=d+ich.z*.3;if(spiel.bossTot&&spiel.endeT>.5){tz+=2;ty+=.4}}
  const f=kamHart?1:1-Math.exp(-dt*(titel?2:5));kp.lerp(v3.set(tx,ty,tz),f);kz.lerp(v4.set(lx,ly,lz),f);kamHart=false;kam.position.copy(kp);ruck=Math.max(0,ruck-dt*1.3);if(ruck>0){kam.position.x+=(Math.random()-.5)*ruck*.5;kam.position.y+=(Math.random()-.5)*ruck*.5}if(!wenig){kam.position.x+=Math.sin(zeit*.5)*.05;kam.position.y+=Math.sin(zeit*.7)*.04}kam.lookAt(kz);bild.ende.uniforms.fokus.value=kp.z-(titel?0:ich.z)}
function licht(dt){const x=kz.x,[a,b,k]=tab(STIMMUNG,x);fa.setHex(a[1]).lerp(fb.setHex(b[1]),k).lerp(MORGEN,morgen*.75);sz.fog.color.copy(fa);sz.fog.density=misch(a[2],b[2],k);mond.intensity=misch(a[3],b[3],k)*(1+morgen*.6);mond.color.setHex(0xa9bcff).lerp(fb.setHex(0xffb070),morgen);umg.intensity=misch(a[4],b[4],k)*(1+morgen*.5);
  const sx=Math.round(x*4)/4;mond.position.set(sx-7,kz.y+15,12);mond.target.position.set(sx,kz.y-.5,-2);kante.position.set(x+4,kz.y+7,-12);kante.target.position.set(x,kz.y,0);
  hm.position.copy(kam.position);const hu=hm.material.uniforms;hu.zeit.value=zeit;hu.f.value.copy(fa);hu.morgen.value=morgen;nb.material.uniforms.zeit.value=bl.material.uniforms.zeit.value=zeit;for(const o of[nb,bl]){o.material.uniforms.mx.value=x;o.material.uniforms.my.value=lage==='spiel'?misch(o.material.uniforms.my.value,kz.y-1,.05):kz.y-1.6}nb.material.uniforms.f.value.copy(fa);bl.material.uniforms.st.value=x<13?0:1;nb.visible=x>14;
  const nah=lampen.map(l=>[Math.abs(l.x-x)+Math.abs(l.y-kz.y)*.5,l]).filter(l=>l[0]<20).sort((p,q)=>p[0]-q[0]).slice(0,LP.length).map(l=>l[1]);for(const l of LP)if(l.ziel&&!nah.includes(l.ziel)){l.k-=dt*4;if(l.k<=0){l.ziel=null;l.k=0}}else if(l.ziel)l.k=Math.min(1,l.k+dt*3);
  for(const n of nah)if(!LP.some(l=>l.ziel===n)){const f=LP.find(l=>!l.ziel);if(f){f.ziel=n;f.k=kam.neuL?1:0;f.position.set(n.x,n.y,n.z);f.color.copy(n.farbe);f.distance=n.weite}}for(const l of LP)l.intensity=l.ziel?l.ziel.kraft*l.k*(1-l.ziel.flacker*(.5+.5*Math.sin(zeit*11+l.ziel.p)*Math.sin(zeit*7.3+l.ziel.p*2))):0;
  const an=lage!=='titel'&&ich.lampe&&!ich.tot&&ich.a!=='rolle'&&puppe;strahl.visible=!!an;if(an){const f=fig(),h=puppe.aL[2].getWorldPosition(v3);let zy=ich.y+.45,zd=5,zzz=ich.z;let bs=9;for(const e of ziele()){const d=(e.x-ich.x)*ich.dir;if(d>.5&&d<bs&&Math.abs(e.y-ich.y)<3.5){bs=d;zd=d;zy=e.y+(e.gross?1.2:.25);zzz=e.z}}v4.set(ich.x+ich.dir*zd,zy,zzz);spot.zz??=v4.clone();spot.zz.lerp(v4,Math.min(1,dt*9));if((spot.zz.x-ich.x)*ich.dir<.4)spot.zz.copy(v4);spot.position.copy(h);spot.position.x+=ich.dir*.1;spot.target.position.copy(spot.zz);spot.angle=f.laterne?.6:.36;spot.intensity=(f.laterne?48:62)*(ich.akku<.15&&!f.laterne?.6+.4*Math.sin(zeit*40):1);strahl.position.copy(spot.position);strahl.quaternion.setFromUnitVectors(xA,v4.copy(spot.zz).sub(h).normalize());strahl.scale.set(1,f.laterne?1.6:1,f.laterne?1.6:1);strahl.material.uniforms.zeit.value=zeit}else spot.intensity=0;
  const w=x>78&&x<130;waechter.g.visible=wstrahl.visible=w;wspot.intensity=0;if(w){waechter.g.updateMatrixWorld(true);waechter.lat.getWorldPosition(v3);wspot.position.copy(v3);wspot.target.position.set(waechter.x,.2,0);wspot.intensity=170*(ich.entd>0?1.6:1);wspot.color.setHex(ich.entd>0?0xff7040:0xffb85a);wstrahl.position.copy(v3);v4.set(waechter.x,.2,0).sub(v3);const l=v4.length();wstrahl.scale.set(l*1.35/9,l*1.35/9,l*1.35/9);wstrahl.quaternion.setFromUnitVectors(xA,v4.normalize());wstrahl.material.uniforms.zeit.value=zeit;wstrahl.material.uniforms.f.value.copy(wspot.color)}
  kopfLicht.intensity=boss.g.visible?20+Math.sin(zeit*13)*4:0;kopfLicht.position.copy(boss.kopf.position);kopfLicht.position.z+=.5;brezeln.forEach((b,i)=>{b.g.rotation.y=Math.sin(zeit*1.6+i)*.7;b.g.position.y=b.y+Math.sin(zeit*2+i)*.06})}

// ---------- Anzeige
function hudNeu(){const f=fig();$('#ich img').src=portraits[nummer];$('#ich b').textContent=f.name;const h=$('#herz');h.replaceChildren();for(let i=0;i<f.leben;i++){const e=document.createElement(i<ich.leben?'b':'s');e.textContent='♥';e.style.fontWeight=400;h.append(e)}$('#brez').textContent=`${spiel.brez.size} / ${brezeln.length} Brezeln`}
let sagT=0,ortT=0;function sag(wer,t){const e=$('#spruch');e.textContent=`${wer}: ${t}`;e.classList.add('an');sagT=Math.max(2.4,t.length*.062)}
function hud(dt){sagT-=dt;if(sagT<=0)$('#spruch').classList.remove('an');ortT-=dt;if(ortT<=0)$('#ort').classList.remove('an');$('#akku u').style.width=(fig().laterne?100:ich.akku*100)+'%';
  let o=0;ORT.forEach((q,i)=>{if(ich.x>=q[0])o=i});if(o!==spiel.ort){if(o>spiel.ort){$('#ort').textContent=ORT[o][1];$('#ort').classList.add('an');ortT=2.6;if(o===3)ton.glocke()}spiel.ort=o}
  const t=hinweise.findIndex(h=>ich.x>h.x&&ich.x<h.x+h.b+(h.x<0?3:0));if(t!==spiel.tipp){spiel.tipp=t;if(t>=0)$('#tipp').textContent=document.body.classList.contains('tp')?hinweise[t].tp:hinweise[t].pc;$('#tipp').classList.toggle('an',t>=0)}
  for(const s of SPRUECHE)if(!spiel.spr.has(s)&&ich.x>s.x){spiel.spr.add(s);sag(fig().name,s[nummer]||s.alle)}
  const b=!['weg','jagd'].includes(boss.st)&&!spiel.bossTot;$('#boss').hidden=!b;if(b){$('#boss b').textContent=BOSS;$('#boss i').style.width=((2-boss.ph)*boss.max+boss.hp)/(3*boss.max)*100+'%'}}
const zeigScr=id=>{$$('.scr').forEach(s=>s.classList.toggle('an',s.id===id))};
function geh(id){lage=id;zeigScr(id);$('#hud').hidden=$('#touch').hidden=true;if(id==='titel'||id==='wahl'||id==='raum'){familie.forEach(p=>{p.g.visible=p.band.visible=true});puppe&&(puppe.g.visible=puppe.band.visible=false);const s=lager.l('stand',null);$('#weiter').hidden=!(s?.cp>0&&CHECK[s.cp])}if(id==='wahl')wahlNeu();if(id==='raum')raumZeig()}
function los(){lage='spiel';zeigScr('');$('#hud').hidden=false;$('#touch').hidden=!document.body.classList.contains('tp');for(const p of familie){p.g.visible=p.band.visible=false}if(puppe)puppe.g.visible=puppe.band.visible=true;hudNeu();for(const k in eing)eing[k]=typeof eing[k]==='number'?0:false;tasten.clear()}
let kapStart=0;
function wahlNeu(){const belegt=[...netz.andere.values()].map(s=>s.f);if(belegt.includes(nummer))nummer=REIHE.find(r=>!belegt.includes(r));$('#figs').replaceChildren(...REIHE.map(id=>{const b=document.createElement('button'),i=new Image;i.src=portraits[id];i.alt='';b.append(i,FIGUREN[id].name);b.className=id===nummer?'an':'';b.disabled=belegt.includes(id);b.setAttribute('aria-pressed',id===nummer);b.onclick=()=>{nummer=id;ton.klick();wahlNeu()};return b}));$('#ftext').textContent=FIGUREN[nummer].text}
function geschichte(texte,fertig,vor=false){lage=vor?'text':'text2';let i=0;zeigScr('text');$('#hud').hidden=$('#touch').hidden=true;const z=()=>{$('#tx').textContent=texte[i];$('#tu').hidden=!vor};z();$('#tw').onclick=()=>{ton.klick();if(++i<texte.length)z();else fertig()};$('#tu').onclick=fertig}
function schluss(){geh('ende');const m=Math.floor(spiel.zeit/60),s=Math.floor(spiel.zeit%60);$('#est').textContent=`Zeit ${m}:${String(s).padStart(2,'0')}. ${spiel.brez.size} von ${brezeln.length} Brezeln gefunden, ${spiel.tode} Mal wieder aufgewacht.`;lager.s('stand',null)}
function starten(){nimm(nummer);netz.seit=Date.now();let cp=0,br=[];if(kapStart==='weiter'){const s=lager.l('stand',null);if(s){cp=s.cp;br=s.brez||[]}}
  if(netz.an){for(const m of mitspieler.values())if(!m.s.tot){let c=0;CHECK.forEach((k,i)=>{if((m.s.tx??m.s.x)>k.x)c=i});cp=Math.max(cp,c)}}neuesSpiel(cp,br);if(cp||netz.andere.size&&cp)los();else geschichte(VORSPANN,los,true)}
$$('[data-zu]').forEach(b=>b.onclick=()=>{ton.start();ton.klick();if(b.id==='rz')netz.weg();geh(b.dataset.zu)});$$('[data-los]').forEach(b=>b.onclick=()=>{ton.start();ton.klick();netz.weg();kapStart=b.dataset.los;geh('wahl')});$('#start').onclick=()=>{ton.start();starten()};
const raumMeldung=t=>$('#rm').textContent=t;function raumZeig(){$('#r0').hidden=netz.an;$('#r1').hidden=!netz.an;$('#rc').textContent=netz.code;raumListe()}function raumListe(){const n=netz.andere.size;$('#wer').textContent=n?`${n+1} von 3 sind da.`:'Noch ist niemand da. Ihr könnt auch später dazukommen.';if(lage==='wahl')wahlNeu()}
const raumTun=async(k,f)=>{ton.start();raumMeldung('Verbinde …');k.disabled=true;try{await f();raumMeldung('');kapStart='allein'}catch(e){raumMeldung(e.message)}k.disabled=false;raumZeig()};
$('#auf').onclick=e=>raumTun(e.target,()=>netz.auf());$('#rein').onclick=e=>raumTun(e.target,()=>netz.rein($('#code').value));$('#code').onkeydown=e=>{if(e.key==='Enter')$('#rein').click()};
function pause(){if(lage!=='spiel')return;lage='pause';zeigScr('pause');$('#pcode').textContent=netz.an?`Raumcode ${netz.code}. Die anderen spielen weiter.`:''}
$('#pz').onclick=pause;$('#pw').onclick=los;$('#pc').onclick=()=>{los();ich.a='';sterben();ich.totT=.7};$('#ton').onclick=e=>{ton.schalter(!ton.an);e.target.textContent=ton.an?'Ton ausschalten':'Ton einschalten';lager.s('ton',ton.an)};$('#pe').onclick=$('#et').onclick=()=>{netz.weg();morgen=0;kamHart=true;geh('titel')};$('#en').onclick=()=>{kapStart='allein';morgen=0;geh('wahl')};$('#ich').onclick=()=>{eing.wechsel=true;setTimeout(()=>eing.wechsel=false,60)};
if(lager.l('ton',true)===false){ton.schalter(false);$('#ton').textContent='Ton einschalten'}

// ---------- Eingabe
const TA={Space:'jump',KeyJ:'hit',KeyK:'roll',ShiftLeft:'roll',ShiftRight:'roll',KeyC:'duck',ControlLeft:'duck',KeyF:'lampe',Tab:'wechsel',KeyQ:'wechsel'};
addEventListener('keydown',e=>{if(e.target.tagName==='INPUT')return;if(lage==='spiel'){if(TA[e.code]||e.code.startsWith('Arrow'))e.preventDefault();if(document.body.classList.contains('tp')&&!e.repeat){document.body.classList.remove('tp');$('#touch').hidden=true;spiel.tipp=-2}if(e.code==='Escape'||e.code==='KeyP')return pause()}else if(lage==='pause'&&e.code==='Escape')return los();tasten.add(e.code)});addEventListener('keyup',e=>tasten.delete(e.code));addEventListener('blur',()=>{tasten.clear();maus=false});
let maus=false;const cv=$('#bild');cv.addEventListener('pointerdown',e=>{ton.start();if(e.pointerType==='mouse'){if(e.button===0)maus=true;return}if(lage!=='spiel')return;tpAn();if(e.clientX<innerWidth*.5&&stick.id==null){stick.id=e.pointerId;const h=58;stick.x=klemm(e.clientX,h,innerWidth/2);stick.y=klemm(e.clientY,h,innerHeight-h);const s=$('#stick');s.style.left=stick.x-h+'px';s.style.top=stick.y-h+'px';s.style.bottom='auto';cv.setPointerCapture(e.pointerId);stickZug(e)}});
const stick={id:null,x:0,y:0,mx:0,mz:0},stickZug=e=>{let x=e.clientX-stick.x,y=e.clientY-stick.y;const l=Math.hypot(x,y),m=44;if(l>m){x*=m/l;y*=m/l}$('#stick i').style.transform=`translate(${x}px,${y}px)`;stick.mx=Math.abs(x)<9?0:klemm(x/30,-1,1);stick.mz=Math.abs(y)<16?0:klemm(y/38,-1,1);if(Math.abs(x)>Math.abs(y)*1.7)stick.mz=0};
cv.addEventListener('pointermove',e=>{if(e.pointerId===stick.id)stickZug(e)});const ende=e=>{if(e.pointerType==='mouse')maus=false;if(e.pointerId===stick.id){stick.id=null;stick.mx=stick.mz=0;$('#stick i').style.transform='';$('#stick').removeAttribute('style')}};addEventListener('pointerup',ende);addEventListener('pointercancel',ende);
const tKn=new Set();$$('#touch button').forEach(b=>{const k=b.dataset.t,auf=()=>{tKn.delete(k);b.classList.remove('an')};b.addEventListener('pointerdown',e=>{e.preventDefault();ton.start();tKn.add(k);b.classList.add('an');b.setPointerCapture(e.pointerId)});b.addEventListener('pointerup',auf);b.addEventListener('pointercancel',auf);b.addEventListener('lostpointercapture',auf)});
for(const k of['touchstart','touchmove','gesturestart','dblclick','contextmenu'])document.addEventListener(k,e=>{if(lage==='spiel'&&!e.target.closest?.('#hud button'))e.preventDefault()},{passive:false});
function tpAn(){if(!document.body.classList.contains('tp')){document.body.classList.add('tp');spiel.tipp=-2}if(lage==='spiel')$('#touch').hidden=false}if(handy)document.body.classList.add('tp');
let knopfAlt=false;function lies(){if(eing.fest)return;const t=k=>tasten.has(k);eing.mx=(t('KeyD')||t('ArrowRight')?1:0)-(t('KeyA')||t('ArrowLeft')?1:0)+stick.mx;eing.mz=(t('KeyS')||t('ArrowDown')?1:0)-(t('KeyW')||t('ArrowUp')?1:0)+stick.mz;const an={jump:tKn.has('jump'),hit:maus||tKn.has('hit'),roll:tKn.has('roll'),duck:tKn.has('duck'),lampe:tKn.has('lampe'),wechsel:false};for(const k in TA)if(tasten.has(k))an[TA[k]]=true;
  const g=navigator.getGamepads?.()[0];if(g){const a=i=>g.buttons[i]?.pressed,x=g.axes[0]||0,y=g.axes[1]||0;if(Math.abs(x)>.2)eing.mx+=x;if(Math.abs(y)>.25)eing.mz+=y;if(a(14))eing.mx--;if(a(15))eing.mx++;if(a(12))eing.mz--;if(a(13))eing.mz++;an.jump||=a(0);an.hit||=a(2)||a(7);an.roll||=a(1)||a(5);an.duck||=a(6)||a(10);an.lampe||=a(3)||a(4);an.wechsel||=a(8);const p=a(9);if(p&&!knopfAlt){lage==='spiel'?pause():lage==='pause'&&los()}knopfAlt=p}
  eing.mx=klemm(eing.mx,-1,1);eing.mz=klemm(eing.mz,-1,1);const w=eing.wechsel;Object.assign(eing,an);eing.wechsel=an.wechsel||w&&!tasten.size;eing.jumpH=an.jump}

// ---------- Hauptschleife
function schritt(dt){zeit+=dt;if(lage==='spiel'||(netz.an&&['pause','text2'].includes(lage))){if(lage!=='spiel'){eing.mx=eing.mz=0;eing.jump=eing.hit=eing.roll=false}if(halt>0){halt-=dt;return}schrittIch(dt);schrittWelt(dt)}else if(lage==='text2'||lage==='ende'){boss.t+=dt;boss.zeig(dt,zeit);morgen=Math.min(1,morgen+dt*.13)}}
function anzeigen(dt){if(lage==='spiel'||lage==='text2'||lage==='pause'||lage==='ende'){if(puppe){puppe.zeig(ich,dt,zeit)}zeigMit(dt)}else familie.forEach((p,i)=>{p.zeig(p.s,dt,zeit+i*1.7);p.g.rotation.y=i>1?-2.05:-1});if(lage==='spiel')hud(dt);senden(dt);tk.lauf(dt);kamera(dt);licht(dt);weh=Math.max(0,weh-dt*1.8);dunkel+=(dunkelZ-dunkel)*Math.min(1,dt*7);const e=bild.ende.uniforms;e.zeit.value=zeit%60;e.weh.value=Math.max(weh,ich.entd*.7);e.schwarz.value=dunkel;
  let m=ich.x<14?'kammer':'still';if(lage==='spiel'){if(ich.x>89&&ich.x<119)m='schleich';if(gegner.some(g=>!['schlaf','sitz','tot'].includes(g.st)&&Math.abs(g.x-ich.x)<11))m='kampf';if(boss.st==='jagd')m='jagd';else if(!['weg','ende'].includes(boss.st))m='boss';if(spiel.bossTot)m='ende'}else if(lage==='ende'||lage==='text2')m='ende';ton.lauf(m)}
let alt=0,rest=0,mess=0,mz=0;function lauf(t){if(!window.__halt)requestAnimationFrame(lauf);let dt=Math.min(.1,(t-alt)/1000||0);alt=t;lies();rest+=dt;let n=0;while(rest>=1/60&&n++<5){schritt(1/60);rest-=1/60}if(n>=5)rest=0;anzeigen(dt||.001);bild.male(sz,kam);
  // Auflösung passt sich dem Gerät an
  mess+=dt;if(++mz===50){const f=mess/50;if(f>1/44&&guete>.5){guete=Math.max(.5,guete-.12);groesse()}else if(f<1/57&&guete<1&&!lauf.fest){guete=Math.min(1,guete+.06);lauf.fest=guete>=1;groesse()}mess=mz=0}}
document.addEventListener('visibilitychange',()=>{ton.ruhe(document.hidden);if(document.hidden&&!netz.an)pause();if(!document.hidden&&netz.an){netz.seit=Date.now();netz.hort=performance.now()}});
groesse();const hot=window.claude?.hot,vorher=hot?.data;hot?.snapshot?.(()=>({cp:lage==='spiel'?ich.cp:-1,f:nummer,b:[...spiel.brez]}));
geh('titel');dunkelZ=0;netz.pruef();const beginn=d=>{if(d?.cp>=0&&FIGUREN[d.f]&&lage==='titel'){nimm(d.f);neuesSpiel(d.cp,d.b);los()}};hot?.ready?hot.ready(beginn):beginn(vorher);
kam.neuL=true;kamera(.1);licht(.1);r.compile(sz,kam);window.ZELL_LAEUFT=true;const ld=$('#laden');ld.style.opacity=0;setTimeout(()=>ld.remove(),650);
if(location.hash==='#test')window.__z={ich,eing,boss,gegner,waechter,netz,mitspieler,spiel:()=>spiel,schritt,anzeigen,male:()=>bild.male(sz,kam),los,nimm,neuesSpiel,geh,kamHart:()=>kamHart=true,lage:()=>lage,r,wechsle,starten,kisten,CHECK,fest,guete:v=>{dpr=v;groesse()}};
if(!window.__halt)requestAnimationFrame(lauf);
