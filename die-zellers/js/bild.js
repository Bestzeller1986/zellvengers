// Bildaufbau: Szene, Leuchten (Bloom), Tiefenunschärfe, Farbstimmung. Dazu Teilchen und Himmel.
import * as T from '../vendor/three.min.js';
import {rauschTex} from './stoff.js';

const VS='varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}';
export class Bild{
  constructor(r,stufe){this.r=r;this.stufe=stufe;this.q=new T.Mesh(new T.PlaneGeometry(2,2));this.q.frustumCulled=false;this.sz=new T.Scene();this.sz.add(this.q);this.kam=new T.Camera();
    const o={type:T.HalfFloatType};this.a=new T.WebGLRenderTarget(4,4,{...o,samples:stufe>1?4:stufe?2:0});this.a.depthTexture=new T.DepthTexture(4,4,T.UnsignedIntType);
    this.d=[0,1,2,3].map(()=>new T.WebGLRenderTarget(4,4,{...o,depthBuffer:false}));this.up=[0,1,2].map(()=>new T.WebGLRenderTarget(4,4,{...o,depthBuffer:false}));
    const m=(f,u)=>new T.ShaderMaterial({vertexShader:VS,fragmentShader:'varying vec2 u;uniform sampler2D t;uniform vec2 p;'+f,uniforms:{t:{value:null},p:{value:new T.Vector2()},...u},depthTest:false,depthWrite:false});
    const box='vec3 g(vec2 o){return min(texture2D(t,u+o*p).rgb,vec3(14.));}';
    this.runter=m(box+'void main(){vec3 c=g(vec2(0))*4.+g(vec2(1,1))+g(vec2(-1,1))+g(vec2(1,-1))+g(vec2(-1,-1));gl_FragColor=vec4(c/8.,1.);}');
    this.hoch=m(box+'uniform sampler2D b;void main(){vec3 c=g(vec2(2,0))+g(vec2(-2,0))+g(vec2(0,2))+g(vec2(0,-2))+2.*(g(vec2(1,1))+g(vec2(-1,1))+g(vec2(1,-1))+g(vec2(-1,-1)));gl_FragColor=vec4(c/12.*.62+texture2D(b,u).rgb*.5,1.);}',{b:{value:null}});
    this.ende=m(`uniform sampler2D b,w,z;uniform float zeit,nah,fern,fokus,weh,schwarz,seite;
      float li(float d){return nah*fern/(fern-d*(fern-nah));}
      vec3 aces(vec3 x){return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.);}
      void main(){vec2 c=u-.5;float d=li(texture2D(z,u).r);float k=smoothstep(4.5,20.,d-fokus)*.8+smoothstep(2.2,5.,fokus-d);
        vec3 s=texture2D(t,u).rgb,x=mix(s,texture2D(w,u).rgb,clamp(k,0.,1.));x+=max(texture2D(b,u).rgb-.16,0.)*.34;
        float l=dot(x,vec3(.3,.59,.11));x=mix(vec3(l),x,1.16);x*=1.42;x+=vec3(.012,.012,.028);x=aces(x);x=pow(x,vec3(1./2.2));
        x=mix(x,x*vec3(1.05,1.,.94),smoothstep(.25,.8,x.g));float v=smoothstep(.98,.28,length(c*vec2(min(seite*.62,1.1),1.02)));x*=mix(.52,1.,v);x=mix(x,vec3(.75,.12,.1),weh*(1.-v)*.8);
        x+=(fract(sin(dot(gl_FragCoord.xy+zeit*61.,vec2(12.9898,78.233)))*43758.5453)-.5)*.026;gl_FragColor=vec4(x*(1.-schwarz),1.);}`,{b:{value:null},w:{value:null},z:{value:null},zeit:{value:0},nah:{value:.1},fern:{value:120},fokus:{value:9},weh:{value:0},schwarz:{value:0},seite:{value:1.7}})}
  groesse(w,h){this.a.setSize(w,h);let a=w,b=h;this.d.forEach((t,i)=>{a=Math.max(2,a>>1);b=Math.max(2,b>>1);t.setSize(a,b);if(i<3)this.up[i].setSize(a,b)});this.ende.uniforms.seite.value=w/h}
  lauf(m,ziel,quelle){m.uniforms.t.value=quelle.texture;m.uniforms.p.value.set(1/quelle.width,1/quelle.height);this.q.material=m;this.r.setRenderTarget(ziel);this.r.render(this.sz,this.kam)}
  male(szene,kam){const{r,a,d,up}=this;r.setRenderTarget(a);r.render(szene,kam);const auto=r.shadowMap.autoUpdate;r.shadowMap.autoUpdate=false;let v=a;for(const t of d){this.lauf(this.runter,t,v);v=t}
    for(let i=2;i>=0;i--){this.hoch.uniforms.b.value=d[i].texture;this.lauf(this.hoch,up[i],v);v=up[i]}
    const e=this.ende.uniforms;e.b.value=up[0].texture;e.w.value=d[1].texture;e.z.value=a.depthTexture;e.nah.value=kam.near;e.fern.value=kam.far;this.lauf(this.ende,null,a);r.shadowMap.autoUpdate=auto}
}

