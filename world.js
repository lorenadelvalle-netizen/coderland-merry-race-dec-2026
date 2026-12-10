"use strict";
/* ================================================================
   ART · ELEMENTOS DEL NIVEL: plataformas, regalos, pinchos, meta, items
   ================================================================ */
function drawPlat(p,th,override){
  if(p.kind==="ground"){
    const x0=Math.max(p.x,race.camX-32),x1=Math.min(p.x+p.w,race.camX+W+32);
    if(x1<=x0)return;
    const w=x1-x0,body=shade(th.groundD,-55);
    ctx.fillStyle=body;ctx.fillRect(x0,p.y,w,p.h);
    ctx.fillStyle=shade(body,-18); // ladrillos
    for(let r=0;r*12<p.h;r++){const yy=p.y+10+r*12;ctx.fillRect(x0,yy,w,1);
      for(let sx=Math.floor(x0/24)*24+(r%2?12:0);sx<x1;sx+=24)ctx.fillRect(sx,yy,1,12);}
    ctx.fillStyle=th.groundD;ctx.fillRect(x0,p.y,w,8);
    ctx.fillStyle=th.ground;ctx.fillRect(x0,p.y,w,5);
    for(let sx=Math.floor(x0/8)*8;sx<x1;sx+=8){const k=ph(sx+7); // nieve con gotas
      if(k<0.5){ctx.fillStyle=th.groundD;ctx.fillRect(sx,p.y+8,8,2+Math.floor(k*6));}
      if(k>0.75){ctx.fillStyle=th.ground;ctx.fillRect(sx,p.y-2,8,2);}}
    ctx.fillStyle=OUT;if(x0===p.x)ctx.fillRect(p.x-1,p.y,1,p.h);if(x1===p.x+p.w)ctx.fillRect(p.x+p.w,p.y,1,p.h);
  }else{
    const top=override||th.plat,mid=override?shade(override,-30):th.platD,dark=shade(mid,-45);
    ctx.fillStyle=OUT;ctx.fillRect(p.x-1,p.y-1,p.w+2,p.h+2);
    ctx.fillStyle=dark;ctx.fillRect(p.x,p.y,p.w,p.h);
    ctx.fillStyle=mid;ctx.fillRect(p.x,p.y+3,p.w,Math.max(1,p.h-5));
    ctx.fillStyle=top;ctx.fillRect(p.x,p.y,p.w,4);
    if(override){ctx.fillStyle="#dfe6f2";for(let sx=p.x+4;sx<p.x+p.w-2;sx+=12)ctx.fillRect(sx,p.y+5,2,2);} // remaches
    else{ctx.fillStyle=th.plat;for(let sx=p.x+3;sx<p.x+p.w-3;sx+=9){const k=Math.floor(ph(sx)*5); // carámbanos
      ctx.fillRect(sx,p.y+p.h,3,2+k);ctx.fillRect(sx+1,p.y+p.h+2+k,1,1);}}
  }
}
function drawBelt(bl,th){ // cinta: las flechas indican hacia donde empuja
  ctx.fillStyle=OUT;ctx.fillRect(bl.x-1,bl.y-1,bl.w+2,bl.h+2);
  ctx.fillStyle="#3a2a1a";ctx.fillRect(bl.x,bl.y,bl.w,bl.h);
  ctx.fillStyle="#5a4630";ctx.fillRect(bl.x,bl.y,bl.w,3);
  const off=((race.t*40*bl.dir)%24+24)%24;
  for(let sx=bl.x-24+off;sx<bl.x+bl.w;sx+=24){
    ctx.fillStyle=th.haz;
    for(let k=0;k<4;k++){ // chevron >> o <<
      const cx=sx+k*2*bl.dir+(bl.dir>0?0:12),y0=bl.y+3;
      if(cx<bl.x||cx+4>bl.x+bl.w)continue;
      ctx.fillRect(cx,y0+k,3,1);ctx.fillRect(cx,y0+7-k,3,1);
    }
  }
}
function drawDrift(d,th){ // montón de nieve pesada: montículos grises azulados, hundidos
  const x0=Math.max(d.x,race.camX-20),x1=Math.min(d.x+d.w,race.camX+W+20);
  if(x1<=x0)return;
  ctx.fillStyle="#9fb4cc";
  for(let sx=Math.floor(x0/14)*14;sx<x1;sx+=14){
    const hh=7+Math.floor(ph(sx)*6);
    ctx.fillStyle=OUT;ctx.beginPath();ctx.arc(sx+7,GROUND_Y+1,hh/2+8,Math.PI,0);ctx.fill();
  }
  for(let sx=Math.floor(x0/14)*14;sx<x1;sx+=14){
    const hh=7+Math.floor(ph(sx)*6);
    ctx.fillStyle="#dbe9f7";ctx.beginPath();ctx.arc(sx+7,GROUND_Y+1,hh/2+7,Math.PI,0);ctx.fill();
    ctx.fillStyle="#b4cbe3";ctx.fillRect(sx+3,GROUND_Y-hh+3,2,2);
  }
}
function drawGift(c,th){ // las cajas son regalos con lazo
  const cols=[[th.acc,th.acc2],["#d43a3a","#ffd24d"],["#2f6fd4","#ffffff"],["#8e44ad","#ffd24d"]];
  const k=cols[Math.floor(c.x/32)%4],b=k[0],r=k[1],mx=c.x+c.w/2;
  ctx.fillStyle=OUT;ctx.fillRect(c.x,c.y,c.w,c.h);
  ctx.fillStyle=b;ctx.fillRect(c.x+2,c.y+2,c.w-4,c.h-4);
  ctx.fillStyle="rgba(255,255,255,0.25)";ctx.fillRect(c.x+2,c.y+2,c.w-4,3);
  ctx.fillStyle="rgba(0,0,0,0.25)";ctx.fillRect(c.x+2,c.y+c.h-5,c.w-4,3);
  ctx.fillStyle=r;ctx.fillRect(mx-3,c.y+2,6,c.h-4);ctx.fillRect(c.x+2,c.y+c.h/2-3,c.w-4,6);
  ctx.fillStyle=OUT;ctx.fillRect(mx-7,c.y-5,14,6);
  ctx.fillStyle=r;ctx.fillRect(mx-6,c.y-4,5,4);ctx.fillRect(mx+1,c.y-4,5,4);ctx.fillRect(mx-1,c.y-2,2,3);
}
function drawSpike(sp,th){ // cristales de hielo con contorno y brillo
  const n=Math.max(1,Math.round(sp.w/10)),w=sp.w/n;
  for(let i=0;i<n;i++){const cx=sp.x+i*w+w/2;
    tri(cx,GROUND_Y-16,w/2+1,GROUND_Y+1,OUT);tri(cx,GROUND_Y-14,w/2-1,GROUND_Y,th.haz);
    ctx.fillStyle="rgba(255,255,255,0.6)";ctx.fillRect(cx-2,GROUND_Y-9,2,5);}
}
function drawFinish(L,th){ // arco de bastones de caramelo con luces
  const fx=L.finishX,t=race?race.t:0;
  for(const px of [fx-26,fx+22]){
    ctx.fillStyle=OUT;ctx.fillRect(px-1,GROUND_Y-101,8,102);
    for(let y=0;y<100;y+=8){ctx.fillStyle=(y/8)%2?"#ffffff":"#d43a3a";ctx.fillRect(px,GROUND_Y-100+y,6,8);}
  }
  ctx.fillStyle=OUT;ctx.fillRect(fx-28,GROUND_Y-112,62,16);
  for(let r=0;r<2;r++)for(let c=0;c<7;c++){ctx.fillStyle=(r+c)%2?"#101024":"#ffffff";ctx.fillRect(fx-26+c*8,GROUND_Y-110+r*6,8,6);}
  ctx.fillStyle="#ffffff";ctx.fillRect(fx-28,GROUND_Y-115,62,3);
  const cols=["#ff5a5a","#ffd24d","#6bff8a","#7db8ff"];
  for(let i=0;i<8;i++){ctx.fillStyle=Math.floor(t*3+i)%2?cols[i%4]:"#555";ctx.fillRect(fx-26+i*8,GROUND_Y-97,3,3);}
  text(tr("FINISH"),fx+3,GROUND_Y-124,9,"#ffd24d");
}
function drawTool(tl){ // power-ups
  const bob=Math.sin(race.t*3+tl.x)*2;
  const x=tl.x,y=tl.y+bob;
  ctx.save();ctx.shadowBlur=8;
  if(tl.kind==="boost"){ctx.shadowColor="#ffd24d";ctx.fillStyle="#ffd24d";
    ctx.fillRect(x,y+8,16,6);ctx.beginPath();ctx.moveTo(x+8,y);ctx.lineTo(x+16,y+8);ctx.lineTo(x,y+8);ctx.fill();}
  else if(tl.kind==="shield"){ctx.shadowColor="#7db8ff";ctx.fillStyle="#7db8ff";
    ctx.beginPath();ctx.arc(x+8,y+8,7,0,6.3);ctx.fill();ctx.fillStyle="#0d1b3e";
    ctx.beginPath();ctx.arc(x+8,y+8,3.4,0,6.3);ctx.fill();}
  else if(tl.kind==="jump"){ctx.shadowColor="#6bff8a";ctx.fillStyle="#6bff8a";
    ctx.fillRect(x+2,y+8,12,6);ctx.beginPath();ctx.moveTo(x+8,y);ctx.lineTo(x+14,y+8);ctx.lineTo(x+2,y+8);ctx.fill();}
  else{ctx.shadowColor="#c980ff";ctx.fillStyle="#c980ff";
    ctx.beginPath();ctx.moveTo(x+8,y);ctx.lineTo(x+16,y+14);ctx.lineTo(x,y+14);ctx.fill();ctx.fillStyle="#2a0f2a";ctx.fillRect(x+7,y+6,2,5);}
  ctx.restore();
}
