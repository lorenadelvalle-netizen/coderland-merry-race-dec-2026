"use strict";
/* ================================================================
   UTILIDADES GENERALES
   ================================================================ */
const clamp=(v,a,b)=>v<a?a:(v>b?b:v);
const lerp=(a,b,t)=>a+(b-a)*t;
const rndi=(a,b)=>Math.floor(Math.random()*(b-a+1))+a;

// RNG determinista (para generar siempre el mismo nivel)
function mulberry32(seed){let a=seed>>>0;return function(){a|=0;a=a+0x6D2B79F5|0;
  let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;
  return((t^t>>>14)>>>0)/4294967296;};}

// Colisión AABB
const overlap=(a,b)=>a.x<b.x+b.w&&a.x+a.w>b.x&&a.y<b.y+b.h&&a.y+a.h>b.y;

// 83.4 -> "1:23.4"
function fmtTime(t){if(t==null)return "--:--.-";
  const m=Math.floor(t/60),s=t-m*60;return m+":"+(s<10?"0":"")+s.toFixed(1);}

// Aclara/oscurece un color "#rrggbb"
function shade(hex,amt){
  const n=parseInt(hex.slice(1),16);
  let r=(n>>16)+amt,g2=((n>>8)&255)+amt,b=(n&255)+amt;
  r=clamp(r,0,255);g2=clamp(g2,0,255);b=clamp(b,0,255);
  return "#"+((r<<16)|(g2<<8)|b).toString(16).padStart(6,"0");
}
