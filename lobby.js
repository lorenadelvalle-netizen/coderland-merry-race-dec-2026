"use strict";
/* ================================================================
   PANTALLA: LOBBY (flujo READY; bots offline / jugadores online)
   ================================================================ */
let lobby={level:0,players:[],countdown:-1,cdT:0};

function makeBot(i){
  const name=BOT_NAMES[(RUN.base+i)%BOT_NAMES.length];   // mismos 3 rivales durante toda la partida
  return{name,bot:true,cfg:{skin:rndi(0,3),hair:rndi(0,3),hairC:rndi(0,4),cloth:(i+lobby.level)%4},
    status:"LOADING",readyT:0.8+i*0.9+Math.random()*0.6};
}
function startLobby(li){
  if(li===0)runReset();   // entrar al nivel 1 = nueva partida (se reinicia el ranking)
  if(NET)return startOnlineLobby(li);
  lobby={level:li,countdown:-1,cdT:0,players:[
    {name:SAVE.name,bot:false,cfg:{skin:SAVE.skin,hair:SAVE.hair,hairC:SAVE.hairC,cloth:SAVE.cloth},status:"NOT_READY"}
  ]};
  for(let i=0;i<3;i++)lobby.players.push(makeBot(i));
  go("lobby");
}
function lobbyUpdate(dt){
  if(lobby.online)return onlineLobbyUpdate();
  let allReady=true;
  for(const p of lobby.players){
    if(p.status==="LOADING"){
      p.readyT-=dt;
      if(p.readyT<=0)p.status="NOT_READY";
      allReady=false;
    }else if(p.status==="NOT_READY"){
      if(p.bot){ // los bots se ponen READY poco después de que pulses READY
        if(lobby.players[0].status==="READY"){p.readyT-=dt;if(p.readyT<=0){p.status="READY";SFX.click();}}
      }
      allReady=false;
    }
  }
  if(allReady&&lobby.countdown<0){lobby.countdown=3;lobby.cdT=0;SFX.count();}
  if(lobby.countdown>=0){
    lobby.cdT+=dt;
    if(lobby.cdT>=1){lobby.cdT=0;lobby.countdown--;
      if(lobby.countdown>0)SFX.count();
      else if(lobby.countdown===0)SFX.go();
      else{startRace(lobby.level);return;}
    }
  }
}
function drawLobby(){
  buttons=[];
  const th=THEMES[LEVELS[lobby.level].theme];
  const g=ctx.createLinearGradient(0,0,0,H);
  g.addColorStop(0,th.skyTop);g.addColorStop(1,th.skyBot);
  ctx.fillStyle=g;ctx.fillRect(0,0,W,H);
  drawDecor(LEVELS[lobby.level].theme,perfT*30,perfT);
  ctx.fillStyle=th.ground;ctx.fillRect(0,GROUND_Y,W,H-GROUND_Y);
  snowFrame(perfT);
  drawLogo(14);
  text(tr("WORLD LOBBY - ")+tr(th.name),W/2,84,12,"#ffe9a8");
  panel(90,96,300,112);
  const P=lobby.players,n=P.length,stColor=s=>s==="READY"?"#6bff8a":(s==="NOT_READY"?"#ffd24d":"#9fd8ff");
  if(n<=4){
    let y=110;
    for(const p of P){
      drawElfMini(104,y-8,p.cfg,1);
      text(p.name,140,y,10,"#fff","left");
      ctx.fillStyle=stColor(p.status);ctx.fillRect(330,y-7,52,13);
      text(tr(p.status.replace("_"," ")),356,y+1,7,"#101024");
      y+=26;
    }
  }else{ // muchos jugadores: 3 columnas compactas (21 visibles)
    const MAXV=21;
    P.slice(0,MAXV).forEach((p,i)=>{
      const cx=100+Math.floor(i/7)*96,cy=110+(i%7)*14;
      drawElfMini(cx,cy-6,p.cfg,1);
      text(p.name.slice(0,9),cx+16,cy,8,i===0?"#ffe9a8":"#fff","left");
      ctx.fillStyle=stColor(p.status);ctx.fillRect(cx+76,cy-3,6,6);
    });
    if(n>MAXV)text("+"+(n-MAXV)+" "+tr("MORE"),W/2,203,8,"#9fd8ff");
  }
  const me=P[0],readyN=P.filter(p=>p.status==="READY").length;
  if(me.status==="READY"){
    btn(W/2-70,220,140,26,tr("CANCEL READY"),()=>{me.status="NOT_READY";lobby.countdown=-1;});
  }else{
    btn(W/2-70,220,140,26,tr("READY!"),()=>{me.status="READY";
      P.forEach((p,i)=>{if(p.bot)p.readyT=0.5+i*0.8+Math.random();});});
  }
  btn(14,236,66,20,tr("< WORLDS"),()=>go("levels"));
  if(lobby.countdown>0){
    text(tr("STARTING IN ")+lobby.countdown,W/2,206,14,"#ff5a5a");
  }else if(lobby.countdown===0){
    text(tr("GO!"),W/2,206,18,"#6bff8a");
  }else{
    text(tr("PLAYERS: ")+n+tr("  READY: ")+readyN+"/"+n,W/2,213,9,"#9fd8ff");
  }
  drawButtons();
}