// Teilchen: ein gemeinsamer Vorrat für Funken, Staub und Sternchen
export class Teilchen{
  constructor(sz,n=500){this.n=n;this.i=0;this.d=Array.from({length:n},()=>({l:0}));const g=this.g=new T.BufferGeometry();this.p=new Float32Array(n*3);this.c=new Float32Array(n*4);g.setAttribute('position',new T.BufferAttribute(this.p,3));g.setAttribute('f',new T.BufferAttribute(this.c,4));this.s=new Float32Array(n);g.setAttribute('s',new T.BufferAttribute(this.s,1));
    this.m=new T.ShaderMaterial({uniforms:{h:{value:700}},transparent:true,depthWrite:false,vertexShader:'attribute vec4 f;attribute float s;uniform float h;varying vec4 c;void main(){c=f;vec4 q=modelViewMatrix*vec4(position,1.);gl_PointSize=s*h/-q.z;gl_Position=projectionMatrix*q;}',fragmentShader:'varying vec4 c;void main(){float d=length(gl_PointCoord-.5)*2.;gl_FragColor=vec4(c.rgb,c.a*smoothstep(1.,.2,d));}'});
    const o=new T.Points(g,this.m);o.frustumCulled=false;o.renderOrder=5;sz.add(o)}
  neu(x,y,z,o={}){const v=o.v??2,q=this.d[this.i=(this.i+1)%this.n],a=Math.random()*6.283,b=Math.random()*2-1;Object.assign(q,{x,y,z,vx:Math.cos(a)*v*Math.random()+(o.vx||0),vy:b*v*.6+(o.vy??v*.5),vz:Math.sin(a)*v*.6*Math.random(),l:o.l??.6,m:o.l??.6,s:o.s??.06,g:o.g??6,f:o.f||[1,1,1],w:o.w||0,a:o.a??1})}
  stoss(n,x,y,z,o){for(let i=0;i<n;i++)this.neu(x,y,z,{...o,l:(o.l??.6)*(.5+Math.random()*.7),s:(o.s??.06)*(.5+Math.random())})}
  lauf(dt){this.d.forEach((q,i)=>{if(q.l<=0){this.c[i*4+3]=0;return}q.l-=dt;q.vy-=q.g*dt;q.x+=q.vx*dt;q.y+=q.vy*dt;q.z+=q.vz*dt;q.vx*=1-dt*2;q.vz*=1-dt*2;this.p.set([q.x,q.y,q.z],i*3);const k=Math.max(0,q.l/q.m);this.c.set([...q.f,k*q.a],i*4);this.s[i]=q.s*(1+q.w*(1-k))});for(const k of['position','f','s'])this.g.attributes[k].needsUpdate=true}
}

