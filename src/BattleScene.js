// Batalha por turnos — Temporada 1.
// - Inimigo selvagem sempre estágio 1 (natureza não entrega evolução final).
// - Orbe Mítica/Aprimorada, fuga, XP, evolução nos níveis 16/32.
// - Fragmentos ao vencer; captura vai à equipe (máx. 6) ou à Reserva do Bookp.
(function () {
  const root = typeof window !== "undefined" ? window : globalThis;

  function parseData(scene, data) {
    if (typeof data === "string" && data.startsWith("data:")) {
      const parsed = JSON.parse(decodeURIComponent(data.slice(5)));
      scene.registry.set("returnData", parsed);
      return parsed;
    }
    return data || {};
  }

  function formatTypeList(types) { return (types || []).join(" / "); }

  function rollCaptureChance(enemyMon, itemId) {
    const D = root.MONSTER_DATA;
    const sp = D.resolveSpecies ? D.resolveSpecies(enemyMon.dexId) : D.SPECIES_BY_ID[enemyMon.dexId];
    let chance = sp ? (sp.captureRate || 0.4) : 0.4;
    if (itemId === "orbeAprimorada") chance += 0.25;
    const hpFrac = enemyMon.hp / Math.max(1, enemyMon.maxHp);
    chance += (1 - hpFrac) * 0.35;
    // estágios mais evoluídos são mais teimosos (defesa conceitual)
    if (enemyMon.stage === 2) chance -= 0.05;
    if (enemyMon.stage === 3) chance -= 0.10;
    return Math.max(0.03, Math.min(0.95, chance));
  }

  class BattleScene extends Phaser.Scene {
    constructor() { super("Battle"); }

    init(data) {
      const D = root.MONSTER_DATA;
      const parsed = parseData(this, data);
      this.returnData = parsed.returnData || null;
      this.pendingNotice = null;

      // Duelos sequenciais de Guardião (sem captura nem fuga)
      this.guardianQueue = Array.isArray(parsed.guardianQueue) && parsed.guardianQueue.length
        ? parsed.guardianQueue.slice() : null;
      this.guardianTotal = this.guardianQueue ? this.guardianQueue.length : 0;
      this.guardianCityId = parsed.guardianCityId || null;
      this.guardianName = parsed.guardianName || "Guardião";
      this.finalDuel = !!parsed.finalDuel; // desafio final do Coração Partido (título de Líder)
      this.specialName = parsed.specialName || null; // primordial aguardando no altar
      this.isTrainerBattle = !!parsed.trainer || !!this.guardianQueue;

      if (this.guardianQueue) {
        const first = this.guardianQueue[0];
        this.wildDexId = first.dexId;
        this.wildLevel = first.level;
        this.wildStage = first.stage;
        this.enemyMon = D.createMonster(first.dexId, first.level, first.stage);
        root.GameState.seen.add(first.dexId);
      } else {
        this.wildDexId = parsed.wildDexId || 26;
        this.wildLevel = parsed.wildLevel || 5;
        this.wildStage = 1; // selvagem: sempre estágio inicial na natureza
        this.enemyMon = D.createMonster(this.wildDexId, this.wildLevel, this.wildStage);
      }

      const lead = root.GameState.lead();
      this.playerMon = lead && lead.hp > 0 ? lead : null;
      this.partyQueue = root.GameState.party.slice();
      this.busy = false;
      this.battleOver = false;
    }

    create() {
      const D = root.MONSTER_DATA;
      const sp = D.resolveSpecies(this.enemyMon.dexId);
      root.GameState.seen.add(this.enemyMon.dexId);
      this.cameras.main.setBackgroundColor("#83b7d2");

      // Campo em estética GBA: céu em faixas de cor, horizonte baixo e terreno
      // construído em blocos nítidos, sem gradientes vetoriais modernos.
      const arena = this.add.graphics().setDepth(0);
      arena.fillStyle(0x83b7d2, 1); arena.fillRect(0, 0, 1000, 540);
      arena.fillStyle(0xa5c9d0, 1); arena.fillRect(0, 170, 1000, 90);
      arena.fillStyle(0x739a70, 1);
      arena.fillTriangle(0, 250, 150, 176, 320, 250);
      arena.fillTriangle(240, 250, 480, 155, 760, 250);
      arena.fillTriangle(650, 250, 850, 180, 1040, 250);
      arena.fillStyle(0x5f8c55, 1); arena.fillRect(0, 246, 1000, 294);
      arena.fillStyle(0x4c7c49, 1); arena.fillRect(0, 300, 1000, 240);
      // Fileiras de pixels simulam a textura do gramado do cenário GBA.
      for (let y = 310; y < 540; y += 16) {
        for (let x = ((y / 16) % 2) * 8; x < 1000; x += 32) {
          arena.fillStyle(((x + y) / 8) % 3 ? 0x56864d : 0x3f7043, 1);
          arena.fillRect(x, y, 8, 3);
        }
      }
      // As plataformas usam os próprios recortes de terreno do FireRed.
      // Mantemos os Elementais originais em primeiro plano.
      if (this.textures.exists("gba_battle_tall_grass")) {
        this.add.image(580, 205, "gba_battle_tall_grass").setScale(3.1).setDepth(1);
      } else {
        arena.fillStyle(0x9bb879, 1); arena.fillEllipse(590, 215, 250, 58);
        arena.lineStyle(3, 0x52784b, 1); arena.strokeEllipse(590, 215, 250, 58);
      }
      if (this.textures.exists("gba_battle_grass")) {
        this.add.image(205, 360, "gba_battle_grass").setScale(3.3).setDepth(1);
      } else {
        arena.fillStyle(0x9bb879, 1); arena.fillEllipse(205, 370, 278, 60);
        arena.lineStyle(3, 0x52784b, 1); arena.strokeEllipse(205, 370, 278, 60);
      }

      // Molduras dos painéis de estado e da caixa de diálogo.
      const panels = this.add.graphics().setDepth(0);
      const panel = (x, y, w, h) => {
        panels.fillStyle(0x203c3a, 0.94); panels.fillRoundedRect(x, y, w, h, 8);
        panels.lineStyle(3, 0x52745e, 1); panels.strokeRoundedRect(x, y, w, h, 8);
        panels.lineStyle(1, 0xe4c47e, 1); panels.strokeRoundedRect(x + 5, y + 5, w - 10, h - 10, 5);
      };
      panel(28, 48, 310, 92);
      panel(650, 264, 322, 112);
      panel(18, 402, 964, 126);

      // Identificação do encontro.
      this.add.text(18, 12, this.isTrainerBattle ? "DUELO DE TREINADORES" : "ENCONTRO SELVAGEM", {
        fontFamily: "monospace", fontSize: "15px", color: "#203c3a", fontStyle: "bold",
        stroke: "#f7f0d9", strokeThickness: 3,
      }).setDepth(3);
      this.add.text(42, 66, this.enemyMon.name + "  Nv " + this.enemyMon.level + "  ·  " + sp.type, { fontFamily: "monospace", fontSize: "14px", color: "#fff3d6", fontStyle: "bold" }).setDepth(4);

      const enemyTex = this.enemyMon.textureKey;
      const enemySprite = this.add.image(580, 150, enemyTex).setScale(2.6);
      enemySprite.setData("homeX", 580); enemySprite.setData("homeY", 150);
      this.enemySprite = enemySprite;

      this.enemyNameText = this.add.text(48, 48, "", { fontFamily: "monospace", fontSize: "14px", color: "#f2cf83", fontStyle: "bold" }).setDepth(4);
      this.enemyHpBarBg = this.add.graphics().setDepth(4);
      this.enemyHpText = this.add.text(48, 112, "", { fontFamily: "monospace", fontSize: "11px", color: "#fff3d6" }).setDepth(4);

      const leadMon = this.playerMon;
      let playerTex = null, playerName = "";
      if (leadMon) { playerTex = leadMon.textureKey; playerName = leadMon.name; }
      const playerSprite = this.add.image(300, 300, playerTex || "player").setScale(2.8);
      if (playerTex) playerSprite.setFlipX(true);
      playerSprite.setData("homeX", 300); playerSprite.setData("homeY", 300);
      this.playerSprite = playerSprite;

      this.playerNameText = this.add.text(670, 278, "", { fontFamily: "monospace", fontSize: "15px", color: "#f2cf83", fontStyle: "bold" }).setDepth(4);
      this.playerHpBarBg = this.add.graphics().setDepth(4);
      this.playerHpText = this.add.text(670, 340, "", { fontFamily: "monospace", fontSize: "11px", color: "#fff3d6" }).setDepth(4);

      this.message = this.add.text(38, 423, "", {
        fontFamily: "monospace", fontSize: "14px", color: "#fff3d6",
        padding: { x: 8, y: 6 }, wordWrap: { width: 450 },
      }).setDepth(4);

      this.buttons = this.add.container(0, 0);
      this.menuButtons = [];
      this.moveButtons = [];
      this.buildButtons();

      this.refreshPanels();
      if (this.guardianQueue && leadMon) {
        this.showMessage(`${this.guardianName} enviou ${this.enemyMon.name}!\nDuelo 1 de ${this.guardianTotal} — vai, ${leadMon.name}!`);
      } else if (this.specialName && leadMon) {
        this.showMessage(`${this.specialName} surge diante de você!\nVai, ${leadMon.name}! (capturável — boa sorte!)`);
      } else {
        this.showMessage(leadMon ? ("Vai, " + leadMon.name + "!") : "Você não tem elementais lúcidos!");
      }
      if (!leadMon) this.endBattle("defeated", "Todos os seus elementais desmaiaram...");

      // Barra de XP do jogador
      this.xpBarBg = this.add.graphics();
      this.xpBarBg.fillStyle(0x222233, 1); this.xpBarBg.fillRect(670, 365, 270, 8);
      this.refreshXpBar();
    }

    refreshXpBar() {
      const m = this.playerMon;
      this.xpBarBg.clear();
      this.xpBarBg.fillStyle(0x222233, 1); this.xpBarBg.fillRect(670, 365, 270, 8);
      if (!m) return;
      const frac = Math.max(0, Math.min(1, m.xp / Math.max(1, m.xpNext)));
      this.xpBarBg.fillStyle(0xffd166, 1); this.xpBarBg.fillRect(671, 366, 268 * frac, 6);
    }

    buildButtons() {
      const mk = (x, y, w, h, label, cb, parent) => {
        const g = this.add.graphics();
        g.fillStyle(0x31554b, 1); g.fillRoundedRect(x, y, w, h, 6);
        g.lineStyle(3, 0x203c3a, 1); g.strokeRoundedRect(x, y, w, h, 6);
        g.lineStyle(1, 0xe4c47e, 1); g.strokeRoundedRect(x + 3, y + 3, w - 6, h - 6, 4);
        const t = this.add.text(x + w / 2, y + h / 2, label, { fontFamily: "monospace", fontSize: "13px", color: "#fff3d6", fontStyle: "bold" }).setOrigin(0.5);
        const zone = this.add.zone(x + w / 2, y + h / 2, w, h).setInteractive({ useHandCursor: true });
        zone.on("pointerup", () => { if (!this.busy && !this.battleOver) cb(); });
        const c = this.add.container(0, 0, [g, t, zone]);
        (parent || this.buttons).add(c);
        return c;
      };

      this.menuButtons = [];
      const menuDefs = [
        ["⚔ Lutar", () => this.showMoves()],
        ["🎒 Itens", () => this.showItems()],
        ["⇄ Trocar", () => this.showSwitch()],
        ["🏃 Fugir", () => this.tryFlee()],
      ];
      menuDefs.forEach(([label, cb], i) => {
        const x = 548 + (i % 2) * 210, y = 418 + Math.floor(i / 2) * 48;
        this.menuButtons.push(mk(x, y, 198, 42, label, cb));
      });

      // submenu de movimentos
      this.movesBox = this.add.container(0, 0).setVisible(false);
      this.moveButtons = [];
      const mon = this.playerMon;
      if (mon) {
        mon.moves.forEach((mv, i) => {
          const x = 548 + (i % 2) * 210, y = 418 + Math.floor(i / 2) * 48;
          const label = `${mv.name} (${mv.power})`;
          const c = mk(x, y, 198, 42, label, () => this.chooseMove(i), this.movesBox);
          this.moveButtons.push(c);
        });
      }
      // botão voltar
      mk(758, 514, 180, 34, "← Voltar", () => this.movesBox.setVisible(false), this.movesBox);
      this.buttons.add(this.movesBox);

      // submenu de troca
      this.switchBox = this.add.container(0, 0).setVisible(false);
      this.switchButtons = [];
      const party = root.GameState.party;
      party.forEach((m, i) => {
        if (m === this.playerMon) return;
        const x = 548 + (i % 2) * 210, y = 418 + Math.floor(i / 2) * 48;
        const c = mk(x, y, 198, 42, `${m.name} Nv${m.level} ❤${Math.ceil(m.hp)}`, () => this.doSwitch(m), this.switchBox);
        this.switchButtons.push(c);
      });
      mk(758, 514, 180, 34, "← Voltar", () => this.switchBox.setVisible(false), this.switchBox);
      this.buttons.add(this.switchBox);

      // submenu de itens
      this.itemsBox = this.add.container(0, 0).setVisible(false);
      this.itemButtons = [];
      const inv = root.GameState.inventory;
      const itemDefs = [
        ["Orbe Mítica", "orbe"],
        ["Orbe Aprimorada", "orbeAprimorada"],
        ["Poção de Cura", "pocao"],
        ["Elixir Total", "elixir"],
        ["Repelente", "repelente"],
      ];
      itemDefs.forEach(([label, key], i) => {
        const count = inv[key] || 0;
        const x = 548 + (i % 2) * 210, y = 418 + Math.floor(i / 2) * 48;
        const c = mk(x, y, 160, 38, `${label} ×${count}`, () => this.useItem(key), this.itemsBox);
        this.itemButtons.push(c);
      });
      mk(758, 514, 180, 34, "← Voltar", () => this.itemsBox.setVisible(false), this.itemsBox);
      this.buttons.add(this.itemsBox);
    }

    showMoves() {
      if (!this.playerMon || this.playerMon.hp <= 0) return;
      this.movesBox.setVisible(true);
      this.switchBox.setVisible(false);
      this.itemsBox.setVisible(false);
    }
    showItems() {
      this.itemsBox.setVisible(true);
      this.movesBox.setVisible(false);
      this.switchBox.setVisible(false);
    }
    showSwitch() {
      this.switchBox.setVisible(true);
      this.movesBox.setVisible(false);
      this.itemsBox.setVisible(false);
    }

    hideSubmenus() {
      this.movesBox.setVisible(false);
      this.switchBox.setVisible(false);
      this.itemsBox.setVisible(false);
    }

    refreshPanels() {
      const e = this.enemyMon, p = this.playerMon;
      const bar = (g, x, y, w, frac) => {
        g.clear();
        g.fillStyle(0x111111, 0.65); g.fillRoundedRect(x - 3, y - 3, w + 6, 14, 4);
        g.fillStyle(0x333344, 1); g.fillRect(x, y, w, 8);
        const col = frac > 0.5 ? 0x51cf66 : frac > 0.25 ? 0xffd166 : 0xff6b6b;
        g.fillStyle(col, 1); g.fillRect(x, y, Math.max(0, w * frac), 8);
      };
      bar(this.enemyHpBarBg, 48, 88, 220, e.maxHp ? e.hp / e.maxHp : 0);
      this.enemyNameText.setText(`${e.name}  Nv${e.level}`);
      this.enemyHpText.setText(`❤ ${Math.ceil(e.hp)}/${e.maxHp} · ${e.type}`);
      if (p) {
        bar(this.playerHpBarBg, 670, 316, 250, p.maxHp ? p.hp / p.maxHp : 0);
        this.playerNameText.setText(`${p.name}  Nv${p.level} · ${p.type}`);
        this.playerHpText.setText(`❤ ${Math.ceil(p.hp)}/${p.maxHp}  ·  XP ${Math.floor(p.xp)}/${p.xpNext}`);
      }
    }

    showMessage(txt, ms) {
      this.message.setText(txt);
      if (this._msgTimer) this._msgTimer.remove(false);
      if (ms) this._msgTimer = this.time.delayedCall(ms, () => this.message.setText(""));
    }

    setBusy(b) { this.busy = b; }

    calcDamage(attacker, defender, move) {
      const D = root.MONSTER_DATA;
      const eff = D.effectiveness(move.type, defender.type);
      const stab = attacker.type === move.type ? 1.2 : 1;
      const crit = Math.random() < 0.08 ? 1.5 : 1;
      const variance = 0.9 + Math.random() * 0.2;
      const base = ((((2 * attacker.level) / 5 + 2) * move.power * (attacker.atk / Math.max(1, defender.def))) / 50) + 2;
      let dmg = Math.round(base * eff * stab * crit * variance);
      if (eff === 0) dmg = 0;
      if (eff > 0 && dmg < 1) dmg = 1;
      const hitRoll = Math.random();
      const hit = move.acc >= 100 || hitRoll < move.acc / 100;
      return { dmg, eff, crit: crit > 1, hit };
    }

    lunge(sprite, dirX) {
      const hx = sprite.getData("homeX"), hy = sprite.getData("homeY");
      this.tweens.add({ targets: sprite, x: hx + dirX * 60, duration: 140, yoyo: true, ease: "Quad.easeOut" });
    }

    puffAt(x, y, color) {
      const tex = this.enemySprite.texture.key;
      for (let i = 0; i < 6; i++) {
        const p = this.add.image(x + (Math.random() - 0.5) * 40, y + (Math.random() - 0.5) * 30, tex)
          .setScale(0.5 + Math.random() * 0.6).setAlpha(0.9);
        this.tweens.add({
          targets: p, x: p.x + (Math.random() - 0.5) * 70, y: p.y - 20 - Math.random() * 30,
          alpha: 0, scale: p.scale * 0.4, duration: 500, onComplete: () => p.destroy(),
        });
      }
    }

    afterPlayerAction(enemyActs) {
      if (this.battleOver) return;
      if (this.enemyMon.hp <= 0) { this.onEnemyFainted(); return; }
      if (enemyActs) this.enemyTurn();
    }

    chooseMove(idx) {
      if (this.busy || this.battleOver) return;
      const mon = this.playerMon;
      if (!mon || mon.hp <= 0) return;
      const move = mon.moves[idx];
      if (!move) return;
      this.hideSubmenus();
      this.setBusy(true);

      const res = this.calcDamage(mon, this.enemyMon, move);
      this.lunge(this.playerSprite, 1);
      if (!res.hit) {
        this.showMessage(`${mon.name} usou ${move.name}... errou!`);
        this.time.delayedCall(650, () => { this.setBusy(false); this.afterPlayerAction(true); });
        return;
      }
      this.enemyMon.hp = Math.max(0, this.enemyMon.hp - res.dmg);
      this.puffAt(this.enemySprite.x, this.enemySprite.y, 0xffffff);
      let msg = `${mon.name} usou ${move.name}!`;
      if (res.crit) msg += "\n💥 Acerto crítico!";
      if (res.eff > 1) msg += "\n🔥 É super efetivo!";
      else if (res.eff > 0 && res.eff < 1) msg += "\n💧 Não é muito efetivo...";
      this.showMessage(msg);
      this.refreshPanels();
      this.time.delayedCall(750, () => { this.setBusy(false); this.afterPlayerAction(true); });
    }

    useItem(itemKey) {
      if (this.busy || this.battleOver) return;
      const GS = root.GameState;
      const count = GS.inventory[itemKey] || 0;
      if (count <= 0) { this.showMessage("Sem esse item!"); return; }
      this.hideSubmenus();

      if (itemKey === "orbe" || itemKey === "orbeAprimorada") {
        if (this.isTrainerBattle) { this.showMessage("Não se captura em duelos!"); return; }
        GS.inventory[itemKey] -= 1;
        this.setBusy(true);
        const rolling = this.add.image(this.enemySprite.x, this.enemySprite.y - 70, "player").setVisible(false);
        rolling.destroy();
        const chance = rollCaptureChance(this.enemyMon, itemKey);
        const success = Math.random() < chance;
        const orb = this.add.text(this.enemySprite.x, this.enemySprite.y - 80, itemKey === "orbeAprimorada" ? "🟣" : "🔮", { fontSize: "28px" }).setOrigin(0.5);
        this.tweens.add({
          targets: orb, y: this.enemySprite.y, duration: 350, ease: "Quad.easeIn",
          onComplete: () => {
            if (success) {
              this.tweens.add({
                targets: orb, scale: 0.4, alpha: 0.4, duration: 400, yoyo: true, repeat: 1,
                onComplete: () => this.onCaptured(itemKey),
              });
            } else {
              this.tweens.add({
                targets: orb, x: this.enemySprite.x - 90, duration: 300, ease: "Quad.easeOut",
                onComplete: () => {
                  orb.destroy();
                  this.showMessage("O elemental escapou!");
                  this.time.delayedCall(450, () => { this.setBusy(false); this.afterPlayerAction(true); });
                },
              });
            }
          },
        });
        return;
      }

      if (itemKey === "pocao" || itemKey === "elixir") {
        GS.inventory[itemKey] -= 1;
        const mon = this.playerMon;
        if (itemKey === "elixir") {
          mon.hp = mon.maxHp;
          this.showMessage("Elixir Total restaurou tudo!");
        } else {
          mon.hp = Math.min(mon.maxHp, mon.hp + 50);
          this.showMessage("Poção curou 50 de HP.");
        }
        this.refreshPanels();
        this.setBusy(true);
        this.time.delayedCall(650, () => { this.setBusy(false); this.afterPlayerAction(true); });
        return;
      }

      if (itemKey === "repelente") {
        this.showMessage("Repelente só pode ser usado fora da batalha.");
        return;
      }
    }

    doSwitch(newMon) {
      if (this.busy || this.battleOver) return;
      this.hideSubmenus();
      this.playerMon = newMon;
      root.GameState.leadIndex = root.GameState.party.indexOf(newMon);
      this.playerSprite.setTexture(newMon.textureKey);
      this.setBusy(true);
      this.showMessage(`Volta! Vai, ${newMon.name}!`);
      this.refreshPanels();
      this.time.delayedCall(650, () => { this.setBusy(false); this.afterPlayerAction(true); });
    }

    switchToNextAlive() {
      const next = root.GameState.party.find((m) => m.hp > 0 && m !== this.playerMon) ||
        root.GameState.party.find((m) => m.hp > 0) || null;
      this.playerMon = next;
      if (next) {
        root.GameState.leadIndex = root.GameState.party.indexOf(next);
        this.playerSprite.setTexture(next.textureKey);
      }
      this.refreshPanels();
    }

    tryFlee() {
      if (this.busy || this.battleOver) return;
      this.hideSubmenus();
      if (this.isTrainerBattle) { this.showMessage("Não dá para fugir de um duelo!"); return; }
      this.setBusy(true);
      const pm = this.playerMon, em = this.enemyMon;
      const pChance = 0.5 + (pm ? (pm.spd - em.spd) * 0.03 : 0);
      if (Math.random() < Math.max(0.15, Math.min(0.9, pChance))) {
        this.showMessage("Você fugiu!");
        this.time.delayedCall(600, () => this.endBattle("fled", "Você fugiu da batalha."));
      } else {
        this.showMessage("Não conseguiu fugir!");
        this.time.delayedCall(550, () => { this.setBusy(false); this.afterPlayerAction(true); });
      }
    }

    enemyTurn() {
      if (this.battleOver) return;
      const em = this.enemyMon, pm = this.playerMon;
      if (!pm || pm.hp <= 0) return;
      const move = em.moves[Math.floor(Math.random() * em.moves.length)];
      // frustração: se o jogador está muito mais rápido, às vezes acerta primeiro (já tratado pela ordem de ação simples)
      this.lunge(this.enemySprite, -1);
      const res = this.calcDamage(em, pm, move);
      if (!res.hit) {
        this.showMessage(`O ${em.name} usou ${move.name}... errou!`);
        this.time.delayedCall(600, () => this.refreshPanels());
        return;
      }
      pm.hp = Math.max(0, pm.hp - res.dmg);
      let msg = `O ${em.name} usou ${move.name}!`;
      if (res.crit) msg += "\n💥 Acerto crítico!";
      if (res.eff > 1) msg += "\n🔥 É super efetivo!";
      else if (res.eff > 0 && res.eff < 1) msg += "\n💧 Não é muito efetivo...";
      this.showMessage(msg);
      this.refreshPanels();
      this.time.delayedCall(800, () => {
        if (pm.hp <= 0) this.onPlayerFainted();
      });
    }

    onPlayerFainted() {
      if (this.battleOver) return;
      this.showMessage(`${this.playerMon.name} desmaiou!`);
      const alive = root.GameState.party.find((m) => m.hp > 0);
      if (alive) {
        this.time.delayedCall(700, () => {
          this.switchToNextAlive();
          this.showMessage(`Vai, ${this.playerMon.name}!`);
          this.refreshPanels();
        });
      } else {
        this.time.delayedCall(800, () => this.endBattle("defeated", "Todos desmaiaram..."));
      }
    }

    onEnemyFainted() {
      if (this.battleOver) return;
      this.battleOver = true;
      const D = root.MONSTER_DATA;
      const em = this.enemyMon, pm = this.playerMon;
      const xpGain = Math.max(8, Math.round(em.level * 12 * em.stage));
      root.GameState.addFragments(40 + em.level * 5);
      let xpMsg = "";
      if (pm && pm.hp > 0) {
        const levelsBefore = pm.level;
        const lv = D.applyXp(pm, xpGain);
        if (pm.justEvolved) {
          xpMsg = `\n✨ ${pm.name} EVOLUIU para o estágio ${pm.stage}!`;
          this.playerSprite.setTexture(pm.textureKey);
          this.playerSprite.setScale(3);
          this.playerSprite.setData("homeX", 200); this.playerSprite.setData("homeY", 300);
          this.tweens.add({ targets: this.playerSprite, scale: 3.2, duration: 200, yoyo: true, repeat: 3 });
        } else if (pm.justEvolved === false && lv > 0) {
          xpMsg = `\n⬆ Nível ${pm.level}!`;
        }
        this.refreshXpBar();
        void levelsBefore;
      }
      this.showMessage(`O ${em.name} desmaiou! +${xpGain} XP${xpMsg}\n◆ +${40 + em.level * 5} fragmentos`, 0);
      this.refreshPanels();
      // Guardião: próximo duelo da sequência (seu elemental continua como está)
      if (this.guardianQueue && this.guardianQueue.length > 1) {
        this.guardianQueue.shift();
        const next = this.guardianQueue[0];
        const duelNo = this.guardianTotal - this.guardianQueue.length + 1;
        this.time.delayedCall(1500, () => {
          this.enemyMon = D.createMonster(next.dexId, next.level, next.stage);
          root.GameState.seen.add(next.dexId);
          this.enemySprite.setTexture(this.enemyMon.textureKey);
          this.enemySprite.setPosition(this.enemySprite.getData("homeX"), this.enemySprite.getData("homeY"));
          this.enemySprite.setScale(2.6).setAlpha(1);
          this.battleOver = false;
          this.setBusy(false);
          this.refreshPanels();
          this.showMessage(`${this.guardianName} enviou ${this.enemyMon.name} (Nv ${this.enemyMon.level})!\nDuelo ${duelNo} de ${this.guardianTotal} — sua vez!`, 0);
        });
        return;
      }
      const finalResult = this.guardianQueue ? "guardianWin" : "won";
      this.time.delayedCall(1500, () => this.endBattle(finalResult, this.guardianQueue ? "Você venceu o Guardião!" : "Você venceu!"));
    }

    onCaptured(itemKey) {
      if (this.battleOver) return;
      this.battleOver = true;
      const GS = root.GameState;
      const where = GS.addCaptured(this.enemyMon);
      this.pendingNotice = where === "party" ? "Entrou para a equipe!" : "Foi para a Reserva no Bookp!";
      this.enemySprite.destroy();
      this.showMessage(`🎉 Capturado! ${this.enemyMon.name}\n${this.pendingNotice}\n◆ +${25 + this.enemyMon.level * 3} fragmentos`, 0);
      GS.addFragments(25 + this.enemyMon.level * 3);
      this.time.delayedCall(1400, () => this.endBattle("captured", "Captura bem-sucedida!"));
    }

    endBattle(result, text) {
      this.battleOver = true;
      const GS = root.GameState;
      GS.lastBattleResult = result;
      GS.battleResultSeq += 1;
      const payload = {
        result,
        text,
        pendingNotice: this.pendingNotice,
        returnData: this.returnData,
        fromBattle: true,
        cityId: GS.currentCityId,
        guardianCityId: this.guardianCityId || null,
        finalDuel: this.finalDuel || false,
        dexId: this.enemyMon ? this.enemyMon.dexId : null,
        spawnAtCenter: false,
      };
      GS.save(); // save automático ao sair da batalha
      this.cameras.main.fadeOut(280, 0, 0, 0);
      this.time.delayedCall(300, () => {
        this.scene.start("World", payload);
      });
    }

    update() { /* botões respondem por pointer events */ }
  }

  root.BattleScene = BattleScene;
})();
