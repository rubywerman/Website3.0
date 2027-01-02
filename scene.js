// Moves the fog, boats and water over the Pac Heights scene, and
// keeps its light on the visitor's clock. The taskbar clock opens a dial to change it.
// Everything lands on whole pixels of the 480 x 300 picture, a few times a second.
(() => {
const SPEED = .45;    // how lively the water, boats and fog are
const SHIP_EVERY = 420;   // seconds between container ships
const asked = (word) => new RegExp(`[?&]${word}`).test(location.search);          // ?ship starts with one in view
const START = asked("ship") ? 105 : 0;
const FPS = 12;
// How each light treats the lamps: glow width and height, strength, opacity, then
// the same for the pool on the ground, and last how dark it is.
const LAMPS = {
  morning: [16, 14, 0, 0, 14, 4, 0, 0, 0], day: [16, 14, 0, 0, 14, 4, 0, 0, 0], golden: [14, 12, .6, .3, 12, 4, .5, .15, 0],
  dusk: [17, 15, .85, .5, 15, 4, .7, .3, .3], blue: [18, 16, .8, .4, 16, 5, .7, .28, .8], night: [18, 16, .75, .34, 16, 5, .7, .24, 1],
};
const blend = (a, b, m) => {
  if (typeof a === "number") return a + (b - a) * m;
  if (typeof a === "string") return "#" + [1, 3, 5].map((i) => Math.round(blend(parseInt(a.slice(i, i + 2), 16), parseInt(b.slice(i, i + 2), 16), m)).toString(16).padStart(2, "0")).join("");
  return Array.isArray(a) ? a.map((v, i) => blend(v, b[i], m)) : Object.fromEntries(Object.keys(a).map((k) => [k, blend(a[k], b[k], m)]));
};
let C, lamp, dark;    // the colors, lamps and darkness of this moment

const canvas = document.getElementById("scene");
const g = canvas.getContext("2d");
const W = 480, SEA = 150;
const still = matchMedia("(prefers-reduced-motion: reduce)");
const load = (src) => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = src; });
const box = (c, x, y, w, h) => { g.fillStyle = c; g.fillRect(x, y, w, h); };
const hash = (n) => { const s = Math.sin(n * 127.1) * 43758.5453; return s - Math.floor(s); };
const noise = (x, seed) => { const i = Math.floor(x), f = x - i, k = f * f * (3 - 2 * f); return hash(i + seed) * (1 - k) + hash(i + 1 + seed) * k; };
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

// x, waterline, sail height, pixels per second (minus sails left)
const BOATS = [
  [232, 177, 4, .5], [262, 180, 5, -.7], [304, 176, 3, .35], [352, 178, 4, .6],
  [388, 181, 5, -.8], [216, 180, 4, .7], [462, 176, 3, -.4], [60, 178, 4, .55], [130, 181, 5, -.75],
];
const FERRY = [318, 178, 1.8];
const around = (x, pad) => ((x + pad) % (W + 2 * pad) + W + 2 * pad) % (W + 2 * pad) - pad;

