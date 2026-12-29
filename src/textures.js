// Gera as texturas do mundo em código (pixel art desenhado): tiles de chão,
// prédios (casas/market) e NPCs. Nenhum asset externo é necessário aqui.
//
// Tileset final (índices usados pelo WorldScene):
// 0 grama | 1 caminho | 2 água | 3 areia | 4 mato alto (encontro)
// 5 chão de floresta (encontro) | 6 chão de caverna (encontro)
// 7 praça | 8 rocha/lava | 9 grama variação
function createGroundTextures(scene) {
  const T = 32;
  const makeTile = (key, draw) => {
    const g = scene.make.graphics({ x: 0, y: 0, add: false });
    draw(g);
    g.generateTexture(key, T, T);
    g.destroy();
  };
  const speckles = (g, pts, color, s) => {
    g.fillStyle(color, 1);
    pts.forEach(([x, y]) => g.fillRect(x, y, s, s));
  };

  makeTile("tile_grass", (g) => {
    g.fillStyle(0x3f8f3a, 1); g.fillRect(0, 0, T, T);
    speckles(g, [[4, 6], [20, 4], [10, 18], [26, 22], [2, 26]], 0x357a31, 3);
    speckles(g, [[8, 4], [24, 12], [14, 24], [28, 8]], 0x4ba343, 2);
  });

  makeTile("tile_grass2", (g) => {
    g.fillStyle(0x478a3c, 1); g.fillRect(0, 0, T, T);
    speckles(g, [[6, 8], [18, 16], [26, 6], [12, 26], [4, 20]], 0x3a7a33, 3);
    speckles(g, [[22, 24], [2, 4], [16, 4]], 0x55a34a, 2);
  });

  makeTile("tile_path", (g) => {
    g.fillStyle(0xc9a85f, 1); g.fillRect(0, 0, T, T);
    speckles(g, [[3, 3], [14, 8], [24, 5], [9, 20], [22, 24], [6, 26]], 0xb08f48, 3);
    speckles(g, [[6, 12], [18, 18], [28, 26]], 0xd9bd7d, 2);
  });

  makeTile("tile_water", (g) => {
    g.fillStyle(0x3b76c4, 1); g.fillRect(0, 0, T, T);
    g.fillStyle(0x5b95d8, 1);
    for (let y = 2; y < T; y += 8) g.fillRect(0, y, T, 3);
    g.fillStyle(0x2c5fa0, 1);
    for (let y = 6; y < T; y += 8) g.fillRect(0, y, T, 2);
  });

  makeTile("tile_sand", (g) => {
    g.fillStyle(0xe6d9a6, 1); g.fillRect(0, 0, T, T);
    speckles(g, [[4, 5], [18, 3], [10, 20], [26, 14], [22, 26]], 0xd2c184, 3);
  });

  makeTile("tile_tallgrass", (g) => {
    g.fillStyle(0x2f6b2c, 1); g.fillRect(0, 0, T, T);
    g.fillStyle(0x4fae4a, 1);
    [[2, 6], [8, 2], [14, 8], [20, 4], [26, 8], [5, 16], [12, 12], [18, 18], [24, 14], [9, 24], [16, 26], [27, 24]]
      .forEach(([x, y]) => { g.fillRect(x, y, 2, 9); g.fillRect(x - 1, y + 3, 1, 5); g.fillRect(x + 2, y + 4, 1, 4); });
    speckles(g, [[6, 28], [22, 28], [28, 28]], 0x357a31, 2);
  });

  makeTile("tile_forest", (g) => {
    g.fillStyle(0x274d26, 1); g.fillRect(0, 0, T, T);
    speckles(g, [[4, 8], [14, 4], [24, 10], [8, 20], [20, 24], [28, 26]], 0x6b4a2b, 3); // folhas secas
    speckles(g, [[10, 14], [22, 18], [4, 26]], 0x3a6b35, 3);
    g.fillStyle(0x7a5a36, 1); g.fillRect(2, 28, 12, 3); g.fillRect(18, 6, 10, 3); // galhos
  });

  makeTile("tile_cave", (g) => {
    g.fillStyle(0x4a4a55, 1); g.fillRect(0, 0, T, T);
    speckles(g, [[5, 5], [18, 9], [26, 20], [10, 24]], 0x3a3a44, 4);
    speckles(g, [[12, 16], [24, 4], [4, 20]], 0x5d5d6b, 3);
    g.lineStyle(2, 0x2d2d36, 1);
    g.beginPath(); g.moveTo(4, 12); g.lineTo(12, 16); g.lineTo(20, 13); g.lineTo(28, 19); g.strokePath();
    g.beginPath(); g.moveTo(8, 28); g.lineTo(15, 22); g.lineTo(24, 26); g.strokePath();
  });

  makeTile("tile_plaza", (g) => {
    g.fillStyle(0xb9b3a4, 1); g.fillRect(0, 0, T, T);
    g.lineStyle(2, 0x8f897b, 1);
    g.strokeRect(0, 0, T, T);
    g.beginPath(); g.moveTo(16, 0); g.lineTo(16, T); g.moveTo(0, 16); g.lineTo(T, 16); g.strokePath();
    speckles(g, [[6, 6], [22, 22], [24, 8]], 0xa39c8a, 3);
  });

  makeTile("tile_rockfloor", (g) => {
    g.fillStyle(0x5a4a42, 1); g.fillRect(0, 0, T, T);
    speckles(g, [[5, 6], [18, 12], [26, 22], [10, 24]], 0x6e5a4f, 4);
    g.lineStyle(2, 0xe2622b, 0.9); // veios de lava
    g.beginPath(); g.moveTo(2, 20); g.lineTo(12, 15); g.lineTo(22, 19); g.lineTo(30, 12); g.strokePath();
    g.beginPath(); g.moveTo(8, 30); g.lineTo(16, 24); g.lineTo(26, 28); g.strokePath();
  });

  const order = ["tile_grass", "tile_path", "tile_water", "tile_sand", "tile_tallgrass",
    "tile_forest", "tile_cave", "tile_plaza", "tile_rockfloor", "tile_grass2"];
  const rt = scene.add.renderTexture(0, 0, T * order.length, T).setVisible(false);
  order.forEach((k, i) => rt.draw(k, i * T, 0));
  rt.saveTexture("tileset");
}

