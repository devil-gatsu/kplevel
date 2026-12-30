class TitleScene extends Phaser.Scene {
  constructor() { super("Title"); }

  create() {
    const cx = this.scale.width / 2;
    const cy = this.scale.height / 2;

    this.cameras.main.setBackgroundColor("#10101c");

    // Faixa decorativa
    const g = this.add.graphics();
    g.fillStyle(0x1b1b2b, 1); g.fillRect(0, cy - 56, this.scale.width, 112);

    // Monstro inicial flutuando acima do título
    const starter = this.add.image(cx, cy - 112, "el026_dracorim_1").setScale(1.15);
    this.tweens.add({
      targets: starter, y: cy - 122, duration: 900, yoyo: true, repeat: -1, ease: "Sine.easeInOut",
    });

    this.add.text(cx, cy - 34, "LUKELEVEL", {
      fontFamily: "monospace", fontSize: "30px", color: "#ffd166", fontStyle: "bold",
    }).setOrigin(0.5);
    this.add.text(cx, cy + 2, "ERA DO CONHECIMENTO", {
      fontFamily: "monospace", fontSize: "26px", color: "#ef476f", fontStyle: "bold",
    }).setOrigin(0.5);

    this.add.text(cx, cy + 36, "Batalhe, capture e registre monstros no Bookp 📖", {
      fontFamily: "monospace", fontSize: "11px", color: "#9aa0c0",
    }).setOrigin(0.5);

    const hint = this.add.text(cx, cy + 70, "Toque na tela ou pressione ENTER", {
      fontFamily: "monospace", fontSize: "12px", color: "#ffffff",
    }).setOrigin(0.5);
    this.tweens.add({ targets: hint, alpha: 0.25, duration: 700, yoyo: true, repeat: -1 });

    const start = () => this.scene.start("World");
    this.input.once("pointerdown", start);
    this.input.keyboard.once("keydown-ENTER", start);
    this.input.keyboard.once("keydown-SPACE", start);
    // Save existente: ENTER continua; N apaga o save e começa um novo jogo
    if (window.GameState && window.GameState.loadedSave) {
      hint.setText("ENTER: continuar jornada  ·  N: novo jogo (apaga o save)");
      this.input.keyboard.once("keydown-N", () => {
        const accepted = window.confirm("Começar uma nova jornada? O salvamento atual será apagado.");
        if (!accepted) return;
        try { localStorage.removeItem(window.GameState.SAVE_KEY); } catch (e) { /* noop */ }
        window.location.reload();
      });
    }
  }
}
window.TitleScene = TitleScene;
