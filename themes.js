"use strict";
/* ================================================================
   TEMAS VISUALES DE CADA MUNDO + OPCIONES DE PERSONALIZACIÓN
   ================================================================ */
const SKINS       = ["#f2c19a","#d9a06b","#a9713e","#7c4a24"];
const HAIRSTYLES  = ["SHORT","LONG","CURLY","BALD"];
const HAIRC       = ["#f7d54d","#7a4a2b","#26221f","#c0392b","#e8e8e8"];
const HAIRC_NAMES = ["BLONDE","BROWN","BLACK","RED","WHITE"];
const CLOTHS      = ["#d43a3a","#2f9e44","#2f6fd4","#8e44ad"];
const CLOTH_NAMES = ["RED","GREEN","BLUE","PURPLE"];

const THEMES = [
 {name:"SNOWY FOREST",diff:1,skyTop:"#0d1b3e",skyBot:"#3b6db3",ground:"#eef4fb",groundD:"#c9d8ea",
  plat:"#ffffff",platD:"#b9cde0",haz:"#bcd7ee",acc:"#2f9e44",acc2:"#ffd24d",
  weather:"snow",decor:"forest"},
 {name:"CANDY VILLAGE",diff:2,skyTop:"#5a2a52",skyBot:"#e88bb4",ground:"#fff3f7",groundD:"#e8c9d8",
  plat:"#ffffff",platD:"#f0b8cd",haz:"#d43a3a",acc:"#d43a3a",acc2:"#7a4a2b",
  weather:"snow",decor:"candy"},
 {name:"FROZEN LAKE",diff:3,skyTop:"#082338",skyBot:"#2e7ea6",ground:"#bde8f5",groundD:"#7fc4de",
  plat:"#d8f4fc",platD:"#8fd4ea",haz:"#e8fbff",acc:"#e8fbff",acc2:"#ffd24d",
  weather:"snow",decor:"lake"},
 {name:"TOY FACTORY",diff:4,skyTop:"#241226",skyBot:"#5c2f3d",ground:"#8a6a4a",groundD:"#5f4630",
  plat:"#c9a06b",platD:"#8a6a4a",haz:"#e8b830",acc:"#d43a3a",acc2:"#2f6fd4",
  weather:"spark",decor:"factory"},
 {name:"FROZEN KINGDOM",diff:5,skyTop:"#101c3a",skyBot:"#4a5fa8",ground:"#cfe6f7",groundD:"#93b4d4",
  plat:"#e2f2fc",platD:"#a9c8e2",haz:"#f2fbff",acc:"#9fd8ff",acc2:"#c9a0ff",
  weather:"snow",decor:"castle"},
 {name:"NORTH POLE MTS",diff:6,skyTop:"#0a1026",skyBot:"#33507e",ground:"#e8eef7",groundD:"#aebfd6",
  plat:"#f4f7fc",platD:"#b9c6da",haz:"#cfe2f2",acc:"#dfe9f5",acc2:"#8fb8dd",
  weather:"snowstorm",decor:"mountain"},
 {name:"AURORA SKY",diff:7,skyTop:"#070a1e",skyBot:"#1c2f57",ground:"#3a2d5e",groundD:"#241a40",
  plat:"#5a4a8a",platD:"#382a5e",haz:"#7de8d0",acc:"#54e8a8",acc2:"#c980ff",
  weather:"stars",decor:"aurora"},
 {name:"SANTA'S WORKSHOP",diff:8,skyTop:"#2a0f14",skyBot:"#6e2430",ground:"#9a6a3a",groundD:"#6b4525",
  plat:"#c98d4d",platD:"#8a5a30",haz:"#e8b830",acc:"#d43a3a",acc2:"#ffd24d",
  weather:"spark",decor:"workshop"},
];

// Opciones del editor de elfo (pantalla "CREATE YOUR ELF")
const CUST_OPTS = [
 {key:"skin", label:"SKIN TONE", n:4, names:["FAIR","TAN","BROWN","DARK"], cols:SKINS},
 {key:"hair", label:"HAIRSTYLE", n:4, names:HAIRSTYLES},
 {key:"hairC",label:"HAIR COLOR",n:5, names:HAIRC_NAMES, cols:HAIRC},
 {key:"cloth",label:"CLOTHING",  n:4, names:CLOTH_NAMES, cols:CLOTHS},
];
