"use strict";
/* ================================================================
   CONFIGURACIÓN DE NIVELES (dificultad progresiva)
   len = largo en tiles | *P = probabilidad | time = límite en segundos
   del temporizador compartido de ESA carrera.
   Cada nivel tiene su propio límite (más largo/difícil = más tiempo);
   la suma de los 8 límites es ≈ 30 minutos (29:20). NO hay un
   temporizador global: los 30 minutos son solo la suma de los límites.
   ================================================================ */
const LEVELS=[
 {theme:0,len:260,time:150,gapP:0.55,gapMin:2,gapMax:4,spikeP:0.30,crateP:0.30,platP:0.30,
  moveP:0,icicleP:0,beltP:0,blinkP:0,energyP:0},
 {theme:1,len:285,time:170,gapP:0.62,gapMin:2,gapMax:4,spikeP:0.34,crateP:0.34,platP:0.36,
  moveP:0.10,icicleP:0,beltP:0,blinkP:0,energyP:0},
 {theme:2,len:310,time:190,gapP:0.66,gapMin:2,gapMax:5,spikeP:0.36,crateP:0.28,platP:0.38,
  moveP:0.14,icicleP:0.20,beltP:0,blinkP:0,energyP:0},
 {theme:3,len:335,time:210,gapP:0.60,gapMin:2,gapMax:4,spikeP:0.30,crateP:0.40,platP:0.36,
  moveP:0.20,icicleP:0,beltP:0.35,blinkP:0,energyP:0},
 {theme:4,len:365,time:230,gapP:0.68,gapMin:3,gapMax:5,spikeP:0.40,crateP:0.28,platP:0.40,
  moveP:0.22,icicleP:0.22,beltP:0,blinkP:0.05,energyP:0},
 {theme:5,len:395,time:250,gapP:0.72,gapMin:3,gapMax:5,spikeP:0.40,crateP:0.26,platP:0.42,
  moveP:0.28,icicleP:0.25,beltP:0,blinkP:0,energyP:0},
 {theme:6,len:425,time:270,gapP:0.75,gapMin:3,gapMax:6,spikeP:0.38,crateP:0.20,platP:0.44,
  moveP:0.30,icicleP:0,beltP:0,blinkP:0.22,energyP:0.18},
 {theme:7,len:455,time:290,gapP:0.72,gapMin:3,gapMax:5,spikeP:0.38,crateP:0.42,platP:0.42,
  moveP:0.30,icicleP:0.12,beltP:0.40,blinkP:0.18,energyP:0.14},
];

const BOT_NAMES    = ["Holly","Frosty","Jingles","Tinsel","Peppermint","Nutcracker","Ginger","Blizzard"];
const SYMBOL_CHARS = ["<>","{}","#","/*",";","&&","||","=+","[]","()"];