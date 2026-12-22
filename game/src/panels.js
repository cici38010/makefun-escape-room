// Close-up panels: the symbol dial, the clock hands, and the door keypad.
// Big, readable, keyboard-friendly — each one is a lock you can touch.

const SYMBOLS = [
  { id: "moon", glyph: "☾", name: "Moon" },
  { id: "star", glyph: "★", name: "Star" },
  { id: "comet", glyph: "☄", name: "Comet" },
  { id: "sun", glyph: "☀", name: "Sun" },
];

export function renderPanel(el, state, puzzles, ui) {
  if (!state.panel) {
    el.hidden = true;
    el.innerHTML = "";
    return;
  }
  el.hidden = false;
  if (state.panel === "dial") renderDial(el, state, puzzles, ui);
  else if (state.panel === "clock") renderClock(el, state, puzzles, ui);
  else if (state.panel === "keypad") renderKeypad(el, state, puzzles, ui);
}

function card(el, title, bodyHtml) {
  el.innerHTML = `<div class="card"><h3>${title}</h3>${bodyHtml}
    <button class="close" type="button">Step back <kbd>Esc</kbd></button></div>`;
  return el.querySelector(".card");
}

function wireClose(el, ui) {
  el.querySelector(".close").addEventListener("click", () => ui.closePanel());
  el.addEventListener("pointerdown", (e) => { if (e.target === el) ui.closePanel(); });
}

function renderDial(el, state, puzzles, ui) {
  const pressed = state.dialProgress
    .map((id) => SYMBOLS.find((s) => s.id === id)?.glyph || "?")
    .join(" ");
  const cardEl = card(el, "The symbol dial", `
    <p>Four brass sky-signs. Press them in the order the room taught you.</p>
    <div class="seq" aria-label="Pressed so far">${pressed || "· · · ·"}</div>
    <div class="dial-row">
      ${SYMBOLS.map((s) => `<button class="dial-btn" type="button" data-symbol="${s.id}" aria-label="${s.name}">${s.glyph}</button>`).join("")}
    </div>`);
  cardEl.querySelectorAll(".dial-btn").forEach((btn) =>
    btn.addEventListener("click", () => puzzles.pressDial(btn.dataset.symbol)));
  wireClose(el, ui);
}

function renderClock(el, state, puzzles, ui) {
  const { hour, minute } = state.clockSet;
  const cardEl = card(el, "The great clock", `
    <p>The hands move freely now. Set the minute that mattered, then let it chime.</p>
    <div class="time-set">
      <div class="col">
        <button type="button" data-step="h+1" aria-label="Hour up">▲</button>
        <span id="hour-read">${hour}</span>
        <button type="button" data-step="h-1" aria-label="Hour down">▼</button>
      </div>
      <span>:</span>
      <div class="col">
        <button type="button" data-step="m+5" aria-label="Minutes up five">▲</button>
        <span id="minute-read">${String(minute).padStart(2, "0")}</span>
        <button type="button" data-step="m-5" aria-label="Minutes down five">▼</button>
      </div>
    </div>
    <button class="primary" type="button" id="chime-btn">Let it chime</button>`);
  cardEl.querySelectorAll("[data-step]").forEach((btn) =>
    btn.addEventListener("click", () => {
      let { hour: h, minute: m } = state.clockSet;
      const step = btn.dataset.step;
      if (step === "h+1") h = (h % 12) + 1;
      if (step === "h-1") h = ((h + 10) % 12) + 1;
      if (step === "m+5") m = (m + 5) % 60;
      if (step === "m-5") m = (m + 55) % 60;
      puzzles.setClock(h, m);
      ui.refresh();
    }));
  cardEl.querySelector("#chime-btn").addEventListener("click", () => puzzles.confirmClock());
  wireClose(el, ui);
}

function renderKeypad(el, state, puzzles, ui) {
  if (!state.keypadEntry) state.keypadEntry = "";
  const shown = (state.keypadEntry + "····").slice(0, 4).split("").join(" ");
  const cardEl = card(el, "The keypad lock", `
    <p>${state.inventory.includes("codeCard")
      ? "The engraved card said four digits. The door is listening."
      : "Four digits. The room knows them; do you?"}</p>
    <div class="readout" aria-label="Code entry">${shown}</div>
    <div class="pad-grid">
      ${[1, 2, 3, 4, 5, 6, 7, 8, 9, "⌫", 0, "⏎"].map((d) =>
        `<button class="pad-btn" type="button" data-digit="${d}" aria-label="${d}">${d}</button>`).join("")}
    </div>`);
  cardEl.querySelectorAll(".pad-btn").forEach((btn) =>
    btn.addEventListener("click", () => pressKey(state, puzzles, ui, btn.dataset.digit)));
  wireClose(el, ui);
}

export function pressKey(state, puzzles, ui, digit) {
  if (state.sound) ui.keySound(digit);
  if (digit === "⌫") {
    state.keypadEntry = (state.keypadEntry || "").slice(0, -1);
  } else if (digit === "⏎") {
    const code = state.keypadEntry || "";
    state.keypadEntry = "";
    puzzles.submitCode(code);
    return;
  } else if ((state.keypadEntry || "").length < 4) {
    state.keypadEntry = (state.keypadEntry || "") + digit;
    if (state.keypadEntry.length === 4) {
      const code = state.keypadEntry;
      state.keypadEntry = "";
      puzzles.submitCode(code);
      return;
    }
  }
  ui.refresh();
}
