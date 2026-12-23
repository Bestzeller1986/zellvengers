// Die fünf Zellers: Aussehen, Fähigkeiten und Bewegung.
import * as T from '../vendor/three.min.js';
import {stoff} from './stoff.js';

export const FIGUREN={
  amelie:{name:'Amelie',text:'Doppelsprung, Wandsprung und weite Rolle',lauf:5.2,wand:true,rolle:1.25,leben:4,schaden:1,reichweite:1.35,takt:.3,doppel:true,gr:.98,jacke:0xd8433a,hose:0x34406a,schal:0xf2c14a,haar:0x7a4a2a,waffe:'schirm'},
  philipp:{name:'Philipp',text:'Bärenstark, schwere Schläge, hält am meisten aus',lauf:4.5,leben:6,schaden:2,reichweite:1.5,takt:.48,gr:1.1,jacke:0x2f8f86,hose:0x4a3a30,schal:0xe8743a,haar:0x5a3a22,waffe:'pfanne'},
  papa:{name:'Papa',text:'Schleuder, trifft auch von weitem',lauf:4.5,leben:4,schaden:1,reichweite:1.1,takt:.4,wurf:'stein',gr:1.24,jacke:0x3f6a9a,hose:0x2c2f38,schal:0xc9d0d6,haar:0x3f2c20,waffe:'schleuder'},
  oma:{name:'Oma',text:'Wirft Maultaschen und heilt alle in ihrer Nähe',lauf:4.3,leben:4,schaden:1,reichweite:1.1,takt:.48,wurf:'maultasche',heilt:true,gr:1.08,jacke:0x9a5a9a,hose:0x5a4a5a,schal:0xf2e2c4,haar:0xe4e2e6,waffe:'loeffel'},
  opa:{name:'Opa',text:'Langer Gehstock, seine Laterne geht nie aus',lauf:4.2,leben:5,schaden:1,reichweite:1.95,takt:.42,laterne:true,gr:1.12,jacke:0x6f7a3a,hose:0x4a3a2c,schal:0xb5473f,haar:0xd8d8dc,waffe:'stock'},
};
export const REIHE=Object.keys(FIGUREN);

const K=(r,a=14,b=10)=>new T.SphereGeometry(r,a,b), Kap=(r,l)=>new T.CapsuleGeometry(r,l,4,10);
const lathe=(p,n=16)=>new T.LatheGeometry(p.map(v=>new T.Vector2(...v)),n);
function teil(e,g,m,x=0,y=0,z=0,rx=0,ry=0,rz=0,sx=1,sy=1,sz=1){const o=new T.Mesh(g,m);o.position.set(x,y,z);o.rotation.set(rx,ry,rz);o.scale.set(sx,sy,sz);o.castShadow=true;e.add(o);return o}
const gelenk=(e,x,y,z)=>{const g=new T.Group();g.position.set(x,y,z);e.add(g);return g};

// Fasst starre Teile gleicher Farbe je Gelenk zusammen: gleiche Optik, viel weniger Arbeit fürs Handy
export function packen(wurzel,lose=[]){const l=[];wurzel.traverse(o=>{if(!o.isMesh)l.push(o)});for(const g of l){const t=new Map();for(const m of g.children)if(m.isMesh&&!m.children.length&&!lose.includes(m)){const k=m.material.uuid+m.castShadow;if(!t.has(k))t.set(k,[]);t.get(k).push(m)}
    for(const n of t.values())if(n.length>1){const q=T.mergeGeometries(n.map(m=>{m.updateMatrix();const a=m.geometry.index?m.geometry.toNonIndexed():m.geometry.clone();for(const k of Object.keys(a.attributes))if(k!=='position'&&k!=='normal')a.deleteAttribute(k);return a.applyMatrix4(m.matrix)}));const m=new T.Mesh(q,n[0].material);m.castShadow=n[0].castShadow;for(const o of n){g.remove(o);o.geometry.dispose()}g.add(m)}}}
