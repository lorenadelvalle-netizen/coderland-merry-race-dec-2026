"use strict";
/* ================================================================
   GENERACIÓN DE NIVELES (determinista, con semilla por nivel)
   Cada "patrón" es un tramo diseñado a mano y siempre alcanzable.
   Cada patrón también registra "anclas": puntos de la RUTA REAL del jugador
   (suelo por donde camina, arco de salto sobre un foso, plataforma por la que sube...).
   Los códigos, bolas de nieve y power-ups se colocan SOLO sobre anclas, bien espaciados.
   ================================================================ */
function genLevel(idx){
  const cfg=LEVELS[idx],rng=mulberry32(idx*7919+101);
  const plats=[],spikes=[],crates=[],movers=[],symbols=[],tools=[],
        icicles=[],belts=[],blinks=[],energies=[],snowballs=[],drifts=[];
  const len=cfg.len*T;
  const anchors=[];
  // ancla: (centro x, centro y) donde puede aparecer un item. bonus = ruta opcional (se usa poco)
  const route=(ax,ay,bonus)=>anchors.push({x:ax,y:ay,bonus:!!bonus,used:false});
  // puntos a lo largo de un tramo de suelo (altura de caminar), evitando zonas vedadas
  const walk=(x0,x1,top,skip)=>{
    for(let ax=x0+T/2;ax<=x1-T/2;ax+=T){
      if(skip&&skip.some(z=>ax>z[0]&&ax<z[1]))continue;
      route(ax,top-24);
    }
  };
  const ground=(gx,gw)=>plats.push({x:gx,y:GROUND_Y,w:gw,h:H-GROUND_Y+40,kind:"ground"});
  const plat=(px,py,pw2)=>plats.push({x:px,y:py,w:pw2,h:10,kind:"plat"});

  // plataforma de inicio
  ground(0,10*T);
  let x=10*T;

  /* ---------- patrones ---------- */
  const patFlat=()=>{ // tramo plano, o plataformas AEREAS sobre un foso (nada de suelo debajo)
    const gw=(5+Math.floor(rng()*4))*T;
    if(rng()<0.65){
      const pw2=2*T;
      const px=x+T*1.5+Math.floor(rng()*Math.max(1,gw-5*T));
      ground(x,px-x);walk(x,px,GROUND_Y);   // suelo SOLO antes de la plataforma
      plat(px,GROUND_Y-2*T,pw2);            // plataforma flotante (foso debajo)
      if(rng()<cfg.energyP)energies.push({x:px+pw2/2-8,y:GROUND_Y-2*T-64,w:16,h:16,ph:rng()*6});
      else route(px+pw2/2,GROUND_Y-2*T-34,true);
      let gx=px+pw2;
      if(gx+6*T<x+gw&&rng()<0.5){           // segundo salto aéreo opcional
        plat(gx+2*T,GROUND_Y-T,2*T);
        route(gx+3*T,GROUND_Y-T-34,true);
        gx+=4*T;
      }
      ground(gx,x+gw-gx);walk(gx,x+gw,GROUND_Y);   // suelo SOLO después del foso
    }else{
      ground(x,gw);walk(x,x+gw,GROUND_Y);   // tramo plano normal
    }
    x+=gw;
  };
  const patGap=()=>{ // salto de 2-3 tiles, piedra intermedia la mitad de las veces
    const gw=(2+Math.floor(rng()*2))*T;
    let top=GROUND_Y;
    if(rng()<0.5){top=GROUND_Y-T-(rng()<0.4?T:0);plat(x+gw/2-T,top,2*T);}
    if(rng()<cfg.icicleP)icicles.push({x:x+gw/2,y:GROUND_Y-170,vy:0,st:"wait",t:0});
    else route(x+gw/2,top===GROUND_Y?GROUND_Y-62:top-34);   // arco del salto (sin items bajo un carámbano)
    x+=gw;
  };
  const patSpikes=()=>{ // campo de pinchos, o plataforma aérea de escape sobre foso
    const run=(5+Math.floor(rng()*2))*T;
    const sw=(1+Math.floor(rng()*2))*T;
    const sx=x+2*T+Math.floor(rng()*Math.max(1,run-sw-3*T));
    if(rng()<0.35){
      const pitW=sw+2*T;
      if(run-pitW>=2*T){ // solo si cabe suelo de sobra a ambos lados
        const sx2=x+T+Math.floor(rng()*(run-pitW-2*T));
        ground(x,sx2-x);walk(x,sx2,GROUND_Y);
        plat(sx2,GROUND_Y-2*T,pitW);
        route(sx2+pitW/2,GROUND_Y-2*T-34,true);
        ground(sx2+pitW,x+run-(sx2+pitW));walk(sx2+pitW,x+run,GROUND_Y);
        x+=run;
        return;
      }
    }
    ground(x,run);
    spikes.push({x:sx,y:GROUND_Y-14,w:sw,h:14});
    walk(x,x+run,GROUND_Y,[[sx-T,sx+sw+T]]);   // nunca un item pegado a los pinchos
    route(sx+sw/2,GROUND_Y-60);                // arco del salto sobre los pinchos
    x+=run;
  };
  const patCrate=()=>{
    ground(x,5*T);
    crates.push({x:x+2*T,y:GROUND_Y-T,w:T,h:T});
    walk(x,x+5*T,GROUND_Y,[[x+T,x+4*T]]);
    route(x+2.5*T,GROUND_Y-T-42);
    x+=5*T;
  };
  const patStairs=()=>{ // escalera sobre un foso: plataformas flotantes
    const steps=3+Math.floor(rng()*2);
    const rise=rng()<0.6?1:2;               // 1-2 tiles por paso (saltables con JUMPV=620)
    const span=2;                           // 2 tiles entre pasos
    ground(x,2*T);walk(x,x+2*T,GROUND_Y);   // respiro al inicio
    let py=GROUND_Y,px=x+2*T;
    for(let i=0;i<steps;i++){
      py-=rise*T;
      px+=span*T;
      plat(px,py,2*T);
      route(px+T,py-30);
    }
    for(let i=0;i<steps-1;i++){ // bajada
      px+=span*T;py+=rise*T;
      plat(px,py,2*T);
      route(px+T,py-30);
    }
    px+=2*T;                                // salto final hacia el suelo
    ground(px,3*T);walk(px,px+3*T,GROUND_Y);
    x=px+3*T;
  };
  const patMover=()=>{ // foso largo cruzado con plataforma móvil
    const gw=(5+Math.floor(rng()*3))*T;
    const horiz=rng()<0.5;
    movers.push({x0:x+(horiz?0:gw/2-T*1.25),y0:GROUND_Y-(horiz?40:80),
      w:2.5*T,h:10,axis:horiz?"x":"y",range:horiz?gw-2.5*T:70,
      speed:0.9+rng()*0.5,phase:rng()*6.28,x:0,y:0,dx:0,dy:0});
    route(x+gw/2,GROUND_Y-(horiz?66:96));
    x+=gw;
  };
  const patBelt=()=>{ // cinta transportadora: suelo sólido a ras + cinta encima (frena o acelera)
    const bw=(5+Math.floor(rng()*3))*T;
    belts.push({x:x,y:GROUND_Y,w:bw,h:14,dir:rng()<0.5?1:-1});
    ground(x,bw);
    walk(x,x+bw,GROUND_Y);
    x+=bw;
  };
  const patBlink=()=>{ // foso con plataforma intermitente como único suelo
    const gw=(4+Math.floor(rng()*2))*T;
    blinks.push({x:x+gw/2-T,y:GROUND_Y-8,w:2*T,h:8,t:rng()*2.2,solid:true});
    route(x+gw/2,GROUND_Y-56);
    x+=gw;
  };
  const patDrift=()=>{ // montón de nieve pesada: frena a quien lo cruza por el suelo (saltar no lo evita del todo)
    const dw=(9+Math.floor(rng()*3))*T;
    ground(x,dw);
    drifts.push({x:x+T,w:dw-2*T,base:GROUND_Y,y:GROUND_Y-12,h:12});
    walk(x,x+T,GROUND_Y);walk(x+dw-T,x+dw,GROUND_Y);
    route(x+dw/2,GROUND_Y-48,true);
    x+=dw;
  };

  // w = peso | g = true si el patrón termina en suelo firme
  const PATTERNS=[
    {w:3.0,fn:patFlat,g:true},
    {w:3.0,fn:patGap,g:false},
    {w:3.2,fn:patSpikes,g:true},
    {w:1.6,fn:patCrate,g:true},
    {w:2.2,fn:patStairs,g:true},
    {w:idx>=1?1.2+idx*0.25:0,fn:patMover,g:false},
    {w:idx>=3?1.8:0,fn:patBelt,g:true},
    {w:idx>=5?1.4:0,fn:patBlink,g:false},
    {w:idx>=1?1.8:1.0,fn:patDrift,g:true},
  ];
  let needGround=true; // nunca dos fosos seguidos: todo salto <= 4 tiles
  while(x<len-9*T){
    let pool=PATTERNS.filter(p=>p.w>0&&(needGround?p.g:true));
    if(!pool.length)pool=PATTERNS.filter(p=>p.w>0);
    let tot=0;for(const p of pool)tot+=p.w;
    let roll=rng()*tot,choice=pool[0];
    for(const p of pool){roll-=p.w;if(roll<=0){choice=p;break;}}
    const before=x;
    choice.fn();
    needGround=!choice.g;
    if(x<=before)x+=3*T; // seguridad: nunca estancarse
  }
  // plataforma de meta
  ground(x,len+5*T-x);
  const finishX=x+2*T;

  /* ---------- colocación de items sobre la ruta real ---------- */
  const minX=16*T,maxX=finishX-10*T,span=maxX-minX;   // sin items junto a la salida ni a la meta
  anchors.sort((a,b)=>a.x-b.x);
  const placedX=[];
  const free=(ax,sep)=>placedX.every(px=>Math.abs(px-ax)>=sep);
  const pick=(target,tol,sep)=>{ // ancla libre más cercana al objetivo, separada de todo lo ya colocado
    let best=null,bs=1e9;
    for(const a of anchors){
      if(a.used||a.x<minX||a.x>maxX)continue;
      const dx=Math.abs(a.x-target);
      if(dx>tol)continue;
      const d=dx+(a.bonus?1.5*T:0);       // la ruta opcional se usa poco
      if(d<bs&&free(a.x,sep)){best=a;bs=d;}
    }
    if(best){best.used=true;placedX.push(best.x);}
    return best;
  };
  // power-ups: repartidos por todo el nivel, tipos mezclados (nunca todos iguales seguidos)
  const kinds=["boost","shield","jump","slow"],order=[];
  const toolN=Math.max(3,Math.round(span/(46*T)));
  while(order.length<toolN){
    const k=kinds.slice();
    for(let i=3;i>0;i--){const j=Math.floor(rng()*(i+1));[k[i],k[j]]=[k[j],k[i]];}
    order.push(...k);
  }
  for(let i=0;i<toolN;i++){
    const tx=minX+span*(i+0.5)/toolN+(rng()-0.5)*6*T;
    const a=pick(tx,9*T,12*T)||pick(tx,18*T,10*T);
    if(a)tools.push({x:a.x-8,y:a.y-8,w:16,h:16,kind:order[i],taken:false});
  }
  // bolas de nieve (munición): lejos de los power-ups
  const sbN=Math.max(4,Math.round(span/(34*T)));
  for(let i=0;i<sbN;i++){
    const tx=minX+span*(i+0.5)/sbN+(rng()-0.5)*6*T;
    const a=pick(tx,9*T,8*T)||pick(tx,18*T,7*T);
    if(a)snowballs.push({x:a.x,y:a.y,r:6,taken:false,ph:rng()*6});
  }
  // códigos: uno cada ~10 tiles (7-13), separados de todo lo demás
  let sx=minX+rng()*4*T;
  while(sx<maxX){
    const a=pick(sx,4*T,4.5*T);
    if(a){
      symbols.push({x:a.x-6,y:a.y,ch:SYMBOL_CHARS[Math.floor(rng()*SYMBOL_CHARS.length)],taken:false});
      sx=a.x+(7+rng()*6)*T;
    }else sx+=3*T;
  }
  return{idx,cfg,plats,spikes,crates,movers,symbols,tools,snowballs,icicles,belts,blinks,energies,drifts,finishX,len,theme:THEMES[cfg.theme]};
}

