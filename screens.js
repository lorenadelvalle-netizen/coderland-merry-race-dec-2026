"use strict";
/* ================================================================
   SISTEMA DE PANTALLAS + BOTONES
   screen: name | custom | levels | lobby | race | results
   ================================================================ */
let screen="name";
let buttons=[];
let perfT=0;                 // tiempo global (animaciones de menús)

function btn(x,y,w,h,label,fn,opt){
  buttons.push({x,y,w,h,label,fn,opt:opt||{}});
}
function handleCanvasClick(x,y){
  audioInit();
  for(const b of buttons){
    if(b.opt.disabled)continue;
    if(x>=b.x&&x<=b.x+b.w&&y>=b.y&&y<=b.y+b.h){SFX.click();b.fn();return true;}
  }
  if(screen==="race"&&!paused){mouseJump=true;jumpQueued=true;return true;}
  return false;
}

// Cambia de pantalla (y avisa al servidor si hay online)
function go(s){
  if(NET){
    if(s==="results")NET.emit("done");
    else if(s==="levels"||s==="custom"||s==="name"){
      // NO abandonar la sala al navegar: quedarse registrado como NOT READY
      // hasta volver al lobby y pulsar READY.
      NET.emit("ready",false);
      syncPlayerRegistration();
    }
  }
  screen=s;buttons=[];
  if(s!=="name")showNameInput(false);
  if(s==="name")showNameInput(true);
  if(s!=="race")paused=false;
}
