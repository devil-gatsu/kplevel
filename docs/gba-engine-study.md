# Estudo: GBA-Pokemon-Engine (Jambo51) como referência para o LukeLevel

Repositório: <https://github.com/Jambo51/GBA-Pokemon-Engine> (commit `425481f`)
Convertido com `scripts/convert_gba_maps.py` → `docs/gba_ref/converted_maps.json` + `docs/gba_ref/schematic_maps.png`.

## 1. O que é o repositório

Engine de jogo **GBA em C++**, feito por uma pessoa só (Jambo51), para devkitPro + biblioteca **tonc** (dependência externa, não incluída). Estrutura:

- `source/` — núcleo: `Core`, `Scenes` (Battles, Menus, Misc, Overworld), `Entities`, `Input`, `Tasks`, `Text`, `Audio`, `Data`, `Callbacks`.
- `include/` — headers espelhados; o modelo de mapas está em `include/Scenes/Overworld/MappingDefinitions.h`.
- `lib/` — arquivos de build de grandes archives (sprites ~29 MB, áudio, scripts de batalha) usados pelo Makefile; muita coisa derivada dos jogos originais.
- O README diz que o projeto **foi descontinuado** após takedowns da Nintendo a fangames, e que o autor não se importa que adaptem o código.

Compilar exigiria devkitPro + tonc + Eclipse CDT (fluxo Windows no README) — nada disso roda no nosso stack web, então o valor aqui é o **modelo de dados de mapa/evento/encontro**, não o executável.

## 2. Licença — como tratamos

- **Não há arquivo LICENSE** nem avisos de licença nos fontes. Formalmente, isso significa "todos os direitos reservados", apesar de o README declarar intenção de código aberto ("feel free to adapt any of this code").
- Os assets do repo (tilesets 0/1/12/20, paletas, sprites em `lib/Sprites`, músicas `Song_GSC_*`) derivam de jogos da Nintendo.

**Nossa postura:** usar o repo como **referência de estudo** (arquitetura e formato de dados) e converter apenas a *estrutura* (dimensões, eventos, conexões, flags). Não copiamos código C++, tiles, sprites ou músicas para o LukeLevel. Se um dia formos reaproveitar algum trecho de código, faremos com crédito ao autor e, idealmente, pedindo autorização.

## 3. O modelo de mapas do engine

- **`MapHeader`**: footer, eventos, level scripts, conexões, música, `bank/map`, nome, tipo (`Village, City, Route, Underground, Underwater, Indoors`), clima, luz, `tilesetType`, `WildData`.
- **`MapFooter`**: largura/altura **em blocos** (1 bloco = 2×2 tiles de 16px), blocos de borda, tilesets primário/secundário, tamanho da borda.
- **`EventsHeader`**: arrays de `NPCEvent` (sprite, raio de movimento, posição, flag, comportamento, script), `SignpostEvent`, `WarpEvent` (posição → banco/mapa de destino) e `TileScriptEvent`.
- **`MapConnectionData`** `{direção, offset, banco, mapa}` — mapas se ligam pelas bordas com deslocamento. É o mesmo conceito dos nossos **pontos-limite** da Fase 2.
- **`WildData`**: 5 ordens de encontro (grama, água/surf, árvore, rock smash, pesca) × 4 períodos do dia (manhã/tarde/noite/dia), cada uma com taxa e tabela `{%, nívelMin, nívelMax, espécie}`. Nosso modelo atual (tabela por área selvagem) é um subconsciente disso; os períodos do dia são um upgrade futuro natural.
- **`HealingPlace`/`FlightSpot`** já existem como structs — equivalente aos nossos Centros de Cura / respawn.

### Decodificação de blocos (regras do próprio engine)

Lidas de `PrimaryOverworld.cpp` (`CalculateBlockAttributes`/`GetBlockDataLocation`):

1. `blockId = raw & 0x3FF`
2. limiar = `0x280` se `tilesetType==0`, senão `0x200`; `blockId >= limiar` ⇒ tileset secundário com índice `blockId - limiar`, senão primário com índice `blockId`.
3. `BlockMetadata` (u32 por bloco, nos arquivos de tileset): bits 0–7 `behaviourByte`, 8–15 `behaviourByte2`, 16–23 `value`, **24 `grassWildBattle`**, 25 `surfingWildBattle`, 26 `headbuttTreeWildBattle`, 27 `rockSmashWildBattle`, 28 `fishingWildBattle`, 29 `playerOnTop`, 30–31 reservados.

