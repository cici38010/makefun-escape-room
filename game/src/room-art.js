// The room itself, painted on canvas: one frame, everything readable at a
// glance — portrait clue, symbol-dial drawer, great clock, bookshelf safe,
// and a door wearing all three locks. Light does the storytelling: cold
// moonlight from the window, one warm lamp, dawn when you escape.

export const W = 960;
export const H = 640;

export const HOTSPOTS = [
  { id: "clock", label: "The great clock", x: 62, y: 78, w: 158, h: 452 },
  { id: "window", label: "Moonlit window", x: 238, y: 84, w: 118, h: 212 },
  { id: "plant", label: "Plant pot", x: 240, y: 408, w: 96, h: 122 },
  { id: "portrait", label: "The portrait", x: 388, y: 62, w: 196, h: 196 },
  { id: "drawer", label: "Symbol-dial drawer", x: 372, y: 404, w: 228, h: 74 },
  { id: "lamp", label: "Desk lamp", x: 560, y: 318, w: 74, h: 92 },
  { id: "safe", label: "Bookshelf", x: 634, y: 128, w: 128, h: 402 },
  { id: "chain", label: "Chain lock", x: 792, y: 196, w: 128, h: 64 },
  { id: "keypad", label: "Keypad lock", x: 828, y: 300, w: 66, h: 96 },
  { id: "keyhole", label: "Keyhole", x: 800, y: 414, w: 52, h: 58 },
];

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
}
function fillRR(ctx, x, y, w, h, r, style) {
  rr(ctx, x, y, w, h, r);
  ctx.fillStyle = style;
  ctx.fill();
}
function grad(ctx, x0, y0, x1, y1, stops) {
  const g = ctx.createLinearGradient(x0, y0, x1, y1);
  for (const [at, color] of stops) g.addColorStop(at, color);
  return g;
}
function glow(ctx, x, y, radius, color) {
  const g = ctx.createRadialGradient(x, y, 0, x, y, radius);
  g.addColorStop(0, color);
  g.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = g;
  ctx.fillRect(x - radius, y - radius, radius * 2, radius * 2);
}
function shadowEllipse(ctx, x, y, rx, ry, alpha = 0.4) {
  ctx.save();
  ctx.fillStyle = `rgba(0,0,0,${alpha})`;
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawWallsAndFloor(ctx, state) {
  ctx.fillStyle = grad(ctx, 0, 0, 0, 470, [[0, "#3d2f4d"], [0.55, "#33263f"], [1, "#2a1f33"]]);
  ctx.fillRect(0, 0, W, 472);
  // wallpaper diamonds, barely there
  ctx.save();
  ctx.strokeStyle = "rgba(233,196,106,0.07)";
  ctx.lineWidth = 1;
  for (let x = -40; x < W + 40; x += 56) {
    for (let y = 8; y < 460; y += 56) {
      ctx.beginPath();
      ctx.moveTo(x, y + 14); ctx.lineTo(x + 14, y); ctx.lineTo(x + 28, y + 14); ctx.lineTo(x + 14, y + 28);
      ctx.closePath(); ctx.stroke();
    }
  }
  ctx.restore();
  // wainscot + skirting
  ctx.fillStyle = "#241a2e";
  ctx.fillRect(0, 430, W, 42);
  ctx.fillStyle = "rgba(233,196,106,0.25)";
  ctx.fillRect(0, 428, W, 3);
  // floorboards in perspective
  ctx.fillStyle = grad(ctx, 0, 472, 0, H, [[0, "#4a3421"], [1, "#2e1f13"]]);
  ctx.fillRect(0, 472, W, H - 472);
  ctx.save();
  ctx.strokeStyle = "rgba(0,0,0,0.35)";
  for (let i = 0; i <= 14; i++) {
    const xTop = i * 74 - 40;
    ctx.beginPath(); ctx.moveTo(xTop, 472); ctx.lineTo(xTop * 1.35 - 140, H); ctx.stroke();
  }
  for (const y of [500, 536, 582]) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); }
  ctx.restore();
  // rug
  shadowEllipse(ctx, 486, 586, 300, 42, 0.35);
  ctx.save();
  ctx.beginPath(); ctx.ellipse(486, 578, 292, 44, 0, 0, Math.PI * 2);
  ctx.fillStyle = grad(ctx, 200, 540, 780, 620, [[0, "#6d2436"], [0.5, "#832f42"], [1, "#5c1d2c"]]);
  ctx.fill();
  ctx.beginPath(); ctx.ellipse(486, 578, 258, 34, 0, 0, Math.PI * 2);
  ctx.strokeStyle = "rgba(233,196,106,0.65)"; ctx.lineWidth = 3; ctx.stroke();
  ctx.beginPath(); ctx.ellipse(486, 578, 170, 21, 0, 0, Math.PI * 2);
  ctx.strokeStyle = "rgba(233,196,106,0.4)"; ctx.lineWidth = 2; ctx.stroke();
  ctx.restore();
  if (state.escaped) glow(ctx, 860, 320, 420, "rgba(255,214,140,0.34)");
}

