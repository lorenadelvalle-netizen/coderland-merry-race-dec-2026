const express = require("express");
const http = require("http");
const path = require("path");
const { Server } = require("socket.io");

const app = express();
const server = http.createServer(app);
const io = new Server(server, { pingInterval: 10000, pingTimeout: 60000 });

app.use(express.static(path.join(__dirname, "public")));

// Una sala por nivel: { players: Map(id -> {name,cfg,ready,done}), racing, timer }
const rooms = {};
// Registro global de conexiones: no depende de estar dentro de una sala.
const onlinePlayers = new Map();
const room = (lv) => (rooms[lv] ||= { players: new Map(), racing: false, timer: null, items: new Map() });

// Items compartidos (codigos "s", bolas de nieve "b", power-ups "t"): el servidor decide quien los agarra.
// Un item agarrado queda bloqueado para todos y reaparece despues de unos segundos.
const REGEN = { s: 6, b: 8, t: 12 };   // segundos hasta que reaparece
function resetItems(r) {
  for (const t of r.items.values()) clearTimeout(t);
  r.items.clear();
}

function sendMainPlayers() {
  const players = [...onlinePlayers.values()].map((p) => ({ id: p.id, name: p.name, cfg: p.cfg }));
  io.to("main").emit("main_players", players);
}

function sendLobby(lv) {
  const r = room(lv);
  io.to("lv" + lv).emit("lobby", [...r.players].map(([id, p]) => ({ id, name: p.name, cfg: p.cfg, ready: p.ready })));
}
function cancelCount(lv) {
  const r = room(lv);
  if (r.timer) { clearInterval(r.timer); r.timer = null; }
}
function checkStart(lv) {
  const r = room(lv);
  if (r.racing || r.timer || r.players.size < 1) return;
  if (![...r.players.values()].every((p) => p.ready)) return;
  let n = 3;
  io.to("lv" + lv).emit("count", n);
  r.timer = setInterval(() => {
    if (![...r.players.values()].every((p) => p.ready) || r.players.size < 1) {
      cancelCount(lv); io.to("lv" + lv).emit("count", -1); return;
    }
    n--;
    io.to("lv" + lv).emit("count", n);
    if (n <= 0) {
      cancelCount(lv);
      r.racing = true;
      resetItems(r);
      r.players.forEach((p) => (p.done = false));
      io.to("lv" + lv).emit("start");
    }
  }, 1000);
}
function leave(socket) {
  const lv = socket.data.lv;
  if (lv === undefined) return;
  const r = room(lv);
  r.players.delete(socket.id);
  socket.leave("lv" + lv);
  socket.data.lv = undefined;
  io.to("lv" + lv).emit("left", socket.id);
  if (r.players.size === 0) { cancelCount(lv); r.racing = false; resetItems(r); }
  else { if (r.racing && [...r.players.values()].every((p) => p.done)) r.racing = false; checkStart(lv); }
  sendLobby(lv);
}

