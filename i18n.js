
"use strict";
/* ================================================================
   IDIOMAS (English / Español)
   ================================================================ */
let LANG=(SAVE.lang==="es"||SAVE.lang==="en")?SAVE.lang
  :(((navigator.language||"en").toLowerCase().indexOf("es")===0)?"es":"en");
document.documentElement.lang=LANG;

const ES={
  /* usuario */
  "ENTER YOUR USERNAME":"INGRESA TU USUARIO",
  "(3-16 chars: A-Z 0-9 _)":"(3-16 CARACTERES: A-Z 0-9 _)",
  "CONTINUE":"CONTINUAR",
  "3-16 chars: letters, numbers, underscore only":"3-16 caracteres: solo letras, números y guion bajo",
  "That name belongs to a rival elf! Pick another.":"¡Ese nombre es de un elfo rival! Elige otro.",
  "~ BE FAST, COLLECT MORE ~":"~ SÉ RÁPIDO, JUNTA MÁS ~",

  /* personalizar elfo */
  "CREATE YOUR ELF":"CREA TU ELFO",
  "PREVIEW":"VISTA PREVIA",
  "RANDOM":"ALEATORIO",
  "SAVE >":"GUARDAR >",
  "SKIN TONE":"TONO DE PIEL",
  "HAIRSTYLE":"PEINADO",
  "HAIR COLOR":"COLOR DE PELO",
  "CLOTHING":"ROPA",
  "FAIR":"CLARO","TAN":"BRONCEADO","BROWN":"MARRÓN","DARK":"OSCURO",
  "SHORT":"CORTO","LONG":"LARGO","CURLY":"RIZADO","BALD":"CALVO",
  "BLONDE":"RUBIO","BLACK":"NEGRO","RED":"ROJO","WHITE":"BLANCO",
  "GREEN":"VERDE","BLUE":"AZUL","PURPLE":"MORADO",

  /* mundos */
  "SELECT WORLD":"ELIGE UN MUNDO",
  "Player: ":"Jugador: ",
  "   (click a world to enter the lobby)":"   (haz clic en un mundo para entrar a la sala)",
  "LEVEL ":"NIVEL ",
  "LOCKED":"BLOQUEADO",
  "DIFFICULTY: ":"DIFICULTAD: ",
  "SNOWY FOREST":"BOSQUE NEVADO",
  "CANDY VILLAGE":"PUEBLO DE DULCES",
  "FROZEN LAKE":"LAGO CONGELADO",
  "TOY FACTORY":"FÁB. DE JUGUETES",
  "FROZEN KINGDOM":"REINO HELADO",
  "NORTH POLE MTS":"MONTES DEL POLO",
  "AURORA SKY":"CIELO DE AURORA",
  "SANTA'S WORKSHOP":"TALLER DE SANTA",

  /* lobby */
  "WORLD LOBBY - ":"SALA - ",
  "READY":"LISTO",
  "NOT READY":"NO LISTO",
  "LOADING":"CARGANDO",
  "CANCEL READY":"CANCELAR",
  "READY!":"¡LISTO!",
  "< WORLDS":"< MUNDOS",
  "STARTING IN ":"INICIA EN ",
  "GO!":"¡VAMOS!",
  "PLAYERS: ":"JUGADORES: ",
  "  READY: ":"  LISTOS: ",
  "MORE":"MÁS",

  /* resultados */
  "RACE RESULTS":"RESULTADOS",
  "WORLD ":"MUNDO ",
  "FASTEST: ":"RÁPIDO: ",
  "MOST CODE POINTS: ":"MÁS PUNTOS: ",
  "POS":"POS",
  "ELF":"ELFO",
  "TIME":"TIEMPO",
  "STATUS":"ESTADO",
  "COMPLETED":"COMPLETADA",
  "NOT COMPLETED":"NO COMPLETADA",
  "CODE POINTS":"PUNTOS",
  "[FASTEST]":"[RÁPIDO]",
  "ACCUMULATED":"ACUMULADO",
  "RACES COMPLETED: ":"CARRERAS COMPLETADAS: ",
  "RETRY":"REINTENTAR",
  "NEXT LEVEL >":"SIGUIENTE >",
  "WORLDS":"MUNDOS",
  "TIME LIMIT: ":"LÍMITE: ",
  "CODES":"CÓDIGOS",
  "Press ENTER for next level":"Pulsa ENTER para el siguiente nivel",

  /* carrera */
  "TIME ":"TIEMPO ",
  "LEFT ":"QUEDAN ",
  "CP:":"PC:",
  "FINISHED! ":"¡TERMINASTE! ",
  "  - WAITING FOR OTHERS...":"  - ESPERANDO A LOS DEMÁS...",
  "RACE FINISHED!":"¡CARRERA TERMINADA!",
  "A/D move - SPACE jump - J/X throw snowball - grab <> for Code Points!":
    "A/D mover - ESPACIO saltar - J/X bola de nieve - ¡junta <> para Puntos!",
  "RESTARTING LEVEL...":"REINICIANDO NIVEL...",
  "JUMP":"SALTO",
  "THROW":"LANZAR",
  "FINISH":"META",
  "PAUSED":"PAUSA",
  "RESUME  (P)":"REANUDAR  (P)",
  "QUIT TO WORLDS":"SALIR A MUNDOS",
  "SHIELD!":"¡ESCUDO!",
  "Ouch!":"¡Ay!",
  "SNOWBALL!":"¡BOLA DE NIEVE!",
  "FINISH!":"¡META!",
  "SPEED BOOST!":"¡TURBO!",
  "JUMP BOOST!":"¡SUPER SALTO!",
  "SLOW DOWN RIVALS!":"¡RIVALES LENTOS!",
  "SPLAT!":"¡SPLAT!",
  "BLOCKED!":"¡BLOQUEADO!",
  "SLOWED DOWN!":"¡RALENTIZADO!",

  /* ranking final */
  "FINAL RANKING":"RANKING FINAL",
  "STANDINGS":"CLASIFICACIÓN",
  "TOP 3 FASTEST":"TOP 3 RÁPIDOS",
  "TOP 3 CODE POINTS":"TOP 3 PUNTOS",
  "YOUR RESULTS":"TUS RESULTADOS",
  "RACE BY RACE":"CARRERA A CARRERA",
  "RACES":"CARRERAS",
  "COMPLETED: ":"COMPLETADAS: ",
  "NOT COMPLETED: ":"NO COMPLETADAS: ",
  "TOTAL TIME: ":"TIEMPO TOTAL: ",
  "SYMBOLS: ":"SÍMBOLOS: ",
  "CODE POINTS: ":"PUNTOS: ",
  "LEVELS PLAYED: ":"NIVELES JUGADOS: ",
  "PLAY AGAIN":"JUGAR DE NUEVO",
  "Press ENTER for final ranking":"Pulsa ENTER para el ranking final",

  /* ajustes */
  "SETTINGS":"AJUSTES",
  "LANGUAGE":"IDIOMA",
  "MUSIC VOLUME":"VOLUMEN DE MÚSICA",
  "MUSIC: ON":"MÚSICA: ON",
  "MUSIC: OFF":"MÚSICA: OFF",
  "BACK":"VOLVER",

  /* sonido */
  "SOUND OFF  (M)":"SONIDO OFF  (M)",
  "SOUND ON  (M)":"SONIDO ON  (M)",
  "MUSIC OFF  (N)":"MÚSICA OFF  (N)",
  "MUSIC ON  (N)":"MÚSICA ON  (N)",
  "CLICK FOR SOUND":"CLIC PARA SONIDO",

  /* instrucciones y reglas */
  "INSTRUCTIONS":"INSTRUCCIONES",
  "INSTRUCTIONS & RULES":"INSTRUCCIONES Y REGLAS",
  "CLOSE":"CERRAR",
  "CONTROLS":"CONTROLES",
  "ACTION":"ACCIÓN",
  "PC":"COMPUTADORA",
  "MOBILE":"CELULAR",
  "MOVE":"MOVERSE",
  "JUMP":"SALTAR",
  "THROW SNOWBALL":"LANZAR BOLA DE NIEVE",
  "ON-SCREEN < >":"BOTONES < > EN PANTALLA",
  "TAP SCREEN":"TOCAR LA PANTALLA",
  "THROW BUTTON":"BOTÓN LANZAR",
  "ARROWS < > OR A/D":"FLECHAS < > O A/D",
  "SPACE, W OR CLICK":"ESPACIO, W O CLIC",
  "J OR X":"J O X",
  "RULES":"REGLAS IMPORTANTES",
  "1. DODGE OBSTACLES AND REACH THE FINISH.":"1. ESQUIVA LOS OBSTÁCULOS Y LLEGA A LA META.",
  "2. COLLECT CODE SYMBOLS <> TO SCORE.":"2. RECOGE SÍMBOLOS <> DE CÓDIGO PARA SUMAR PUNTOS.",
  "3. COLLECT SNOWBALLS TO THROW AT RIVALS.":"3. RECOGE BOLAS DE NIEVE PARA LANZARLAS.",
  "4. IF YOU FALL OR GET HIT, THE LEVEL RESTARTS":"4. SI TE CAES O TE DAN, EL NIVEL REINICIA",
  "   AND YOU LOSE THIS ROUND'S POINTS.":"   Y PIERDES LOS PUNTOS DE ESTA RONDA.",
  "5. LEVEL ENDS WHEN TIME RUNS OUT OR EVERYONE":"5. EL NIVEL TERMINA CUANDO ACABA EL TIEMPO",
  "   REACHES THE FINISH.":"   O CUANDO TODOS LLEGAN A LA META.",
  "WINNERS":"GANADORES",
  "WINNERS 1":"LA CLASIFICACIÓN CONSIDERA LA VELOCIDAD",
  "WINNERS 2":"DE FINALIZACIÓN Y LOS PUNTOS DE CÓDIGO.",

  /* elementos del juego (ayuda) */
  "ELEMENTS >":"ELEMENTOS >",
  "< BACK":"< ATRÁS",
  "GAME ELEMENTS":"ELEMENTOS DEL JUEGO",
  "SNOWBALL:":"BOLA DE NIEVE:",
  "SHIELD:":"ESCUDO:",
  "CODES:":"CÓDIGOS:",
  "BOOST:":"ACELERADOR:",
  "SLOW TRAP:":"TRAMPA DE LENTITUD:",
  "Attacks rivals.":"Ataca a los rivales.",
  "Protects from attacks and damage.":"Protege de ataques y daños.",
  "Collectible items.":"Objetos coleccionables.",
  "Increases speed.":"Aumenta la velocidad.",
  "Slows down rivals.":"Reduce la velocidad de los rivales."
};

function tr(s){
  return (LANG==="es"&&Object.prototype.hasOwnProperty.call(ES,s))?ES[s]:s;
}
function setLang(l){
  LANG=(l==="es")?"es":"en";
  SAVE.lang=LANG;persist();
  document.documentElement.lang=LANG;
}