export class Puppe{ // Blickrichtung ist +x
  constructor(id){const f=this.f=FIGUREN[id];this.id=id;this.g=new T.Group();const k=this.k=gelenk(this.g,0,0,0);k.scale.setScalar(f.gr);
    const jacke=stoff(f.jacke),hose=stoff(f.hose),haut=stoff(0xf0c6a4,.8),haar=stoff(f.haar),dunkel=stoff(0x2a1d1a),schuh=stoff(0x4a3024,.7),schal=stoff(f.schal);this.mats=[jacke,hose,haut,haar,dunkel,schuh,schal];
    this.h=gelenk(k,0,.4,0); // Hüfte
    this.t=gelenk(this.h,0,0,0); // Rumpf
    const rock=id==='oma'||id==='amelie';
    teil(this.t,lathe(rock?[[.0,-.12],[.235,-.12],[.225,-.05],[.17,.14],[.125,.29],[.07,.345],[0,.35]]:[[0,-.06],[.17,-.06],[.18,.02],[.17,.16],[.135,.29],[.07,.345],[0,.35]]),jacke,0,0,0,0,0,0,id==='papa'?1.12:.95,1,id==='papa'?1.25:1.08);
    for(let i=0;i<3;i++)teil(this.t,K(.016,6,5),schal,.17-i*.018,.03+i*.08,0);
    if(id==='oma')teil(this.t,lathe([[.242,-.1],[.232,-.04],[.18,.13]],10),stoff(0xf6efe0),.012,0,0,0,Math.PI/2-1.2,0,1,1,1).geometry=new T.LatheGeometry([[.244,-.11],[.234,-.04],[.18,.13]].map(v=>new T.Vector2(...v)),10,-1.2+Math.PI/2+1.2-1.2,2.4);
    teil(this.t,new T.TorusGeometry(.088,.042,8,16),schal,0,.35,0,Math.PI/2);
    this.kopf=gelenk(this.t,.01,.4,0);
    teil(this.kopf,K(.205,22,16),haut,0,.16,0,0,0,0,.96,1,1);teil(this.kopf,K(.034,8,6),haut,.2,.13,0);for(const s of[-1,1])teil(this.kopf,K(.04,8,6),haut,-.01,.14,s*.2);
    this.augen=[-1,1].map(s=>{const a=gelenk(this.kopf,.176,.175,s*.075);teil(a,K(.034,10,8),dunkel,0,0,0,0,0,0,.6,1.15,.85);const g=teil(a,K(.011,6,5),new T.MeshBasicMaterial({color:0xffffff}),.021,.014,-s*.006);g.castShadow=false;return a});
    for(const s of[-1,1]){teil(this.kopf,K(.034,8,6),stoff(0xe89a86),.165,.1,s*.115,0,0,0,.4,.7,1);teil(this.kopf,new T.BoxGeometry(.015,.013,.06),haar,.187,.235,s*.075,s*.15)}
    if(id==='amelie'){teil(this.kopf,new T.SphereGeometry(.222,18,12,0,7,0,1.75),haar,-.022,.18,0,0,0,.32);for(const s of[-1,1]){const z=gelenk(this.kopf,-.05,.12,s*.2);for(let i=0;i<4;i++)teil(z,K(.05-i*.005,8,6),haar,-.012*i,-.06*i,s*.02);teil(z,K(.03,6,5),schal,-.045,-.225,s*.02);(this.zopf??=[]).push(z)}}
    if(id==='philipp'){teil(this.kopf,new T.SphereGeometry(.218,18,12,0,7,0,1.7),haar,-.02,.165,0,0,0,.25);teil(this.kopf,new T.SphereGeometry(.226,18,10,0,7,0,1.25),schal,-.012,.185,0,0,0,.16);teil(this.kopf,new T.TorusGeometry(.212,.03,8,20),jacke,-.022,.245,0,Math.PI/2,.16);teil(this.kopf,K(.06,8,6),jacke,-.05,.43,0)}
    if(id==='papa'){teil(this.kopf,new T.SphereGeometry(.216,18,12,0,7,0,1.45),haar,-.025,.175,0,0,0,.3);for(let i=0;i<5;i++)teil(this.kopf,K(.05,7,5),haar,.13-i*.02,.325,(i-2)*.055)}
    if(id==='oma'){teil(this.kopf,new T.SphereGeometry(.22,18,12,0,7,0,1.6),haar,-.02,.175,0,0,0,.3);teil(this.kopf,K(.095,10,8),haar,-.1,.4,0);teil(this.kopf,new T.CylinderGeometry(.007,.007,.34,5),schal,-.1,.41,0,.9);this.brille(dunkel)}
    if(id==='opa'){teil(this.kopf,new T.SphereGeometry(.216,18,12,0,7,1.05,.75),haar,-.02,.165,0,0,0,.18);teil(this.kopf,lathe([[0,.1],[.13,.095],[.215,.05],[.232,0],[.2,-.01]],18),jacke,-.012,.275,0,0,0,-.04);teil(this.kopf,new T.CylinderGeometry(.15,.17,.02,14,1,false,0,Math.PI),jacke,.13,.275,0,0,0,-.12);for(const s of[-1,1])teil(this.kopf,Kap(.03,.055),haar,.2,.083,s*.043,s*1.15,0,0);this.brille(dunkel)}
    const bein=s=>{const a=gelenk(this.h,0,-.04,s*.085);teil(a,Kap(.062,.11),hose,0,-.08,0);const b=gelenk(a,0,-.17,0);teil(b,Kap(.053,.08),hose,0,-.06,0);teil(b,Kap(.056,.075),schuh,.03,-.155,0,0,0,Math.PI/2);return[a,b]};
    const arm=s=>{const a=gelenk(this.t,0,.29,s*.145);teil(a,Kap(.049,.12),jacke,0,-.08,0);const b=gelenk(a,0,-.17,0);teil(b,Kap(.044,.09),jacke,0,-.06,0);teil(b,K(.05,8,6),haut,0,-.15,0);return[a,b,gelenk(b,0,-.15,0)]};
    this.bL=bein(-1);this.bR=bein(1);this.aL=arm(-1);this.aR=arm(1); // R liegt zur Kamera, wenn die Figur nach rechts schaut
    this.waffe(f.waffe,dunkel);
    // Taschenlampe in der anderen Hand
    const l=this.aL[2];const me=stoff(0x8a8f98,.4);if(f.laterne){teil(l,new T.CylinderGeometry(.045,.055,.13,8),new T.MeshBasicMaterial({color:new T.Color(3,1.9,.7)}),.02,-.12,0);teil(l,new T.ConeGeometry(.08,.06,8),dunkel,.02,-.03,0)}else{teil(l,new T.CylinderGeometry(.028,.024,.15,8),me,.07,-.02,0,0,0,Math.PI/2);this.linse=teil(l,new T.CylinderGeometry(.04,.032,.05,10),new T.MeshBasicMaterial({color:0x554433}),.16,-.02,0,0,0,Math.PI/2)}
    // Schalband mit Schwung
    this.kette=Array.from({length:7},()=>new T.Vector3());const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(new Float32Array(42),3));g.setIndex([0,1,2,3,4,5].flatMap(i=>[i*2,i*2+1,i*2+2,i*2+1,i*2+3,i*2+2]));this.band=new T.Mesh(g,new T.MeshStandardMaterial({color:f.schal,side:T.DoubleSide,roughness:1}));this.band.frustumCulled=false;this.band.castShadow=true;this.neu=true;
    packen(this.g,[this.linse]);this.dreh=0;this.gang=0;this.blinz=2;
  }
  brille(m){for(const s of[-1,1])teil(this.kopf,new T.TorusGeometry(.055,.008,6,16),m,.2,.175,s*.075,0,Math.PI/2);teil(this.kopf,new T.BoxGeometry(.01,.01,.05),m,.205,.18,0)}
  waffe(w,dunkel){const h=this.aR[2],holz=stoff(0xb9824e),eisen=stoff(0x4a4f58,.4);const z=(g,m,...r)=>teil(h,g,m,...r);
    if(w==='loeffel'){z(new T.CylinderGeometry(.02,.024,.6,8),holz,0,.18,0);z(K(.09,12,8),holz,0,.52,0,0,0,0,.45,1.15,.9)}
    if(w==='pfanne'){z(new T.CylinderGeometry(.024,.024,.36,8),dunkel,0,.12,0);z(lathe([[0,-.03],[.17,-.03],[.21,.04],[.19,.04],[.16,-.01],[0,-.01]],20),eisen,0,.48,0,0,0,Math.PI/2)}
    if(w==='schirm'){z(new T.CylinderGeometry(.011,.011,.78,6),eisen,0,.2,0);z(new T.ConeGeometry(.075,.5,9),stoff(0xf2c14a),0,.34,0,0,0,Math.PI);z(new T.TorusGeometry(.045,.013,6,10,3.2),holz,.045,-.17,0,0,0,Math.PI)}
    if(w==='stock'){z(new T.CylinderGeometry(.02,.016,.95,8),holz,0,.3,0);z(new T.TorusGeometry(.065,.02,6,12,3.2),holz,.065,-.17,0,0,0,Math.PI)}
    if(w==='schleuder'){z(new T.CylinderGeometry(.02,.024,.18,7),holz,0,.04,0);for(const s of[-1,1])z(new T.CylinderGeometry(.015,.018,.16,6),holz,0,.18,s*.045,s*.5);z(new T.BoxGeometry(.012,.02,.15),stoff(0xb5473f),-.03,.23,0)}}
  // s: {x,y,z,vx,vz,vy,boden,duck,a:Aktion,at:Zeit in der Aktion,dir,lampe,schlagNr}
  zeig(s,dt,zeit){const f=this.f,g=this.g;g.position.set(s.x,s.y,s.z);
    const v=Math.hypot(s.vx,s.vz),ziel=s.dir>0?0:Math.PI,neig=v>.5?Math.atan2(-s.vz,Math.abs(s.vx)+.8)*.7*(s.dir>0?1:-1):0;let w=ziel+neig-this.dreh;while(w>Math.PI)w-=6.2832;while(w<-Math.PI)w+=6.2832;this.dreh+=w*Math.min(1,dt*14);
    g.rotation.y=this.dreh-(s.dir>0?.3:-.3)*(v<.5?1.9:1);
    const L=(o,k,z,r=16)=>{o.rotation[k]+=(z-o.rotation[k])*Math.min(1,dt*r)},{h,t,kopf,bL,bR,aL,aR}=this,q=this.k;
    this.gang+=v*dt*(s.duck?4.4:2.9)/f.gr;const p=this.gang*1.12,S=Math.sin(p),C=Math.cos(p),lauf=Math.min(1,v/3.4),alt=(this.id==='opa'||this.id==='oma')?.75:1;
    let hy=.4,rz=0,kz=0;h.rotation.z=0;
    if(s.a==='rolle'){const k=Math.min(1,s.at/.4);h.rotation.z=-k*6.283;hy=.3;for(const b of[bL,bR]){L(b[0],'z',1.9,30);L(b[1],'z',-2.1,30)}for(const a of[aL,aR]){L(a[0],'z',1.4,30);L(a[1],'z',1.3,30)}rz=-.7}
    else if(s.a==='klettern'){const k=s.at/.34;L(aL[0],'z',2.9-k*2.4,30);L(aR[0],'z',2.7-k*2.2,30);L(bL[0],'z',k*1.5,20);L(bL[1],'z',-k*1.6,20);L(bR[0],'z',.1,20);rz=-.25*k}
    else if(!s.boden){const u=s.vy>0;L(bL[0],'z',u?1.1:.5);L(bL[1],'z',u?-1.3:-.5);L(bR[0],'z',u?-.35:.1);L(bR[1],'z',u?-.5:-.35);L(aL[0],'z',u?1.5:1);L(aL[0],'x',.5);L(aR[0],'z',u?-.8:.9);L(aR[0],'x',-.7);L(aR[1],'z',.6);rz=u?-.12:.06}
    else{const A=lauf*(s.duck?.7:.95)*alt;bL[0].rotation.z=S*A;bR[0].rotation.z=-S*A;bL[1].rotation.z=-Math.max(0,C)*1.35*lauf-.05;bR[1].rotation.z=-Math.max(0,-C)*1.35*lauf-.05;
      L(aL[0],'x',.08);L(aR[0],'x',-.1);L(aL[0],'z',-S*A*.8);L(aL[1],'z',.35+lauf*.6);L(aR[0],'z',S*A*.7+(s.duck?.4:0));L(aR[1],'z',.4+lauf*.5);
      hy+=Math.abs(C)*.045*lauf+(1-lauf)*Math.sin(zeit*2.1)*.006;rz=-.17*lauf;kz=.1*lauf+Math.sin(zeit*1.1)*.03;h.rotation.x=S*.05*lauf;
      if(this.id==='opa'&&v<.3&&!s.a){L(aR[0],'z',.55);L(aR[1],'z',.2)}
      if(s.duck){hy-=.15;rz-=.5;kz+=.45;for(const b of[bL,bR]){b[0].rotation.z+=.85;b[1].rotation.z-=1.15}}}
    if(s.lampe&&s.a!=='rolle'){L(aL[0],'z',f.laterne?1.25:1.2,20);L(aL[1],'z',f.laterne?.3:.32,20);L(aL[0],'x',0)}
    if(this.linse)this.linse.material.color.setRGB(...(s.lampe?[6,5,3.4]:[.25,.2,.15]));
    if(s.a==='schlag'){const k=s.at/f.takt,nr=s.nr||0;
      if(f.wurf==='stein'){aL[0].rotation.z=1.5;aR[0].rotation.z=1.45;aR[1].rotation.z=.1;aL[1].rotation.z=k<.4?1.7*k/.4:.2;rz=.1}
      else{const e=k<.28?k/.28:1,z=k<.28?0:Math.min(1,(k-.28)/.22),o=nr===1?-1:1;aR[0].rotation.z=nr===1?(-.9*e+z*2.9):(2.9*e-z*(nr===2?3.4:2.5));aR[0].rotation.x=-.25+o*.12;aR[1].rotation.z=.6*(1-z);aR[2].rotation.z=-1.25;rz=.22*e-z*.62;t.rotation.y=.5*e-z*.95}}
    else{t.rotation.y*=1-Math.min(1,dt*12);L(aR[2],'z',this.id==='opa'&&v<.3?2.5:{pfanne:-2.35,loeffel:-2.1,schirm:-2.2,stock:-1.6,schleuder:-.5}[f.waffe],14)}
    if(s.a==='weh'){rz=.5;kz=.3;aL[0].rotation.z=1.8;aR[0].rotation.z=1.5}
    if(s.a==='weg'){const k=Math.min(1,s.at/.5);h.rotation.z=k*1.5;hy=.4-.24*k}
    if(s.a==='jubel'){aL[0].rotation.z=2.7+S*.1+Math.sin(zeit*9)*.2;aR[0].rotation.z=2.7+Math.sin(zeit*9+1)*.2;hy+=Math.abs(Math.sin(zeit*5))*.12}
    h.position.y+=(hy-h.position.y)*Math.min(1,dt*22);t.rotation.z+=(rz-t.rotation.z)*Math.min(1,dt*18);kopf.rotation.z+=(kz-rz*.6-kopf.rotation.z)*Math.min(1,dt*12);
    q.scale.y+=(f.gr*(s.stauch||1)-q.scale.y)*Math.min(1,dt*20);
    this.blinz-=dt;if(this.blinz<0)this.blinz=1.5+Math.random()*4;for(const a of this.augen)a.scale.y=s.a==='weg'||this.blinz<.1?.12:1;
    this.zopf?.forEach((z,i)=>{z.rotation.z=T.MathUtils.lerp(z.rotation.z,-Math.min(.9,v*.16)+(s.vy||0)*-.05+Math.sin(p*2+i)*.12*lauf,Math.min(1,dt*9))});
    g.visible=!(s.unv>0&&s.a!=='rolle'&&Math.sin(zeit*40)>.3);this.band.visible=g.visible;
    // Schal: einfache Seilkette
    g.updateMatrixWorld(true);const k=this.kette,a=t.localToWorld(new T.Vector3(-.09,.35,.03));if(this.neu||k[0].distanceTo(a)>3){k.forEach((c,i)=>c.copy(a).add(new T.Vector3(-s.dir*i*.04,-i*.06,0)));this.neu=false}
    k[0].copy(a);for(let i=1;i<7;i++){const c=k[i];c.y-=dt*(1.6-Math.min(1.4,v*.28));c.x-=s.dir*dt*(.25+v*.1);c.z+=Math.sin(zeit*7+i*.9)*dt*(.1+v*.1);c.y+=Math.sin(zeit*9-i)*dt*.09*v;const d=c.clone().sub(k[i-1]);c.copy(k[i-1]).add(d.setLength(.085*f.gr))}
    const o=this.band.geometry.attributes.position;for(let i=0;i<7;i++){const c=k[i],b=.045-i*.002;o.setXYZ(i*2,c.x,c.y+b,c.z+.012);o.setXYZ(i*2+1,c.x,c.y-b,c.z-.012)}o.needsUpdate=true;this.band.geometry.computeVertexNormals()}
  rein(sz){sz.add(this.g,this.band);return this}
  raus(){this.g.traverse(o=>{if(o.isMesh)o.geometry.dispose()});this.g.removeFromParent();this.band.removeFromParent();this.band.geometry.dispose()}
}
export {teil,gelenk,K,Kap,lathe};
