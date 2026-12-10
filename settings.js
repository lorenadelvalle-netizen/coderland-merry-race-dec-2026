"use strict";
/* ================================================================
   PANTALLA: AJUSTES (idioma + volumen de la música)
   Se abre desde: inicio, selección de mundo y menú de pausa.
   ================================================================ */
let settingsBack="name";     // pantalla a la que se vuelve
let settingsDrag=false;      // arrastrando la barra de volumen
const VOL_X=130, VOL_W=220;  // posición y ancho de la barra

function openSettings(){
  settingsBack=screen;
  if(screen==="name")SAVE.name=NAME_INPUT.value.trim().slice(0,16); // no pierde lo escrito
  settingsDrag=false;
  go("settings");
}
function closeSettings(){
  settingsDrag=false;persist();
  if(settingsBack==="race"){paused=true;go("race");}   // vuelve a la pausa
  else go(settingsBack);
}
function setVolFromX(x){
  Music.setVolume(Math.round(clamp((x-VOL_X)/VOL_W,0,1)*100)/100);
}
function stepVol(d){
  Music.setVolume(Math.round(clamp(Music.getVolume()+d,0,1)*10)/10);
}

function drawSettingsScreen(){
  buttons=[];
  if(settingsDrag){ if(mouse.down)setVolFromX(mouse.x); else settingsDrag=false; }

  const g=ctx.createLinearGradient(0,0,0,H);g.addColorStop(0,"#070a1e");g.addColorStop(1,"#1c2f57");
  ctx.fillStyle=g;ctx.fillRect(0,0,W,H);menuScenery(perfT);snowFrame(perfT);
  outlined(tr("SETTINGS"),W/2,24,16,"#ffd24d");
  panel(60,44,360,172);

  /* --- idioma --- */
  text(tr("LANGUAGE"),W/2,62,11,"#ffd24d");
  const langs=[["es","ESPAÑOL",100],["en","ENGLISH",250]];
  for(const l of langs){
    if(LANG===l[0]){ctx.fillStyle="#6bff8a";ctx.fillRect(l[2]-3,71,136,32);}
    btn(l[2],74,130,26,l[1],(()=>{const c=l[0];return()=>setLang(c);})());
  }

  /* --- volumen de música --- */
  text(tr("MUSIC VOLUME"),W/2,118,11,"#ffd24d");
  const v=Music.getVolume(),sy=140,kx=VOL_X+Math.round(VOL_W*v);
  const off=MUTED||MUSIC_OFF;
  btn(96,134,22,22,"-",()=>stepVol(-0.1));
  btn(362,134,22,22,"+",()=>stepVol(0.1));
  btn(VOL_X-6,132,VOL_W+12,26,"",()=>{settingsDrag=true;setVolFromX(mouse.x);},{invisible:true});
  ctx.fillStyle=OUT;ctx.fillRect(VOL_X-2,sy-2,VOL_W+4,14);
  ctx.fillStyle="#1b2442";ctx.fillRect(VOL_X,sy,VOL_W,10);
  ctx.fillStyle=off?"#777788":"#6bff8a";ctx.fillRect(VOL_X,sy,Math.round(VOL_W*v),10);
  ctx.fillStyle=OUT;ctx.fillRect(kx-4,sy-5,8,20);
  ctx.fillStyle="#ffffff";ctx.fillRect(kx-3,sy-4,6,18);
  text(Math.round(v*100)+"%",W/2,172,12,"#ffffff");

  /* --- música sí/no --- */
  btn(W/2-70,184,140,22,tr(off?"MUSIC: OFF":"MUSIC: ON"),()=>{
    if(off){if(MUTED)Music.toggleMute();if(MUSIC_OFF)Music.toggleMusic();}
    else Music.toggleMusic();
  });

  btn(W/2-60,224,120,24,tr("BACK"),closeSettings);
  drawButtons();
}
