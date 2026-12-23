// Klang: alles wird live erzeugt, keine Tondateien.
let c,aus,hall,rausch,musik,wind,an=true;
const M=Math,hz=n=>440*2**((n-69)/12);
export const ton={
  start(){if(c){if(c.state!=='running')c.resume();return}const AC=window.AudioContext||window.webkitAudioContext;if(!AC)return;try{if(navigator.audioSession)navigator.audioSession.type='playback'}catch(e){}
    c=new AC();const k=c.createDynamicsCompressor();aus=c.createGain();aus.gain.value=an?.8:0;aus.connect(k).connect(c.destination);
    const n=c.sampleRate*2,b=c.createBuffer(2,n,c.sampleRate);for(let q=0;q<2;q++){const d=b.getChannelData(q);for(let i=0;i<n;i++)d[i]=(M.random()*2-1)*(1-i/n)**3}hall=c.createConvolver();hall.buffer=b;const h=c.createGain();h.gain.value=.3;hall.connect(h).connect(aus);
    rausch=c.createBuffer(1,c.sampleRate*3,c.sampleRate);const d=rausch.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=M.random()*2-1;
    musik=c.createGain();musik.gain.value=.5;musik.connect(aus);musik.connect(hall);
    const s=c.createBufferSource();s.buffer=rausch;s.loop=true;const f=c.createBiquadFilter();f.type='bandpass';f.frequency.value=320;f.Q.value=.8;wind=c.createGain();wind.gain.value=.05;s.connect(f).connect(wind).connect(aus);s.start();const l=c.createOscillator(),lg=c.createGain();l.frequency.value=.13;lg.gain.value=170;l.connect(lg).connect(f.frequency);l.start();this.nt=c.currentTime+.3;this.sch=0},
  schalter(v){an=v;if(aus)aus.gain.value=v?.8:0},get an(){return an},
  ruhe(v){if(c)v?c.suspend():c.resume()},
  o(f,t,{typ='sine',v=.2,zu=f,an=.005,ab=0,ziel=aus,h=true}={}){if(!c)return;const o=c.createOscillator(),g=c.createGain(),n=c.currentTime+ab;o.type=typ;o.frequency.setValueAtTime(f,n);o.frequency.exponentialRampToValueAtTime(M.max(20,zu),n+t);g.gain.setValueAtTime(.0001,n);g.gain.exponentialRampToValueAtTime(v,n+an);g.gain.exponentialRampToValueAtTime(.0001,n+t);o.connect(g).connect(ziel);if(h)g.connect(hall);o.start(n);o.stop(n+t+.05)},
  r(t,{f=1000,zu=f,q=1,v=.2,typ='bandpass',ab=0,an=.004}={}){if(!c)return;const s=c.createBufferSource(),b=c.createBiquadFilter(),g=c.createGain(),n=c.currentTime+ab;s.buffer=rausch;b.type=typ;b.Q.value=q;b.frequency.setValueAtTime(f,n);b.frequency.exponentialRampToValueAtTime(M.max(30,zu),n+t);g.gain.setValueAtTime(.0001,n);g.gain.exponentialRampToValueAtTime(v,n+an);g.gain.exponentialRampToValueAtTime(.0001,n+t);s.connect(b).connect(g).connect(aus);g.connect(hall);s.start(n,M.random()*2);s.stop(n+t+.05)},
  schritt(b){const p=.9+M.random()*.25;if(b==='holz')this.o(150*p,.07,{v:.1,zu:80}),this.r(.04,{f:900*p,v:.05});else if(b==='erde')this.r(.09,{f:480*p,v:.09,q:.7});else this.r(.05,{f:1700*p,v:.07}),this.o(210*p,.04,{v:.04})},
  sprung(){this.o(220,.16,{v:.09,zu:420,typ:'triangle'});this.r(.1,{f:900,v:.05})},sprung2(){this.o(420,.18,{v:.1,zu:860,typ:'triangle'})},landen(v){this.o(110,.12,{v:M.min(.3,v*.022),zu:50});this.r(.08,{f:500,v:.06})},
  schwung(s){this.r(s?.24:.16,{f:s?420:900,zu:s?1300:2600,v:.17,q:1.4})},wurf(){this.r(.12,{f:1500,zu:600,v:.12});this.o(500,.1,{v:.05,zu:240})},
  treffer(s,fig){this.o(s?120:180,.16,{v:.34,zu:45});this.r(.08,{f:s?900:1500,v:.3,q:.7});if(fig==='philipp')[830,1270,1910].forEach(f=>this.o(f,.7,{v:.07}))},
  weh(){this.o(330,.25,{v:.17,zu:150,typ:'triangle'});this.r(.15,{f:600,v:.2})},rolle(){this.r(.28,{f:500,zu:260,v:.13})},
  namen(){[67,72,76,79,84].forEach((n,i)=>this.o(hz(n),.8,{v:.09,ab:i*.07}))},brezel(){[79,83,86].forEach((n,i)=>this.o(hz(n),.35,{v:.11,ab:i*.06,typ:'triangle'}))},klick(){this.r(.03,{f:2600,v:.12});this.o(1400,.03,{v:.04})},
  gaehn(){this.o(150,.8,{v:.13,zu:260,typ:'sawtooth',an:.2});this.o(154,.8,{v:.08,zu:250,typ:'triangle',an:.2})},aushol(){this.o(130,.45,{v:.1,zu:280,typ:'sawtooth',an:.1})},
  kraechz(){for(const a of[0,.17])this.o(640,.14,{v:.1,zu:360,typ:'sawtooth',ab:a}),this.r(.13,{f:1500,v:.13,ab:a})},huf(v=1){this.o(95+M.random()*30,.09,{v:.32*v,zu:45});this.r(.04,{f:1300,v:.1*v})},
  wiehern(){if(!c)return;for(let i=0;i<9;i++)this.o(900-i*55+(i%2)*130,.12,{v:.085,zu:760-i*50,typ:'sawtooth',ab:i*.085});this.r(.7,{f:1900,zu:700,v:.08})},feuer(){this.r(.6,{f:300,zu:1500,v:.2});this.o(90,.6,{v:.2,zu:240})},wumm(){this.o(80,.6,{v:.5,zu:30});this.r(.3,{f:260,v:.3})},
  hebel(){this.r(.08,{f:700,v:.3});this.r(1.3,{f:180,zu:90,v:.24,ab:.15,q:3});this.o(65,1.3,{v:.2,zu:50,ab:.15,typ:'sawtooth'})},knack(){for(let i=0;i<3;i++)this.r(.05,{f:1200-i*250,v:.2,ab:i*.05})},glocke(){[1,2.02,2.74,3.9].forEach((k,i)=>this.o(174*k,4.5/(1+i*.6),{v:.13/(1+i)}))},entdeckt(){this.o(300,.5,{v:.12,zu:900,typ:'sawtooth'});this.o(312,.5,{v:.12,zu:930,typ:'sawtooth'})},heil(){[72,76,79].forEach((n,i)=>this.o(hz(n),.6,{v:.07,ab:i*.05}))},
  // Musik: Spieluhr in d-Moll, dazu je nach Lage Bass und Trommeln
  lauf(art){if(!c||c.state!=='running')return;if(wind)wind.gain.value+=((art==='kammer'?.015:.055)-wind.gain.value)*.02;const T={kammer:.3,still:.3,schleich:.36,kampf:.2,jagd:.155,boss:.165,ende:.3}[art]||.3;
    while(this.nt<c.currentTime+.15){const s=this.sch++,ab=M.max(0,this.nt-c.currentTime),b=(s>>4)%8,G=[50,50,46,48,50,43,45,45][b],i=s%16;
      const mel=[74,0,77,0,81,0,77,79,0,76,0,72,74,0,0,0, 74,0,77,0,82,0,81,77,0,79,0,76,77,0,0,0][s%32],zw=[0,2,-4,-2,0,-2,-1,-1][b];
      const O={ziel:musik,h:false,ab};
      if(['kammer','still','ende'].includes(art)&&mel&&(art!=='still'||(s>>5)%2===0||i%4===0)){const n=mel+(art==='ende'?(mel===77?1:mel===72?1:0)+0:0);this.o(hz(n+(b>3?zw:0)),1.4,{...O,v:.1});this.o(hz(n+12+(b>3?zw:0)),.7,{...O,v:.035})}
      if(i===0)for(const k of[0,7,art==='ende'?16:15])this.o(hz(G+k),T*16.5,{...O,v:art==='schleich'?.03:.042,typ:'triangle',an:1.2});
      if(art==='schleich'&&i%8===0){this.o(hz(G-12),.8,{...O,v:.2});this.o(hz(G-12),.5,{...O,v:.13,ab:ab+T})}
      if(['kampf','jagd','boss'].includes(art)){if(i%2===0||art!=='kampf')this.o(hz(G-(i%8===6?5:12)),.2,{...O,v:.15,typ:'sawtooth'});if(i%4===0)this.o(120,.2,{...O,v:.4,zu:40});if(i%8===4)this.r(.13,{f:1700,v:.09,ab});if(art!=='kampf'&&i%2)this.r(.03,{f:6500,v:.035,ab});
        if(art!=='kampf'&&mel)this.o(hz(mel-12+(b>3?zw:0)),.28,{...O,v:.055,typ:'sawtooth'});if(art==='boss'&&mel)this.o(hz(mel+(b>3?zw:0)),.4,{...O,v:.055,typ:'square'})}
      this.nt+=T}if(this.nt<c.currentTime-1)this.nt=c.currentTime+.05},
};
