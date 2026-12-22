// Boot, input, and the sidebar: inventory, locks, notebook, hints, timer.
// The room is canvas (room-art.js); every rule lives in puzzles.js.

import { freshState, poseForShot, objective, nextHint, ITEMS } from "./state.js";
import { drawRoom, HOTSPOTS, W, H } from "./room-art.js";
import { createPuzzles } from "./puzzles.js";
import { renderPanel, pressKey } from "./panels.js";
import { sfx } from "./audio.js";

const canvas = document.getElementById("room");
const ctx = canvas.getContext("2d");
const toastEl = document.getElementById("toast");
const panelEl = document.getElementById("panel");
const inventoryEl = document.getElementById("inventory");
const notebookEl = document.getElementById("notebook");
const timerEl = document.getElementById("timer");
const movesEl = document.getElementById("moves");

let state = freshState();
const shot = new URLSearchParams(location.search).get("shot");
if (shot) poseForShot(state, shot);

let toastTimer = null;
const ui = {
  toast(text) {
    toastEl.textContent = text;
    toastEl.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove("show"), 5200);
  },
  openPanel(name) {
    state.panel = name;
    if (name === "keypad") state.keypadEntry = "";
    ui.refresh();
  },
  closePanel() {
    state.panel = null;
    state.dialProgress = state.drawerOpen ? state.dialProgress : [];
    ui.refresh();
  },
  keySound(digit) {
    if (/^[0-9]$/.test(digit)) sfx.keypad(digit);
    else sfx.click();
  },
  refresh() {
    renderSidebar();
    renderPanel(panelEl, state, puzzles, ui);
  },
};

const puzzles = createPuzzles(state, ui);

function renderSidebar() {
  const locks = [
    ["lock-chain", state.chainOpen],
    ["lock-keypad", state.keypadOpen],
    ["lock-keyhole", state.escaped],
  ];
  for (const [id, open] of locks) {
    const el = document.getElementById(id);
    el.classList.toggle("open", open);
    el.querySelector("em").textContent = open ? "open" : "locked";
  }
  inventoryEl.innerHTML = state.inventory.length
    ? state.inventory.map((id) => `
        <button class="item ${state.selected === id ? "selected" : ""}" type="button" data-item="${id}"
          title="${ITEMS[id].blurb}">
          <span class="icon">${ITEMS[id].icon}</span>
          <span class="name">${ITEMS[id].name}</span>
        </button>`).join("")
    : `<span class="empty-inv">Nothing yet. The room is full of things, though.</span>`;
  inventoryEl.querySelectorAll(".item").forEach((btn) =>
    btn.addEventListener("click", () => {
      const id = btn.dataset.item;
      state.selected = state.selected === id ? null : id;
      puzzles.useItem(id);
    }));
  notebookEl.textContent = objective(state);
  movesEl.textContent = String(state.moves);
}

function canvasPoint(event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((event.clientX - rect.left) / rect.width) * W,
    y: ((event.clientY - rect.top) / rect.height) * H,
  };
}

function hotspotAt(x, y) {
  // Small, specific locks win over the big door behind them.
  const byArea = [...HOTSPOTS].sort((a, b) => a.w * a.h - b.w * b.h);
  return byArea.find((h) => x >= h.x && x <= h.x + h.w && y >= h.y && y <= h.y + h.h) || null;
}

canvas.addEventListener("pointermove", (event) => {
  const p = canvasPoint(event);
  const spot = hotspotAt(p.x, p.y);
  state.hover = spot ? spot.id : null;
  canvas.style.cursor = spot ? "pointer" : "default";
});
canvas.addEventListener("pointerleave", () => { state.hover = null; });
canvas.addEventListener("click", (event) => {
  if (state.panel) return;
  const p = canvasPoint(event);
  const spot = hotspotAt(p.x, p.y);
  if (spot) puzzles.clickHotspot(spot.id);
  else ui.toast("Dust, wallpaper, and good intentions. Try something that catches the light.");
});

document.getElementById("hint-btn").addEventListener("click", giveHint);
document.getElementById("reset-btn").addEventListener("click", resetGame);
const soundBtn = document.getElementById("sound-btn");
soundBtn.addEventListener("click", () => {
  state.sound = !state.sound;
  soundBtn.textContent = `Sound: ${state.sound ? "on" : "off"}`;
  if (state.sound) sfx.click();
});

function giveHint() {
  state.hintsUsed += 1;
  ui.toast(`Hint: ${nextHint(state)}`);
}

function resetGame() {
  const sound = state.sound;
  state = freshState();
  state.sound = sound;
  Object.assign(puzzles, createPuzzles(state, ui));
  ui.toast("The room resets. The clock stops at twelve, waiting to be understood.");
  ui.refresh();
}

window.addEventListener("keydown", (event) => {
  const key = event.key;
  if (key === "Escape" && state.panel) { ui.closePanel(); return; }
  if (state.panel === "keypad" && /^[0-9]$/.test(key)) { pressKey(state, puzzles, ui, key); return; }
  if (state.panel === "keypad" && key === "Backspace") { pressKey(state, puzzles, ui, "⌫"); return; }
  if (state.panel === "keypad" && key === "Enter") { pressKey(state, puzzles, ui, "⏎"); return; }
  if (key === "h" || key === "H") giveHint();
  if (key === "r" || key === "R") resetGame();
});

function tickTimer() {
  const end = state.escapedAt || Date.now();
  const secs = Math.max(0, Math.floor((end - state.startedAt) / 1000));
  timerEl.textContent = `${String(Math.floor(secs / 60)).padStart(2, "0")}:${String(secs % 60).padStart(2, "0")}`;
}
setInterval(tickTimer, 500);
tickTimer();

function frame(t) {
  drawRoom(ctx, state, shot ? 1200 : t);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

ui.refresh();
if (state.message) ui.toast(state.message);
else ui.toast("You wake in the clockmaker's room. The door wears three locks — and the portrait is watching.");

// A tiny handle for the maker's own playthrough checks.
window.__escapeRoom = { get state() { return state; }, puzzles, ui };
