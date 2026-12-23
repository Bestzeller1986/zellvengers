// Gegner. Der Gastgeber denkt für alle, jeder Mitspieler prüft Treffer an sich selbst.
import * as T from '../vendor/three.min.js';
import {stoff} from './stoff.js';
import {teil,gelenk,K,Kap,lathe,packen} from './figur.js';
import {ARENA,BODEN} from './level.js';
import {NAMEN} from './story.js';
const M=Math, klemm=(v,a,b)=>M.max(a,M.min(b,v)), geh=(o,k,z,r)=>{o.rotation[k]+=(z-o.rotation[k])*r};
const leucht=(r,g,b)=>new T.MeshBasicMaterial({color:new T.Color(r,g,b)});

// ---------- Die Namenlosen: Nachbarn, die im Schlaf wandeln
export class Schlaf{
  constructor(d,i){this.id='g'+i;this.i=i;this.start=d;this.gross=d.gross?1.28:1;this.max=d.gross?6:4;this.b=.36;this.H=1.9;this.name=NAMEN[i%NAMEN.length];
    const g=this.g=new T.Group(),k=this.kp=gelenk(g,0,0,0);k.scale.setScalar(this.gross);const hemd=stoff([0xb9c6d8,0xd9c8b0,0xb8cdb8,0xd4b6b6][i%4]),haut=stoff(0xa9b3b6),dk=stoff(0x1d2230),muetz=stoff([0xb5473f,0x3f6a9a,0x6f7a3a,0x9a5a9a][i%4]),hell=stoff(0xf2ead8),pant=stoff(0xb98a5c);this.mats=[hemd,haut,muetz];
    this.h=gelenk(k,0,.78,0);this.ru=gelenk(this.h,0,0,0);
    teil(this.ru,lathe([[.0,-.5],[.36,-.52],[.33,-.38],[.25,.1],[.22,.45],[.17,.68],[.08,.78],[0,.79]],18),hemd,0,0,0,0,0,0,.9,1,1.1);for(let j=0;j<3;j++)teil(this.ru,K(.022,6,5),dk,.2-j*.012,.2+j*.16,0);
    this.kopf=gelenk(this.ru,.05,.86,0);teil(this.kopf,K(.21,18,14),haut,0,.1,0,0,0,0,.92,1.18,.92);teil(this.kopf,K(.05,8,6),haut,.2,.07,0,0,0,0,1.3,.9,.9);
    this.lider=[-1,1].map(s=>teil(this.kopf,new T.TorusGeometry(.042,.011,5,10,3.1),dk,.175,.15,s*.075,M.PI,M.PI/2,0));this.mund=teil(this.kopf,K(.05,10,8),dk,.175,-.03,0,0,0,0,.5,.8,1);
    this.muetze=gelenk(this.kopf,-.02,.22,0);teil(this.muetze,new T.TorusGeometry(.185,.04,8,18),hell,0,0,0,M.PI/2);teil(this.muetze,new T.ConeGeometry(.19,.34,14),muetz,-.02,.17,0,0,0,.14);this.zip=gelenk(this.muetze,-.05,.32,0);teil(this.zip,new T.ConeGeometry(.1,.42,10),muetz,-.12,-.06,0,0,0,2.1);teil(this.zip,K(.06,8,6),hell,-.31,-.18,0);
    const arm=s=>{const a=gelenk(this.ru,.02,.62,s*.23);teil(a,Kap(.065,.3),hemd,0,-.18,0);const b=gelenk(a,0,-.38,0);teil(b,Kap(.05,.3),hemd,0,-.17,0);teil(b,K(.075,8,6),haut,0,-.4,0,0,0,0,1,1.3,.7);for(let f=-1;f<2;f++)teil(b,Kap(.017,.09),haut,.01,-.5,f*.036);return[a,b]};this.a=[arm(-1),arm(1)];
    const bein=s=>{const a=gelenk(this.h,0,-.34,s*.12);teil(a,Kap(.06,.3),haut,0,-.18,0);teil(a,Kap(.085,.13),pant,.06,-.38,0,0,0,M.PI/2);return a};this.be=[bein(-1),bein(1)];packen(g,[this.mund]);this.neu()}
  neu(){const d=this.start;Object.assign(this,{x:d.x,y:d.y,z:d.z,vy:0,vx:0,vz:0,hp:this.max,st:'schlaf',t:0,dir:-1,lit:0,gang:0,dr:M.PI});this.g.visible=true;this.kp.scale.setScalar(this.gross)}
  setz(st){this.st=st;this.t=0}
  denk(dt,W){this.t+=dt;const n=W.naechster(this,10),t=this.t;this.vx*=M.exp(-dt*9);this.vz*=M.exp(-dt*9);let vx=0,vz=0;this.lit=W.beleuchtet(this)?M.min(1,this.lit+dt*3):M.max(0,this.lit-dt*2);
    switch(this.st){
      case'schlaf':if(n&&(n.d<5.2||this.lit>.5))this.setz('wach');break;
      case'wach':if(t>.75)this.setz('geh');break;
      case'geh':if(!n){if(t>3)this.setz('schlaf');break}this.t=0;this.dir=n.x>this.x?1:-1;{const v=(this.lit>.3?.75:1.85)*(this.gross>1?.9:1),dx=n.x-this.x,dz=n.z-this.z;
        if(M.abs(dx)<1.3*this.gross&&M.abs(dz)<.75&&M.abs(n.y-this.y)<1.4)this.setz('aus');else{vx=M.abs(dx)>1?M.sign(dx)*v:0;vz=klemm(dz*2,-1,1)*v*.7}}break;
      case'aus':if(t>(this.lit>.5?.9:.6))this.setz('zu');break;
      case'zu':vx=this.dir*(t<.12?3.4:0);if(t>.24)this.setz('ruh');break;
      case'ruh':if(t>.85)this.setz('geh');break;
      case'weh':if(t>.38)this.setz('geh');break;
      case'tot':return}
    for(const o of W.gegner)if(o!==this&&o.kp&&o.st!=='tot'&&M.abs(o.x-this.x)<.8&&M.abs(o.z-this.z)<.6){vx+=M.sign(this.x-o.x||1)*.6;vz+=M.sign(this.z-o.z||1)*.5}
    const x=this.x;W.schieb(this,(vx+this.vx)*dt,(vz+this.vz)*dt,dt);if(this.st!=='weh'&&!W.bodenUnter(this.x+M.sign(vx)*.3,this.y))this.x=x;this.gang+=M.hypot(vx,vz)*dt}
  treffer(n,dir,W){if(this.st==='tot')return;this.hp-=n;this.dir=-dir;this.vx=dir*(this.gross>1?3:6);if(this.hp<=0){this.hp=0;this.setz('tot')}else if(this.gross===1||n>1||this.st!=='aus')this.setz('weh')}
  trifftIch(p){return this.st==='zu'&&this.t>.04&&(p.x-this.x)*this.dir>-.35&&(p.x-this.x)*this.dir<1.5*this.gross&&M.abs(p.z-this.z)<.85&&M.abs(p.y-this.y)<1.7&&{dir:this.dir,n:this.gross>1?2:1}}
  zeig(dt,zeit){const r=M.min(1,dt*11),{t,st,a,be,g}=this;g.position.set(this.x,this.y,this.z);let w=(this.dir>0?0:M.PI)-this.dr;this.dr+=w*r;g.rotation.y=this.dr-this.dir*.3;const s=M.sin(this.gang*3.1+this.i),sw=M.sin(zeit*1.4+this.i*2);
    let rz=0,ax=.1,az=[.1,.1],el=.15,ko=0,mu=.8,hy=.78;be[0].rotation.z=st==='geh'?s*.55:0;be[1].rotation.z=st==='geh'?-s*.55:0;
    if(st==='schlaf'){rz=-.08+sw*.05;ko=-.55+sw*.08;mu=.7+M.max(0,sw)*.8;this.ru.rotation.x=M.sin(zeit*.9+this.i)*.06}else this.ru.rotation.x=st==='geh'?s*.09:0;
    if(st==='wach'){az=[1.5*t,1.5*t];ko=.35;mu=1.7}
    if(st==='geh'){az=[1.45+s*.12,1.35-s*.12];rz=-.12;ko=-.1+s*.06;hy+=M.abs(s)*.04}
    if(st==='aus'){az=[2.9,2.7];rz=.35;ko=.3;mu=2}
    if(st==='zu'){az=[.75,.6];rz=-.7;ko=.2;mu=2}if(st==='ruh'){az=[.4,.3];rz=-.45;ko=-.4}
    if(st==='weh'){az=[2,1.6];rz=.45;ko=.5;mu=1.8;ax=.6}
    const q=st==='zu'?.6:r;a[0][0].rotation.x+=(-ax-a[0][0].rotation.x)*r;a[1][0].rotation.x+=(ax-a[1][0].rotation.x)*r;for(const i of[0,1]){geh(a[i][0],'z',az[i],q);geh(a[i][1],'z',el,r)}
    if(st==='tot'){const k=M.min(1,t/.7);geh(this.h,'z',1.45,M.min(1,dt*5));hy=.78-.52*k;ko=-.2;az=[0,0];if(t>1.7){const e=M.max(.001,1-(t-1.7)/.5);this.kp.scale.setScalar(this.gross*e);g.visible=e>.01}}else geh(this.h,'z',0,r);
    geh(this.ru,'z',rz,q);geh(this.kopf,'z',ko,r);this.h.position.y+=(hy-this.h.position.y)*r;this.mund.scale.y=mu;this.zip.rotation.z=M.sin(zeit*2+this.i)*.12+s*.1;const e=st==='weh'&&t<.1?1:0;for(const m of this.mats)m.emissive.setScalar(e)}
  daten(){return[this.i,+this.x.toFixed(2),+this.y.toFixed(2),+this.z.toFixed(2),['schlaf','wach','geh','aus','zu','ruh','weh','tot'].indexOf(this.st),+this.t.toFixed(2),this.dir,this.hp]}
  setzDaten(d){const s=['schlaf','wach','geh','aus','zu','ruh','weh','tot'][d[4]];if(s!==this.st){this.st=s;this.t=d[5]}this.gang+=M.abs(d[1]-this.x);this.nx=d[1];this.ny=d[2];this.nz=d[3];this.dir=d[6];this.hp=d[7];if(M.abs(d[1]-this.x)>3){this.x=d[1];this.y=d[2];this.z=d[3]}if(s!=='tot'){this.g.visible=true;this.kp.scale.setScalar(this.gross)}}
}

