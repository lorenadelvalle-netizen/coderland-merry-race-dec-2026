"use strict";
/* ================================================================
   RANKING FINAL (aparece al terminar el nivel 8)
   - Clasificación general: más carreras completadas, luego MENOS tiempo
     total (solo suman tiempo las carreras COMPLETADAS), luego más Code
     Points y más símbolos.
   - Panel "TUS RESULTADOS": completadas x/8, no completadas, tiempo
     total, símbolos, puntos y estado (tiempo o —) de cada carrera.
   - Las carreras NO completadas NO suman tiempo y cuentan como DNF
     (antes se les asignaba 2:30 ficticios; ya no).
   La "partida" (RUN) arranca al entrar al nivel 1 y guarda los
   resultados de cada nivel (si repites un nivel, se sobrescribe).
   Se guarda en localStorage (SAVE.run). Sirve igual offline y online:
   se agrupa por nombre de jugador.
   ================================================================ */
let RUN=(SAVE.run&&SAVE.run.levels)?SAVE.run:{base:rndi(0,BOT_NAMES.length-1),levels:{}};

function runReset(){
  RUN={base:rndi(0,BOT_NAMES.length-1),levels:{}};
  SAVE.run=RUN;persist();
}
function runRecord(li,rows){
  RUN.levels[li]=rows.map(r=>({name:r.name,cfg:r.cfg,time:r.time,
    symbols:r.symbols||0,points:r.points||0,finished:!!r.finished,isP:!!r.isP}));
  SAVE.run=RUN;persist();
}
function fmtTimeDash(t){return t==null?"—":fmtTime(t);}
function buildRanking(){
  const map={};let played=0;
  for(const k in RUN.levels){
    played++;
    for(const r of RUN.levels[k]){
      const e=map[r.name]||(map[r.name]={name:r.name,cfg:r.cfg,time:0,points:0,
        symbols:0,lv:0,done:0,dnf:0,isP:false});
      e.cfg=r.cfg;e.lv++;
      e.points+=r.points||0;e.symbols+=r.symbols||0;
      e.time+=r.time||0;                                      // DNF suma el límite del mapa
      if(r.finished)e.done++;                                   // completadas
      else e.dnf++;                                             // las demás: "No completada"
      if(r.isP)e.isP=true;
    }
  }
  const all=Object.keys(map).map(k=>map[k]);
  return{
    played,
    byStand:all.slice().sort((a,b)=>(b.done-a.done)||(a.time-b.time)||(b.points-a.points)||(b.symbols-a.symbols)),
    byPts:all.slice().sort((a,b)=>(b.points-a.points)||(b.done-a.done)||(a.time-b.time)),
    all
  };
}

function rankRow(e,pos,y,x,val,sub){
  const col=["#ffd24d","#cfd8e6","#c9803a"][pos]||"#9fd8ff";
  if(e.isP){ctx.fillStyle="rgba(255,233,168,0.20)";ctx.fillRect(x-3,y-12,146,24);}
  ctx.fillStyle=OUT;ctx.fillRect(x,y-9,18,18);
  ctx.fillStyle=col;ctx.fillRect(x+1,y-8,16,16);
  text(""+(pos+1),x+9,y,9,"#101024");
  drawElfMini(x+24,y-8,e.cfg,1);
  text(e.name.slice(0,9),x+43,y-3,8,e.isP?"#ffe9a8":"#ffffff","left");
  text(val,x+145,y-3,9,"#ffd24d","right");
  if(sub)text(sub,x+145,y+8,7,"#9fd8ff","right");
}
function rankPanel(px,title,list,fmt,sub){
  panel(px,42,152,170);
  text(title,px+76,56,10,"#ffd24d");
  const top=list.slice(0,5);
  top.forEach((e,i)=>rankRow(e,i,78+i*23,px+6,fmt(e),sub?sub(e):null));
  const mi=list.findIndex(e=>e.isP);
  if(mi>=5){
    text("...",px+76,184,8,"#9fd8ff");
    rankRow(list[mi],mi,197,px+6,fmt(list[mi]),sub?sub(list[mi]):null);
  }
}
function drawRankingScreen(){
  buttons=[];
  const g=ctx.createLinearGradient(0,0,0,H);g.addColorStop(0,"#0d1b3e");g.addColorStop(1,"#3b6db3");
  ctx.fillStyle=g;ctx.fillRect(0,0,W,H);menuScenery(perfT);snowFrame(perfT);
  const R=buildRanking();
  outlined(tr("FINAL RANKING"),W/2,16,15,"#ffd24d");
  text(tr("LEVELS PLAYED: ")+R.played+"/8",W/2,32,9,"#9fd8ff");

  // panel 1: clasificación general (completadas -> tiempo total -> puntos)
  rankPanel(8,  tr("STANDINGS"),R.byStand,e=>e.done+"/8",e=>fmtTime(e.time));
  // panel 2: top de Code Points
  rankPanel(166,tr("TOP 3 CODE POINTS"),R.byPts,e=>""+e.points,e=>e.done+"/8");

  // panel 3: resultados del jugador (resumen + estado de cada carrera)
  panel(324,42,152,170);
  text(tr("YOUR RESULTS"),400,56,10,"#ffd24d");
  const me=R.all.find(e=>e.isP);
  if(me){
    let y=74;
    const line=(k,v)=>{text(tr(k),332,y,8,"#9fd8ff","left");text(v,468,y,9,"#ffd24d","right");y+=17;};
    line("COMPLETED: ",me.done+"/8");
    line("NOT COMPLETED: ",""+me.dnf);
    line("TOTAL TIME: ",fmtTime(me.time));
    line("SYMBOLS: ",""+me.symbols);
    line("CODE POINTS: ",""+me.points);
  }

  // estado carrera a carrera del jugador: tiempo de cada una o — (no completada)
  const mine=[];
  for(let i=0;i<8;i++){
    const Lv=RUN.levels[i];
    const r=Lv&&Lv.find(x=>x.isP);
    mine.push(r?{t:fmtTimeDash(r.time),fin:r.finished}:null);
  }
  text(tr("RACE BY RACE"),W/2,216,8,"#9fd8ff");
  for(let i=0;i<8;i++){
    const cx=14+(i%4)*116,cy=228+Math.floor(i/4)*14;
    const m=mine[i];
    ctx.fillStyle=m==null?"rgba(60,66,90,0.6)":(m.fin?"rgba(50,90,55,0.6)":"rgba(95,50,50,0.6)");
    ctx.fillRect(cx,cy-8,108,13);
    text("R"+(i+1),cx+5,cy,8,"#9fd8ff","left");
    text(m==null?"-":m.t,cx+103,cy,8,m&&!m.fin?"#ff9a9a":"#ffffff","right");
  }

  btn(120,252,120,18,tr("PLAY AGAIN"),()=>startLobby(0));
  btn(244,252,120,18,tr("WORLDS"),()=>go("levels"));
  drawButtons();
}