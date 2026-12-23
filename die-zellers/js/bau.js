// Baukasten: sammelt Einzelteile und verschmilzt sie je Material und Abschnitt zu wenigen großen Netzen.
import * as T from '../vendor/three.min.js';
const STUECK=22; // Meter je Abschnitt
export class Bau{
  constructor(szene){this.szene=szene;this.topf=new Map();this.biege=null;this.basis=new T.Matrix4()}
  // Teile innerhalb von fn bekommen eine gemeinsame Lage und (optional) eine Verbiegung
  gruppe(x,y,z,fn,{ry=0,rz=0,s=1,biege=null}={}){const a=this.basis,b=this.biege;
    this.basis=a.clone().multiply(new T.Matrix4().compose(new T.Vector3(x,y,z),new T.Quaternion().setFromEuler(new T.Euler(0,ry,rz)),new T.Vector3(s,s,s)));
    if(biege)this.biege=biege;fn();this.basis=a;this.biege=b}
  teil(geo,mat,farbe=0xffffff,x=0,y=0,z=0,rx=0,ry=0,rz=0,hell=1){
    let g=geo.index?geo.toNonIndexed():geo.clone();
    if(this.biege){const p=g.attributes.position,m=new T.Matrix4().compose(new T.Vector3(x,y,z),new T.Quaternion().setFromEuler(new T.Euler(rx,ry,rz)),new T.Vector3(1,1,1)),v=new T.Vector3();
      for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i).applyMatrix4(m);this.biege(v);p.setXYZ(i,v.x,v.y,v.z)}g.applyMatrix4(this.basis);g.computeVertexNormals()}
    else g.applyMatrix4(this.basis.clone().multiply(new T.Matrix4().compose(new T.Vector3(x,y,z),new T.Quaternion().setFromEuler(new T.Euler(rx,ry,rz)),new T.Vector3(1,1,1))));
    for(const k of Object.keys(g.attributes))if(!['position','normal'].includes(k))g.deleteAttribute(k);
    const p=g.attributes.position,n=g.attributes.normal,uv=new Float32Array(p.count*2),col=new Float32Array(p.count*3),c=new T.Color(farbe),m=mat.userData.m||2;let sx=0;
    for(let i=0;i<p.count;i++){const X=p.getX(i),Y=p.getY(i),Z=p.getZ(i),a=Math.abs(n.getX(i)),b=Math.abs(n.getY(i)),d=Math.abs(n.getZ(i));sx+=X;
      uv[i*2]=(a>b&&a>d?Z:X)/m;uv[i*2+1]=(b>a&&b>d?Z:Y)/m;col.set([c.r*hell,c.g*hell,c.b*hell],i*3)}
    g.setAttribute('uv',new T.BufferAttribute(uv,2));g.setAttribute('color',new T.BufferAttribute(col,3));
    const k=mat.uuid+'|'+Math.floor(sx/p.count/STUECK);if(!this.topf.has(k))this.topf.set(k,{mat,l:[]});this.topf.get(k).l.push(g)}
  kiste(w,h,d,x,y,z,mat,farbe,rx=0,ry=0,rz=0,hell=1){this.teil(new T.BoxGeometry(w,h,d),mat,farbe,x,y,z,rx,ry,rz,hell)}
  fertig(){for(const{mat,l}of this.topf.values()){const g=T.mergeGeometries(l);l.forEach(q=>q.dispose());const m=new T.Mesh(g,mat);m.castShadow=m.receiveShadow=mat.type!=='MeshBasicMaterial';m.matrixAutoUpdate=false;this.szene.add(m)}this.topf.clear()}
}
