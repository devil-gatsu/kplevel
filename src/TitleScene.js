// Tela inicial — aventura em pixel art, inspirada na composição dos RPGs portáteis clássicos.
class TitleScene extends Phaser.Scene {
  constructor() { super("Title"); }

  create() {
    const W = this.scale.width, H = this.scale.height;
    const cx = W / 2;
    this.cameras.main.setBackgroundColor("#8ec8d0");

    const sky = this.add.graphics();
    sky.fillGradientStyle(0x78b7ce, 0xb4d8d0, 0xe6d6a0, 0xf0dfaa, 1);
    sky.fillRect(0, 0, W, H);
    // Sol, nuvens em blocos e colinas em planos de profundidade.
    sky.fillStyle(0xffe6a2, 1); sky.fillCircle(790, 105, 48);
    sky.fillStyle(0xfff1c5, 0.45); sky.fillCircle(790, 105, 62);
    [[120,90,1],[350,145,.75],[620,70,.8]].forEach(([x,y,s]) => {
      sky.fillStyle(0xf7f3df, .9);
      sky.fillRect(x, y, 72*s, 13*s); sky.fillRect(x+15*s, y-12*s, 40*s, 24*s);
      sky.fillRect(x+48*s, y-5*s, 34*s, 18*s);
    });
    sky.fillStyle(0x8aa99a, 1);
    sky.fillTriangle(0, 330, 180, 185, 390, 330);
    sky.fillTriangle(270, 330, 570, 160, 850, 330);
    sky.fillTriangle(690, 330, 890, 205, 1100, 330);
    sky.fillStyle(0x6f9b75, 1);
    sky.fillTriangle(0, 385, 250, 250, 510, 385);
    sky.fillTriangle(430, 390, 760, 245, 1080, 390);
    sky.fillStyle(0x56845f, 1); sky.fillRect(0, 330, W, H-330);
    sky.fillStyle(0x47754f, 1); sky.fillRect(0, 400, W, H-400);
    // Caminho sinuoso e clareira central.
    sky.fillStyle(0xb99a63, 1);
    sky.fillTriangle(410, H, 590, H, 540, 340);
    sky.fillTriangle(450, 440, 550, 440, 620, 340);
    sky.fillStyle(0xd8bd83, 1);
    sky.fillTriangle(450, H, 475, H, 520, 350);
    // Copas pixeladas em primeiro plano.
    const tree = (x,y,s) => {
      sky.fillStyle(0x594b39,1); sky.fillRect(x-5*s,y+15*s,10*s,28*s);
      sky.fillStyle(0x315e42,1); sky.fillRect(x-23*s,y-2*s,46*s,24*s);
      sky.fillStyle(0x477b4e,1); sky.fillRect(x-18*s,y-12*s,36*s,20*s);
      sky.fillStyle(0x6e9b5b,1); sky.fillRect(x-10*s,y-10*s,14*s,6*s);
      sky.fillStyle(0x244b3a,1); sky.fillRect(x-23*s,y+16*s,46*s,6*s);
    };
    tree(52,360,1.2); tree(150,420,1.35); tree(930,360,1.25); tree(1010,425,1.4);
    // Aldeia ao fundo.
    [[250,330,0xb75c4e],[690,320,0x5e8798],[770,345,0x9d744a]].forEach(([x,y,c]) => {
      sky.fillStyle(0x51463e,1); sky.fillRect(x,y+18,56,40);
      sky.fillStyle(c,1); sky.fillTriangle(x-8,y+20,x+28,y-12,x+64,y+20);
      sky.fillStyle(0xe9d7aa,1); sky.fillRect(x+8,y+30,12,14); sky.fillRect(x+36,y+30,12,14);
      sky.fillStyle(0x594535,1); sky.fillRect(x+23,y+39,12,19);
    });

    // Cartela central emoldurada, mantendo a paisagem visível.
    const plate = this.add.graphics().setDepth(5);
    plate.fillStyle(0x203c3a, .92); plate.fillRoundedRect(245, 32, 510, 230, 12);
    plate.lineStyle(5, 0x4c6f58, 1); plate.strokeRoundedRect(245, 32, 510, 230, 12);
    plate.lineStyle(2, 0xe4c47e, 1); plate.strokeRoundedRect(254, 41, 492, 212, 8);
    plate.fillStyle(0xe4c47e, 1); plate.fillRect(270, 52, 460, 3);
    const emblem = this.add.graphics().setDepth(6);
    emblem.fillStyle(0xe4c47e, .2); emblem.fillCircle(cx, 105, 64);
    emblem.lineStyle(3, 0xe4c47e, .8); emblem.strokeCircle(cx, 105, 57);
    const starter = this.add.image(cx, 112, "el026_dracorim_1").setScale(1.18).setDepth(7);
    this.tweens.add({ targets: starter, y: 104, duration: 1250, yoyo: true, repeat: -1, ease: "Sine.easeInOut" });
    this.add.text(cx, 176, "LUKELEVEL", {
      fontFamily: "monospace", fontSize: "38px", color: "#f5d58e", fontStyle: "bold",
      stroke: "#203c3a", strokeThickness: 6,
    }).setOrigin(.5).setDepth(8);
    this.add.text(cx, 218, "ERA DA EXPLORAÇÃO", {
      fontFamily: "monospace", fontSize: "18px", color: "#f4eee0", fontStyle: "bold",
      stroke: "#203c3a", strokeThickness: 4,
    }).setOrigin(.5).setDepth(8);

    const prompt = this.add.graphics().setDepth(9);
    prompt.fillStyle(0x203c3a, .95); prompt.fillRoundedRect(330, 285, 340, 48, 8);
    prompt.lineStyle(3, 0xe4c47e, 1); prompt.strokeRoundedRect(330, 285, 340, 48, 8);
    const hint = this.add.text(cx, 309, "ENTER / ESPAÇO  •  COMEÇAR", {
      fontFamily: "monospace", fontSize: "15px", color: "#fff3d6", fontStyle: "bold",
    }).setOrigin(.5).setDepth(10);
    this.tweens.add({ targets: hint, alpha: .55, duration: 800, yoyo: true, repeat: -1 });
    this.add.text(cx, 510, "10 cidades  •  10 Selos  •  Sua jornada começa em Aldeia Primor", {
      fontFamily: "monospace", fontSize: "12px", color: "#fff4d9",
      stroke: "#31583e", strokeThickness: 3,
    }).setOrigin(.5).setDepth(8);

    const start = () => this.scene.start("World");
    this.input.keyboard.once("keydown-ENTER", start);
    this.input.keyboard.once("keydown-SPACE", start);
    this.input.once("pointerdown", start);
    if (window.GameState && window.GameState.loadedSave) {
      hint.setText("ENTER: continuar  ·  N: nova jornada");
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
