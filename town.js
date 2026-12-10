"use strict";
/* ================================================================
   ART · PUEBLO NAVIDEÑO (pantalla de usuario)
   ================================================================ */
function house(x,y,w,h,wall,roof,t,seed){ // y = suelo
  ctx.fillStyle=OUT;ctx.fillRect(x-1,y-h-1,w+2,h+1);
  ctx.fillStyle=wall;ctx.fillRect(x,y-h,w,h);
  ctx.fillStyle="rgba(0,0,0,0.2)";ctx.fillRect(x+w-5,y-h,5,h);
  const rh=Math.round(w*0.45);
  tri(x+w/2,y-h-rh-2,w/2+5,y-h+1,OUT);tri(x+w/2,y-h-rh,w/2+3,y-h,roof);
  tri(x+w/2,y-h-rh,w*0.3,y-h-rh+Math.round(rh*0.5),"#ffffff");
  ctx.fillStyle="#ffffff";ctx.fillRect(x-3,y-h-1,w+6,3);
  const lit=ph(seed)>0.25?"#ffd24d":"#ffe9a8";
  ctx.fillStyle=OUT;ctx.fillRect(x+4,y-h+7,10,9);ctx.fillStyle=lit;ctx.fillRect(x+5,y-h+8,8,7);
  ctx.fillStyle=OUT;ctx.fillRect(x+8,y-h+8,1,7);ctx.fillRect(x+5,y-h+11,8,1);
  ctx.fillStyle="#5a3a22";ctx.fillRect(x+w-15,y-13,10,13);ctx.fillStyle="#ffd24d";ctx.fillRect(x+w-7,y-7,2,2);
  const cols=["#ff5a5a","#ffd24d","#6bff8a","#7db8ff"];
  for(let i=2;i<w-2;i+=6){ctx.fillStyle=cols[(Math.floor(i/6)+Math.floor(t*2))%4];ctx.fillRect(x+i,y-h+1,2,2);}
}
function xmasTree(x,y,t){
  ctx.fillStyle="#4a2f1c";ctx.fillRect(x-3,y-8,6,8);
  const orn=["#ff5a5a","#ffd24d","#7db8ff","#c980ff"];
  for(let i=0;i<4;i++){
    const hw=28-i*6,by=y-8-i*20,ty=by-26;
    tri(x,ty-2,hw+2,by+1,OUT);tri(x,ty,hw,by,i%2?"#1f8a3a":"#2f9e44");
    tri(x,ty,Math.round(hw*0.5),ty+Math.round((by-ty)*0.5),"#ffffff");
    for(let k=0;k<3;k++){const ox=Math.round((k-1)*hw*0.55),oy=by-4-(k===1?7:0);
      ctx.fillStyle=Math.sin(t*3+i*2+k)>-0.3?orn[(i+k)%4]:"#555";ctx.fillRect(x+ox-1,oy,3,3);}
  }
  const sy=y-8-3*20-26-8;ctx.fillStyle=OUT;ctx.fillRect(x-4,sy-1,9,9);
  ctx.fillStyle="#ffd24d";ctx.fillRect(x-1,sy-3,3,13);ctx.fillRect(x-5,sy+2,11,3);ctx.fillRect(x-3,sy,7,7);
  const gc=["#d43a3a","#2f6fd4","#ffd24d"];
  for(let i=0;i<3;i++){const gx=x-22+i*14;ctx.fillStyle=OUT;ctx.fillRect(gx,y-9,11,10);ctx.fillStyle=gc[i];ctx.fillRect(gx+1,y-8,9,8);ctx.fillStyle="#fff";ctx.fillRect(gx+5,y-8,1,8);}
}
function snowman(x,y){
  disc(x,y-10,11,OUT);disc(x,y-27,9,OUT);disc(x,y-41,7,OUT);
  disc(x,y-10,10,"#ffffff");disc(x,y-27,8,"#f4f9ff");disc(x,y-41,6,"#ffffff");
  ctx.fillStyle="#20242e";ctx.fillRect(x-3,y-43,2,2);ctx.fillRect(x+2,y-43,2,2);
  ctx.fillStyle="#ff9a1f";ctx.fillRect(x,y-40,6,2);
  ctx.fillStyle="#d43a3a";ctx.fillRect(x-7,y-35,15,3);ctx.fillRect(x+4,y-33,3,7);
  ctx.fillStyle="#20242e";ctx.fillRect(x-1,y-29,2,2);ctx.fillRect(x-1,y-23,2,2);ctx.fillRect(x-6,y-51,13,3);ctx.fillRect(x-4,y-57,9,6);
  ctx.fillStyle="#5a3a22";ctx.fillRect(x-17,y-30,8,2);ctx.fillRect(x+10,y-30,8,2);
}
function lamp(x,y,t){
  ctx.fillStyle=OUT;ctx.fillRect(x-1,y-40,4,40);ctx.fillRect(x-5,y-48,12,10);
  ctx.fillStyle="#3a3a50";ctx.fillRect(x,y-40,2,40);
  ctx.fillStyle=Math.sin(t*5+x)>-0.8?"#ffe9a8":"#ffd24d";ctx.fillRect(x-4,y-47,10,8);
  disc(x+1,y-43,16,"rgba(255,233,168,0.12)");
}
function candyCane(x,y){
  ctx.fillStyle=OUT;ctx.fillRect(x-1,y-21,5,22);ctx.fillRect(x-1,y-24,10,5);
  for(let i=0;i<5;i++){ctx.fillStyle=i%2?"#ffffff":"#d43a3a";ctx.fillRect(x,y-20+i*4,3,4);}
  ctx.fillStyle="#d43a3a";ctx.fillRect(x,y-23,8,3);ctx.fillStyle="#fff";ctx.fillRect(x+4,y-23,2,3);
}
function drawTown(t){
  aurora(t);lights(t);
  hills(0,"rgba(255,255,255,0.10)",GROUND_Y-4,10,0);
  xmasTree(44,GROUND_Y,t);
  house(84,GROUND_Y,34,26,"#b5523a","#d43a3a",t,1);
  lamp(122,GROUND_Y,t);candyCane(140,GROUND_Y);
  lamp(352,GROUND_Y,t);snowman(376,GROUND_Y);
  house(396,GROUND_Y,40,32,"#e0b25a","#2f6fd4",t,2);
  house(440,GROUND_Y,34,26,"#6b8fbf","#d43a3a",t,3);
  candyCane(318,GROUND_Y);
  for(let i=0;i<45;i++){const sx=Math.floor(ph(i)*W),sy=GROUND_Y+4+Math.floor(ph(i+99)*40); // brillos en la nieve
    ctx.fillStyle=Math.sin(t*3+i)>0.7?"#ffffff":"#d5e3f2";ctx.fillRect(sx,sy,2,1);}
}
