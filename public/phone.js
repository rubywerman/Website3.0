// The iPhone on the filters page. It scrolls like TikTok, one video at a time, and only the one
// on screen is loaded. The videos play in TikTok's own player, so TikTok only hears from visitors who open this page.
(() => {
const desktop = document.getElementById("desktop"), says = document.getElementById("says"), still = matchMedia("(prefers-reduced-motion: reduce)");
const el = (tag, props = {}, ...kids) => { const node = Object.assign(document.createElement(tag), props); node.append(...kids); return node; };
const W = 92, H = 180;

// A rectangle with stepped corners, in whole pixels.
function slab(x, y, w, h, steps, fill) {
  let d = "";
  for (let i = 0; i < h; i++) { const n = steps[Math.min(i, h - 1 - i)] ?? 0; d += `M${x + n} ${y + i}h${w - 2 * n}v1h-${w - 2 * n}z`; }
  return `<path fill="${fill}" d="${d}"/>`;
}
const box = (fill, ...list) => `<path fill="${fill}" d="${list.map(([x, y, w, h]) => `M${x} ${y}h${w}v${h}h-${w}z`).join("")}"/>`;
const CASE = `<svg viewBox="0 0 ${W} ${H}" aria-hidden="true">${[
  box("#2a2653", [-1, 34, 2, 8], [-1, 48, 2, 14], [-1, 66, 2, 14], [W - 1, 52, 2, 20]),
  slab(0, 0, W, H, [7, 5, 3, 2, 2, 1, 1], "#2a2653"),
  slab(1, 1, W - 2, H - 2, [7, 4, 3, 2, 1, 1], "#f3a9c0"),
  slab(1, 1, W - 3, H - 3, [7, 4, 3, 2, 1, 1], "#fbd3de"),
  slab(4, 4, W - 8, H - 8, [5, 3, 2, 1, 1], "#14122e"),
  slab(35, 7, 22, 6, [2, 1], "#000"), box("#39356b", [52, 9, 2, 2]),
  box("#fff", [70, 11, 1, 1], [72, 10, 1, 2], [74, 9, 1, 3], [77, 9, 7, 1], [77, 11, 7, 1], [77, 9, 1, 3], [83, 9, 1, 3], [78, 10, 4, 1], [13, 9, 1, 3], [15, 9, 1, 3], [14, 9, 1, 1], [14, 11, 1, 1], [17, 9, 1, 1], [17, 11, 1, 1], [19, 9, 1, 3], [20, 9, 1, 1], [20, 11, 1, 1], [21, 9, 1, 3]),
  box("#8d88bd", [33, 172, 26, 1]),
].join("")}</svg>`;
const icon = (d) => `<svg viewBox="0 0 9 9" aria-hidden="true"><path d="${d}"/></svg>`;
const UP = icon("M4 2h1v1h1v1h1v1h1v1h-2v-1h-1v-1h-1v1h-1v1h-2v-1h1v-1h1v-1h1z"), DOWN = icon("M4 7h1v-1h1v-1h1v-1h1v-1h-2v1h-1v1h-1v-1h-1v-1h-2v1h1v1h1v1h1z");
const QUIET = icon("M0 3h2v-1h1v-1h1v7h-1v-1h-1v-1h-2zM5 3h1v1h1v-1h1v1h-1v1h1v1h-1v-1h-1v1h-1v-1h1v-1h-1z"), LOUD = icon("M0 3h2v-1h1v-1h1v7h-1v-1h-1v-1h-2zM5 3h1v3h-1zM7 1h1v1h1v5h-1v1h-1v-1h1v-5h-1z");
const OUT = icon("M3 0h6v6h-2v-3h-1v1h-1v1h-1v1h-1v1h-1v1h-1v1h-1v-2h1v-1h1v-1h1v-1h1v-1h1v-1h1v-1h-3z");

const reel = el("div", { className: "reel", tabIndex: 0 }, ...VIDEOS.map(({ name }) => el("div", { className: "clip" }, name)));
reel.setAttribute("role", "group"); reel.setAttribute("aria-label", "Filter videos. Arrow keys change the video, space plays and pauses.");
const credit = el("a", { className: "credit", target: "_blank", rel: "noopener" });
const key = (html, label, onclick) => { const b = el("button", { type: "button", innerHTML: html, title: label, onclick }); b.setAttribute("aria-label", label); return b; };
const up = key(UP, "Previous video", () => go(at - 1)), down = key(DOWN, "Next video", () => go(at + 1)), sound = key(QUIET, "Turn sound on", () => hear(!sound.heard));
const phone = el("section", { className: "phone", innerHTML: CASE }, reel, credit, el("div", { className: "keys" }, up, sound, down));
phone.setAttribute("aria-label", "Filters on TikTok");
desktop.append(phone);

let at = -1, loud = false, playing = false, frame = null, timer, on = false;
const tell = (type) => frame?.contentWindow?.postMessage({ type, value: undefined, "x-tiktok-player": true }, "https://www.tiktok.com");
// The icon shows what the player says it's doing. A new video starts muted and can ignore "unMute" without a word,
// so when sound is wanted it's told to mute and unmute again, and the icon falls back to muted if that didn't take.
let muted = true, asking = false, asked = 0, proof;
function show() {
  const heard = asking ? loud : !muted;
  if (sound.heard === heard) return;
  sound.heard = heard;
  sound.innerHTML = heard ? LOUD : QUIET;
  sound.title = heard ? "Turn sound off" : "Turn sound on"; sound.setAttribute("aria-label", sound.title);
}
function hear(yes) {
  loud = yes; clearTimeout(proof);
  tell("mute");
  asking = loud; muted = true;
  if (loud) {
    const to = frame;
    asked = performance.now();
    setTimeout(() => frame === to && loud && tell("unMute"), 120);
    proof = setTimeout(() => { asking = false; if (muted) loud = false; show(); }, 2500);
    if (!playing) tell("play");
  }
  show();
}
function load(i, again = false) {
  if (frame?.at === i) return;
  frame?.remove();
  const v = VIDEOS[i];
  playing = false; muted = true; asking = loud; clearTimeout(proof); show();
  frame = el("iframe", { title: `${v.name} filter on TikTok`, allow: "autoplay; encrypted-media", tabIndex: -1,
    src: `https://www.tiktok.com/player/v1/${v.id}?controls=0&progress_bar=0&play_button=0&volume_control=0&fullscreen_button=0&timestamp=0&music_info=0&description=0&rel=0&native_context_menu=0&closed_caption=0&loop=1&autoplay=${still.matches ? 0 : 1}` });
  frame.at = i;
  reel.children[i].append(frame);
  frame.again = again;
  if (!again) track("watch_filter", { filter: v.name });
}
addEventListener("message", (e) => {
  if (e.origin !== "https://www.tiktok.com" || !frame || e.source !== frame.contentWindow || !e.data?.["x-tiktok-player"]) return;
  if (e.data.type === "onPlayerReady") { if (!loud) tell("mute"); if (!still.matches) tell("play"); }
  if (e.data.type === "onPlayerError" && !frame.again) {                     // could be a hiccup: try once more
    const i = frame.at;
    frame.remove(); frame = null; clearTimeout(timer);
    timer = setTimeout(() => on && at === i && load(i, true), 1500);
    return;
  }
  if (e.data.type === "onPlayerError") { frame.replaceWith(" is only on TikTok"); frame = { at: frame.at, remove() {} }; return; }      // taken down, or no longer embeddable
  if (e.data.type === "onMute") {
    muted = e.data.value;
    if (!muted) { asking = false; clearTimeout(proof); }
    show();
  }
  if (e.data.type === "onStateChange") {
    const first = e.data.value === 1 && !frame.played;
    playing = e.data.value === 1;
    if (first) { frame.played = true; if (loud) hear(true); }
    if (e.data.value === 2 && loud && performance.now() - asked < 1000) { hear(false); tell("play"); }      // the browser won't allow sound yet: keep it playing, muted
  }
});
function land(i, wait = 150) {
  if (i !== at) {
    at = i;
    credit.href = VIDEOS[i].link;
    credit.innerHTML = `<span>${VIDEOS[i].name}</span>${OUT}`;
    credit.setAttribute("aria-label", `${VIDEOS[i].name}: watch on TikTok`);
    up.disabled = i === 0; down.disabled = i === VIDEOS.length - 1;
  }
  clearTimeout(timer);
  timer = setTimeout(() => on && load(at), wait);
}
const go = (i) => reel.scrollTo({ top: Math.max(0, Math.min(VIDEOS.length - 1, i)) * reel.clientHeight, behavior: still.matches ? "auto" : "smooth" });
reel.addEventListener("scroll", () => land(Math.round(reel.scrollTop / reel.clientHeight)), { passive: true });
reel.onclick = () => { asked = 0; tell(playing ? "pause" : "play"); };
reel.onkeydown = (e) => {
  const step = { ArrowDown: 1, ArrowUp: -1, PageDown: 1, PageUp: -1 }[e.key];
  if (step) go(at + step); else if (e.key === " ") reel.onclick(); else return;
  e.preventDefault();
};
// A brand's name in the text brings up its video here.
says.addEventListener("click", (e) => {
  const i = VIDEOS.findIndex((v) => v.link === e.target.closest("a")?.href);
  if (!on || i < 0 || e.metaKey || e.ctrlKey || e.shiftKey) return;
  e.preventDefault(); go(i);
});

// Beside the text if there's room, or else in the sky above it or the street below it, whichever fits a bigger phone.
function lay() {
  const area = desktop.getBoundingClientRect(), name = document.querySelector(".name img").getBoundingClientRect(), box = says.getBoundingClientRect(), keys = 50, gap = 10;
  const words = [...says.querySelectorAll("p span")].map((w) => w.getBoundingClientRect());
  const right = Math.max(box.left, ...words.map((r) => r.right)) + 20, low = Math.max(box.top, ...words.map((r) => r.bottom));
  const px = document.getElementById("scene").offsetWidth / 480, roof = name.bottom + gap + (still.matches || name.bottom + 19 * px >= box.top ? 0 : 19 * px);      // leaves the plane its lane under the name, when it has one
  const soft = 11 * px;       // the fog reaches a little past the words
  const size = (w, h, most) => Math.floor(Math.min(w / W, h / H, most) * 4) / 4;
  const beside = size(area.right - right - keys - gap, area.bottom - roof - gap, 4), above = size(area.width - keys * 2, box.top - soft - roof, 3), below = size(area.width - keys * 2, area.bottom - low - soft - gap, 3);
  const side = beside >= 1.5 || beside >= Math.max(above, below);
  let u, x, y, top, end;
  if (side) { u = Math.max(.75, beside); x = right + (area.right - right - gap - W * u - keys) / 2; top = roof; end = area.bottom - gap; }
  else { [u, top, end] = above * 1.1 >= below ? [above, roof, box.top - soft] : [below, low + soft, area.bottom - gap]; u = Math.max(1, u); x = area.left + (area.width - W * u) / 2; }
  y = top + Math.max(0, (end - top - H * u) / 2);
  window.fogStop = on && side ? x - 2 * px : Infinity;                  // the fog thins out before it gets to the phone: see fog.js
  phone.style.setProperty("--u", `${u}px`);
  phone.style.setProperty("--fit", 80 * u / 300);                            // the player thinks it's 300 wide, so its buttons shrink along
  Object.assign(phone.style, { left: `${Math.round(x - area.left)}px`, top: `${Math.round(y - area.top)}px` });
  if (at > 0) reel.scrollTop = at * reel.clientHeight;
}
new MutationObserver(() => on && lay()).observe(says, { childList: true });
function check() {
  on = location.hash === "#filters";
  phone.classList.toggle("on", on);
  if (on) { lay(); land(Math.max(0, at), 900); }
  else { window.fogStop = Infinity; clearTimeout(timer); frame?.remove(); frame = null; playing = false; }
}
addEventListener("resize", lay);
addEventListener("load", lay);
new ResizeObserver(lay).observe(desktop);
new ResizeObserver(lay).observe(document.getElementById("scene"));
new ResizeObserver(lay).observe(document.querySelector(".name img"));
addEventListener("hashchange", check);
land(0);
check();
})();
