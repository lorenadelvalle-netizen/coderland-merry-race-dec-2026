"use strict";
/* ================================================================
   GUARDADO PERSISTENTE (localStorage)
   ================================================================ */
let SAVE={name:"",skin:0,hair:0,hairC:0,cloth:0,unlocked:1,done:[],passed:[]};
try{const s=localStorage.getItem(SAVE_KEY);if(s){const p=JSON.parse(s);
  Object.assign(SAVE,p);}}catch(e){}
/* passed = niveles ya jugados/cerrados (aunque acaben en DNF); se migra desde done. */
if(!Array.isArray(SAVE.done))SAVE.done=[];
SAVE.passed=Array.from(new Set([...(Array.isArray(SAVE.passed)?SAVE.passed:[]),...SAVE.done]));
function persist(){try{localStorage.setItem(SAVE_KEY,JSON.stringify(SAVE));}catch(e){}}