io.on("connection", (socket) => {
  // Todos los jugadores pertenecen a la sala principal desde que conectan.
  // Permanecen en ella aunque entren o salgan de una sala de nivel.
  socket.join("main");
  socket.data.profile = { id: socket.id, name: "", cfg: { skin: 0, hair: 0, hairC: 0, cloth: 0 } };
  onlinePlayers.set(socket.id, socket.data.profile);
  sendMainPlayers();

  // El cliente envía/actualiza su perfil desde el menú principal.
  socket.on("register", (profile) => {
    const data = profile && typeof profile === "object" ? profile : {};
    const rawCfg = data.cfg && typeof data.cfg === "object" ? data.cfg : {};
    const toIndex = (v, max) => Number.isInteger(v) && v >= 0 && v < max ? v : 0;
    const player = {
      id: socket.id,
      name: typeof data.name === "string" ? data.name.trim().slice(0, 16) : "",
      cfg: {
        skin: toIndex(rawCfg.skin, 4),
        hair: toIndex(rawCfg.hair, 4),
        hairC: toIndex(rawCfg.hairC, 5),
        cloth: toIndex(rawCfg.cloth, 4)
      }
    };
    // Registrar tambien dentro de la sala del nivel mas avanzado desbloqueado.
    // Asi aparece como NOT READY mientras personaliza, sin abrir niveles bloqueados.
    const requestedLevel = Number.isInteger(data.level) && data.level >= 0 && data.level < 8 ? data.level : 0;
    socket.data.profile = player;
    onlinePlayers.set(socket.id, player);
    sendMainPlayers();

    const currentLevel = socket.data.lv;
    if (currentLevel !== requestedLevel) {
      // SIEMPRE registrar al jugador en la sala de su nivel, aunque venga de
      // otra sala o la carrera ya este en curso: entra como NOT READY.
      leave(socket);
      const targetRoom = room(requestedLevel);
      socket.data.lv = requestedLevel;
      socket.join("lv" + requestedLevel);
      targetRoom.players.set(socket.id, { name: player.name, cfg: player.cfg, ready: false, done: false });
      sendLobby(requestedLevel);
    } else {
      // Ya esta en esa sala: actualizar sus datos; y si por algun motivo no
      // estaba en el mapa de jugadores, reinsertarlo como NOT READY.
      const targetRoom = room(currentLevel);
      const currentPlayer = targetRoom.players.get(socket.id);
      if (currentPlayer) {
        currentPlayer.name = player.name;
        currentPlayer.cfg = player.cfg;
      } else {
        targetRoom.players.set(socket.id, { name: player.name, cfg: player.cfg, ready: false, done: false });
      }
      sendLobby(currentLevel);
    }
    socket.emit("registered", { ok: true, level: requestedLevel });
  });

  socket.on("join", ({ name, cfg, level }) => {
    leave(socket);
    const r = room(level);
    if (r.racing) return socket.emit("busy");
    socket.data.lv = level;
    socket.join("lv" + level);
    r.players.set(socket.id, { name, cfg, ready: false, done: false });
    sendLobby(level);
  });
  socket.on("ready", (v) => {
    const lv = socket.data.lv; if (lv === undefined) return;
    const p = room(lv).players.get(socket.id); if (!p) return;
    p.ready = !!v;
    sendLobby(lv);
    checkStart(lv);
  });
  socket.on("pos", (d) => {
    const lv = socket.data.lv; if (lv === undefined) return;
    socket.volatile.to("lv" + lv).emit("pos", { id: socket.id, ...d });
  });
  socket.on("grab", (d, ack) => {
    if (typeof ack !== "function") return;
    const lv = socket.data.lv;
    if (lv === undefined || !d) return ack(false);
    const r = room(lv);
    const { k, i } = d;
    if (!r.racing || !Object.prototype.hasOwnProperty.call(REGEN, k) || !Number.isInteger(i) || i < 0 || i > 5000) return ack(false);
    const key = k + i;
    if (r.items.has(key)) return ack(false);          // otro jugador ya lo agarro
    r.items.set(key, setTimeout(() => {
      r.items.delete(key);
      io.to("lv" + lv).emit("regen", { k, i });       // reaparece para todos
    }, REGEN[k] * 1000));
    socket.to("lv" + lv).emit("taken", { k, i });     // desaparece para los demas
    ack(true);
  });
  socket.on("ball", (d) => {   // bola de nieve lanzada: la ven los demas jugadores
    const lv = socket.data.lv; if (lv === undefined || !room(lv).racing || !d) return;
    if (![d.x, d.y, d.vx, d.vy].every(Number.isFinite)) return;
    socket.to("lv" + lv).emit("ball", { x: d.x, y: d.y, vx: d.vx, vy: d.vy });
  });
  socket.on("fx", (d) => {     // power-up "frenar rivales"
    const lv = socket.data.lv; if (lv === undefined || !room(lv).racing || !d || d.t !== "slow") return;
    socket.to("lv" + lv).emit("fx", { id: socket.id, t: "slow" });
  });
  socket.on("finish", (d) => {
    const lv = socket.data.lv; if (lv === undefined) return;
    socket.to("lv" + lv).emit("finish", { id: socket.id, time: d.time });
  });
  socket.on("done", () => {
    const lv = socket.data.lv; if (lv === undefined) return;
    const r = room(lv), p = r.players.get(socket.id);
    if (p) { p.done = true; p.ready = false; }
    if ([...r.players.values()].every((x) => x.done)) r.racing = false;
    sendLobby(lv);
  });
  socket.on("leave", () => leave(socket));
  socket.on("disconnect", () => {
    onlinePlayers.delete(socket.id);
    leave(socket);
    sendMainPlayers();
  });
});

const PORT = process.env.PORT || 3000;
server.listen(PORT, () => console.log("Coderland Merry Race en http://localhost:" + PORT));
