"use strict";
/* ================================================================
   PANTALLA: SELECCIÓN DE MUNDO
   ================================================================ */
function drawLevelsScreen(){
  buttons=[];
  const g=ctx.createLinearGradient(0,0,0,H);g.addColorStop(0,"#070a1e");g.addColorStop(1,"#1c2f57");
  ctx.fillStyle=g;ctx.fillRect(0,0,W,H);menuScenery(perfT);snowFrame(perfT);
  outlined(tr("SELECT WORLD"),W/2,22,16,"#ffd24d");
  text(tr("Player: ")+SAVE.name+tr("   (click a world to enter the lobby)"),W/2,40,9,"#9fd8ff");
  const cw=104,ch=78,gx=14,gy=54;
  for(let i=0;i<8;i++){
    const x=gx+(i%4)*(cw+12),y=gy+Math.floor(i/4)*(ch+14),done=SAVE.done.includes(i),
      locked=i>=SAVE.unlocked||SAVE.passed.includes(i),th=THEMES[i];
    const hov=!locked&&mouse.x>=x&&mouse.x<=x+cw&&mouse.y>=y&&mouse.y<=y+ch;
    if(locked){ctx.fillStyle="#15151f";ctx.fillRect(x,y,cw,ch);
      ctx.fillStyle="#666";ctx.fillRect(x+cw/2-7,y+ch/2-12,14,11);ctx.fillRect(x+cw/2-5,y+ch/2-18,2,7);ctx.fillRect(x+cw/2+3,y+ch/2-18,2,7);ctx.fillRect(x+cw/2-5,y+ch/2-18,10,2);}
    else{
      const sg=ctx.createLinearGradient(0,y,0,y+ch);sg.addColorStop(0,th.skyTop);sg.addColorStop(1,th.skyBot);
      ctx.fillStyle=sg;ctx.fillRect(x,y,cw,ch);
      ctx.fillStyle="rgba(8,14,36,0.35)";
      for(let k=0;k<cw;k+=8){const hh=10+Math.round(Math.abs(Math.sin((k+i*40)*0.09))*16);ctx.fillRect(x+k,y+ch-14-hh,8,hh);}
      ctx.fillStyle=th.groundD;ctx.fillRect(x,y+ch-14,cw,14);ctx.fillStyle=th.ground;ctx.fillRect(x,y+ch-14,cw,4);
      tri(x+cw-18,y+ch-44,9,y+ch-14,th.acc);ctx.fillStyle="#fff";ctx.fillRect(x+cw-20,y+ch-40,4,3);
    }
    // marco
    ctx.fillStyle=locked?"#333":(hov?"#ffffff":"#ffd24d");
    ctx.fillRect(x,y,cw,2);ctx.fillRect(x,y+ch-2,cw,2);ctx.fillRect(x,y,2,ch);ctx.fillRect(x+cw-2,y,2,ch);
    ctx.fillStyle=locked?"#444":"#6bff8a";for(const c of [[x,y],[x+cw-4,y],[x,y+ch-4],[x+cw-4,y+ch-4]])ctx.fillRect(c[0],c[1],4,4);
    text(tr("LEVEL ")+"0"+(i+1),x+cw/2,y+13,9,locked?"#555":"#fff");
    text(tr(th.name),x+cw/2,y+27,8,locked?"#444":"#ffe9a8");
    if(done)text(tr("COMPLETED"),x+cw/2,y+ch/2+14,9,"#6bff8a");
    else if(locked)text(tr("LOCKED"),x+cw/2,y+ch/2+14,9,"#666");
    else text(tr("DIFFICULTY: ")+"*".repeat(th.diff),x+cw/2,y+44,7,"#ffd24d");
    btn(x,y,cw,ch,"",(()=>{const li=i;return()=>{if(li<SAVE.unlocked&&!SAVE.passed.includes(li))startLobby(li);};})(),{invisible:true,disabled:locked});
  }
  btn(8,244,104,20,tr("SETTINGS"),openSettings);
  btn(120,244,104,20,tr("< BACK"),()=>go("custom"));
  drawButtons();
}
