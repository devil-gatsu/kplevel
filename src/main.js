// Boot + configuração do jogo.
(function () {
  const root = typeof window !== "undefined" ? window : globalThis;

  class BootScene extends Phaser.Scene {
    constructor() { super("Boot"); }
    preload() {
      const D = root.MONSTER_DATA;
      this.load.spritesheet("player", "assets/player.svg", { frameWidth: 32, frameHeight: 48 });
      // Protagonista no padrão de proporção e pixel art dos RPGs GBA.
      this.load.spritesheet("gba_player", "assets/gba/characters/player_red.png", { frameWidth: 16, frameHeight: 32 });
      this.load.image("tree", "assets/tree.png");
      this.load.image("gba_ground", "assets/gba_ground.svg");
      // Assets gráficos originais de referência Pokémon FireRed GBA.
      // As imagens dos Elementais do projeto continuam carregadas separadamente e intactas.
      this.load.image("gba_general_tiles", "assets/gba/tilesets/general.png");
      this.load.image("gba_pallet_tiles", "assets/gba/tilesets/pallet_town.png");
      this.load.image("gba_viridian_tiles", "assets/gba/tilesets/viridian_forest.png");
      this.load.image("gba_building_tiles", "assets/gba/tilesets/buildings.png");
      this.load.image("gba_battle_grass", "assets/gba/battle/grass_terrain.png");
      this.load.image("gba_battle_tall_grass", "assets/gba/battle/tall_grass_terrain.png");
      ["boy", "lass", "old_man_1", "old_woman", "fisher", "hiker", "cooltrainer_m", "cooltrainer_f", "gym_guy", "man"].forEach((name) => {
        this.load.spritesheet("gba_npc_" + name, "assets/gba/characters/" + name + ".png", { frameWidth: 16, frameHeight: 32 });
      });
      this.load.image("rock", "assets/rock.png");
      this.load.image("center", "assets/center.png");
      // 40 elementais × estágios (37 linhagens ×3 + 3 únicos)
      D.SPECIES.forEach((sp) => {
        Object.values(sp.stageAssets || {}).forEach((path) => {
          const key = path.split("/").pop().replace(/\.png$/i, "");
          this.load.image(key, path);
        });
      });
    }
    create() {
      if (typeof createGroundTextures === "function") createGroundTextures(this);
      if (typeof createBuildingTextures === "function") createBuildingTextures(this);
      root.GameState.init();
      // save automático também ao fechar/trocar de aba
      if (typeof window !== "undefined" && window.addEventListener) {
        window.addEventListener("beforeunload", () => { try { root.GameState.save(); } catch (e) { /* noop */ } });
        document.addEventListener("visibilitychange", () => {
          if (document.visibilityState === "hidden") { try { root.GameState.save(); } catch (e) { /* noop */ } }
        });
      }
      this.scene.start("Title");
    }
  }

  // Garante variáveis globais de cena antes do Phaser reclamar
  root.GameState = root.GameState || (root.MONSTER_DATA && root.MONSTER_DATA.GameState);

  const config = {
    type: Phaser.AUTO,
    width: 1000,
    height: 540,
    backgroundColor: "#1b2a1b",
    parent: "game",
    physics: { default: "arcade", gravity: { y: 0 } },
    scene: [BootScene, root.TitleScene, root.WorldScene, root.BattleScene, root.BookpScene, root.MarketScene],
    pixelArt: true,
    scale: { mode: Phaser.Scale.FIT, autoCenter: Phaser.Scale.CENTER_BOTH },
  };
  new Phaser.Game(config);
})();
