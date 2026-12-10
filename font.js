"use strict";
/* ================================================================
   FUENTE PIXEL 5x7 (dibujada con rectángulos)
   ================================================================ */
const FONT={};
"A0E11111F111111B1E11111E11111EC0E11101010110ED1E11111111111EE1F10101E10101FF1F10101E101010G0E11101711110FH1111111F111111I0E04040404040EJ0702020202120CK11121418141211L1010101010101FM111B1515111111N11111915131111O0E11111111110EP1E11111E101010Q0E11111115120DR1E11111E141211S0F10100E01011ET1F040404040404U1111111111110EV11111111110A04W1111111515150AX11110A040A1111Y11110A04040404Z1F01020408101F00E11131519110E1040C040404040E20E11010204081F31F02040201110E402060A121F020251F101E0101110E60608101E11110E71F01020408080880E11110E11110E90E11110F01020C.00000000000C0C,000000000C0408:000C0C000C0C00;000C0C000C0408!04040404040004?0E110102040004-0000001F000000+0004041F040400/01010204081010<02040810080402>08040201020408(02040808080402)08040202020408[0E08080808080E]0E02020202020E{06040408040406}0C04040204040C#0A0A1F0A1F0A0A*0004150E150400=00001F001F0000&0C12140815120D|04040404040404'04040800000000_0000000000001F~00000815020000%18190204081303".match(/.{15}/g).forEach(e=>{FONT[e[0]]=[0,1,2,3,4,5,6].map(r=>parseInt(e.substr(1+r*2,2),16));});

// signos de apertura
FONT["¡"]=[0x00,0x04,0x00,0x04,0x04,0x04,0x04];
FONT["¿"]=[0x04,0x00,0x04,0x08,0x10,0x11,0x0E];
// letras acentuadas: letra base + marca dibujada encima (a=agudo, t=tilde, d=diéresis)
const ACC={"Á":["A","a"],"É":["E","a"],"Í":["I","a"],"Ó":["O","a"],"Ú":["U","a"],"Ñ":["N","t"],"Ü":["U","d"]};
const ACC_PX={a:[[3,-2],[2,-1]],t:[[1,-1],[2,-2],[3,-2],[4,-1]],d:[[1,-1],[3,-1]]};

function pxW(str,sc){return str.length*6*sc-sc;}

function pxText(str,x,y,sc,col,align){
  str=String(str).toUpperCase();
  let cx=align==="left"?x:(align==="right"?x-pxW(str,sc):x-pxW(str,sc)/2);
  cx=Math.round(cx);const top=Math.round(y-3.5*sc);ctx.fillStyle=col;
  for(const ch of str){let g=FONT[ch],acc=null;
    if(!g&&ACC[ch]){g=FONT[ACC[ch][0]];acc=ACC_PX[ACC[ch][1]];}
    if(g)for(let r=0;r<7;r++){const v=g[r];let c=0;
      while(c<5){if(v&(16>>c)){let e=c;while(e<5&&(v&(16>>e)))e++;ctx.fillRect(cx+c*sc,top+r*sc,(e-c)*sc,sc);c=e;}else c++;}}
    if(acc)for(const a of acc)ctx.fillRect(cx+a[0]*sc,top+a[1]*sc,sc,sc);
    cx+=6*sc;}
}
const scaleOf=s=>s<11?1:s<17?2:s<22?3:s<30?4:s<40?5:6;

// Texto con sombra
function text(str,x,y,size,col,align){
  const sc=scaleOf(size),o=Math.max(1,sc>>1),a=align||"center";
  pxText(str,x+o,y+o,sc,"#00000099",a);pxText(str,x,y,sc,col||"#fff",a);
}
// Texto con contorno oscuro (títulos)
function outlined(str,x,y,size,col){
  const sc=scaleOf(size),o=Math.max(1,sc>>1);
  for(const d of [[-1,0],[1,0],[0,-1],[0,1],[-1,-1],[1,1],[-1,1],[1,-1],[0,2],[1,2]])pxText(str,x+d[0]*o,y+d[1]*o,sc,OUT,"center");
  pxText(str,x,y,sc,col,"center");
}
