// Controles unificados: teclado (PC) + d-pad virtual (toque no celular).
// Expõe window.GAME_INPUT {x, y, action, bookp} e controles de visibilidade.
(function () {
  const state = { keys: {}, touch: {} };

  const MAP = {
    ArrowUp: "up", KeyW: "up",
    ArrowDown: "down", KeyS: "down",
    ArrowLeft: "left", KeyA: "left",
    ArrowRight: "right", KeyD: "right",
    Space: "action", Enter: "action",
    KeyB: "bookp",
  };

  window.addEventListener("keydown", (e) => {
    const a = MAP[e.code];
    if (a) {
      state.keys[a] = true;
      if (["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", "Space"].includes(e.code)) {
        e.preventDefault();
      }
    }
  });
  window.addEventListener("keyup", (e) => {
    const a = MAP[e.code];
    if (a) state.keys[a] = false;
  });
  window.addEventListener("blur", () => { state.keys = {}; });

  function clamp(v) { return Math.max(-1, Math.min(1, v)); }

  function buildDpad() {
    const isTouch = ("ontouchstart" in window) || navigator.maxTouchPoints > 0;
    if (!isTouch || document.getElementById("touch-controls")) return; // não duplica controles ao trocar de cena

    const wrap = document.createElement("div");
    wrap.id = "touch-controls";
    wrap.innerHTML = `
      <div class="tc-btn" id="btn-up">▲</div>
      <div class="tc-btn" id="btn-down">▼</div>
      <div class="tc-btn" id="btn-left">◀</div>
      <div class="tc-btn" id="btn-right">▶</div>
      <div class="tc-btn" id="btn-act">A</div>
      <div class="tc-btn" id="btn-bookp">📖</div>`;
    document.body.appendChild(wrap);

    const bind = (id, dir) => {
      const el = document.getElementById(id);
      if (!el) return;
      const on = (e) => { e.preventDefault(); state.touch[dir] = true; };
      const off = (e) => { e.preventDefault(); state.touch[dir] = false; };
      el.addEventListener("pointerdown", on);
      el.addEventListener("pointerup", off);
      el.addEventListener("pointerleave", off);
      el.addEventListener("pointercancel", off);
    };
    bind("btn-up", "up");
    bind("btn-down", "down");
    bind("btn-left", "left");
    bind("btn-right", "right");
    bind("btn-act", "action");
    bind("btn-bookp", "bookp");
  }

  window.setupInput = function () { buildDpad(); };

  // Esconde/mostra o d-pad (usado durante batalhas e no Bookp).
  // Ao esconder, limpa os toques para nenhum botão ficar "travado" sem pointerup.
  window.setTouchControlsVisible = function (v) {
    const el = document.getElementById("touch-controls");
    if (!v) state.touch = {};
    if (el) el.style.display = v ? "" : "none";
  };

  window.GAME_INPUT = {
    get x() {
      return clamp(
        (state.keys.right ? 1 : 0) - (state.keys.left ? 1 : 0) +
        (state.touch.right ? 1 : 0) - (state.touch.left ? 1 : 0)
      );
    },
    get y() {
      return clamp(
        (state.keys.down ? 1 : 0) - (state.keys.up ? 1 : 0) +
        (state.touch.down ? 1 : 0) - (state.touch.up ? 1 : 0)
      );
    },
    get action() { return !!(state.keys.action || state.touch.action); },
    get bookp() { return !!(state.keys.bookp || state.touch.bookp); },
  };
})();
