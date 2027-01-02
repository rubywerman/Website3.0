// The footer buttons change the text on the water. The address after the # says which.
(() => {
const scene = document.getElementById("scene"), unit = () => scene.offsetWidth && document.documentElement.style.setProperty("--px", `${scene.offsetWidth / 480}px`);
unit(); addEventListener("resize", unit); new ResizeObserver(unit).observe(scene);
const desktop = document.getElementById("desktop"), buttons = [...document.querySelectorAll(".dock a")];
const el = (tag, props = {}, ...kids) => { const node = Object.assign(document.createElement(tag), props); node.append(...kids); return node; };

const says = document.getElementById("says");
const join = (list) => list.length < 2 ? list.join("") : `${list.slice(0, -1).join(", ")} and ${list.at(-1)}`;
const SECTIONS = {
  about: () => ABOUT,
  work: () => WORK,
  before: () => BEFORE,                           // the second page of work
  privacy: () => PRIVACY,
  filters: () => FILTERS_TEXT(join(FILTERS.map(({ name, link }) => link ? to(link, name) : name))),
  map: () => "",                                  // the map has its own labels: see map.js
  projects: () => PROJECTS.length ? `Other things I've made: ${join(PROJECTS.map(({ name, id, link, note }) => to(link ?? `#projects/${id}`, name) + (note ? ` (${note})` : "")))}.` : "Other things I've made will live here soon.",
};

// Puts a section's text on the water. Each word is its own piece, so they can drift in one after another.
let said = "", timer;
function say(name) {
  if (name === said) return;
  const first = !said, wait = first ? 1300 : said === "map" ? 1900 : 0;      // let the fog roll in first: see fog.js
  said = name;
  const next = el("p", { innerHTML: SECTIONS[name]() });
  const walk = document.createTreeWalker(next, NodeFilter.SHOW_TEXT), texts = [];
  while (walk.nextNode()) texts.push(walk.currentNode);
  let n = 0;
  const pace = Math.min(45, 1600 / texts.reduce((sum, t) => sum + t.data.length, 0) * 6);           // long pages don't take longer to read in
  for (const t of texts) t.replaceWith(...t.data.split(/([ \n]+)/).filter(Boolean).map((w) => {
    if (!w.trim()) return " ";
    const word = el("span", {}, w);
    word.style.animationDelay = `${Math.round(wait + n++ * pace)}ms`;
    return word;
  }));
  for (const a of next.querySelectorAll("a")) a.style.animationDelay = a.querySelector("span").style.animationDelay;      // underlines arrive with their words
  clearTimeout(timer);
  says.classList.add("going");
  timer = setTimeout(() => { const held = says.contains(document.activeElement); says.classList.toggle("wide", name === "work"); says.replaceChildren(next); says.classList.remove("going"); if (held) next.querySelector("a")?.focus({ preventScroll: true }); }, first ? 0 : 180);
}

// Until projects is ready, its button stays out of the footer.
buttons.find((b) => b.hash === "#projects").hidden = !PROJECTS_OPEN;

document.getElementById("maptext").textContent = MAP_TEXT;       // shows on the map, under the name

let sheet = null;
const close = () => { location.hash = location.hash.split("/")[0]; };

function show(first) {
  let [name, id] = location.hash.slice(1).split("/");
  if (!SECTIONS[name] || name === "projects" && !PROJECTS_OPEN) name = "about";
  buttons.forEach((b) => b.toggleAttribute("aria-current", b.hash === `#${name === "before" ? "work" : name}`));
  say(name);

  // Only a project that runs here needs a window.
  const was = sheet;
  sheet?.remove(); sheet = null;
  const game = name === "projects" && PROJECTS.find((p) => p.app && p.id === id);
  if (!game) { if (was) says.querySelector("a")?.focus({ preventScroll: true }); return; }
  const label = game.name;
  const bar = el("header", {}, el("span", {}, label));
  const shut = el("button", { type: "button", title: "Close", innerHTML: `<svg viewBox="0 0 18 18" aria-hidden="true"><path d="M3 3l12 12M15 3L3 15"/></svg>` });
  shut.setAttribute("aria-label", `Close ${label}`);
  shut.onclick = close;
  bar.append(shut);
  sheet = el("section", { className: "sheet game", tabIndex: -1 }, bar,
    el("div", { className: "inside" }, el("iframe", { src: game.app, title: game.name })));
  sheet.setAttribute("aria-label", label);
  drag(sheet, bar);
  desktop.append(sheet);
  if (first !== true) sheet.focus({ preventScroll: true });
}

function drag(box, bar) {
  let x = 0, y = 0;
  bar.addEventListener("pointerdown", (e) => {
    if (e.button || e.target.closest("button, a") || innerWidth <= 860) return;
    const from = box.getBoundingClientRect(), area = desktop.getBoundingClientRect(), sx = e.clientX - x, sy = e.clientY - y, ox = x, oy = y;
    bar.setPointerCapture(e.pointerId);
    const move = (m) => {                                          // the title bar always stays in reach
      x = Math.max(ox + 100 - from.right, Math.min(m.clientX - sx, ox + area.right - 100 - from.left));
      y = Math.max(oy + area.top - from.top, Math.min(m.clientY - sy, oy + area.bottom - 40 - from.top));
      box.style.translate = `calc(-50% + ${x}px) ${y}px`;
    };
    bar.addEventListener("pointermove", move);
    bar.addEventListener("lostpointercapture", () => bar.removeEventListener("pointermove", move), { once: true });
  });
}

addEventListener("hashchange", show);
addEventListener("keydown", (e) => {
  if (e.key !== "Escape" || e.defaultPrevented || document.querySelector("[aria-expanded=true]")) return;
  if (sheet) close();
  else if (location.hash === "#map" || location.hash === "#privacy") location.hash = "#about";
  else if (location.hash === "#before") location.hash = "#work";
});

function tick() {
  const now = new Date();
  document.getElementById("clock").replaceChildren(
    el("span", { className: "day" }, `${now.toLocaleString("en", { weekday: "short", day: "numeric", month: "short" })}\u00a0\u00a0`),
    now.toLocaleTimeString([], { hour: "numeric", minute: "2-digit" }));
}
tick();
setInterval(tick, 5000);
show(true);
})();
