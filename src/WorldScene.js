// Cena de exploração — grande mapa de LukeLevel (Temporada 1), Fase 2.
// - 10 cidades ligadas por portões de ponto-limite nas bordas (modelo
//   MapConnection do decomp: cruzar a borda pelo portão troca de área).
// - Prédios acessíveis: pisar na porta (ou E) entra no interior (warp);
//   Centro de Cura e Market funcionam dentro dos seus interiores.
// - Encontros SOMENTE em mato alto / floresta / cavernas, decididos por passo.
// - NENHUM elemental vagando pelo mapa: selvagens aparecem só no estágio inicial.
(function () {
  const root = typeof window !== "undefined" ? window : globalThis;
  const TILE = 32;
  const ENCOUNTER_CHANCE = { tall_grass: 0.10, forest_floor: 0.08, cave_floor: 0.12 };
  const GS = () => root.GameState;
  // Interior (casa/market/centro): salinha 15×11 tiles desenhada na origem do mundo.
  const IW = 15, IH = 11;
  const IDOOR = { x: 7, y: 10 };

  // Altares dos Primordiais (encontros únicos fixos): hospedados nas cidades-tema
  // (zonas plenas do mapa-múndi — Coração Partido/Picos — são expansão futura).
  // reqSeals: ids de selo aceitos (qualquer um) ou "all" para os 10 selos.
  const SPECIAL_SITES = {
    10: { dex: 39, name: "Ternetura", place: "Campo de Pedras", level: 22, reqSeals: [10], reqText: "o Selo Pedra (derrote a Anciã Rocha)" },
    6:  { dex: 40, name: "Gliffu", place: "Picos da Tempestade", level: 22, reqSeals: [6, 4], reqText: "o Selo Penhasco ou o Selo Brasa" },
    8:  { dex: 38, name: "Primiero", place: "Coração Partido", level: 26, reqSeals: "all", reqText: "os 10 Selos de cidade" },
  };
  const UNIQUE_DEX = [38, 39, 40];

  // Missão de NPC da cidade: capturar a espécie-emblema das redondezas.
  function questTargetFor(city) {
    const wa = (city.wildAreas || [])[0];
    if (!wa || !wa.spawns || !wa.spawns.length) return null;
    return { dexId: wa.spawns[0].dexId, habitat: wa.name, reward: 150 + (city.suggestedOrder || city.id) * 50 };
  }

  function parseData(worldScene, data) {
    if (typeof data === "string" && data.startsWith("data:")) {
      const parsed = JSON.parse(decodeURIComponent(data.slice(5)));
      worldScene.registry.set("returnData", parsed);
      return parsed;
    }
    return data || {};
  }

  class WorldScene extends Phaser.Scene {
    constructor() { super("World"); }

    init(data) {
      const parsed = parseData(this, data);
      this.returnData = parsed && parsed.returnData ? parsed.returnData : (parsed && (parsed.fromBookp || parsed.fromMarket) ? parsed : null);
      this.startCityId = parsed.cityId || root.GameState.currentCityId || 1;
      this.spawnAtCenter = parsed.spawnAtCenter !== false;
      this.pendingEncounter = parsed.pendingEncounter || null;
      this.matchup = null;
      // Fase 2: interiores, viagem entre cidades e retorno de batalha
      this.interior = parsed.interior || null;              // {kind, houseIndex, cityId, returnX, returnY}
      this.interiorReturn = parsed.interiorReturn || null;  // {x, y} px na cidade ao sair do interior
      this.spawnTile = parsed.spawnTile || null;            // {x, y} tiles absolutos (chegada de viagem)
      this.travelNotice = parsed.travelNotice || null;      // id da cidade recém-chegada
      this.battleResult = parsed.result || null;
      this.guardianCityId = parsed.guardianCityId || null;
      this.finalDuel = !!parsed.finalDuel;
      this.battleDex = parsed.dexId || null;
      this.guardianArmed = null;
      this.altarArmed = null;
      this.transitioning = false;
      if (this.battleResult === "defeated" && root.GameState && root.GameState.lastCenterCityId) {
        this.startCityId = root.GameState.lastCenterCityId; // blackout: acorda no Centro de Cura
      }
    }

    create() {
      const markBoot = (stage) => {
        root.__LUKELEVEL_BOOT_STAGE = stage;
        if (typeof console !== "undefined" && console.info) console.info("[LukeLevel boot]", stage);
      };
      markBoot("WorldScene.create: início");
      const D = root.MONSTER_DATA;
      const MAP = root.SEASON1_MAP;
      GS().init();
      markBoot("GameState inicializado");
      this.add.text(8, 8, "", { fontSize: "12px" }).setVisible(false); // reserva câmera
      if (this.interior) {
        this.cameras.main.setBounds(0, 0, IW * TILE, IH * TILE);
        this.physics.world.setBounds(0, 0, IW * TILE, IH * TILE);
      } else {
        this.cameras.main.setBounds(0, 0, MAP.map.width * TILE, MAP.map.height * TILE);
        this.physics.world.setBounds(0, 0, MAP.map.width * TILE, MAP.map.height * TILE);
      }
      this.cameras.main.fadeIn(200, 0, 0, 0);

      markBoot("iniciando buildWorld");
      this.buildWorld();
      markBoot("buildWorld concluído");

      // Jogador
      const { x, y } = this.citySpawn;
      this.playerTexture = this.textures.exists("gba_player") ? "gba_player" : "player";
      const playerTexture = this.playerTexture;
      this.player = this.physics.add.sprite(x, y, playerTexture, 0);
      if (playerTexture === "gba_player") this.player.setScale(2);
      this.player.setCollideWorldBounds(true);
      // Corpo de colisão concentrado nos pés, como nos RPGs top-down de GBA.
      if (playerTexture === "gba_player") this.player.setSize(10, 8).setOffset(3, 23);
      else this.player.setSize(18, 18).setOffset(7, 29);
      this.player.setDepth(10);
      this.player.setData("isPlayer", true);
      this.playerFacing = "down";
      if (playerTexture === "gba_player") {
        [["down", 0], ["up", 3], ["right", 6]].forEach(([direction, start]) => {
          this.anims.create({
            key: `player-walk-${direction}`,
            frames: this.anims.generateFrameNumbers("gba_player", { start, end: start + 2 }),
            frameRate: 8, repeat: -1,
          });
        });
        this.anims.create({ key: "player-walk-left", frames: this.anims.generateFrameNumbers("gba_player", { start: 6, end: 8 }), frameRate: 8, repeat: -1 });
      } else {
        ["down", "up", "left", "right"].forEach((direction, row) => {
          this.anims.create({
            key: `player-walk-${direction}`,
            frames: this.anims.generateFrameNumbers("player", { start: row * 3, end: row * 3 + 2 }),
            frameRate: 9, repeat: -1,
          });
        });
      }
      this.physics.add.collider(this.player, this.worldGroup);
      markBoot("jogador e colisões criados");

      // HUD compacto: fica fora da área principal do mapa e continua legível em janela reduzida.
      this.leadMon = GS().lead();
      this.updateHud();
      const hudFrame = this.add.graphics().setScrollFactor(0).setDepth(990);
      hudFrame.fillStyle(0x203c3a, 0.94); hudFrame.fillRect(8, 8, 250, 82);
      hudFrame.lineStyle(2, 0xd8b66e, 1); hudFrame.strokeRect(8, 8, 250, 82);
      hudFrame.lineStyle(1, 0x8fa88a, 1); hudFrame.strokeRect(12, 12, 242, 74);
      const hudStyle = { fontFamily: "monospace", fontSize: "11px", color: "#fff3d6", fontStyle: "bold" };
      this.hudCity = this.add.text(18, 16, "", { ...hudStyle, fontSize: "13px", color: "#f2cf83" }).setScrollFactor(0).setDepth(1000);
      this.hudLead = this.add.text(18, 36, "", hudStyle).setScrollFactor(0).setDepth(1000);
      this.hudFrag = this.add.text(18, 52, "", hudStyle).setScrollFactor(0).setDepth(1000);
      this.hudBookp = this.add.text(18, 68, "", hudStyle).setScrollFactor(0).setDepth(1000);
      this.hudDir = this.add.text(18, 82, "", { ...hudStyle, fontSize: "9px", color: "#c5d9c5" }).setScrollFactor(0).setDepth(1000);

      const hintFrame = this.add.graphics().setScrollFactor(0).setDepth(990);
      hintFrame.fillStyle(0x203c3a, 0.94); hintFrame.fillRect(270, this.scale.height - 32, 460, 24);
      hintFrame.lineStyle(1, 0xd8b66e, 1); hintFrame.strokeRect(270, this.scale.height - 32, 460, 24);
      const hintStyle = { fontFamily: "monospace", fontSize: "10px", color: "#fff3d6", align: "center" };
      this.hint = this.add.text(this.scale.width / 2, this.scale.height - 20, "", hintStyle).setOrigin(0.5).setScrollFactor(0).setDepth(1000);

      // Só atualiza o HUD depois que todos os textos, inclusive a dica, existem.
      this.refreshHud();
      markBoot("HUD e dica criados");

      this.cameras.main.startFollow(this.player, true, 0.12, 0.12);
      this.cameras.main.setZoom(this.interior ? 1.65 : 1.5);

      // Entrada pela descrição da fase de design para spawn em cidade específica
      if (this.returnData && this.returnData.spawnHint === "centerDoor") {
        this.player.setPosition(this.centerDoorXY.x, this.centerDoorXY.y + TILE * 2);
      }
      // Chegada de viagem: logo dentro do portão recíproco
      if (this.spawnTile) {
        this.player.setPosition(this.spawnTile.x * TILE + 16, this.spawnTile.y * TILE + 16);
      }
      // Saída de interior: em frente à porta do prédio
      if (this.interiorReturn) {
        this.player.setPosition(this.interiorReturn.x, this.interiorReturn.y);
      }
      // Blackout: acorda no último Centro de Cura visitado, com a equipe curada
      if (this.battleResult === "defeated") {
        GS().healParty();
        if (this.centerDoorXY) {
          this.player.setPosition(this.centerDoorXY.x, this.centerDoorXY.y + TILE * 2);
        }
      }
      // Retorno de batalha vencida/captura/fuga: volta ao ponto onde o encontro começou
      if (this.battleResult && this.battleResult !== "defeated" && GS().worldPos && GS().worldCityId === this.startCityId) {
        this.player.setPosition(GS().worldPos.x, GS().worldPos.y);
      }
      // Retorno do Bookp/Market: devolve o jogador à mesma área que ele saiu
      if (this.returnData && (this.returnData.fromBookp || this.returnData.fromMarket)) {
        this.player.setPosition(this.returnData.playerX, this.returnData.playerY);
      }
      // Chegada em cidade nova: registra a visita e avisa
      if (this.travelNotice && GS().visitedCities) {
        GS().visitedCities.add(this.travelNotice);
        this.setHint(`🚩 ${this.currentCity ? this.currentCity.name : ""} — cidade registrada (${GS().visitedCities.size}/10)!`, 4200);
      }
      // Vitória contra o Guardião: concede o Selo da cidade
      // (ou o título de Líder Elemental, no duelo final do Coração Partido)
      if (this.battleResult === "guardianWin" && this.finalDuel) {
        GS().leader = true;
        GS().addFragments(1000);
        this.showDialog("👑 LÍDER ELEMENTAL!",
          "O Eco Primordial se aquieta diante de você.\nVocê é o novo Líder Elemental de Lúria! ◆ +1000 fragmentos.");
        this.refreshHud();
      } else if (this.battleResult === "guardianWin" && this.guardianCityId && GS().seals) {
        const g = this.currentCity && this.currentCity.guardian ? this.currentCity.guardian : null;
        const already = GS().seals.has(this.guardianCityId);
        GS().seals.add(this.guardianCityId);
        GS().addFragments(300);
        this.showDialog("🏅 Guardião derrotado!", already
          ? "Você já tinha este selo. ◆ +300 fragmentos pela revanche!"
          : `Você conquistou o ${g ? g.seal : "Selo"}!\n◆ +300 fragmentos. (${GS().seals.size}/10 selos)`);
        this.refreshHud();
      }
      // Captura de um Primordial único: comemora na volta ao mundo
      if (this.battleResult === "captured" && [38, 39, 40].includes(this.battleDex)) {
        const sp = root.MONSTER_DATA && root.MONSTER_DATA.SPECIES_BY_ID[this.battleDex];
        this.showDialog("✨ Elemental Primordial!", `${sp ? sp.name : "Primordial"} registrado no Bookp (${GS().capturedCount()}/40).\nUm encontro que acontece uma única vez na Era do Conhecimento!`);
      }
      markBoot("salvando progresso");
      GS().save(); // save automático a cada entrada numa área
      markBoot("inicialização concluída");

      // Corpos estáticos são sincronizados ao serem adicionados; não executar
      // refresh() global aqui evita uma varredura redundante no carregamento.

      this.encounterCooldownUntil = 0;
      this.lastTileKey = "";
      this.stepAccum = 0;
      this.keys = this.input.keyboard.addKeys("W,A,S,D,UP,DOWN,LEFT,RIGHT,E,ENTER,SPACE,B,I,ESC");
      this.input.keyboard.on("keydown-B", () => this.openBookp());
      this.input.keyboard.on("keydown-ESC", () => this.closeInventory());
      if (typeof window.setupInput === "function") window.setupInput();
      if (typeof window.setTouchControlsVisible === "function") window.setTouchControlsVisible(true);
      this.touchActionWasDown = false;
      this.touchBookpWasDown = false;
      this.events.once("shutdown", () => {
        if (typeof window.setTouchControlsVisible === "function") window.setTouchControlsVisible(false);
      });
    }

    buildWorld() {
      if (this.interior) { this.buildInterior(); return; }
      const MAP = root.SEASON1_MAP;
      const cities = MAP.cities;
      const city = cities.find((c) => c.id === this.startCityId) || cities[0];
      this.currentCity = city;
      this.gates = computeGates(city); // portões de ponto-limite (um por cidade vizinha)
      const gaps = this.boundaryGaps(city); // aberturas usadas no desenho e nas colisões do perímetro

      // ---------- área ativa: só a cidade corrente é desenhada detalhadamente ----------
      // (o mapa-múndi 256×192 existe como dados/coordenadas; cada cidade gera seu
      //  próprio fundo texturizado — nada de textura 8192×6144 em celulares.)
      GS().currentCityId = city.id;
      this.citySpawn = {
        x: city.cityCenterTile.x * TILE + 16,
        y: (city.cityCenterTile.y + 2) * TILE + 16,
      };
      this.worldGroup = this.physics.add.staticGroup();

      const W = MAP.map.width, H = MAP.map.height;
      // tiles do chão por área: desenhamos com tileSprite por cidade/região
      // (simplificado: cada cidade tem seu retângulo; pintamos o chão da cidade atual)
      const cityRect = city.mapRect;
      const cx = cityRect.x * TILE, cy = cityRect.y * TILE;
      const cw = cityRect.w * TILE, ch = cityRect.h * TILE;

      // Fundo da cidade: bloco de grama (com variação via tiles menores nos arredores)
      // Usamos tileSprites de 1 tile para cada célula da cidade (máx ~ (52*40) = ok na prática? não)
      // Melhor: canvas único por cidade, gerado uma vez e cacheado.
      const cityKey = "citybg_" + city.id;
      if (!this.textures.exists(cityKey)) {
        // Canvas 2D evita milhares de comandos Graphics/WebGL na mesma frame.
        // A cidade continua sendo gerada proceduralmente, mas com custo de CPU menor.
        const texture = this.textures.createCanvas(cityKey, cw, ch);
        const ctx = texture.getContext();
        ctx.imageSmoothingEnabled = false;
        const rand = mulberry32(1000 + city.id);

        // Terreno desenhado como tilemap GBA: base verde em blocos de 16px,
        // ruído controlado, tufos e flores posicionados em grade irregular.
        const drawGroundTile = (id, tx, ty) => {
          const palettes = [
            ["#5b984b", "#609e50", "#4f8c43"],
            ["#568f48", "#60984b", "#4a8540"],
            ["#659f52", "#6aa658", "#568e46"],
            ["#4d8741", "#579249", "#467b3b"],
          ];
          const pal = palettes[id % palettes.length];
          ctx.fillStyle = pal[0]; ctx.fillRect(tx, ty, TILE, TILE);
          for (let py = 2; py < TILE; py += 8) for (let px = 2; px < TILE; px += 8) {
            const n = rand();
            ctx.fillStyle = n > 0.68 ? pal[1] : n < 0.18 ? pal[2] : pal[0];
            ctx.fillRect(tx + px + Math.floor(rand() * 3), ty + py + Math.floor(rand() * 3), 3 + Math.floor(rand() * 3), 2);
          }
          if (rand() > 0.82) {
            const fx = tx + 7 + Math.floor(rand() * 18), fy = ty + 7 + Math.floor(rand() * 18);
            ctx.fillStyle = "#d7d879"; ctx.fillRect(fx, fy, 3, 3);
            ctx.fillStyle = "#f0e8a2"; ctx.fillRect(fx + 1, fy - 2, 2, 2);
          }
        };
        for (let ty = 0; ty < ch; ty += TILE) {
          for (let tx = 0; tx < cw; tx += TILE) drawGroundTile(Math.floor(rand() * 4), tx, ty);
        }

        // Estradas em cruz com pequenas curvas: a praça liga-se às quatro saídas da aldeia.
        const centerPx = {
          x: (city.cityCenterTile.x - cityRect.x) * TILE,
          y: (city.cityCenterTile.y - cityRect.y) * TILE
        };
        const road = (x1, y1, x2, y2, width = 30) => {
          // Trilhas com borda de terra escura, miolo ocre e textura pontilhada.
          ctx.lineCap = "square";
          ctx.lineJoin = "round";
          ctx.strokeStyle = "#80603c"; ctx.lineWidth = width + 8;
          ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
          ctx.strokeStyle = "#c39b5c"; ctx.lineWidth = width;
          ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
          ctx.strokeStyle = "#d8b879"; ctx.lineWidth = 2;
          ctx.beginPath(); ctx.moveTo(x1 - 2, y1 - 2); ctx.lineTo(x2 - 2, y2 - 2); ctx.stroke();
          const steps = Math.max(8, Math.floor(Math.hypot(x2 - x1, y2 - y1) / 13));
          for (let n = 0; n < steps; n++) {
            const t = n / steps, px = x1 + (x2 - x1) * t, py = y1 + (y2 - y1) * t;
            ctx.fillStyle = n % 2 ? "#b58b51" : "#d0aa6b";
            ctx.fillRect(Math.round(px + (n % 3) * 3 - 4), Math.round(py + (n % 2) * 5 - 3), 3, 2);
          }
        };
        const gatePoints = (this.gates || []).map(g => ({
          x: ((g.side === "left" ? cityRect.x : g.side === "right" ? cityRect.x + cityRect.w : g.along[0] + 1) - cityRect.x) * TILE,
          y: ((g.side === "top" ? cityRect.y : g.side === "bottom" ? cityRect.y + cityRect.h : g.along[0] + 1) - cityRect.y) * TILE,
        }));
        gatePoints.forEach(p => road(centerPx.x, centerPx.y, p.x, p.y, 30));
        // Ramificações para os habitats, mantendo o caminho de acesso visível.
        (city.wildAreas || []).forEach((wa) => {
          const wx = (wa.rect.x + wa.rect.w / 2 - cityRect.x) * TILE;
          const wy = (wa.rect.y + wa.rect.h / 2 - cityRect.y) * TILE;
          road(centerPx.x, centerPx.y, wx, wy, 22);
        });

        // Praça de pedra com moldura, paginação alternada e pequenos desgastes.
        const plazaX = centerPx.x - 3 * TILE, plazaY = centerPx.y - 3 * TILE;
        ctx.fillStyle = "#786e61"; ctx.fillRect(plazaX - 5, plazaY - 5, 6 * TILE + 10, 6 * TILE + 10);
        ctx.fillStyle = "#c6bca7"; ctx.fillRect(plazaX, plazaY, 6 * TILE, 6 * TILE);
        for (let row = 0; row < 6; row++) {
          for (let col = 0; col < 6; col++) {
            const x = plazaX + col * TILE, y = plazaY + row * TILE;
            ctx.fillStyle = (row + col) % 2 ? "#b8ad98" : "#d0c6b1";
            ctx.fillRect(x + 1, y + 1, TILE - 2, TILE - 2);
            ctx.fillStyle = "rgba(91,78,63,0.18)";
            ctx.fillRect(x + 2, y + TILE - 3, TILE - 4, 2);
            ctx.fillRect(x + TILE - 3, y + 2, 2, TILE - 4);
            ctx.fillStyle = "rgba(255,250,224,0.22)";
            ctx.fillRect(x + 3, y + 3, 8, 2);
          }
        }
        ctx.strokeStyle = "#8f8574"; ctx.lineWidth = 3;
        ctx.strokeRect(plazaX + 2, plazaY + 2, 6 * TILE - 4, 6 * TILE - 4);

        // Habitats: detalhes decorativos limitados para manter a entrada rápida.
        (city.wildAreas || []).forEach((wa) => {
          const x = (wa.rect.x - cityRect.x) * TILE;
          const y = (wa.rect.y - cityRect.y) * TILE;
          const w = wa.rect.w * TILE;
          const h = wa.rect.h * TILE;
          const r2 = mulberry32(wa.rect.x * 31 + wa.rect.y);
          if (wa.type === "tall_grass") {
            // Mancha de mato em blocos contínuos com tiles alternados e borda orgânica.
            for (let ty = 0; ty < h; ty += TILE) {
              for (let tx = 0; tx < w; tx += TILE) {
                const edge = tx === 0 || ty === 0 || tx + TILE >= w || ty + TILE >= h;
                const tileId = edge ? 7 : (r2() > 0.5 ? 4 : 5);
                drawGroundTile(tileId, x + tx, y + ty);
              }
            }
            // Pontas de capim em primeiro plano para quebrar a grade rígida.
            ctx.fillStyle = "#78b95a";
            for (let i = 0; i < Math.min(110, Math.floor((w * h) / 520)); i++) {
              const bx = x + Math.floor(r2() * Math.max(1, w - 3));
              const by = y + Math.floor(r2() * Math.max(1, h - 6));
              ctx.fillRect(bx, by, 2, 5);
              ctx.fillRect(bx - 1, by + 2, 1, 3);
            }
          } else if (wa.type === "forest_floor") {
            ctx.fillStyle = "#274d26";
            ctx.fillRect(x, y, w, h);
            for (let i = 0; i < Math.min(180, Math.floor((w * h) / 900)); i++) {
              ctx.fillStyle = r2() > 0.5 ? "#6b4a2b" : "#3a6b35";
              ctx.fillRect(x + Math.floor(r2() * Math.max(1, w - 4)), y + Math.floor(r2() * Math.max(1, h - 4)), 4, 4);
            }
            ctx.fillStyle = "#5a3d22";
            for (let i = 0; i < Math.min(24, Math.floor((w * h) / 5200)); i++) {
              const tx = x + 24 + Math.floor(r2() * Math.max(1, w - 48));
              const ty = y + 20 + Math.floor(r2() * Math.max(1, h - 44));
              ctx.fillRect(tx, ty, 8, 14);
              ctx.fillStyle = "#2e6b2a";
              ctx.beginPath(); ctx.arc(tx + 4, ty + 2, 16, 0, Math.PI * 2); ctx.fill();
              ctx.fillStyle = "#5a3d22";
            }
          } else if (wa.type === "cave_floor") {
            ctx.fillStyle = "#4a4a55";
            ctx.fillRect(x, y, w, h);
            for (let i = 0; i < Math.min(220, Math.floor((w * h) / 600)); i++) {
              ctx.fillStyle = r2() > 0.5 ? "#3a3a44" : "#5d5d6b";
              ctx.fillRect(x + Math.floor(r2() * Math.max(1, w - 5)), y + Math.floor(r2() * Math.max(1, h - 5)), 5, 5);
            }
            ctx.strokeStyle = "#2d2d36";
            ctx.lineWidth = 2;
            ctx.beginPath();
            for (let i = 0; i < Math.min(70, Math.floor((w * h) / 6000)); i++) {
              const sx = x + Math.floor(r2() * w);
              const sy = y + Math.floor(r2() * h);
              ctx.moveTo(sx, sy); ctx.lineTo(sx + 16, sy + 6); ctx.lineTo(sx + 30, sy + 2);
            }
            ctx.stroke();
          }
        });
        texture.refresh();
      }
      this.bgCity = this.add.image(cx, cy, cityKey).setOrigin(0, 0).setDepth(1);
      root.__LUKELEVEL_BOOT_STAGE = "buildWorld: fundo criado";
      if (typeof console !== "undefined" && console.info) console.info("[LukeLevel boot] buildWorld: fundo criado");

      // ---------- bordas naturais da cidade ----------
      // Sem muralha cinza artificial: a vegetação e o relevo fazem a transição
      // para as rotas. Os limites físicos continuam garantidos por createAreaBounds.
      const border = this.add.graphics().setDepth(4);
      border.fillStyle(0x376c3a, 0.45);
      for (let x = cityRect.x + 1; x < cityRect.x + cityRect.w - 1; x += 2) {
        if (!gaps.top.some(v => Math.abs(v - x) < 2)) {
          border.fillRect(x * TILE + 5, cityRect.y * TILE + 3, 22, 5);
          border.fillStyle(0x75a958, 0.8); border.fillRect(x * TILE + 8, cityRect.y * TILE + 1, 12, 3);
          border.fillStyle(0x376c3a, 0.45);
        }
        if (!gaps.bottom.some(v => Math.abs(v - x) < 2)) {
          border.fillRect(x * TILE + 5, (cityRect.y + cityRect.h - 1) * TILE + 24, 22, 5);
          border.fillStyle(0x75a958, 0.8); border.fillRect(x * TILE + 8, (cityRect.y + cityRect.h - 1) * TILE + 22, 12, 3);
          border.fillStyle(0x376c3a, 0.45);
        }
      }
      for (let y = cityRect.y + 1; y < cityRect.y + cityRect.h - 1; y += 2) {
        if (!gaps.left.some(v => Math.abs(v - y) < 2)) border.fillRect(cityRect.x * TILE + 2, y * TILE + 5, 5, 22);
        if (!gaps.right.some(v => Math.abs(v - y) < 2)) border.fillRect((cityRect.x + cityRect.w - 1) * TILE + 25, y * TILE + 5, 5, 22);
      }

      // ---------- caminhos além dos portões (ponto-limite) ----------
      const pathG = this.add.graphics().setDepth(2);
      pathG.fillStyle(0xc9a85f, 1);
      (this.gates || []).forEach((gt) => {
        if (gt.side === "top") pathG.fillRect(gt.along[0] * TILE, (cityRect.y - 2) * TILE, 2 * TILE, 2 * TILE);
        else if (gt.side === "bottom") pathG.fillRect(gt.along[0] * TILE, (cityRect.y + cityRect.h) * TILE, 2 * TILE, 2 * TILE);
        else if (gt.side === "left") pathG.fillRect((cityRect.x - 2) * TILE, gt.along[0] * TILE, 2 * TILE, 2 * TILE);
        else pathG.fillRect((cityRect.x + cityRect.w) * TILE, gt.along[0] * TILE, 2 * TILE, 2 * TILE);
      });

      // ---------- prédios temáticos ----------
      this.facilities = createFacilities(this, city, { cx, cy, TILE });
      root.__LUKELEVEL_BOOT_STAGE = "buildWorld: prédios criados";
      if (typeof console !== "undefined" && console.info) console.info("[LukeLevel boot] buildWorld: prédios criados");
      this.centerDoorXY = this.facilities.centerDoor;
      this.doors = this.facilities.doors || []; // tiles de porta (warp p/ interior)

      // ---------- NPCs ----------
      this.npcs = createNpcs(this, city);
      root.__LUKELEVEL_BOOT_STAGE = "buildWorld: NPCs criados";
      if (typeof console !== "undefined" && console.info) console.info("[LukeLevel boot] buildWorld: NPCs criados");

      // ---------- Altar de Primordial (encontro único, se a cidade tem um) ----------
      this.altar = null;
      const site = SPECIAL_SITES[city.id];
      if (site) {
        const ax = city.cityCenterTile.x + 6, ay = city.cityCenterTile.y - 4;
        const glow = this.add.graphics().setDepth(3);
        glow.fillStyle(0x9b5de5, 0.35);
        glow.fillCircle(ax * TILE + 16, ay * TILE + 16, 26);
        const rockImg = this.add.image(ax * TILE + 16, ay * TILE + 16, "rock").setScale(1.6).setDepth(6);
        this.physics.add.existing(rockImg, true);
        this.worldGroup.add(rockImg);
        this.altar = { sprite: rockImg, site, tx: ax, ty: ay };
      }

      // ---------- placas de ponto-limite ----------
      this.createBoundarySigns(city, gaps);

      // Limites sólidos da área (fora do retângulo da cidade é bloqueio)
      this.createAreaBounds(cityRect);
      root.__LUKELEVEL_BOOT_STAGE = "buildWorld: limites criados";
      if (typeof console !== "undefined" && console.info) console.info("[LukeLevel boot] buildWorld: limites criados");
    }

    boundaryGaps(city) {
      // Aberturas no muro = união dos tiles de todos os portões da cidade.
      const out = { top: [], bottom: [], left: [], right: [] };
      computeGates(city).forEach((g) => { out[g.side].push(g.along[0], g.along[1]); });
      return out;
    }

    createAreaBounds(r) {
      // Agrupa cada trecho contínuo de muro em um único corpo estático.
      // A versão anterior criava um corpo físico por tile (mais de 140 corpos
      // apenas no perímetro da primeira cidade), trabalho desnecessário no boot.
      const solid = (xTile, yTile, wTile, hTile) => {
        const z = this.add.zone(xTile * TILE, yTile * TILE, wTile * TILE, hTile * TILE).setOrigin(0, 0);
        this.physics.add.existing(z, true);
        this.worldGroup.add(z);
      };
      const gaps = this.boundaryGaps(this.currentCity);
      const addRuns = (start, end, blocked, horizontal, fixed) => {
        let runStart = null;
        for (let p = start; p <= end; p++) {
          const isOpen = p < end && blocked.includes(p);
          if (!isOpen && runStart === null) runStart = p;
          if ((isOpen || p === end) && runStart !== null) {
            const length = p - runStart;
            if (length > 0) {
              if (horizontal) solid(runStart, fixed, length, 1);
              else solid(fixed, runStart, 1, length);
            }
            runStart = null;
          }
        }
      };
      addRuns(r.x, r.x + r.w, gaps.top, true, r.y);
      addRuns(r.x, r.x + r.w, gaps.bottom, true, r.y + r.h - 1);
      addRuns(r.y, r.y + r.h, gaps.left, false, r.x);
      addRuns(r.y, r.y + r.h, gaps.right, false, r.x + r.w - 1);
    }

    createBoundarySigns(city, gaps) {
      const r = city.mapRect;
      const MAP = root.SEASON1_MAP;
      const byId = {};
      MAP.cities.forEach((c) => { byId[c.id] = c; });
      const arrow = { top: "⬆", bottom: "⬇", left: "⬅", right: "➡" };
      this.signs = [];
      computeGates(city).forEach((g) => {
        const target = byId[g.neighborId];
        let tx, ty;
        if (g.side === "top") { tx = g.along[0]; ty = r.y; }
        else if (g.side === "bottom") { tx = g.along[0]; ty = r.y + r.h - 1; }
        else if (g.side === "left") { tx = r.x; ty = g.along[0]; }
        else { tx = r.x + r.w - 1; ty = g.along[0]; }
        const s = this.add.image(tx * TILE + 16, ty * TILE + 16, "signpost").setDepth(6);
        s.setData("label", `${arrow[g.side]} Ponto-limite → ${target ? target.name : "???"}`);
        s.setData("exit", true);
        this.signs.push(s);
      });
    }

    updateHud() { /* legado: ver refreshHud */ }

    refreshHud() {
      const GS = root.GameState;
      const lead = GS.lead();
      const city = this.currentCity;
      if (this.interior) {
        const label = { house: "Casa", market: "Market", center: "Centro de Cura" }[this.interior.kind] || "Interior";
        this.hudCity.setText(`🏠 ${label} — ${city.name}`);
        this.hudLead.setText(lead ? `🔸 ${lead.name}  Nv ${lead.level}  ❤ ${Math.ceil(lead.hp)}/${lead.maxHp}` : "🔸 (sem elemental)");
        this.hudFrag.setText(`◆ ${GS.fragments} fragmentos`);
        this.hudBookp.setText(`📖 Bookp ${GS.capturedCount()}/40 · 🏅 Selos ${GS.seals.size}/10`);
        this.hudDir.setText("🚪 porta ao sul para sair");
        this.setHint("WASD/setas: andar · E: falar/usar · B/📖: Bookp");
        return;
      }
      this.hudCity.setText(`🏡 ${city.name} — ${city.primaryType} · nível ${city.levelBand.min}–${city.levelBand.max}${GS.leader ? " 👑 Líder Elemental" : ""}`);
      this.hudLead.setText(lead ? `🔸 ${lead.name}  Nv ${lead.level}  ❤ ${Math.ceil(lead.hp)}/${lead.maxHp}` : "🔸 (sem elemental)");
      this.hudFrag.setText(`◆ ${GS.fragments} fragmentos`);
      this.hudBookp.setText(`📖 Bookp ${GS.capturedCount()}/40 · 🏅 Selos ${GS.seals.size}/10`);
      // direção das cidades vizinhas (portões de ponto-limite)
      const dirs = directionHints(city);
      this.hudDir.setText(dirs);
      this.setHint("WASD/setas: andar · E: falar/usar · B/📖: Bookp · cruze os portões ➡ para viajar!");
    }

    setHint(txt, ms) {
      this.hint.setText(txt);
      if (this.hintTimer) this.hintTimer.remove(false);
      if (ms) this.hintTimer = this.time.delayedCall(ms, () => this.hint.setText(""));
    }

    // ---------------- movimento + encontros por passo ----------------
    playerTile() {
      return {
        x: Math.floor(this.player.x / TILE),
        y: Math.floor(this.player.y / TILE),
      };
    }

    tileTypeAt(tx, ty) {
      const city = this.currentCity;
      for (const wa of city.wildAreas || []) {
        if (tx >= wa.rect.x && tx < wa.rect.x + wa.rect.w && ty >= wa.rect.y && ty < wa.rect.y + wa.rect.h) {
          return wa.type;
        }
      }
      return "grass";
    }

    wildAreaAt(tx, ty) {
      const city = this.currentCity;
      return (city.wildAreas || []).find(
        (wa) => tx >= wa.rect.x && tx < wa.rect.x + wa.rect.w && ty >= wa.rect.y && ty < wa.rect.y + wa.rect.h
      );
    }

    rollEncounter(wa) {
      // escolhe espécie por peso, sempre estágio inicial
      const pool = wa.spawns || [];
      if (!pool.length) return null;
      const total = pool.reduce((s, p) => s + p.weight, 0);
      let roll = Math.random() * total;
      let picked = pool[0];
      for (const p of pool) {
        roll -= p.weight;
        if (roll <= 0) { picked = p; break; }
      }
      const level = picked.minLevel + Math.floor(Math.random() * (picked.maxLevel - picked.minLevel + 1));
      return { dexId: picked.dexId, level: Math.min(100, Math.max(1, level)), stage: 1 };
    }

    tryStepEncounter(tile, tileType) {
      const GS = root.GameState;
      if (this.time.now < this.encounterCooldownUntil) return;
      if (!GS.lead() || GS.lead().hp <= 0) return; // sem elemental saudável, sem encontros

      // repelente ativo?
      if (GS.repelSteps > 0) {
        GS.repelSteps -= 1;
        return;
      }
      const chance = ENCOUNTER_CHANCE[tileType];
      if (!chance) return;
      if (Math.random() >= chance) return;

      const wa = this.wildAreaAt(tile.x, tile.y);
      if (!wa) return;
      const enc = this.rollEncounter(wa);
      if (!enc) return;
      this.encounterCooldownUntil = this.time.now + 900;
      GS.seen.add(enc.dexId);
      this.scene.start("Battle", {
        wildDexId: enc.dexId,
        wildLevel: enc.level,
        wildStage: 1,
        from: "world",
      });
    }

    // ---------------- diálogo / interação ----------------
    nearestInteractable() {
      const px = this.player.x, py = this.player.y;
      let best = null, bestD = 78;
      const consider = (obj, kind, payload) => {
        const d = Math.hypot(obj.x - px, obj.y - py);
        if (d < bestD) { bestD = d; best = { obj, kind, payload }; }
      };
      (this.npcs || []).forEach((n) => consider(n.sprite, "npc", n));
      (this.signs || []).forEach((s) => consider(s, "sign", { label: s.getData("label"), exit: !!s.getData("exit") }));
      if (this.facilities) {
        consider(this.facilities.centerSprite, "enter", { kind: "center", houseIndex: 0 });
        consider(this.facilities.marketSprite, "enter", { kind: "market", houseIndex: 0 });
        (this.facilities.houseSprites || []).forEach((hs) =>
          consider(hs.sprite, "enter", { kind: "house", houseIndex: hs.houseIndex }));
      }
      if (this.altar) consider(this.altar.sprite, "altar", this.altar.site);
      return best;
    }

    interact() {
      const hit = this.nearestInteractable();
      if (!hit) return;
      if (hit.kind === "npc") {
        if (hit.payload.special === "heal") this.healAtCenter();
        else if (hit.payload.special === "market") this.openMarket();
        else if (hit.payload.special === "guardian") this.talkGuardian(hit.payload);
        else if (hit.payload.special === "quest") this.talkQuest(hit.payload);
        else this.showDialog(hit.payload.name, hit.payload.line);
      }
      else if (hit.kind === "sign") this.showDialog("Placa do caminho", hit.payload.label + (hit.payload.exit ? "\nCruze o portão para viajar." : "\nTerra ainda inexplorada por enquanto."));
      else if (hit.kind === "enter") this.enterInterior(hit.payload);
      else if (hit.kind === "altar") this.talkAltar(hit.payload);
    }

    showDialog(speaker, line) {
      if (this.dialogBox) { this.dialogBox.destroy(); this.dialogBox = null; }
      const W = this.scale.width, H = this.scale.height;
      const box = this.add.container(0, 0).setScrollFactor(0).setDepth(2000);
      const bg = this.add.graphics();
      bg.fillStyle(0x101020, 0.92); bg.fillRoundedRect(16, H - 130, W - 32, 104, 10);
      bg.lineStyle(2, 0xffd166, 1); bg.strokeRoundedRect(16, H - 130, W - 32, 104, 10);
      const nameTxt = this.add.text(28, H - 122, speaker, { fontSize: "13px", color: "#ffd166", fontStyle: "bold" });
      const body = this.add.text(28, H - 100, line, { fontSize: "14px", color: "#fff", wordWrap: { width: W - 56 } });
      box.add([bg, nameTxt, body]);
      this.dialogBox = box;
      this.time.delayedCall(4200, () => { if (box.active) box.destroy(); if (this.dialogBox === box) this.dialogBox = null; });
    }

    healAtCenter() {
      const GS = root.GameState;
      GS.healParty();
      GS.save();
      GS.lastCenterCityId = this.currentCity.id;
      this.refreshHud();
      this.showDialog("Centro de Cura", "Seus elementais foram curados. Boa jornada pela Era do Conhecimento! ❤");
    }

    openMarket() {
      // Tela dedicada do Market (MarketScene); volta para o mesmo ponto/interior
      this.scene.start("Market", {
        cityId: this.currentCity.id,
        playerX: this.player.x,
        playerY: this.player.y,
        interior: this.interior || undefined,
      });
    }

    openBookp() {
      root.GameState.lastBattleResult = null;
      this.scene.start("Bookp", {
        from: "world",
        returnTo: "World",
        playerX: this.player.x,
        playerY: this.player.y,
        cityId: this.currentCity.id,
        interior: this.interior || undefined,
      });
    }

    // ---------------- Inventário fora de batalha ----------------
    openInventory() {
      if (this.inventoryOverlay) { this.closeInventory(); return; }
      const GS = root.GameState;
      const W = this.scale.width, H = this.scale.height;
      const box = this.add.container(0, 0).setScrollFactor(0).setDepth(2500);
      const bg = this.add.graphics();
      bg.fillStyle(0x101020, 0.96); bg.fillRoundedRect(W / 2 - 250, H / 2 - 150, 500, 300, 14);
      bg.lineStyle(2, 0xffd166, 1); bg.strokeRoundedRect(W / 2 - 250, H / 2 - 150, 500, 300, 14);
      box.add(bg);
      box.add(this.add.text(W / 2, H / 2 - 125, "🎒 Inventário — use no elemental principal", {
        fontSize: "18px", color: "#ffd166", fontStyle: "bold",
      }).setOrigin(0.5));
      const items = [
        { key: "pocao", name: "Poção de Cura", desc: "Recupera até 50 HP" },
        { key: "elixir", name: "Elixir Total", desc: "Revive e restaura todo o HP" },
        { key: "repelente", name: "Repelente", desc: "Evita encontros por 100 passos" },
      ];
      items.forEach((item, i) => {
        const y = H / 2 - 75 + i * 58;
        const row = this.add.graphics();
        row.fillStyle(0x2b2b44, 1); row.fillRoundedRect(W / 2 - 220, y, 440, 46, 8);
        row.lineStyle(1, 0xffd166, 0.65); row.strokeRoundedRect(W / 2 - 220, y, 440, 46, 8);
        const count = GS.inventory[item.key] || 0;
        const label = this.add.text(W / 2 - 200, y + 7, `${item.name}  ×${count}\n${item.desc}`, {
          fontSize: "13px", color: count ? "#fff" : "#777", lineSpacing: 1,
        });
        const use = this.add.text(W / 2 + 190, y + 23, count ? "USAR" : "VAZIO", {
          fontSize: "13px", color: count ? "#8fd3ff" : "#777", fontStyle: "bold",
        }).setOrigin(1, 0.5);
        const zone = this.add.zone(W / 2, y + 23, 440, 46).setInteractive({ useHandCursor: true });
        zone.on("pointerup", () => this.useInventoryItem(item.key));
        box.add([row, label, use, zone]);
      });
      const close = this.add.text(W / 2, H / 2 + 125, "Fechar (I / Esc)", {
        fontSize: "13px", color: "#9aa3c7",
      }).setOrigin(0.5).setInteractive({ useHandCursor: true });
      close.on("pointerup", () => this.closeInventory());
      box.add(close);
      this.inventoryOverlay = box;
      this.setHint("Inventário aberto — clique em um item para usar.", 3000);
    }

    closeInventory() {
      if (!this.inventoryOverlay) return;
      this.inventoryOverlay.destroy();
      this.inventoryOverlay = null;
    }

    useInventoryItem(itemKey) {
      const GS = root.GameState;
      if (!(GS.inventory[itemKey] > 0)) { this.setHint("Você não possui esse item.", 1800); return; }
      const mon = GS.lead();
      if (!mon) { this.setHint("Você não tem elemental na equipe.", 1800); return; }
      if (itemKey === "pocao") {
        if (mon.hp <= 0) { this.setHint("Poção não revive. Use Elixir Total.", 2200); return; }
        if (mon.hp >= mon.maxHp) { this.setHint("O elemental principal já está com HP cheio.", 2200); return; }
        mon.hp = Math.min(mon.maxHp, mon.hp + 50);
      } else if (itemKey === "elixir") {
        mon.hp = mon.maxHp;
      } else if (itemKey === "repelente") {
        GS.repelSteps = (GS.repelSteps || 0) + 100;
      }
      GS.inventory[itemKey] -= 1;
      GS.save();
      this.refreshHud();
      this.closeInventory();
      this.showDialog("Inventário", itemKey === "repelente"
        ? "Repelente ativado por 100 passos."
        : `${mon.name} recebeu o item. HP: ${Math.ceil(mon.hp)}/${mon.maxHp}.`);
      this.openInventory();
    }

    // ---------------- Fase 2: interiores (warps de porta) ----------------
    buildInterior() {
      const MAP = root.SEASON1_MAP;
      const city = MAP.cities.find((c) => c.id === this.interior.cityId) || MAP.cities[0];
      this.currentCity = city;
      const kind = this.interior.kind;
      this.worldGroup = this.physics.add.staticGroup();
      const key = "interior_" + kind;
      if (!this.textures.exists(key)) {
        const g = this.make.graphics({ x: 0, y: 0, add: false });
        const W = IW * TILE, H = IH * TILE;
        const floor = kind === "house" ? 0xa97c50 : kind === "center" ? 0xc7d3d8 : 0xd9c9a3;
        const typeWalls = { Normal: 0x6b4a2b, "Água": 0x2e5f7a, Fogo: 0x8a3b2a, Vento: 0x4a7a6b, Sombra: 0x3d3558, Luz: 0xa8893a, Elemental: 0x5b3a7a };
        const wall = kind === "center" ? 0x7fa8b8 : kind === "house" ? (typeWalls[city.primaryType] || 0x6b4a2b) : 0x6b4a2b;
        g.fillStyle(floor, 1); g.fillRect(0, 0, W, H);
        if (kind === "house") { // tábuas de madeira
          g.lineStyle(2, 0x8a6238, 0.7);
          for (let x = 0; x <= W; x += TILE) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, H); g.strokePath(); }
        } else { // azulejo
          g.lineStyle(2, 0x000000, 0.15);
          for (let x = 0; x <= W; x += TILE) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, H); g.strokePath(); }
          for (let y = 0; y <= H; y += TILE) { g.beginPath(); g.moveTo(0, y); g.lineTo(W, y); g.strokePath(); }
        }
        // paredes (perímetro com abertura na porta ao sul)
        g.fillStyle(wall, 1);
        g.fillRect(0, 0, W, TILE);
        g.fillRect(0, 0, TILE, H);
        g.fillRect(W - TILE, 0, TILE, H);
        g.fillRect(0, H - TILE, IDOOR.x * TILE, TILE);
        g.fillRect((IDOOR.x + 1) * TILE, H - TILE, (IW - IDOOR.x - 1) * TILE, TILE);
        // tapete da porta
        g.fillStyle(0xa03d2d, 1); g.fillRect(IDOOR.x * TILE, IDOOR.y * TILE, TILE, TILE);
        // móveis por tipo de interior
        if (kind === "house") {
          g.fillStyle(0x7a5a36, 1); g.fillRect(4 * TILE, 4 * TILE, 3 * TILE, TILE); // mesa
          g.fillStyle(0x9b5de5, 1); g.fillRect(12 * TILE + 10, 2 * TILE + 18, 12, 10); // vaso
          g.fillStyle(0x2e6b2a, 1); g.fillCircle(12 * TILE + 16, 2 * TILE + 10, 13); // planta
        } else if (kind === "center") {
          g.fillStyle(0xffffff, 1);
          g.fillRect(2 * TILE, 2 * TILE, 2 * TILE, TILE); g.fillRect(11 * TILE, 2 * TILE, 2 * TILE, TILE); // camas
          g.fillStyle(0xef476f, 1);
          g.fillRect(2 * TILE, 2 * TILE, 2 * TILE, 6); g.fillRect(11 * TILE, 2 * TILE, 2 * TILE, 6);
        } else { // market
          g.fillStyle(0x8a5a2b, 1); g.fillRect(5 * TILE, 3 * TILE, 5 * TILE, TILE); // balcão
          g.fillStyle(0xffd166, 1);
          g.fillCircle(6 * TILE + 16, 3 * TILE + 14, 6); g.fillCircle(7 * TILE + 16, 3 * TILE + 14, 6); g.fillCircle(8 * TILE + 16, 3 * TILE + 14, 6);
          g.fillStyle(0x7a5a36, 1); g.fillRect(TILE, 8 * TILE, TILE, TILE); g.fillRect(13 * TILE, 8 * TILE, TILE, TILE); // caixas
        }
        g.generateTexture(key, W, H);
        g.destroy();
      }
      this.add.image(0, 0, key).setOrigin(0, 0).setDepth(1);

      const solid = (tx, ty, w, h) => {
        const z = this.add.zone(tx * TILE, ty * TILE, w * TILE, h * TILE).setOrigin(0, 0);
        this.physics.add.existing(z, true);
        this.worldGroup.add(z);
      };
      solid(0, 0, IW, 1); solid(0, 0, 1, IH); solid(IW - 1, 0, 1, IH);
      solid(0, IH - 1, IDOOR.x, 1); solid(IDOOR.x + 1, IH - 1, IW - IDOOR.x - 1, 1);
      if (kind === "house") solid(4, 4, 3, 1);
      else if (kind === "center") { solid(2, 2, 2, 1); solid(11, 2, 2, 1); }
      else { solid(5, 3, 5, 1); solid(1, 8, 1, 1); solid(13, 8, 1, 1); }

      const mkNpc = (tex, tx, ty, name, special, line) => {
        const spr = this.add.sprite(tx * TILE + 16, ty * TILE + 16, tex).setDepth(8);
        this.physics.add.existing(spr, true);
        this.worldGroup.add(spr);
        return { sprite: spr, name, special: special || null, line: line || "" };
      };
      this.npcs = [];
      this.signs = [];
      if (kind === "center") {
        this.npcs.push(mkNpc("npc_c", 7, 2, "Enfermeira", "heal", ""));
      } else if (kind === "market") {
        this.npcs.push(mkNpc("npc_b", 7, 2, "Mercador", "market", ""));
      } else {
        const houseTalk = {
          1: ["Aldeia Primor é pequena, mas daqui saem grandes jornadas. Marta costuma dizer que coragem vale mais que fama.", "Os campos perto da aldeia são ótimos para conhecer os primeiros Elementais. Só não se afaste sem suprimentos!", "Quando era criança, eu achava que o mundo terminava na floresta. Agora vejo treinadores voltando de cidades que nem conheço."],
          2: ["Em Lagoa Serena, aprendemos a observar antes de agir. A água muda de humor com o vento — e os treinadores também.", "Marina não entrega vitória fácil. Ela acredita que paciência é tão importante quanto força.", "Os riachos daqui escondem Elementais tímidos. Caminhe devagar e mantenha algumas Orbes na mochila."],
          3: ["Porto Maré Alta vive de histórias de viajantes. Cada barco traz uma novidade e cada treinador, uma rivalidade.", "Capitão Bento respeita quem sabe se preparar. Não adianta vencer um duelo e esquecer de curar a equipe.", "Se ouvir alguém falar de uma rota secreta, pergunte aos pescadores. Eles conhecem cada enseada."],
          4: ["Brasa Viva nunca dorme: as forjas trabalham cedo e tarde. Rhea diz que estratégia é o fogo que não se apaga.", "As trilhas quentes são perigosas, mas alguns Elementais adoram o calor das pedras.", "Compre suprimentos antes de explorar as fendas. Uma boa aventura começa com uma mochila organizada."],
          5: ["O nascer do sol no Vale da Aurora é famoso em toda LukeLevel. Solene prefere treinadores que pensam antes de atacar.", "As pradarias mudam de cor ao amanhecer. Há Elementais raros que só aparecem quando a região está tranquila.", "Não confunda beleza com facilidade: os duelos daqui exigem uma equipe equilibrada."],
          6: ["No Penhasco do Sol, o vento pode mudar em minutos. Solano ensina que resistência também é uma forma de força.", "As trilhas de montanha têm bons itens escondidos, mas cuidado com os caminhos estreitos.", "Dizem que existe uma subida ainda mais alta, onde as nuvens parecem tocar o chão. É uma caminhada para treinadores experientes."],
          7: ["Alto Céu é lugar de quem gosta de velocidade. Aeliana sempre encontra um jeito de surpreender os adversários.", "Olhe para cima ao explorar: algumas passagens parecem impossíveis até você encontrar o caminho certo.", "Os Elementais de vento gostam de liberdade. Talvez por isso sejam tão difíceis de acompanhar nas trilhas."],
          8: ["Vila Crepúsculo fica mais bonita quando o sol se despede. Vela conhece cada trilha e cada história do bosque.", "As ruínas são antigas, mas ninguém aqui precisa desvendar seus segredos para viver uma boa aventura.", "No bosque, não tenha pressa. Algumas espécies raras aparecem quando o viajante aprende a escutar a natureza."],
          9: ["Aldeia Sussurro é quieta, mas suas trilhas são longas. Liana costuma testar quem chega sem preparo.", "A floresta guarda caminhos que não aparecem nos mapas comuns. Explore com cuidado e volte se precisar.", "Os moradores daqui preferem falar pouco. Mas se você ajudar alguém, logo descobrirá que todos conhecem uma boa história."],
          10: ["Pedrânia foi construída entre pedras antigas. A Anciã Rocha diz que cada treinador precisa encontrar seu próprio ritmo.", "O Campo de Pedras é ótimo para explorar, mas não subestime os Elementais que vivem por lá.", "Com dez Selos, você poderá disputar o Torneio dos Dez Selos. Até lá, aproveite cada cidade e cada duelo."],
        };
        const lines = houseTalk[city.id] || ["Bem-vindo(a)! Explore a cidade, converse com os moradores e cuide dos seus Elementais."];
        const line = lines[this.interior.houseIndex % lines.length];
        const tex = ["npc_a", "npc_b", "npc_c"][this.interior.houseIndex % 3];
        this.npcs.push(mkNpc(tex, 8, 4, "Morador", null, line));
      }
      this.citySpawn = { x: IDOOR.x * TILE + 16, y: (IDOOR.y - 1) * TILE + 16 };
    }

    enterInterior(door) {
      if (this.transitioning || this.interior) return;
      this.transitioning = true;
      const returnX = door.tx * TILE + 16;
      const returnY = (door.ty + 1) * TILE + 16; // um tile ao sul da porta (não re-dispara o warp)
      this.cameras.main.fadeOut(200, 0, 0, 0);
      this.time.delayedCall(220, () => this.scene.start("World", {
        cityId: this.currentCity.id,
        interior: { kind: door.kind, houseIndex: door.houseIndex || 0, cityId: this.currentCity.id, returnX, returnY },
        spawnAtCenter: false,
      }));
    }

    exitInterior() {
      if (this.transitioning || !this.interior) return;
      this.transitioning = true;
      const it = this.interior;
      this.cameras.main.fadeOut(200, 0, 0, 0);
      this.time.delayedCall(220, () => this.scene.start("World", {
        cityId: it.cityId,
        interiorReturn: { x: it.returnX, y: it.returnY },
        spawnAtCenter: false,
      }));
    }

    // ---------------- Fase 2: viagem pelos portões de ponto-limite ----------------
    travelThroughGate(gate) {
      if (this.transitioning) return;
      this.transitioning = true;
      const MAP = root.SEASON1_MAP;
      const target = MAP.cities.find((c) => c.id === gate.neighborId);
      if (!target) { this.transitioning = false; return; }
      // chegada: logo dentro do portão recíproco (o que volta para esta cidade)
      const back = computeGates(target).find((g) => g.neighborId === this.currentCity.id) || gate;
      const tr = target.mapRect;
      let sx, sy;
      if (back.side === "top") { sx = back.along[0]; sy = tr.y + 1; }
      else if (back.side === "bottom") { sx = back.along[0]; sy = tr.y + tr.h - 2; }
      else if (back.side === "left") { sx = tr.x + 1; sy = back.along[0]; }
      else { sx = tr.x + tr.w - 2; sy = back.along[0]; }
      this.cameras.main.fadeOut(240, 0, 0, 0);
      this.time.delayedCall(260, () => this.scene.start("World", {
        cityId: target.id,
        spawnTile: { x: sx, y: sy },
        travelNotice: target.id,
        spawnAtCenter: false,
      }));
    }

    checkGateCrossing(t) {
      if (this.interior || this.transitioning) return;
      const r = this.currentCity.mapRect;
      let side = null, along = null;
      if (t.x < r.x) { side = "left"; along = t.y; }
      else if (t.x >= r.x + r.w) { side = "right"; along = t.y; }
      else if (t.y < r.y) { side = "top"; along = t.x; }
      else if (t.y >= r.y + r.h) { side = "bottom"; along = t.x; }
      else return;
      const gate = (this.gates || []).find((g) => g.side === side && along >= g.along[0] && along <= g.along[1]);
      if (gate) { this.travelThroughGate(gate); return; }
      // fora do retângulo sem portão (não deveria acontecer: muros) — volta pra dentro
      const cx = Math.max(r.x, Math.min(r.x + r.w - 1, t.x));
      const cy = Math.max(r.y, Math.min(r.y + r.h - 1, t.y));
      this.player.setPosition(cx * TILE + 16, cy * TILE + 16);
    }

    // ---------------- Fase 3: Guardião (duelos sequenciais + Selo) ----------------
    talkGuardian(npc) {
      const city = this.currentCity;
      const g = city && city.guardian ? city.guardian : null;
      if (!g) { this.showDialog(npc.name, npc.line || "..."); return; }
      const gs = GS();
      if (gs.seals.has(city.id)) {
        this.showDialog(`⚔ ${g.name}`, `Você já possui o ${g.seal}. Que sua jornada pela Era do Conhecimento continue!`);
        return;
      }
      if (!gs.lead() || gs.lead().hp <= 0) {
        this.showDialog(`⚔ ${g.name}`, "Seus elementais estão exaustos. Cure-os no Centro de Cura e volte!");
        return;
      }
      if (this.guardianArmed === city.id) {
        this.guardianArmed = null;
        this.startGuardianDuel(city);
        return;
      }
      this.guardianArmed = city.id;
      this.showDialog(`⚔ ${g.name} — Guardião de ${city.name}`,
        `Vença meus 3 duelos seguidos (1×1, sem captura nem fuga) e leve o ${g.seal}!\n\nFale comigo de novo para lutar!`);
      this.time.delayedCall(8000, () => { if (this.guardianArmed === city.id) this.guardianArmed = null; });
    }

    startGuardianDuel(city) {
      const queue = buildGuardianQueue(city);
      if (!queue.length) return;
      queue.forEach((q) => GS().seen.add(q.dexId));
      this.scene.start("Battle", {
        trainer: true,
        guardianQueue: queue,
        guardianCityId: city.id,
        guardianName: city.guardian.name,
        from: "world",
      });
    }

    // ---------------- Fase 3 (roadmap): Primordiais e duelo final ----------------
    sealsMet(site) {
      const gs = GS();
      if (site.reqSeals === "all") return gs.seals.size >= 10;
      return site.reqSeals.some((id) => gs.seals.has(id));
    }

    talkAltar(site) {
      const gs = GS();
      const already = gs.captured.has(site.dex);
      if (!this.sealsMet(site)) {
        this.showDialog(`✨ ${site.place}`, `Uma presença antiga pulsa na pedra... ${site.name} só desperta para quem tem ${site.reqText}.`);
        this.altarArmed = null;
        return;
      }
      if (!gs.lead() || gs.lead().hp <= 0) {
        this.showDialog(`✨ ${site.place}`, "Seus elementais estão exaustos. Cure-os no Centro de Cura antes do encontro.");
        this.altarArmed = null;
        return;
      }
      if (site.dex === 38 && already) {
        // Primiero capturado → o altar abre o desafio final pelo título
        if (this.altarArmed === site.dex) {
          this.altarArmed = null;
          this.scene.start("Battle", {
            trainer: true,
            guardianQueue: [{ dexId: 38, stage: 1, level: 30 }],
            guardianCityId: this.currentCity.id,
            guardianName: "Eco Primordial",
            finalDuel: true,
            from: "world",
          });
          return;
        }
        this.altarArmed = site.dex;
        this.showDialog("👑 Coração Partido",
          gs.leader
            ? "O Eco Primordial se aquieta. Você já é o Líder Elemental!\n(Fale de novo para um revanche honrosa.)"
            : "O Primiero descansa no seu Bookp, mas o ECO dele guarda o título.\nEnfrente o Eco Primordial num duelo final (sem captura) e torne-se o Líder Elemental!\n\nFale com o altar de novo para lutar.");
        this.time.delayedCall(8000, () => { if (this.altarArmed === site.dex) this.altarArmed = null; });
        return;
      }
      if (already) {
        this.showDialog(`✨ ${site.place}`, `${site.name} já repousa registrado no seu Bookp. Este encontro acontece uma única vez.`);
        this.altarArmed = null;
        return;
      }
      if (this.altarArmed === site.dex) {
        this.altarArmed = null;
        gs.seen.add(site.dex);
        this.scene.start("Battle", {
          wildDexId: site.dex,
          wildLevel: site.level,
          wildStage: 1,
          specialName: site.name,
          from: "world",
        });
        return;
      }
      this.altarArmed = site.dex;
      const sp = root.MONSTER_DATA.SPECIES_BY_ID[site.dex];
      this.showDialog(`✨ ${site.place}`,
        `A pedra vibra no ritmo do Primeiro Eco... ${sp ? sp.name : site.name} aguarda!\n${sp ? sp.desc : ""}\n\nFale com o altar de novo para o encontro (capturável, uma única chance)!`);
      this.time.delayedCall(8000, () => { if (this.altarArmed === site.dex) this.altarArmed = null; });
    }

    // ---------------- Missões de NPC (campanha) ----------------
    talkQuest(npc) {
      const city = this.currentCity;
      const gs = GS();
      const q = questTargetFor(city);
      if (!q) { this.showDialog(npc.name, npc.line || "..."); return; }
      const sp = root.MONSTER_DATA.SPECIES_BY_ID[q.dexId];
      const spName = sp ? sp.name : "?";
      if (gs.questsDone.has(city.id)) {
        this.showDialog(npc.name, `O ${spName} que você capturou está lindo no Bookp! Obrigado de novo.`);
        return;
      }
      if (gs.captured.has(q.dexId)) {
        gs.questsDone.add(city.id);
        gs.questsAccepted.add(city.id);
        gs.addFragments(q.reward);
        gs.inventory.pocao = (gs.inventory.pocao || 0) + 1;
        gs.save();
        this.showDialog(npc.name, `É o ${spName}! Você conseguiu!\n◆ +${q.reward} fragmentos e uma Poção de Cura. Obrigado!`);
        this.refreshHud();
        return;
      }
      if (gs.questsAccepted.has(city.id)) {
        this.showDialog(npc.name, `Ainda procurando o ${spName}? Ele aparece nos ${q.habitat.toLowerCase()} daqui. Pise no mato alto e capture-o!`);
        return;
      }
      gs.questsAccepted.add(city.id);
      gs.save();
      this.showDialog(npc.name, `Ei, viajante! Meu sonho é ver um ${spName} registrado no Bookp.\nCapture um nos ${q.habitat.toLowerCase()} daqui e volte para me mostrar!\n◆ Recompensa: ${q.reward} fragmentos + Poção.`);
    }

    update(time) {
      if (!this.player || !this.player.active) return;
      const k = this.keys;
      let vx = 0, vy = 0;
      if (k.A.isDown || k.LEFT.isDown) vx = -1;
      else if (k.D.isDown || k.RIGHT.isDown) vx = 1;
      if (k.W.isDown || k.UP.isDown) vy = -1;
      else if (k.S.isDown || k.DOWN.isDown) vy = 1;
      const touchInput = window.GAME_INPUT;
      if (touchInput) {
        if (!vx) vx = touchInput.x;
        if (!vy) vy = touchInput.y;
      }

      // Movimento livre em 8 direções, com sprite orientado para a direção dominante.
      // Cada sentido tem arte própria (frente, costas, perfil esquerdo e direito).
      const moving = vx !== 0 || vy !== 0;
      if (moving) {
        const len = Math.hypot(vx, vy);
        const speed = 175;
        this.player.setVelocity((vx / len) * speed, (vy / len) * speed);
        this.playerFacing = Math.abs(vy) >= Math.abs(vx)
          ? (vy < 0 ? "up" : "down")
          : (vx < 0 ? "left" : "right");
        if (this.playerTexture === "gba_player") this.player.setFlipX(this.playerFacing === "left");
        this.player.anims.play(`player-walk-${this.playerFacing}`, true);
      } else {
        this.player.setVelocity(0, 0);
        this.player.anims.stop();
        if (this.playerTexture === "gba_player") {
          this.player.setFlipX(this.playerFacing === "left");
          this.player.setFrame(this.playerFacing === "down" ? 0 : this.playerFacing === "up" ? 3 : 6);
        } else {
          const facingRow = { down: 0, up: 1, left: 2, right: 3 }[this.playerFacing || "down"];
          this.player.setFrame(facingRow * 3);
        } // pose parada conserva a última orientação
      }

      // interação (E / Enter / Espaço)
      const touchAction = !!(touchInput && touchInput.action);
      const touchBookp = !!(touchInput && touchInput.bookp);
      if (Phaser.Input.Keyboard.JustDown(k.I)) this.openInventory();
      if (this.inventoryOverlay) { this.player.setVelocity(0, 0); }
      if (!this.inventoryOverlay && (Phaser.Input.Keyboard.JustDown(k.E) || Phaser.Input.Keyboard.JustDown(k.ENTER) || Phaser.Input.Keyboard.JustDown(k.SPACE) || (touchAction && !this.touchActionWasDown))) {
        this.interact();
      }
      if (touchBookp && !this.touchBookpWasDown) this.openBookp();
      this.touchActionWasDown = touchAction;
      this.touchBookpWasDown = touchBookp;

      // lembra a posição (retorno de batalha volta ao ponto do encontro)
      const gs = GS();
      if (!this.interior && (!gs.worldPos || Math.abs(gs.worldPos.x - this.player.x) > 4 || Math.abs(gs.worldPos.y - this.player.y) > 4)) {
        gs.worldPos = { x: this.player.x, y: this.player.y };
        gs.worldCityId = this.currentCity ? this.currentCity.id : null;
      }

      // eventos por passo (mudança de tile)
      const t = this.playerTile();
      const key = t.x + "," + t.y;
      if (key !== this.lastTileKey) {
        this.lastTileKey = key;
        if (this.interior) {
          if (t.x === IDOOR.x && t.y === IDOOR.y) this.exitInterior();
          return;
        }
        // porta de prédio: entra no interior
        const door = (this.doors || []).find((d) => d.tx === t.x && d.ty === t.y);
        if (door) { this.enterInterior(door); return; }
        // cruzou a borda pelo portão?
        this.checkGateCrossing(t);
        if (this.transitioning) return;
        // encontros: somente em mato alto / floresta / cavernas
        const tt = this.tileTypeAt(t.x, t.y);
        if (ENCOUNTER_CHANCE[tt]) this.tryStepEncounter(t, tt);
      }
    }
  }

  // ---------------- helpers de construção ----------------
  function mulberry32(seed) {
    let a = seed >>> 0;
    return function () {
      a |= 0; a = (a + 0x6D2B79F5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function directionHints(city) {
    const MAP = root.SEASON1_MAP;
    const byId = {};
    MAP.cities.forEach((c) => { byId[c.id] = c; });
    const arrow = { top: "↑ norte", bottom: "↓ sul", left: "← oeste", right: "→ leste" };
    return computeGates(city)
      .map((g) => `${arrow[g.side]}: ${byId[g.neighborId] ? byId[g.neighborId].name : "???"}`)
      .join("  ·  ");
  }

  // Portões de ponto-limite de uma cidade: um por cidade vizinha (adjacência das
  // rotas, nos dois sentidos), posicionados ao longo da borda correspondente —
  // cidades com 2 vizinhos do mesmo lado ganham 2 portões naquele lado.
  function computeGates(city) {
    const MAP = root.SEASON1_MAP;
    if (!MAP || !city) return [];
    const byId = {};
    MAP.cities.forEach((c) => { byId[c.id] = c; });
    const neigh = new Set();
    (MAP.routes || []).forEach((r) => {
      if (r.fromId === city.id && r.toId) neigh.add(r.toId);
      if (r.toId === city.id && r.fromId) neigh.add(r.fromId);
    });
    const groups = { top: [], bottom: [], left: [], right: [] };
    neigh.forEach((nid) => {
      const n = byId[nid];
      if (!n) return;
      const dx = n.cityCenterTile.x - city.cityCenterTile.x;
      const dy = n.cityCenterTile.y - city.cityCenterTile.y;
      const side = Math.abs(dx) >= Math.abs(dy) ? (dx > 0 ? "right" : "left") : (dy > 0 ? "bottom" : "top");
      groups[side].push({ neighborId: nid, perp: (side === "left" || side === "right") ? dy : dx });
    });
    const r = city.mapRect;
    const gates = [];
    Object.entries(groups).forEach(([side, list]) => {
      list.sort((a, b) => a.perp - b.perp);
      const horizontal = side === "top" || side === "bottom";
      const start = horizontal ? r.x : r.y;
      const len = horizontal ? r.w : r.h;
      list.forEach((g, i) => {
        const frac = (i + 1) / (list.length + 1);
        let along = start + Math.max(0, Math.min(len - 2, Math.floor(frac * (len - 1))));
        gates.push({ neighborId: g.neighborId, side, along: [along, along + 1] });
      });
    });
    return gates;
  }

  // Fila de duelos do Guardião: 3 confrontos 1×1 (sem captura).
  // Equipes de design têm 2 elementais; o 3º duelo é o "ace" do Guardião
  // (último elemental em estágio maior e nível mais alto).
  function buildGuardianQueue(city) {
    const g = city && city.guardian ? city.guardian : null;
    if (!g || !g.teamDex || !g.teamDex.length) return [];
    const maxBand = (city.levelBand && city.levelBand.max) || 5;
    const cap = city.id <= 3 ? 2 : 3; // teto de estágio do ace conforme a cidade
    const first = g.teamDex[0];
    const second = g.teamDex[1] || first;
    // O terceiro membro vem da tabela de encontros local quando ainda não foi
    // definido no JSON do Guardião, mantendo o trio com espécies distintas.
    const localSpecies = [...new Set((city.wildAreas || []).flatMap((area) =>
      (area.spawns || []).map((spawn) => spawn.dexId)
    ))];
    const third = g.teamDex[2] || localSpecies.find((id) => id !== first && id !== second) || second;
    const seq = [first, second, third];
    const stages = [1, 2, cap];
    const levels = [Math.max(2, maxBand - 2), Math.max(3, maxBand), maxBand + 2];
    return seq.map((dexId, i) => ({ dexId, stage: stages[i], level: levels[i] }));
  }

  function createFacilities(scene, city, ctx) {
    const { TILE } = ctx;
    const out = {};

    const placeBuilding = (texKey, tileX, tileY, depth) => {
      const img = scene.add.image(tileX * TILE + 16, tileY * TILE + 16, texKey).setOrigin(0.5, 0.72).setDepth(depth || 6);
      scene.physics.add.existing(img, true);
      scene.worldGroup.add(img);
      return img;
    };

    // Centro de Cura (prédio grande com cruz) — sprite dedicado
    const centerTile = city.medicalCenterTile;
    const centerImg = placeBuilding("center", centerTile.x, centerTile.y, 7);
    centerImg.setScale(1.5);
    out.centerSprite = centerImg;
    out.centerDoor = { x: centerTile.x * TILE + 16, y: centerTile.y * TILE + 16 };

    // Market temática (raça primária da cidade)
    const marketTile = city.marketTile;
    const marketImg = placeBuilding("market_stall", marketTile.x, marketTile.y, 7);
    out.marketSprite = marketImg;

    // Portas (warp p/ interior ao pisar no tile em frente ao prédio)
    out.doors = [
      { tx: centerTile.x, ty: centerTile.y + 2, kind: "center", houseIndex: 0 },
      { tx: marketTile.x, ty: marketTile.y + 2, kind: "market", houseIndex: 0 },
    ];
    out.houseSprites = [];

    // Casas temáticas ao redor da praça
    const houseTex = city.primaryType === "Água" ? "house_blue" : city.primaryType === "Normal" ? "house_red" : "house_wood";
    const center = city.cityCenterTile;
    const offsets = [[-4, -3], [4, -3], [-4, 3], [4, 3], [-6, 0], [6, 0]];
    (city.houseCount ? offsets.slice(0, Math.min(6, city.houseCount)) : []).forEach(([dx, dy], i) => {
      const img = placeBuilding(houseTex, center.x + dx, center.y + dy);
      out.houseSprites.push({ sprite: img, houseIndex: i });
      out.doors.push({ tx: center.x + dx, ty: center.y + dy + 2, kind: "house", houseIndex: i });
    });

    // Bosques em grupos orgânicos, como nas rotas dos RPGs portáteis.
    // A posição é determinística por cidade e evita praça, prédios e portões.
    if (scene.textures.exists("tree")) {
      const reserved = [
        { x: center.x, y: center.y, r: 8 },
        { x: city.medicalCenterTile.x, y: city.medicalCenterTile.y, r: 3 },
        { x: city.marketTile.x, y: city.marketTile.y, r: 3 },
      ];
      const seeded = (city.id * 7919) >>> 0;
      let seed = seeded;
      const random = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
      const candidates = [];
      // Copas agrupadas em clareiras nos quatro cantos e ao longo das bordas.
      for (let i = 0; i < 110; i++) {
        const x = city.mapRect.x + 2 + Math.floor(random() * (city.mapRect.w - 4));
        const y = city.mapRect.y + 2 + Math.floor(random() * (city.mapRect.h - 4));
        const edgeGrove = x < city.mapRect.x + 6 || x > city.mapRect.x + city.mapRect.w - 7
          || y < city.mapRect.y + 5 || y > city.mapRect.y + city.mapRect.h - 6;
        if (!edgeGrove) continue;
        if (reserved.some(p => Math.abs(x-p.x) < p.r && Math.abs(y-p.y) < p.r)) continue;
        if ((scene.gates || []).some(g => g.side === "top" || g.side === "bottom"
          ? Math.abs(x - (g.along[0] + 1)) < 3 && (y < city.mapRect.y + 4 || y > city.mapRect.y + city.mapRect.h - 4)
          : Math.abs(y - (g.along[0] + 1)) < 3 && (x < city.mapRect.x + 4 || x > city.mapRect.x + city.mapRect.w - 4))) continue;
        if (candidates.some(p => Math.abs(p.x-x) < 2 && Math.abs(p.y-y) < 2)) continue;
        candidates.push({x,y});
      }
      candidates.forEach((p, i) => {
        // Recorte da copa de árvore do tileset geral FireRed (mantém pixel art nítida).
        const useGbaTree = scene.textures.exists("gba_general_tiles");
        const img = scene.add.image(p.x * TILE + 16, p.y * TILE + 16,
          useGbaTree ? "gba_general_tiles" : "tree")
          .setOrigin(0.5, 0.82).setDepth(5 + p.y / 1000);
        if (useGbaTree) {
          img.setCrop(0, 80, 32, 32);
          img.setTint(0x78b96a);
          img.setDisplaySize(i % 5 === 0 ? 68 : 64, i % 5 === 0 ? 68 : 64);
        } else {
          img.setScale(i % 5 === 0 ? 1.12 : 1);
        }
        scene.physics.add.existing(img, true);
        scene.worldGroup.add(img);
      });
    }

    void out;
    return out;
  }

  function createNpcs(scene, city) {
    const npcs = [];
    const cityVoices = {
      1: ["Aldeia Primor é o ponto de partida de muita gente. Marta está recebendo novos treinadores na praça.", "O Bookp registra as espécies que você encontra. Capture, cuide e veja suas evoluções nos níveis 16 e 32.", "Os Elementais selvagens aparecem em mato alto e floresta. Só os estágios iniciais vivem por aqui."],
      2: ["Bem-vindo a Lagoa Serena! Marina espera treinadores que saibam manter a calma mesmo quando a batalha aperta.", "A água daqui alimenta campos e riachos. É comum encontrar Elementais que gostam de lugares úmidos.", "Não basta capturar: treine sua equipe e aprenda os tipos antes de desafiar Marina."],
      3: ["Porto Maré Alta é uma cidade de viajantes. Capitão Bento quer ver se você sabe duelar contra pessoas, não só contra selvagens.", "O porto conecta histórias e mercadorias. O Market compra e vende suprimentos para sua próxima rota.", "Explore os píeres e as margens: a região tem habitats diferentes a poucos passos da praça."],
      4: ["Brasa Viva cresceu ao redor das forjas. Rhea, a Forjadora, vai testar sua estratégia e a força da equipe.", "O calor das rochas atrai Elementais de Fogo. Mas uma trilha quente pode cansar até um treinador experiente.", "A partir daqui, as rotas se dividem: Vale da Aurora ou Penhasco do Sol. Escolha seu caminho!"],
      5: ["O Vale da Aurora é conhecido por suas pradarias e pelo céu claro. Solene valoriza precisão e equilíbrio.", "Algumas espécies raras preferem a luz suave do amanhecer. Explore os campos sem se limitar à estrada principal.", "Uma equipe versátil costuma vencer mais que um único Elemental muito forte."],
      6: ["Penhasco do Sol é uma região de altitude. Solano acredita que resistência se conquista passo a passo.", "Cavernas e encostas podem esconder itens e encontros mais difíceis. Prepare-se antes de subir.", "Há rumores de Picos da Tempestade além das trilhas altas. É uma aventura opcional para quem estiver pronto."],
      7: ["Alto Céu é famoso por suas passagens elevadas e treinadores velozes. Aeliana vai exigir reflexos e estratégia.", "Observe as placas: algumas rotas levam a atalhos, outras a desafios que podem esperar.", "Elementais de Vento são rápidos, mas uma equipe bem planejada consegue acompanhar qualquer ritmo."],
      8: ["Vila Crepúsculo tem bosques, ruínas e histórias antigas. Vela prefere duelos que premiem adaptação.", "As ruínas são parte da paisagem local. Ninguém precisa resolver seus mistérios para conquistar os Selos.", "A Clareira dos Ecos fica escondida nas trilhas. Moradores falam de espécies raras, não de grandes profecias."],
      9: ["Aldeia Sussurro parece distante, mas suas trilhas conectam várias regiões. Liana desafia quem chega com coragem.", "A floresta tem caminhos alternativos. Eles podem ser difíceis, mas guardam itens e Elementais diferentes.", "A melhor forma de conhecer uma cidade é conversar com quem vive nela e explorar sem pressa."],
      10: ["Pedrânia é a última grande prova regional. A Anciã Rocha espera uma equipe preparada para conquistar o Selo Pedra.", "O Campo de Pedras tem formações curiosas e Elementais resistentes. A exploração por lá é opcional, mas recompensadora.", "Conquiste os dez Selos e você poderá entrar no Torneio dos Dez Selos para desafiar o Campeão."],
    };
    const voice = cityVoices[city.id] || ["Bem-vindo(a)! Explore a cidade, converse com os moradores e cuide dos seus Elementais."];
    // Personagens do overworld usam sprites reais do FireRed GBA.
    // Somente os treinadores/NPCs são substituídos: os sprites dos Elementais
    // permanecem sendo exclusivamente os arquivos originais de LukeLevel.
    const residentSets = [
      ["gba_npc_boy", "gba_npc_lass", "gba_npc_old_man_1"],
      ["gba_npc_fisher", "gba_npc_old_woman", "gba_npc_man"],
      ["gba_npc_hiker", "gba_npc_cooltrainer_f", "gba_npc_boy"],
      ["gba_npc_lass", "gba_npc_fisher", "gba_npc_old_man_1"],
      ["gba_npc_cooltrainer_m", "gba_npc_cooltrainer_f", "gba_npc_man"],
    ];
    const palette = residentSets[(city.id - 1) % residentSets.length];
    const people = [
      { name: "Moradora", tex: palette[0], special: "quest", line: voice[0] },
      { name: "Estudioso", tex: palette[1], line: voice[1] },
      { name: "Treinadora viajante", tex: palette[2], line: voice[2] },
    ];
    const c = city.cityCenterTile;
    const spots = [[-2, 2], [2, -2], [0, 4]];
    people.forEach((p, i) => {
      const [dx, dy] = spots[i];
      const key = scene.textures.exists(p.tex) ? p.tex : ["npc_a", "npc_b", "npc_c"][i];
      const spr = scene.add.sprite((c.x + dx) * TILE + 16, (c.y + dy) * TILE + 16, key, 0)
        .setDepth(8).setScale(scene.textures.exists(p.tex) ? 2 : 1);
      scene.physics.add.existing(spr, true);
      scene.worldGroup.add(spr);
      npcs.push({ sprite: spr, name: p.name, special: p.special || null, line: p.line });
    });
    // Guardiões recebem silhueta de treinador experiente em vez de boneco genérico.
    if (city.guardian) {
      const guardianKey = scene.textures.exists("gba_npc_gym_guy") ? "gba_npc_gym_guy" : "npc_b";
      const spr = scene.add.sprite((c.x - 3) * TILE + 16, (c.y - 3) * TILE + 16, guardianKey, 0)
        .setDepth(8).setScale(scene.textures.exists(guardianKey) ? 2 : 1);
      scene.physics.add.existing(spr, true);
      scene.worldGroup.add(spr);
      npcs.push({ sprite: spr, name: city.guardian.name, special: "guardian", line: "" });
    }
    return npcs;
  }

  root.WorldScene = WorldScene;
  root.__worldHelpers = { computeGates, buildGuardianQueue, questTargetFor, SPECIAL_SITES }; // testável via Node (sem Phaser)
})();
