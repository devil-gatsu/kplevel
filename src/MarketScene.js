// Market — tela dedicada de comércio (Fase 3).
// Compra com fragmentos (Orbe Mítica/Aprimorada, Poção, Elixir, Repelente).
// Volta para o mundo exatamente no ponto/interior de onde foi chamado.
(function () {
  const root = typeof window !== "undefined" ? window : globalThis;

  class MarketScene extends Phaser.Scene {
    constructor() { super("Market"); }

    init(data) {
      this.returnData = data || {};
      this.cityId = this.returnData.cityId || root.GameState.currentCityId || 1;
    }

    create() {
      const D = root.MONSTER_DATA;
      const GS = root.GameState;
      GS.init();
      const MAP = root.SEASON1_MAP;
      const city = MAP.cities.find((c) => c.id === this.cityId) || MAP.cities[0];
      this.city = city;
      this.cameras.main.setBackgroundColor("#1d1430");

      this.add.text(60, 22, `🛒 Market — ${city.name}`, { fontSize: "26px", color: "#ffd166", fontStyle: "bold" });
      this.add.text(60, 58, `Moeda de ${city.name}: fragmentos elementais`, { fontSize: "13px", color: "#9aa3c7" });
      this.fragText = this.add.text(940, 26, "", { fontSize: "20px", color: "#ffd166", fontStyle: "bold" }).setOrigin(1, 0);

      this.rows = [];
      const startY = 104, rowH = 64;
      D.ITEMS.forEach((item, i) => {
        const y = startY + i * rowH;
        const g = this.add.graphics();
        g.fillStyle(0x2b2b44, 1); g.fillRoundedRect(60, y, 880, 52, 10);
        g.lineStyle(2, 0xffd166, 0.85); g.strokeRoundedRect(60, y, 880, 52, 10);
        this.add.text(84, y + 7, item.name, { fontSize: "16px", color: "#ffffff", fontStyle: "bold" });
        this.add.text(84, y + 30, item.desc, { fontSize: "12px", color: "#9aa3c7" });
        const ownedText = this.add.text(620, y + 16, "", { fontSize: "14px", color: "#8fd3ff" });
        const priceText = this.add.text(760, y + 16, `◆ ${item.price}`, { fontSize: "15px", color: "#ffd166", fontStyle: "bold" });
        // botão comprar
        const bg = this.add.graphics();
        bg.fillStyle(0x3a6b35, 1); bg.fillRoundedRect(812, y + 9, 108, 34, 8);
        bg.lineStyle(2, 0x51cf66, 1); bg.strokeRoundedRect(812, y + 9, 108, 34, 8);
        const btnText = this.add.text(866, y + 26, "COMPRAR", { fontSize: "13px", color: "#ffffff", fontStyle: "bold" }).setOrigin(0.5);
        const zone = this.add.zone(866, y + 26, 108, 34).setInteractive({ useHandCursor: true });
        zone.on("pointerup", () => this.buy(item, bg, btnText));
        this.rows.push({ item, ownedText, priceText, bg, btnText });
      });

      this.msgText = this.add.text(60, 452, "", { fontSize: "14px", color: "#8fd3ff" });

      const back = this.add.text(60, 492, "← Sair do Market (Esc)", { fontSize: "15px", color: "#ffd166", fontStyle: "bold" })
        .setInteractive({ useHandCursor: true });
      back.on("pointerup", () => this.goBack());
      this.input.keyboard.on("keydown-ESC", () => this.goBack());

      this.refresh();
    }

    refresh() {
      const GS = root.GameState;
      this.fragText.setText(`◆ ${GS.fragments}`);
      this.rows.forEach((r) => {
        const owned = GS.inventory[r.item.invKey] || 0;
        r.ownedText.setText(`em estoque: ${owned}`);
        const cityAllows = !r.item.advanced || [4, 5, 10].includes(this.cityId);
        const afford = GS.fragments >= r.item.price;
        r.btnText.setText(!cityAllows ? "INDISPONÍVEL" : afford ? "COMPRAR" : "SEM ◆");
        r.btnText.setAlpha(cityAllows && afford ? 1 : 0.45);
      });
    }

    buy(item, bg, btnText) {
      const GS = root.GameState;
      if (item.advanced && ![4, 5, 10].includes(this.cityId)) {
        this.msgText.setText("A Orbe Aprimorada só está disponível em Brasa Viva, Vale da Aurora e Pedrânia.");
        return;
      }
      if (GS.buyItem(item.id)) {
        this.msgText.setText(`✅ Você comprou ${item.name}! ◆ ${GS.fragments} restantes.`);
      } else {
        this.msgText.setText("❌ Fragmentos insuficientes.");
      }
      this.refresh();
    }

    goBack() {
      const r = this.returnData || {};
      this.scene.start("World", {
        fromMarket: true,
        playerX: r.playerX,
        playerY: r.playerY,
        cityId: r.cityId || this.cityId,
        interior: r.interior || undefined,
        spawnAtCenter: false,
      });
    }
  }

  root.MarketScene = MarketScene;
})();
