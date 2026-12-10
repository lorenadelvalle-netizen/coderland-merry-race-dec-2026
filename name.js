"use strict";
/* ================================================================
   PANTALLA: USUARIO
   ================================================================ */
function showNameInput(show){
  NAME_INPUT.style.display=(show&&!showHelp)?"block":"none";
  ERR_MSG.style.display="none";
  if(show){
    const r=cv.getBoundingClientRect();
    const scale=r.width/W;
    NAME_INPUT.style.width=(220*scale)+"px";
    NAME_INPUT.style.left=(r.left+(W/2-110)*scale)+"px";
    NAME_INPUT.style.top=(r.top+(150)*scale)+"px";
    NAME_INPUT.style.fontSize=(16*scale)+"px";
    NAME_INPUT.value=SAVE.name||"";
    setTimeout(()=>NAME_INPUT.focus(),50);
  }
}
function validName(n){
  return/^[A-Za-z0-9_]{3,16}$/.test(n);
}
function submitName(){
  if(showHelp){toggleHelp();return;}
  const n=NAME_INPUT.value.trim();
  const err=(m)=>{ERR_MSG.textContent=m;ERR_MSG.style.display="block";
    const r=cv.getBoundingClientRect();const scale=r.width/W;
    ERR_MSG.style.left=(r.left+W/2*scale-140*scale)+"px";
    ERR_MSG.style.width=(280*scale)+"px";
    ERR_MSG.style.top=(r.top+185*scale)+"px";
    ERR_MSG.style.fontSize=(10*scale)+"px";};
  if(!validName(n))return err(tr("3-16 chars: letters, numbers, underscore only"));
  const clash=BOT_NAMES.some(b=>b.toLowerCase()===n.toLowerCase());
  if(clash)return err(tr("That name belongs to a rival elf! Pick another."));
  SAVE.name=n;persist();syncPlayerRegistration();showNameInput(false);go("custom");
}
function drawNameScreen(){
  buttons=[];
  const g=ctx.createLinearGradient(0,0,0,H);
  g.addColorStop(0,"#0d1b3e");g.addColorStop(1,"#3b6db3");
  ctx.fillStyle=g;ctx.fillRect(0,0,W,H);
  drawDecor(0,0,perfT);
  ctx.fillStyle="#eef4fb";ctx.fillRect(0,GROUND_Y,W,H-GROUND_Y);
  drawTown(perfT);
  drawLogo(46);
  text(tr("ENTER YOUR USERNAME"),W/2,128,12,"#fff");
  text(tr("(3-16 chars: A-Z 0-9 _)"),W/2,142,9,"#9fd8ff");
  btn(W/2-60,206,120,24,tr("CONTINUE"),submitName);
  btn(8,240,104,22,tr("SETTINGS"),openSettings);
  btn(W-132,240,124,22,tr("INSTRUCTIONS"),toggleHelp);
  if(showHelp){drawHelp();snowFrame(perfT);return;}
  drawButtons();
  snowFrame(perfT);
}