// ---------- Nachtkrabb: Vogel aus schwäbischen Schauergeschichten, lichtscheu
const KS=['sitz','kreis','sturz','hoch','fall','tot'];
export class Krabb{
  constructor(d,i){this.id='g'+i;this.i=i;this.start=d;this.max=1;this.b=.3;this.H=.6;const g=this.g=new T.Group(),f=stoff(0x2c3350),f2=stoff(0x454f78),s=stoff(0xe8a03a);this.mats=[f,f2];this.k=gelenk(g,0,.3,0);
    teil(this.k,K(.27,16,12),f,0,0,0,0,0,0,1.15,.95,.9);teil(this.k,K(.2,14,10),f2,.09,-.05,0,0,0,0,.95,.9,.85);this.kopf=gelenk(this.k,.2,.2,0);teil(this.kopf,K(.19,16,12),f);teil(this.kopf,new T.ConeGeometry(.075,.26,8),s,.25,-.03,0,0,0,-M.PI/2-.15);
    for(const e of[-1,1]){teil(this.kopf,K(.07,10,8),leucht(2.6,1.9,.5),.12,.05,e*.09);teil(this.kopf,K(.03,8,6),stoff(0x111111),.178,.05,e*.105);teil(this.kopf,new T.BoxGeometry(.12,.025,.07),f,.13,.12,e*.09,e*-.5)}
    for(let j=0;j<3;j++)teil(this.kopf,new T.ConeGeometry(.025,.17,5),f,-.05-j*.04,.19-j*.02,(j-1)*.03,0,0,.5+j*.2);for(let j=-1;j<2;j++)teil(this.k,new T.BoxGeometry(.3,.025,.1),f2,-.36,.02,j*.08,0,-j*.25,-.15);
    this.fl=[-1,1].map(e=>{const w=gelenk(this.k,0,.08,e*.2);const sh=new T.Shape([[-.2,0],[.2,0],[.16,.42],[.02,.66],[-.05,.5],[-.13,.6],[-.18,.4],[-.27,.44]].map(v=>new T.Vector2(...v)));const m=f.clone();m.side=2;teil(w,new T.ShapeGeometry(sh),m,0,0,0,e*M.PI/2);return w});for(const e of[-1,1])teil(this.k,Kap(.018,.1),s,.02,-.3,e*.08);packen(g);this.neu()}
  neu(){const d=this.start;Object.assign(this,{x:d.x,y:d.y,z:d.z,hp:1,st:'sitz',t:0,dir:-1,lit:0,zx:0,zy:0,zz:0,dr:M.PI,vy:0});this.g.visible=true}
  setz(s){this.st=s;this.t=0}
  denk(dt,W){this.t+=dt;const n=W.naechster(this,this.st==='sitz'?7:14,6),t=this.t;this.lit=W.beleuchtet(this)?this.lit+dt:M.max(0,this.lit-dt);
    if(this.lit>.3&&['kreis','sturz','hoch'].includes(this.st)){this.setz('fall');this.vy=1}
    switch(this.st){case'sitz':if(n)this.setz('kreis');break;
      case'kreis':if(!n){if(t>4)this.neu();break}{const r=M.min(1,dt*2.4);this.x+=(n.x+M.sin(t*2.2+this.i)*2.3-this.x)*r;this.y+=(n.y+2.7+M.sin(t*5)*.2-this.y)*r;this.z+=(n.z-this.z)*r;this.dir=n.x>this.x?1:-1;if(t>2.1){this.setz('sturz');this.zx=n.x+n.vx*.25;this.zy=n.y+.35;this.zz=n.z;this.sx=this.x;this.sy=this.y;this.sz=this.z}}break;
      case'sturz':{const k=t/.85;if(k<.3){this.y+=dt*1.2;this.sy=this.y}else{const e=(k-.3)/.7;this.x=this.sx+(this.zx-this.sx)*e*1.3;this.z=this.sz+(this.zz-this.sz)*M.min(1,e);this.y=this.sy+(this.zy-this.sy)*M.sin(M.min(1,e)*M.PI/2)}if(k>=1.1)this.setz('hoch')}break;
      case'hoch':this.x+=this.dir*dt*3;this.y+=dt*3.4;if(t>.8)this.setz('kreis');break;
      case'fall':this.vy-=dt*14;W.schieb(this,0,0,dt);if(t>3){this.setz('hoch');this.lit=0}break;
      case'tot':this.y+=dt*2.4;this.x+=this.dir*-dt*2}}
  treffer(n,dir){if(this.st==='tot')return;this.hp=0;this.dir=-dir;this.setz('tot')}
  trifftIch(p){return this.st==='sturz'&&this.t>.3&&M.abs(p.x-this.x)<.5&&M.abs(p.z-this.z)<.55&&this.y-p.y<1.05&&this.y-p.y>-.5&&{dir:this.dir,n:1}}
  zeig(dt,zeit){const{g,st,t}=this;g.position.set(this.x,this.y,this.z);this.dr+=((this.dir>0?0:M.PI)-this.dr)*M.min(1,dt*8);g.rotation.y=this.dr-this.dir*.35;let f=.15;if(st==='kreis'||st==='hoch')f=M.sin(zeit*13+this.i)*.85;if(st==='sturz')f=t<.26?.9:-.9;if(st==='fall')f=.25+M.sin(zeit*22)*.1;if(st==='tot')f=M.sin(zeit*30)*.9;if(st==='sitz')f=1.35;
    this.fl[0].rotation.x=f;this.fl[1].rotation.x=-f;this.k.rotation.z=st==='sturz'?(t<.26?.6:-.75):st==='fall'?M.sin(zeit*9)*.12:0;this.kopf.rotation.y=st==='sitz'?M.sin(zeit*.8+this.i)*.7:0;this.kopf.rotation.x=st==='fall'?M.sin(zeit*7)*.4:0;if(st==='tot'){const e=M.max(.001,1-t/1.1);this.k.scale.setScalar(e);g.visible=e>.01}else this.k.scale.setScalar(1)}
  daten(){return[this.i,+this.x.toFixed(2),+this.y.toFixed(2),+this.z.toFixed(2),KS.indexOf(this.st),+this.t.toFixed(2),this.dir,this.hp]}
  setzDaten(d){const s=KS[d[4]];if(s!==this.st){this.st=s;this.t=d[5]}this.nx=d[1];this.ny=d[2];this.nz=d[3];this.dir=d[6];this.hp=d[7];if(M.abs(d[1]-this.x)>4){this.x=d[1];this.y=d[2];this.z=d[3]}if(s!=='tot')this.g.visible=true}
}

