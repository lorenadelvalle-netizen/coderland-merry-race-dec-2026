"use strict";
/* ================================================================
   MULTIJUGADOR ONLINE (Socket.IO). Sin servidor -> modo con bots.
   Eventos cliente -> servidor: register, join, ready, pos, grab (con ack), ball, fx, finish, done, leave
   Eventos servidor -> cliente: lobby, count, start, busy, pos, taken, regen, ball, fx, finish, left
   ================================================================ */
const NET=(typeof io!=="undefined")?io():null;
let netT=0;

// Registra al jugador en el servidor desde que abre el juego,
// incluso antes de entrar a una sala o seleccionar un nivel.
function syncPlayerRegistration(){
  if(!NET)return;
  NET.emit("register",{
    name:typeof SAVE.name==="string"?SAVE.name:"",
    cfg:{skin:SAVE.skin,hair:SAVE.hair,hairC:SAVE.hairC,cloth:SAVE.cloth},
    level:Math.max(0,Math.min(7,(Number(SAVE.unlocked)||1)-1))
  });
}
if(NET){
  NET.on("connect",syncPlayerRegistration);
  if(NET.connected)syncPlayerRegistration();
}

function startOnlineLobby(li){
  syncPlayerRegistration();
  const me={id:NET.id,name:SAVE.name,bot:false,cfg:{skin:SAVE.skin,hair:SAVE.hair,hairC:SAVE.hairC,cloth:SAVE.cloth},status:"NOT_READY"};
  lobby={level:li,countdown:-1,cdT:0,players:[me],online:true,sentReady:false,joinData:{name:me.name,cfg:me.cfg,level:li}};
  NET.emit("join",lobby.joinData);go("lobby");
}
function onlineLobbyUpdate(){ // avisa al servidor cuando cambias READY
  const me=lobby.players[0];if(!me)return;
  const r=me.status==="READY";
  if(r!==lobby.sentReady){lobby.sentReady=r;NET.emit("ready",r);}
}
function remoteUpdate(b,dt){ // jugador real: suaviza su posición
  if(b.finished){b.anim="idle";return;}
  if(b.inv>0)b.inv-=dt;if(b.slowT>0)b.slowT-=dt;if(b.stunT>0)b.stunT-=dt;   // efectos visuales locales
  if(b.tx!==undefined){const k=1-Math.pow(0.0001,dt);b.x=lerp(b.x,b.tx,k);b.y=lerp(b.y,b.ty,k);}
}
function netSend(dt){ // envía tu posición ~20 veces por segundo
  const p=race.p;netT+=dt;
  if(netT>=Math.min(0.15,0.05+0.003*race.bots.length)){netT=0;NET.volatile.emit("pos",{x:Math.round(p.x),y:Math.round(p.y),f:p.face,a:p.anim,s:p.symbols,p:p.points});}
  if(p.finished&&!race.sentFin){race.sentFin=true;NET.emit("finish",{time:p.time});}
}

if(NET){
  NET.on("lobby",ps=>{
    if(!lobby.online||screen!=="lobby")return;
    lobby.players=ps.map(p=>({id:p.id,name:p.name,bot:false,cfg:p.cfg,status:p.ready?"READY":"NOT_READY"}));
    lobby.players.sort((a,b)=>(b.id===NET.id)-(a.id===NET.id));
    lobby.sentReady=!!lobby.players[0]&&lobby.players[0].status==="READY";
  });
  NET.on("count",n=>{if(!lobby.online)return;lobby.countdown=n;if(n>0)SFX.count();});
  NET.on("start",()=>{if(!lobby.online||screen!=="lobby")return;SFX.go();startRace(lobby.level);race.cd=1.0;});
  NET.on("busy",()=>{setTimeout(()=>{if(screen==="lobby"&&lobby.online)NET.emit("join",lobby.joinData);},2000);});
  NET.on("pos",d=>{
    if(screen!=="race"||!race)return;
    const b=race.bots.find(x=>x.id===d.id);if(!b)return;
    b.tx=d.x;b.ty=d.y;b.face=d.f;b.anim=d.a;b.symbols=d.s;b.points=d.p;
    if(!b.seen){b.seen=true;b.x=d.x;b.y=d.y;}
  });
  NET.on("finish",d=>{if(!race)return;const b=race.bots.find(x=>x.id===d.id);if(b&&!b.finished){b.finished=true;b.time=d.time;}});
  // items compartidos: otro jugador lo agarro / el servidor lo hace reaparecer
  const netItem=d=>{const a=ITEM_ARR[d&&d.k];return race&&a?race.L[a][d.i]:null;};
  NET.on("taken",d=>{const it=netItem(d);if(it)it.taken=true;});
  NET.on("regen",d=>{const it=netItem(d);if(it){it.taken=false;it.byP=false;}});
  // ataques de otros jugadores: su bola de nieve vuela en mi pantalla y me puede golpear; su "frenar rivales" me frena
  NET.on("ball",d=>{
    if(screen!=="race"||!race)return;
    race.balls.push({x:d.x,y:d.y,vx:d.vx,vy:d.vy,r:4,fromP:false,life:2.4});
  });
  NET.on("fx",d=>{
    if(screen!=="race"||!race||!d||d.t!=="slow")return;
    const p=race.p;if(p.finished||p.respawnT>0)return;
    if(p.shield){p.shield=false;popup(p.x,p.y-18,tr("BLOCKED!"),"#7db8ff");return;}
    p.hitSlowT=3;popup(p.x,p.y-18,tr("SLOWED DOWN!"),"#c980ff");
  });
  NET.on("left",id=>{if(screen==="race"&&race)race.bots=race.bots.filter(b=>b.id!==id);});
}
