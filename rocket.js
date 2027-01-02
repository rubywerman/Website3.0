// Artemis I going up on the page about NASA: a small SLS lifts off behind the far hills and climbs out of the sky.
// Drawn in the scene's own pixels, over the view and behind the name and the words.
(() => {
const RIDGE_FROM = 236, RIDGE = [130,130,129,129,129,129,129,128,128,128,128,128,128,128,128,128,128,128,128,128,128,128,129,129,129,129,129,129,129,129,130,130,130,130,130,130,130,130,131,131,131,131,131,131,131,132,132,132,132,133,133,133,133,133,133,133,133,133,133,133,133,133,133,134,134,134,134,133,133,133,133,133,133,133,133,133,133,133,133,133,133,133,133,133,133,133,133,133,132,132,132,131,131,130,130,130,130,129,129,130,130,130,130,130,131,131,131,131,132,132,133,133,133,133,133,133,133,133,133,133,133,133,133,133,133,133,133,133,133,133,133,133,133,133,133,133,133,133,133,133,133,133,133,133,133,132,132,132,132,132,132,132,132,132,132,132,132,132,132,132,132,132,132,132,131,131,131,131,131,131,131,131,131,131,131,131,131,131,131,131,131,131,131,131,131,131,131,131,131,131,131,131,131,131,131,131,131,131,131,131,131,132,131,132,132,132,132,133,133,133,133,134,134,134,134,134,134,134,134,135,135,135,135,135,135,135,136,136,136,136,136,136,136,136,136,136,136,136,136,136,136,135,135,135];       // the hilltops, column by column
const WAIT = 2400, REST = 16;             // ms until the first launch, and seconds of quiet between launches
// abort tower, Orion, upper stage, then the orange core between its two white boosters
const row = (n, s) => Array(n).fill(s);
const ROCKET = ["....K....", ...row(4, "....W...."), "...WWS...", "...KWS...", ...row(3, "...WWS..."), "...GGG...", ...row(3, "...WWS..."), "...KKK...", "..WWWSS..", "..HOOOL..",
  ...row(3, "..HOOOL.."), ".WHOOOLW.", ...row(3, "WSHOOOLWS"), "KKHOOOLKK", ...row(7, "WSHOOOLWS"), "WSLLLLLWS", ...row(8, "WSHOOOLWS"), "KKHOOOLKK", ...row(2, "WSHOOOLWS"), "WSGGGGGWS", "GG.G.G.GG"];
const TALL = ROCKET.length, FLAME = 15, WIDE = 64, MID = 32;
const paint = (W, S, H, O, L, K, G, smoke) => ({ W, S, H, O, L, K, G, smoke });       // white, its shade, three oranges, black, grey, and smoke from edge to middle
const PAINT = {
  morning: paint("#fffaf5", "#cfcfe6", "#f5a268", "#e08149", "#b96147", "#2f2b5c", "#8a87a8", ["#dcdcec", "#efe6ea", "#fbf0e6"]), day: paint("#ffffff", "#c9d3ea", "#f6a05c", "#e27d3c", "#b85d3a", "#2a2653", "#8689ab", ["#c9dbf0", "#e3edf8", "#ffffff"]),
  golden: paint("#fff3dc", "#dcc0c4", "#f9a257", "#e07a3e", "#b05540", "#3a2853", "#947d98", ["#eebfa8", "#ffe2b8", "#fff2d8"]), dusk: paint("#fdeaf0", "#c9b5dc", "#ee8f62", "#cf6a52", "#9c4a56", "#2f2759", "#82749f", ["#d9b4da", "#fbdbe0", "#fff1ec"]),
  blue: paint("#dcd8f2", "#9d9bcb", "#cb7a5f", "#a95a58", "#7b4059", "#211e4c", "#67639a", ["#7f80b8", "#a59bc6", "#cfbccf"]), night: paint("#c9c4e6", "#8783bb", "#b9694f", "#96504f", "#693a54", "#14122e", "#56538a", ["#3f4389", "#565ba3", "#7b7cbd"]),
};
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((n) => (n + .5) / 16), on4 = (x, y) => BAYER[(y & 3) * 4 + (x & 3)];
const rnd = (x, y) => { const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return s - Math.floor(s); };
const ease = (v) => v * v * (3 - 2 * v), clamp = (v) => Math.max(0, Math.min(1, v));
function noise(x, y) {
  const i = Math.floor(x), j = Math.floor(y), u = ease(x - i), v = ease(y - j);
  return (rnd(i, j) * (1 - u) + rnd(i + 1, j) * u) * (1 - v) + (rnd(i, j + 1) * (1 - u) + rnd(i + 1, j + 1) * u) * v;
}
// how far it has climbed after t seconds (slow off the pad, then faster), and when it reaches a height
const climb = (t) => t <= 0 ? 0 : 3 * t + 1.3 * t * t, when = (h) => (-3 + Math.sqrt(9 + 5.2 * Math.max(0, h))) / 2.6;

const canvas = document.createElement("canvas"), g = canvas.getContext("2d"), scene = document.getElementById("scene"), still = matchMedia("(prefers-reduced-motion: reduce)");
canvas.className = "flight"; canvas.hidden = true;
canvas.setAttribute("role", "img"); canvas.setAttribute("aria-label", "A small Artemis rocket launching from behind the hills");
scene.after(canvas);

let on = false, start = 0, last = 0, x0 = 0, top = 0, base = 0;
function size() {
  const px = scene.offsetWidth / 480;
  if (!px || !innerWidth) return;                    // not laid out yet
  const view = scene.getBoundingClientRect();
  const mid = Math.round(Math.min(444, (innerWidth - view.left) / px - 17));      // to the right of the name if there's room
  x0 = mid - MID; top = Math.max(0, Math.floor(-view.top / px));
  base = Math.max(...Array.from({ length: 9 }, (_, i) => hill(mid - 4 + i)));
  canvas.width = WIDE; canvas.height = base + 6 - top;
  Object.assign(canvas.style, { width: `${WIDE * px}px`, height: `${canvas.height * px}px`, left: `${view.left + x0 * px}px`, top: `${view.top + top * px}px` });
}
const hill = (x) => RIDGE[Math.max(0, Math.min(RIDGE.length - 1, x - RIDGE_FROM))];
const dot = (c, x, y, w = 1, h = 1) => { g.fillStyle = c; g.fillRect(x, y - top, w, h); };
function draw(now) {
  if (!on) return;
  requestAnimationFrame(draw);
  if (!canvas.width || now - last < 40) return;
  last = now;
  const high = base + TALL + FLAME - top + 4, trip = when(high) + REST, since = (now - start) / 1000, t = since < 0 ? since : since % trip;
  g.clearRect(0, 0, WIDE, canvas.height);
  if (t < 0) return;
  const time = document.body.dataset.time, P = PAINT[time], dark = { dusk: .35, blue: .7, night: 1 }[time] ?? 0;
  const fly = t - 1.3, nose = base + 1 - Math.round(climb(fly)), tail = nose + TALL;       // it lights first, then lifts
  // the trail: thin and bright behind the rocket, wider, looser and blown sideways the older it is
  for (let y = Math.max(top, tail + 6); y < base + 4; y++) {
    const age = fly - when(base + 1 + TALL + 6 - y);
    if (age < 0 || age > 11) continue;
    const half = 2 + Math.min(7, age * 1.1) + noise(y / 7, age * .3) * 3, drift = age * .5 + (noise(y / 16, 4) - .5) * age * 1.2, thick = (1 - age / 11) ** .8;
    for (let x = Math.floor(MID + drift - half); x <= MID + drift + half; x++) {
      const v = (1 - Math.abs(x + .5 - MID - drift) / half) * 1.7 * thick - (1 - noise(x / 4, y / 4 + age * .4)) * .5;
      if (v > on4(x, y) * .7 + .05) dot(P.smoke[v > .85 ? 2 : v > .45 ? 1 : 0], x, y);
    }
  }
  // the cloud that rolls out along the hilltops
  const roll = clamp(t / 4), gone = clamp((t - 5) / 7), wide = 8 + 23 * ease(roll), up = 4 + 13 * ease(roll);
  for (let y = base - 20; y < base + 5; y++) for (let x = 0; x < WIDE; x++) {
    const d = 1 - Math.hypot((x + .5 - MID) / wide, (y - base - 2) / up) + (noise(x / 5 - t * .25, y / 4) - .42) * .7 - gone * 1.3;
    if (d > on4(x, y) * .3) dot(P.smoke[d + on4(x, y) * .2 > .6 ? 2 : d + on4(x, y) * .2 > .32 ? 1 : 0], x, y);
  }
  // after dark the fire lights up the air around it
  const fire = Math.min(tail + 5, base - 2);
  if (dark) for (let y = -20; y <= 20; y++) for (let x = -20; x <= 20; x++) {
    const d = 1 - Math.hypot(x, y) / 20;
    if (d > 0 && d * d * dark * .8 > on4(x + MID, y + fire)) dot("#e0906e", MID + x, fire + y);
  }
  const burn = FLAME + Math.round(Math.sin(t * 31) * 2);
  for (let j = 0; j < burn; j++) for (let x = -4; x <= 4; x++) {
    const half = 4.6 * (1 - j / burn) ** .7, e = Math.abs(x) / half;
    if (e < 1 && (j < burn * .6 || on4(x + MID, j + Math.floor(t * 24)) < 1.5 * (1 - j / burn) + .15)) dot(e < .45 && j < burn * .55 ? "#fffdf0" : e < .75 && j < burn * .8 ? "#ffe08a" : "#ff9a4a", MID + x, tail + j);
  }
  ROCKET.forEach((line, j) => [...line].forEach((c, i) => c !== "." && dot(P[c], MID - 4 + i, nose + j)));
  for (let x = 0; x < WIDE; x++) { const y = hill(x0 + x); g.clearRect(x, y - top, 1, canvas.height); }        // all of it stays behind the hills
}
function check() {
  const now = location.hash === "#before";
  canvas.hidden = !now;
  if (now === on) return;
  on = now && !still.matches;
  if (on) { size(); g.clearRect(0, 0, canvas.width, canvas.height); start = performance.now() + WAIT; requestAnimationFrame(draw); }
}
addEventListener("resize", size);
addEventListener("load", size);
new ResizeObserver(size).observe(scene);
addEventListener("hashchange", check);
size();
check();
})();
