// Kapitel 1: von der Dachkammer in Gerlingen bis vor Schloss Solitude.
// x läuft nach rechts (Meter), y nach oben, z zur Kamera hin. Die Spielbahn liegt zwischen z = -1.6 und 1.6.
import * as T from '../vendor/three.min.js';
import {M,zufall} from './stoff.js';
import {Bau} from './bau.js';

export const TIEFE=1.6;
export const CHECK=[{x:1.6,y:7},{x:24.4,y:7.2},{x:54.5,y:0},{x:88.5,y:0},{x:122.5,y:0},{x:142.2,y:4.05},{x:170,y:9},{x:257,y:9}];
export const ORT=[[-9,'Dachkammer'],[14,'Über den Dächern'],[53,'Altstadt Gerlingen'],[88,'Der Nachtwächter'],[121,'Im Weinberg'],[166,'Solitude-Wald'],[256,'Schloss Solitude']];
// Kamera: x, Abstand, Höhe über der Figur, Blickhöhe
export const KAMERA=[[-3,7.6,1.9,1.1],[10,7.8,1.9,1.1],[17,10.5,3.1,.7],[48,10.5,2.8,.7],[58,8.6,2,1.2],[86,9,2,1.3],[94,11.5,2.2,2],[116,11.5,2.2,2],[125,10.5,2.4,1.1],[160,11,2.6,1.1],[172,9.6,1.9,1.3],[250,10,2,1.3],[263,14.5,3,3],[300,14.5,3,3]];
// Stimmung: x, Nebelfarbe, Nebeldichte, Mondstärke, Umgebungslicht
export const STIMMUNG=[[0,0x3a2b45,.012,1.1,.75],[14,0x34416e,.017,2.5,.95],[50,0x3a4270,.02,2.3,.95],[70,0x4d3f63,.024,1.9,.95],[100,0x35506b,.03,1.9,.85],[126,0x3d5678,.019,2.6,1],[162,0x35566a,.023,2.2,.95],[200,0x2c5560,.03,1.8,.9],[252,0x3f4f7c,.02,2.4,1],[290,0x4a5088,.015,2.7,1.05]];
export const ARENA=[263,291], BODEN=9;

export const fest=[];      // feste Quader
export const lampen=[];    // Lichtquellen
export const gegnerStart=[];
export const brezeln=[];
export const verstecke=[93.4,100.2,107.4,114.2];
export const hebel={id:'tor1',x:82.3,y:3.4,z:0};
export const kisten=[{id:'k1',x:10.1,y:7,b:1.05,h:.95,min:9.3,max:11.4},{id:'k2',x:75.5,y:0,b:1.5,h:1.35,min:74.3,max:79.4}];
export const bretter=[]; // brechen kurz nach dem Betreten
export const bewegt={};
export const hinweise=[
  {x:-1,b:4.5,pc:'Laufen mit A und D, in die Tiefe mit W und S. Springen mit der Leertaste.',tp:'Links ziehen zum Laufen. Der große Knopf springt.'},
  {x:8.6,b:2.4,pc:'Kisten schiebst du, indem du dagegen läufst. Dann hoch und aus dem Fenster.',tp:'Kisten schiebst du, indem du dagegen läufst. Dann hoch und aus dem Fenster.'},
  {x:34,b:4,pc:'Nachtkrabben mögen kein Licht. Taschenlampe mit F.',tp:'Nachtkrabben mögen kein Licht. Schalt die Lampe an.'},
  {x:58.5,b:3,pc:'Zuhauen mit J oder Mausklick. Ausweichrolle mit K oder Umschalt.',tp:'Mit Hauen weckst du die Namenlosen auf. Mit Rollen weichst du aus.'},
  {x:80,b:3,pc:'Lauf gegen den Hebel, er öffnet das Tor.',tp:'Lauf gegen den Hebel, er öffnet das Tor.'},
  {x:90.4,b:3,pc:'Der Nachtwächter! Duck dich mit C hinter den Fässern, wenn sein Licht kommt.',tp:'Der Nachtwächter! Duck dich hinter den Fässern, wenn sein Licht kommt.'},
  {x:127,b:3,pc:'Fässer rollen den Berg herunter. Drüberspringen!',tp:'Fässer rollen den Berg herunter. Drüberspringen!'},
  {x:172,b:4,pc:'Hufe … Lauf! Unter tiefen Ästen durchrollen.',tp:'Hufe … Lauf! Unter tiefen Ästen durchrollen.'},
];

const R=zufall(1649);
const q=(x0,x1,y0,y1,z0=-3,z1=3,o={})=>{const s={x0,x1,y0,y1,z0,z1,...o};fest.push(s);return s};
const zyl=(a,b,h,n=10,m=1)=>new T.CylinderGeometry(a,b,h,n,m);
const lampe=(x,y,z,farbe=0xffa347,kraft=14,weite=9,flacker=.12)=>lampen.push({x,y,z,farbe:new T.Color(farbe),kraft,weite,flacker,p:R()*9});
const WARM=[[4.2,2.1,.7],[3.6,1.5,.42],[4.4,2.7,1.2],[2.2,2.5,2.9]];
const glueh=(i=0,k=1)=>new T.Color().setRGB(...WARM[i].map(v=>v*k));

