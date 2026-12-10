"use strict";
/* ================================================================
   MÚSICA PROCEDURAL (WebAudio, sin archivos de audio)
   Un secuenciador de 16avos que toca "pistas" definidas como datos:
   cada pista = tempo + tonalidad + acordes + capas (pad, bajo, arpegio,
   melodía, batería, destellos, viento) con su propio timbre.

   La música sigue sola a la pantalla actual (ver Music.sync(), que se
   llama en cada frame desde main.js):
     name/custom -> title      levels  -> worlds     lobby -> lobby
     race        -> lvl0..lvl7 (una vibra por mundo)
     results     -> win | lose
   Intensidad:  0 = solo ambiente (cuenta atrás / ya terminaste)
                1 = normal       2 = empujón (recta final / cuenta del lobby)
   Teclas: M = silenciar todo (ya existía) · N = solo música
   ================================================================ */

let MUSIC_OFF=!!SAVE.musicOff;
let MUSIC_VOL=(typeof SAVE.vol==="number")?clamp(SAVE.vol,0,1):1;   // volumen de la música (0..1)
if(SAVE.muted)MUTED=true;

/* ---------- teoría mínima ---------- */
const SCALES={
  major:[0,2,4,5,7,9,11], minor:[0,2,3,5,7,8,10], dorian:[0,2,3,5,7,9,10],
  lydian:[0,2,4,6,7,9,11], phrygian:[0,1,3,5,7,8,10]
};
const mtof=m=>440*Math.pow(2,(m-69)/12);
function degMidi(root,sc,d){const n=sc.length,o=Math.floor(d/n),i=((d%n)+n)%n;return root+sc[i]+12*o;}
// "4-.2" -> [{s:0,c:'4',len:2},{s:3,c:'2',len:1}]   ('.' silencio, '-' alarga)
function parsePat(str){
  str=str.replace(/\s+/g,"");const ev=[];let last=null;
  for(let i=0;i<str.length;i++){const c=str[i];
    if(c===".")last=null;
    else if(c==="-"){if(last)last.len++;}
    else{last={s:i,c,len:1};ev.push(last);}}
  return ev;
}
// grado de escala desde un carácter: 0-9, a-f = 10-15, A-F = -1..-6
function chDeg(c){
  if(c>="0"&&c<="9")return +c;
  if(c>="a"&&c<="f")return c.charCodeAt(0)-87;
  if(c>="A"&&c<="F")return -(c.charCodeAt(0)-64);
  return 0;
}

/* ---------- instrumentos ----------
   fm  = golpeado (campana / marimba / caja de música): r=ratio, i=índice, dec, ring
   resto = sustractivo: type, det (cents), atk, rel, cut->cut2 en cutT, q, vib */
const INS={
  box:  {fm:{r:3,  i:1.6,dec:.35,ring:1.1}},
  bell: {fm:{r:3.5,i:2.2,dec:.8, ring:2.2}},
  tink: {fm:{r:3.5,i:1.4,dec:.25,ring:.7}},
  glass:{fm:{r:2,  i:.9, dec:.5, ring:1.6}},
  mari: {fm:{r:4,  i:.7, dec:.10,ring:.38}},
  pluck:{type:"triangle",atk:.004,rel:.12,cut:3800,cut2:900,cutT:.18},
  sq:   {type:"square",  atk:.006,rel:.06,cut:3400,vib:{r:5.5,d:.004}},
  saw:  {type:"sawtooth",det:8,atk:.02,rel:.22,cut:3000},
  brass:{type:"sawtooth",det:6,atk:.045,rel:.18,cut:700,cut2:3400,cutT:.16},
  pad:  {type:"sawtooth",det:10,atk:.55,rel:.9,cut:1000},
  warm: {type:"triangle",det:6,atk:.45,rel:.9,cut:2400},
  sub:  {type:"sine",atk:.01,rel:.1},
  bsaw: {type:"sawtooth",atk:.004,rel:.05,cut:500,cut2:260,cutT:.14,q:3},
  bsq:  {type:"square",atk:.004,rel:.05,cut:600,cut2:300,cutT:.12},
  bpluck:{type:"triangle",atk:.004,rel:.1,cut:1400,cut2:500,cutT:.2}
};

/* ================================================================
   PISTAS
   chords = grado raíz de cada compás (triada diatónica sobre ese grado)
   Patrones de 16 pasos (un compás):  mel/arp/bass admiten '-' (alargar) y '.'
   mel: dígitos = grados de la escala (7 = octava arriba)
   bass: r=raíz 5=quinta 3=tercera o=octava · arp: 0-3 = nota del acorde
   drums: k bombo · t timbal · s caja · p palmada · h hi-hat · o hat abierto
          b shaker · j cascabeles · m metal/clank · r tic   (x normal X fuerte g suave)
   ================================================================ */
