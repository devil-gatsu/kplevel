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
  const outline = 0x493b36;
  const house = (wall, roof, trim) => (g, w, h) => {
    // sombra projetada e fundação
    g.fillStyle(0x17251d, 0.28); g.fillEllipse(w / 2, h - 3, w - 8, 12);
    g.fillStyle(outline, 1); g.fillRect(8, 29, w - 16, h - 32);
    g.fillStyle(wall, 1); g.fillRect(11, 32, w - 22, h - 36);
    g.fillStyle(trim, 1); g.fillRect(11, 31, w - 22, 4);
    // telhado com beiral, contorno e duas águas
    g.fillStyle(0x302a32, 1);
    g.fillTriangle(2, 32, w / 2, 2, w - 2, 32);
    g.fillStyle(roof, 1);
    g.fillTriangle(6, 29, w / 2, 6, w - 6, 29);
    g.fillStyle(0xffffff, 0.18);
    g.fillTriangle(8, 27, w / 2, 8, w / 2 - 5, 27);
    g.fillStyle(0x000000, 0.16); g.fillRect(w / 2, 9, w / 2 - 8, 19);
    // fiadas de telha
    g.lineStyle(2, 0x302a32, 0.55);
    for (let y = 17; y < 29; y += 6) {
      g.beginPath(); g.moveTo(13, y); g.lineTo(w / 2, y - 7); g.lineTo(w - 13, y); g.strokePath();
    }
    // chaminé
    g.fillStyle(outline, 1); g.fillRect(w - 23, 9, 10, 18);
    g.fillStyle(0xb9a18b, 1); g.fillRect(w - 21, 11, 6, 14);
    g.fillStyle(0x6a4b42, 1); g.fillRect(w - 25, 8, 14, 4);
    // porta e degrau
    g.fillStyle(outline, 1); g.fillRect(w / 2 - 9, h - 30, 18, 27);
    g.fillStyle(0x81553a, 1); g.fillRect(w / 2 - 7, h - 28, 14, 24);
    g.fillStyle(0xc99a5d, 1); g.fillRect(w / 2 + 3, h - 17, 2, 2);
    g.fillStyle(0x9d8b76, 1); g.fillRect(w / 2 - 12, h - 4, 24, 4);
    // janelas com moldura e reflexo
    for (const x of [17, w - 33]) {
      g.fillStyle(outline, 1); g.fillRect(x - 2, 39, 18, 17);
      g.fillStyle(0x75b9cb, 1); g.fillRect(x, 41, 14, 13);
      g.fillStyle(0xc9f1e8, 1); g.fillRect(x + 2, 42, 4, 5);
      g.fillStyle(0xead8a8, 1); g.fillRect(x + 6, 40, 2, 15);
      g.fillStyle(0xead8a8, 1); g.fillRect(x - 2, 46, 18, 2);
      g.fillStyle(0x493b36, 1); g.fillRect(x - 4, 56, 22, 3);
    }
    // placas e vasos
    g.fillStyle(0x493b36, 1); g.fillRect(5, 53, 5, 12);
    g.fillStyle(0x4c8a48, 1); g.fillRect(2, 49, 11, 6);
    g.fillStyle(0x5d9d54, 1); g.fillRect(4, 46, 7, 5);
  };
  makeTex("house_red", 80, 76, house(0xf0d9b2, 0xb94c43, 0xf5e7c9));
  makeTex("house_blue", 80, 76, house(0xc9e0dc, 0x397b9c, 0xe4f1e8));
  makeTex("house_wood", 80, 76, house(0xd9b982, 0x806044, 0xf0d7a4));

  makeTex("market_stall", 96, 68, (g, w, h) => {
    g.fillStyle(0x17251d, 0.3); g.fillEllipse(w / 2, h - 2, w - 4, 12);
    g.fillStyle(0x493b36, 1); g.fillRect(8, 21, 80, 43);
    g.fillStyle(0x9b7048, 1); g.fillRect(12, 25, 72, 35);
    // toldo listrado com volume
    g.fillStyle(0x493b36, 1); g.fillRect(2, 8, 92, 22);
    for (let i = 0; i < 8; i++) {
      g.fillStyle(i % 2 ? 0xf2e5c9 : 0xb94c43, 1);
      g.fillRect(4 + i * 11, 10, 11, 17);
      g.fillStyle(0x493b36, 1); g.fillRect(4 + i * 11, 26, 11, 3);
    }
    g.fillStyle(0x493b36, 1); g.fillRect(3, 28, 90, 5);
    g.fillStyle(0xe7c98e, 1); g.fillRect(9, 36, 78, 4);
    // balcão e mercadorias
    g.fillStyle(0x67462f, 1); g.fillRect(7, 47, 82, 14);
    for (let i = 0; i < 4; i++) {
      const x = 18 + i * 19;
      g.fillStyle([0x65a9b5,0xd9a441,0x7f9c55,0xb86a56][i], 1);
      g.fillRect(x, 38, 12, 10);
      g.fillStyle(0xf8e7b9, 0.7); g.fillRect(x + 2, 39, 3, 3);
    }
    g.fillStyle(0x493b36, 1); g.fillRect(13, 62, 7, 5); g.fillRect(76, 62, 7, 5);
  });

  makeTex("signpost", 40, 48, (g, w, h) => {
    g.fillStyle(0x17251d, 0.25); g.fillEllipse(20, 45, 24, 7);
    g.fillStyle(0x493b36, 1); g.fillRect(17, 17, 6, 29);
    g.fillStyle(0x6d4931, 1); g.fillRect(18, 18, 3, 26);
    g.fillStyle(0x493b36, 1); g.fillRect(2, 4, 36, 20);
    g.fillStyle(0xc99b5d, 1); g.fillRect(4, 6, 32, 16);
    g.fillStyle(0x493b36, 1); g.fillRect(7, 9, 26, 10);
    g.fillStyle(0xf4e5c0, 1); g.fillRect(9, 11, 22, 6);
    g.fillStyle(0x8d6845, 1); g.fillRect(19, 11, 2, 6);
  });

  // NPCs com silhueta legível, contorno, roupa em camadas e detalhes faciais.
  const npc = (shirt, hair, accent, variant) => (g, w, h) => {
    g.fillStyle(0x17251d, 0.3); g.fillEllipse(18, 51, 23, 7);
    // pernas e botas
    g.fillStyle(0x343b4b, 1); g.fillRect(10, 37, 7, 11); g.fillRect(19, 37, 7, 11);
    g.fillStyle(0x493b36, 1); g.fillRect(8, 45, 10, 5); g.fillRect(18, 45, 11, 5);
    g.fillStyle(0x7b6049, 1); g.fillRect(10, 46, 6, 2); g.fillRect(20, 46, 6, 2);
    // braços atrás do tronco
    g.fillStyle(outline, 1); g.fillRect(5, 23, 7, 17); g.fillRect(24, 23, 7, 17);
    g.fillStyle(shirt, 1); g.fillRect(6, 24, 5, 13); g.fillRect(25, 24, 5, 13);
    g.fillStyle(0xf0c99e, 1); g.fillRect(6, 36, 5, 5); g.fillRect(25, 36, 5, 5);
    // corpo
    g.fillStyle(outline, 1); g.fillRect(9, 21, 18, 19);
    g.fillStyle(shirt, 1); g.fillRect(11, 23, 14, 14);
    g.fillStyle(0xffffff, 0.2); g.fillRect(12, 24, 3, 11);
    g.fillStyle(accent, 1); g.fillRect(11, 35, 14, 3);
    g.fillStyle(0xf2d28f, 1); g.fillRect(17, 24, 2, 8);
    // gola, pescoço e cabeça
    g.fillStyle(0x493b36, 1); g.fillRect(14, 17, 8, 7);
    g.fillStyle(0xf0c99e, 1); g.fillRect(15, 17, 6, 6);
    g.fillStyle(outline, 1); g.fillRect(10, 4, 16, 16);
    g.fillStyle(0xf4cda6, 1); g.fillRect(12, 6, 12, 12);
    g.fillStyle(0xd99d7d, 1); g.fillRect(12, 15, 12, 3);
    // cabelo com franja e volume
    g.fillStyle(hair, 1); g.fillRect(10, 3, 16, 7);
    g.fillRect(9, 7, 4, 8); g.fillRect(13, 8, 4, 3);
    g.fillRect(22, 7, 5, 7);
    g.fillStyle(0xffffff, 0.16); g.fillRect(12, 4, 7, 2);
    // olhos e boca
    g.fillStyle(0x34313a, 1); g.fillRect(14, 12, 2, 2); g.fillRect(21, 12, 2, 2);
    g.fillStyle(0x9a5d55, 1); g.fillRect(18, 16, 2, 1);
    if (variant === "cap") {
      g.fillStyle(outline, 1); g.fillRect(8, 3, 20, 5);
      g.fillStyle(accent, 1); g.fillRect(10, 1, 16, 4);
      g.fillStyle(0xf4e8ca, 1); g.fillRect(16, 2, 5, 2);
    } else if (variant === "hat") {
      g.fillStyle(outline, 1); g.fillRect(7, 4, 22, 3);
      g.fillStyle(accent, 1); g.fillRect(12, 0, 12, 5);
      g.fillRect(16, 0, 4, 8);
    }
  };
  makeTex("npc_a", 36, 56, npc(0xc85b55, 0x49332d, 0xe5bd71, "cap"));
  makeTex("npc_b", 36, 56, npc(0x477b9d, 0x302a32, 0xd8c28d, "hat"));
  makeTex("npc_c", 36, 56, npc(0x5f965c, 0x9a6743, 0xe5bd71, ""));
}
