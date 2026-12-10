"use strict";
/* ================================================================
   BUCLE PRINCIPAL + ARRANQUE  (este archivo siempre va el último)
   ================================================================ */
let lastTs=0;

function loop(ts){
  const dt=Math.min(0.033,(ts-lastTs)/1000||0.016);
  lastTs=ts;perfT+=dt;
  if(screen==="race"&&!paused)raceUpdate(dt);
  if(screen==="lobby")lobbyUpdate(dt);
  ctx.clearRect(0,0,W,H);
  if(screen==="name")drawNameScreen();
  else if(screen==="custom")drawCustomScreen();
  else if(screen==="levels")drawLevelsScreen();
  else if(screen==="lobby")drawLobby();
  else if(screen==="race")drawRace();
  else if(screen==="results")drawResults();
  else if(screen==="settings")drawSettingsScreen();
  else if(screen==="ranking")drawRankingScreen();
  Music.sync();Music.drawUI();
  requestAnimationFrame(loop);
}

function fitCanvas(){
  const aspect=W/H;
  let vw=innerWidth,vh=innerWidth/aspect;
  if(vh>innerHeight){vh=innerHeight;vw=vh*aspect;}
  cv.style.width=Math.floor(vw)+"px";
  cv.style.height=Math.floor(vh)+"px";
  if(screen==="name")showNameInput(true);
}
addEventListener("resize",fitCanvas);
fitCanvas();

// siempre arranca en la pantalla de inicio (el nombre guardado sale ya escrito)
go("name");
requestAnimationFrame(loop);
