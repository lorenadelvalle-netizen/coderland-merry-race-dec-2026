# Coderland Merry Race

```
coderland-merry-race/
├─ index.js              <- TU servidor actual (express + socket.io). No tocado.
├─ package.json
└─ public/               <- cliente (express.static('public'))
   ├─ index.html         <- orden de carga de scripts
   ├─ css/style.css
   └─ js/
      ├─ config/    constants · themes · levels
      ├─ core/      utils · save · audio · music · input · font · screens
      ├─ art/       primitives · background · elf · world · town · ui   <- AQUÍ mejoras el arte
      ├─ game/      levelGen · physics · player · snowballs · bots · race
      ├─ screens/   name · custom · levels · lobby · raceView · results
      ├─ net/       network
      └─ main.js    bucle + arranque (siempre el último)
```

Todos los archivos comparten scope global (scripts clásicos): el orden en `index.html` importa.
Tu `index.js` debe servir la carpeta: `app.use(express.static(path.join(__dirname, 'public')))`.

## Música
`js/core/music.js` es un secuenciador procedural (WebAudio, sin archivos de audio).
Cada pista del objeto `TRACKS` es solo datos: tempo, tonalidad, acordes, melodía y capas.
- Menús: `title` (usuario/elfo) · `worlds` (selección) · `lobby` · `win` / `lose` (resultados)
- Niveles: `lvl0`…`lvl7`, una vibra por mundo (índice = `theme` en `levels.js`)
- Intensidad en carrera: 0 cuenta atrás / ya terminaste · 1 normal · 2 recta final (último 18%)
- Teclas: **M** silencia todo · **N** solo música (también hay icono abajo a la derecha); se guarda en localStorage
- Pausa: la música se apaga con filtro; pestaña oculta: se suspende
Para añadir/editar una pista: copia una entrada de `TRACKS`; las melodías son 16 caracteres por compás.

## Ajustes e idiomas
- `js/core/i18n.js`: diccionario EN/ES. En el código usa `tr("TEXTO EN INGLÉS")`; para añadir una traducción agrega la línea al objeto `ES`.
- `js/screens/settings.js`: pantalla AJUSTES (idioma + volumen de música). Botón en inicio, selección de mundo y pausa.
- El idioma (`SAVE.lang`) y el volumen (`SAVE.vol`) se guardan en localStorage.

## Niveles, obstaculos e items (v6)
- Largo de los mapas: `len` (en tiles) en `js/config/levels.js` (260 a 455). Tiempo limite de carrera: 260 s (`race.js`).
- `levelGen.js`: cada patron registra "anclas" (puntos de la ruta real del jugador). Codigos, bolas de nieve y power-ups
  se colocan SOLO sobre anclas y separados (codigos ~10 tiles, bolas ~34, power-ups ~46; nunca pegados a pinchos).
- Obstaculos que DANAN (reinician el nivel): pinchos, orbes de energia, carambanos. Con escudo se evitan.
- Obstaculos que FRENAN: nieve pesada (`drifts`, velocidad x`DRIFT_SLOW`) y cintas transportadoras (+/-`BELT_V`), en `constants.js`.
- Items compartidos online: el servidor decide quien agarra cada uno y reaparece (`REGEN` en `index.js`).
- Online tambien viajan las bolas de nieve (`ball`) y el power-up de frenar rivales (`fx`).