O bit 24 é exatamente o nosso modelo: **o encontro só existe onde o bloco tem a flag de grama** — o engine já separava "pisar em grama" de "pisar em caminho".

## 4. Mapas de exemplo incluídos (só 3)

| Mapa | Tipo | Tamanho (blocos) | Tilesets | Eventos | Notas |
|---|---|---|---|---|---|
| `3_0` | Village | 24×20 (48×40 tiles) | 0 / 1 | 3 NPCs, 5 placas, 3 warps | Warps para interiores do banco 4; conexões p/ `3_1` e `3_39` (não incluídos no repo) |
| `3_19` | Route | 24×40 (48×80 tiles) | 0 / 1 | — | 178 blocos com flag de grama; tabelas de encontro por período do dia |
| `4_0` | Indoors | 13×10 (26×20 tiles) | 12 / 20 | 1 warp de volta p/ `3_0` | Interior de exemplo |

As tabelas de selvagens da rota (`3_19`) trazem 2 espécies-enum do engine original (Caterpie/Metapod), taxa 20 em todos os períodos — convertidas no JSON como `sourceSpeciesEnum`, só como dado de estudo.

## 5. O que aproveitamos no LukeLevel (conceitos, não conteúdo)

| Engine | LukeLevel |
|---|---|
| `MapConnection` (direção+offset) | Pontos-limite entre áreas — base da **Fase 2** (viagem entre as 10 cidades) |
| `WarpEvent` | Portas de prédios → interiores acessíveis (Fase 2) |
| `grassWildBattle` por bloco | Nosso modelo atual: encontros só em mato/floresta/caverna |
| `WildData` × período do dia | Futuro: tabelas diferentes manhã/tarde/noite |
| `HealingPlace` | Centro de Cura (já implementado) + respawn |
| Blocos de borda (`borderBlocks`) | Muros/grades das bordas de cidade |
| Tipos de mapa (Village/Route/…/Indoors) | Nossas áreas de cidade/rota/caverna já seguem essa ideia |

**Não aproveitamos:** código C++/GBA (não roda no navegador), tilesets/paletas/sprites/músicas (derivados da Nintendo), scripts de batalha de `lib/Scripts`.

## 6. Artefatos gerados

- `scripts/convert_gba_maps.py` — parser de `Maps.c` + `BlockInformation` dos tilesets; decodifica blocos com as regras da seção 3, eventos, conexões e selvagens.
- `docs/gba_ref/converted_maps.json` — os 3 mapas em formato estrutural (grade de categorias, tabela de blocos usados com metadados, eventos, conexões, selvagens).
- `docs/gba_ref/schematic_maps.png` — prévia categórica (verde = mato com encontro; marrom = copa/elevação; bege = caminhável; azul = água de surf; pontos = NPCs, quadrados amarelos = warps, pontos brancos = placas).

Para regenerar: clone o repo em qualquer pasta e rode
`python3 scripts/convert_gba_maps.py --repo <pasta> --out docs/gba_ref/converted_maps.json --schematic docs/gba_ref/schematic_maps.png`.

## 7. Próximos passos sugeridos

1. **Fase 2 com o modelo do engine:** implementar `MapConnection` (cruzar o ponto-limite troca de área) e `WarpEvent` (portas → interiores) na `WorldScene`.
2. Opcional: redesenhar a *topologia* da vila de exemplo (`3_0`) como uma cidade original do LukeLevel — mesmo esqueleto de caminhos/casas/água, arte nossa. Decisão sua.
3. Futuro: encontros por período do dia (manhã/tarde/noite) usando o modelo `WildData`.

---

## 8. pret/pokefirered — a base completa (via tópico `pokemon-firered`)

A página de tópicos lista 31 repos, a maioria utilitários (emuladores, mods de IA,
multiplayer). A base estrutural completa de FireRed é o
**[pret/pokefirered](https://github.com/pret/pokefirered)** (decompilation, ~1,7k stars,
commit `ce6406d`), convertido por `scripts/convert_pret_maps.py` para
`docs/gba_ref/pret_maps.json` + `docs/gba_ref/pret_schematic.png`.

### Escala e formato (onde o engine do Jambo era "amostra", aqui é o jogo inteiro)

- **383 layouts** e todos os mapas do jogo, em JSON nomeado e legível por ferramentas
  (o ecossistema `mapjson` gera os `.bin` a partir de mapas editados em Tiled).
- `data/layouts/layouts.json` — largura/altura em blocos, tilesets primário/secundário,
  `border_width/height` e caminhos dos `.bin` de cada layout.
