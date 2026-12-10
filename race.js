"use strict";
/* ================================================================
   CARRERA: estado, bucle de actualización, partículas, fin de carrera
   - Temporizador compartido (race.timeLeft): regresivo, con el límite
     del nivel. Todos los jugadores ven el mismo tiempo restante.
   - Cronómetro individual (p.time): cada quien tiene el suyo y se detiene
     en el momento en que llega a la meta. Quien no llega queda
     "No completada" (time = null) y no suma tiempo a su total.
   - Fin de carrera: cuando TODOS llegan a la meta (aunque sobre tiempo)
     O el temporizador compartido llega a cero, lo que ocurra primero.
   ================================================================ */
let race=null,paused=false;

function makePlayer(){
  return{name:SAVE.name,cfg:{skin:SAVE.skin,hair:SAVE.hair,hairC:SAVE.hairC,cloth:SAVE.cloth},
    x:60,y:GROUND_Y-PH,w:PW,h:PH,vx:0,vy:0,face:1,onGround:false,
    coyote:0,symbols:0,points:0,time:null,finished:false,respawnT:0,inv:0,
    lastSafe:{x:60,y:GROUND_Y-PH},shield:false,boostT:0,jumpT:0,hitSlowT:0,snowballs:0,anim:"idle",ride:null};
}

/* Morir = reiniciar el nivel, pero SOLO para el jugador que muere.
   Los rivales (bots o jugadores online) siguen corriendo como si nada y el
   temporizador compartido no se detiene: morir te cuesta el tiempo que
   ya llevabas. Al morir pierdes SOLO los simbolos y puntos de ESTE nivel
   (se reinician con el nivel); lo acumulado en niveles anteriores ya esta
   guardado en RUN y sigue sumando. */
function restartLevel(){
  const L=race.L,F=genLevel(race.level);   // F = copia limpia (el nivel es determinista)
  if(!lobby.online)for(const arr of [L.symbols,L.tools,L.snowballs])
    for(const it of arr)if(it.byP){it.taken=false;it.byP=false;}
  L.energies=F.energies;L.icicles=F.icicles;
  race.p=makePlayer();
  race.p.respawnT=0.5;race.p.inv=1.2;
  race.camX=0;race.camY=0;race.dying=0;
  race.balls=race.balls.filter(b=>!b.fromP);
}

/* Cruzar la meta marca el nivel como COMPLETADO (done) y cierra el nivel. */
function completeLevel(li){
  if(!SAVE.done.includes(li))SAVE.done.push(li);
  passLevel(li);
}
/* Terminar la carrera cuenta como nivel jugado aunque el elfo no llegue a
   la meta: se desbloquea el siguiente y ESTE nivel queda bloqueado. El
   estado real (completada/no completada) sigue en RUN. */
function passLevel(li){
  if(!SAVE.passed.includes(li))SAVE.passed.push(li);
  if(li+1<8&&SAVE.unlocked<li+2)SAVE.unlocked=li+2;syncPlayerRegistration();
  persist();
}

function startRace(li){
  const L=genLevel(li);
  const limit=LEVELS[li].time;                 // límite propio de ESTA carrera
  race={L,level:li,t:0,cd:3.2,cdBeep:4,started:false,over:false,overT:0,pCounted:false,
    limit,timeLeft:limit,
    camX:0,camY:0,particles:[],popups:[],weather:[],balls:[],
    p:makePlayer(),
    bots:[]};
  for(let i=0;i<(lobby.online?lobby.players.length-1:3);i++){
    const b=lobby.players[i+1];
    const skill=0.78+i*0.08+Math.random()*0.06;
    race.bots.push({name:b.name,cfg:b.cfg,id:b.id,remote:!!lobby.online,skill,
      x:60-30*(i+1),y:GROUND_Y-PH,w:PW,h:PH,vx:0,vy:0,face:1,onGround:false,
      symbols:0,points:0,time:null,finished:false,respawnT:0,inv:0,
      lastSafe:{x:60,y:GROUND_Y-PH},react:0,stuck:0,anim:"idle",slowT:0,jumpCd:0,ride:null,
      balls:0,throwCd:2+Math.random()*4,stunT:0});
  }
  const th=L.theme;
  const n=th.weather==="snowstorm"?90:(th.weather==="snow"?55:th.weather==="stars"?0:25);
  for(let i=0;i<n;i++)race.weather.push({x:Math.random()*W,y:Math.random()*H,
    v:12+Math.random()*22,dr:Math.random()*6.28,s:1+Math.random()*2});
  go("race");paused=false;
}