function boat([x0, y0, s, v], n, t) {
  const x = Math.round(around(x0 + v * t, 14)), d = v < 0 ? -1 : 1;
  const y = y0 + (Math.sin(t * .9 + n * 2.1) > .8 ? 1 : 0);
  for (let j = 0; j < s; j++) {
    const a = (j >> 1) + 1, b = Math.floor(j / 3) + 1;
    box(C.sail, d > 0 ? x - a : x + 1, y - s + j, a, 1);
    box(C.jib, d > 0 ? x + 1 : x - b, y - s + j, b, 1);
  }
  box(C.hull, x - (s >> 1), y, s + 1, 1);
}
function ferry(t) {
  const x = Math.round(around(FERRY[0] + FERRY[2] * t, 40)), y = FERRY[1];
  for (let i = 0; i < 5; i++) if ((i + Math.floor(t * 2)) % 3) box(C.glint[0], x - 3 - i * 3, y, 2, 1);
  box(C.sail, x, y - 2, 11, 2); box(C.deck, x + 2, y - 4, 7, 2); box(C.hull, x + 1, y, 9, 1);
  if (dark > .6) for (let i = 3; i < 9; i += 2) box("#ffd98a", x + i, y - 3, 1, 1);
}
function glints(t) {
  for (let i = 0; i < 44; i++) {
    const beat = t * .35 + hash(i) * 9, turn = Math.floor(beat);
    if (beat - turn > .42) continue;             // most are dark at any moment
    const y = SEA + 7 + Math.floor(hash(i * 3 + turn * 17) * 30);
    const x = Math.floor(hash(i * 7 + turn * 31) * W);
    if (x > 105 && x < 300 && y < 184) continue;  // calm water where the text sits
    box(C.glint[0], x, y, 2 + ((y - SEA) >> 3), 1);
  }
}
const TOWERS = [[92, 2, 118], [146, 1, 128]];   // x, half width, top
function fog(t) {
  for (let x = 0; x < 250; x++) {
    const edge = Math.min(1, (250 - x) / 100);
    const swell = .62 * noise(x / 24 - t * .055, 50) + .38 * noise(x / 8 - t * .1, 90);
    const breath = .8 + .1 * Math.sin(t * .09);
    const top = Math.round(SEA + 1 - 13 * C.fogginess * swell * edge * breath);
    const end = Math.round(SEA + 2 + 5 * noise(x / 19 - t * .04, 60) * edge);
    const tower = TOWERS.some(([c, w]) => x >= c - w && x <= c + w);
    for (let y = top; y < end; y++) {
      if (tower && y < SEA - 3) continue;
      const v = 1 - (y - top) / Math.max(4, end - top) * .8;
      const k = Math.floor(v * 3 + (BAYER[(y % 4) * 4 + x % 4] + .5) / 16);
      box(C.fog[Math.max(0, Math.min(3, k))], x, y, 1, 1);
    }
  }
}

// A container ship far out on the bay, bow to the right, drawn once for each light.
// Each letter is one container, bottom to top: green, pink, blue, cream, and R for ruby.
const LOAD = ["CGB", "GRG", "PGC", "BGG", "GCR", "GBG", "RG", "C"];
let shipNow = null;      // redrawn whenever the light changes
function buildShip() {
  const S = C.ship, c = document.createElement("canvas"), k = c.getContext("2d");
  c.width = 52; c.height = 12;
  const r = (col, x, y, w, h) => { k.fillStyle = col; k.fillRect(x, y, w, h); };
  r(S.greenLo, 0, 8, 51, 1); r(S.greenLo, 46, 7, 6, 1); r(S.greenLo, 1, 9, 48, 1); r(S.greenLo, 1, 10, 47, 1); r(S.keel, 2, 11, 45, 1);
  r(S.green, 3, 4, 2, 4);                                                    // funnel
  r(S.white, 6, 2, 4, 6); r(S.shade, 9, 2, 1, 6); r(S.dark, 7, 0, 1, 2);     // bridge
  r(blend(S.dark, "#e8c083", Math.min(1, dark * 1.6)), 6, 3, 3, 1);
  const paint = { G: [S.green, S.greenHi], P: [S.pink, S.white], B: [S.blue, S.shade], C: [S.cream, S.white], R: [S.red, S.redHi] };
  LOAD.forEach((stack, n) => [...stack].forEach((kind, level) => {
    const x = 11 + n * 4 + (n > 3 ? 1 : 0), y = 6 - level * 2;
    r(paint[kind][0], x, y, 4, 2); r(paint[kind][1], x, y, kind === "R" ? 1 : 4, 1);
    if (kind === "R") r(paint[kind][1], x + 2, y, 1, 1);                     // two tiny rubies
  }));
  return c;
}
function ship() {
  const since = clock - 12;                         // the first one sails in soon after you arrive
  if (since < 0) return;
  const x = Math.round(since % SHIP_EVERY * 3 - 56), y = 149;
  if (x > W) return;
  g.drawImage(shipNow ??= buildShip(), x, y);
  for (let i = 0; i < 5; i++) if ((i + Math.floor(clock)) % 3) box(C.glint[1], x - 2 - i * 3, y + 11, 2, 1);   // wake
}