/* ---------- plataformas móviles / intermitentes ---------- */
function updateMovers(L,t,dt){
  for(const m of L.movers){
    const nx=m.axis==="x"?m.x0+Math.sin(t*m.speed+m.phase)*m.range*0.5: m.x0;
    const ny=m.axis==="y"?m.y0+Math.sin(t*m.speed+m.phase)*m.range*0.5: m.y0;
    m.dx=nx-m.x;m.dy=ny-m.y;m.x=nx;m.y=ny;
  }
  for(const b of L.blinks){
    b.t+=dt;const cyc=b.t%2.8;
    b.solid=cyc<2.0;b.fade=cyc>=2.0&&cyc<2.4;
  }
}

/* ---------- consultas de colisión ---------- */
function solids(L){
  const s=L.plats.concat(L.crates);
  for(const m of L.movers)s.push({x:m.x,y:m.y,w:m.w,h:m.h,mv:m});
  for(const b of L.blinks)if(b.solid||b.fade)s.push({x:b.x,y:b.y,w:b.w,h:b.h,blink:b});
  return s;
}
function groundAt(L,px,py){ // ¿hay suelo bajo (px,py) a menos de 40px?
  const list=solids(L);
  for(const s of list){
    if(px>=s.x-2&&px<=s.x+s.w+2&&py<=s.y+6&&py>=s.y-40)return true;
  }
  return false;
}
function hazardAhead(L,r,look){
  for(const sp of L.spikes)if(sp.x>r.x&&sp.x<r.x+look)return true;
  for(const en of L.energies)if(en.x>r.x&&en.x<r.x+look)return true;
  return false;
}