export function baueLevel(szene){
  const B=new Bau(szene);
  const rohr=(pts,r,mat,f,n=20,s=6)=>B.teil(new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(p=>new T.Vector3(...p))),n,r,s),mat,f);

  function fenster(x,y,z,w,h,an,laden=true){const c=an?glueh(R()*3|0,.45+R()*.45):new T.Color(0x0d1526);
    B.kiste(w,h,.04,x,y,z+.02,an?M.licht:M.eisen,c);const f=0x3a2a1e;
    for(const s of[-1,1]){B.kiste(.09,h+.18,.13,x+s*(w/2+.03),y,z+.05,M.holz,f);B.kiste(w+.2,.09,.15,x,y+s*(h/2+.04),z+.05,M.holz,f)}
    B.kiste(.045,h,.07,x,y,z+.05,M.holz,f);B.kiste(w,.045,.07,x,y+h*.12,z+.05,M.holz,f);
    if(laden){const l=[0x3f6b5c,0x7a3b32,0x3b5478,0x7b6a35][R()*4|0];for(const s of[-1,1])B.kiste(w*.52,h+.08,.06,x+s*(w*.78+.06),y+R()*.05,z+.07,M.holz,l,0,s*-(.15+R()*.3),(R()-.5)*.08)}}
  const PUTZ=[0xffe0b0,0xe9c4a0,0xd8d7c0,0xf0b48c,0xc4d3cf,0xe8d08e];
  // Fachwerkhaus; vorne liegt bei z = 0 der Gruppe, Tiefe geht nach hinten
  function haus(x,y,z,w,stock,{h=2.7,d=5,an=.5,dach=1.1,krumm=1,hell=1}={}){const s=R()*9,p=PUTZ[R()*PUTZ.length|0],bf=new T.Color(0x4a3222).multiplyScalar(.8+R()*.5);const H=stock*h;
    const biege=v=>{const k=v.y/H;v.x+=(Math.sin(v.y*.42+s)*.13*k+(v.x)*.035*k+Math.sin(s)*.22*k*k)*krumm;v.y+=Math.sin(v.x*.8+s)*.05*krumm};
    B.gruppe(x,y,z,()=>{
      for(let k=0;k<stock;k++){const v=k*.16,W=w+v*2,Y=k*h;
        B.kiste(W,h,d+v,0,Y+h/2,-(d+v)/2+v,k?M.putz:M.stein,k?p:0xcfc3b4,0,0,0,hell);
        B.kiste(W+.14,.2,.16,0,Y+h-.08,v+.04,M.holz,bf);
        if(k){B.kiste(W+.14,.18,.16,0,Y+.1,v+.04,M.holz,bf);const n=Math.max(3,Math.round(W/1.05));
          for(let i=0;i<=n;i++){const X=-W/2+i*W/n;B.kiste(.17,h,.13,X,Y+h/2,v+.04,M.holz,bf);
            if(i<n){const fx=X+W/n/2,f=(i+k)%2===0;if(f)fenster(fx,Y+h*.54,v,W/n*.5,h*.42,R()<an,W/n>1.2);
              else{B.kiste(.13,h*1.02,.1,fx,Y+h/2,v+.03,M.holz,bf,0,0,(i%4<2?1:-1)*Math.atan(W/n/h)*.92);if(R()<.5)B.kiste(W/n,.12,.1,fx,Y+h*.5,v+.03,M.holz,bf)}}}
          for(let i=0;i<W;i+=.7)B.kiste(.16,.2,.3,-W/2+.3+i,Y-.08,v-.02,M.holz,bf)}
        else{const tx=(R()-.5)*w*.4;B.kiste(1.05,2,.1,tx,1,.03,M.holz,[0x5a3a26,0x2f5148,0x6a2e28][R()*3|0]);B.kiste(1.3,.16,.2,tx,2.08,.05,M.holz,bf);for(const e of[-1,1])if(Math.abs(tx+e*w*.33)<w/2-.6)fenster(tx+e*w*.33,1.5,0,.75,.95,R()<an)}}
      // Satteldach, Giebel zur Straße
      const v=(stock-1)*.16,W=w/2+v+.35,Dh=W*dach,D=d+v+.7,f=new T.Shape([new T.Vector2(-W+.3,0),new T.Vector2(W-.3,0),new T.Vector2(0,Dh-.3)]);
      B.teil(new T.ExtrudeGeometry(f,{depth:.1,bevelEnabled:false}),M.putz,p,0,H,v-.06,0,0,0,hell);
      const L=Math.hypot(W,Dh);for(const e of[-1,1]){B.kiste(L+.1,.16,D,e*W/2,H+Dh/2,-D/2+v+.35,M.ziegel,0xe8b7a0,0,0,-e*Math.atan2(Dh,W),1);B.kiste(L,.16,.12,e*W/2,H+Dh/2-.1,v+.3,M.holz,bf,0,0,-e*Math.atan2(Dh,W))}
      B.kiste(.15,Dh-.2,.1,0,H+Dh/2-.1,v+.06,M.holz,bf);B.kiste(W,.14,.1,0,H+Dh*.42,v+.06,M.holz,bf);fenster(0,H+Dh*.24,v+.02,.6,.62,R()<an+.2,false);
      if(R()<.7){const e=R()<.5?-1:1;B.kiste(.55,1.5,.55,e*W*.45,H+Dh*.75,-d*.45,M.stein,0xc99a84)}
    },{biege})}

  // Begehbares Dach: oben flach, zur Kamera hin schräg mit Ziegeln, darunter die Hausfront
  function dach(x0,x1,y,{an=.6}={}){const w=x1-x0,c=(x0+x1)/2;q(x0,x1,y-1.2,y,-2.4,2);
    const f=new T.Shape([new T.Vector2(-4.4,-2.1),new T.Vector2(3.6,-2.1),new T.Vector2(1.75,0),new T.Vector2(-2.4,0)]);
    B.teil(new T.ExtrudeGeometry(f,{depth:w,bevelEnabled:false,steps:Math.ceil(w/2)}),M.ziegel,0xffc9b0,x0,y-.03,0,0,Math.PI/2,0);
    B.kiste(w+.1,.09,.5,c,y+.0,1.5,M.holz,0x9a7350);for(let i=0;i<w;i+=.42)B.kiste(.36,.13,.24,x0+.2+i,y+.02,-2.3,M.ziegel,0xffb79c,0,0,(R()-.5)*.1);
    B.kiste(w-.5,y+1,5.6,c,(y-2.1-1)/2-.4,.1,M.putz,PUTZ[R()*6|0]);const bf=0x4a3222,n=Math.round(w/1.25);
    for(let k=0;k<2;k++){const Y=y-2.3-k*2.5;B.kiste(w-.3,.2,.2,c,Y,2.95,M.holz,bf);for(let i=0;i<=n;i++){const X=x0+.35+i*(w-.7)/n;B.kiste(.17,2.5,.14,X,Y-1.25,2.96,M.holz,bf);if(i<n&&(i+k)%2)fenster(X+(w-.7)/n/2,Y-1.2,2.9,.62,1,R()<an);else if(i<n)B.kiste(.12,2.6,.1,X+(w-.7)/n/2,Y-1.25,2.94,M.holz,bf,0,0,.42*(i%4?1:-1))}}
    B.kiste(w+.2,.12,.16,c,y-2.1,3.6,M.eisen,0x59646a)}
  function kamin(x,y,h=1.15){B.kiste(1,h,1.5,x,y+h/2,-.5,M.stein,0xd79a80);B.kiste(1.2,.16,1.7,x,y+h,-.5,M.stein,0xa9998c);for(const d of[-.35,.35])B.teil(zyl(.13,.17,.4,8),M.ziegel,0xffb090,x,y+h+.25,-.5+d);q(x-.55,x+.55,y,y+h+.05,-3,3);B.kiste(1,h,1.6,x,y+h/2,1,M.stein,0xcf957c)}
  function laterne(x,y,z,{h=3.1,arm=0,k=16}={}){B.teil(zyl(.05,.09,h,8),M.eisen,0x2c3138,x,y+h/2,z);B.teil(zyl(.16,.2,.25,8),M.eisen,0x2c3138,x,y+.12,z);const X=x+arm;
    if(arm)rohr([[x,y+h-.3,z],[x+arm*.3,y+h+.25,z],[X,y+h+.25,z]],.035,M.eisen,0x2c3138,8);const Y=y+h+(arm?-.1:.2);
    B.teil(zyl(.2,.13,.42,6),M.licht,glueh(0,1.15),X,Y,z);B.teil(new T.ConeGeometry(.3,.26,6),M.eisen,0x2c3138,X,Y+.34,z);B.teil(zyl(.22,.22,.05,6),M.eisen,0x2c3138,X,Y+.2,z);lampe(X,Y,z+.15,0xffa040,k,10)}
  function fass(x,y,z,s=1,rz=0){const p=[];for(let i=0;i<=8;i++){const t=i/8;p.push(new T.Vector2(.3+Math.sin(t*Math.PI)*.1,t*.95))}
    B.gruppe(x,y,z,()=>{B.teil(new T.LatheGeometry(p,14),M.holz,0xc08a5a);B.teil(zyl(.29,.29,.03,14),M.holz,0x9a6a42,0,.93,0);for(const h of[.14,.36,.62,.82])B.teil(new T.TorusGeometry(.3+Math.sin(h/.95*Math.PI)*.1,.018,5,16),M.eisen,0x5a6068,0,h,0,Math.PI/2)},{s,rz})}
  function kistchen(x,y,z,s=1,ry=0,f=0xb98a5c){B.gruppe(x,y,z,()=>{B.kiste(s*.94,s*.94,s*.94,0,s/2,0,M.holz,f);for(const a of[-1,1])for(const b of[-1,1]){B.kiste(.1*s,s,.1*s,a*.45*s,s/2,b*.45*s,M.holz,0x7a5636);B.kiste(s,.1*s,.1*s,0,s/2+a*.45*s,b*.45*s,M.holz,0x7a5636)}},{ry})}
  function gras(x0,x1,y,z0,z1,n,f=0x6d8a4c){const p=[],k=[];for(let i=0;i<n;i++){const x=x0+R()*(x1-x0),z=z0+R()*(z1-z0),h=.14+R()*.34;for(let j=0;j<4;j++){const a=R()*6.3,b=.05+R()*.05,l=(R()-.5)*.3;p.push(x+Math.cos(a)*b,y,z+Math.sin(a)*b,x-Math.cos(a)*b,y,z-Math.sin(a)*b,x+l,y+h*(.6+R()*.5),z+l*.4)}}
    const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.computeVertexNormals();const nn=g.attributes.normal;for(let i=0;i<nn.count;i++)nn.setXYZ(i,0,.9,.4);B.teil(g,M.glatt,f)}
  function baum(x,y,z,r=.42,h=13,f=0xb8a594){const s=R()*9;B.gruppe(x,y,z,()=>{const g=zyl(r*.62,r,h,9,9),p=g.attributes.position;
      for(let i=0;i<p.count;i++){const Y=p.getY(i)+h/2,a=Math.atan2(p.getZ(i),p.getX(i)),k=1+Math.exp(-Y*1.8)*(.7+.5*Math.sin(a*5+s))+.1*Math.sin(a*3+Y+s);p.setXYZ(i,p.getX(i)*k+Math.sin(Y*.35+s)*.22,Y,p.getZ(i)*k)}g.computeVertexNormals();B.teil(g,M.rinde,f);
      for(let i=0;i<6;i++){const Y=3+R()*(h-4),a=R()*6.3,l=.8+R()*1.6;rohr([[0,Y,0],[Math.cos(a)*l*.5,Y+.1,Math.sin(a)*l*.5],[Math.cos(a)*l,Y-.25,Math.sin(a)*l]],.05,M.rinde,f,4,4)}
      if(z<-3)for(let i=0;i<4;i++)B.teil(new T.ConeGeometry(2.3-i*.4,2.6,9,2,true),M.glatt,[0x2f5a4c,0x376650,0x2b4f50][i%3],0,h*.5+i*1.7,0,0,R()*3)})}
  function kuerbis(x,y,z,s=.3,an=true){const g=new T.SphereGeometry(s,18,12),p=g.attributes.position;for(let i=0;i<p.count;i++){const a=Math.atan2(p.getZ(i),p.getX(i)),k=.9+.1*Math.abs(Math.cos(a*4));p.setXYZ(i,p.getX(i)*k,p.getY(i)*.8,p.getZ(i)*k)}g.computeVertexNormals();
    B.teil(g,M.glatt,0xe0782a,x,y+s*.75,z);B.teil(zyl(.03,.05,.14,6),M.holz,0x6d7a3c,x,y+s*1.6,z,0,0,.3);
    if(an){for(const e of[-1,1])B.teil(new T.CircleGeometry(s*.2,3),M.licht,glueh(0,1.1),x+e*s*.36,y+s*.98,z+s*.93,-.2,e*.3,Math.PI/2);B.teil(new T.PlaneGeometry(s*.85,s*.16),M.licht,glueh(0,1.1),x,y+s*.55,z+s*.95,.15);lampe(x,y+s,z+s+.3,0xff8a30,5,4,.25)}}
  function mauer(x0,x1,y,h,z,d=.5,f=0xe0d6c6){B.kiste(x1-x0,h,d,(x0+x1)/2,y+h/2,z,M.stein,f);for(let x=x0+.3;x<x1;x+=.62)B.kiste(.58,.13,d+.14,x,y+h+.05,z,M.stein,0xf0e6d6,0,(R()-.5)*.06,(R()-.5)*.06)}
  const boden=(x0,x1,y,mat,f=0xffffff,z0=-9,z1=5.5)=>{for(let x=x0;x<x1-.01;x+=6){const w=Math.min(6,x1-x);B.teil(new T.BoxGeometry(w,1.2,z1-z0,3,1,5),mat,f,x+w/2,y-.6,(z0+z1)/2);B.kiste(w,8,.4,x+w/2,y-4.4,z1-.1,M.stein,0xb8aca8)}};

  // ---------- 1 Dachkammer
  q(-4,13.4,5,7);q(-4,-3,7,14);q(13,13.5,7,8.5);q(13,13.5,10.6,14);
  B.kiste(17.6,.3,5.2,4.7,6.85,-.1,M.holz,0xd8a878);B.kiste(17.4,5.5,.2,4.7,9.6,-2.6,M.putz,0xe0a987);
  for(let i=0;i<8;i++){B.kiste(.2,5.5,.16,-3.3+i*2.34,9.6,-2.46,M.holz,0x6b4830);if(i<7)B.kiste(2.7,.16,.12,-2.1+i*2.34,8.2,-2.45,M.holz,0x6b4830,0,0,i%2?.35:-.35)}
  for(let i=0;i<9;i++)B.kiste(.2,.26,3.6,-3.2+i*2,12.1,-1,M.holz,0x5a3c28,.42);B.kiste(17.6,.24,.24,4.7,11.2,-2.3,M.holz,0x5a3c28);
  B.kiste(.4,5,4.4,-3.2,9.4,-.5,M.putz,0xc98f74);B.kiste(.5,1.5,4.6,13.25,7.75,-.3,M.putz,0xd19a7c);B.kiste(.5,2.4,4.6,13.25,11.8,-.3,M.putz,0xd19a7c);
  B.kiste(.75,.12,4.3,13.2,8.5,-.3,M.holz,0x8a6040);B.kiste(.6,.16,4.3,13.2,10.62,-.3,M.holz,0x8a6040);B.kiste(.2,2.2,.16,13.3,9.55,-2.4,M.holz,0x8a6040);
  B.kiste(17.6,1.9,.3,4.7,5.8,2.35,M.holz,0x5a3c28);
  B.kiste(2.7,.35,1.5,-1.2,7.35,-1.5,M.holz,0x9a6a44);B.kiste(2.5,.32,1.4,-1.2,7.65,-1.5,M.glatt,0xe9dfc9);B.kiste(1.7,.2,1.55,-.7,7.8,-1.48,M.glatt,0xb5473f,0,0,.03);B.kiste(.7,.22,1,-2.1,7.92,-1.5,M.glatt,0xf4ecd8,0,.1,.12);B.kiste(.14,1.6,1.6,-2.65,7.8,-1.5,M.holz,0x7a5034);B.kiste(.14,1,1.6,.2,7.5,-1.5,M.holz,0x7a5034);
  B.teil(zyl(1.5,1.5,.03,24),M.glatt,0x35657a,2.4,7.02,.3);B.teil(zyl(1.15,1.15,.035,24),M.glatt,0xe0b04a,2.4,7.025,.3);B.teil(zyl(.8,.8,.04,24),M.glatt,0xb5473f,2.4,7.03,.3);
  q(5,7,7,7.85,-3,3);B.kiste(2,.85,2.6,6,7.42,-.6,M.holz,0xa5683c);B.kiste(2.1,.1,2.7,6,7.86,-.6,M.holz,0xc68a55);for(const e of[-.6,.6])B.kiste(.12,.88,2.74,6+e,7.43,-.6,M.eisen,0x7a6a4a);
  B.kiste(1.6,3.4,.8,4,8.7,-2.1,M.holz,0x6f8a7a);B.kiste(.05,3,.05,4,8.7,-1.68,M.holz,0x3a4a40);
  for(let i=0;i<11;i++)B.kiste(.12+R()*.08,.4+R()*.2,.34,7.7+i*.19,9.25,-2.25,M.glatt,[0xb5473f,0x35657a,0xe0b04a,0x5c7a4a,0xd9cbb0][i%5],0,0,i===10?-.3:0);B.kiste(2.6,.09,.5,8.7,8.98,-2.25,M.holz,0x8a6040);
  B.gruppe(9.2,7,-1.95,()=>{rohr([[-.35,0,.3],[-.2,.45,0],[-.35,.8,-.2]],.04,M.holz,0xc98a50,6);B.kiste(.9,.08,.3,0,.42,0,M.holz,0xd0884a);B.kiste(.24,.6,.22,.42,.7,0,M.holz,0xd0884a,0,0,-.3);B.kiste(.42,.22,.2,.6,.98,0,M.holz,0xd0884a,0,0,-.25);for(const e of[-.13,.13])rohr([[-.6,.1,e],[0,0,e],[.65,.12,e]],.03,M.holz,0xb5473f,8)});
  rohr([[2.2,12,-.6],[2.2,10.6,-.6]],.015,M.eisen,0x222222,2);B.teil(new T.ConeGeometry(.42,.3,14,1,true),M.eisen,0xb5473f,2.2,10.55,-.6);B.teil(new T.SphereGeometry(.13,10,8),M.licht,glueh(0,1.6),2.2,10.38,-.6);lampe(2.2,10.1,-.3,0xffb060,26,10,.05);lampe(8.8,9.6,-1.3,0xff9a55,9,6,.1);
  B.teil(new T.SphereGeometry(.1,8,8),M.licht,glueh(0,1.2),8.1,9.2,-1.9);

  // ---------- 2 Dächer
  dach(14,21,6.4);dach(23.6,31,7.2);kamin(27.6,7.2);dach(33.8,40.4,5.7);kamin(37.4,5.7,1);dach(43.4,50,4.3);
  q(50.8,53,-1,2.2);B.kiste(2.2,2.2,3.6,51.9,1.1,0,M.holz,0xa87850);for(let i=0;i<3;i++)kistchen(51.4+i*.7,2.2,-1.5,.5,R(),0xc89868);
  // Wäscheleine zwischen den Häusern
  rohr([[31,9.6,-2.6],[32.4,9.1,-2.6],[33.9,9.5,-2.6]],.015,M.eisen,0xbbbbbb,8,4);for(let i=0;i<4;i++)B.kiste(.42,.62,.02,31.5+i*.6,8.82,-2.6,M.glatt,[0xf0e6d0,0xb5473f,0x6f9aa5,0xe0b04a][i],0,0,(R()-.5)*.14);
  laterne(20.2,6.4,-1.9,{h:1.5,k:9});laterne(35,5.7,-1.9,{h:1.5,k:9});kuerbis(44.6,4.3,-1.5,.32);
  for(let i=0;i<9;i++)haus(12+i*5.6,-3,-10-(i%3)*3.4,4.6+R()*.8,3,{d:4,an:.42,h:2.9});
  gegnerStart.push({t:'krabb',x:37.4,y:7.2,z:-.5},{t:'krabb',x:46.5,y:6.6,z:-1.4});

  // ---------- 3 Altstadt
  q(50.5,122.2,-3,0,-9,9);boden(50,122.2,0,M.pflaster,0xc9c3cf);
  let hx=52;while(hx<86){const w=4.3+R()*1.5;haus(hx+w/2,0,-2.9-R()*.5,w,hx>58&&hx<64?2:3,{d:4.5,an:.55});hx+=w+.25+(R()<.25?.9:0)}
  for(let i=0;i<6;i++)haus(52+i*6.6,1.6,-13-R()*4,5.4,3,{d:4,an:.35});
  B.teil(zyl(.42,.5,.9,12),M.rinde,0xd8b896,57.6,.45,-1.9);laterne(56,0,-1.95,{arm:.5});laterne(66.5,0,-1.95,{arm:-.5});laterne(80,0,-2,{h:3.4,arm:.5});
  kuerbis(60.1,0,-1.9,.36);kuerbis(73,0,-1.9,.3);kuerbis(72.4,0,-1.7,.2,false);
  // Brunnen im Hintergrund
  B.gruppe(69.8,0,-1.95,()=>{B.teil(zyl(1.05,1.15,.7,8),M.stein,0xe6dccb,0,.35,0);B.teil(zyl(.9,.9,.04,16),M.eisen,0x5a93b0,0,.66,0);B.teil(zyl(.18,.24,1.9,8),M.stein,0xe6dccb,0,1.2,0);B.teil(new T.SphereGeometry(.27,12,8),M.stein,0xf4e6c8,0,2.3,0)});
  // Marktstand
  B.gruppe(63.6,0,-1.95,()=>{B.kiste(2.4,.1,.9,0,.95,0,M.holz,0xb98a5c);for(const a of[-1.1,1.1]){B.kiste(.1,2.3,.1,a,1.15,.35,M.holz,0x7a5636);B.kiste(.1,2.3,.1,a,1.15,-.35,M.holz,0x7a5636)}for(let i=0;i<8;i++)B.kiste(.325,.05,1.5,-1.14+i*.325,2.4,.1,M.glatt,i%2?0xf2e6cc:0xc2483c,.28);for(let i=0;i<7;i++)B.teil(new T.SphereGeometry(.12,8,6),M.glatt,[0xd8a04a,0xb5473f,0x7a9a4a][i%3],-.9+i*.3,1.1,.1)});
  // Gerüst mit Hebel und Tor
  q(80.6,85,0,3.4);for(const X of[80.8,82.8,84.7])for(const z of[-1.5,1.35])B.kiste(.16,3.4,.16,X,1.7,z,M.holz,0x9a6a44);B.kiste(4.5,.16,3.3,82.8,3.33,-.1,M.holz,0xc08a5a);B.kiste(.1,3.1,3,80.75,1.65,-.1,M.holz,0x8a5e3c);B.kiste(4.4,.12,.1,82.8,1.8,1.38,M.holz,0x9a6a44,0,0,.62);for(let i=0;i<3;i++)fass(81.6+i*1.2,0,.3-i*.4);
  B.kiste(.5,.12,.5,hebel.x+.1,3.45,0,M.eisen,0x59646a);
  bewegt.tor=q(86.1,86.5,0,7);for(const z of[-2.1,2])B.kiste(.8,5,.7,86.3,2.5,z,M.stein,0xe0d2be);B.kiste(.9,.9,5,86.3,5.4,0,M.stein,0xe0d2be);B.kiste(1.1,.2,5.2,86.3,5.95,0,M.stein,0xf0e2ce);
  gegnerStart.push({t:'schlaf',x:66,y:0,z:-.6},{t:'schlaf',x:71.5,y:0,z:.6},{t:'schlaf',x:73.6,y:0,z:-.7},{t:'krabb',x:78.8,y:4.2,z:-1.3});

  // ---------- 4 Kirche und Nachtwächter
  B.gruppe(98,0,-24,()=>{const p=0xf0dcc0;B.kiste(16,8,8,9.5,4,0,M.putz,p);const f=new T.Shape([new T.Vector2(-4.8,0),new T.Vector2(4.8,0),new T.Vector2(0,5.6)]);B.teil(new T.ExtrudeGeometry(f,{depth:16.6,bevelEnabled:false}),M.ziegel,0xffc4a8,1.3,8,0,0,Math.PI/2,0);
    B.kiste(5,17,5,-1,8.5,0,M.putz,p);for(const e of[-1,1])B.kiste(.5,17,.3,-1+e*2.4,8.5,2.5,M.stein,0xffffff);B.kiste(5.5,.4,5.5,-1,17,0,M.stein,0xffffff);B.teil(new T.ConeGeometry(3.9,11,4,1),M.ziegel,0xff9f86,-1,22.6,0,0,Math.PI/4);
    B.teil(new T.CircleGeometry(1.25,28),M.licht,glueh(2,.75),-1,14.2,2.56);B.kiste(.1,.95,.04,-1,14.6,2.6,M.schwarz,0xffffff);B.kiste(.1,.7,.04,-.75,14.1,2.6,M.schwarz,0xffffff,0,0,1.2);
    for(let i=0;i<4;i++){B.kiste(1.1,3.6,.1,4+i*3.6,4,4.02,M.licht,glueh(0,.6));B.kiste(.1,3.6,.14,4+i*3.6,4,4.04,M.eisen,0x222222);B.kiste(1.1,.1,.14,4+i*3.6,4.6,4.04,M.eisen,0x222222)}B.kiste(1.3,2.6,.1,-1,1.3,2.52,M.holz,0x7a4a30)});
  mauer(88,121,0,1.15,-3.1);
  for(let i=0;i<22;i++){const x=89+R()*31,z=-9-R()*7;B.gruppe(x,0,z,()=>{if(R()<.5){B.kiste(.75,1.1,.18,0,.5,0,M.stein,0xd0d4d2);B.teil(zyl(.375,.375,.18,14,1),M.stein,0xd0d4d2,0,1.05,0,Math.PI/2)}else{B.kiste(.2,1.5,.18,0,.7,0,M.stein,0xc4c8c8);B.kiste(.8,.2,.18,0,1.05,0,M.stein,0xc4c8c8)}},{rz:(R()-.5)*.24,ry:(R()-.5)*.4});if(R()<.4)kuerbis(x+.7,0,z+.4,.22,R()<.5)}
  for(let i=0;i<5;i++)baum(90+i*7.4,0,-13-R()*5,.45,12);gras(88,121,0,-9,-3.4,260,0x5f8a62);
  verstecke.forEach((x,i)=>{fass(x-.62,0,-1.15,1.15);fass(x+.62,0,-1.15,1.15);if(i%2)kistchen(x,0,-1.3,.95,.2);else fass(x,0,-1.4,1.25);fass(x+.1,1.05,-1.25,.8)});
  // ---------- 5 Weinberg: Terrassen
  const TE=[[122.2,127,0],[127,132.5,1.35],[132.5,137,2.7],[141.4,147,4.05],[147,151.5,5.4],[155.6,160,6.7],[160,167,8]];
  for(const[a,b,y]of TE){q(a,b,y-4,y,-9,9);boden(a,b,y,M.erde,0xd8c8a4);mauer(a,a+.4,y-1.5,1.4,0,7.4);
    B.kiste(b-a,2.6,.4,(a+b)/2,y-1.3,5.4,M.stein,0xe6d8c0);
    for(let r=0;r<3;r++)rebe(a+.4,b-.3,y+r*.9,-2.7-r*2.3);gras(a,b,y,-2.3,-1.7,18,0x93a04c);gras(a,b,y,1.8,5,26,0x93a04c)}
  function rebe(a,b,y,z){B.kiste(b-a,1.2,2.2,(a+b)/2,y-.55,z-.6,M.erde,0xc8b890);for(let x=a;x<b;x+=1.25){B.kiste(.08,1.55,.08,x,y+.75,z,M.holz,0xa98660,0,0,(R()-.5)*.1);rohr([[x+.5,y,z],[x+.4,y+.4,z+.1],[x+.6,y+.8,z],[x+.3,y+1.15,z]],.045,M.rinde,0xa98a6a,6,5);
      for(let i=0;i<17;i++)B.teil(new T.CircleGeometry(.1+R()*.1,5),M.glatt,[0xc9822e,0xb8492c,0x9a9a3a,0xe0ac3c,0x6f8a3c][R()*5|0],x+R()*1.25,y+.5+R()*.95,z+(R()-.5)*.4,R()*2-1,R()*2-1,R()*3);
      if(R()<.6)for(let i=0;i<8;i++)B.teil(new T.SphereGeometry(.045,5,4),M.glatt,0x6a4a9a,x+.7+(R()-.5)*.1,y+.72-i*.028,z+.14+(R()-.5)*.1)}
    for(const h of[.7,1.15,1.45])B.kiste(b-a,.018,.018,(a+b)/2,y+h,z,M.eisen,0x999999)}
  for(const[x,y]of[[137.7,2.85],[139,3.15],[140.3,3.45],[152.2,5.55],[153.4,5.85],[154.7,6.2]])bretter.push({x0:x-.52,x1:x+.52,y0:y-.14,y1:y,z0:-1.7,z1:1.7});
  laterne(128,1.35,-1.95,{h:2.2,k:12});laterne(143,4.05,-1.95,{h:2.2,k:12});laterne(161,8,-1.95,{h:2.2,k:12});kuerbis(148.4,5.4,-1.8,.4);
  // Kelterhäuschen oben: hier rollen die Fässer los
  haus(164.5,8,-2.6,4.2,1,{h:2.8,d:3,an:1,krumm:.5});for(let i=0;i<3;i++)fass(163+i*.9,8,-1.9,1);
  gegnerStart.push({t:'schlaf',x:135.2,y:2.7,z:0},{t:'schlaf',x:145,y:4.05,z:.4},{t:'krabb',x:149.6,y:8,z:-1.2},{t:'schlaf',x:162.6,y:8,z:-.4,gross:1});

  // ---------- 6 Wald mit Verfolgung
  const WA=[[167,193],[196,214],[217.2,232],[235.2,253],[256,300]];
  for(const[a,b]of WA){q(a,b,5,9,-9,9);boden(a,b,9,M.erde,a>250?0xd8d0c0:0xb8b496);B.kiste(b-a,3,.4,(a+b)/2,7.4,5.4,M.erde,0x9a8a72);if(a<250)gras(a,b,9,-8.5,4.8,(b-a)*16,0x5d8f6a)}
  const stamm=(x,h=.75)=>{q(x-.4,x+.4,9,9+h);B.teil(zyl(.4,.44,7,11,5),M.rinde,0xd0b898,x,9+h-.4,-.4,Math.PI/2-.03);B.teil(new T.CircleGeometry(.4,12),M.holz,0xf0c890,x,9+h-.36,3.12)};
  const ast=x=>{q(x-.35,x+.35,9.72,13.5);baum(x+.2,9,-2.5,.5,12);rohr([[x,11.6,-2.5],[x+.1,10.4,-1.5],[x,10.05,0],[x-.1,10.1,1.6],[x+.2,10.8,3.4]],.27,M.rinde,0xc8b098,14,8);for(let i=0;i<9;i++)rohr([[x,10.1,-1.4+i*.4],[x+(R()-.5)*.6,11,-1.4+i*.4],[x+(R()-.5)*1.4,12.6,-1.4+i*.4]],.05,M.rinde,0xb09a84,5,4)};
  for(const x of[182,189.5,203,223,241])stamm(x);stamm(228.5,1.05);for(const x of[199.5,208.6,220.2,238,246.8])ast(x);
  for(let x=168;x<253;x+=1.5){const z=-3-R()*2;if(R()<.75)baum(x+R(),9,z,.3+R()*.22,12+R()*3);baum(x+R(),9,-6-R()*8,.35+R()*.25,13)}
  for(let x=169;x<252;x+=9+R()*5)baum(x,9,3.5+R(),.24,12,0x6a7078);
  for(let i=0;i<14;i++){const x=170+R()*80,z=-2.1-R()*1.5;B.teil(zyl(.04,.06,.2,7),M.glatt,0xf4e8d0,x,9.1,z);B.teil(new T.SphereGeometry(.17,10,6,0,7,0,1.6),M.glatt,0xd8433a,x,9.18,z);if(i%3===0){B.teil(new T.SphereGeometry(.09,8,6),M.licht,glueh(3,.7),x+.3,9.12,z);lampe(x+.3,9.5,z+.3,0x6fe0d8,6,5,.05)}}
  for(const x of[176,201,226,248])laterne(x,9,-2.1,{h:2.5,k:13});

  // ---------- 7 Schloss Solitude
  B.kiste(44,.06,13,278,9.02,-1.8,M.kies,0xfff0d8);
  for(const x of[269.6,284.4]){q(x-.85,x+.85,9,11.15);B.kiste(1.7,1.75,2.6,x,9.9,-.2,M.stein,0xf4e8d4);B.kiste(1.95,.22,2.9,x,11.05,-.2,M.stein,0xffffff);B.kiste(1.95,.3,2.9,x,9.15,-.2,M.stein,0xe8dcc8)}
  const bal=(x0,x1,y,z)=>{B.kiste(x1-x0,.14,.4,(x0+x1)/2,y+.95,z,M.stein,0xffffff);B.kiste(x1-x0,.16,.4,(x0+x1)/2,y+.08,z,M.stein,0xffffff);const p=[[.05,0],[.1,.14],[.12,.26],[.05,.5],[.08,.68],[.08,.75]].map(v=>new T.Vector2(...v));for(let x=x0+.2;x<x1;x+=.42)B.teil(new T.LatheGeometry(p,7),M.stein,0xffffff,x,y+.15,z);for(let x=x0;x<=x1+.1;x+=(x1-x0)/Math.round((x1-x0)/5))B.kiste(.5,1.15,.5,x,y+.55,z,M.stein,0xf4ece0)};
  bal(258,298,9,-6);
  B.gruppe(277,9,-19,()=>{const w=0xffeccb,g=0xd9c08a;const fen=(x,y,z,h=2.2,ry=0)=>{B.gruppe(x,y,z,()=>{B.kiste(.95,h,.08,0,0,0,M.licht,glueh(0,.42+R()*.4));B.teil(new T.CircleGeometry(.475,12,0,Math.PI),M.licht,glueh(0,.6),0,h/2,.04);B.kiste(.06,h+.4,.12,0,.2,.02,M.holz,0xf4ead8);B.kiste(.95,.06,.12,0,.2,.02,M.holz,0xf4ead8);for(const e of[-1,1])B.kiste(.12,h+.1,.16,e*.54,0,.02,M.stein,0xffffff)},{ry})};
    // Sockel mit Arkaden
    B.kiste(34,3.4,7,0,1.7,0,M.stein,0xeadfca);for(let i=0;i<11;i++){const x=-15+i*3;if(Math.abs(x)>3){B.kiste(1.6,2.1,.1,x,1.05,3.52,M.schwarz,0x99aacc);B.teil(new T.CircleGeometry(.8,14,0,Math.PI),M.schwarz,0x99aacc,x,2.1,3.56)}}
    B.kiste(35,.25,8,0,3.45,.2,M.stein,0xffffff);bal(-17.3,17.3,3.55,4);
    for(const e of[-1,1]){B.kiste(10.5,4.6,5,e*9.6,5.9,-.5,M.putz,w);B.kiste(11,.4,5.5,e*9.6,8.3,-.5,M.stein,0xffffff);for(let i=0;i<4;i++){fen(e*(5.9+i*2.45),5.6,2.04);B.kiste(.3,4.6,.16,e*(4.7+i*2.45),5.9,2.05,M.stein,0xffffff)}
      const f=new T.Shape([new T.Vector2(-3.1,0),new T.Vector2(3.1,0),new T.Vector2(1.9,2.4),new T.Vector2(-1.9,2.4)]);B.teil(new T.ExtrudeGeometry(f,{depth:10.8,bevelEnabled:false}),M.ziegel,0x8fa0b8,e*9.6-5.4,8.5,-.5,0,Math.PI/2,0);
      // geschwungene Treppe
      for(let i=0;i<17;i++){const t=i/16,a=t*1.35;B.kiste(1.5,.24+t*3.3,2.1,e*(1.4+Math.sin(a)*8.5),(.24+t*3.3)/2,9.6-(1-Math.cos(a))*6.2-t*1,M.stein,0xf4ead8,0,-e*a*.6)}}
    B.teil(zyl(4.5,4.5,6.4,28),M.putz,w,0,6.7,.6);B.teil(zyl(4.8,4.8,.45,28),M.stein,0xffffff,0,9.9,.6);B.teil(zyl(4.7,4.7,.3,28),M.stein,0xffffff,0,3.7,.6);
    for(let i=-2;i<=2;i++){const a=i*.42;fen(Math.sin(a)*4.52,6,.6+Math.cos(a)*4.52,2.9,a);const b=a+.21;B.teil(zyl(.2,.22,5.8,8),M.stein,0xffffff,Math.sin(b)*4.55,6.8,.6+Math.cos(b)*4.55);B.teil(new T.CircleGeometry(.38,14),M.licht,glueh(2,.6),Math.sin(a)*4.6,8.7,.6+Math.cos(a)*4.6,0,a)}
    const k=[];for(let i=0;i<=12;i++){const t=i/12;k.push(new T.Vector2(4.6*Math.cos(t*1.4)**.8,4.3*Math.sin(t*1.5)))}B.teil(new T.LatheGeometry(k,30),M.eisen,0x6f9c94,0,10.1,.6);for(let i=0;i<9;i++){const a=i*Math.PI*2/9;B.teil(new T.TorusGeometry(4.45,.07,5,14,1.35),M.eisen,g,0,10.1,.6,0,a)}
    B.teil(zyl(.7,.9,1,12),M.stein,0xffffff,0,14.7,.6);B.teil(new T.SphereGeometry(.45,14,10),M.licht,new T.Color(2.2,1.6,.6),0,15.6,.6);B.teil(new T.ConeGeometry(.1,1.4,8),M.eisen,g,0,16.6,.6)});
  for(const x of[262,274,280.5,293])laterne(x,9,-3.6,{h:3.3,k:18});for(const x of[266,277,288]){B.teil(new T.ConeGeometry(.75,2.4,12,3),M.glatt,0x3f7a58,x,10.7,-4.8);B.kiste(.9,.6,.9,x,9.3,-4.8,M.stein,0xf0e4d0)}
  kuerbis(260,9,-1.9,.42);kuerbis(295,9,-1.9,.42);
  bewegt.zu1=q(ARENA[0]-1,ARENA[0],9,20,-9,9,{aus:true});q(ARENA[1],ARENA[1]+1,9,20,-9,9);

  for(const[x,y]of[[6,8.7],[18,7.4],[27.6,9.4],[37.4,8],[47,5.4],[69.8,1.3],[84.3,4.6],[104,1],[134,3.8],[139,4.6],[149,6.4],[154.7,7.4],[186,10.2],[205.5,10],[228.5,11.1],[244,10.2],[269.6,12.2]])brezeln.push({x,y,z:0});
  B.fertig();
}
