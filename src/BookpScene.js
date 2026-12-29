// Bookp — livro de padrões elementais da Era do Conhecimento (Temporada 1).
// 40 elementais: silhueta se não visto, foto se registrado, ficha completa se capturado.
// Trocas entre equipe e Reserva; marca principal (lead).
(function () {
  const root = typeof window !== "undefined" ? window : globalThis;

  function pad3(n) { return String(n).padStart(3, "0"); }

  function fmtTypeList(types) { return (types || []).join(" › "); }

  class BookpScene extends Phaser.Scene {
    constructor() { super("Bookp"); }

    init(data) {
      const parsed = (typeof data === "string" && data.startsWith("data:"))
        ? JSON.parse(decodeURIComponent(data.slice(5))) : (data || {});
      this.returnData = parsed;
    }

    create() {
      const D = root.MONSTER_DATA;
      const GS = root.GameState;
      this.cameras.main.setBackgroundColor("#14142a");
      GS.init();

      this.add.text(16, 10, "📖 Bookp — Padrões Elementais de Lúria", { fontSize: "20px", color: "#ffd166", fontStyle: "bold" });
      this.add.text(16, 36, `Registrados ${GS.capturedCount()}/40 · Vistos ${GS.seenCount()}/40 · ◆ ${GS.fragments}`, { fontSize: "13px", color: "#cfd8ff" });

      // Grade 8×5
      this.spritesMap = {};
      const cellW = 92, cellH = 76, ox = 16, oy = 64;
      D.SPECIES.forEach((sp, idx) => {
        const col = idx % 8, row = Math.floor(idx / 8);
        const x = ox + col * cellW, y = oy + row * cellH;
        const owned = GS.captured.has(sp.id);
        const seen = GS.seen.has(sp.id);
        const tex = sp.key;
        const img = this.add.image(x + cellW / 2, y + 30, tex).setScale(0.9);
        if (!seen) img.setTint(0x000000);
        else if (!owned) img.setTint(0x666677);
        img.setData("dexId", sp.id);
        this.spritesMap[sp.id] = img;
        this.add.text(x + cellW / 2, y + 58, "#" + pad3(sp.id), { fontSize: "10px", color: "#9aa3c7" }).setOrigin(0.5, 0);
        this.add.text(x + cellW / 2, y + 70, owned ? sp.name : (seen ? "???" : "—"), { fontSize: "11px", color: owned ? "#fff" : "#777" }).setOrigin(0.5, 0);
        const zone = this.add.zone(x + cellW / 2, y + cellH / 2, cellW - 4, cellH - 4).setInteractive({ useHandCursor: true });
        zone.on("pointerup", () => this.showDetail(sp.id));
      });

      this.detail = this.add.container(756, 0);
      this.detailBox = this.add.graphics().setDepth(1);
      this.detail.add(this.detailBox);
      this.detailTexts = {};
      const mkText = (key, x, y, style) => {
        const t = this.add.text(x, y, "", style);
        this.detailTexts[key] = t;
        this.detail.add(t);
        return t;
      };
      mkText("title", 776, 18, { fontSize: "17px", color: "#ffd166", fontStyle: "bold" });
      mkText("stage", 776, 44, { fontSize: "12px", color: "#9aa3c7" });
      this.detailImg = this.add.image(880, 110, "player").setScale(1.6);
      this.detail.add(this.detailImg);
      mkText("desc", 776, 150, { fontSize: "12px", color: "#e6e9ff", wordWrap: { width: 200 } });
      mkText("meta", 776, 240, { fontSize: "12px", color: "#9aa3c7" });
      mkText("stats", 776, 280, { fontSize: "13px", color: "#fff" });
      mkText("extra", 776, 330, { fontSize: "12px", color: "#8fd3ff" });
      this.detailBtnText = mkText("btn", 776, 400, { fontSize: "13px", color: "#ffd166", fontStyle: "bold" });
      this.detailBtnZone = this.add.zone(850, 410, 180, 28).setInteractive({ useHandCursor: true });
      this.detail.add(this.detailBtnZone);
      this.detail.setVisible(false);
      this.detailBtnZone.on("pointerup", () => this.detailAction());

      this.selectedId = null;

      const back = this.add.text(16, 508, "← Voltar (Esc)", { fontSize: "14px", color: "#ffd166", fontStyle: "bold" })
        .setInteractive({ useHandCursor: true });
      back.on("pointerup", () => this.goBack());
      this.input.keyboard.on("keydown-ESC", () => this.goBack());

      // detalhe inicial: starter
      this.showDetail(26);
    }

    drawDetailBox() {
      this.detailBox.clear();
      this.detailBox.fillStyle(0x1e1e38, 1);
      this.detailBox.fillRoundedRect(756, 0, 244, 540);
      this.detailBox.lineStyle(2, 0xffd166, 0.9);
      this.detailBox.strokeRoundedRect(756, 0, 244, 540);
    }

    refreshDetail() {
      const D = root.MONSTER_DATA;
      const GS = root.GameState;
      if (!this.selectedId) return;
      const sp = D.SPECIES_BY_ID[this.selectedId];
      const ownedInfo = GS.findOwned(sp.id);
      const seen = GS.seen.has(sp.id);
      const owned = !!ownedInfo;

      this.drawDetailBox();
      this.detailTexts.title.setText(`#${pad3(sp.id)} ${owned ? sp.name : (seen ? "Elemental ???" : "Não registrado")}`);
      this.detailTexts.stage.setText(sp.evolutionLine.length > 1 ? `${sp.evolutionLine.join(" › ")}` : "Sem evolução (forma única)");
      this.detailImg.setTexture(owned ? ownedInfo.mon.textureKey : sp.key);
      this.detailImg.setTint(owned ? 0xffffff : (seen ? 0x666677 : 0x000000));
      this.detailTexts.desc.setText(sp.desc || "");
      this.detailTexts.meta.setText(`${sp.type} · ${sp.rarity}\nHabitat: ${sp.habitat}\nArquétipo: ${sp.archetype}`);
      if (owned) {
        const m = ownedInfo.mon;
        this.detailTexts.stats.setText(
          `${m.name} — Estágio ${m.stage}\nNv ${m.level} · ❤ ${Math.ceil(m.hp)}/${m.maxHp}\nATQ ${m.atk} · DEF ${m.def} · VEL ${m.spd}\nXP ${Math.floor(m.xp)}/${m.xpNext}`
        );
        this.detailTexts.extra.setText(ownedInfo.location === "party" ? "Na equipe" : "Na Reserva");
        this.detailBtnText.setVisible(true);
        this.detailBtnZone.setInteractive();
        if (ownedInfo.location === "party") {
          const isLead = GS.leadIndex === ownedInfo.index;
          this.detailBtnText.setText(isLead ? "★ Principal" : "Tornar principal");
          this._detailAction = () => { GS.leadIndex = ownedInfo.index; GS.save(); this.refreshDetail(); };
        } else {
          this.detailBtnText.setText(GS.party.length >= 6 ? "Equipe cheia!" : "Mover p/ equipe");
          this._detailAction = () => {
            if (GS.addToParty(ownedInfo.mon)) { GS.save(); this.refreshDetail(); }
          };
        }
      } else {
        this.detailTexts.stats.setText(seen ? "Visto, ainda não capturado." : "Ainda não encontrado.");
        this.detailTexts.extra.setText("");
        this.detailBtnText.setVisible(false);
      }
      this.detail.setVisible(true);
    }

    showDetail(dexId) {
      this.selectedId = dexId;
      this.refreshDetail();
    }

    detailAction() { if (this._detailAction) this._detailAction(); }

    goBack() {
      const r = this.returnData || {};
      this.scene.start("World", {
        fromBookp: true,
        playerX: r.playerX,
        playerY: r.playerY,
        cityId: r.cityId || root.GameState.currentCityId,
        interior: r.interior || undefined,
        spawnAtCenter: false,
      });
    }
  }

  root.BookpScene = BookpScene;
})();
