
"use strict";
/* ================================================================
   PANTALLA AYUDA: INSTRUCCIONES, REGLAS Y ELEMENTOS DEL JUEGO
   - Overlay navideño (panel de madera + dorado).
   - Página 0: controles de COMPUTADORA y CELULAR + reglas.
   - Página 1: ELEMENTOS DEL JUEGO con iconos reales.
   ================================================================ */

let showHelp = false;
let helpPage = 0;   // 0 = controles y reglas | 1 = elementos del juego

function toggleHelp(){
  showHelp = !showHelp;
  helpPage = 0;

  if(showHelp) NAME_INPUT.style.display = "none";
  else if(screen === "name") showNameInput(true);
}

/* ---------- ICONOS DE LOS OBJETOS ---------- */

function drawItemIcon(kind, cx, cy, t){
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(2, 2);

  if(kind === "snowball"){
    const bob = Math.sin(t * 3) * 2;

    ctx.fillStyle = "rgba(255,255,255,0.28)";
    ctx.beginPath();
    ctx.arc(0, bob, 9, 0, 6.3);
    ctx.fill();

    ctx.fillStyle = "#ffffff";
    ctx.beginPath();
    ctx.arc(0, bob, 5.5, 0, 6.3);
    ctx.fill();

    ctx.fillStyle = "#cfe2f2";
    ctx.fillRect(-1, bob - 3, 2, 2);
    ctx.fillRect(1, bob + 1, 2, 2);

  }else if(kind === "code"){
    const bob = Math.sin(t * 3) * 2;

    ctx.shadowColor = "#ffd24d";
    ctx.shadowBlur = 8;
    text("<>", 0, bob, 10, "#ffd24d");

  }else{
    const bob = Math.sin(t * 3) * 2;

    ctx.translate(-8, -8 + bob);

    if(kind === "boost"){
      ctx.shadowColor = "#ffd24d";
      ctx.fillStyle = "#ffd24d";

      ctx.fillRect(0, 8, 16, 6);

      ctx.beginPath();
      ctx.moveTo(8, 0);
      ctx.lineTo(16, 8);
      ctx.lineTo(0, 8);
      ctx.fill();

    }else if(kind === "shield"){
      ctx.shadowColor = "#7db8ff";
      ctx.fillStyle = "#7db8ff";

      ctx.beginPath();
      ctx.arc(8, 8, 7, 0, 6.3);
      ctx.fill();

      ctx.fillStyle = "#0d1b3e";
      ctx.beginPath();
      ctx.arc(8, 8, 3.4, 0, 6.3);
      ctx.fill();

    }else{
      ctx.shadowColor = "#c980ff";
      ctx.fillStyle = "#c980ff";

      ctx.beginPath();
      ctx.moveTo(8, 0);
      ctx.lineTo(16, 14);
      ctx.lineTo(0, 14);
      ctx.fill();

      ctx.fillStyle = "#2a0f2a";
      ctx.fillRect(7, 6, 2, 5);
    }
  }

  ctx.restore();
}

/* ---------- PANTALLA PRINCIPAL DE AYUDA ---------- */

function drawHelp(){

  // Fondo azul noche
  ctx.fillStyle = "rgba(8,16,40,0.72)";
  ctx.fillRect(0, 0, W, H);

  buttons.length = 0;

  // Panel principal
  panel(20, 12, 440, 246);

  if(helpPage === 0){

    // Título de instrucciones
    outlined(
      tr("INSTRUCTIONS & RULES"),
      W/2,
      28,
      12,
      "#ffd24d"
    );

    /* ---------- TABLA DE CONTROLES ---------- */

    const col0 = 36;
    const col1 = 150;
    const col2 = 292;
    const FS = 7;

    text(tr("ACTION"), col0, 46, 9, "#6be6ff", "left");
    text(tr("PC"), col1, 46, 9, "#6be6ff", "left");
    text(tr("MOBILE"), col2, 46, 9, "#6be6ff", "left");

    const ctrl = [
      [tr("MOVE"), tr("ARROWS < > OR A/D"), tr("ON-SCREEN < >")],
      [tr("JUMP"), tr("SPACE, W OR CLICK"), tr("TAP SCREEN")],
      [tr("THROW"), tr("J OR X"), tr("THROW BUTTON")]
    ];

    let y = 58;

    for(const r of ctrl){
      text(r[0], col0 + 6, y, FS, "#ffe9a8", "left");
      text(r[1], col1, y, FS, "#ffffff", "left");
      text(r[2], col2, y, FS, "#ffffff", "left");

      y += 13;
    }

    // Separador
    ctx.fillStyle = "rgba(255,210,77,0.4)";
    ctx.fillRect(36, y + 2, 408, 1);

    /* ---------- REGLAS IMPORTANTES ---------- */

    text(tr("RULES"), col0, y + 14, 9, "#6bff8a", "left");

    const rules = [
      tr("1. DODGE OBSTACLES AND REACH THE FINISH."),
      tr("2. COLLECT CODE SYMBOLS <> TO SCORE."),
      tr("3. COLLECT SNOWBALLS TO THROW AT RIVALS."),
      tr("4. IF YOU FALL OR GET HIT, THE LEVEL RESTARTS"),
      tr("   AND YOU LOSE THIS ROUND'S POINTS."),
      tr("5. LEVEL ENDS WHEN TIME RUNS OUT OR EVERYONE"),
      tr("   REACHES THE FINISH.")
    ];

    y += 26;

    for(const r of rules){
      text(r, col0 + 8, y, 8, "#ffffff", "left");
      y += 10;
    }

  }else{

    // Página de elementos del juego
    drawHelpElements();

  }

  /* ---------- BOTONES INFERIORES ---------- */

  btn(
    W/2 - 108,
    232,
    100,
    20,
    tr("CLOSE"),
    toggleHelp
  );

  if(helpPage === 0){

    btn(
      W/2 + 8,
      232,
      100,
      20,
      tr("ELEMENTS >"),
      ()=>{
        helpPage = 1;
      }
    );

  }else{

    btn(
      W/2 + 8,
      232,
      100,
      20,
      tr("< BACK"),
      ()=>{
        helpPage = 0;
      }
    );

  }

  drawButtons();
}

/* ---------- PÁGINA 1: ELEMENTOS DEL JUEGO ---------- */

function drawHelpElements(){

  // Título exclusivo de esta página
  outlined(
    tr("GAME ELEMENTS"),
    W/2,
    28,
    12,
    "#ffd24d"
  );

  const items = [
    ["snowball", tr("SNOWBALL:"), tr("Attacks rivals.")],
    ["shield", tr("SHIELD:"), tr("Protects from attacks and damage.")],
    ["code", tr("CODES:"), tr("Collectible items.")],
    ["boost", tr("BOOST:"), tr("Increases speed.")],
    ["slow", tr("SLOW TRAP:"), tr("Slows down rivals.")]
  ];

  let y = 60;

  for(const it of items){

    // Icono del objeto
    drawItemIcon(it[0], 66, y, perfT);

    // Nombre del objeto
    text(
      it[1],
      100,
      y - 5,
      9,
      "#ffe9a8",
      "left"
    );

    // Descripción
    text(
      it[2],
      100,
      y + 7,
      8,
      "#ffffff",
      "left"
    );

    y += 32;
  }
}