// A dithered halo: pixels thin out with distance, so it glows without any blur.
function halo(cx, cy, rx, ry, power, color, alpha) {
  g.globalAlpha = alpha;
  for (let y = Math.floor(cy - ry); y <= cy + ry; y++) for (let x = Math.floor(cx - rx); x <= cx + rx; x++) {
    const d = Math.hypot((x + .5 - cx) / rx, (y + .5 - cy) / ry);
    if (d < 1 && (1 - d) ** 1.5 * power * 16 > BAYER[(y & 3) * 4 + (x & 3)] + .5) box(color, x, y, 1, 1);
  }
  g.globalAlpha = 1;
}
function lights(t) {
  const [rx, ry, power, alpha, gx, gy, gpower, galpha] = lamp;
  if (alpha > .02) [217, 285].forEach((x, i) => {
    const breath = 1 + .025 * Math.sin(t * 1.1 + i * 2), on = Math.min(1, alpha * 2);
    halo(x, 222.5, rx * breath, ry * breath, power, "#ffd98a", alpha);
    halo(x, 222.5, 8, 8, 1.2, "#fff0bd", .5 * on);
    halo(x, 270, gx, gy, gpower, "#ffd98a", galpha);
    g.globalAlpha = on; box("#fffbe8", x - 3, 219, 6, 6); g.globalAlpha = 1;
  });
  if (dark < .6) return;
  if (t % 5 < .5) { halo(417, 138, 15, 9, 1.4, "#fff4cf", .7); box("#fffbe8", 416, 137, 2, 2); }   // Alcatraz lighthouse
  if (t % 3 < 1.5) TOWERS.forEach(([x, w, y]) => box("#ff6b6b", x, y - 1, 1, 1));                  // bridge beacons
}

// ---------- the light ----------
const sets = {}, ready = {};
const pictures = (time) => sets[time] ??= Promise.all([load(`images/back-${time}.png`), load(`images/front-${time}.png`)]).then((set) => ready[time] = set);
const layer = () => Object.assign(document.createElement("canvas"), { width: W, height: 300 });
const backdrop = layer(), foreground = layer();
let hour = ASKED ?? hourNow(), goal = hour, picked = ASKED !== undefined;   // the hour on show, and the one it is gliding to
let shown = "", t = 0, last = 0;
let clock = START;

// The bay is a shade deeper than it was painted, so white text reads on it: color and strength per light.
const DEEP = { morning: ["#4a68b4", .74], day: ["#2763b4", .7], golden: ["#565a9e", .76], dusk: ["#4f5cb4", .7], blue: ["#39407f", .25], night: ["#23285f", .2] };
function deepen(k, [color, strength]) {
  k.fillStyle = color; k.globalAlpha = strength;
  for (let y = SEA; y < 190; y++) for (let x = 0; x < W; x++) {            // dithers in from the far shore, and clears Alcatraz
    if ((y - SEA + 1 - (x > 406 && x < 455 ? 6 : 0)) / 5 * 16 > BAYER[(y & 3) * 4 + (x & 3)]) k.fillRect(x, y, 1, 1);
  }
  k.globalAlpha = 1;
}