function drawWindow(ctx, t) {
  shadowEllipse(ctx, 298, 312, 74, 10, 0.3);
  fillRR(ctx, 238, 84, 118, 212, 8, "#1d1428");
  const sky = grad(ctx, 0, 92, 0, 290, [[0, "#101c3d"], [0.7, "#1d2c55"], [1, "#2c3a63"]]);
  fillRR(ctx, 248, 94, 98, 192, 5, sky);
  // stars + moon
  ctx.fillStyle = "#dfe8ff";
  const stars = [[262, 116], [292, 104], [322, 128], [272, 152], [330, 172], [258, 196], [306, 214], [336, 238], [282, 252]];
  for (const [x, y] of stars) { ctx.globalAlpha = 0.55 + 0.4 * Math.sin(t / 700 + x); ctx.fillRect(x, y, 2.4, 2.4); }
  ctx.globalAlpha = 1;
  glow(ctx, 316, 132, 46, "rgba(220,232,255,0.5)");
  ctx.beginPath(); ctx.arc(316, 132, 17, 0, Math.PI * 2); ctx.fillStyle = "#f2f5e8"; ctx.fill();
  ctx.beginPath(); ctx.arc(324, 126, 15, 0, Math.PI * 2); ctx.fillStyle = "#16234a"; ctx.fill();
  // rooftops
  ctx.fillStyle = "#0d1328";
  ctx.beginPath();
  ctx.moveTo(248, 286); ctx.lineTo(248, 252); ctx.lineTo(278, 236); ctx.lineTo(304, 252); ctx.lineTo(304, 262);
  ctx.lineTo(326, 248); ctx.lineTo(346, 260); ctx.lineTo(346, 286); ctx.closePath(); ctx.fill();
  ctx.fillStyle = "#ffd98a";
  ctx.fillRect(266, 262, 6, 8); ctx.fillRect(318, 266, 6, 8);
  // frame bars + sill + curtains
  ctx.fillStyle = "#2c1e14";
  ctx.fillRect(292, 94, 7, 192); ctx.fillRect(248, 184, 98, 7);
  fillRR(ctx, 230, 292, 134, 12, 4, "#3a2817");
  for (const side of [0, 1]) {
    const x = side ? 336 : 238;
    ctx.fillStyle = grad(ctx, x, 84, x + 26, 84, [[0, "#5c1d2c"], [1, "#7d2a3d"]]);
    ctx.beginPath();
    ctx.moveTo(x, 84); ctx.lineTo(x + 24, 84); ctx.quadraticCurveTo(x + 10, 190, x + 20, 300);
    ctx.lineTo(x, 300); ctx.closePath(); ctx.fill();
  }
  // moonbeam pooling on the floor
  ctx.save();
  ctx.globalAlpha = 0.13;
  ctx.fillStyle = "#bcd2ff";
  ctx.beginPath();
  ctx.moveTo(258, 300); ctx.lineTo(344, 300); ctx.lineTo(470, 610); ctx.lineTo(300, 610);
  ctx.closePath(); ctx.fill();
  ctx.restore();
}

