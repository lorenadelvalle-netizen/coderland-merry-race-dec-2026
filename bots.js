"use strict";
/* ================================================================
   IA DE BOTS
   ================================================================ */
function botUpdate(b,L,dt){
  if(b.finished){b.anim="idle";return;}
  if(b.respawnT>0){b.respawnT-=dt;return;}
  if(b.inv>0)b.inv-=dt;
  if(b.slowT>0)b.slowT-=dt;
  b.jumpCd-=dt;
  b.throwCd-=dt;
  if(b.stunT>0){ // golpeado por bola de nieve: se frena
    b.stunT-=dt;
    b.vx=lerp(b.vx,0,1-Math.pow(0.001,dt));
    physicsStep(b,L,dt,false);
    b.anim="jump";
    if(b.y>H+80){b.x=b.lastSafe.x;b.y=b.lastSafe.y;}
    return;
  }
  const speedMul=(b.slowT>0?0.5:1);
  const spd=MOVE*b.skill*speedMul;
  b.vx=lerp(b.vx,spd,1-Math.pow(0.001,dt));
  b.face=1;
  if(b.onGround)b.groundStaticSaved=true;

  // decidir salto: hueco, peligro o pared delante
  const look=30+b.skill*55;
  const footX=b.x+b.w+4,footY=b.y+b.h+4;
  const gap=!groundAt(L,footX+look*0.5,footY);
  const haz=hazardAhead(L,b,look);
  let wall=false;
  const list=solids(L);
  for(const s of list){
    if(footX+8>s.x&&footX<s.x+s.w&&b.y+b.h>s.y+8&&b.y<s.y+s.h-4){wall=true;break;}
  }
  if((gap||haz||wall)&&b.onGround&&b.jumpCd<=0){
    b.react-=dt;
    if(b.react<=0){
      b.vy=-JUMPV*0.96;b.onGround=false;
      b.react=(1-b.skill)*0.28;b.jumpCd=0.15+Math.random()*0.2;
    }
  }else{b.react=Math.min(b.react+dt*2,(1-b.skill)*0.28);}

  // detección de atasco
  if(Math.abs(b.vx)<10&&b.onGround)b.stuck+=dt;else b.stuck=0;
  if(b.stuck>2.5){b.vy=-JUMPV*0.9;b.stuck=0;}
  if(b.stuck>6){b.x=b.lastSafe.x;b.y=b.lastSafe.y;b.stuck=0;b.respawnT=0.5;}
  if(b.onGround&&b.groundStatic)b.lastSafe={x:b.x,y:b.y};

  // recoger símbolos cercanos
  for(const s of L.symbols){
    if(!s.taken&&Math.abs(s.x-(b.x+7))<15&&Math.abs(s.y-(b.y+10))<20&&Math.random()<0.7*dt*8){
      takeItem(s,"s",false);b.symbols++;b.points+=10;burst(s.x+6,s.y+6,"#ffd24d",5);
    }
  }
  // recoger bolas de nieve y lanzarlas al jugador si está cerca
  for(const sb of L.snowballs){
    if(!sb.taken&&Math.abs(sb.x-(b.x+7))<15&&Math.abs(sb.y-(b.y+10))<20&&Math.random()<0.4*dt*8){
      takeItem(sb,"b",false);if(b.balls<2)b.balls++;
    }
  }
  const pl=race.p;
  if(b.balls>0&&b.throwCd<=0&&pl.x>b.x+30&&pl.x-b.x<180&&Math.abs(pl.y-b.y)<70&&!pl.finished){
    throwSnowball(b,false);b.throwCd=3+Math.random()*2.5;
  }
  if(b.y>H+80){b.x=b.lastSafe.x;b.y=b.lastSafe.y;b.respawnT=0.6;}
  if(b.x+7>=L.finishX){b.finished=true;b.time=race.t;}
  b.anim=!b.onGround?"jump":"run";
}