// Mixes the two nearest lights into one. False while a picture is still loading.
function setLight() {
  const { from, to, mix } = lightAt(hour), m = Math.round(mix * 48) / 48, key = `${from} ${to} ${m}`;
  if (key === shown) return true;
  const a = ready[from], b = ready[to];
  if (!a || !b) { [from, to].forEach((time) => pictures(time).then(() => still.matches && draw(), () => {})); return false; }
  [backdrop, foreground].forEach((c, i) => {
    const k = c.getContext("2d");
    k.clearRect(0, 0, W, 300);
    k.drawImage(a[i], 0, 0);
    if (m) { k.globalAlpha = m; k.drawImage(b[i], 0, 0); k.globalAlpha = 1; }
    if (!i) deepen(k, blend(DEEP[from], DEEP[to], m));
  });
  C = blend(SCENE_COLORS[from], SCENE_COLORS[to], m);
  lamp = blend(LAMPS[from], LAMPS[to], m); dark = lamp[8];
  shipNow = null;
  shown = key;
  document.body.dataset.time = nearest({ from, to, mix });
  return true;
}
function draw() {
  if (!setLight() && !shown) { canvas.hidden = true; return; }     // the still picture is underneath
  canvas.hidden = false;
  g.drawImage(backdrop, 0, 0);
  glints(t);
  ship();                       // farther out than the sailboats, nearer than Alcatraz
  BOATS.forEach((b, n) => boat(b, n, t));
  ferry(t);
  g.drawImage(foreground, 0, 0);
  fog(t);
  lights(t);
}
function frame(now) {
  if (still.matches) return;
  const dt = Math.min(.25, (now - last) / 1000);     // no jump after the tab was hidden
  let gap = ((goal - hour + 36) % 24) - 12;          // glide the short way round the clock
  const gliding = Math.abs(gap) > .002;
  if (gliding || now - last >= 1000 / FPS) {
    if (gliding) {
      const reach = Math.max(.3, Math.abs(gap) * (dragging ? 14 : 2.2)) * dt;
      hour = Math.abs(gap) <= reach ? goal : (hour + Math.sign(gap) * reach + 24) % 24;
      drawDial();
    }
    t += dt * SPEED; clock += dt;
    last = now;
    draw();
  }
  requestAnimationFrame(frame);
}

// ---------- the dial ----------
const $ = (id) => document.getElementById(id);
const dial = $("dial"), ring = $("ring"), button = $("light");
const SIZE = 92, MID = SIZE / 2, INNER = 33, OUTER = 44;
const face = document.createElement("canvas");
let dragging = false;

