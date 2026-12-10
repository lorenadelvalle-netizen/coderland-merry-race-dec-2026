"use strict";
/* ================================================================
   AUDIO (mini sintetizador WebAudio)
   ================================================================ */
let AC=null,MUTED=false;
function audioInit(){if(!AC){try{AC=new (window.AudioContext||window.webkitAudioContext)();}catch(e){}}
  if(AC&&AC.state==="suspended")AC.resume();}
function tone(f0,f1,dur,type,vol,when){
  if(!AC||MUTED)return;const t=AC.currentTime+(when||0);
  const o=AC.createOscillator(),g=AC.createGain();
  o.type=type;o.frequency.setValueAtTime(f0,t);
  if(f1&&f1!==f0)o.frequency.exponentialRampToValueAtTime(Math.max(1,f1),t+dur);
  g.gain.setValueAtTime(vol||0.08,t);g.gain.exponentialRampToValueAtTime(0.0001,t+dur);
  o.connect(g);g.connect(AC.destination);o.start(t);o.stop(t+dur+0.02);}

const SFX={
  jump(){tone(300,560,0.12,"square",0.06);},
  collect(){tone(880,1320,0.09,"sine",0.07);tone(1320,1760,0.08,"sine",0.05,0.06);},
  hit(){tone(220,70,0.22,"sawtooth",0.09);},
  boost(){tone(400,980,0.18,"square",0.07);},
  shieldOn(){tone(520,760,0.12,"triangle",0.08);},
  slow(){tone(320,140,0.25,"sine",0.08);},
  click(){tone(640,640,0.05,"square",0.05);},
  count(){tone(440,440,0.09,"square",0.07);},
  go(){tone(660,990,0.18,"square",0.08);},
  finish(){[523,659,784,1047].forEach((f,i)=>tone(f,f,0.14,"square",0.07,i*0.11));},
  land(){tone(180,120,0.06,"sine",0.04);},
  throw_(){tone(520,940,0.10,"square",0.06);},
  splat(){tone(320,80,0.16,"sawtooth",0.08);tone(140,60,0.12,"sine",0.06,0.04);}
};
