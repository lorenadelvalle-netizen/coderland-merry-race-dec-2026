"use strict";
/* ================================================================
   FÍSICA COMPARTIDA (jugador, bots, remotos)
   ================================================================ */
function physicsStep(e,L,dt,isPlayer){
  const list=solids(L);
  // arrastre por plataforma móvil
  if(e.ride){e.x+=e.ride.dx;e.y+=e.ride.dy;}
  // eje X
  e.x+=e.vx*dt;
  for(const s of list){
    if(overlap(e,s)){
      if(e.vx>0)e.x=s.x-e.w;else if(e.vx<0)e.x=s.x+s.w;
      else{ // empujado: resolución mínima
        if(e.x+e.w/2<s.x+s.w/2)e.x=s.x-e.w;else e.x=s.x+s.w;
      }
      e.vx=0;
    }
  }
  // eje Y
  e.vy+=GRAV*dt;e.y+=e.vy*dt;
  const wasGround=e.onGround;
  e.onGround=false;e.ride=null;e.groundBelt=null;e.groundStatic=false;
  for(const s of list){
    if(overlap(e,s)){
      if(e.vy>0){
        e.y=s.y-e.h;e.vy=0;e.onGround=true;
        if(s.mv)e.ride=s.mv;
        if(s.blink&&!s.blink.solid){/* aterrizó en plataforma que se desvanece */}
        else if(!s.mv&&!s.blink)e.groundStatic=true;
      }else if(e.vy<0){e.y=s.y+s.h;e.vy=0;}
    }
  }
  // cinta transportadora bajo los pies
  if(e.onGround){
    for(const bl of L.belts){
      if(e.x+e.w>bl.x&&e.x<bl.x+bl.w&&Math.abs(e.y+e.h-bl.y)<6){e.groundBelt=bl;break;}
    }
  }
  if(e.onGround&&!wasGround&&isPlayer){pLand();}
  if(e.onGround)e.coyote=0.09;
}
function pLand(){SFX.land();}
// ¿está pisando un montón de nieve pesada? (en el aire no frena)
function inDrift(e,L){
  if(!e.onGround)return false;
  for(const d of L.drifts)if(e.x+e.w>d.x&&e.x<d.x+d.w&&Math.abs(e.y+e.h-d.base)<4)return true;
  return false;
}
