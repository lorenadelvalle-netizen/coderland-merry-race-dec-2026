"use strict";
/* ================================================================
   ART · FONDOS: cielo, luna, colinas, aurora, decoración parallax
   ================================================================ */
function moon(x,y){disc(x,y,12,"#fff6c8");disc(x+4,y-2,10,"#fffbe6");ctx.fillStyle="rgba(150,140,100,0.35)";ctx.fillRect(x-6,y-3,4,4);ctx.fillRect(x+1,y+4,5,3);}

function stars(t,n){for(let i=0;i<n;i++){const sx=(i*97+((i*53)%31))%W,sy=(i*61)%150,tw=Math.sin(t*2+i);
  ctx.fillStyle=tw>0.3?"#ffffff":"#8fa8d8";const s=tw>0.85?2:1;ctx.fillRect(sx,sy,s,s);}}

function hills(camX,col,base,amp,par){
  ctx.fillStyle=col;ctx.beginPath();ctx.moveTo(0,H);
  for(let sx=0;sx<=W;sx+=8){const u=(sx+camX*par)*0.018;
    ctx.lineTo(sx,Math.round(base-Math.abs(Math.sin(u))*amp-Math.sin(u*2.7)*4));}
  ctx.lineTo(W,H);ctx.fill();}

function farLayers(camX,t,th){ // capas lejanas: estrellas, luna y montañas
  if(th.weather!=="stars"&&th.weather!=="spark")stars(t,38);
  if(th.weather!=="spark")moon(420,34);
  hills(camX,"rgba(8,14,36,0.30)",GROUND_Y-26,44,0.06);
  hills(camX,"rgba(8,14,36,0.22)",GROUND_Y-8,28,0.14);
}

function lights(t){ // guirnalda de luces navideñas
  const cols=["#ff5a5a","#ffd24d","#6bff8a","#7db8ff"],wy=sx=>Math.round(3+Math.sin(sx*0.07)*2);
  ctx.fillStyle="#2a2a40";for(let sx=0;sx<W;sx+=2)ctx.fillRect(sx,wy(sx),2,1);
  for(let i=0;i<W/18;i++){const sx=i*18+5,on=(Math.floor(t*2)+i)%3===0;
    ctx.globalAlpha=on?1:0.5;ctx.fillStyle=cols[i%4];ctx.fillRect(sx,wy(sx)+1,3,4);}
  ctx.globalAlpha=1;
}

function aurora(t){ // aurora de los menús
  for(let b=0;b<3;b++){
    ctx.fillStyle=["rgba(84,232,168,0.10)","rgba(201,128,255,0.08)","rgba(84,180,232,0.07)"][b];
    ctx.beginPath();
    for(let sx=0;sx<=W;sx+=16){const wy=30+b*22+Math.sin(sx*0.02+t*0.6+b*2)*14;sx===0?ctx.moveTo(sx,wy):ctx.lineTo(sx,wy);}
    for(let sx=W;sx>=0;sx-=16)ctx.lineTo(sx,64+b*26+Math.sin(sx*0.02+t*0.6+b*2)*14);
    ctx.fill();}
}

function menuScenery(t){aurora(t);stars(t,45);moon(420,40);hills(0,"rgba(8,14,36,0.35)",215,40,0);hills(60,"rgba(238,244,251,0.18)",232,22,0);lights(t);}

/* ---------- elementos de decoración ---------- */
function pine(sx,s,th,t,seed){ // pino con nieve y luces parpadeantes
  sx=Math.round(sx);const base=GROUND_Y-4;
  ctx.fillStyle="#4a2f1c";ctx.fillRect(sx-2,base-2,4,8);
  for(let i=0;i<3;i++){
    const hw=Math.round((3-i)*10*s)+3,by=base-Math.round(i*13*s),ty=by-Math.round(20*s);
    tri(sx,ty-2,hw+2,by+1,OUT);tri(sx,ty,hw,by,th.acc);
    tri(sx,ty,Math.round(hw*0.5),ty+Math.round((by-ty)*0.5),"#ffffff");
    ctx.fillStyle=Math.sin(t*3+seed+i*2)>0?th.acc2:"#a07a20";
    ctx.fillRect(sx-Math.round(hw*0.45),by-5,2,2);ctx.fillRect(sx+Math.round(hw*0.4),by-8,2,2);
  }
  ctx.fillStyle="#ffd24d";ctx.fillRect(sx-1,base-Math.round(26*s)-Math.round(20*s)-5,3,3);
}
function castleTower(sx,s,th,t){
  sx=Math.round(sx);const bh=Math.round(70*s),w=Math.round(14*s),top=GROUND_Y-bh;
  ctx.fillStyle=OUT;ctx.fillRect(sx-w-1,top-1,w*2+2,bh+1);
  ctx.fillStyle="#8fb8dd";ctx.fillRect(sx-w,top,w*2,bh);
  ctx.fillStyle="#6f98c2";ctx.fillRect(sx,top,w,bh);
  ctx.fillStyle="rgba(10,20,60,0.15)";for(let r=top+8;r<GROUND_Y;r+=8)ctx.fillRect(sx-w,r,w*2,1);
  tri(sx,top-Math.round(24*s)-2,w+4,top,OUT);tri(sx,top-Math.round(24*s),w+2,top,th.acc2);
  ctx.fillStyle="#ffffff";ctx.fillRect(sx-w-2,top-2,w*2+4,3);
  ctx.fillStyle="#ffe9a8";ctx.fillRect(sx-3,top+Math.round(18*s),6,8);
  const fy=top-Math.round(24*s)-12;ctx.fillStyle=OUT;ctx.fillRect(sx,fy,1,12);
  ctx.fillStyle="#ff5a5a";ctx.fillRect(sx+1,fy,6+Math.round(Math.sin(t*4)),4);
}

