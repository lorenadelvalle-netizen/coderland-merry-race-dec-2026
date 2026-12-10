"use strict";
/* ================================================================
   BOLAS DE NIEVE (proyectiles)
   ================================================================ */
function throwSnowball(owner,isPlayer){
  const dir=owner.face||1;
  const ball={x:owner.x+7+dir*12,y:owner.y+6,vx:dir*430,vy:-150,r:4,fromP:isPlayer,life:2.4};
  race.balls.push(ball);
  if(isPlayer&&NET&&lobby.online)NET.emit("ball",{x:ball.x,y:ball.y,vx:ball.vx,vy:ball.vy});   // los demas la ven y pueden recibirla
  if(isPlayer)owner.snowballs--;
  SFX.throw_();
}
function updateBalls(dt){
  const L=race.L;
  for(const b of race.balls){
    b.vy+=950*dt;b.x+=b.vx*dt;b.y+=b.vy*dt;b.life-=dt;
    for(const s of solids(L)){
      if(b.x>s.x&&b.x<s.x+s.w&&b.y>s.y&&b.y<s.y+s.h){b.hit=true;burst(b.x,b.y,"#ffffff",8);SFX.splat();break;}
    }
    if(!b.hit&&b.y>GROUND_Y+40){b.hit=true;burst(b.x,GROUND_Y+2,"#ffffff",6);}
    if(b.life<=0)b.hit=true;
    if(b.hit)continue;
    if(b.fromP){ // bola del jugador -> bots
      for(const bot of race.bots){
        if(bot.respawnT>0||bot.inv>0||bot.finished)continue;
        if(Math.abs(b.x-(bot.x+7))<13&&Math.abs(b.y-(bot.y+10))<17){
          b.hit=true;bot.stunT=0.9;bot.slowT=2.4;bot.inv=1.0;
          bot.vx=(b.vx>0?1:-1)*70;bot.vy=-240;
          popup(bot.x,bot.y-18,tr("SPLAT!"),"#9fd8ff");burst(bot.x+7,bot.y+8,"#ffffff",12);SFX.splat();
          break;
        }
      }
    }else{ // bola de un bot -> jugador
      const p=race.p;
      if(p.respawnT<=0&&p.inv<=0&&!p.finished&&Math.abs(b.x-(p.x+7))<13&&Math.abs(b.y-(p.y+10))<17){
        b.hit=true;
        if(p.shield){p.shield=false;popup(p.x,p.y-18,tr("BLOCKED!"),"#7db8ff");}
        else p.hitSlowT=1.6;
        popup(p.x,p.y-18,tr("SPLAT!"),"#c980ff");burst(p.x+7,p.y+8,"#ffffff",10);SFX.splat();
      }
    }
  }
  race.balls=race.balls.filter(b2=>!b2.hit);
}
