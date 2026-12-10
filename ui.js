"use strict";
/* ================================================================
   ART · INTERFAZ: nieve, logo, paneles de madera, botones
   ================================================================ */
function snowFrame(t){
  for(let i=0;i<80;i++){const l=i%3,sx=(i*83+t*(8+l*4)+Math.sin(t+i)*6)%W,sy=(i*47+t*(10+l*14))%H;
    ctx.fillStyle=l===2?"#ffffff":"rgba(255,255,255,0.7)";ctx.fillRect(Math.round(sx),Math.round(sy),l+1,l+1);}
}
function drawLogo(y){
  outlined("CODERLAND",W/2,y,26,"#ffd24d");
  outlined("MERRY RACE",W/2,y+30,26,"#ff5a5a");
  outlined("<",W/2-128,y,26,"#6be6ff");outlined(">",W/2+128,y,26,"#6be6ff");
  text(tr("~ BE FAST, COLLECT MORE ~"),W/2,y+54,9,"#9fd8ff");
  sparkle(W/2-110,y-18,perfT);sparkle(W/2+112,y+48,perfT+2);
}
function panel(x,y,w,h){ // panel de madera con borde dorado
  ctx.fillStyle=OUT;ctx.fillRect(x,y,w,h);
  ctx.fillStyle="#ffd24d";ctx.fillRect(x+1,y+1,w-2,h-2);
  ctx.fillStyle="#8a5a1a";ctx.fillRect(x+3,y+3,w-6,h-6);
  for(let yy=y+4,i=0;yy<y+h-4;yy+=8,i++){ctx.fillStyle=i%2?"#3a2416":"#2f1d12";ctx.fillRect(x+4,yy,w-8,Math.min(8,y+h-4-yy));}
  ctx.fillStyle="#ffe9a8";for(const c of [[x+3,y+3],[x+w-5,y+3],[x+3,y+h-5],[x+w-5,y+h-5]])ctx.fillRect(c[0],c[1],2,2);
}
function drawButtons(){
  for(const b of buttons){
    const o=b.opt;if(o.invisible)continue;
    const hov=!o.disabled&&mouse.x>=b.x&&mouse.x<=b.x+b.w&&mouse.y>=b.y&&mouse.y<=b.y+b.h;
    ctx.fillStyle=OUT;ctx.fillRect(b.x,b.y,b.w,b.h);
    ctx.fillStyle=o.disabled?"#555":"#ffd24d";ctx.fillRect(b.x+1,b.y+1,b.w-2,b.h-2);
    ctx.fillStyle=o.disabled?"#3a3a4a":(hov?"#e8453c":"#c0392b");ctx.fillRect(b.x+2,b.y+2,b.w-4,b.h-4);
    ctx.fillStyle="rgba(255,255,255,0.28)";ctx.fillRect(b.x+2,b.y+2,b.w-4,2);
    ctx.fillStyle="rgba(0,0,0,0.3)";ctx.fillRect(b.x+2,b.y+b.h-4,b.w-4,2);
    const sc=(b.label.length*12<=b.w-8&&b.h>=20)?2:1,cx=b.x+b.w/2,cy=b.y+b.h/2;
    pxText(b.label,cx+1,cy+1,sc,"#00000099","center");pxText(b.label,cx,cy,sc,o.disabled?"#888":"#fff","center");
  }
}
