"use strict";
/* ================================================================
   VISTA DE CARRERA: dibujo del mundo, HUD, controles táctiles, pausa
   ================================================================ */
function drawRace(){
  buttons=[];
  const L=race.L,th=L.theme,cx=race.camX;
  const shake=race.camShake>0?(Math.random()-0.5)*race.camShake:0;
  const g=ctx.createLinearGradient(0,0,0,H);
  g.addColorStop(0,th.skyTop);g.addColorStop(1,th.skyBot);
  ctx.fillStyle=g;ctx.fillRect(0,0,W,H);
  drawDecor(LEVELS[race.level].theme,cx+shake,race.t);

  ctx.save();
  ctx.translate(Math.round(-cx+shake),Math.round(-race.camY));
  for(const p of L.plats)drawPlat(p,th);
  for(const bl of L.belts)drawBelt(bl,th);
  for(const d of L.drifts)drawDrift(d,th);
  for(const c of L.crates)drawGift(c,th);
  for(const m of L.movers)drawPlat({x:m.x,y:m.y,w:m.w,h:m.h},th,"#6b7a9a");
  for(const b of L.blinks){
    if(b.solid)drawPlat(b,th);
    else if(b.fade){ctx.globalAlpha=0.35;drawPlat(b,th);ctx.globalAlpha=1;}
  }
  for(const sp of L.spikes)drawSpike(sp,th);
  for(const en of L.energies){
    const pulse=1+Math.sin(race.t*5+en.ph)*0.25;
    ctx.fillStyle="rgba(125,232,208,0.35)";
    ctx.beginPath();ctx.arc(en.x+8,en.y+8,9*pulse,0,6.3);ctx.fill();
    ctx.fillStyle="#7de8d0";
    ctx.beginPath();ctx.arc(en.x+8,en.y+8,4*pulse,0,6.3);ctx.fill();
  }
  for(const ic of L.icicles){
    if(ic.st==="wait"){
      ctx.fillStyle="rgba(232,251,255,"+(0.4+0.3*Math.sin(ic.t*8))+")";
      ctx.fillRect(ic.x-4,ic.y,8,26);
      ctx.fillStyle="#cfe8f5";ctx.fillRect(ic.x-1,ic.y-12,2,12);
    }else{
      ctx.fillStyle="#e8fbff";
      ctx.beginPath();ctx.moveTo(ic.x-4,ic.y);ctx.lineTo(ic.x+4,ic.y);ctx.lineTo(ic.x,ic.y+26);ctx.fill();
    }
  }
  drawFinish(L,th);
  for(const s of L.symbols){
    if(s.taken)continue;
    const bob=Math.sin(race.t*3+s.x)*2;
    ctx.save();ctx.shadowColor="#ffd24d";ctx.shadowBlur=8;
    text(s.ch,s.x+6,s.y+bob,10,"#ffd24d");
    ctx.restore();
  }
  for(const tl of L.tools){
    if(tl.taken)continue;
    drawTool(tl);
  }
  for(const sb of L.snowballs){
    if(sb.taken)continue;
    const bob=Math.sin(race.t*3+sb.ph)*2;
    ctx.fillStyle="rgba(255,255,255,0.28)";
    ctx.beginPath();ctx.arc(sb.x,sb.y+bob,9,0,6.3);ctx.fill();
    ctx.fillStyle="#ffffff";
    ctx.beginPath();ctx.arc(sb.x,sb.y+bob,5.5,0,6.3);ctx.fill();
    ctx.fillStyle="#cfe2f2";ctx.fillRect(sb.x-1,sb.y+bob-3,2,2);ctx.fillRect(sb.x+1,sb.y+bob+1,2,2);
  }
  for(const b of race.balls){
    ctx.fillStyle="#ffffff";
    ctx.beginPath();ctx.arc(b.x,b.y,b.r,0,6.3);ctx.fill();
    ctx.fillStyle="#cfe2f2";ctx.fillRect(b.x-1,b.y-2,2,2);
  }
  for(const b of race.bots)drawRacer(b);
  drawRacer(race.p);
  for(const pt of race.particles){
    ctx.globalAlpha=clamp(pt.life*2,0,1);
    ctx.fillStyle=pt.col;ctx.fillRect(pt.x,pt.y,pt.size,pt.size);
  }
  ctx.globalAlpha=1;
  for(const pp of race.popups)text(pp.str,pp.x,pp.y,9,pp.col);
  ctx.restore();

  const wth=L.theme.weather;
  if(wth==="snow"||wth==="snowstorm"){
    ctx.fillStyle="rgba(255,255,255,0.85)";
    for(const w of race.weather)ctx.fillRect(w.x,w.y,w.s,w.s);
  }else if(wth==="spark"){
    for(const w of race.weather){
      ctx.fillStyle="rgba(255,215,100,"+(0.3+0.3*Math.sin(race.t*3+w.dr))+")";
      ctx.fillRect(w.x,w.y,2,2);
    }
  }
  drawHUD();
  if(race.cd>0){
    const n=Math.ceil(race.cd);
    text(n>0?(""+n):tr("GO!"),W/2,100,n>0?42:36,n>0?"#ffd24d":"#6bff8a");
  }
  if(race.dying>0)text(tr("RESTARTING LEVEL..."),W/2,100,14,"#ff6b6b");
  if(anyTouch)drawTouchUI();
  if(paused)drawPause();
}

