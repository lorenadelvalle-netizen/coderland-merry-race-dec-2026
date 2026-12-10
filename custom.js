"use strict";
/* ================================================================
   PANTALLA: PERSONALIZAR ELFO
   ================================================================ */
function drawCustomScreen(){
  buttons=[];
  const g=ctx.createLinearGradient(0,0,0,H);
  g.addColorStop(0,"#241226");g.addColorStop(1,"#6e2430");
  ctx.fillStyle=g;ctx.fillRect(0,0,W,H);
  menuScenery(perfT);
  snowFrame(perfT);
  drawLogo(26);
  panel(20,92,250,158);
  text(tr("CREATE YOUR ELF"),145,106,11,"#ffd24d");
  let y=124;
  for(const o of CUST_OPTS){
    text(tr(o.label),80,y,9,"#9fd8ff","left");
    const val=SAVE[o.key];
    btn(96,y+8,16,14,"<",(()=>{const k=o.key,n=o.n;return()=>{SAVE[k]=(SAVE[k]+n-1)%n;persist();syncPlayerRegistration();};})(),{small:true});
    text(o.names?tr(o.names[val]):(val+1)+"",170,y+15,10,"#fff");
    btn(226,y+8,16,14,">",(()=>{const k=o.key,n=o.n;return()=>{SAVE[k]=(SAVE[k]+1)%n;persist();syncPlayerRegistration();};})(),{small:true});
    if(o.cols){ctx.fillStyle=o.cols[val];ctx.fillRect(196,y+10,10,10);ctx.strokeStyle="#fff";ctx.lineWidth=1;ctx.strokeRect(196,y+10,10,10);}
    y+=30;
  }
  // vista previa
  panel(290,92,170,158);
  text(tr("PREVIEW"),375,106,11,"#ffd24d");
  const bob=Math.sin(perfT*3)*2;
  drawElf(375-12,130+bob,SAVE,Math.sin(perfT)>=0?1:-1,"idle",perfT,2);
  text(SAVE.name,375,176,10,"#ffe9a8");
  btn(310,196,60,20,tr("RANDOM"),()=>{
    SAVE.skin=rndi(0,3);SAVE.hair=rndi(0,3);SAVE.hairC=rndi(0,4);SAVE.cloth=rndi(0,3);persist();syncPlayerRegistration();});
  btn(380,196,70,20,tr("SAVE >"),()=>{persist();syncPlayerRegistration();go("levels");});
  btn(310,224,140,20,tr("< BACK"),()=>{persist();syncPlayerRegistration();go("name");});
  drawButtons();
}