const moodAt = (h) => {
  const { rise, set } = sun;
  return [[rise - 1.3, "night"], [rise - .4, "first light"], [rise + .5, "sunrise"], [rise + 3, "morning"], [set - 1.6, "midday"],
          [set - .35, "golden hour"], [set + .3, "sunset"], [set + 1.1, "blue hour"], [25, "night"]].find(([until]) => h < until)[1];
};
const clockFace = (h) => { const m = Math.round(h * 60) % 1440; return `${Math.floor(m / 60) % 12 || 12}:${String(m % 60).padStart(2, "0")} ${m < 720 ? "am" : "pm"}`; };
const SUN = ["......o......", ".o....o....o.", "..o.......o..", "....#####....", "...#######...", "...#######...", "oo.#######.oo", "...#######...", "...#######...", "....#####....", "..o.......o..", ".o....o....o.", "......o......"];
const MOON = [".............", ".............", "......###....", "....####.....", "...####......", "...###.......", "...###.......", "...####......", "....####..##.", "....########.", "......####...", ".............", "............."];
const isDay = (h) => h >= sun.rise - .3 && h < sun.set + .3;
function sprite(k, h, x, y, edge) {
  const rows = isDay(h) ? SUN : MOON, fill = isDay(h) ? "#ffc94d" : "#fff4d6";
  const solid = (i, j) => (rows[j]?.[i] ?? ".") !== ".";
  for (let j = -1; j < 14; j++) for (let i = -1; i < 14; i++) {
    if (solid(i, j)) k.fillStyle = rows[j][i] === "o" && !edge ? "#e79a2e" : fill;
    else if (edge && (solid(i - 1, j) || solid(i + 1, j) || solid(i, j - 1) || solid(i, j + 1))) k.fillStyle = "#2a2653";
    else continue;
    k.fillRect(x + i, y + j, 1, 1);
  }
}
function paintFace() {                 // the ring wears the sky of every hour
  face.width = face.height = SIZE;
  const k = face.getContext("2d");
  const skies = Array.from({ length: 192 }, (_, i) => { const { from, to, mix } = lightAt(i / 8); return blend(SCENE_COLORS[from].sky, SCENE_COLORS[to].sky, mix); });
  for (let y = 0; y < SIZE; y++) for (let x = 0; x < SIZE; x++) {
    const dx = x + .5 - MID, dy = y + .5 - MID, d = Math.hypot(dx, dy);
    if (d > OUTER + 1 || d < INNER - 1) continue;
    const h = (Math.atan2(dx, -dy) / Math.PI * 12 + 36) % 24;
    const deep = Math.floor((OUTER - d) / (OUTER - INNER) * 3 + (BAYER[(y & 3) * 4 + (x & 3)] + .5) / 16);
    k.fillStyle = d > OUTER || d < INNER ? "#2a2653" : skies[Math.floor(h * 8) % 192][Math.max(0, Math.min(3, deep))];
    k.fillRect(x, y, 1, 1);
  }
}
function drawDial() {
  const small = button.querySelector("canvas").getContext("2d");
  small.clearRect(0, 0, 13, 13);
  sprite(small, hour, 0, 0);
  if (!isDay(hour)) { small.globalCompositeOperation = "source-in"; small.fillStyle = "#2a2653"; small.fillRect(0, 0, 13, 13); small.globalCompositeOperation = "source-over"; }
  if (dial.hidden) return;
  const k = ring.querySelector("canvas").getContext("2d"), angle = (hour - 12) / 12 * Math.PI, r = (INNER + OUTER) / 2;
  k.clearRect(0, 0, SIZE, SIZE);
  k.drawImage(face, 0, 0);
  sprite(k, hour, Math.round(MID + Math.sin(angle) * r - 6.5), Math.round(MID - Math.cos(angle) * r - 6.5), true);
  $("mood").textContent = moodAt(hour);
  $("hour").textContent = clockFace(hour);
  $("now").disabled = !picked;
  ring.setAttribute("aria-valuenow", goal.toFixed(2));
  ring.setAttribute("aria-valuetext", `${clockFace(goal)}, ${moodAt(goal)}`);
}
function go(h, chosen = true) {
  goal = (h + 24) % 24; picked = chosen;
  if (still.matches) { hour = goal; draw(); }
  drawDial();
}
function open(yes) {
  dial.hidden = !yes;
  button.setAttribute("aria-expanded", yes);
  if (!yes) return;
  if (!face.width || face.width !== SIZE) paintFace();
  Object.keys(LAMPS).forEach((time) => pictures(time).catch(() => {}));       // so a quick spin never waits
  drawDial();
}
const point = (e) => { const b = ring.getBoundingClientRect(); go((Math.atan2(e.clientX - b.left - b.width / 2, b.top + b.height / 2 - e.clientY) / Math.PI * 12 + 36) % 24); };
ring.onpointerdown = (e) => { ring.setPointerCapture(e.pointerId); point(e); };
ring.onpointermove = (e) => { if (ring.hasPointerCapture(e.pointerId)) { dragging = true; point(e); } };
ring.onlostpointercapture = () => { dragging = false; };
ring.onkeydown = (e) => {
  const step = { ArrowRight: .25, ArrowUp: .25, ArrowLeft: -.25, ArrowDown: -.25, PageUp: 2, PageDown: -2 }[e.key];
  if (step) go(goal + step); else if (e.key === "Home") go(0); else if (e.key === "End") go(23.75); else return;
  e.preventDefault();
};
$("now").onclick = () => { go(hourNow(), false); ring.focus({ focusVisible: false }); };
button.onclick = () => open(dial.hidden);
addEventListener("pointerdown", (e) => { if (!dial.hidden && !e.target.closest(".sky")) open(false); });
addEventListener("keydown", (e) => { if (e.key === "Escape" && !dial.hidden) { open(false); button.focus(); e.stopPropagation(); } }, true);
setInterval(() => {
  if (setDay()) paintFace();                // a new day, with its own sunrise
  if (!picked) go(hourNow(), false);
}, 30000);

drawDial();
draw();
requestAnimationFrame(frame);
still.addEventListener("change", () => { draw(); requestAnimationFrame(frame); });
})();