function raceUpdate(dt){
  const L=race.L;
  // cuenta atrás inicial
  if(race.cd>0){
    const prev=Math.ceil(race.cd);
    race.cd-=dt;
    const now=Math.ceil(race.cd);
    if(now!==prev&&now>0&&now<=3)SFX.count();
    if(race.cd<=0)SFX.go();
    if(race.cd<0)race.cd=0;
  }else if(!race.started){race.started=true;}

  // cronómetro de carrera + temporizador compartido (mismo tiempo para todos)
  if(race.started&&!race.over){
    race.t+=dt;
    race.timeLeft-=dt;
    if(race.timeLeft<0)race.timeLeft=0;
  }

  updateMovers(L,race.t,dt);
  if(!lobby.online)  // offline: los items agarrados reaparecen solos
    for(const arr of [L.symbols,L.tools,L.snowballs])
      for(const it of arr)if(it.taken&&it.rt>0){it.rt-=dt;if(it.rt<=0){it.taken=false;it.byP=false;}}
  updateBalls(dt);
  if(!race.over)playerUpdate(dt);
  // al cruzar la meta el nivel queda completado (aunque la carrera siga)
  if(!race.pCounted&&race.p.finished){race.pCounted=true;completeLevel(race.level);}
  if(race.dying>0){race.dying-=dt;if(race.dying<=0){restartLevel();return;}}
  if(lobby.online)netSend(dt);
  if(!race.over)for(const b of race.bots)b.remote?remoteUpdate(b,dt):botUpdate(b,L,dt);

  // cámara
  const p=race.p;
  const targetX=clamp(p.x-W*0.38,0,L.len-W+60);
  race.camX=lerp(race.camX,targetX,1-Math.pow(0.001,dt));
  if(race.camShake>0)race.camShake-=dt*20;

  // partículas y popups
  for(const pt of race.particles){pt.x+=pt.vx*dt;pt.y+=pt.vy*dt;pt.vy+=300*dt;pt.life-=dt;}
  race.particles=race.particles.filter(p2=>p2.life>0);
  for(const pp of race.popups){pp.y-=22*dt;pp.life-=dt;}
  race.popups=race.popups.filter(p2=>p2.life>0);

  // clima
  const th=L.theme;
  for(const w of race.weather){
    if(th.weather==="snow"||th.weather==="snowstorm"){
      w.y+=w.v*dt;w.x+=Math.sin(race.t+w.dr)*(th.weather==="snowstorm"?26:10)*dt;
      if(w.y>H){w.y=-4;w.x=Math.random()*W;}
    }else if(th.weather==="spark"){
      w.y-=w.v*dt*0.4;if(w.y<0){w.y=H;w.x=Math.random()*W;}
    }
  }

  // ---- FIN DE CARRERA ----
  // Termina en cuanto TODOS llegan a la meta (aunque sobre tiempo) o el
  // temporizador compartido llega a cero. Los que falten quedan
  // registrados como "No completada" (time = null, sin tiempos ficticios).
  const allDone=race.p.finished&&race.bots.every(b=>b.finished);
  if(!race.over&&(allDone||race.timeLeft<=0)){race.over=true;race.overT=0;}
  if(race.over){race.overT+=dt;if(race.overT>1.6)showResults();}
}

/* ---------- efectos ---------- */
function burst(x,y,col,n){
  for(let i=0;i<n;i++)race.particles.push({x,y,vx:(Math.random()-0.5)*120,
    vy:-Math.random()*140-20,life:0.5+Math.random()*0.4,col,size:2});
}
function popup(x,y,str,col){race.popups.push({x,y,str,col,life:1.1});}
function togglePause(){if(screen==="race")paused=!paused;}