// What every click means. Each hotspot answers at once — a line of story,
// an item, a panel, or a lock giving way — so the room always talks back.

import { CLOCK_TIME, DIAL_SEQUENCE, KEYPAD_CODE, give, has } from "./state.js";
import { sfx } from "./audio.js";

export function createPuzzles(state, ui) {
  const say = (text) => { state.message = text; ui.toast(text); ui.refresh(); };
  const act = () => { state.moves += 1; };

  function sound(name, arg) {
    if (state.sound) sfx[name](arg);
  }

  function inspectPortrait() {
    act();
    if (!state.seenPortrait) {
      state.seenPortrait = true;
      sound("pickup");
      say("The portrait's sky reads top to bottom: moon, star, comet, sun. A column, not a sky — someone arranged it.");
    } else {
      say("Moon, star, comet, sun — top to bottom. The little house below keeps its lamp lit.");
    }
  }

  function searchPlant() {
    act();
    if (!state.plantSearched) {
      state.plantSearched = true;
      give(state, "screwdriver");
      sound("pickup");
      say("Buried in the soil: a flat-head screwdriver. The clockmaker hid tools the way gardeners hide seeds.");
    } else {
      say("Only soil and roots now. The plant keeps its own counsel.");
    }
  }

  function openDrawerPanel() {
    act();
    if (state.drawerOpen) {
      say("The drawer stands open and empty. Cedar, dust, and the ghost of a brass key.");
      return;
    }
    sound("click");
    ui.openPanel("dial");
    say("Four brass symbols. The dial wants them pressed in an order the room already told you.");
  }

  function pressDial(symbol) {
    act();
    sound("dial", symbol);
    state.dialProgress.push(symbol);
    const expected = DIAL_SEQUENCE[state.dialProgress.length - 1];
    if (symbol !== expected) {
      state.dialProgress = [];
      sound("wrong");
      say("The dial sighs and resets. Wrong order — the portrait knows the right one.");
      ui.refresh();
      return;
    }
    if (state.dialProgress.length === DIAL_SEQUENCE.length) {
      state.drawerOpen = true;
      give(state, "brassKey");
      give(state, "note");
      sound("unlock");
      ui.closePanel();
      say("Moon, star, comet, sun — the drawer springs open: a brass key and a folded note.");
      return;
    }
    say(`The ${symbol} sinks in with a soft click. ${DIAL_SEQUENCE.length - state.dialProgress.length} to go.`);
    ui.refresh();
  }

  function touchClock() {
    act();
    if (!state.clockPanelOpen) {
      if (state.selected === "screwdriver" || has(state, "screwdriver")) {
        state.clockPanelOpen = true;
        state.selected = null;
        sound("unlock");
        say("Four screws, four quiet turns. The panel lifts — the great clock's hands are free to move.");
      } else {
        sound("wrong");
        say("The clock's panel is screwed shut, and its hands are locked at twelve. Something flat could open it.");
      }
      ui.refresh();
      return;
    }
    if (state.safeOpen) {
      say("The clock ticks at 9:35 now, content. Somewhere behind the books, a safe stands open.");
      return;
    }
    sound("click");
    ui.openPanel("clock");
    say("Set the hands. The note named the hour; the room is listening for it.");
  }

  function setClock(hour, minute) {
    state.clockSet = { hour, minute };
    ui.refresh();
  }

  function confirmClock() {
    act();
    const { hour, minute } = state.clockSet;
    if (hour === CLOCK_TIME.hour && minute === CLOCK_TIME.minute) {
      state.safeOpen = true;
      give(state, "codeCard");
      sound("chime");
      ui.closePanel();
      say("Nine thirty-five. The clock chimes three soft bells — and behind the books, a safe clicks open on an engraved card: 4 · 1 · 8 · 6.");
    } else {
      sound("wrong");
      say(`The clock considers ${hour}:${String(minute).padStart(2, "0")} and stays silent. That was not the minute.`);
      ui.refresh();
    }
  }

  function touchSafe() {
    act();
    if (state.safeOpen) {
      say("The safe stands open, empty but for the card it gave you. The books lean back into place, politely.");
    } else if (state.clockPanelOpen) {
      say("One book leans at a wrong angle, hiding cold metal. Whatever it guards, it answers to the clock.");
    } else {
      say("Histories, atlases, a cookbook with a broken spine — and one book leaning as if it hides something.");
    }
  }

  function touchChain() {
    act();
    if (state.chainOpen) {
      say("The chain hangs loose, its moon-stamped padlock open. One lock down.");
      return;
    }
    if (has(state, "brassKey")) {
      state.chainOpen = true;
      sound("unlock");
      say("The brass key turns like it remembers the way. The chain slithers down — first lock open.");
    } else {
      sound("wrong");
      say("A chain and a padlock stamped with a tiny moon. It wants a key of the same family.");
    }
    ui.refresh();
  }

  function openKeypad() {
    act();
    if (state.keypadOpen) {
      say("The keypad glows green: OPEN. Second lock down.");
      return;
    }
    sound("click");
    ui.openPanel("keypad");
    say(has(state, "codeCard")
      ? "Four digits, engraved on brass. Type them like you mean it."
      : "Four empty digits. Somewhere in this room, the number is written down.");
  }

  function submitCode(code) {
    act();
    if (code === KEYPAD_CODE) {
      state.keypadOpen = true;
      sound("unlock");
      ui.closePanel();
      say("4-1-8-6. A deep clunk inside the door — the keypad lock lets go. Second lock open.");
    } else {
      sound("wrong");
      say("The keypad blinks red and forgets. That was not the engraved number.");
      ui.refresh();
    }
  }

  function touchKeyhole() {
    act();
    if (state.escaped) return;
    if (!state.chainOpen || !state.keypadOpen) {
      sound("wrong");
      const missing = [!state.chainOpen && "the chain", !state.keypadOpen && "the keypad"].filter(Boolean).join(" and ");
      say(`The keyhole waits, but ${missing} still hold${missing.includes("and") ? "" : "s"} the door. Locks first, key last.`);
      ui.refresh();
      return;
    }
    if (!has(state, "brassKey")) {
      say("Everything is open but the keyhole — and the brass key is not in your hand.");
      return;
    }
    state.escaped = true;
    state.escapedAt = Date.now();
    sound("door");
    say("The brass key turns. Dawn, birdsong, and a street that never knew you were gone. You escaped the clockmaker's last minute.");
    ui.refresh();
  }

  const handlers = {
    portrait: inspectPortrait,
    plant: searchPlant,
    drawer: openDrawerPanel,
    clock: touchClock,
    safe: touchSafe,
    chain: touchChain,
    keypad: openKeypad,
    keyhole: touchKeyhole,
    window: () => { act(); say("A crescent moon over rooftops. The window is painted shut — the door is the honest way out."); },
    lamp: () => { act(); say("The lamp burns steady and warm. Whoever locked you in wanted you to see the room clearly."); },
  };

  return {
    clickHotspot(id) {
      if (state.escaped && id !== "keyhole") {
        say("Morning is out there. The room can keep its secrets now.");
        return;
      }
      handlers[id]?.();
    },
    pressDial,
    setClock,
    confirmClock,
    submitCode,
    useItem(item) {
      act();
      if (item === "note") say("“Set the great clock to the hour we met: nine thirty-five. Then listen.”");
      else if (item === "codeCard") say("Engraved in brass: 4 · 1 · 8 · 6. The door's keypad should know these.");
      else if (item === "brassKey") say("A brass key stamped with a moon. Try it on the chain — and, last of all, the keyhole.");
      else if (item === "screwdriver") say("Flat-head, sturdy. The great clock's screwed panel looks like its kind of problem.");
      ui.refresh();
    },
  };
}