const TRACKS={
 /* ---- MENÚS ---- */
 title:{bpm:84,root:53,sc:"major",chords:[0,5,1,4, 0,3,1,4],
  mel:{ins:"box",oct:1,vol:.11,send:{r:.35,d:.25},bars:[
   "4---4-5-4---2---","5---5-7-5---4---","3---3-5-3---1---","4---2-4-6---4---",
   "4---4-5-7---5---","5---5-7-8---7---","7---5-3-5---3---","4-------6---4-2-"]},
  pad:{ins:"warm",oct:0,vol:.06,send:{r:.45}},
  bass:{ins:"bpluck",oct:-1,vol:.12,pat:"r.......5.......",gate:.9},
  drums:{j:"x.......x.......",v:{j:.5}},
  sparkle:{p:.10,ins:"bell",vol:.05,oct:2}},

 worlds:{bpm:108,root:50,sc:"dorian",chords:[0,3,0,3, 6,3,4,0],
  mel:{ins:"mari",oct:1,vol:.10,send:{r:.2,d:.15},bars:[
   "0-245-4.2-0.2-4.","3-578-7.5-375---","0-245-4.7-542---","3-579-8.7-535-7.",
   "6-8a8-6.4-686---","5-797-5.3-575---","4-689-8.6-498---","7-542-4.0---2-4."]},
  pad:{ins:"warm",oct:0,vol:.045,send:{r:.3}},
  bass:{ins:"bpluck",oct:-1,vol:.13,pat:"r.5.r.5.r.5.r.o.",gate:.8},
  drums:{k:"x.......x.......",p:"....x.......x...",b:"x.x.x.x.x.x.x.x.",v:{b:.5}},
  sparkle:{p:.08,ins:"box",vol:.05,oct:2}},

 lobby:{bpm:120,root:57,sc:"dorian",chords:[0,0,3,4],
  mel:{ins:"pluck",oct:1,vol:.08,send:{r:.2,d:.2},bars:[
   "0.2.4.2.0.2.4...","5.4.2.4.5.7.5...","3.5.7.5.3.5.7.8.","4.6.8.6.4.6.8..."]},
  pad:{ins:"warm",oct:0,vol:.04,send:{r:.3}},
  bass:{ins:"bsq",oct:-1,vol:.10,pat:"r.r.r.r.r.r.r.r.",gate:.5},
  drums:{r:"x...x...x...x...",h:"..x...x...x...x.",k:"x...x...x...x...",s:"....x.......x...",
         mins:{k:2,s:2},v:{r:.7,h:.7}}},

 win:{bpm:124,root:55,sc:"major",chords:[0,3,4,0, 0,3,4,0],
  mel:{ins:"brass",oct:1,vol:.085,send:{r:.3,d:.15},bars:[
   "4.4.4-6.7---4---","5.5.5-7.8---7---","6.6.6-8.9---8---","7---4-2.0-------",
   "7.4.7-9.7---4---","5.5.5-7.8---7---","9.6.9-8.6---8---","7-------4-2-0---"]},
  pad:{ins:"warm",oct:0,vol:.05,send:{r:.3}},
  bass:{ins:"bpluck",oct:-1,vol:.13,pat:"r.r.5.r.r.r.5.r.",gate:.7},
  drums:{k:"x...x...x...x...",s:"....x.......x...",h:"x.x.x.x.x.x.x.x.",j:"..x...x...x...x.",fill:true},
  sparkle:{p:.15,ins:"bell",vol:.05,oct:2}},

 lose:{bpm:76,root:48,sc:"major",chords:[0,4,5,3, 0,4,3,0],
  mel:{ins:"glass",oct:1,vol:.09,send:{r:.5,d:.35},bars:[
   "4-------2---4---","6-------4---1---","7-------5---2---","5---------4-3---",
   "4-------7---6-4-","6-------4---1-2-","5-------3---4-5-","4---------------"]},
  pad:{ins:"warm",oct:0,vol:.06,send:{r:.5}},
  bass:{ins:"sub",oct:-1,vol:.12,pat:"r-------5-------",gate:.95},
  drums:{j:"x...............",v:{j:.5}},
  sparkle:{p:.08,ins:"bell",vol:.05,oct:2}},

 /* ---- MUNDOS (índice = tema del nivel) ---- */
 // 1 · SNOWY FOREST — folk tranquilo, caja de música y cascabeles
 lvl0:{bpm:100,root:48,sc:"major",chords:[0,5,3,4, 0,3,4,0],
  mel:{ins:"box",oct:1,vol:.11,send:{r:.3,d:.2},bars:[
   "4-4-2-..4-2-0---","2-2-0-..2-4-5---","5-5-3-..5-7-5---","4-6-4-2-1-------",
   "7-7-6-..4-6-7---","5-5-7-..5-3-5---","4-4-6-..8-6-4-2-","0-------2-..4-.."]},
  pad:{ins:"warm",oct:0,vol:.06,send:{r:.35}},
  bass:{ins:"bpluck",oct:-1,vol:.13,pat:"r.....5.r.....5.",gate:.9},
  drums:{k:"x.......x.......",s:"....x.......x...",j:"x.g.x.g.x.g.x.g.",v:{k:.5,s:.5,j:.6}},
  sparkle:{p:.08,ins:"bell",vol:.05,oct:2}},

 // 2 · CANDY VILLAGE — swing juguetón, xilófono y bajo saltarín
 lvl1:{bpm:118,root:53,sc:"lydian",swing:.3,seventh:true,chords:[0,1,2,1, 0,1,4,0],
  mel:{ins:"mari",oct:1,vol:.12,send:{r:.2,d:.15},bars:[
   "0.247-4.2.042---","1.358-5.3.153---","2.469-6.4.264---","1.358-5.3.1.3.5.",
   "4.742.4.7.424---","5.853.5.8.535---","4.686-4.2.464.2.","0---....0.244.6."]},
  pad:{ins:"warm",oct:0,vol:.045,send:{r:.3}},
  bass:{ins:"bsq",oct:-1,vol:.12,pat:"r..r..o.r..r..5.",gate:.55},
  drums:{k:"x.....x...x.....",s:"....x.......x...",h:"xgxgxgxgxgxgxgxg",fill:true,v:{h:.8}},
  sparkle:{p:.06,ins:"box",vol:.05,oct:2}},

 // 3 · FROZEN LAKE — ambiente helado, vidrio y eco largo
 lvl2:{bpm:82,root:57,sc:"minor",chords:[0,5,2,6, 0,3,5,6],
  mel:{ins:"glass",oct:1,vol:.09,send:{r:.6,d:.5},bars:[
   "4-------2-------","3-------5---4-2-","2---4---7-------","6-------4---2-1-",
   "0-------2---4---","5-------3-------","5---7---8-------","6---------4-1---"]},
  pad:{ins:"pad",oct:0,vol:.05,send:{r:.6}},
  bass:{ins:"sub",oct:-1,vol:.14,pat:"r---------------",gate:.95},
  arp:{ins:"glass",oct:1,vol:.04,pat:"0.1.2.3.2.1.0.1.",send:{r:.6,d:.5}},
  drums:{k:"x.......x.......",b:"..x...x...x...x.",v:{k:.35,b:.35}},
  sparkle:{p:.10,ins:"bell",vol:.05,oct:2},
  wind:{every:2,vol:.05,f1:500,f2:2200,q:.6}},

 // 4 · TOY FACTORY — mecánico, caja de música "dando cuerda" y metal
 lvl3:{bpm:126,root:52,sc:"phrygian",chords:[0,0,1,0, 0,3,1,0],
  mel:{ins:"box",oct:2,vol:.075,send:{r:.2,d:.2},bars:[
   "0.104.432.10....","0.104.435.432...","1.215.543.211...","0.104.432.10....",
   "4.547.765.432.1.","3.437.765.435...","1.215.543.213.1.","0-..4.321.0....."]},
  pad:{ins:"pad",oct:0,vol:.035,send:{r:.2}},
  bass:{ins:"bsaw",oct:-1,vol:.12,pat:"r.rrr.rrr.rrr.r.",gate:.5},
  drums:{k:"x...x...x...x...",s:"....x.......x...",h:"xgxgxgxgxgxgxgxg",m:"..x...x...x..x..",fill:true,v:{h:.8}},
  wind:{every:4,vol:.04,f1:3000,f2:1500,q:2}},

 // 5 · FROZEN KINGDOM — épico, metales, timbales y campanas (motivo tipo carol)
 lvl4:{bpm:92,root:50,sc:"minor",chords:[0,5,2,6, 0,3,5,6],
  mel:{ins:"brass",oct:1,vol:.09,send:{r:.45,d:.2},bars:[
   "4-------7-----5-","4-------2---4-5-","7-------9-----8-","6-------8---7-6-",
   "4-------7---9---","a-------9-----7-","9-------7---5-7-","8-------7---6-4-"]},
  pad:{ins:"pad",oct:0,vol:.06,send:{r:.5}},
  bass:{ins:"bsaw",oct:-1,vol:.10,pat:"r.r...r.r...r.r.",gate:.7},
  arp:{ins:"tink",oct:1,vol:.035,abs:true,pat:"4342434243424342",send:{r:.5,d:.35}},
  drums:{t:"x.....x.x.......",s:"..x...x.x...x.x.",fill:true,v:{s:.6}}},

 // 6 · NORTH POLE MTS — ventisca, urgente y con empuje
 lvl5:{bpm:140,root:59,sc:"minor",chords:[0,5,6,0, 0,3,5,6],
  mel:{ins:"saw",oct:1,vol:.08,send:{r:.3,d:.25},bars:[
   "4-------2---0-1-","5-------7---9-7-","6-------8---a-8-","7-------4-------",
   "4--4--4-2--2--2-","5--5--5-3--3--3-","7--7--7-9--9--9-","8---9---8---6---"]},
  pad:{ins:"pad",oct:0,vol:.05,send:{r:.4}},
  bass:{ins:"bsaw",oct:-1,vol:.12,pat:"r.r.o.r.r.r.o.r.",gate:.6},
  arp:{ins:"sq",oct:1,vol:.04,pat:"0121012101232123",send:{r:.25,d:.2}},
  drums:{k:"x...x...x...x...",s:"....x.......x...",h:"x.x.x.x.x.x.x.x.",o:"......x.......x.",fill:true},
  wind:{every:1,vol:.06,f1:300,f2:2600,q:.5}},

 // 7 · AURORA SKY — onírico tipo synthwave, destellos y eco punteado
 lvl6:{bpm:100,root:52,sc:"lydian",seventh:true,chords:[0,1,0,4, 5,1,0,1],
  mel:{ins:"saw",oct:1,vol:.06,send:{r:.5,d:.5},bars:[
   "4-------2-----0-","3-------5---4-3-","4-------7---6-4-","8-------6---4---",
   "5-------7---9---","8-------7-5-3---","4---------7-6-4-","3-------5-------"]},
  pad:{ins:"pad",oct:0,vol:.055,send:{r:.5}},
  bass:{ins:"sub",oct:-1,vol:.14,pat:"r.r.r.r.r.r.r.r.",gate:.7},
  arp:{ins:"pluck",oct:1,vol:.05,pat:"0.1.2.3.2.1.0.1.",send:{r:.4,d:.5}},
  drums:{k:"x...x...x...x...",h:"..x...x...x...x.",v:{k:.4,h:.7}},
  sparkle:{p:.15,ins:"bell",vol:.05,oct:2}},

 // 8 · SANTA'S WORKSHOP — final: festivo y frenético, campanas de "Carol of the Bells"
 lvl7:{bpm:134,root:55,sc:"minor",chords:[0,5,6,0, 3,5,6,4],
  mel:{ins:"brass",oct:1,vol:.085,send:{r:.3,d:.2},bars:[
   "4-247-4.2-042---","5-797-5.7-957---","6-8a8-6.8-a86---","7-424-7.9-747---",
   "3-575-3.5-797---","5-797-5.9-a97---","6-8a8-6.a-8a8---","4---2-4.7---9-7."]},
  pad:{ins:"pad",oct:0,vol:.05,send:{r:.3}},
  bass:{ins:"bsaw",oct:-1,vol:.12,pat:"r.rrr.rrr.rrr.r.",gate:.5},
  arp:{ins:"tink",oct:1,vol:.035,abs:true,pat:"4342434243424342",send:{r:.4,d:.3}},
  drums:{k:"x...x...x...x...",s:"....x.......x...",p:"....x.......x...",h:"xgxgxgxgxgxgxgxg",
         j:"..x...x...x...x.",fill:true,v:{h:.8}}}
};