- `data/layouts/<Layout>/map.bin` — **u16 por célula, sem header**; `border.bin` idem.
- `data/maps/<Mapa>/map.json` — conexões (`direction` + `offset`, ex.: `up`, offset `-12`),
  eventos inline (`object_events`, `warp_events`, `coord_events`, `bg_events`) com
  scripts nomeados (`PalletTown_EventScript_...`).
- `data/tilesets/{primary,secondary}/<nome>/` — `metatiles.bin` (blocos) +
  `metatile_attributes.bin` (**1 u32 por bloco**; behavior = byte baixo, validado:
  178/178 blocos de mato da Rota 1 com `MB_TALL_GRASS 0x02`).
- `include/constants/metatile_behaviors.h` — **111 behaviors nomeados** (`MB_NORMAL`,
  `MB_TALL_GRASS`, `MB_DEEP_WATER`, `MB_OCEAN_WATER`, `MB_CAVE`, `MB_JUMP_SOUTH` (ledges!),
  `MB_WARP_DOOR`, `MB_SIGNPOST`...).
- `src/data/wild_encounters.json` — tabela global por `MAP_*` (land/water/rock_smash/fishing,
  taxa + lista de espécies-enum com nível mín/máx) e
  `src/data/heal_locations.json` — pontos de cura/respawn do jogo inteiro.

Resolução de bloco: `bid = raw & 0x3FF`; limiar = nº de blocos do tileset primário
(640 no FRLG); acima disso, secundário. É a mesma regra do Jambo — na prática,
**os mapas de exemplo do Jambo foram copiados do FRLG** (Pallet Town 24×20 com os
mesmos IDs; Rota 1 com 178 blocos de grama idênticos nos dois repos — validação
cruzada da conversão).

### Mapas convertidos

| Mapa | Dimensões | Categorias | Eventos | Selvagens |
|---|---|---|---|---|
| `PalletTown` | 24×20 blocos | 362 caminhável, 103 elevado/impassável, 12 água, 3 portas | 3 NPCs, 3 warps, 5 bg | água (taxa 1) |
| `Route1` | 24×40 blocos | 178 mato alto, 61 ledges, 186 impassável | 2 NPCs, 1 bg | terra (taxa 21) |
| `PalletTown_PlayersHouse_1F` | 13×10 blocos | 73 caminhável, 55 impassável, 2 portas | 1 NPC, 4 warps | — |

Conexões convertidas preservam direção + offset (ex.: Rota 1 → Pallet Town `down`/0;
Rota 1 → Viridian `up`/-12), exatamente o modelo dos nossos pontos-limite.

### Licença

`licenseInfo` do GitHub: **null** (sem arquivo LICENSE), e os dados gráficos são
derivados do jogo da Nintendo. Mesma postura da seção 2: **estudo de formato e
estrutura; nenhum tile, sprite, paleta ou mapa entra no jogo**. O que migramos é
o *desenho do sistema*.

### Como regenerar (checkout parcial ~6 MB, sem baixar o repo inteiro)

```bash
git clone --depth 1 --filter=blob:none --no-checkout https://github.com/pret/pokefirered.git /tmp/pokefr
cd /tmp/pokefr && git sparse-checkout init --no-cone
# inclua: data/maps/<Map>/**, data/layouts/<Layout>/**, data/layouts/layouts.json,
# data/tilesets/<primary|secondary>/<tileset>/**, src/data/wild_encounters.json,
# include/constants/metatile_behaviors.h
python3 scripts/convert_pret_maps.py --repo /tmp/pokefr \
  --maps PalletTown Route1 PalletTown_PlayersHouse_1F \
  --out docs/gba_ref/pret_maps.json --schematic docs/gba_ref/pret_schematic.png
```

### O que dá pra levar pro LukeLevel além do que já tínhamos

- **`coord_events`** — scripts por tile pisado (heurística de entrada de prédio, armadilhas,
  triggers): modelo direto pros nossos gatilhos de Fase 2.
- **Ledges** (`MB_JUMP_*`) — desníveis de um sentido só: mecânica nova possível pro mapa (colinas).
- **`heal_locations.json`** — respawn global por cidade, análogo ao nosso `lastCenterCityId`.
- **Águas nomeadas** (`DEEP`/`SHALLOW`/`OCEAN`) — dá pra separar "lagos" de "mar" nas tabelas futuras.
- A escala do JSON (383 layouts com nomes) mostra o teto do nosso formato atual —
  se um dia quisermos autoria de mapa em Tiled, o pipeline `layouts.json` + `map.bin` u16
  é o caminho direto.