// ---------- Nachtwächter: Riese hinter der Mauer, sucht mit der Lampe
export class Waechter{
  constructor(){const g=this.g=new T.Group(),m=stoff(0x3a4a5c),h=stoff(0x9fb0b4),d=stoff(0x232a36);
    teil(g,lathe([[0,-2.6],[1.7,-2.6],[1.5,-1],[1.15,1.2],[.95,2],[.4,2.5],[0,2.5]],22),m,0,2.5,0,0,0,0,1,1,.8);teil(g,lathe([[1.62,0],[1.3,.7],[.75,1.1],[.5,1.15]],22),d,0,3.75,0,0,0,0,1,1,.85);
    this.kopf=gelenk(g,0,5.15,.1);teil(this.kopf,K(.62,22,16),h,0,.35,0,0,0,0,.95,1.12,.95);teil(this.kopf,K(.16,10,8),h,0,.28,.62,0,0,0,.9,1.2,1.2);for(const s of[-1,1]){teil(this.kopf,new T.TorusGeometry(.13,.03,6,12,3.1),d,s*.22,.5,.53,M.PI);teil(this.kopf,Kap(.07,.22),stoff(0xd8dce0),s*.2,.1,.6,0,0,s*1.2)}
    teil(this.kopf,lathe([[1.05,0],[.6,.08],[.56,.12],[.5,.75],[0,.8]],22),d,0,.8,0,-.08);const arm=(s)=>{const a=gelenk(g,s*1.05,4.3,.1);teil(a,Kap(.27,1.1),m,0,-.6,0);const b=gelenk(a,0,-1.35,0);teil(b,Kap(.22,.9),m,0,-.5,0);teil(b,K(.28,12,10),h,0,-1.2,0);return[a,b]};this.a=[arm(-1),arm(1)];
    const l=this.lat=gelenk(this.a[1][1],0,-1.75,.1);teil(l,new T.CylinderGeometry(.24,.2,.5,8),leucht(6,3.4,1.1));teil(l,new T.ConeGeometry(.36,.3,8),d,0,.4,0);teil(l,new T.CylinderGeometry(.26,.26,.07,8),d,0,-.27,0);
    const st=stoff(0x7a5636);teil(this.a[0][1],new T.CylinderGeometry(.05,.05,5.4,7),st,0,-.6,.1);teil(this.a[0][1],new T.ConeGeometry(.3,.7,4),stoff(0x7a8794,.4),0,2.4,.1);packen(g);g.position.set(104,0,-6.2);this.t=0;this.wut=0;this.x=104}
  // Lichtkegel wandert berechenbar, mit kurzen Pausen
  ort(t){const p=[91.3,97,103.5,97.8,103.8,110.8,117,111,104.2],n=p.length,k=(t/2.7)%n,i=k|0;let f=(k-i-.42)/.58;f=f<0?0:f*f*(3-2*f);return p[i]+(p[(i+1)%n]-p[i])*f}
  denk(dt){this.t+=dt}
  zeig(dt,zeit){const x=this.ort(this.t),v=(x-this.x)/M.max(dt,.001);this.x=x;const g=this.g;g.position.x+=(x-.7-g.position.x)*M.min(1,dt*2.6);const s=M.sin(zeit*2.6);g.position.y=M.abs(s)*.09*M.min(1,M.abs(v));g.rotation.z=s*.02;this.kopf.rotation.x=.3+M.sin(zeit*.9)*.05;this.kopf.rotation.y=klemm((x-g.position.x)*.2,-.6,.6);this.a[1][0].rotation.x=-1.25;this.a[1][1].rotation.x=-.35;this.lat.rotation.x=1.6;this.lat.rotation.z=M.sin(zeit*2)*.1;this.a[0][0].rotation.x=-.5;this.a[0][1].rotation.x=-.6}
}

