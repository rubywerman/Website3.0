// It snows on the city while you point at the TahoeChains.com link, and clears up when you leave.
// Drawn in the scene's own pixels, over the view and behind the words.
(() => {
const LINK = 'a[href*="tahoechains.com"]', COME = 900, GO = 1800;       // ms to thicken, and to clear
const says = document.getElementById("says"), scene = document.getElementById("scene"), still = matchMedia("(prefers-reduced-motion: reduce)");
const canvas = document.createElement("canvas"), g = canvas.getContext("2d");
canvas.className = "flight"; canvas.hidden = true; canvas.style.top = 0;
canvas.setAttribute("aria-hidden", "true");
scene.after(canvas);

let flakes = [], much = 0, want = 0, last = 0, running = false;
function size() {
  const px = scene.offsetWidth / 480;
  if (!px || !innerWidth) return;
  canvas.width = Math.ceil(innerWidth / px); canvas.height = Math.ceil(innerHeight / px);
  Object.assign(canvas.style, { width: `${canvas.width * px}px`, height: `${canvas.height * px}px` });
  flakes = Array.from({ length: Math.round(canvas.width * canvas.height / 75) }, (_, i, near = i % 5 === 0) => ({
    x: Math.random() * canvas.width, y: Math.random() * canvas.height, big: near ? 2 : 1, near,
    fall: near ? 26 + Math.random() * 12 : 13 + Math.random() * 9, sway: 1 + Math.random() * 3, turn: Math.random() * 6.3, rank: Math.random() }));
}
function draw(now) {
  const dt = Math.min(100, now - last);
  if (dt >= 40) {
    last = now;
    much = Math.max(0, Math.min(1, much + (want ? dt / COME : -dt / GO)));
    g.clearRect(0, 0, canvas.width, canvas.height);
    if (!much && !want) { running = false; canvas.hidden = true; return; }
    const w = canvas.width, h = canvas.height, far = { night: "#b9b8e0", blue: "#cfcdec" }[document.body.dataset.time] ?? "#eef4fc";
    for (const f of flakes) {
      f.y = (f.y + f.fall * dt / 1000) % h; f.x = (f.x + (f.near ? 5 : 3) * dt / 1000) % w;
      if (f.rank >= much) continue;
      g.fillStyle = f.near ? "#ffffff" : far;
      g.fillRect(Math.round(f.x + Math.sin(now / 900 + f.turn) * f.sway), Math.floor(f.y), f.big, f.big);
    }
  }
  requestAnimationFrame(draw);
}
function snow(yes) {
  want = yes && !still.matches ? 1 : 0;
  if (!want || running) return;
  size(); canvas.hidden = false; running = true; last = performance.now();
  requestAnimationFrame(draw);
}
const look = () => snow(!!says.querySelector(`${LINK}:hover, ${LINK}:focus-visible`));
for (const type of ["pointerover", "pointerout", "pointercancel", "focusin", "focusout"]) says.addEventListener(type, () => requestAnimationFrame(look));
says.addEventListener("pointerleave", () => snow(false));
new MutationObserver(look).observe(says, { childList: true });       // off to another page
addEventListener("resize", () => running && size());
})();
