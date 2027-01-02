// The bank of fog the text sits on. It rolls in from the left, through the Golden Gate, and settles
// around each line of words. Drawn in the scene's own pixels: one canvas pixel is one pixel of the view.
(() => {
const body = document.body, says = document.getElementById("says"), scene = document.getElementById("scene");
const still = matchMedia("(prefers-reduced-motion: reduce)");
const mist = Object.assign(document.createElement("canvas"), { className: "mist" }), g = mist.getContext("2d");
mist.setAttribute("aria-hidden", "true");
scene.after(mist);

const SHADES = {        // edge to middle
  morning: ["#dcdcec", "#efe6ea", "#fbf0e6"], day: ["#c9dbf0", "#dfeaf6", "#f0f6fb"], golden: ["#f6d0aa", "#ffe2b8", "#fff2d8"],
  dusk: ["#ecc8e0", "#fbdbe0", "#fff1ec"], blue: ["#8f8fc2", "#b0a4c9", "#cfbccf"], night: ["#3c4088", "#464897", "#51549a"] };
const RGB = Object.fromEntries(Object.entries(SHADES).map(([k, list]) => [k, list.map((c) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16)))]));
const ROLL = 2600, GAP = 260, SHIFT = 900;      // ms: the first roll in, the wait between lines, and a later line joining
const MX = 64, MY = 18;                          // loose fog around the words
const B = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((n) => (n + .5) / 16);
const rnd = (x, y) => { const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return s - Math.floor(s); };
const ease = (t) => t * t * (3 - 2 * t), clamp = (v) => Math.max(0, Math.min(1, v));
function noise(x, y) {
  const i = Math.floor(x), j = Math.floor(y), u = ease(x - i), v = ease(y - j);
  return (rnd(i, j) * (1 - u) + rnd(i + 1, j) * u) * (1 - v) + (rnd(i, j + 1) * (1 - u) + rnd(i + 1, j + 1) * u) * v;
}

let banks = [], away = false, ink = null, last = 0, px = 0;
// Where the words are now, line by line, in the scene's pixels. Each line gets a bank of fog.
function settle() {
  px = scene.offsetWidth / 480;
  if (!px) return;
  const rows = new Map(), now = performance.now();
  for (const w of says.querySelectorAll("p span")) {
    const y = w.offsetTop, h = w.offsetHeight, row = rows.get(y) ?? { y: (y + h / 2) / px, l: Infinity, r: 0, h: h / px };
    row.l = Math.min(row.l, w.offsetLeft / px); row.r = Math.max(row.r, (w.offsetLeft + w.offsetWidth) / px);
    rows.set(y, row);
  }
  const lines = body.classList.contains("mapped") ? [] : [...rows.values()], wide = Math.max(...lines.map((r) => r.r));
  if (!lines.length) { banks = []; away = body.classList.contains("mapped"); return; }        // off to the map: it rolls in again on the way back
  const fresh = !banks.length, land = fresh && away ? 600 : 0;      // let the view land first
  away = false;
  lines.forEach((line, n) => {
    const to = { y: line.y, l: line.l - 3, r: Math.max(line.r, wide * .7) + 3, up: line.h * .52 };
    const old = banks.find((b) => b.n === n);
    if (old) { old.to = to; old.going = 0; return; }
    banks.push({ n, to, ...to, soft: 7, tl: 26 + rnd(n, 1) * 26, tr: 26 + rnd(n, 2) * 30, born: now + land + (fresh ? [GAP, 0, GAP * 2, GAP * 1.5][n % 4] : 0), lasts: fresh ? ROLL : SHIFT, going: 0 });
  });
  // thin loose streaks above and below
  const first = lines[0], end = lines.at(-1);
  [[20, .5, first.y - first.h, 50, 40], [wide * .35, .85, end.y + end.h / 2 + 3, 50, 46]].forEach(([l, r, y, tl, tr], i) => {
    const n = `streak${i}`, to = { y, l, r: wide * r, up: 1 }, old = banks.find((b) => b.n === n);
    if (old) old.to = to;
    else banks.push({ n, to, ...to, soft: 4, tl, tr, born: now + land + GAP * (1 + i * 2), lasts: ROLL * 1.2, going: 0 });
  });
  for (const b of banks) if (typeof b.n === "number" && b.n >= lines.length) b.going ||= now;     // a line that's gone thins out
  draw();
}

