// The city map. Opening it pulls the view back from Alta Plaza until all of San Francisco is in sight.
// The pictures (images/map-*.webp) come from make-map.py, which uses these same numbers.
(() => {
const W = 620, H = 560, MID = [37.772, -122.437], KX = 1490, KY = 1600, HOME = [37.7912, -122.4378];
const spot = ([lat, lon]) => [W / 2 + (lon - MID[1]) * KX, H / 2 + (MID[0] - lat) * KY];
const body = document.body, scene = document.getElementById("scene"), world = document.getElementById("world"), layer = document.getElementById("spots");
let open = false, px, left, top;

// ---- the picture, in the light of the moment
let shown;
function light() {
  const time = body.dataset.time;
  if (time === shown) return;
  shown = time;
  const img = Object.assign(new Image(), { alt: "", src: `images/map-${time}.webp` });
  img.decode().catch(() => {}).then(() => {
    if (shown !== time) return;
    world.append(img);
    setTimeout(() => { while (world.firstChild !== img && world.contains(img)) world.firstChild.remove(); }, 900);
  });
}
new MutationObserver(() => shown && light()).observe(body, { attributeFilter: ["data-time"] });

// ---- spots, and the menu that sorts them
// Each sticker is a little drawing, a letter per pixel: t is its main color, M a highlight, d a shadow.
const ART = {
  restaurants: [{ t: "#f08ba2", M: "#ffc9d3", d: "#b0567a", c: "#ffe9bd", g: "#86c49a" }, `
.........d.d.
........d.d..
...cccc.d.d..
..cgcccccgc..
.ccccgcccccc.
ttttttttttttt
tMttttttttttt
.tMttttttttt.
..ttttttttt..
....ddddd....`],
  cafes: [{ w: "#b9a3c4", t: "#ffcf7d", M: "#fff0c8", d: "#c98a4e", c: "#9a6a4c" }, `
....w..w.....
...w..w......
.............
.ccccccccc...
.ttttttttttt.
.tMttttttt.tt
.tMttttttt..t
.tMttttttt.tt
.ttttttttttt.
..ttttttt....
..ddddddd....`],
  sweets: [{ t: "#dca6ef", M: "#f6defd", c: "#f3c98e", d: "#cf9a62" }, `
....ttttt....
...ttttttt...
..tMMtttttt..
..tMttttttt..
..ttttttttt..
...ccccccc...
...cdcdcdc...
....ccccc....
....cdcdc....
.....ccc.....
......c......`],
  shopping: [{ t: "#ffa977", M: "#ffd2b4", d: "#cc7350", c: "#fff3e6" }, `
....ddddd....
...d.....d...
...d.....d...
.ttttttttttt.
.tMttttttttt.
.tttttctcttt.
.tttttcccttt.
.ttttttctttt.
.ttttttttttt.
.ddddddddddd.`],
  walks: [{ t: "#8bd0a2", M: "#c9efd2", c: "#fff3e0", d: "#55906f" }, `
..ttttt......
..ccccc......
..ttttt......
..tMtttt.....
..tMttttt....
..tttttttttt.
..ttttttttttt
..ccccccccccc
..ddddddddddd`],
  "want to go": [{ t: "#aebcff", M: "#e3e9ff" }, `
......t......
.....ttt.....
.....tMt.....
.ttttMtttttt.
.ttMtttttttt.
..ttttttttt..
...ttttttt...
...ttttttt...
..tttt.tttt..
..ttt...ttt..`],
};
const COLORS = { all: "#fff", restaurants: "#ff9db0", cafes: "#ffd98a", sweets: "#e2a9f7", shopping: "#ffb47e", walks: "#a5e0b5", "want to go": "#bcc8ff" };
const squares = (cells) => cells.map(([x, y]) => `M${x} ${y}h1v1h-1z`).join("");
function grow(cells) {
  const all = new Map();
  for (const [x, y] of cells) for (const [a, b] of [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]]) all.set(`${x + a},${y + b}`, [x + a, y + b]);
  return [...all.values()];
}
// A paper edge goes around the drawing, and a thin plum line around that so it shows up in daylight.
function sticker(kind) {
  const [inks, art] = ART[kind], rows = art.trim().split("\n"), by = {};
  rows.forEach((row, y) => [...row].forEach((c, x) => c !== "." && (by[c] ??= []).push([x + 2, y + 14 - rows.length])));
  const paper = grow(Object.values(by).flat());
  return `<svg class="sticker" viewBox="0 0 17 16" aria-hidden="true"><path class="line" d="${squares(grow(paper))}"/><path class="paper" d="${squares(paper)}"/>${Object.entries(by).map(([c, cells]) => `<path fill="${inks[c]}" d="${squares(cells)}"/>`).join("")}</svg>`;
}
const PIN = `<svg class="icon" viewBox="0 0 9 9" aria-hidden="true"><path d="M2 0h5v1h1v3h-1v1h-5v-1h-1v-3h1zM3 1v3h3v-3zM3 5h3v2h-3zM4 7h1v2h-1z" fill-rule="evenodd"/></svg>`;

// A walk's trail is stamped on the map's own pixels.
function trail(path) {
  const marks = [];
  path.map(spot).forEach(([x, y], i, all) => {
    const [a, b] = all[i - 1] ?? [x, y], n = Math.max(1, Math.round(Math.hypot(x - a, y - b) / 4));
    for (let k = i ? 1 : 0; k <= (i ? n : 0); k++) marks.push([Math.round(a + (x - a) * k / n), Math.round(b + (y - b) * k / n)]);
  });
  const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  svg.setAttribute("viewBox", `0 0 ${W} ${H}`);
  svg.setAttribute("class", "trail");
  svg.innerHTML = [["o", 1], ["w", 0]].map(([c, d]) => `<path class="${c}" d="${marks.map(([x, y]) => `M${x - 1 + d} ${y - 1 + d}h2v2h-2z`).join("")}"/>`).join("");
  layer.prepend(svg);
  return svg;
}

const pins = Object.entries(SPOTS).flatMap(([kind, list]) => list.map(({ name, note, at, path }) => {
  const pin = document.createElement("button"), tag = document.createElement("span"), b = document.createElement("b");
  pin.type = "button"; pin.className = "pin"; pin.kind = kind;
  pin.setAttribute("aria-label", `${name}, ${note}`);
  pin.style.setProperty("--kind", COLORS[kind]);
  pin.innerHTML = sticker(kind);
  tag.className = "tag"; b.textContent = name; tag.append(b, note);
  pin.append(tag);
  pin.onclick = () => pick(pin.ariaPressed === "true" ? null : pin);
  pin.at = spot(at ?? path[0]);
  if (path) pin.trail = trail(path);
  layer.append(pin);
  return pin;
}));
// The city's outline, as in make-map.py. Stickers stay on dry land.
const SHORE = [[37.55, -122.51], [37.6, -122.497], [37.66, -122.497], [37.7, -122.502], [37.735, -122.506], [37.765, -122.511], [37.779, -122.5145], [37.7868, -122.507], [37.7885, -122.497], [37.7885, -122.49], [37.791, -122.485], [37.797, -122.4835], [37.8095, -122.478], [37.8095, -122.472], [37.806, -122.466], [37.8065, -122.456], [37.807, -122.445], [37.8065, -122.437], [37.809, -122.431], [37.807, -122.424], [37.809, -122.415], [37.8075, -122.406], [37.803, -122.4], [37.796, -122.394], [37.79, -122.388], [37.781, -122.387], [37.777, -122.391], [37.775, -122.385], [37.764, -122.383], [37.752, -122.382], [37.748, -122.372], [37.74, -122.374], [37.734, -122.364], [37.729, -122.357], [37.722, -122.368], [37.726, -122.379], [37.717, -122.383], [37.711, -122.378], [37.708, -122.389], [37.695, -122.392], [37.675, -122.38], [37.655, -122.39], [37.632, -122.373], [37.615, -122.355], [37.59, -122.34], [37.55, -122.3]].map(spot), INLAND = spot([37.757, -122.442]);
const dry = (x, y) => SHORE.reduce((is, [a, b], i) => { const [c, d] = SHORE.at(i - 1); return (b > y) !== (d > y) && x < (c - a) * (y - b) / (d - b) + a ? !is : is; }, false);
let WIDE = 32, TALL = 30;               // the room a sticker needs
let kind = "all";
function pick(pin) {
  for (const p of pins) {
    p.setAttribute("aria-pressed", p === pin);
    p.trail?.classList.toggle("on", !p.hidden && (p === pin || kind === "walks"));
  }
  if (pin?.to) label(pin);
}
function sort(to) {
  kind = to;
  const open = pins.find((p) => p.ariaPressed === "true");
  let n = 0;
  for (const p of pins) {
    p.hidden = kind !== "all" && p.kind !== kind;
    p.style.animationDelay = `${p.hidden ? 0 : n++ * 50}ms`;
  }
  pick(open && !open.hidden ? open : null);
  place();
}

const menu = document.createElement("fieldset");
menu.className = "menu-map";
menu.innerHTML = `<legend class="sr">Show on the map</legend>` + ["all", ...Object.keys(SPOTS)].map((k) => {
  const count = k === "all" ? pins.length : SPOTS[k].length;
  return `<label style="--kind:${COLORS[k]}"><input class="sr" type="radio" name="kind" value="${k}"${k === "all" ? " checked" : ""}${count ? "" : " disabled"}>${k === "all" ? PIN : sticker(k)}<span>${k}</span><i>${count}</i></label>`;
}).join("");
menu.onchange = (e) => sort(e.target.value);
layer.append(menu);
// The walks follow OpenStreetMap's paths, and it asks for a credit.
layer.insertAdjacentHTML("beforeend", `<a class="osm" href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">© OpenStreetMap</a>`);
// A click on the map itself puts the label away.
addEventListener("click", (e) => { if (open && !e.target.closest("button, a, label, input")) pick(null); });

// ---- where everything sits
// Pins that would cover each other slide apart, just far enough to see them all.
function spread() {
  const seen = pins.filter((p) => !p.hidden);
  // All of them at once is a lot for a phone, so they're drawn smaller there, still in even pixels.
  const s = kind === "all" && innerWidth <= 600 ? (devicePixelRatio >= 2.5 ? 4 / 3 : 1.5) : 2;
  WIDE = s < 2 ? 15 * s : 32; TALL = s < 2 ? 14 * s : 30;
  const w = WIDE * .36, h = TALL * .36;
  layer.style.setProperty("--s", `${s}px`);
  const ok = (x, y) => [[0, 0], [-w, 0], [w, 0], [0, -h], [0, h]].every(([a, b]) => dry((x + a - left) / px, (y + b - top) / px));
  const ashore = (to) => {
    const ix = left + INLAND[0] * px, iy = top + INLAND[1] * px;
    for (let n = 0; n < 200 && !ok(to[0], to[1] - TALL / 2); n++) {
      const dx = ix - to[0], dy = iy - to[1], far = Math.hypot(dx, dy) || 1;
      to[0] += dx / far; to[1] += dy / far;
    }
  };
  for (const p of seen) { p.to = [left + p.at[0] * px, top + p.at[1] * px + TALL / 2]; ashore(p.to); }
  for (let n = 0, moved = true; moved && n < 200; n++) {
    moved = false;
    seen.forEach(({ to: a }, i) => seen.slice(i + 1).forEach(({ to: b }) => {
      const dx = b[0] - a[0], dy = b[1] - a[1], ox = WIDE - Math.abs(dx), oy = TALL - Math.abs(dy);
      if (ox < .5 || oy < .5) return;
      const axis = ox < oy ? 0 : 1, push = Math.min(ox, oy) / 2 * ((axis ? dy : dx) < 0 ? -1 : 1);
      a[axis] -= push; b[axis] += push; moved = true;
    }));
    for (const { to } of seen) ashore(to);
  }
}
// An open label goes on whichever side of its pin covers the fewest other pins.
function label(pin) {
  const tag = pin.lastChild, w = tag.offsetWidth, h = tag.offsetHeight, [x, y] = pin.to, m = menu.getBoundingClientRect();
  const end = innerHeight - document.querySelector(".taskbar").offsetHeight;
  const hits = (l, t, a, b, c, d) => l < c && l + w > a && t < d && t + h > b;
  const fit = (l) => Math.max(12, Math.min(innerWidth - 12 - w, l));
  const sides = [y + 6, y - TALL - 6 - h].flatMap((t) => [x - w / 2, x - 16, x + 16 - w].map((l) => [fit(l), t])).concat([[x + 22, y - (TALL + h) / 2], [x - 22 - w, y - (TALL + h) / 2]]);
  const cost = ([l, t]) => pins.filter((p) => p !== pin && !p.hidden && hits(l, t, p.to[0] - WIDE / 2, p.to[1] - TALL, p.to[0] + WIDE / 2, p.to[1])).length
    + (t < 12 || t + h > end - 8 || l < 12 || l + w > innerWidth - 12 ? 99 : 0) + (hits(l, t, m.left, m.top - 34, m.right, m.bottom) ? 50 : 0);
  const [l, t] = sides.reduce((a, b) => cost(b) < cost(a) ? b : a);
  tag.style.left = `${Math.round(l - x + pin.offsetWidth / 2)}px`; tag.style.top = `${Math.round(t - y + pin.offsetHeight)}px`;
}
function place() {
  spread();
  for (const p of pins) {
    if (p.hidden) continue;
    p.style.left = `${p.to[0]}px`; p.style.top = `${p.to[1]}px`;
    if (p.trail) Object.assign(p.trail.style, { left: `${left}px`, top: `${top}px`, width: `${W * px}px`, height: `${H * px}px` });
  }
  const open = pins.find((p) => p.ariaPressed === "true" && !p.hidden);
  if (open) label(open);
}
function lay() {
  const vw = innerWidth, vh = innerHeight, bar = document.querySelector(".taskbar").offsetHeight, dpr = devicePixelRatio || 1;
  px = Math.max(Math.floor(Math.min(vw / 236, (vh - bar) / 208) * dpr) / dpr, vw / W, vh / H);   // the whole city fits, in even pixels
  left = Math.round(vw / 2 - W / 2 * px);
  top = Math.round(Math.min(0, Math.max(vh - H * px, (vh - bar) / 2 - 278 * px)));
  Object.assign(world.style, { width: `${W * px}px`, height: `${H * px}px`, left: `${left}px`, top: `${top}px` });
  layer.style.setProperty("--bar", `${bar}px`);
  place();
  // Both pictures turn on the same point: the top of the Alta Plaza steps.
  const [hx, hy] = spot(HOME), ax = left + hx * px, ay = top + hy * px, sx = vw / 2, sy = vh - parseFloat(getComputedStyle(scene).bottom) - scene.offsetHeight * 38 / 300;
  world.style.transformOrigin = `${hx * px}px ${hy * px}px`;
  world.style.transform = open ? "none" : `translate(${sx - ax}px, ${sy - ay}px) scale(7)`;
  scene.style.transform = open ? `translate(calc(-50% + ${ax - sx}px), ${ay - sy}px) scale(.2)` : "";
}
function show(yes) {
  if (yes === open) return;
  if (yes) { light(); body.style.backgroundImage = "none"; }
  open = yes;
  body.classList.toggle("mapped", open);
  lay();
}
addEventListener("resize", lay);
world.style.transition = "none";          // start zoomed in, without animating there
lay();
world.offsetWidth;
world.style.transition = "";
const check = () => show(location.hash === "#map");
addEventListener("hashchange", check);
check();
// Have the picture ready before anyone asks for it.
addEventListener("load", () => setTimeout(light, 1200));
})();
