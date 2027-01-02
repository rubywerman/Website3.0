// A little red bush plane on the filters page, towing the TikTok numbers through the sky.
// It's drawn in the scene's own pixels, above the view and behind the words and the iPhone.
(() => {
const STATS = ["227.1M TRIES", "180M LIKES", "7.1M SHARES", "4.3M POSTS", "40K FOLLOWERS", "TOP 1% OF EFFECT CREATORS"];
const SPEED = 30, REST = 12;             // scene pixels a second, and seconds between flights
const PLANE = [
  "...................RR.",
  "..................RRR.",
  "....HHHHHHHHHH...RRRR.",
  "....LLLLLLLLLL...RRRR.",
  ".....GGDGGD.....RRRRR.",
  "..WRRGGDGGRRRRRRRRHHHH",
  "..WRRRRRDRRRRRRRRRR...",
  "..WWWWWWWDWWWWWR......",
  "....LLLLLLLLL.........",
  "......D.D.......D.....",
  "......KK..............",
  "......KK.............."];
// the plane's paint under each light: body, top, shade, trim, glass, lines, and the banner's cloth
const paint = (ruby, rubyHi, rubyLo, white, blue, ink, cloth) => ({ ruby, rubyHi, rubyLo, white, blue, ink, string: ink, cloth });
const PAINT = {
  morning: paint("#d8435f", "#ee7486", "#a92e52", "#fff6f4", "#9cc4ea", "#2f2b5c", "#fffafa"), day: paint("#d9304f", "#f0627a", "#a81f45", "#ffffff", "#8fc1ee", "#2a2653", "#ffffff"),
  golden: paint("#d3404a", "#f27a62", "#9c2c4c", "#fff0d6", "#b9b4d8", "#3a2853", "#fff6e2"), dusk: paint("#c43a62", "#e66c86", "#8e2a5a", "#fdeaf0", "#a5a6e0", "#2f2759", "#fff1f3"),
  blue: paint("#a8356a", "#c95c88", "#73275f", "#dcd8f2", "#7d88cf", "#211e4c", "#e4e0f6"), night: paint("#8f3263", "#b0557f", "#5f2457", "#bdb7de", "#f3d98a", "#1a1740", "#c9c4e6"),
};
// 5 x 7 letters, one number per row, read as five bits
const FONT = {
  A: [14, 17, 17, 31, 17, 17, 17], C: [14, 17, 16, 16, 16, 17, 14], E: [31, 16, 16, 30, 16, 16, 31], F: [31, 16, 16, 30, 16, 16, 16], H: [17, 17, 17, 31, 17, 17, 17],
  I: [7, 2, 2, 2, 2, 2, 7], K: [17, 18, 20, 24, 20, 18, 17], L: [16, 16, 16, 16, 16, 16, 31], M: [17, 27, 21, 21, 17, 17, 17], O: [14, 17, 17, 17, 17, 17, 14],
  P: [30, 17, 17, 30, 16, 16, 16], R: [30, 17, 17, 30, 20, 18, 17], S: [15, 16, 16, 14, 1, 1, 30], T: [31, 4, 4, 4, 4, 4, 4], W: [17, 17, 17, 21, 21, 27, 17],
  0: [14, 17, 19, 21, 25, 17, 14], 1: [2, 6, 2, 2, 2, 2, 7], 2: [14, 17, 1, 6, 8, 16, 31], 3: [30, 1, 1, 14, 1, 1, 30], 4: [2, 6, 10, 18, 31, 2, 2],
  7: [31, 1, 2, 4, 4, 8, 8], 8: [14, 17, 17, 14, 17, 17, 14], "%": [25, 26, 2, 4, 8, 11, 19], ".": [0, 0, 0, 0, 0, 0, 1], "*": [4, 4, 31, 14, 14, 27, 17],
};
const wide = (c) => c === " " ? 3 : c === "." ? 1 : "I1".includes(c) ? 3 : 5;
const LINE = STATS.join(" * "), LONG = [...LINE].reduce((n, c) => n + wide(c) + 1, 0) + 9, TALL = 13, STRING = 16;
const LENGTH = PLANE[0].length + STRING + LONG;

const canvas = document.createElement("canvas"), g = canvas.getContext("2d"), scene = document.getElementById("scene"), still = matchMedia("(prefers-reduced-motion: reduce)");
canvas.className = "flight"; canvas.hidden = true;
canvas.setAttribute("role", "img"); canvas.setAttribute("aria-label", `A small plane towing a banner: ${STATS.join(", ").toLowerCase()}`);
document.querySelector(".mist").after(canvas);          // in front of the fog

const at = [];                            // which letter each column of the banner belongs to, so a ripple never cuts one in half
for (let i = 0, x = 4; i < LINE.length; i++) for (let w = wide(LINE[i]) + 1, b = x; w--; x++) at[x] = b;
const cloths = {};
function cloth(time, S) {
  if (cloths[time]) return cloths[time];
  const c = cloths[time] = document.createElement("canvas"), k = c.getContext("2d");
  c.width = LONG; c.height = TALL;
  k.fillStyle = S.ink; k.fillRect(0, 0, LONG, TALL);
  k.fillStyle = S.cloth; k.fillRect(1, 1, LONG - 2, TALL - 2);
  for (let x = 5, i = 0; i < LINE.length; x += wide(LINE[i++]) + 1) {
    const ch = LINE[i], w = wide(ch);
    k.fillStyle = ch === "*" ? S.ruby : S.ink;
    FONT[ch]?.forEach((bits, y) => { for (let b = 0; b < w; b++) if (bits >> (w - 1 - b) & 1) k.fillRect(x + b, 3 + y, 1, 1); });
  }
  return c;
}

let px, on = false, start = 0, last = -1;
function size() {
  px = scene.offsetWidth / 480;
  if (!px || !innerWidth) return;                    // not laid out yet
  canvas.width = Math.ceil(innerWidth / px) + 1; canvas.height = 22;
  const y = document.querySelector(".name img").getBoundingClientRect().bottom;             // right under the name; the iPhone starts below it
  const low = y + 19 * px, fits = low < document.getElementById("says").getBoundingClientRect().top;        // a very short window has no room for it
  canvas.style.visibility = fits ? "" : "hidden";
  window.fogRoof = on && fits ? low : -Infinity;                 // the fog stays under it: see fog.js
  Object.assign(canvas.style, { width: `${canvas.width * px}px`, height: `${22 * px}px`, top: `${Math.round(y)}px` });
  last = -1;
}
function draw(now) {
  if (!on) return;
  requestAnimationFrame(draw);
  const trip = (canvas.width + LENGTH) / SPEED + REST, t = (now - start) / 1000, tick = Math.floor(t * SPEED);
  if (!canvas.width || t < 0 || tick === last) return;
  last = tick;
  const x = canvas.width - Math.floor(t % trip * SPEED), y = 4 + Math.round(Math.sin(t * .6)), time = document.body.dataset.time, S = PAINT[time];
  g.clearRect(0, 0, canvas.width, canvas.height);
  if (x < -LENGTH) return;
  const dot = (c, a, b, w = 1, h = 1) => { g.fillStyle = c; g.fillRect(a, b, w, h); };
  const ink = { R: S.ruby, H: S.rubyHi, L: S.rubyLo, W: S.white, D: S.string, K: S.ink, G: S.blue };
  PLANE.forEach((row, j) => [...row].forEach((v, i) => ink[v] && dot(ink[v], x + i, y + j)));
  const spin = Math.floor(t * 12) % 2;
  dot(S.string, x + 1, y + (spin ? 3 : 5), 1, spin ? 6 : 2);
  const from = x + PLANE[0].length, to = from + STRING;
  for (let i = 0; i < STRING - 5; i++) dot(S.string, from + i, y + 5 + Math.round(Math.sin(i / (STRING - 5) * Math.PI)));
  for (let i = 0; i < 5; i++) for (const d of [-1, 1]) dot(S.string, to - 5 + i, y + 5 + d * Math.round(i * 1.4));
  const flag = cloth(time, S);                       // the banner ripples, one letter at a time
  for (let i = Math.max(0, -to); i < LONG && to + i < canvas.width; i++) g.drawImage(flag, i, 0, 1, TALL, to + i, y - 1 + Math.round(1.2 * Math.sin((at[i] ?? i) * .06 - t * 1.6) * Math.min(1, i / 16)), 1, TALL);
}
function check() {
  const now = location.hash === "#filters";
  canvas.hidden = !now;
  if (now === on) return;
  on = now && !still.matches;
  if (!on) window.fogRoof = -Infinity;
  if (on) { size(); g.clearRect(0, 0, canvas.width, canvas.height); start = performance.now() + 1500; requestAnimationFrame(draw); }
}
addEventListener("resize", size);
addEventListener("load", size);
new ResizeObserver(size).observe(scene);
new ResizeObserver(size).observe(document.querySelector(".name img"));
addEventListener("hashchange", check);
size();
check();
})();
