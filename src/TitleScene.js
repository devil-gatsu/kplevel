// Tela inicial — identidade visual da Temporada 1: Era da Exploração.
class TitleScene extends Phaser.Scene {
  constructor() { super("Title"); }

  create() {
    const W = this.scale.width, H = this.scale.height;
    const cx = W / 2, cy = H / 2;
    this.cameras.main.setBackgroundColor("#10101c");

    const bg = this.add.graphics();
    bg.fillGradientStyle(0x10101c, 0x10101c, 0x252342, 0x15152a, 1);
    bg.fillRect(0, 0, W, H);
    // Horizonte e silhuetas da aventura: colinas, cidade e trilha.
    bg.fillStyle(0x1b2c35, 1);
    bg.fillTriangle(0, H * .72, W * .32, H * .42, W * .58, H * .72);
    bg.fillTriangle(W * .38, H * .72, W * .72, H * .35, W, H * .72);
    bg.fillStyle(0x203c32, 1); bg.fillRect(0, H * .72, W, H * .28);
    bg.fillStyle(0xc9a85f, 1);
    bg.fillRect(W * .43, H * .72, W * .14, H * .28);
    bg.fillRect(W * .48, H * .62, W * .04, H * .12);
    // pequenas casas na linha do horizonte
    [[.15,.65],[.23,.68],[.78,.65],[.86,.68]].forEach(([x,y],i) => {
      bg.fillStyle(i % 2 ? 0x7a5a36 : 0x8b4638, 1);
      bg.fillRect(W*x, H*y, 34, 25);
      bg.fillTriangle(W*x-4,H*y,W*x+17,H*y-18,W*x+38,H*y);
      bg.fillStyle(0xffd166, 1); bg.fillRect(W*x+8,H*y+8,6,7);
    });

    const orb = this.add.graphics();
    orb.fillStyle(0x9b5de5, .22); orb.fillCircle(cx, cy - 95, 100);
    orb.fillStyle(0x4cc9f0, .12); orb.fillCircle(cx, cy - 95, 76);
    const starter = this.add.image(cx, cy - 100, "el026_dracorim_1").setScale(1.45).setDepth(2);
    this.tweens.add({ targets: starter, y: cy - 110, duration: 1100, yoyo: true, repeat: -1, ease: "Sine.easeInOut" });

    this.add.text(cx, cy - 28, "LUKELEVEL", {
      fontFamily: "monospace", fontSize: "38px", color: "#ffd166", fontStyle: "bold",
      stroke: "#10101c", strokeThickness: 5,
    }).setOrigin(.5).setDepth(3);
    this.add.text(cx, cy + 13, "ERA DA EXPLORAÇÃO", {
      fontFamily: "monospace", fontSize: "22px", color: "#ef476f", fontStyle: "bold",
      stroke: "#10101c", strokeThickness: 3,
    }).setOrigin(.5).setDepth(3);
    this.add.text(cx, cy + 45, "10 cidades • Elementais • Duelo de treinadores • 10 Selos", {
      fontFamily: "monospace", fontSize: "12px", color: "#e3e6f7",
    }).setOrigin(.5).setDepth(3);

    const panel = this.add.graphics().setDepth(3);
    panel.fillStyle(0x101020, .78); panel.fillRoundedRect(cx - 220, cy + 72, 440, 54, 10);
    panel.lineStyle(2, 0xffd166, .8); panel.strokeRoundedRect(cx - 220, cy + 72, 440, 54, 10);
    const hint = this.add.text(cx, cy + 98, "ENTER / ESPAÇO — Iniciar jornada", {
      fontFamily: "monospace", fontSize: "15px", color: "#ffffff", fontStyle: "bold",
    }).setOrigin(.5).setDepth(4);
    this.tweens.add({ targets: hint, alpha: .45, duration: 750, yoyo: true, repeat: -1 });

    this.add.text(cx, H - 16, "Explore LukeLevel. Sua história começa em Aldeia Primor.", {
      fontFamily: "monospace", fontSize: "10px", color: "#a6abc7",
    }).setOrigin(.5).setDepth(3);

    const start = () => this.scene.start("World");
    this.input.keyboard.once("keydown-ENTER", start);
    this.input.keyboard.once("keydown-SPACE", start);
    this.input.once("pointerdown", start);
    if (window.GameState && window.GameState.loadedSave) {
      hint.setText("ENTER: continuar  ·  N: nova jornada (apaga o save)");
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
