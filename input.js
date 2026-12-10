"use strict";
/* ================================================================
   INPUT: teclado, ratón y táctil
   (usa screen, paused, race, submitName, nextLevel... en tiempo de ejecución)
   ================================================================ */
const keys={};
let jumpQueued=false, mouseJump=false, throwQueued=false;
const mouse={x:0,y:0,down:false};
const touch={active:false,joyId:null,joyBaseX:0,joyDir:0,jumpId:null};
let anyTouch=false;

/* ---------- teclado ---------- */
addEventListener("keydown",e=>{
  audioInit();
  if(["Space","ArrowUp","ArrowDown","ArrowLeft","ArrowRight"].includes(e.code))e.preventDefault();
  if(!keys[e.code]){
    if(e.code==="Space"||e.code==="ArrowUp"||e.code==="KeyW")jumpQueued=true;
    if(e.code==="KeyJ"||e.code==="KeyX"||e.code==="KeyE")throwQueued=true;
    if(document.activeElement!==NAME_INPUT){   // no silenciar al teclear el nombre
      if(e.code==="KeyM")Music.toggleMute();
      if(e.code==="KeyN")Music.toggleMusic();
    }
    if(e.code==="KeyP"||e.code==="Escape"){
      if(screen==="settings"){if(e.code==="Escape")closeSettings();}
      else togglePause();
    }
    if(e.code==="Enter"){
      if(screen==="name")submitName();
      else if(screen==="results")nextLevel();
    }
  }
  keys[e.code]=true;
});
addEventListener("keyup",e=>{keys[e.code]=false;});

/* ---------- ratón ---------- */
function canvasPos(cx,cy){const r=cv.getBoundingClientRect();
  return{x:(cx-r.left)*(W/r.width),y:(cy-r.top)*(H/r.height)};}
cv.addEventListener("mousemove",e=>{const p=canvasPos(e.clientX,e.clientY);mouse.x=p.x;mouse.y=p.y;});
cv.addEventListener("mousedown",e=>{audioInit();const p=canvasPos(e.clientX,e.clientY);
  mouse.x=p.x;mouse.y=p.y;mouse.down=true;
  handleCanvasClick(p.x,p.y);});
addEventListener("mouseup",()=>{mouse.down=false;});

/* ---------- táctil ---------- */
cv.addEventListener("touchstart",e=>{audioInit();anyTouch=true;e.preventDefault();
  for(const t of e.changedTouches){const p=canvasPos(t.clientX,t.clientY);
    if(screen==="race"&&!paused){
      if(p.x<W*0.55&&touch.joyId===null){touch.joyId=t.identifier;touch.joyBaseX=p.x;touch.joyDir=0;touch.active=true;}
      else if(touch.jumpId===null){
        if(race&&race.p&&race.p.snowballs>0&&p.x<W-92&&p.y>H-95)throwQueued=true;
        else{touch.jumpId=t.identifier;jumpQueued=true;}
      }
    } else {mouse.x=p.x;mouse.y=p.y;mouse.down=true;handleCanvasClick(p.x,p.y);}
  }},{passive:false});
cv.addEventListener("touchmove",e=>{e.preventDefault();
  if(screen!=="race"||paused){const q=canvasPos(e.changedTouches[0].clientX,e.changedTouches[0].clientY);mouse.x=q.x;mouse.y=q.y;}
  for(const t of e.changedTouches){if(t.identifier===touch.joyId){
    const p=canvasPos(t.clientX,t.clientY);const d=p.x-touch.joyBaseX;
    touch.joyDir=Math.abs(d)<12?0:(d>0?1:-1);}}},{passive:false});
function touchEnd(e){if(screen!=="race"||paused)mouse.down=false;
  for(const t of e.changedTouches){
  if(t.identifier===touch.joyId){touch.joyId=null;touch.joyDir=0;}
  if(t.identifier===touch.jumpId)touch.jumpId=null;}}
cv.addEventListener("touchend",touchEnd);
cv.addEventListener("touchcancel",touchEnd);