/* ---------- decoración parallax por tema ---------- */
const decorCache={};
function getDecor(idx){
  if(decorCache[idx])return decorCache[idx];
  const rng=mulberry32(idx*331+7),th=THEMES[idx],items=[];
  for(let i=0;i<40;i++){
    items.push({x:i*190+rng()*120,y:0,k:Math.floor(rng()*3),s:0.6+rng()*0.8,ph:rng()*6});
  }
  decorCache[idx]={items,th};
  return decorCache[idx];
}
function drawDecor(idx,camX,t){
  const D=getDecor(idx),th=D.th;
  if(th.decor==="aurora"){
    for(let band=0;band<3;band++){
      ctx.fillStyle=["rgba(84,232,168,0.10)","rgba(201,128,255,0.08)","rgba(84,180,232,0.07)"][band];
      ctx.beginPath();
      for(let sx=0;sx<=W;sx+=16){
        const wy=40+band*26+Math.sin(sx*0.02+t*0.6+band*2)*14;
        sx===0?ctx.moveTo(sx,wy):ctx.lineTo(sx,wy);
      }
      for(let sx=W;sx>=0;sx-=16){
        const wy=70+band*30+Math.sin(sx*0.02+t*0.6+band*2)*14;
        ctx.lineTo(sx,wy);
      }
      ctx.fill();
    }
  }
  farLayers(camX,t,th);
  for(const it of D.items){
    const sx=Math.round(it.x-camX*0.35);
    if(sx<-80||sx>W+80)continue;
    const k=it.k;
    if(th.decor==="forest"||th.decor==="lake"){pine(sx,it.s,th,t,it.ph);}
    else if(th.decor==="candy"){
      ctx.fillStyle="#fff";ctx.fillRect(sx-3,GROUND_Y-46*it.s,6,46*it.s);
      ctx.fillStyle=th.acc;
      for(let seg=0;seg<6;seg++)ctx.fillRect(sx-3,GROUND_Y-46*it.s+seg*8*it.s,6,4*it.s);
      ctx.beginPath();ctx.arc(sx+8*it.s,GROUND_Y-46*it.s,8*it.s,Math.PI*0.5,Math.PI*1.5,true);ctx.fill();
    }else if(th.decor==="factory"||th.decor==="workshop"){
      ctx.fillStyle="#3a2a3a";ctx.fillRect(sx-12*it.s,GROUND_Y-60*it.s,24*it.s,60*it.s);
      ctx.fillStyle=th.acc2;ctx.fillRect(sx-12*it.s,GROUND_Y-60*it.s,24*it.s,5);
      ctx.save();ctx.translate(sx,GROUND_Y-70*it.s);ctx.rotate(t*(k%2?1:-1));
      ctx.fillStyle=th.acc;ctx.fillRect(-9*it.s,-2,18*it.s,4);ctx.fillRect(-2,-9*it.s,4,18*it.s);ctx.restore();
    }else if(th.decor==="castle"){castleTower(sx,it.s,th,t);}
    else if(th.decor==="mountain"){
      ctx.fillStyle="#5c7492";
      ctx.beginPath();ctx.moveTo(sx-50*it.s,GROUND_Y);ctx.lineTo(sx,GROUND_Y-80*it.s);ctx.lineTo(sx+50*it.s,GROUND_Y);ctx.fill();
      ctx.fillStyle="#e8eef7";
      ctx.beginPath();ctx.moveTo(sx-16*it.s,GROUND_Y-54*it.s);ctx.lineTo(sx,GROUND_Y-80*it.s);ctx.lineTo(sx+16*it.s,GROUND_Y-54*it.s);ctx.lineTo(sx+8*it.s,GROUND_Y-58*it.s);ctx.lineTo(sx,GROUND_Y-52*it.s);ctx.lineTo(sx-8*it.s,GROUND_Y-58*it.s);ctx.fill();
    }else if(th.decor==="aurora"){
      ctx.fillStyle="#241a40";
      ctx.beginPath();ctx.ellipse(sx,GROUND_Y+30,34*it.s,16*it.s,0,0,6.3);ctx.fill();
      ctx.fillStyle=th.acc;ctx.fillRect(sx-3,GROUND_Y+18,3,3);
    }
  }
  if(th.weather==="stars"){
    ctx.fillStyle="#cfe0ff";
    for(let i=0;i<50;i++){
      const sx=(i*97+((i*53)%31))%W,sy=(i*61)%140;
      const tw=(Math.sin(t*2+i)+1)*0.5;
      if(tw>0.6)ctx.fillRect(sx,sy,1,1);
    }
  }
}