// Prédios e NPCs desenhados em código (texturas pequenas, estilo GBA).
function createBuildingTextures(scene) {
  const makeTex = (key, w, h, draw) => {
    if (scene.textures.exists(key)) return;
    const g = scene.make.graphics({ x: 0, y: 0, add: false });
    draw(g, w, h);
    g.generateTexture(key, w, h);
    g.destroy();
  };

  const house = (wall, roof) => (g, w, h) => {
    g.fillStyle(wall, 1); g.fillRect(10, 30, w - 20, h - 32); // paredes
    g.fillStyle(roof, 1);
    g.fillTriangle(4, 32, w - 4, 32, w / 2, 6); // telhado
    g.fillStyle(0x6b4a2b, 1); g.fillRect(w / 2 - 7, h - 24, 14, 24); // porta
    g.fillStyle(0xffd166, 1);
    g.fillRect(16, 40, 12, 10); g.fillRect(w - 28, 40, 12, 10); // janelas
    g.fillStyle(0x8a8a8a, 1); g.fillRect(w - 22, 12, 8, 14); // chaminé
  };
  makeTex("house_red", 80, 72, house(0xf2e3c6, 0xc0392b));
  makeTex("house_blue", 80, 72, house(0xd6e6f2, 0x2e6da4));
  makeTex("house_wood", 80, 72, house(0xd9b380, 0x7a5a36));

  makeTex("market_stall", 96, 64, (g, w, h) => {
    g.fillStyle(0x7a5a36, 1);
    g.fillRect(8, 22, 6, h - 22); g.fillRect(w - 14, 22, 6, h - 22); // postes
    for (let i = 0; i < 8; i++) { // toldo listrado
      g.fillStyle(i % 2 ? 0xffffff : 0xef476f, 1);
      g.fillRect(2 + i * 12, 6, 12, 18);
    }
    g.fillStyle(0x9b5de5, 1); g.fillRect(2, 22, w - 4, 6); // faixa
    g.fillStyle(0x8a5a2b, 1); g.fillRect(6, 40, w - 12, 16); // balcão
    g.fillStyle(0xffd166, 1);
    g.fillCircle(28, 38, 6); g.fillCircle(48, 38, 6); g.fillCircle(68, 38, 6); // orbes
    g.fillStyle(0x9b5de5, 1);
    g.fillCircle(28, 38, 3); g.fillCircle(48, 38, 3); g.fillCircle(68, 38, 3);
  });

  makeTex("signpost", 36, 44, (g, w, h) => {
    g.fillStyle(0x7a5a36, 1); g.fillRect(16, 18, 5, h - 18);
    g.fillStyle(0xb0894f, 1); g.fillRect(3, 4, w - 6, 18);
    g.lineStyle(2, 0x6b4a2b, 1); g.strokeRect(3, 4, w - 6, 18);
    g.fillStyle(0xffd166, 1); g.fillRect(10, 10, 16, 4);
  });

  const npc = (shirt, hair) => (g, w, h) => {
    g.fillStyle(0xf2c99a, 1); g.fillCircle(w / 2, 12, 9); // cabeça
    g.fillStyle(hair, 1); g.fillRect(w / 2 - 9, 2, 18, 8); // cabelo
    g.fillStyle(shirt, 1); g.fillRect(w / 2 - 10, 22, 20, 18); // tronco
    g.fillStyle(0x33334a, 1); g.fillRect(w / 2 - 9, 40, 8, 12); g.fillRect(w / 2 + 1, 40, 8, 12); // pernas
  };
  makeTex("npc_a", 36, 52, npc(0xef476f, 0x5a3a1a));
  makeTex("npc_b", 36, 52, npc(0x2e6da4, 0x222222));
  makeTex("npc_c", 36, 52, npc(0x46b04c, 0xd9b380));
}