function drawRacer(e){
  const blink=e.inv>0&&Math.floor(e.inv*12)%2===0;
  if(blink)return;
  text(e.name,e.x+7,e.y-12,8,e===race.p?"#ffe9a8":"#cfe0ff");
  if(e===race.p&&e.shield){
    ctx.strokeStyle="rgba(125,184,255,0.8)";ctx.lineWidth=2;
    ctx.beginPath();ctx.arc(e.x+7,e.y+10,16,0,6.3);ctx.stroke();
  }
  if(e.slowT>0){
    ctx.fillStyle="rgba(201,128,255,0.3)";
    ctx.beginPath();ctx.arc(e.x+7,e.y+10,14,0,6.3);ctx.fill();
  }
  if(e.respawnT>0){
    ctx.globalAlpha=0.4;
    drawElf(e.x,e.y,e.cfg,e.face,"idle",race.t,2);
    ctx.globalAlpha=1;
    return;
  }
  drawElf(e.x,e.y,e.cfg,e.face,e.anim,race.t+(e.x*0.01),2);
}

function drawHUD(){
  const p=race.p,L=race.L;
  ctx.fillStyle="rgba(8,8,20,0.55)";ctx.fillRect(0,0,W,26);
  // cronómetro individual: se congela en cuanto este jugador llega a la meta
  text(tr("TIME ")+fmtTime(p.finished?p.time:race.t),8,9,10,"#fff","left");
  // temporizador compartido: el mismo tiempo restante para todos los jugadores
  const tl=race.timeLeft;
  const tcol=tl<=10?"#ff5a5a":(tl<=30?"#ffd24d":"#9fd8ff");
  text(tr("LEFT ")+fmtTime(tl),W-88,9,10,tcol,"right");
  text(tr("LEVEL ")+"0"+(race.level+1)+" - "+tr(L.theme.name),W/2,9,9,"#9fd8ff");
  text("<> "+p.symbols+"  "+tr("CP:")+p.points,W-8,9,10,"#ffd24d","right");
  // barra de progreso
  const bx=40,bw=W-80,by=20;
  ctx.fillStyle="#222";ctx.fillRect(bx,by,bw,4);
  ctx.fillStyle="#ffd24d";ctx.fillRect(bx+bw-2,by-3,2,9);
  const dot=(e,col)=>{
    const t2=clamp((e.x+7)/L.finishX,0,1);
    ctx.fillStyle=col;ctx.fillRect(bx+t2*bw-1,by-2,4,7);
  };
  for(const b of race.bots)dot(b,CLOTHS[b.cfg.cloth]);
  dot(p,"#fff");
  // iconos de efectos
  let ex=8;
  if(p.boostT>0){ctx.fillStyle="#ffd24d";ctx.fillRect(ex,32,14,14);text("S",ex+7,40,9,"#101024");ex+=20;}
  if(p.jumpT>0){ctx.fillStyle="#6bff8a";ctx.fillRect(ex,32,14,14);text("J",ex+7,40,9,"#101024");ex+=20;}
  if(p.shield){ctx.fillStyle="#7db8ff";ctx.fillRect(ex,32,14,14);text("P",ex+7,40,9,"#101024");ex+=20;}
  if(p.snowballs>0){
    ctx.fillStyle="#e8fbff";ctx.beginPath();ctx.arc(ex+7,39,6,0,6.3);ctx.fill();
    ctx.fillStyle="#101024";ctx.fillRect(ex+6,37,2,2);
    text("x"+p.snowballs,ex+17,40,8,"#ffffff","left");ex+=38;
  }
  // avisos de estado
  if(race.over)text(tr("RACE FINISHED!"),W/2,52,16,"#ffd24d");
  else if(p.finished)text(tr("FINISHED! ")+fmtTime(p.time)+tr("  - WAITING FOR OTHERS..."),W/2,52,12,"#6bff8a");
  else if(p.time==null&&race.started&&race.t<3)text(tr("A/D move - SPACE jump - J/X throw snowball - grab <> for Code Points!"),W/2,52,9,"#ffe9a8");
}

function drawTouchUI(){
  ctx.strokeStyle="rgba(255,255,255,0.4)";ctx.lineWidth=2;
  ctx.beginPath();ctx.arc(54,H-46,26,0,6.3);ctx.stroke();
  const jx=54+touch.joyDir*16;
  ctx.fillStyle="rgba(255,255,255,0.4)";
  ctx.beginPath();ctx.arc(jx,H-46,12,0,6.3);ctx.fill();
  ctx.fillStyle="rgba(255,210,77,0.5)";
  ctx.beginPath();ctx.arc(W-54,H-46,24,0,6.3);ctx.fill();
  text(tr("JUMP"),W-54,H-46,9,"#101024");
  if(race&&race.p&&race.p.snowballs>0){
    ctx.fillStyle="rgba(232,251,255,0.55)";
    ctx.beginPath();ctx.arc(W-126,H-46,20,0,6.3);ctx.fill();
    text(tr("THROW"),W-126,H-46,8,"#101024");
  }
}

function drawPause(){
  ctx.fillStyle="rgba(5,5,15,0.7)";ctx.fillRect(0,0,W,H);
  panel(W/2-110,H/2-76,220,152);
  text(tr("PAUSED"),W/2,H/2-54,16,"#ffd24d");
  btn(W/2-70,H/2-32,140,22,tr("RESUME  (P)"),()=>{paused=false;});
  btn(W/2-70,H/2-4,140,22,tr("SETTINGS"),openSettings);
  btn(W/2-70,H/2+24,140,22,tr("QUIT TO WORLDS"),()=>{paused=false;go("levels");});
  drawButtons();
}