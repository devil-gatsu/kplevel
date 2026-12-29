// Dados do jogo — Temporada 1 (Era do Conhecimento).
// Espécies vêm de src/season_species.js (gerado de docs/elementals-season1.json).
// Nenhum nome de franquias existentes é usado — os elementais são originais.
(function () {
  const root = typeof window !== "undefined" ? window : globalThis;

  // ---------------- Golpes por raça ----------------
  const MOVES = {
    // Normal
    investida:    { name: "Investida",       type: "Normal", power: 40, acc: 100 },
    mordida:      { name: "Mordida",         type: "Normal", power: 60, acc: 95 },
    garra:        { name: "Garra",           type: "Normal", power: 50, acc: 100 },
    cabecada:     { name: "Cabeçada",        type: "Normal", power: 45, acc: 90 },
    batidaRapida: { name: "Batida Rápida",   type: "Normal", power: 35, acc: 100 },
    // Água
    jatoAgua:     { name: "Jato d'Água",     type: "Água", power: 55, acc: 100 },
    lancaAquatica:{ name: "Lança Aquática",  type: "Água", power: 65, acc: 90 },
    caudaAquatica:{ name: "Cauda Aquática",  type: "Água", power: 50, acc: 100 },
    bolhaCortante:{ name: "Bolha Cortante",  type: "Água", power: 45, acc: 95 },
    redemoinho:   { name: "Redemoinho",      type: "Água", power: 60, acc: 90 },
    // Fogo
    bafoIgneo:    { name: "Bafo Ígneo",      type: "Fogo", power: 55, acc: 100 },
    chamaFuriosa: { name: "Chama Furiosa",   type: "Fogo", power: 70, acc: 85 },
    garraBrasa:   { name: "Garra Brasa",     type: "Fogo", power: 50, acc: 100 },
    explosaoIgnea:{ name: "Explosão Ígnea",  type: "Fogo", power: 65, acc: 85 },
    fagulhaCortante:{ name: "Fagulha Cortante", type: "Fogo", power: 40, acc: 100 },
    // Vento
    vendaval:     { name: "Vendaval",        type: "Vento", power: 55, acc: 95 },
    corteAereo:   { name: "Corte Aéreo",     type: "Vento", power: 45, acc: 100 },
    asaCortante:  { name: "Asa Cortante",    type: "Vento", power: 60, acc: 90 },
    rajada:       { name: "Rajada",          type: "Vento", power: 35, acc: 100 },
    dancaVentos:  { name: "Dança dos Ventos",type: "Vento", power: 50, acc: 95 },
    // Sombra
    uivoSombras:  { name: "Uivo das Sombras",type: "Sombra", power: 55, acc: 95 },
    latidoSombras:{ name: "Latido Sombrio",  type: "Sombra", power: 45, acc: 100 },
    garraSombria: { name: "Garra Sombria",   type: "Sombra", power: 60, acc: 90 },
    pulsoUmbra:   { name: "Pulso Umbra",     type: "Sombra", power: 50, acc: 100 },
    drenoSombrio: { name: "Dreno Sombrio",   type: "Sombra", power: 40, acc: 95 },
    // Luz
    clarao:       { name: "Clarão",          type: "Luz", power: 45, acc: 95 },
    brilhoAurora: { name: "Brilho da Aurora",type: "Luz", power: 55, acc: 100 },
    pulsoLuminoso:{ name: "Pulso Luminoso",  type: "Luz", power: 60, acc: 90 },
    veuDeLuz:     { name: "Véu de Luz",      type: "Luz", power: 40, acc: 100 },
    raioAmanhecer:{ name: "Raio do Amanhecer",type: "Luz", power: 65, acc: 90 },
    // Elemental (primordial)
    pulsoPrimordial:{ name: "Pulso Primordial", type: "Elemental", power: 60, acc: 95 },
    ecoPrimeiro:  { name: "Eco do Primeiro", type: "Elemental", power: 70, acc: 85 },
    fragmentoElemental:{ name: "Fragmento Elemental", type: "Elemental", power: 55, acc: 100 },
    ritmoOriginal:{ name: "Ritmo Original",  type: "Elemental", power: 50, acc: 100 },
    choqueElemental:{ name: "Choque Elemental", type: "Elemental", power: 65, acc: 90 },
  };

  const MOVE_POOLS = {
    Normal: ["investida", "mordida", "garra", "cabecada", "batidaRapida"],
    "Água": ["jatoAgua", "lancaAquatica", "caudaAquatica", "bolhaCortante", "redemoinho"],
    Fogo: ["bafoIgneo", "chamaFuriosa", "garraBrasa", "explosaoIgnea", "fagulhaCortante"],
    Vento: ["vendaval", "corteAereo", "asaCortante", "rajada", "dancaVentos"],
    Sombra: ["uivoSombras", "latidoSombras", "garraSombria", "pulsoUmbra", "drenoSombrio"],
    Luz: ["clarao", "brilhoAurora", "pulsoLuminoso", "veuDeLuz", "raioAmanhecer"],
    Elemental: ["pulsoPrimordial", "ecoPrimeiro", "fragmentoElemental", "ritmoOriginal", "choqueElemental"],
  };

  // ---------------- Tipos (cores e tabela de eficácia) ----------------
  const TYPE_COLORS = {
    Normal: "#b8b8b8", Fogo: "#ef476f", "Água": "#4cc9f0", Vento: "#7bdff2",
    Sombra: "#6c5ce7", Luz: "#ffd166", Elemental: "#9b5de5",
  };
  // CHART[moveType][defType] = multiplicador (ausente = 1)
  const TYPE_CHART = {
    Normal:    { Elemental: 0.5 },
    "Água":    { Fogo: 2, Vento: 0.5, "Água": 0.5, Elemental: 0.5 },
    Fogo:      { Vento: 2, "Água": 0.5, Fogo: 0.5, Elemental: 0.5 },
    Vento:     { "Água": 2, Fogo: 0.5, Elemental: 0.5 },
    Sombra:    { "Água": 2, Luz: 0.5, Sombra: 0.5, Elemental: 0.5 },
    Luz:       { Sombra: 2 },
    Elemental: { Normal: 2 },
  };
  function effectiveness(moveType, defType) {
    const row = TYPE_CHART[moveType];
    return row && row[defType] ? row[defType] : 1;
  }

  // ---------------- Itens do Market ----------------
  const ITEMS = [
    { id: "orbe",           name: "Orbe Mítica",    price: 300, invKey: "orbe",          desc: "Captura elementais." },
    { id: "pocao",          name: "Poção de Cura",  price: 150, invKey: "pocao",         desc: "Cura 50 de HP." },
    { id: "elixir",         name: "Elixir Total",   price: 500, invKey: "elixir",        desc: "Revive e cura tudo." },
    { id: "repelente",      name: "Repelente",      price: 200, invKey: "repelente",     desc: "Menos encontros por 100 passos." },
    { id: "orbeAprimorada", name: "Orbe Aprimorada",price: 900, invKey: "orbeAprimorada",desc: "Bônus de captura.", advanced: true },
  ];

  // ---------------- Stats-base por arquétipo ----------------
  function baseForSpecies(sp) {
    const a = String(sp.archetype || "").toLowerCase();
    if (a.includes("lendário") || a.includes("lendario")) return { hp: 46, atk: 20, def: 18, spd: 17 };
    if (a.includes("tanque gentil")) return { hp: 32, atk: 11, def: 15, spd: 7 };
    if (a.includes("tanque")) return { hp: 34, atk: 12, def: 16, spd: 6 };
    if (a.includes("defensivo")) return { hp: 28, atk: 10, def: 14, spd: 9 };
    if (a.includes("suporte")) return { hp: 26, atk: 10, def: 12, spd: 12 };
    if (a.includes("evasivo")) return { hp: 20, atk: 11, def: 10, spd: 16 };
    if (a.includes("furtivo")) return { hp: 22, atk: 14, def: 8, spd: 15 };
    if (a.includes("muito veloz")) return { hp: 19, atk: 12, def: 7, spd: 18 };
    if (a.includes("veloz")) return { hp: 21, atk: 12, def: 8, spd: 15 };
    if (a.includes("ágil") || a.includes("agil")) return { hp: 21, atk: 13, def: 8, spd: 14 };
    if (a.includes("preciso")) return { hp: 23, atk: 13, def: 10, spd: 13 };
    if (a.includes("explosivo")) return { hp: 21, atk: 16, def: 8, spd: 13 };
    if (a.includes("atacante especial")) return { hp: 22, atk: 15, def: 9, spd: 13 };
    if (a.includes("atacante")) return { hp: 23, atk: 15, def: 9, spd: 12 };
    if (a.includes("versátil") || a.includes("versatil")) return { hp: 24, atk: 12, def: 11, spd: 12 };
    return { hp: 24, atk: 12, def: 10, spd: 11 }; // equilibrado / padrão
  }

  function captureRateFor(sp) {
    switch (sp.rarity) {
      case "Comum": return 0.55;
      case "Incomum": return 0.45;
      case "Raro": return 0.35;
      case "Muito raro": return 0.25;
      case "Primordial": return 0.18;
      case "Inicial do jogador": return 0.5;
      default: return 0.4;
    }
  }

  function basename(path) {
    return String(path || "").split("/").pop().replace(/\.png$/i, "");
  }

  // ---------------- Espécies da Temporada 1 ----------------
  const RAW_SPECIES = root.SEASON1_SPECIES || [];
  const SPECIES = RAW_SPECIES.map((raw) => {
    const sp = Object.assign({}, raw);
    sp.dexNo = raw.id;
    sp.key = basename((raw.stageAssets || {})["1"] || "");
    sp.base = baseForSpecies(raw);
    sp.captureRate = captureRateFor(raw);
    sp.wild = !raw.unique;
    sp.wildLevel = 5; // compatibilidade (nível real vem da tabela da área)
    return sp;
  });
  const SPECIES_BY_ID = {};
  const SPECIES_BY_KEY = {};
  SPECIES.forEach((s) => {
    SPECIES_BY_ID[s.id] = s;
    SPECIES_BY_KEY[s.key] = s;
    SPECIES_BY_KEY[String(s.id)] = s;
  });

  function resolveSpecies(dexOrKey) {
    if (typeof dexOrKey === "number") return SPECIES_BY_ID[dexOrKey];
    return SPECIES_BY_ID[Number(dexOrKey)] || SPECIES_BY_KEY[dexOrKey];
  }
  function stageName(sp, stage) {
    if (!sp.evolutionLine || sp.evolutionLine.length <= 1) return sp.evolutionLine ? sp.evolutionLine[0] : sp.name;
    return sp.evolutionLine[stage - 1] || sp.name;
  }
  function textureKeyFor(dexOrSpecies, stage) {
    const sp = typeof dexOrSpecies === "object" ? dexOrSpecies : resolveSpecies(dexOrSpecies);
    if (!sp) return "player";
    const assets = sp.stageAssets || {};
    return basename(assets[String(stage)] || assets["1"] || "");
  }
  function movesFor(sp, stage) {
    const pool = MOVE_POOLS[sp.type] || MOVE_POOLS.Normal;
    const count = sp.unique ? 3 : stage >= 3 ? 4 : stage === 2 ? 3 : 2;
    return pool.slice(0, count).map((id) => MOVES[id]);
  }

  // ---------------- Criação/crescimento ----------------
  const STAGE_FACTOR = [1, 1.35, 1.8];
  const EVOLVE_LEVELS = [0, 16, 32]; // estágio2 @16, estágio3 @32

  function computeStats(species, level, stage) {
    const sp = typeof species === "object" ? species : resolveSpecies(species);
    const stg = Math.max(1, Math.min(3, stage || 1));
    const b = sp.base;
    const lv = level - 1;
    const f = STAGE_FACTOR[stg - 1];
    return {
      maxHp: Math.round((b.hp + lv * 3.4) * f),
      atk:   Math.round((b.atk + lv * 1.35) * f),
      def:   Math.round((b.def + lv * 1.15) * f),
      spd:   Math.round((b.spd + lv * 0.65) * f),
    };
  }
  function xpForNextLevel(level) { return 20 + level * 15; }

  function createMonster(dexId, level, stage) {
    const sp = resolveSpecies(dexId);
    if (!sp) throw new Error("Espécie desconhecida: " + dexId);
    let stg = Math.max(1, Math.min(3, stage || 1));
    if (sp.unique) stg = 1;
    const lv = Math.max(1, level || 5);
    const st = computeStats(sp, lv, stg);
    return {
      dexId: sp.id,
      speciesKey: sp.id,
      stage: stg,
      name: stageName(sp, stg),
      type: sp.type,
      textureKey: textureKeyFor(sp, stg),
      level: lv,
      hp: st.maxHp, maxHp: st.maxHp, atk: st.atk, def: st.def, spd: st.spd,
      xp: 0, xpNext: xpForNextLevel(lv),
      moves: movesFor(sp, stg),
      justEvolved: false,
    };
  }

  // Aplica XP; devolve quantos níveis subiu. Evolução por nível (16/32).
  function applyXp(mon, amount) {
    let levels = 0;
    mon.justEvolved = false;
    mon.xp += amount;
    const sp = resolveSpecies(mon.dexId);
    while (mon.xp >= mon.xpNext && mon.level < 100) {
      mon.xp -= mon.xpNext;
      mon.level += 1;
      levels += 1;
      const st = computeStats(sp, mon.level, mon.stage);
      mon.hp += (st.maxHp - mon.maxHp);
      mon.maxHp = st.maxHp; mon.atk = st.atk; mon.def = st.def; mon.spd = st.spd;
      mon.xpNext = xpForNextLevel(mon.level);
    }
    if (mon.level >= 100) mon.xp = 0;

    if (!sp.unique && sp.evolves) {
      const desired = mon.level >= EVOLVE_LEVELS[2] ? 3 : mon.level >= EVOLVE_LEVELS[1] ? 2 : 1;
      if (desired > mon.stage) {
        const from = mon.stage;
        mon.stage = desired;
        const st = computeStats(sp, mon.level, mon.stage);
        mon.hp += (st.maxHp - mon.maxHp);
        mon.maxHp = st.maxHp; mon.atk = st.atk; mon.def = st.def; mon.spd = st.spd;
        mon.name = stageName(sp, mon.stage);
        mon.textureKey = textureKeyFor(sp, mon.stage);
        mon.moves = movesFor(sp, mon.stage);
        mon.justEvolved = true;
        mon.evolvedFrom = from;
      }
    }
    mon.hp = Math.min(mon.hp, mon.maxHp);
    return levels;
  }

  // ---------------- Estado do jogador ----------------
  const MAX_PARTY = 6;
  const GameState = {
    party: [],
    reserve: [],
    leadIndex: 0,
    seen: new Set(),
    captured: new Set(),
    fragments: 0,
    inventory: { orbe: 0, pocao: 0, elixir: 0, repelente: 0, orbeAprimorada: 0 },
    repelSteps: 0,
    visitedCities: new Set(),
    seals: new Set(),
    currentCityId: 1,
    lastCenterCityId: 1,
    lastBattleResult: null,
    battleResultSeq: 0,
    initialized: false,

    init() {
      if (this.initialized) return;
      this.initialized = true;
      if (this.load()) return; // save automático existente restaurado
      const starter = createMonster(26, 5, 1); // Dracorim (Vento)
      this.party = [starter];
      this.reserve = [];
      this.leadIndex = 0;
      this.seen = new Set([26]);
      this.captured = new Set([26]);
      this.fragments = 600;
      this.inventory = { orbe: 5, pocao: 1, elixir: 0, repelente: 0, orbeAprimorada: 0 };
      this.repelSteps = 0;
      this.visitedCities = new Set([1]);
      this.seals = new Set();
      this.questsAccepted = new Set();
      this.questsDone = new Set();
      this.leader = false;
      this.currentCityId = 1;
      this.lastCenterCityId = 1;
      this.worldPos = null;
      this.worldCityId = null;
      this.save();
    },
    // ---- save automático em localStorage ----
    SAVE_KEY: "lukelevel_save_v1",
    hasSave() {
      try { return !!localStorage.getItem(this.SAVE_KEY); } catch (e) { return false; }
    },
    serialize() {
      return {
        v: 1,
        party: this.party,
        reserve: this.reserve,
        leadIndex: this.leadIndex,
        seen: [...this.seen],
        captured: [...this.captured],
        fragments: this.fragments,
        inventory: this.inventory,
        repelSteps: this.repelSteps || 0,
        visitedCities: [...this.visitedCities],
        seals: [...this.seals],
        questsAccepted: [...(this.questsAccepted || [])],
        questsDone: [...(this.questsDone || [])],
        leader: !!this.leader,
        currentCityId: this.currentCityId,
        lastCenterCityId: this.lastCenterCityId,
        worldPos: this.worldPos || null,
        worldCityId: this.worldCityId || null,
      };
    },
    save() {
      try { localStorage.setItem(this.SAVE_KEY, JSON.stringify(this.serialize())); } catch (e) { /* storage indisponível: segue sem salvar */ }
    },
    load() {
      try {
        const raw = localStorage.getItem(this.SAVE_KEY);
        if (!raw) return false;
        const d = JSON.parse(raw);
        if (!d || !Array.isArray(d.party) || !d.party.length) return false;
        this.party = d.party;
        this.reserve = d.reserve || [];
        this.leadIndex = d.leadIndex || 0;
        this.seen = new Set(d.seen || []);
        this.captured = new Set(d.captured || []);
        this.fragments = d.fragments || 0;
        this.inventory = Object.assign({ orbe: 0, pocao: 0, elixir: 0, repelente: 0, orbeAprimorada: 0 }, d.inventory || {});
        this.repelSteps = d.repelSteps || 0;
        this.visitedCities = new Set(d.visitedCities || [1]);
        this.seals = new Set(d.seals || []);
        this.questsAccepted = new Set(d.questsAccepted || []);
        this.questsDone = new Set(d.questsDone || []);
        this.leader = !!d.leader;
        this.currentCityId = d.currentCityId || 1;
        this.lastCenterCityId = d.lastCenterCityId || 1;
        this.worldPos = d.worldPos || null;
        this.worldCityId = d.worldCityId || null;
        this.loadedSave = true;
        return true;
      } catch (e) { return false; }
    },
    lead() { return this.party[this.leadIndex] || this.party[0]; },
    firstAlive() { return this.party.find((m) => m.hp > 0) || null; },
    capturedCount() { return this.captured.size; },
    seenCount() { return this.seen.size; },
    healParty() {
      this.party.concat(this.reserve).forEach((m) => { m.hp = m.maxHp; });
    },
    findInParty(dexId) {
      const dex = Number(dexId);
      return this.party.find((m) => m.dexId === dex) || null;
    },
    findOwned(dexId) {
      const dex = Number(dexId);
      let idx = this.party.findIndex((m) => m.dexId === dex);
      if (idx >= 0) return { mon: this.party[idx], location: "party", index: idx };
      idx = this.reserve.findIndex((m) => m.dexId === dex);
      if (idx >= 0) return { mon: this.reserve[idx], location: "reserve", index: idx };
      return null;
    },
    addCaptured(mon) {
      this.seen.add(mon.dexId);
      this.captured.add(mon.dexId);
      if (this.party.length < MAX_PARTY) {
        this.party.push(mon);
        return "party";
      }
      this.reserve.push(mon);
      return "reserve";
    },
    addToParty(mon) {
      if (this.party.length >= MAX_PARTY) return false;
      const i = this.reserve.indexOf(mon);
      if (i >= 0) this.reserve.splice(i, 1);
      if (!this.party.includes(mon)) this.party.push(mon);
      return true;
    },
    addFragments(n) { this.fragments += n; },
    spendFragments(n) {
      if (this.fragments < n) return false;
      this.fragments -= n;
      return true;
    },
    buyItem(itemId) {
      const item = ITEMS.find((i) => i.id === itemId);
      if (!item) return false;
      if (!this.spendFragments(item.price)) return false;
      this.inventory[item.invKey] = (this.inventory[item.invKey] || 0) + 1;
      if (itemId === "repelente") this.repelSteps = (this.repelSteps || 0) + 100;
      this.save();
      return true;
    },
  };

  root.MONSTER_DATA = {
    MOVES, MOVE_POOLS, ITEMS, SPECIES, SPECIES_BY_KEY, SPECIES_BY_ID,
    TYPE_COLORS, TYPE_CHART, effectiveness, computeStats, createMonster,
    applyXp, xpForNextLevel, stageName, textureKeyFor, movesFor, resolveSpecies,
    GameState, WILD_SPAWNS: [], MAX_PARTY,
  };
  root.GameState = GameState;
})();
