"use strict";
/* ================================================================
   PANTALLA: RESULTADOS
   - Cada fila muestra lo ACUMULADO de la partida: la tabla suma el
     nivel 1 + nivel 2 + nivel 3... en las mismas columnas (tiempo,
     símbolos <> y Code Points de TODOS los niveles jugados).
   - Tiempo acumulado: solo suman las carreras COMPLETADAS; si un elfo
     no ha completado ninguna, el tiempo muestra "—".
   - En vez del antiguo "[COLLECTOR]", junto al nombre se muestra
     cuántas carreras completó de 8 (p.ej. "2/8"), si es el caso.
   - La columna ESTADO sigue siendo la de ESTA carrera (Completada /
     No completada); nadie recibe tiempos ficticios.
   ================================================================ */
let results=null;

/* Acumulados de TODA la partida por elfo, agrupados por nombre (los
   rivales mantienen su nombre durante toda la partida). */
function accByName(){
  const acc={};
  for(const k in RUN.levels){
    for(const r of RUN.levels[k]){
      const e=acc[r.name]||(acc[r.name]={time:0,points:0,symbols:0,done:0});
      e.points+=r.points||0;
      e.symbols+=r.symbols||0;
      e.time+=r.time||0;                                 // DNF suma el límite del mapa
      if(r.finished)e.done++;
    }
  }
  return acc;
}

function showResults(){
  const p=race.p;
  const rows=race.bots.concat([p]).map(e=>({name:e.name,cfg:e.cfg,
    time:e.finished?e.time:race.limit,
    symbols:e.symbols,points:e.points,finished:!!e.finished,isP:e===race.p}));
  // Al cerrar la carrera siempre se desbloquea el siguiente y se bloquea
  // este, aunque el jugador local haya quedado "No completada".
  if(p.finished)completeLevel(race.level); // refuerzo; ya se llamó al cruzar la meta
  else passLevel(race.level);
  runRecord(race.level,rows);
  // ACUMULADO por elfo (ya incluye el nivel que acaba de terminar) y
  // premios calculados sobre lo acumulado de la partida.
  const acc=accByName();
  for(const r of rows)r.acc=acc[r.name]||{time:0,points:0,symbols:0,done:0};
  const withTime=rows.filter(r=>r.acc.done>0);
  const fastest=withTime.length?withTime.reduce((a,b)=>a.acc.time<=b.acc.time?a:b):null;
  const mostPts=rows.reduce((a,b)=>a.acc.points>=b.acc.points?a:b);
  results={rows,fastest,mostPts,level:race.level};
  go("results");
}
function nextLevel(){
  if(!results)return;
  const nl=results.level+1;
  if(nl>=8){go("ranking");return;}
  if(nl<8&&nl<SAVE.unlocked)startLobby(nl);
  else go("levels");
}
function drawResults(){
  buttons=[];
  const g=ctx.createLinearGradient(0,0,0,H);
  g.addColorStop(0,"#0d1b3e");g.addColorStop(1,"#3b6db3");
  ctx.fillStyle=g;ctx.fillRect(0,0,W,H);
  menuScenery(perfT);
  snowFrame(perfT);
  const R=results;
  text(tr("RACE RESULTS"),W/2,20,18,"#ffd24d");
  text(tr("WORLD ")+(R.level+1)+" - "+tr(THEMES[LEVELS[R.level].theme].name)
    +" - "+tr("ACCUMULATED"),W/2,38,10,"#9fd8ff");
  // banner de premios (sobre lo acumulado de la partida)
  panel(40,48,400,30);
  drawElfMini(58,52,R.fastest?R.fastest.cfg:{skin:0,hair:0,hairC:0,cloth:0},1);
  text(tr("FASTEST: ")+(R.fastest?R.fastest.name+" ("+fmtTime(R.fastest.acc.time)+")":"--"),
     90,58,10,"#6bff8a","left");
  drawElfMini(280,52,R.mostPts?R.mostPts.cfg:{skin:0,hair:0,hairC:0,cloth:0},1);
  text(tr("MOST CODE POINTS: ")+(R.mostPts?R.mostPts.name+" ("+R.mostPts.acc.points+")":"--"),
     312,58,10,"#ffd24d","left");
  // tabla (valores acumulados nivel 1+2+3...): orden = más carreras
  // completadas, luego MENOS tiempo total, luego más puntos y símbolos.
  const sorted=R.rows.slice().sort((a,b)=>(b.acc.done-a.acc.done)
    ||(a.acc.time-b.acc.time)||(b.acc.points-a.acc.points)||(b.acc.symbols-a.acc.symbols));
  panel(40,84,400,140);
  text(tr("POS"),56,96,9,"#9fd8ff","left");
  text(tr("ELF"),96,96,9,"#9fd8ff","left");
  text(tr("STATUS"),236,96,9,"#9fd8ff","left");
  text(tr("TIME"),306,96,9,"#9fd8ff","left");
  text("<>",356,96,9,"#9fd8ff","left");
  text(tr("CODE POINTS"),424,96,9,"#9fd8ff","right");
  let y=112;
  const idx=sorted.map((r,i)=>[r,i]),vis=idx.slice(0,6),mi=idx.find(a=>a[0].isP);
  if(mi&&mi[1]>=6)vis[5]=mi; // tu fila siempre visible
  vis.forEach(([r,i])=>{
    if(r===R.fastest){ctx.fillStyle="rgba(107,255,138,0.12)";ctx.fillRect(46,y-10,388,20);}
    if(r===R.mostPts){ctx.fillStyle="rgba(255,210,77,0.10)";ctx.fillRect(46,y-10,388,20);}
    text((i+1)+(r.finished?"":" DNF"),56,y,10,r.isP?"#ffe9a8":"#fff","left");
    drawElfMini(92,y-9,r.cfg,1);
    text(r.name,116,y,10,r.isP?"#ffe9a8":"#fff","left");
    // carreras completas de 8 (se muestra si es el caso: al menos 1)
    if(r.acc.done>0)text(r.acc.done+"/8",232,y,8,"#9fd8ff","right");
    text(r.finished?tr("COMPLETED"):tr("NOT COMPLETED"),236,y,8,r.finished?"#6bff8a":"#ff9a9a","left");
    text(fmtTime(r.acc.time),306,y,10,"#fff","left");
    text(""+r.acc.symbols,356,y,10,"#9fd8ff","left");
    text(""+r.acc.points,424,y,10,"#ffd24d","right");
    y+=22;
  });
  if(!SAVE.passed.includes(R.level))
    btn(50,238,120,22,tr("RETRY"),()=>startLobby(R.level));
  btn(180,238,150,22,tr(R.level+1>=8?"FINAL RANKING":"NEXT LEVEL >"),nextLevel);
  btn(340,238,100,22,tr("WORLDS"),()=>go("levels"));
  drawButtons();
  text(tr(R.level+1>=8?"Press ENTER for final ranking":"Press ENTER for next level"),W/2,266,8,"#9fd8ff");
}