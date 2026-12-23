// Zusammen spielen. Jeder schickt nur seinen eigenen Stand; daraus baut sich jeder das gemeinsame Bild.
// Zwei Wege mit gleicher Oberfläche: im Claude-Artifact über „room“, auf einer eigenen Webseite über PeerJS wie bei Zellvengers.
const A='ABCDEFGHJKMNPQRSTUVWXYZ',PRE='die-zellers-',MAX=3;
export const netz={
  an:false,code:'',ich:'',seit:0,andere:new Map(),art:'',ab:()=>{},
  async pruef(){if(window.top===window&&window.RTCPeerConnection&&!window.claude?.use)return this.art='peer';try{this.raum=await window.claude?.use('room');if(this.raum)return this.art='room'}catch(e){}return this.art=window.top===window&&window.RTCPeerConnection?'peer':''},
  async auf(){const code=Array.from({length:4},()=>A[Math.random()*A.length|0]).join('');await this.rein(code,true);return code},
  async rein(code,neu=false){code=code.toUpperCase();if(!/^[A-Z]{4}$/.test(code))throw Error('Der Code hat vier Buchstaben.');if(!this.art)await this.pruef();if(!this.art)throw Error('Zusammen spielen geht hier nicht. Öffne das Spiel mit deinem Claude-Konto.');this.weg();this.seit=Date.now();
    if(this.art==='room'){let r;try{r=await this.raum.join('zellers-'+code.toLowerCase())}catch(e){throw Error('Der Raum antwortet nicht. Versuch es gleich noch mal.')}
      this.r=r;await r.presence({s:{t:this.seit}});this.u=r.onPeers(c=>{const m=new Map();for(const p of c.peers){if(p.sameTab){this.ich=p.peer;continue}if(p.kind==='viewer'&&p.presence?.s)m.set(p.peer,p.presence.s)}this.setz(m)},()=>this.ab('Verbindung verloren.'));
      if(!neu){await new Promise(k=>setTimeout(k,1800));if(!this.andere.size){this.weg();throw Error('Diesen Raum gibt es nicht. Prüf den Code.')}if(this.andere.size>=MAX){this.weg();throw Error('Der Raum ist schon voll.')}}}
    else{if(!window.Peer)await new Promise((ok,no)=>{const s=document.createElement('script');s.src='vendor/peerjs.min.js';s.onload=ok;s.onerror=()=>no(Error('Mehrspieler konnte nicht geladen werden.'));document.head.append(s)});
      this.leit=new Map();const q=window.ZELL_PEER||{};await new Promise((ok,no)=>{const p=this.p=neu?new window.Peer(PRE+code,q):new window.Peer(undefined,q);const spaet=setTimeout(()=>{this.weg();no(Error('Keine Antwort. Stimmt der Code, und ist der Raum noch offen?'))},15000);
        p.on('error',e=>{clearTimeout(spaet);no(Error(e.type==='peer-unavailable'?'Diesen Raum gibt es nicht. Prüf den Code.':'Verbindung verloren.'))});
        const horch=c=>{c.on('data',d=>{if(neu){if(d&&typeof d==='object'&&d.s){this.roh.set(c.peer,d.s);this.setz(new Map(this.roh))}}else if(d?.voll){this.weg();no(Error('Der Raum ist schon voll.'))}else if(d?.a){this.hort=performance.now();const m=new Map(Object.entries(d.a));m.delete(p.id);this.setz(m);clearTimeout(spaet);ok()}});c.on('close',()=>{this.leit.delete(c.peer);this.roh.delete(c.peer);if(neu)this.setz(new Map(this.roh));else if(this.p===p){this.weg();this.ab('Der Gastgeber hat den Raum verlassen. Du spielst allein weiter.')}})};
        this.roh=new Map();this.wirt=neu;p.on('open',id=>{this.ich=id;if(neu){clearTimeout(spaet);ok()}else{const c=p.connect(PRE+code,{reliable:true});c.on('open',()=>{this.leit.set(c.peer,c);c.send({s:{t:this.seit}})});horch(c)}});
        if(neu)p.on('connection',c=>{c.on('open',()=>{if(this.leit.size>=MAX-1){c.send({voll:1});setTimeout(()=>c.close(),500);return}this.leit.set(c.peer,c)});horch(c)})})}
    this.code=code;this.an=true},
  setz(m){const j=performance.now();for(const[id,s]of m){const h=this.zuletzt.get(id);if(!h||h.z!==s.z)this.zuletzt.set(id,{z:s.z,j})}this.andere=m;this.neu?.()},
  zuletzt:new Map(),still(id){const h=this.zuletzt.get(id);return!!h&&performance.now()-h.j>4000},
  // Wer von den gerade Spielenden am längsten dabei ist, rechnet die Gegner
  spielt:false,
  get chef(){if(!this.an)return true;for(const[id,s]of this.andere)if(s.sp&&!this.still(id)&&(!this.spielt||s.t<this.seit||(s.t===this.seit&&id<this.ich)))return false;return true},
  chefStand(){let b=null;for(const s of this.andere.values())if(s.sp&&s.w&&(!b||s.t<b.t))b=s;return b?.w},
  schick(s){if(!this.an)return;s.z=this.z=(this.z||0)+1;if(this.art==='peer'&&!this.wirt&&this.hort&&performance.now()-this.hort>9000){this.weg();this.ab('Der Gastgeber ist weg. Du spielst allein weiter.');return}s.t=this.seit;s.sp=this.spielt?1:0;if(this.art==='room')this.r.presence({s}).catch(()=>{});else if(this.wirt){const a={[this.ich]:s};for(const[k,v]of this.roh)a[k]=v;for(const c of this.leit.values())if(c.open)c.send({a})}else for(const c of this.leit.values())if(c.open)c.send({s})},
  weg(){this.an=false;this.hort=0;this.zuletzt.clear();this.code='';this.andere=new Map();try{this.u?.();this.r?.leave()}catch(e){}this.r=null;const p=this.p;this.p=null;try{p?.destroy()}catch(e){}this.neu?.()},
};