/* Nivel de cada pista (todas calibradas a un RMS parecido; ajusta aquí si una suena fuerte o floja) */
const TRACK_GAIN={title:1,worlds:1,lobby:1,win:1,lose:1,
  lvl0:1,lvl1:1,lvl2:1,lvl3:1,lvl4:1,lvl5:1,lvl6:1,lvl7:1};

/* volúmenes base de la batería */
const DRUM_VOL={k:.55,t:.6,s:.22,p:.2,h:.06,o:.07,b:.05,j:.06,m:.07,r:.08};

for(const id in TRACKS){
  const T=TRACKS[id];T.id=id;T.sd=60/T.bpm/4;T.scale=SCALES[T.sc];T.gain=TRACK_GAIN[id]||1;
  T.melEv=T.mel.bars.map(parsePat);
  if(T.bass)T.bassEv=parsePat(T.bass.pat);
  if(T.arp)T.arpEv=parsePat(T.arp.pat);
  if(T.drums){T.dr={};for(const k in T.drums)if(DRUM_VOL[k]!==undefined)T.dr[k]=T.drums[k].replace(/\s+/g,"");}
}

/* ================================================================
   MOTOR
   ================================================================ */
const Music=(function(){
  const MASTER=.6, AHEAD=.14, TICK=25;
  let g=null,cur=null,timer=0,noiseBuf=null;
  const want={id:null,int:1,restart:false};
  let hidden=false,lastGain=-1,lastMuf=null,lastScreen=null,toast=null;

  /* ---------- grafo de audio ---------- */
  function buildGraph(){
    if(g||!AC)return g;
    const master=AC.createGain();master.gain.value=0;
    const filt=AC.createBiquadFilter();filt.type="lowpass";filt.frequency.value=18000;filt.Q.value=.5;
    const comp=AC.createDynamicsCompressor();
    comp.threshold.value=-16;comp.ratio.value=3;comp.attack.value=.01;comp.release.value=.25;
    master.connect(filt);filt.connect(comp);comp.connect(AC.destination);
    // reverb (impulso generado)
    const len=Math.floor(AC.sampleRate*2.4),ir=AC.createBuffer(2,len,AC.sampleRate);
    for(let c=0;c<2;c++){const d=ir.getChannelData(c);
      for(let i=0;i<len;i++)d[i]=(Math.random()*2-1)*Math.pow(1-i/len,3.2);}
    const revIn=AC.createGain(),conv=AC.createConvolver();conv.buffer=ir;
    const revLp=AC.createBiquadFilter();revLp.type="lowpass";revLp.frequency.value=5000;
    const revOut=AC.createGain();revOut.gain.value=.6;
    revIn.connect(conv);conv.connect(revLp);revLp.connect(revOut);revOut.connect(master);
    // eco (corchea con puntillo, el tiempo se ajusta por pista)
    const dlyIn=AC.createGain(),dly=AC.createDelay(2),fb=AC.createGain(),dlp=AC.createBiquadFilter();
    dly.delayTime.value=.4;fb.gain.value=.38;dlp.type="lowpass";dlp.frequency.value=3000;
    const dlyOut=AC.createGain();dlyOut.gain.value=.7;
    dlyIn.connect(dly);dly.connect(dlp);dlp.connect(fb);fb.connect(dly);dlp.connect(dlyOut);dlyOut.connect(master);
    // ruido blanco
    noiseBuf=AC.createBuffer(1,AC.sampleRate,AC.sampleRate);
    const nd=noiseBuf.getChannelData(0);for(let i=0;i<nd.length;i++)nd[i]=Math.random()*2-1;
    g={master,filt,revIn,dlyIn,dly};
    if(!timer)timer=setInterval(pump,TICK);
    return g;
  }

  /* ---------- voces ---------- */
  function sends(node,send,t,end){
    if(!send)return;
    if(send.r){const s=AC.createGain();s.gain.value=send.r;node.connect(s);s.connect(g.revIn);}
    if(send.d){const s=AC.createGain();s.gain.value=send.d;node.connect(s);s.connect(g.dlyIn);}
  }
  function voice(T,t,midi,dur,insName,vol,send){
    const p=INS[insName],f=mtof(midi),out=T.bus;
    const env=AC.createGain();let end;
    if(p.fm){ // golpeado
      const fm=p.fm,car=AC.createOscillator(),mod=AC.createOscillator(),mg=AC.createGain();
      car.type="sine";car.frequency.value=f;mod.type="sine";mod.frequency.value=f*fm.r;
      mg.gain.setValueAtTime(f*fm.i,t);mg.gain.exponentialRampToValueAtTime(Math.max(1,f*.02),t+fm.dec);
      mod.connect(mg);mg.connect(car.frequency);
      env.gain.setValueAtTime(.0001,t);env.gain.linearRampToValueAtTime(vol,t+.003);
      env.gain.exponentialRampToValueAtTime(.0001,t+fm.ring);
      end=t+fm.ring+.05;
      car.connect(env);car.start(t);mod.start(t);car.stop(end);mod.stop(end);
    }else{ // sustractivo
      const atk=p.atk||.005,rel=p.rel||.1,dets=p.det?[-p.det,p.det]:[0],
            filt=AC.createBiquadFilter();
      filt.type="lowpass";filt.Q.value=p.q||.7;filt.frequency.setValueAtTime(p.cut||9000,t);
      if(p.cut2)filt.frequency.exponentialRampToValueAtTime(p.cut2,t+(p.cutT||.2));
      const hold=Math.max(atk,dur);end=t+hold+rel+.05;
      env.gain.setValueAtTime(.0001,t);env.gain.linearRampToValueAtTime(vol*(dets.length>1?.6:1),t+atk);
      env.gain.setValueAtTime(vol*(dets.length>1?.6:1),t+hold);
      env.gain.exponentialRampToValueAtTime(.0001,t+hold+rel);
      for(const d of dets){
        const o=AC.createOscillator();o.type=p.type;o.frequency.value=f;o.detune.value=d;
        if(p.vib){const l=AC.createOscillator(),lg=AC.createGain();l.frequency.value=p.vib.r;
          lg.gain.value=f*p.vib.d;l.connect(lg);lg.connect(o.frequency);l.start(t);l.stop(end);}
        o.connect(filt);o.start(t);o.stop(end);
      }
      filt.connect(env);
    }
    env.connect(out);sends(env,send);
  }

  /* ---------- batería ---------- */
  function noiseHit(T,t,o){ // o:{type,freq,freq2,q,dur,vol,atk,rev}
    const src=AC.createBufferSource();src.buffer=noiseBuf;
    const f=AC.createBiquadFilter();f.type=o.type;f.Q.value=o.q||.8;f.frequency.setValueAtTime(o.freq,t);
    if(o.freq2)f.frequency.exponentialRampToValueAtTime(o.freq2,t+o.dur);
    const e=AC.createGain(),atk=o.atk||.002;
    e.gain.setValueAtTime(.0001,t);e.gain.linearRampToValueAtTime(o.vol,t+atk);
    e.gain.exponentialRampToValueAtTime(.0001,t+o.dur);
    src.connect(f);f.connect(e);e.connect(T.bus);if(o.rev)sends(e,{r:o.rev});
    src.start(t,Math.random()*.5);src.stop(t+o.dur+.05);
  }
  function osc(T,t,type,f0,f1,dur,vol,rev){
    const o=AC.createOscillator(),e=AC.createGain();o.type=type;
    o.frequency.setValueAtTime(f0,t);o.frequency.exponentialRampToValueAtTime(Math.max(1,f1),t+dur*.5);
    e.gain.setValueAtTime(vol,t);e.gain.exponentialRampToValueAtTime(.0001,t+dur);
    o.connect(e);e.connect(T.bus);if(rev)sends(e,{r:rev});o.start(t);o.stop(t+dur+.02);
  }
  const DRUM={
    k(T,t,v){osc(T,t,"sine",150,44,.3,v);noiseHit(T,t,{type:"lowpass",freq:900,dur:.02,vol:v*.25});},
    t(T,t,v,f){osc(T,t,"sine",f*1.35,f,.55,v,.25);osc(T,t,"triangle",f*2,f*1.8,.2,v*.35);
               noiseHit(T,t,{type:"lowpass",freq:600,dur:.03,vol:v*.3});},
    s(T,t,v){noiseHit(T,t,{type:"bandpass",freq:1900,q:.8,dur:.16,vol:v,rev:.15});osc(T,t,"triangle",210,130,.1,v*.5);},
    p(T,t,v){for(let i=0;i<3;i++)noiseHit(T,t+i*.011,{type:"bandpass",freq:1300,q:1,dur:.07+i*.04,vol:v*(i===2?1:.6),rev:.2});},
    h(T,t,v){noiseHit(T,t,{type:"highpass",freq:7500,dur:.035,vol:v});},
    o(T,t,v){noiseHit(T,t,{type:"highpass",freq:7000,dur:.22,vol:v});},
    b(T,t,v){noiseHit(T,t,{type:"bandpass",freq:6000,q:1,dur:.08,atk:.01,vol:v});},
    j(T,t,v){ // cascabeles
      [4186,5587,6645,8372].forEach((fr,i)=>osc(T,t,"sine",fr*(1+Math.random()*.01),fr,.22,v*.35,.25));
      noiseHit(T,t,{type:"highpass",freq:8000,dur:.06,vol:v*.5});},
    m(T,t,v){ // metal
      const a=640*(1+Math.random()*.3);
      osc(T,t,"square",a,a*.98,.09,v*.5);osc(T,t,"square",a*1.47,a*1.45,.09,v*.4);
      noiseHit(T,t,{type:"bandpass",freq:3500,q:2,dur:.05,vol:v*.8});},
    r(T,t,v){osc(T,t,"square",1700,1500,.03,v);}
  };
  function sweep(T,t,dur,f1,f2,q,vol){
    const src=AC.createBufferSource();src.buffer=noiseBuf;src.loop=true;
    const f=AC.createBiquadFilter();f.type="bandpass";f.Q.value=q;
    f.frequency.setValueAtTime(f1,t);f.frequency.exponentialRampToValueAtTime(f2,t+dur);
    const e=AC.createGain();e.gain.setValueAtTime(.0001,t);
    e.gain.linearRampToValueAtTime(vol,t+dur*.5);e.gain.linearRampToValueAtTime(.0001,t+dur);
    src.connect(f);f.connect(e);e.connect(T.bus);sends(e,{r:.3});src.start(t);src.stop(t+dur+.05);
  }

  /* ---------- un paso de 16avo ---------- */
  function sched(T,step,t0){
    const sd=T.sd,bars=T.chords.length,bar=Math.floor(step/16)%bars,s=step%16,I=want.int;
    let t=t0;if(T.swing&&(s&1))t+=T.swing*sd;
    const cd=T.chords[bar],R=T.root,sc=T.scale;
    const tone=d=>degMidi(R,sc,d);
    const ct=[cd,cd+2,cd+4,T.seventh?cd+6:cd+7];

    // pad (un acorde por compás, siempre presente: es el "ambiente")
    if(T.pad&&s===0)for(let i=0;i<(T.seventh?4:3);i++)
      voice(T,t,tone(ct[i])+12*T.pad.oct,sd*16*1.02,T.pad.ins,T.pad.vol,T.pad.send);

    // destellos y viento (ambiente)
    if(T.sparkle&&(s&1)===0&&Math.random()<T.sparkle.p)
      voice(T,t,tone(ct[(Math.random()*3)|0]+7*(Math.random()<.5?0:1))+12*(T.sparkle.oct-1),sd*2,
            T.sparkle.ins,T.sparkle.vol,{r:.5,d:.3});
    if(T.wind&&s===0&&bar%T.wind.every===0)
      sweep(T,t,sd*16*T.wind.every,T.wind.f1,T.wind.f2,T.wind.q,T.wind.vol);

    if(I<1)return;   // intensidad 0 = solo ambiente

    // melodía (en intensidad 2 se dobla una octava arriba)
    const me=T.melEv[bar%T.melEv.length];
    for(const e of me)if(e.s===s){
      const m=tone(chDeg(e.c))+12*T.mel.oct,d=e.len*sd*(T.mel.gate||.95);
      voice(T,t,m,d,T.mel.ins,T.mel.vol,T.mel.send);
      if(I>=2)voice(T,t,m+12,d,T.mel.ins,T.mel.vol*.45,T.mel.send);
    }
    // bajo
    if(T.bass)for(const e of T.bassEv)if(e.s===s){
      const dg={r:cd,"5":cd+4,o:cd+7,"3":cd+2}[e.c];if(dg===undefined)continue;
      voice(T,t,tone(dg)+12*T.bass.oct,e.len*sd*(T.bass.gate||.8),T.bass.ins,T.bass.vol);
    }
    // arpegio / ostinato
    if(T.arp)for(const e of T.arpEv)if(e.s===s){
      const dg=T.arp.abs?+e.c:ct[+e.c];
      voice(T,t,tone(dg)+12*T.arp.oct,e.len*sd*.9,T.arp.ins,T.arp.vol,T.arp.send);
    }
    // batería
    if(T.dr){
      const mins=T.drums.mins||{},vv=T.drums.v||{};
      for(const k in T.dr){
        if((mins[k]!==undefined?mins[k]:1)>I)continue;
        let c=T.dr[k][s];
        if(k==="h"&&I>=2&&(!c||c===".")&&T.drums.push!==false)c="g";   // más hats en el empujón
        if(!c||c===".")continue;
        const v=DRUM_VOL[k]*(vv[k]!==undefined?vv[k]:1)*(c==="X"?1.3:c==="g"?.5:1);
        if(k==="t")DRUM.t(T,t,v,mtof(tone(cd)+12*(T.bass?T.bass.oct:-1)));else DRUM[k](T,t,v);
      }
      if(T.drums.fill&&bar===bars-1&&s>=12&&T.dr.s!==undefined)
        DRUM.s(T,t,DRUM_VOL.s*(.5+(s-12)*.2));
    }
  }

  /* ---------- planificador ---------- */
  function pump(){
    if(!AC||!cur||AC.state!=="running")return;
    const now=AC.currentTime;
    if(lastGain===0||cur.nextT<now-.25){ if(cur.nextT<now+.03)cur.nextT=now+.03; if(lastGain===0)return; }
    while(cur.nextT<now+AHEAD){sched(cur,cur.step,cur.nextT);cur.step++;cur.nextT+=cur.sd;}
  }

  /* ---------- cambio de pista ---------- */
  function apply(){
    if(!AC||!buildGraph())return;
    if(want.id===null){stopCur(.5);return;}
    if(cur&&cur.id===want.id&&!want.restart)return;
    want.restart=false;
    const def=TRACKS[want.id];if(!def)return;
    const now=AC.currentTime;
    stopCur(.5);
    const bus=AC.createGain();bus.gain.setValueAtTime(0,now);
    bus.gain.linearRampToValueAtTime(def.gain,now+.3);bus.connect(g.master);
    // cada reproducción usa su propia copia ligera para guardar bus y posición
    cur=Object.create(def);cur.bus=bus;cur.step=0;cur.nextT=now+.05;
    g.dly.delayTime.setValueAtTime(def.sd*3,now);
  }
  function stopCur(fade){
    if(!cur)return;const old=cur,now=AC.currentTime;cur=null;
    old.bus.gain.cancelScheduledValues(now);old.bus.gain.setValueAtTime(old.bus.gain.value,now);
    old.bus.gain.linearRampToValueAtTime(0,now+fade);
    setTimeout(()=>{try{old.bus.disconnect();}catch(e){}},(fade+2.5)*1000);
  }

  /* ---------- qué suena en cada pantalla (se llama cada frame) ---------- */
  function sync(){
    let id=null,int=1,restart=false;
    const scr=(screen==="settings")?settingsBack:screen;   // en ajustes sigue sonando la pista de la pantalla anterior
    if(scr==="name"||scr==="custom")id="title";
    else if(scr==="levels")id="worlds";
    else if(scr==="lobby"){id="lobby";int=(lobby&&lobby.countdown>=0)?2:1;}
    else if(scr==="race"&&race){
      id="lvl"+LEVELS[race.level].theme;
      const p=race.p;
      int=(race.cd>0||p.finished)?0:(p.x/race.L.finishX>.82?2:1);
    }else if(scr==="ranking"){id="win";
    }else if(scr==="results"&&results){
      const me=results.rows.find(r=>r.isP);id=(me&&me.finished)?"win":"lose";
    }
    if(scr!==lastScreen){if(scr==="race")restart=true;lastScreen=scr;}
    if(id!==want.id||restart){want.id=id;want.restart=restart;}
    want.int=int;
    if(!AC)return;
    apply();
    if(!g)return;
    const muted=MUTED||MUSIC_OFF||hidden;
    const target=muted?0:MASTER*(MUSIC_VOL*MUSIC_VOL)*((screen==="race"&&paused)?.6:1);
    if(target!==lastGain){g.master.gain.setTargetAtTime(target,AC.currentTime,.07);lastGain=target;}
    const muf=(screen==="race"&&paused);
    if(muf!==lastMuf){g.filt.frequency.setTargetAtTime(muf?650:18000,AC.currentTime,.06);lastMuf=muf;}
  }

  document.addEventListener("visibilitychange",()=>{
    hidden=document.hidden;
    if(!AC)return;
    if(hidden){AC.suspend&&AC.suspend();}else{AC.resume&&AC.resume();}
  });

  /* ---------- interfaz: icono de sonido, aviso y mensajes ---------- */
  function showToast(msg){toast={msg,t:perfT};}
  function toggleMute(){MUTED=!MUTED;SAVE.muted=MUTED;persist();showToast(tr(MUTED?"SOUND OFF  (M)":"SOUND ON  (M)"));}
  function toggleMusic(){MUSIC_OFF=!MUSIC_OFF;SAVE.musicOff=MUSIC_OFF;persist();showToast(tr(MUSIC_OFF?"MUSIC OFF  (N)":"MUSIC ON  (N)"));}
  function setVolume(v){MUSIC_VOL=clamp(v,0,1);SAVE.vol=MUSIC_VOL;persist();}
  function getVolume(){return MUSIC_VOL;}
  function drawUI(){
    if(screen==="race"&&!paused)return;
    const x=W-24,y=H-20,w=18,h=14;
    btn(x,y,w,h,"",toggleMute,{invisible:true});
    const hov=mouse.x>=x&&mouse.x<=x+w&&mouse.y>=y&&mouse.y<=y+h;
    ctx.fillStyle="#101024";ctx.fillRect(x,y,w,h);
    ctx.fillStyle=hov?"#3a4a78":"#1b2442";ctx.fillRect(x+1,y+1,w-2,h-2);
    const c=MUTED?"#ff6b6b":(MUSIC_OFF?"#ffd24d":"#9fd8ff");
    ctx.fillStyle=c;
    ctx.fillRect(x+3,y+5,3,4);ctx.fillRect(x+6,y+4,1,6);ctx.fillRect(x+7,y+3,1,8);ctx.fillRect(x+8,y+2,1,10);
    if(MUTED){for(let i=0;i<5;i++){ctx.fillRect(x+10+i,y+4+i,1,1);ctx.fillRect(x+14-i,y+4+i,1,1);}}
    else{ctx.fillRect(x+11,y+5,1,4);if(!MUSIC_OFF)ctx.fillRect(x+13,y+3,1,8);}
    if(toast){
      const a=perfT-toast.t;
      if(a<1.6)text(toast.msg,W-30,H-13,8,"#ffffff","right");else toast=null;
    }
    if(screen!=="race"&&!MUTED&&!MUSIC_OFF&&(!AC||AC.state!=="running")&&Math.floor(perfT*2)%2===0)
      text(tr("CLICK FOR SOUND"),6,8,8,"#9fd8ff","left");
  }

  /* ---------- API ---------- */
  return{sync,drawUI,toggleMute,toggleMusic,setVolume,getVolume,
    state:()=>({id:cur&&cur.id,want:want.id,int:want.int,ac:AC&&AC.state,step:cur&&cur.step}),
    /* solo pruebas: programa N segundos de una pista de golpe (OfflineAudioContext) */
    _reset(){g=null;cur=null;lastGain=-1;lastMuf=null;},
    _test(id,secs,int){
      want.id=id;want.int=int;want.restart=false;
      if(!buildGraph())return;
      apply();cur.bus.gain.cancelScheduledValues(0);cur.bus.gain.value=cur.gain;
      g.master.gain.value=MASTER;
      while(cur.nextT<secs){sched(cur,cur.step,cur.nextT);cur.step++;cur.nextT+=cur.sd;}
    }
  };
})();
