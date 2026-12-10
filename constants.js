"use strict";
/* ================================================================
   CONSTANTES GLOBALES
   ================================================================ */
const W = 480, H = 270;                       // resolución interna del canvas

const cv  = document.getElementById('game');
const ctx = cv.getContext('2d');
ctx.imageSmoothingEnabled = false;

const NAME_INPUT = document.getElementById('nameInput');
const ERR_MSG    = document.getElementById('errMsg');

// Mundo
const T = 32, GROUND_Y = 224, PW = 14, PH = 20;   // tile, suelo, ancho/alto jugador

// Física
const GRAV = 2100, MOVE = 235, JUMPV = 620;
const BELT_V = 95;        // velocidad que suma/resta una cinta transportadora
const DRIFT_SLOW = 0.5;   // multiplicador de velocidad dentro de un montón de nieve

// Guardado
const SAVE_KEY = "cmr_save_v1";
