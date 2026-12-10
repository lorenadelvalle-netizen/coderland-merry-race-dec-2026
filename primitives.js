"use strict";
/* ================================================================
   ART · PRIMITIVAS DE DIBUJO
   ================================================================ */
const OUT="#1a1030";                                   // color de contorno
// ruido estable (mismo n -> mismo valor 0..1)
const ph=n=>{n=Math.imul(n^n>>>15,0x85ebca6b);n^=n>>>13;n=Math.imul(n,0xc2b2ae35);return((n^n>>>16)>>>0)%1000/1000;};

function tri(cx,ty,hw,by,col){ctx.fillStyle=col;ctx.beginPath();ctx.moveTo(cx-hw,by);ctx.lineTo(cx+hw,by);ctx.lineTo(cx,ty);ctx.fill();}
function disc(x,y,r,col){ctx.fillStyle=col;for(let dy=-r;dy<=r;dy++){const hw=Math.floor(Math.sqrt(r*r-dy*dy));ctx.fillRect(x-hw,y+dy,hw*2+1,1);}}
function sparkle(x,y,t){const s=Math.sin(t*4+x)>0?3:2;ctx.fillStyle="#fff6c8";ctx.fillRect(x-s,y,s*2+1,1);ctx.fillRect(x,y-s,1,s*2+1);}
