"use strict";
/* ================================================================
   JUGADOR: movimiento, salto, recolección, peligros, power-ups
   ================================================================ */
function respawn(e,L){
  if(e===race.p&&e.shield&&e.inv<=0){e.shield=false;e.inv=1.2;popup(e.x,e.y-14,tr("SHIELD!"),"#7db8ff");
    if(e.y>H+60){e.x=e.lastSafe.x;e.y=e.lastSafe.y-4;e.vx=0;e.vy=0;}
    return;}
  if(e===race.p&&!e.finished){
    if(race.dying>0)return;
    race.dying=0.9;e.respawnT=0.9;e.vx=0;e.vy=0;
    SFX.hit();race.camShake=6;popup(e.x,e.y-14,tr("Ouch!"),"#ff6b6b");burst(e.x+7,e.y+10,"#ff6b6b",10);
    return;
  }
  e.x=e.lastSafe.x;e.y=e.lastSafe.y-4;e.vx=0;e.vy=0;e.respawnT=e===race.p?0.7:1.0;
  if(e===race.p){SFX.hit();race.camShake=6;popup(e.x,e.y-14,tr("Ouch!"),"#ff6b6b");burst(e.x+7,e.y+10,"#ff6b6b",10);}
}

function playerUpdate(dt){
  const p=race.p,L=race.L;
  if(p.respawnT>0){p.respawnT-=dt;return;}
  if(p.inv>0)p.inv-=dt;
  const lock=race.cd>0.2;
  let dir=0;
  if(!lock&&!p.finished){
    if(keys["KeyA"]||keys["ArrowLeft"])dir-=1;
    if(keys["KeyD"]||keys["ArrowRight"])dir+=1;
    if(touch.joyDir)dir=touch.joyDir;
  }
  const drift=inDrift(p,L);
  const spd=MOVE*(p.boostT>0?1.42:1)*(p.hitSlowT>0?0.55:1)*(drift?DRIFT_SLOW:1);
  const beltV=(p.onGround&&p.groundBelt)?p.groundBelt.dir*BELT_V:0;
  p.vx=lerp(p.vx,dir*spd+beltV,1-Math.pow(0.0001,dt));
  if(dir!==0)p.face=dir;
  if(drift&&Math.abs(p.vx)>20&&Math.random()<dt*14)burst(p.x+7,p.y+p.h,"#ffffff",2);
  p.coyote-=dt;
  if((jumpQueued||mouseJump)&&!lock&&!p.finished&&(p.onGround||p.coyote>0)){
    p.vy=-(JUMPV*(p.jumpT>0?1.22:1));p.onGround=false;p.coyote=0;SFX.jump();
    burst(p.x+7,p.y+p.h,"#ffffff",4);
  }
  jumpQueued=false;mouseJump=false;
  if(throwQueued&&!lock&&!p.finished&&p.snowballs>0){
    throwSnowball(p,true);
  }
  throwQueued=false;
  if(p.hitSlowT>0)p.hitSlowT-=dt;
  physicsStep(p,L,dt,true);

  // los que ya llegaron a la meta quedan a salvo de peligros mientras esperan
  if(p.finished){
    p.anim="idle";
    if(p.y>H+80){p.x=Math.min(p.x,L.finishX);p.y=GROUND_Y-PH;p.vy=0;}
    return;
  }

  // coleccionables
  for(let i=0;i<L.symbols.length;i++){
    const s=L.symbols[i];
    if(!s.taken&&!s.pending&&Math.abs(s.x-(p.x+7))<16&&Math.abs(s.y-(p.y+10))<22){
      grabItem("s",i,()=>{
        p.symbols++;p.points+=10;SFX.collect();
        popup(s.x,s.y-10,"+10","#ffd24d");burst(s.x+6,s.y+6,"#ffd24d",8);
      });
    }
  }
  for(let i=0;i<L.tools.length;i++){
    const tl=L.tools[i];
    if(!tl.taken&&!tl.pending&&overlap(p,tl)){
      grabItem("t",i,()=>applyTool(tl.kind,p));
    }
  }
  for(let i=0;i<L.snowballs.length;i++){
    const sb=L.snowballs[i];
    if(!sb.taken&&!sb.pending&&p.snowballs<3&&Math.abs(sb.x-(p.x+7))<16&&Math.abs(sb.y-(p.y+10))<22){
      grabItem("b",i,()=>{
        p.snowballs++;SFX.collect();popup(sb.x,sb.y-10,tr("SNOWBALL!"),"#e8fbff");burst(sb.x,sb.y,"#fff",6);
      });
    }
  }
  // peligros: pinchos
  if(p.inv<=0){
    for(const sp of L.spikes){
      const r={x:sp.x+4,y:sp.y+6,w:sp.w-8,h:sp.h-6};
      if(overlap(p,r)){respawn(p,L);break;}
    }
  }
  // peligros: orbes de energía
  for(const en of L.energies){
    const r={x:en.x+3,y:en.y+3,w:en.w-6,h:en.h-6};
    if(overlap(p,r)){en.dead=true;if(p.inv<=0)respawn(p,L);burst(en.x+8,en.y+8,"#7de8d0",10);}
  }
  L.energies=L.energies.filter(e=>!e.dead);
  // peligros: carámbanos
  for(const ic of L.icicles){
    if(ic.st==="wait"){
      if(Math.abs(ic.x-(p.x+7))<110&&p.y>GROUND_Y-160)ic.st="fall";
      ic.t+=dt;
    }else if(ic.st==="fall"){
      ic.vy+=GRAV*0.8*dt;ic.y+=ic.vy*dt;
      if(overlap(p,{x:ic.x-4,y:ic.y,w:8,h:26})&&p.inv<=0){respawn(p,L);ic.st="wait";ic.y=GROUND_Y-170;ic.vy=0;}
      if(ic.y>GROUND_Y-6){ic.st="wait";ic.y=GROUND_Y-170;ic.vy=0;burst(ic.x,GROUND_Y-6,"#e8fbff",8);}
    }
  }
  // timers de power-ups
  if(p.boostT>0)p.boostT-=dt;
  if(p.jumpT>0)p.jumpT-=dt;
  // último punto seguro
  if(p.onGround&&p.groundStatic){p.lastSafe={x:p.x,y:p.y};}
  // caída al vacío
  if(p.y>H+80)respawn(p,L);
  // meta: el cronómetro individual se detiene aquí (p.time = tiempo real de este jugador)
  if(!p.finished&&p.x+7>=L.finishX){
    p.finished=true;p.time=race.t;SFX.finish();
    popup(p.x,p.y-20,tr("FINISH!"),"#6bff8a");
  }
  p.anim=!p.onGround?"jump":(Math.abs(p.vx)>20?"run":"idle");
}