function symbolGlyph(ctx, symbol, x, y, size, color) {
  ctx.save();
  ctx.fillStyle = color;
  ctx.strokeStyle = color;
  ctx.translate(x, y);
  if (symbol === "moon") {
    ctx.beginPath(); ctx.arc(0, 0, size, 0, Math.PI * 2); ctx.fill();
    ctx.globalCompositeOperation = "destination-out";
    ctx.beginPath(); ctx.arc(size * 0.45, -size * 0.3, size * 0.82, 0, Math.PI * 2); ctx.fill();
  } else if (symbol === "star") {
    ctx.beginPath();
    for (let i = 0; i < 10; i++) {
      const r = i % 2 ? size * 0.45 : size;
      const a = -Math.PI / 2 + (i * Math.PI) / 5;
      ctx[i ? "lineTo" : "moveTo"](Math.cos(a) * r, Math.sin(a) * r);
    }
    ctx.closePath(); ctx.fill();
  } else if (symbol === "sun") {
    ctx.lineWidth = Math.max(2, size * 0.22);
    for (let i = 0; i < 8; i++) {
      const a = (i * Math.PI) / 4;
      ctx.beginPath();
      ctx.moveTo(Math.cos(a) * size * 0.72, Math.sin(a) * size * 0.72);
      ctx.lineTo(Math.cos(a) * size * 1.12, Math.sin(a) * size * 1.12);
      ctx.stroke();
    }
    ctx.beginPath(); ctx.arc(0, 0, size * 0.58, 0, Math.PI * 2); ctx.fill();
  } else { // comet: bright head, three tapering tail streaks
    ctx.lineCap = "round";
    for (const [off, len, w] of [[-0.42, 0.95, 0.16], [0, 1.25, 0.24], [0.42, 0.95, 0.16]]) {
      ctx.lineWidth = Math.max(1.6, size * w);
      ctx.beginPath();
      ctx.moveTo(size * 0.18, -size * 0.18 + off * size * 0.5);
      ctx.lineTo(-size * len, size * len * 0.82 + off * size * 0.72);
      ctx.stroke();
    }
    glow(ctx, size * 0.38, -size * 0.38, size * 1.1, "rgba(255,233,176,0.45)");
    ctx.beginPath(); ctx.arc(size * 0.38, -size * 0.38, size * 0.4, 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore();
}

function drawPortrait(ctx, state) {
  shadowEllipse(ctx, 486, 272, 104, 10, 0.3);
  fillRR(ctx, 388, 62, 196, 196, 6, grad(ctx, 388, 62, 584, 258, [[0, "#8a6a35"], [0.5, "#c9a45c"], [1, "#7a5c2c"]]));
  fillRR(ctx, 398, 72, 176, 176, 4, "#241a30");
  const sky = grad(ctx, 0, 78, 0, 242, [[0, "#1b2a52"], [0.62, "#4a3560"], [1, "#8a4a52"]]);
  fillRR(ctx, 404, 78, 164, 164, 3, sky);
  // the clue, hidden in plain sight: a column of four sky-signs
  const signs = ["moon", "star", "comet", "sun"];
  signs.forEach((s, i) => {
    const y = 104 + i * 36;
    if (state.seenPortrait) glow(ctx, 448, y, 26, "rgba(255,217,138,0.35)");
    symbolGlyph(ctx, s, 448, y, 12, "#ffe9b0");
  });
  // hills, a tiny house, a path of light
  ctx.fillStyle = "#1e2a3a";
  ctx.beginPath();
  ctx.moveTo(404, 242); ctx.quadraticCurveTo(470, 196, 520, 222); ctx.quadraticCurveTo(550, 208, 568, 224);
  ctx.lineTo(568, 242); ctx.closePath(); ctx.fill();
  ctx.fillStyle = "#120e1c";
  ctx.fillRect(508, 204, 26, 20);
  ctx.beginPath(); ctx.moveTo(504, 205); ctx.lineTo(521, 192); ctx.lineTo(538, 205); ctx.closePath(); ctx.fill();
  ctx.fillStyle = "#ffd98a"; ctx.fillRect(517, 212, 7, 9);
  ctx.save();
  ctx.strokeStyle = "rgba(255,233,176,0.75)"; ctx.lineWidth = 2; ctx.setLineDash([3, 5]);
  ctx.beginPath(); ctx.moveTo(448, 216); ctx.quadraticCurveTo(478, 228, 512, 220); ctx.stroke();
  ctx.restore();
  // plaque
  fillRR(ctx, 446, 262, 80, 15, 4, "#c9a45c");
  ctx.fillStyle = "#3a2a12"; ctx.font = "italic 10px Georgia"; ctx.textAlign = "center";
  ctx.fillText("read the sky", 486, 273);
}

function drawClock(ctx, state, t) {
  shadowEllipse(ctx, 141, 540, 92, 13, 0.45);
  const wood = grad(ctx, 62, 78, 220, 530, [[0, "#5a3a20"], [0.5, "#6e4726"], [1, "#452b16"]]);
  fillRR(ctx, 70, 92, 142, 438, 10, wood);
  fillRR(ctx, 62, 78, 158, 30, 12, "#4c3018");
  ctx.beginPath(); ctx.arc(141, 78, 30, Math.PI, 0); ctx.fillStyle = "#5a3a20"; ctx.fill();
  symbolGlyph(ctx, "moon", 141, 66, 11, "#e9c46a");
  // face
  glow(ctx, 141, 168, 86, "rgba(255,217,138,0.16)");
  ctx.beginPath(); ctx.arc(141, 168, 57, 0, Math.PI * 2);
  ctx.fillStyle = grad(ctx, 90, 112, 192, 224, [[0, "#f7ecd2"], [1, "#e2cda2"]]); ctx.fill();
  ctx.lineWidth = 6; ctx.strokeStyle = "#8a6a35"; ctx.stroke();
  ctx.fillStyle = "#3a2a12"; ctx.font = "bold 15px Georgia"; ctx.textAlign = "center"; ctx.textBaseline = "middle";
  const numerals = ["XII", "III", "VI", "IX"];
  numerals.forEach((n, i) => {
    const a = (i * Math.PI) / 2 - Math.PI / 2;
    ctx.fillText(n, 141 + Math.cos(a) * 41, 168 + Math.sin(a) * 41);
  });
  for (let i = 0; i < 12; i++) {
    const a = (i * Math.PI) / 6;
    ctx.beginPath();
    ctx.moveTo(141 + Math.cos(a) * 50, 168 + Math.sin(a) * 50);
    ctx.lineTo(141 + Math.cos(a) * 54, 168 + Math.sin(a) * 54);
    ctx.lineWidth = 2; ctx.strokeStyle = "#6e5326"; ctx.stroke();
  }
  const { hour, minute } = state.clockSet;
  const hourA = (((hour % 12) + minute / 60) / 12) * Math.PI * 2 - Math.PI / 2;
  const minA = (minute / 60) * Math.PI * 2 - Math.PI / 2;
  ctx.lineCap = "round";
  ctx.beginPath(); ctx.moveTo(141, 168); ctx.lineTo(141 + Math.cos(hourA) * 30, 168 + Math.sin(hourA) * 30);
  ctx.lineWidth = 6; ctx.strokeStyle = "#2c1e10"; ctx.stroke();
  ctx.beginPath(); ctx.moveTo(141, 168); ctx.lineTo(141 + Math.cos(minA) * 45, 168 + Math.sin(minA) * 45);
  ctx.lineWidth = 4; ctx.stroke();
  ctx.beginPath(); ctx.arc(141, 168, 6, 0, Math.PI * 2); ctx.fillStyle = "#8a6a35"; ctx.fill();
  // glass door, pendulum, weights
  fillRR(ctx, 88, 244, 106, 252, 8, "rgba(16,12,24,0.82)");
  ctx.strokeStyle = "rgba(233,196,106,0.5)"; ctx.lineWidth = 2; rr(ctx, 88, 244, 106, 252, 8); ctx.stroke();
  const swing = state.safeOpen || state.escaped ? Math.sin(t / 480) * 0.32 : 0.06;
  ctx.save();
  ctx.translate(141, 258); ctx.rotate(swing);
  ctx.fillStyle = "#c9a45c"; ctx.fillRect(-2, 0, 4, 168);
  ctx.beginPath(); ctx.arc(0, 184, 24, 0, Math.PI * 2);
  ctx.fillStyle = grad(ctx, -24, 160, 24, 208, [[0, "#f0d48a"], [1, "#9a7434"]]); ctx.fill();
  symbolGlyph(ctx, "sun", 0, 184, 10, "#6e5326");
  ctx.restore();
  for (const x of [104, 178]) {
    ctx.fillStyle = "#8a6a35"; ctx.fillRect(x - 1, 258, 2, 120);
    fillRR(ctx, x - 7, 378, 14, 44, 6, "#6e5326");
  }
  // screwed panel hint at the base
  if (!state.clockPanelOpen) {
    fillRR(ctx, 102, 500, 78, 22, 5, "rgba(0,0,0,0.35)");
    ctx.fillStyle = "#d8c08a";
    for (const x of [110, 172]) { ctx.beginPath(); ctx.arc(x, 511, 3.4, 0, Math.PI * 2); ctx.fill(); }
  } else {
    ctx.fillStyle = "#9fe8a8"; ctx.font = "italic 12px Georgia"; ctx.textAlign = "center";
    ctx.fillText("hands free", 141, 515);
  }
  ctx.textBaseline = "alphabetic";
}

function drawPlant(ctx, state) {
  shadowEllipse(ctx, 288, 534, 56, 9, 0.4);
  ctx.strokeStyle = "#3f6b3a"; ctx.lineWidth = 4; ctx.lineCap = "round";
  const leaves = [[288, 470, 246, 408], [288, 470, 272, 396], [288, 470, 304, 392], [288, 470, 332, 414], [288, 470, 258, 434], [288, 470, 322, 442]];
  for (const [x0, y0, x1, y1] of leaves) {
    ctx.beginPath(); ctx.moveTo(x0, y0); ctx.quadraticCurveTo((x0 + x1) / 2 + 8, (y0 + y1) / 2, x1, y1); ctx.stroke();
    ctx.save(); ctx.translate(x1, y1); ctx.rotate(Math.atan2(y1 - y0, x1 - x0) + 0.7);
    ctx.beginPath(); ctx.ellipse(0, 0, 17, 7, 0, 0, Math.PI * 2);
    ctx.fillStyle = "#4d7d45"; ctx.fill(); ctx.restore();
  }
  ctx.beginPath();
  ctx.moveTo(254, 472); ctx.lineTo(322, 472); ctx.lineTo(312, 530); ctx.lineTo(264, 530); ctx.closePath();
  ctx.fillStyle = grad(ctx, 254, 472, 322, 530, [[0, "#a8542f"], [1, "#7c3a1f"]]); ctx.fill();
  fillRR(ctx, 248, 458, 80, 18, 5, "#b95f36");
  if (!state.plantSearched) {
    // a glint in the soil — something flat and metal
    ctx.save(); ctx.translate(306, 452); ctx.rotate(0.7);
    ctx.fillStyle = "#cfd6dd"; ctx.fillRect(-2.5, -20, 5, 22);
    fillRR(ctx, -5, 0, 10, 16, 4, "#c0392b");
    ctx.restore();
    glow(ctx, 306, 440, 22, "rgba(255,240,200,0.4)");
  }
}

function drawDesk(ctx, state, t) {
  shadowEllipse(ctx, 486, 536, 170, 14, 0.45);
  // top + legs + body
  fillRR(ctx, 344, 392, 284, 18, 5, grad(ctx, 344, 392, 628, 410, [[0, "#7a5228"], [1, "#5a3a1c"]]));
  fillRR(ctx, 356, 410, 260, 96, 6, grad(ctx, 356, 410, 616, 506, [[0, "#64431f"], [1, "#4a2f15"]]));
  for (const x of [362, 596]) fillRR(ctx, x, 500, 16, 34, 4, "#3d2812");
  // drawer front with the symbol dial
  const open = state.drawerOpen;
  fillRR(ctx, 372, 404 + (open ? 14 : 0), 228, 66, 7, open ? "#2e1f10" : "#75502a");
  ctx.strokeStyle = "rgba(233,196,106,0.55)"; ctx.lineWidth = 2;
  rr(ctx, 372, 404 + (open ? 14 : 0), 228, 66, 7); ctx.stroke();
  if (open) {
    ctx.fillStyle = "#e9c46a"; ctx.font = "italic 14px Georgia"; ctx.textAlign = "center";
    ctx.fillText("the drawer gave up its secret", 486, 438);
    ["moon", "star", "comet", "sun"].forEach((s, i) => {
      const x = 438 + i * 32;
      ctx.beginPath(); ctx.arc(x, 460, 12, 0, Math.PI * 2);
      ctx.fillStyle = "#5c451f"; ctx.fill();
      ctx.strokeStyle = "rgba(255,233,176,0.7)"; ctx.lineWidth = 1.4; ctx.stroke();
      symbolGlyph(ctx, s, x, 460, 6.5, "#ffe9b0");
    });
  } else {
    const signs = ["moon", "star", "comet", "sun"];
    signs.forEach((s, i) => {
      const x = 420 + i * 44;
      ctx.beginPath(); ctx.arc(x, 437, 17, 0, Math.PI * 2);
      ctx.fillStyle = grad(ctx, x - 17, 420, x + 17, 454, [[0, "#8a6a35"], [1, "#5c451f"]]); ctx.fill();
      ctx.strokeStyle = "rgba(255,233,176,0.7)"; ctx.lineWidth = 1.6; ctx.stroke();
      symbolGlyph(ctx, s, x, 437, 9, "#ffe9b0");
    });
    ctx.fillStyle = "#e6d7b4"; ctx.font = "italic 11.5px Georgia"; ctx.textAlign = "center";
    ctx.fillText("press the sky in order", 486, 466);
  }
  // papers, inkwell, a stopped pocket watch on the desk
  ctx.save(); ctx.translate(402, 382); ctx.rotate(-0.06);
  fillRR(ctx, -34, -12, 68, 24, 2, "#efe3c2");
  ctx.strokeStyle = "rgba(90,70,40,0.6)"; ctx.lineWidth = 1;
  for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.moveTo(-26, -5 + i * 6); ctx.lineTo(24 - i * 7, -5 + i * 6); ctx.stroke(); }
  ctx.restore();
  ctx.beginPath(); ctx.arc(486, 384, 13, 0, Math.PI * 2);
  ctx.fillStyle = "#f7ecd2"; ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = "#c9a45c"; ctx.stroke();
  ctx.beginPath(); ctx.moveTo(486, 384); ctx.lineTo(492, 376); ctx.moveTo(486, 384); ctx.lineTo(480, 380);
  ctx.lineWidth = 2; ctx.strokeStyle = "#3a2a12"; ctx.stroke();
  // lamp with a breathing glow
  const flicker = 0.92 + 0.08 * Math.sin(t / 160) * Math.sin(t / 57);
  glow(ctx, 596, 348, 190 * flicker, "rgba(255,186,92,0.30)");
  ctx.fillStyle = "#2c1e10"; ctx.fillRect(592, 360, 7, 34);
  fillRR(ctx, 578, 390, 36, 7, 3, "#2c1e10");
  ctx.beginPath();
  ctx.moveTo(570, 362); ctx.lineTo(622, 362); ctx.lineTo(608, 326); ctx.lineTo(584, 326); ctx.closePath();
  ctx.fillStyle = grad(ctx, 570, 326, 622, 362, [[0, "#f2c879"], [1, "#c98f3d"]]); ctx.fill();
  glow(ctx, 596, 356, 34, "rgba(255,226,160,0.75)");
}

function drawBookshelf(ctx, state) {
  shadowEllipse(ctx, 698, 538, 78, 11, 0.45);
  fillRR(ctx, 634, 128, 128, 404, 8, grad(ctx, 634, 128, 762, 532, [[0, "#4c3018"], [1, "#38220f"]]));
  const palette = ["#7d2a3d", "#2e4a6b", "#3f6b3a", "#8a6a35", "#5b3a6e", "#a8542f", "#33555c"];
  let seed = 7;
  const rand = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
  for (let shelf = 0; shelf < 4; shelf++) {
    const y = 150 + shelf * 94;
    fillRR(ctx, 644, y + 72, 108, 9, 3, "#5a3a1c");
    if (shelf === 1 && state.safeOpen) {
      // the safe, revealed behind the books
      fillRR(ctx, 652, y + 2, 92, 70, 7, grad(ctx, 652, y, 744, y + 72, [[0, "#3c4652"], [1, "#232a33"]]));
      ctx.strokeStyle = "rgba(207,214,221,0.7)"; ctx.lineWidth = 2; rr(ctx, 652, y + 2, 92, 70, 7); ctx.stroke();
      ctx.beginPath(); ctx.arc(698, y + 37, 17, 0, Math.PI * 2);
      ctx.fillStyle = "#141a21"; ctx.fill(); ctx.strokeStyle = "#c9a45c"; ctx.stroke();
      symbolGlyph(ctx, "star", 698, y + 37, 8, "#e9c46a");
      glow(ctx, 698, y + 37, 44, "rgba(159,232,168,0.22)");
      continue;
    }
    let x = 648;
    while (x < 738) {
      const w = 11 + rand() * 9;
      const h = 52 + rand() * 18;
      if (shelf === 1 && x > 676 && x < 716) { x += w + 2; continue; } // a gap where the safe hides
      fillRR(ctx, x, y + 72 - h, w, h, 2, palette[Math.floor(rand() * palette.length)]);
      ctx.fillStyle = "rgba(233,196,106,0.75)";
      ctx.fillRect(x + 2, y + 78 - h, w - 4, 2.4);
      x += w + 2.5;
    }
    if (shelf === 1 && !state.safeOpen) {
      // one book leans, hiding something metal
      ctx.save(); ctx.translate(700, y + 72); ctx.rotate(0.24);
      fillRR(ctx, -7, -62, 14, 62, 2, "#7d2a3d");
      ctx.restore();
      ctx.fillStyle = "rgba(207,214,221,0.5)"; ctx.fillRect(688, y + 18, 26, 40);
    }
  }
  // a small orrery on top
  ctx.strokeStyle = "rgba(233,196,106,0.8)"; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.ellipse(698, 116, 42, 12, -0.18, 0, Math.PI * 2); ctx.stroke();
  ctx.beginPath(); ctx.arc(698, 112, 10, 0, Math.PI * 2); ctx.fillStyle = "#e9c46a"; ctx.fill();
  ctx.beginPath(); ctx.arc(736, 104, 6, 0, Math.PI * 2); ctx.fillStyle = "#7fb2d9"; ctx.fill();
  ctx.beginPath(); ctx.arc(664, 122, 5, 0, Math.PI * 2); ctx.fillStyle = "#d98a7f"; ctx.fill();
  ctx.fillStyle = "#2c1e10"; ctx.fillRect(694, 122, 8, 10);
}

function drawDoor(ctx, state, t) {
  shadowEllipse(ctx, 856, 548, 86, 12, 0.5);
  fillRR(ctx, 784, 84, 144, 458, 10, "#241708");
  const doorGrad = grad(ctx, 792, 92, 920, 542, [[0, "#5f3d1e"], [0.55, "#6e4726"], [1, "#4c2f16"]]);
  if (state.escaped) {
    // open door: dawn pours in, door leaf swung toward us
    const dawn = grad(ctx, 792, 92, 920, 542, [[0, "#ffe9b8"], [0.6, "#ffc978"], [1, "#ff9e5e"]]);
    fillRR(ctx, 792, 92, 128, 450, 8, dawn);
    ctx.beginPath(); ctx.arc(856, 210, 34, 0, Math.PI * 2); ctx.fillStyle = "#fff6da"; ctx.fill();
    glow(ctx, 856, 210, 110, "rgba(255,240,200,0.8)");
    ctx.fillStyle = "rgba(122,74,42,0.55)";
    ctx.beginPath();
    ctx.moveTo(792, 542); ctx.lineTo(792, 430); ctx.quadraticCurveTo(856, 396, 920, 436); ctx.lineTo(920, 542);
    ctx.closePath(); ctx.fill();
    ctx.save();
    // the swung leaf, seen edge-on at the left jamb so the dawn stays visible
    ctx.beginPath();
    ctx.moveTo(792, 92); ctx.lineTo(764, 116); ctx.lineTo(764, 556); ctx.lineTo(792, 542); ctx.closePath();
    ctx.fillStyle = grad(ctx, 764, 92, 792, 542, [[0, "#4c2f16"], [1, "#6e4726"]]); ctx.fill();
    ctx.strokeStyle = "rgba(233,196,106,0.6)"; ctx.lineWidth = 2; ctx.stroke();
    ctx.beginPath(); ctx.arc(780, 443, 6, 0, Math.PI * 2); ctx.fillStyle = "#c9a45c"; ctx.fill();
    ctx.restore();
    ctx.fillStyle = "#5a3a12"; ctx.font = "italic 17px Georgia"; ctx.textAlign = "center";
    ctx.fillText("morning", 856, 330);
    return;
  }
  fillRR(ctx, 792, 92, 128, 450, 8, doorGrad);
  for (const x of [824, 856, 888]) { ctx.fillStyle = "rgba(0,0,0,0.28)"; ctx.fillRect(x, 96, 3, 442); }
  for (const y of [128, 262, 396]) {
    fillRR(ctx, 806, y, 100, 104, 7, "rgba(0,0,0,0.16)");
    ctx.strokeStyle = "rgba(233,196,106,0.28)"; ctx.lineWidth = 2; rr(ctx, 806, y, 100, 104, 7); ctx.stroke();
  }
  // LOCK 1 — the chain, moon-stamped padlock
  ctx.save();
  ctx.strokeStyle = state.chainOpen ? "rgba(160,170,180,0.35)" : "#aab4be";
  ctx.lineWidth = 6; ctx.setLineDash([9, 6]);
  ctx.beginPath();
  if (state.chainOpen) { ctx.moveTo(800, 214); ctx.quadraticCurveTo(856, 268, 912, 214); }
  else { ctx.moveTo(794, 206); ctx.lineTo(918, 238); ctx.moveTo(794, 240); ctx.lineTo(918, 208); }
  ctx.stroke();
  ctx.restore();
  const lockY = state.chainOpen ? 248 : 222;
  fillRR(ctx, 838, lockY, 36, 32, 6, grad(ctx, 838, lockY, 874, lockY + 32, [[0, "#d8b26a"], [1, "#9a7434"]]));
  ctx.beginPath(); ctx.arc(856, lockY, 11, Math.PI, 0);
  ctx.lineWidth = 5; ctx.strokeStyle = "#c9cfd6"; ctx.stroke();
  symbolGlyph(ctx, "moon", 856, lockY + 16, 8, "#5c451f");
  if (state.chainOpen) { ctx.fillStyle = "#7ed38c"; ctx.font = "bold 13px Georgia"; ctx.textAlign = "center"; ctx.fillText("✓ open", 856, lockY + 48); }
  // LOCK 2 — the keypad, glowing digits
  fillRR(ctx, 828, 300, 66, 96, 9, grad(ctx, 828, 300, 894, 396, [[0, "#2c3540"], [1, "#171d26"]]));
  ctx.strokeStyle = state.keypadOpen ? "rgba(126,211,140,0.9)" : "rgba(159,232,168,0.55)";
  ctx.lineWidth = 2; rr(ctx, 828, 300, 66, 96, 9); ctx.stroke();
  fillRR(ctx, 836, 308, 50, 18, 4, "#0c1410");
  ctx.fillStyle = "#9fe8a8"; ctx.font = "bold 13px 'Courier New', monospace"; ctx.textAlign = "center";
  ctx.fillText(state.keypadOpen ? "OPEN" : "• • • •", 861, 322);
  for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) {
    fillRR(ctx, 837 + c * 17, 334 + r * 17, 13, 13, 3, "rgba(233,196,106,0.28)");
  }
  fillRR(ctx, 854, 385, 13, 8, 3, "rgba(233,196,106,0.28)");
  if (state.keypadOpen) glow(ctx, 861, 348, 62, "rgba(126,211,140,0.25)");
  // LOCK 3 — the keyhole plate
  ctx.beginPath(); ctx.arc(826, 443, 25, 0, Math.PI * 2);
  ctx.fillStyle = grad(ctx, 801, 418, 851, 468, [[0, "#d8b26a"], [1, "#8a6a35"]]); ctx.fill();
  ctx.strokeStyle = "rgba(60,42,18,0.8)"; ctx.lineWidth = 2; ctx.stroke();
  ctx.beginPath(); ctx.arc(826, 436, 7, 0, Math.PI * 2); ctx.fillStyle = "#17100a"; ctx.fill();
  ctx.beginPath();
  ctx.moveTo(821, 440); ctx.lineTo(831, 440); ctx.lineTo(834, 458); ctx.lineTo(818, 458); ctx.closePath();
  ctx.fillStyle = "#17100a"; ctx.fill();
  ctx.fillStyle = "#e6d7b4"; ctx.font = "italic 12px Georgia"; ctx.textAlign = "center";
  ctx.fillText("three locks", 856, 112 + 0); // small carved sign above the panels
  // handle
  ctx.beginPath(); ctx.arc(896, 443, 9, 0, Math.PI * 2);
  ctx.fillStyle = "#c9a45c"; ctx.fill(); ctx.strokeStyle = "#6e5326"; ctx.stroke();
}