export function himmel(sz){const m=new T.ShaderMaterial({side:T.BackSide,depthWrite:false,fog:false,uniforms:{n:{value:rauschTex},zeit:{value:0},f:{value:new T.Color()},morgen:{value:0}},vertexShader:'varying vec3 v;void main(){v=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:`varying vec3 v;uniform sampler2D n;uniform float zeit,morgen;uniform vec3 f;void main(){vec3 d=normalize(v);float h=max(d.y,0.);vec3 c=mix(f*1.0,vec3(.035,.055,.17),smoothstep(0.,.55,h));c=mix(c,mix(vec3(1.5,.62,.28),vec3(.28,.4,.8),smoothstep(0.,.4,h)),morgen);
  vec2 q=d.xy/(abs(d.z)+.35);float w=texture2D(n,q*.35+vec2(zeit*.004,0)).r*.6+texture2D(n,q*.9-vec2(zeit*.007,.1)).r*.4;
  vec3 M=normalize(vec3(.22,.33,-1.));float a=acos(clamp(dot(d,M),-1.,1.));float s=smoothstep(.072,.068,a);float k=texture2D(n,(d.xy-M.xy)*4.+.3).r;c+=vec3(1.9,1.75,1.35)*s*(.62+.6*k)*(1.-morgen);c+=vec3(.5,.5,.55)*exp(-a*5.5)*.55*(1.-morgen);
  vec2 g=floor(d.xy/abs(d.z)*70.);float r=fract(sin(dot(g,vec2(41.3,289.1)))*4375.5);c+=step(.991,r)*smoothstep(.05,.3,h)*(.5+.5*sin(zeit*2.+r*900.))*vec3(.7,.75,1.)*(1.-s)*(1.-morgen);
  float cl=smoothstep(.5,.72,w);c=mix(c,f*1.25+vec3(.5,.5,.56)*exp(-a*4.)*.5,cl*.75*(1.-morgen*.6));gl_FragColor=vec4(c,1.);}`});
  const o=new T.Mesh(new T.SphereGeometry(105,32,20),m);o.frustumCulled=false;o.renderOrder=-9;sz.add(o);return o}

// Lichtkegel, in dem der Staub tanzt
export function kegel(l,r,farbe,st=.2){const g=new T.CylinderGeometry(.03,r,l,28,1,true);g.translate(0,-l/2,0);g.rotateZ(Math.PI/2);const m=new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending,uniforms:{f:{value:new T.Color(farbe)},st:{value:st},l:{value:l},n:{value:rauschTex},zeit:{value:0}},
  vertexShader:'varying vec3 p,nn,e;varying vec3 w;void main(){p=position;nn=normalize(normalMatrix*normal);vec4 q=modelViewMatrix*vec4(position,1.);e=normalize(-q.xyz);w=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*q;}',
  fragmentShader:'varying vec3 p,nn,e,w;uniform vec3 f;uniform float st,l,zeit;uniform sampler2D n;void main(){float k=clamp(p.x/l,0.,1.);float a=pow(abs(dot(nn,e)),1.7)*pow(1.-k,1.5)*smoothstep(0.,.03,k);a*=.6+.8*texture2D(n,w.xy*.22+vec2(zeit*.03,zeit*.02)).r;gl_FragColor=vec4(f*a*st,a);}'});const o=new T.Mesh(g,m);o.renderOrder=4;o.frustumCulled=false;return o}

// Nebelschwaden und schwebende Blätter
export function nebel(sz,n){const g=new T.InstancedBufferGeometry();const b=new T.PlaneGeometry(1,1);g.index=b.index;g.attributes.position=b.attributes.position;g.attributes.uv=b.attributes.uv;const a=new Float32Array(n*4);for(let i=0;i<n;i++)a.set([Math.random()*40,Math.random(),i%4===0?3.6:-3.5-Math.random()*9,Math.random()],i*4);g.setAttribute('o',new T.InstancedBufferAttribute(a,4));g.instanceCount=n;
  const m=new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{zeit:{value:0},mx:{value:0},my:{value:0},f:{value:new T.Color()},n:{value:rauschTex}},vertexShader:'attribute vec4 o;uniform float zeit,mx,my;varying vec2 u;varying float r;void main(){u=uv;r=o.w;float x=mx+mod(o.x+zeit*(.15+o.w*.3)-mx,40.)-20.;vec3 c=vec3(x,my+.5+o.y*1.3,o.z);vec4 q=modelViewMatrix*vec4(c,1.);q.xy+=position.xy*vec2(9.+o.w*5.,3.2);gl_Position=projectionMatrix*q;}',
  fragmentShader:'varying vec2 u;varying float r;uniform vec3 f;uniform float zeit;uniform sampler2D n;void main(){vec2 c=(u-.5)*2.;float a=smoothstep(1.,.1,length(c));a*=smoothstep(.3,.8,texture2D(n,u*vec2(.7,.35)+vec2(r*5.+zeit*.01,r)).r);gl_FragColor=vec4(f*1.25,a*.3);}'});const o=new T.Mesh(g,m);o.frustumCulled=false;o.renderOrder=3;sz.add(o);return o}
export function blaetter(sz,n){const g=new T.InstancedBufferGeometry(),b=new T.CircleGeometry(.06,5);g.index=b.index;g.attributes.position=b.attributes.position;const a=new Float32Array(n*4);for(let i=0;i<n*4;i++)a[i]=Math.random();g.setAttribute('o',new T.InstancedBufferAttribute(a,4));g.instanceCount=n;const m=new T.ShaderMaterial({side:T.DoubleSide,transparent:true,uniforms:{zeit:{value:0},mx:{value:0},my:{value:0},st:{value:1}},vertexShader:'attribute vec4 o;uniform float zeit,mx,my;varying vec3 c;void main(){float t=zeit*(.5+o.w*.5);vec3 q=vec3(mx+mod(o.x*30.+t*1.4-mx,30.)-15.,my-1.+mod(o.y*9.-t*.7,9.),(o.z-.6)*8.+sin(t+o.w*9.)*.4);float a=t*2.+o.w*20.;vec3 p=position;p.y*=.6;p=vec3(p.x*cos(a),p.y,p.x*sin(a));float b=a*.7;p=vec3(p.x,p.y*cos(b)-p.z*sin(b),p.y*sin(b)+p.z*cos(b));c=mix(vec3(.62,.2,.06),vec3(.75,.48,.1),o.w);gl_Position=projectionMatrix*modelViewMatrix*vec4(q+p,1.);}',fragmentShader:'varying vec3 c;uniform float st;void main(){if(st<.05)discard;gl_FragColor=vec4(c*.55,st);}'});const o=new T.Mesh(g,m);o.frustumCulled=false;sz.add(o);return o}