/* ---------- items compartidos ---------- */
const ITEM_REGEN={s:6,b:8,t:12};
const ITEM_ARR={s:"symbols",b:"snowballs",t:"tools"};
function takeItem(it,k,byP){it.taken=true;it.byP=!!byP;it.rt=ITEM_REGEN[k];}
function grabItem(k,i,onGot){
  const R=race,it=R.L[ITEM_ARR[k]][i];
  if(!NET||!lobby.online){takeItem(it,k,true);onGot();return;}
  it.pending=true;
  NET.emit("grab",{k,i},ok=>{
    it.pending=false;
    if(race!==R)return;
    it.taken=true;
    if(ok){it.byP=true;onGot();}
  });
}

function applyTool(kind,p){
  if(kind==="boost"){p.boostT=4;SFX.boost();popup(p.x,p.y-18,tr("SPEED BOOST!"),"#ffd24d");}
  if(kind==="shield"){p.shield=true;SFX.shieldOn();popup(p.x,p.y-18,tr("SHIELD!"),"#7db8ff");}
  if(kind==="jump"){p.jumpT=6;SFX.boost();popup(p.x,p.y-18,tr("JUMP BOOST!"),"#6bff8a");}
  if(kind==="slow"){
    SFX.slow();
    for(const b of race.bots){b.slowT=3;b.inv=Math.max(b.inv,0.1);}
    if(NET&&lobby.online)NET.emit("fx",{t:"slow"});
    popup(p.x,p.y-18,tr("SLOW DOWN RIVALS!"),"#c980ff");
  }
}