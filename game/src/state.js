// The whole game state and the puzzle chain, in one place.
// Chain: portrait clue -> symbol dial drawer -> brass key + note ->
// screwdriver (plant) -> clock panel -> set 9:35 -> safe code ->
// keypad -> chain + keyhole -> door. Every step is readable from the room.

export const DIAL_SEQUENCE = ["moon", "star", "comet", "sun"]; // top-to-bottom in the portrait
export const CLOCK_TIME = { hour: 9, minute: 35 };              // "the hour we met", on the note
export const KEYPAD_CODE = "4186";                               // engraved inside the safe door

export const ITEMS = {
  screwdriver: { icon: "🪛", name: "Screwdriver", blurb: "A flat-head screwdriver, still warm from the plant pot's sunbeam." },
  brassKey: { icon: "🗝️", name: "Brass key", blurb: "Heavy, warm, and stamped with a tiny moon. It smells of cedar." },
  note: { icon: "✉️", name: "Folded note", blurb: "“Set the great clock to the hour we met: nine thirty-five. Then listen.”" },
  codeCard: { icon: "🃏", name: "Engraved card", blurb: "Four digits are cut into the brass: 4 · 1 · 8 · 6." },
};

export function freshState() {
  return {
    startedAt: Date.now(),
    moves: 0,
    hintsUsed: 0,
    sound: true,
    selected: null,          // inventory item id currently in hand
    inventory: [],           // item ids, in pickup order
    seenPortrait: false,
    dialProgress: [],        // symbols pressed on the drawer dial
    drawerOpen: false,
    plantSearched: false,
    clockPanelOpen: false,
    clockSet: { hour: 12, minute: 0 },
    safeOpen: false,
    chainOpen: false,
    keypadOpen: false,
    escaped: false,
    escapedAt: null,
    panel: null,             // which close-up panel is showing
    hover: null,             // hotspot id under the cursor
    message: "",
  };
}

export function has(state, item) {
  return state.inventory.includes(item);
}

export function give(state, item) {
  if (!has(state, item)) state.inventory.push(item);
}

export function locksOpen(state) {
  return [state.chainOpen, state.keypadOpen, state.escaped].filter(Boolean).length;
}

// The notebook line always points at the next readable step, never the answer.
export function objective(state) {
  if (state.escaped) return "You are out. The clock ticks again behind you — some minutes are worth keeping.";
  if (state.keypadOpen && state.chainOpen) return "Two locks down. The brass key was made for the keyhole. Turn it.";
  if (state.safeOpen && !state.keypadOpen) return "The safe gave up its engraved card. The door's keypad is waiting for those four digits.";
  if (state.clockPanelOpen && !state.safeOpen) return "The clock's hands are free. The note named the hour — set it, and listen for the safe.";
  if (has(state, "note") && !state.clockPanelOpen) return "“Nine thirty-five.” The great clock's panel is screwed shut; something flat could open it.";
  if (state.drawerOpen && !state.chainOpen) return "Brass key in hand. The chain lock on the door has a moon stamped on it, too.";
  if (state.seenPortrait) return "The portrait lines its sky up in a column: moon, star, comet, sun. Somewhere in this room, a dial is listening.";
  return "Click anything that catches your eye. Everything you need is in plain sight — if you read the room in the right order.";
}

const HINTS = [
  "Start with the portrait above the desk. Its sky is arranged too neatly to be decoration.",
  "The desk drawer has a symbol dial. Press the portrait's column top to bottom: moon, star, comet, sun.",
  "The brass key fits the door's chain lock. The note is about the great clock.",
  "A screwdriver hides in the plant pot by the window. It opens the clock's panel.",
  "Set the clock to 9:35. The safe behind the books answers with an engraved card.",
  "Type the card's digits on the door keypad, then use the brass key in the keyhole.",
];

export function nextHint(state) {
  const step = state.escaped ? 5
    : state.keypadOpen ? 5
    : state.safeOpen ? 5
    : state.clockPanelOpen ? 4
    : has(state, "note") ? 3
    : state.drawerOpen ? 2
    : state.seenPortrait ? 1
    : 0;
  return HINTS[Math.min(step + Math.floor(state.hintsUsed / 2), HINTS.length - 1)];
}

// Preset states for the maker's screenshots: real renders of the real game,
// posed at honest moments of a playthrough.
export function poseForShot(state, shot) {
  if (shot === "dial") {
    state.seenPortrait = true;
    give(state, "screwdriver");
    state.plantSearched = true;
    state.moves = 7;
    state.message = "The portrait's sky reads top to bottom: moon, star, comet, sun.";
    state.panel = "dial";
  } else if (shot === "cover") {
    // Mid-game: drawer solved, key and note in hand, three locks still on.
    state.seenPortrait = true;
    state.drawerOpen = true;
    state.plantSearched = true;
    give(state, "screwdriver");
    give(state, "brassKey");
    give(state, "note");
    state.moves = 11;
    state.message = "Moon, star, comet, sun — the drawer springs open: a brass key and a folded note.";
  } else if (shot === "clock") {
    state.seenPortrait = true;
    state.drawerOpen = true;
    state.chainOpen = true;
    give(state, "screwdriver");
    give(state, "brassKey");
    give(state, "note");
    state.plantSearched = true;
    state.clockPanelOpen = true;
    state.clockSet = { hour: 9, minute: 30 };
    state.moves = 16;
    state.panel = "clock";
    state.message = "Nine thirty-five. Five minutes to go.";
  } else if (shot === "escape") {
    state.seenPortrait = true;
    state.drawerOpen = true;
    state.chainOpen = true;
    state.keypadOpen = true;
    state.safeOpen = true;
    state.plantSearched = true;
    state.clockPanelOpen = true;
    state.clockSet = { ...CLOCK_TIME };
    give(state, "screwdriver");
    give(state, "brassKey");
    give(state, "note");
    give(state, "codeCard");
    state.escaped = true;
    state.escapedAt = Date.now();
    state.moves = 24;
    state.message = "The door swings open. Morning, at last.";
  }
  return state;
}
