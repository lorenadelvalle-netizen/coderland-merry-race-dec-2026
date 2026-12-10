"use strict";
/* ================================================================
   ART · ELFO (sprite procedural 12x13 con contorno automático)
   Letras del mapa: h=pelo s=piel c/r=ropa d=ropa oscura w=blanco
   g=gorro-pompón y=cinturón e=ojos b=botas
   ================================================================ */
function elfMap(hair){
  const r=[
  "......rw....",
  "....rrrrr...",
  "...wwwwww...",
  "..hssssssh..",
  "..hsessesh..",
  "...ssssss...",
  "...gggggg...",
  ".sccccccccs.",
  "..yyyyyyyy..",
  "..cccccccc..",
  "..dd....dd..",
  "..dd....dd..",
  "..bb....bb.."];
  if(hair===1){r[5]="..hssssssh..";r[6]="..h.gggg.h..";}
  else if(hair===2){r[2]=".hhwwwwwwhh.";r[3]=".hhssssssh..";}
  return hair===3?r.map(s=>s.replace(/h/g,"s")):r;
}
function drawElf(x,y,cfg,facing,anim,t,scale){
  scale=scale||2;
  const M=elfMap(cfg.hair),cl=CLOTHS[cfg.cloth];
  const P={h:HAIRC[cfg.hairC],s:SKINS[cfg.skin],c:cl,r:cl,d:shade(cl,-45),w:"#ffffff",g:"#f4f7fc",y:"#ffd24d",e:"#20242e",b:"#5a3a22"};
  const frame=anim==="run"?Math.floor(t*10)%2:0;
  const ox=Math.round(x),oy=Math.round(y)+(anim==="run"&&!frame?-1:0);
  ctx.save();
  if(facing<0){ctx.translate(ox+12*scale,oy);ctx.scale(-scale,scale);}
  else{ctx.translate(ox,oy);ctx.scale(scale,scale);}
  const px=[];
  for(let r=0;r<M.length;r++)for(let c=0;c<12;c++){
    const ch=M[r][c];if(ch===".")continue;
    let dx=0,dy=0;
    if(anim==="run"&&r>=10){ // las piernas se alternan
      if(frame===0&&c<6)dy=1; if(frame===1&&c>=6)dy=1;
      if(frame===0&&c>=6)dx=1; if(frame===1&&c<6)dx=-1;
    }
    px.push([c+dx,r+dy,P[ch]]);
  }
  ctx.fillStyle=OUT; // contorno oscuro
  for(const q of px){ctx.fillRect(q[0]-1,q[1],3,1);ctx.fillRect(q[0],q[1]-1,1,3);}
  for(const q of px){ctx.fillStyle=q[2];ctx.fillRect(q[0],q[1],1,1);}
  ctx.fillStyle="rgba(255,255,255,0.25)";ctx.fillRect(3,7,2,1);
  ctx.fillStyle="rgba(255,120,120,0.45)";ctx.fillRect(3,5,1,1);ctx.fillRect(8,5,1,1);
  ctx.restore();
}
function drawElfMini(x,y,cfg,scale){drawElf(x,y,cfg,1,"idle",0,scale||1);}
