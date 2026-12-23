// Oberflächen: alle Texturen werden beim Start gezeichnet, es gibt keine Bilddateien.
import * as T from '../vendor/three.min.js';

export function zufall(seed){let a=seed>>>0;return()=>{a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
const R=zufall(7), S=512;
const leinwand=(s=S)=>{const c=document.createElement('canvas');c.width=c.height=s;return c};

// Kachelbares Rauschen als Bild
const rausch=(()=>{const c=leinwand(256),x=c.getContext('2d'),d=x.createImageData(256,256),sum=new Float32Array(65536);
  for(const[n,g]of[[4,.4],[8,.27],[16,.18],[64,.15]]){const k=Array.from({length:n*n},R);
    for(let j=0;j<256;j++)for(let i=0;i<256;i++){const u=i/256*n,v=j/256*n,a=u|0,b=v|0;let f=u-a,h=v-b;f=f*f*(3-2*f);h=h*h*(3-2*h);
      const p=(q,r)=>k[(r%n)*n+q%n];sum[j*256+i]+=g*((p(a,b)*(1-f)+p(a+1,b)*f)*(1-h)+(p(a,b+1)*(1-f)+p(a+1,b+1)*f)*h)}}
  for(let i=0;i<65536;i++){const v=sum[i]*255;d.data.set([v,v,v,255],i*4)}x.putImageData(d,0,0);return c})();
export const rauschTex=new T.CanvasTexture(rausch);rauschTex.wrapS=rauschTex.wrapT=T.RepeatWrapping;

const grau=v=>`rgb(${v|0},${v|0},${v|0})`;
function schmutz(x,a,s=256,op='overlay'){x.save();x.globalAlpha=a;x.globalCompositeOperation=op;for(let i=0;i<S;i+=s)for(let j=0;j<S;j+=s)x.drawImage(rausch,i,j,s,s);x.restore()}

function flaeche(mal,{m=2,staerke=2,rauh=.9,metall=0}={}){
  const f=leinwand(),h=leinwand(),fx=f.getContext('2d'),hx=h.getContext('2d',{willReadFrequently:true});mal(fx,hx);
  const s=hx.getImageData(0,0,S,S).data,n=leinwand(),nx=n.getContext('2d'),d=nx.createImageData(S,S),w=S-1;
  for(let j=0;j<S;j++)for(let i=0;i<S;i++){const g=(a,b)=>s[((b&w)*S+(a&w))*4]/255;
    let a=(g(i-1,j)-g(i+1,j))*staerke,b=(g(i,j+1)-g(i,j-1))*staerke;const l=1/Math.hypot(a,b,1);d.data.set([(a*l*.5+.5)*255,(b*l*.5+.5)*255,(l*.5+.5)*255,255],(j*S+i)*4)}
  nx.putImageData(d,0,0);
  const t=c=>{const q=new T.CanvasTexture(c);q.wrapS=q.wrapT=T.RepeatWrapping;q.anisotropy=4;return q};
  const map=t(f);map.colorSpace=T.SRGBColorSpace;
  const mat=new T.MeshStandardMaterial({map,normalMap:t(n),roughness:rauh,metalness:metall,vertexColors:true});mat.userData.m=m;return mat}

const putz=flaeche((f,h)=>{f.fillStyle='#b9ae98';f.fillRect(0,0,S,S);h.fillStyle=grau(140);h.fillRect(0,0,S,S);schmutz(f,.75);schmutz(f,.5,128);schmutz(h,.8,128);schmutz(h,.5,64);
  for(let i=0;i<9;i++){let a=R()*S,b=R()*S;f.strokeStyle='rgba(40,34,28,.55)';h.strokeStyle='#222';for(const x of[f,h]){x.lineWidth=1.4;x.beginPath();x.moveTo(a,b)}
    for(let k=0;k<8;k++){a+=(R()-.5)*50;b+=R()*34;f.lineTo(a,b);h.lineTo(a,b)}f.stroke();h.stroke()}},{m:3,staerke:2.2});

const holz=flaeche((f,h)=>{for(let k=0;k<4;k++){const v=70+R()*26;f.fillStyle=`rgb(${v*1.15|0},${v*.86|0},${v*.62|0})`;f.fillRect(0,k*128,S,128);h.fillStyle=grau(150);h.fillRect(0,k*128,S,128);
    for(let i=0;i<34;i++){const y=k*128+R()*124+2,a=R()*.35;f.strokeStyle=`rgba(20,12,6,${a})`;h.strokeStyle=`rgba(0,0,0,${a})`;for(const x of[f,h]){x.lineWidth=.6+R()*2;x.beginPath();x.moveTo(0,y);x.bezierCurveTo(170,y+R()*8-4,340,y+R()*8-4,S,y);x.stroke()}}
    for(const x of[f,h]){x.fillStyle='#0a0705';x.fillRect(0,k*128,S,4);x.fillRect(R()*S,k*128,3,128)}}schmutz(f,.6)},{m:2,staerke:2.6,rauh:.82});

const pflaster=flaeche((f,h)=>{f.fillStyle='#15161a';f.fillRect(0,0,S,S);h.fillStyle='#000';h.fillRect(0,0,S,S);const n=8,q=S/n;
  for(let j=0;j<n;j++)for(let i=0;i<=n;i++){const x=i*q+(j%2?q/2:0)-q/2,y=j*q,v=74+R()*44,b=(R()-.5)*8;
    for(const u of[x]){const w=q-6,g=h.createRadialGradient(u+q/2,y+q/2,2,u+q/2,y+q/2,q*.62);g.addColorStop(0,'#fff');g.addColorStop(.6,'#bbb');g.addColorStop(1,'#333');
      f.fillStyle=`rgb(${v+b|0},${v|0},${v+4-b|0})`;h.fillStyle=g;for(const c of[f,h]){c.beginPath();c.roundRect(u+3,y+3,w,w-2+b*.3,13);c.fill()}}}schmutz(f,.7)},{m:2.4,staerke:3.2,rauh:.42});

const ziegel=flaeche((f,h)=>{f.fillStyle='#120d0d';f.fillRect(0,0,S,S);h.fillStyle='#000';h.fillRect(0,0,S,S);const w=64,q=64;
  for(let j=8;j>=-1;j--)for(let i=-1;i<=8;i++){const x=i*w+(j%2?32:0),y=j*q,v=60+R()*42,g=h.createLinearGradient(0,y,0,y+q*1.3);g.addColorStop(0,'#222');g.addColorStop(1,'#fff');
    f.fillStyle=`rgb(${v*1.35|0},${v*.72|0},${v*.6|0})`;h.fillStyle=g;for(const c of[f,h]){c.beginPath();c.roundRect(x+2,y-10,w-4,q+22,[0,0,26,26]);c.fill();c.strokeStyle='rgba(0,0,0,.6)';c.lineWidth=2;c.stroke()}}schmutz(f,.8)},{m:2,staerke:3,rauh:.7});

const stein=flaeche((f,h)=>{f.fillStyle='#1c1b1a';f.fillRect(0,0,S,S);h.fillStyle='#000';h.fillRect(0,0,S,S);
  for(let j=0;j<8;j++){let x=-R()*60;while(x<S){const w=60+R()*80,v=88+R()*46;f.fillStyle=`rgb(${v|0},${v*.95|0},${v*.85|0})`;h.fillStyle=grau(150+R()*90);for(const c of[f,h]){c.beginPath();c.roundRect(x+3,j*64+3,w-6,58,9);c.fill()}x+=w}}schmutz(f,.85);schmutz(h,.6,128)},{m:2.6,staerke:2.6});

const erde=flaeche((f,h)=>{f.fillStyle='#4a4033';f.fillRect(0,0,S,S);h.fillStyle=grau(120);h.fillRect(0,0,S,S);schmutz(f,.9);schmutz(h,1,128);
  for(let i=0;i<700;i++){const x=R()*S,y=R()*S,r=1+R()*5;f.fillStyle=['#6a4a26','#5a3a20','#3b3a24','#7a5a30','#2b2a22'][R()*5|0];h.fillStyle=grau(90+R()*160);for(const c of[f,h]){c.beginPath();c.ellipse(x,y,r,r*.5,R()*3,0,7);c.fill()}}},{m:3,staerke:2.4});

const rinde=flaeche((f,h)=>{f.fillStyle='#4c443b';f.fillRect(0,0,S,S);h.fillStyle=grau(170);h.fillRect(0,0,S,S);
  for(let i=0;i<150;i++){const x=R()*S,y=R()*S,l=40+R()*130;for(const c of[f,h]){c.strokeStyle='rgba(8,6,5,.65)';c.lineWidth=2+R()*5;c.beginPath();c.moveTo(x,y);c.bezierCurveTo(x+R()*16-8,y+l*.3,x+R()*16-8,y+l*.6,x+R()*10-5,y+l);c.stroke()}}schmutz(f,.7)},{m:1.6,staerke:3});

const kies=flaeche((f,h)=>{f.fillStyle='#777067';f.fillRect(0,0,S,S);h.fillStyle=grau(90);h.fillRect(0,0,S,S);for(let i=0;i<5200;i++){const x=R()*S,y=R()*S,v=80+R()*90;f.fillStyle=`rgb(${v|0},${v*.95|0},${v*.86|0})`;h.fillStyle=grau(v+60);for(const c of[f,h]){c.beginPath();c.arc(x,y,1+R()*2.6,0,7);c.fill()}}schmutz(f,.7)},{m:2.4,staerke:2});

const stoff=(farbe,r=.95)=>new T.MeshStandardMaterial({color:farbe,roughness:r,vertexColors:false});
const eisen=new T.MeshStandardMaterial({color:0xffffff,roughness:.5,metalness:.55,vertexColors:true});
const glatt=new T.MeshStandardMaterial({color:0xffffff,roughness:.95,vertexColors:true,side:T.DoubleSide});
const licht=new T.MeshBasicMaterial({vertexColors:true}); // Farben über 1 leuchten durch den Bloom
const schwarz=new T.MeshStandardMaterial({color:0x07080b,roughness:1,vertexColors:true});
export const M={putz,holz,pflaster,ziegel,stein,erde,rinde,kies,eisen,glatt,licht,schwarz};
export {stoff};