function drawDust(ctx, t) {
  ctx.save();
  ctx.fillStyle = "rgba(255,233,176,0.5)";
  for (let i = 0; i < 26; i++) {
    const x = 260 + ((i * 137 + t / 90) % 560);
    const y = 140 + ((i * 89 + Math.sin(t / 900 + i) * 22) % 380);
    ctx.globalAlpha = 0.10 + 0.12 * Math.sin(t / 600 + i * 2);
    ctx.beginPath(); ctx.arc(x, y, 1.6, 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore();
}

function drawHover(ctx, state) {
  const spot = HOTSPOTS.find((h) => h.id === state.hover);
  if (!spot || state.panel) return;
  ctx.save();
  ctx.strokeStyle = "rgba(255,217,138,0.95)";
  ctx.lineWidth = 2.5;
  ctx.setLineDash([7, 5]);
  rr(ctx, spot.x, spot.y, spot.w, spot.h, 12);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.font = "600 15px Georgia";
  const tw = ctx.measureText(spot.label).width + 22;
  const lx = Math.min(Math.max(spot.x + spot.w / 2 - tw / 2, 8), W - tw - 8);
  const ly = Math.max(spot.y - 34, 8);
  fillRR(ctx, lx, ly, tw, 26, 8, "rgba(16,11,24,0.92)");
  ctx.strokeStyle = "rgba(233,196,106,0.8)"; ctx.lineWidth = 1.4; rr(ctx, lx, ly, tw, 26, 8); ctx.stroke();
  ctx.fillStyle = "#ffe9b0"; ctx.textAlign = "center";
  ctx.fillText(spot.label, lx + tw / 2, ly + 18);
  ctx.restore();
}

export function drawRoom(ctx, state, t = performance.now()) {
  ctx.clearRect(0, 0, W, H);
  drawWallsAndFloor(ctx, state);
  drawWindow(ctx, t);
  drawPortrait(ctx, state);
  drawClock(ctx, state, t);
  drawBookshelf(ctx, state);
  drawDoor(ctx, state, t);
  drawDesk(ctx, state, t);
  drawPlant(ctx, state);
  drawDust(ctx, t);
  // vignette
  const v = ctx.createRadialGradient(W / 2, H / 2, H * 0.42, W / 2, H / 2, H * 0.95);
  v.addColorStop(0, "rgba(0,0,0,0)");
  v.addColorStop(1, "rgba(5,3,10,0.5)");
  ctx.fillStyle = v;
  ctx.fillRect(0, 0, W, H);
  drawHover(ctx, state);
}