// ---------- Ritter Kornelius, der kopflose Reiter
const RS=['weg','jagd','warte','steig','ritt','wende','wurf','blind','schmerz','ende'];
export class Reiter{
  constructor(){const g=this.g=new T.Group();this.id='boss';const fell=stoff(0x2b3148,.7),mae=stoff(0x4a6a8a),r=stoff(0x5a6478,.45),cape=stoff(0x8a2f3a);cape.side=2;r.metalness=.5;this.mats=[fell,r,cape];const p=this.p=gelenk(g,0,1.5,0);
    const O=(e,rx,ry,rz,x,y,z,m=fell,w=0)=>teil(e,K(1,18,12),m,x,y,z,0,0,w,rx,ry,rz);O(p,.62,.43,.36,-.45,0,0);O(p,.6,.46,.37,.32,-.02,0);O(p,.5,.38,.33,-.05,-.05,0);
    this.hals=gelenk(p,.72,.18,0);O(this.hals,.24,.55,.19,.2,.32,0,fell,-.55);this.pk=gelenk(this.hals,.5,.78,0);O(this.pk,.2,.18,.15,.02,0,0);O(this.pk,.31,.125,.11,.24,-.14,0,fell,-.5);O(this.pk,.1,.09,.1,.44,-.26,0);for(const s of[-1,1]){teil(this.pk,new T.ConeGeometry(.045,.18,6),fell,-.06,.2,s*.08);teil(this.pk,K(.035,8,6),leucht(.6,3,3.6),.13,.03,s*.115)}
    this.maehne=[];for(let i=0;i<8;i++){const q=gelenk(this.hals,.42-i*.09,.86-i*.14,0);teil(q,new T.ConeGeometry(.085,.42,6),mae,-.14,0,0,0,0,1.7);this.maehne.push(q)}this.schw=gelenk(p,-1,.18,0);for(let i=0;i<4;i++)teil(this.schw,new T.ConeGeometry(.13-i*.015,.75,7),mae,-.18-i*.1,-.2-i*.17,(i%2-.5)*.08,0,0,2.4+i*.15);
    const bein=(x,z,v)=>{const a=gelenk(p,x,-.18,z);O(a,.16,.33,.13,0,-.2,0);const b=gelenk(a,0,-.5,0);teil(b,Kap(.065,.32),fell,0,-.2,0);const c=gelenk(b,0,-.43,0);teil(c,Kap(.05,.2),fell,0,-.14,0);teil(c,new T.CylinderGeometry(.075,.1,.12,9),stoff(0x15161c),.02,-.32,0);return[a,b,c,v]};this.b=[bein(.6,.2,0),bein(.6,-.2,.5),bein(-.62,.2,2.9),bein(-.62,-.2,3.4)];
    const s=this.s=gelenk(p,-.02,.42,0);teil(p,K(.4,14,8),cape,-.05,.32,0,0,0,0,1.15,.35,1.02);teil(s,lathe([[0,0],[.23,0],[.2,.25],[.29,.55],[.2,.7],[.09,.76],[0,.77]],16),r,0,0,0,0,0,0,.8,1,1.1);for(const e of[-1,1]){teil(s,K(.15,12,8),r,0,.6,e*.32);teil(s,Kap(.1,.4),r,.17,-.08,e*.34,0,0,1.1);teil(s,Kap(.08,.32),r,.32,-.42,e*.4)}teil(s,new T.TorusGeometry(.13,.05,8,16),stoff(0xd8d0c0),0,.76,0,M.PI/2);
    this.arm=gelenk(s,0,.58,.34);teil(this.arm,Kap(.075,.24),r,0,-.17,0);this.ua=gelenk(this.arm,0,-.36,0);teil(this.ua,Kap(.065,.24),r,0,-.15,0);this.hand=gelenk(this.ua,0,-.36,0);const a2=gelenk(s,0,.58,-.34);teil(a2,Kap(.075,.24),r,.12,-.15,0,0,0,.8);
    const cg=new T.PlaneGeometry(1.5,1.1,8,5);cg.rotateX(M.PI/2);cg.translate(-.75,0,0);this.cape=teil(s,cg,cape,-.12,.62,0);this.cb=cg.attributes.position.array.slice();
    // Der Kopf: Rübengeist mit Helm, freundlich genug, dass man ihm am Ende hilft
    const k=this.kopf=new T.Group(),hau=stoff(0xe8d9a8);hau.emissive.setHex(0x2a5a5a);this.mats.push(hau);teil(k,K(.36,20,16),hau,0,0,0,0,0,0,1,1.08,1);for(const e of[-1,1])teil(k,new T.ConeGeometry(.1,.16,3),leucht(.7,3.6,4),.31,.08,e*.14,0,M.PI/2,0);teil(k,new T.BoxGeometry(.05,.06,.34),leucht(.7,3.6,4),.325,-.14,0);for(let i=-1;i<2;i++)teil(k,new T.BoxGeometry(.06,.07,.035),hau,.34,-.13,i*.09);teil(k,K(.06,8,6),hau,.37,-.01,0);teil(k,new T.SphereGeometry(.4,20,10,0,7,0,1.25),r,-.02,.04,0,0,0,.25);teil(k,new T.ConeGeometry(.09,.5,8),cape,-.25,.5,0,0,0,1);packen(g,[this.cape]);packen(k);
    this.neu()}
  neu(){Object.assign(this,{st:'weg',t:0,x:150,y:BODEN,z:0,dir:1,hp:0,max:6,ph:0,n:0,kx:0,ky:0,kz:0,welle:-1,gang:0,dr:0,flash:0});this.g.visible=this.kopf.visible=false}
  setz(s){this.st=s;this.t=0}
  jagdStart(x){this.setz('jagd');this.x=x-17;this.dir=1}
  kampfStart(n){this.max=5+n*2;this.hp=this.max;this.ph=0;this.n=0;this.x=ARENA[1]-2;this.dir=-1;this.setz('warte')}
  get kopfFrei(){return this.st==='blind'}
  denk(dt,W){this.t+=dt;const t=this.t,[A,E]=ARENA,P=W.spieler;
    switch(this.st){
      case'jagd':{const z=P.filter(p=>!p.tot&&p.x>172&&p.x<256);if(!z.length){if(P.every(p=>p.x<172||p.x>=256))this.setz('weg');break}const x=M.min(...z.map(p=>p.x)),d=x-this.x;this.x+=klemm(4.1+(d-7)*.42,3.3,8)*dt;this.z+=(z[0].z*.6-this.z)*dt;if(this.x>250)this.x=250;break}
      case'warte':if(t>2.4)this.setz('steig');break;
      case'steig':if(t>1.15-this.ph*.12)this.setz('ritt');break;
      case'ritt':{this.x+=this.dir*(11+this.ph*2.2)*M.min(1,.35+t*2)*dt;this.z*=1-dt;if(this.dir>0?this.x>E-1.8:this.x<A+1.8){this.n++;this.setz('wende')}break}
      case'wende':if(t>.35&&!this.ged){this.dir*=-1;this.ged=true}if(t>.8){this.ged=false;this.setz(this.n>=2+(this.ph>1?1:0)?'wurf':'steig')}break;
      case'wurf':if(t>.75){this.n=0;const p=P.filter(p=>!p.tot)[0];this.zx=klemm(p?p.x-this.dir*1.4:(A+E)/2,A+4.5,E-4.5);if(M.abs(this.zx-this.x)<5)this.zx=klemm(this.x+this.dir*9,A+4,E-4);this.wx=this.x;this.setz('blind')}break;
      case'blind':{const k=M.min(1,t/.8);this.kx=this.wx+(this.zx-this.wx)*k;this.ky=BODEN+.42+(1-k)*1.8+M.sin(k*M.PI)*2.6+(k===1?M.abs(M.sin((t-.8)*5))*.12:0);this.kz=0;const u=(t-1.7)%2.1;this.welle=t>1.7&&u<1.1?u*8:-1;if(t>8.6)this.kopfZurueck()}break;
      case'schmerz':if(t>1.7)this.setz('steig');break}}
  kopfZurueck(){this.welle=-1;this.setz('steig')}
  treffer(n){if(!this.kopfFrei||this.t<.8)return;this.hp-=n;this.flash=.12;if(this.hp<=0){this.ph++;this.welle=-1;if(this.ph>=3){this.hp=0;this.setz('ende')}else{this.hp=this.max;this.setz('schmerz')}}}
  trifftIch(p){if(this.st==='ritt'&&M.abs(p.x-this.x)<1.15&&p.y<this.y+1.75)return{dir:this.dir,n:1};if(this.st==='jagd'&&M.abs(p.x-this.x-.5)<1.1&&p.x>172)return{dir:1,n:9};
    if(this.welle>0){const d=M.hypot(p.x-this.kx,p.z);if(M.abs(d-this.welle)<.34&&p.y<BODEN+.42)return{dir:M.sign(p.x-this.kx)||1,n:1}}return false}
  zeig(dt,zeit){const g=this.g,st=this.st,t=this.t,v=st!=='weg';g.visible=this.kopf.visible=v;if(!v)return;g.position.set(this.x,this.y,this.z);let w=(this.dir>0?0:M.PI)-this.dr;this.dr+=w*M.min(1,dt*7);g.rotation.y=this.dr-this.dir*.16;const lauf=st==='jagd'||st==='ritt'||(st==='wende'&&t<.35),r=M.min(1,dt*10);if(lauf)this.gang+=dt*13;const G=this.gang;let py=1.5,pr=0;
    for(const[a,b,c,o]of this.b){if(lauf){const s=M.sin(G+o);a.rotation.z=s*.85;b.rotation.z=(a.position.x>0?1:-1)*-M.max(0,M.cos(G+o))*1.3;c.rotation.z=-M.max(0,M.cos(G+o))*.8}else{geh(a,'z',M.sin(zeit*1.7+o)*.04,r);geh(b,'z',0,r);geh(c,'z',0,r)}}
    if(lauf){py+=M.abs(M.sin(G*.5+.4))*.22;pr=M.sin(G+.6)*.12}
    if(st==='steig'||st==='schmerz'||(st==='warte'&&t>1&&t<2)){const k=M.sin(M.min(1,t/1.1)*M.PI);pr=k*.75;py+=k*.45;for(const i of[0,1]){this.b[i][0].rotation.z=1.2*k+M.sin(zeit*14+i*2)*.3*k;this.b[i][1].rotation.z=-1.5*k}for(const i of[2,3])this.b[i][0].rotation.z=-pr*.8}
    if(st==='ende'){pr=0;geh(this.s,'z',-.2,r)}else geh(this.s,'z',st==='blind'?M.sin(zeit*3)*.12:-pr*.6,r);
    this.p.position.y+=(py-this.p.position.y)*M.min(1,dt*16);geh(this.p,'z',pr,M.min(1,dt*14));this.hals.rotation.z=(lauf?M.sin(G+1.2)*.12-.2:M.sin(zeit*1.2)*.05)+(st==='ende'?-.5:0);this.maehne.forEach((q,i)=>q.rotation.z=M.sin(zeit*8+i)*.18+(lauf?-.3:.35));this.schw.rotation.z=(lauf?-.9:-.05)+M.sin(zeit*5)*.13;
    const wf=st==='wurf'?(t<.55?2.7:.6):st==='blind'?1.4+M.sin(zeit*6)*.3:st==='ende'?.9:lauf?1.5:1.15;geh(this.arm,'z',wf,M.min(1,dt*(st==='wurf'?20:8)));this.ua.rotation.z=.5;
    const c=this.cape.geometry.attributes.position,b=this.cb;for(let i=0;i<c.count;i++){const x=b[i*3],k=-x/1.5;c.setXYZ(i,x*(lauf?1:.45),(lauf?M.sin(zeit*11+x*4+b[i*3+2]*2)*.2*k:-1.15*k)+M.sin(zeit*3+x*3)*.05*k-.12*k,b[i*3+2]*(1+k*.35))}c.needsUpdate=true;this.cape.geometry.computeVertexNormals();
    g.updateMatrixWorld(true);const h=this.hand.getWorldPosition(new T.Vector3());if(st==='blind'){this.kopf.position.set(this.kx,this.ky,this.kz);this.kopf.rotation.set(0,t<.8?t*14*this.dir:-1.25+M.sin(zeit*7)*.25,t<.8?t*9:M.sin(zeit*9)*.1)}else{h.y-=.1;this.kopf.position.lerp(h,st==='schmerz'||t<.4?M.min(1,dt*9):1);this.kopf.rotation.set(0,this.dr-(this.dir>0?.55:-.55),lauf?M.sin(G)*.2:0)}
    this.flash=M.max(0,this.flash-dt);for(const m of this.mats)m.emissive.setScalar(this.flash>0?.9:0);this.mats[3].emissive.setRGB(.05+this.flash*7,.18+this.flash*7,.2+this.flash*7)}
  daten(){return[RS.indexOf(this.st),+this.t.toFixed(2),+this.x.toFixed(2),+this.z.toFixed(2),this.dir,this.hp,this.max,this.ph,+this.kx.toFixed(2),+this.ky.toFixed(2),+this.welle.toFixed(2),this.n]}
  setzDaten(d){const s=RS[d[0]];if(s!==this.st||M.abs(d[1]-this.t)>.3){this.st=s;this.t=d[1]}this.nx=d[2];this.nz=d[3];if(M.abs(d[2]-this.x)>4)this.x=d[2];this.dir=d[4];if(d[5]<this.hp&&d[7]===this.ph)this.flash=.12;[this.hp,this.max,this.ph]=[d[5],d[6],d[7]];this.kx=d[8];this.ky=d[9];this.welle=d[10];this.n=d[11]}
}