function draw() {
  const now = performance.now(), dt = Math.min(200, now - last), quiet = still.matches;
  last = now;
  if (!px || !banks.length) return;
  banks = banks.filter((b) => !b.going || !quiet && now - b.going < 600);
  const left = Math.ceil(says.offsetLeft / px) + 2;      // the canvas starts at the edge of the window
  const sunk = quiet ? 1 : 1 - Math.exp(-dt / 180), s = quiet ? 0 : now / 1000 * .1;
  const stop = ((window.fogStop ?? Infinity) - says.offsetLeft) / px + left;          // the iPhone's edge, when it stands beside the words
  const roof = ((window.fogRoof ?? -Infinity) - says.offsetTop) / px + MY;            // the plane's lane, on the filters page
  const shapes = banks.map((b, i) => {
    for (const k of ["y", "l", "r", "up"]) b[k] += (b.to[k] - b[k]) * sunk;
    const far = quiet ? 0 : (1 - clamp((now - b.born) / b.lasts)) ** 3;             // fast at first, then it drifts to a stop
    const sway = quiet ? 0 : Math.sin(s * 1.3 + i * 2.1) * 4, back = far * (b.r + b.tr + left + 20);
    const r = Math.min(b.r + left - back, stop - 5);
    return { y: b.y + MY, l: b.l + left - back, r, up: b.up, tl: b.tl + sway + far * 60, tr: Math.min(b.tr - sway + far * 30, stop - r), soft: b.soft + far * 3, back, thin: b.going ? (now - b.going) / 600 : 0 };
  });
  const w = Math.ceil(Math.max(...banks.map((b) => Math.max(b.r, b.to.r))) + left + MX), h = Math.ceil(Math.max(...banks.map((b) => Math.max(b.y, b.to.y))) + MY * 2);
  if (mist.width !== w || mist.height !== h) { mist.width = w; mist.height = h; }
  Object.assign(mist.style, { width: `${w * px}px`, height: `${h * px}px`, left: `${says.offsetLeft - left * px}px`, top: `${says.offsetTop - MY * px}px` });
  const aim = RGB[body.dataset.time];
  ink = ink ? ink.map((c, i) => c.map((v, k) => v + (aim[i][k] - v) * sunk)) : aim;
  const colors = ink.map(([r, gr, b]) => (255 << 24 | Math.round(b) << 16 | Math.round(gr) << 8 | Math.round(r)) >>> 0);
  const shot = g.createImageData(w, h), paint = new Uint32Array(shot.data.buffer);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    let d = 0, back = 0;
    for (const b of shapes) {
      const ox = x < b.l ? (b.l - x) / b.tl : x > b.r ? (x - b.r) / b.tr : 0;
      if (ox >= 1) continue;
      const oy = Math.max(0, Math.abs(y - b.y) - b.up * (1 - ox * .8)) / b.soft, v = 1 - Math.hypot(ox, oy) - b.thin;
      if (v > d) { d = v; back = b.back; }
    }
    if (d <= 0 || y < roof - 3 + B[(y & 3) * 4 + (x & 3)] * 3) continue;
    const at = x + back * .7;            // the puffs travel along with their bank
    const puff = noise(at / 22 - s, y / 5) * .6 + noise(at / 9 - s * 1.6, y / 3 + 9) * .4, b = B[(y & 3) * 4 + (x & 3)];
    const v = d >= 1 ? 1 : d * 1.5 - (1 - puff) * .75 * (1 - d * .5);
    if (v < .1 + b * .6) continue;
    paint[y * w + x] = colors[Math.max(0, Math.min(2, Math.floor(v * 1.9 + puff * .9 + (b - .5) * .6)))];
  }
  g.putImageData(shot, 0, 0);
}

// Quick while it's moving, slow once it has settled.
(function tick() {
  const now = performance.now(), moving = banks.some((b) => b.going || now < b.born + b.lasts || Math.abs(b.r - b.to.r) > .5);
  if (!document.hidden && !still.matches) draw();
  setTimeout(tick, moving ? 50 : 160);
})();
new MutationObserver(settle).observe(says, { childList: true });
let was = "";            // the scene sets its light on every frame, so only act when it really changed
new MutationObserver(() => {
  const is = `${body.dataset.time} ${body.classList.contains("mapped")}`;
  if (is !== was) { was = is; settle(); }
}).observe(body, { attributes: true, attributeFilter: ["data-time", "class"] });
addEventListener("resize", settle);
addEventListener("load", settle);
document.fonts?.ready.then(settle);
settle();
})();
