# Mundos de Mitos

Jogo de navegador estilo GBA: explore um mundo top-down, **batalhe por turnos**,
capture monstros mitológicos com a **Orbe Mítica** e registre tudo no seu
**Bookp** (o livro de monstros). Roda no PC e no celular.

> Todos os monstros, nomes e sistemas deste jogo são originais.

## Lore e Temporada 1

A história do mundo e o elenco dos **40 primeiros elementais** estão em
[`docs/lore.md`](docs/lore.md), com os dados estruturados em
[`docs/elementals-season1.json`](docs/elementals-season1.json).

- Planeta **Lúria** → Ruptura do Primeiro Eco → nascimento de **LukeLevel**
- Distribuição da Temporada 1: Normal 8, Água 7, Fogo 7, Vento 7, Sombra 4,
  Luz 4, Elemental 3
- Objetivo da temporada: conhecer/capturar os 40 e disputar o título de
  **Líder Elemental**
- Objetivos de gameplay e mapa grande (10 cidades, Centros de Cura, Markets e
  áreas de spawn): [`docs/objectives.md`](docs/objectives.md) e
  [`docs/map-season1.json`](docs/map-season1.json)

## Como jogar

- **Mover:** setas/WASD (PC) ou d-pad virtual (celular), com animações direcionais de frente, costas, esquerda e direita, além de caminhada em 8 direções. Gire o celular para paisagem.
- **Batalhar:** encoste em um monstro selvagem que perambula pelo mapa.
  - `1`/`LUTAR` — escolha um golpe (veja tipo, poder e precisão; a batalha avisa quando o golpe é super eficaz ou pouco eficaz)
  - `2`/`ORBE` — lançar a Orbe Mítica: enfraquecer o alvo aumenta a chance de captura
  - `3`/`FUGIR` — escapar (mais fácil se seu monstro é mais rápido)
  - `4`/`BOOKP` — abrir o livro durante a pausa da batalha
- **Bookp:** tecla `B`, botão 📖 do celular ou botão no canto superior direito.
  Mostra silhuetas dos monstros não vistos, fichas completas (descrição, habitat,
  status base, golpes) e permite trocar o **monstro principal**.
- **Centro de Cura:** o prédio ao sul do cruzamento de caminhos. Perto da porta,
  pressione `ESPAÇO`/botão `A` para curar toda a equipe.
- Vencer batalhas rende **XP** e sobe de nível. Se seu principal desmaiar, o
  próximo da equipe entra; se todos desmaiam, você acorda no Centro de Cura.

## Monstros (Bookp)

| Nº | Monstro | Tipo | Nível selvagem | Onde encontrar |
|---|---|---|---|---|
| 001 | Dracorim | Dragão | — (inicial) | Seu companheiro desde o começo |
| 002 | Drakhar | Dragão | 6 | Floresta do noroeste |
| 003 | Kitsura | Fogo | 6 | Praia ao norte do lago |
| 004 | Cerberon | Sombrio | 7 | Clareira centro-noroeste |
| 005 | Pedraviva | Rocha | 8 | Campo de pedras do sudeste |
| 006 | Sirenel | Água | 4 | Margem oeste do lago |
| 007 | Auris | Fogo | 9 | Bosque do sudoeste (a mais rara!) |

Tipos importam: Água vence Fogo e Rocha, Rocha vence Fogo, Fogo vence Dragão,
Dragão vence Dragão, Sombrio vence Água — e golpes do mesmo tipo do monstro
recebem bônus de 25%.

## Como executar o jogo (Windows)

**Não é necessário instalar Phaser nem rodar o gerador de sprites.** O projeto já inclui o Phaser em `vendor/phaser.min.js` e as imagens em `assets/`.

1. Tenha o [Node.js LTS](https://nodejs.org/) instalado (não exige instalar pacotes do projeto).
2. Baixe/clique em **Code → Download ZIP** e extraia a pasta do repositório.
3. Dentro da pasta, dê dois cliques em `scripts/start-game.bat`.
4. O jogo abrirá no navegador em `http://127.0.0.1:8000`.
5. Mantenha a janela preta do servidor aberta durante o jogo. Para parar, feche-a ou pressione `Ctrl+C`.

### Controles

- **WASD / setas:** movimentar o personagem.
- **E / Enter / Espaço:** interagir com NPCs, placas e prédios.
- **B:** abrir o Bookp.
- **I:** abrir o inventário e usar Poção, Elixir Total ou Repelente fora de batalha.
- **Esc:** fechar o inventário ou sair de telas secundárias.
- **Celular/tablet:** controles virtuais de direção, ação e Bookp aparecem na tela.

### Iniciar pelo terminal

Na pasta raiz do projeto:

```bash
npm start
```

Depois abra `http://127.0.0.1:8000`. O servidor usa apenas módulos nativos do Node.js; **não precisa de `npm install`**.

### Alternativa com Python

Se você já tem Python instalado, também pode iniciar um servidor simples:

```bash
python -m http.server 8000
```

Em seguida, abra `http://127.0.0.1:8000`. No Windows, se `python` não funcionar, tente `py -m http.server 8000`.

### Se a tela ficar vazia

- Confirme que está acessando pelo endereço HTTP acima, não abrindo `index.html` diretamente como arquivo.
- Verifique se `vendor/phaser.min.js` e a pasta `assets/` estão presentes após extrair o ZIP.
- Atualize a página com `Ctrl+F5`.
- Para verificar erros de sintaxe dos arquivos JavaScript, rode `npm test` na pasta raiz (requer Node.js).

### Testes de sintaxe

```bash
npm test
```

Esse teste verifica sintaxe dos scripts, mas **não substitui o teste jogando no navegador** nem garante que todos os sistemas do jogo funcionem.

## Estrutura

```
index.html          página principal
styles.css          estilos + d-pad virtual
vendor/             Phaser 3 vendorizado (sem CDN)
docs/
  lore.md                   bíblia de lore de LukeLevel (Temporada 1)
  elementals-season1.json   40 elementais iniciais + linhas de evolução
  objectives.md             objetivos de gameplay da Temporada 1
  map-season1.json          mapa grande: 10 cidades, prédios e spawns
  roadmap.md                o que falta implementar e decisões pendentes
src/
  main.js           bootstrap + cena de boot (carrega assets)
  input.js          teclado + toque unificados (+ botão Bookp)
  data.js           espécies, golpes, tipos/eficácia e estado do jogador
  textures.js       tiles de chão gerados em código
  TitleScene.js     tela de título
  WorldScene.js     mundo, colisão, câmera, Centro de Cura e encontros
  BattleScene.js    batalha por turnos, captura e XP
  BookpScene.js     livro de registro dos monstros
assets/             sprites pixel art (64x64, RGBA)
assets_raw/         sprites originais gerados por IA
scripts/
  process_assets.js chroma-key + redução para pixel art
```

## Próximos passos sugeridos

- NPCs com diálogos e missões
- Evoluções ao subir de nível
- Mais espécies no Bookp (camadas, biomas e monstros aquáticos no lago)
- Itens de cura e orbes melhores
- Save no navegador (localStorage)

## Temporada 1 — Fase 1 jogável (atualização)

O mapa agora é o mundo da Era do Conhecimento (256×192 tiles de dados, 10 cidades):

- **Área inicial jogável: Aldeia Primor** — praça, casas temáticas, Centro de Cura,
  Market (teclas 1–5), NPCs com diálogo e placas de ponto-limite nas 4 bordas.
- **Sem monstros vagando pelo mapa.** Selvagens só aparecem em batalha e **sempre no
  estágio inicial**.
- **Encontros somente ao andar em mato alto (10%/passo), floresta (8%/passo) e
  cavernas (12%/passo)** — nunca em caminhos, praças, água ou interiores.
- **40 elementais no Bookp** (001–040) com estágios 1/2/3 carregados; evolução aos
  níveis 16 e 32; equipe de até 6 + Reserva; fragmentos e inventário funcionais.
- Dados gerados de `docs/` por `scripts/generate_season1_data.py`
  (`src/season_species.js`, `src/season_map.js`) — não edite esses arquivos à mão.
- Próximo passo (Fase 2): viagem de verdade entre as 10 cidades pelos pontos-limite
  e interiores de prédios — ver `docs/roadmap.md`.

## Referência de estudo — GBA-Pokemon-Engine

`docs/gba-engine-study.md` resume o estudo do repositório Jambo51/GBA-Pokemon-Engine
(engine GBA em C++): modelo de mapas/conexões/warps/eventos e tabelas de encontro.
Os 3 mapas de exemplo foram convertidos estruturalmente por
`scripts/convert_gba_maps.py` para `docs/gba_ref/converted_maps.json`
(esquema em `docs/gba_ref/schematic_maps.png`) — só dados, nenhum asset do repo
é usado no jogo (ver a nota de licença no estudo).

## Referência completa — pret/pokefirered

A seção 8 de `docs/gba-engine-study.md` cobre a base completa de FireRed/LeafGreen
(383 layouts): formato `layouts.json`/`map.bin`/behaviors nomeados/`wild_encounters.json`,
com os mapas convertidos por `scripts/convert_pret_maps.py` em
`docs/gba_ref/pret_maps.json` (esquema `pret_schematic.png`). Só estrutura — nenhum
asset do decomp é usado no jogo.

## Temporada 1 — Fase 2: viagem entre cidades + interiores

Modelo inspirado nas conexões/warps do decomp (ver `docs/gba-engine-study.md` §8):

- **Portões de ponto-limite funcionais nas 10 cidades**: cada cidade tem um portão
  por vizinha nas bordas do seu retângulo (placa com o nome do destino). Cruzar o
  portão faz fade e chega na cidade vizinha pelo portão recíproco. Cidades com dois
  vizinhos do mesmo lado (ex.: Porto Maré Alta a oeste) têm dois portões no lado.
  A visita é registrada (`visitedCities`, HUD de direção atualizado).
- **Interiores acessíveis**: pisar na porta (ou apertar E no prédio) entra na casa,
  no Market ou no Centro de Cura daquela cidade — salinhas com móveis, moradores
  com diálogo, enfermeira que cura e mercador que abre o comércio (teclas 1–5).
  A porta ao sul sai de volta pra rua, em frente ao prédio.
- **Retornos inteligentes**: voltar de batalha reaparece onde o encontro começou;
  blackout acorda em frente ao último Centro de Cura visitado; Bookp preserva
  cidade/interior e posição exata.
- Encontros continuam só em mato alto/floresta/cavernas, sempre estágio inicial.

Próxima (Fase 3): Guardião/Selos por cidade, telas dedicadas de Market e save
automático em localStorage — ver `docs/roadmap.md`.

## Temporada 1 — Fase 3: Guardião/Selos, Market dedicado e save automático

- **Guardião por cidade** (canto da praça, nome e Selo próprios: Marta/Selo Raiz,
  Marina/Selo Maré, Capitão Bento/Selo Porto...): fale duas vezes com E para aceitar
  **3 duelos sequenciais 1×1** — sem captura, sem fuga; seu elemental continua entre
  duelos e a troca de elemental segue disponível. As equipes vêm de
  `docs/map-season1.json` (2 elementais de design + ace em estágio maior). Vencer
  concede o Selo da cidade (+300 fragmentos) — HUD mostra Selos n/10. Perder =
  blackout no último Centro de Cura, como qualquer batalha.
- **Market com tela dedicada** (`src/MarketScene.js`): lista com preço/estoque,
  botões de compra, saldo visível e retorno ao ponto/interior exato.
- **Save automático em localStorage** (`lukelevel_save_v1`): equipe, reserva,
  fragmentos, inventário, Bookp (vistos/capturados), cidades visitadas, selos e
  posição. Salva ao entrar numa área, sair de batalha, curar, comprar, trocar o
  principal no Bookp e ao fechar/trocar de aba. Na tela de título, **ENTER**
  continua a jornada e **N** apaga o save para um novo jogo.
- Dados do guardião/selo gerados por `scripts/generate_season1_data.py`
  (não edite `src/season_map.js` à mão).

Próximo (Fase 4): interiores temáticos por cidade, encontros especiais dos 3 únicos
(Primiero/Ternetura/Gliffu) e a disputa final do título de Líder Elemental — ver
`docs/roadmap.md`.

## Temporada 1 — Fase 3 do roadmap: primordiais, finais e missões

(Numeração do `docs/roadmap.md`: a etapa anterior — Guardiões/Selos, Market
dedicado e save — foi a **Fase 2 (Campanha)**; esta é a **Fase 3**.)

- **Encontros únicos dos Primordiais** em altares nas cidades-tema:
  **Ternetura** (nv22) no Campo de Pedras de Pedrânia (requer o Selo Pedra),
  **Gliffu** (nv22) nos Picos da Tempestade do Penhasco do Sol (Selo Penhasco ou
  Selo Brasa) e **Primiero** (nv26) no Coração Partido de Vila Crepúsculo
  (requer os 10 Selos). São capturáveis uma única vez (capturado = altar dorme).
  As zonas plenas do mapa-múndi (rects do `map-season1.json`) ficam como expansão.
- **Final de campanha**: com o Primiero no Bookp, o altar do Coração Partido abre
  o duelo final contra o **Eco Primordial** (nv30, sem captura) — vencer concede o
  título de **Líder Elemental** 👑 (+1000 fragmentos; HUD e save registram).
- **Missões de NPC**: a moradora de cada cidade pede a captura da espécie-emblema
  dos habitats locais (recompensa crescente por cidade + Poção). Aceite/entrega
  com E na própria conversa; progresso salvo.
- **Blackout corrigido**: ao desmaiar, você acorda no último Centro de Cura
  **com a equipe curada** (critério de aceite do `objectives.md`).
- **Interiores temáticos**: cor das paredes das casas pela raça primária da cidade.
- Evolução continua por nível (16/32, sprites _2/_3); vínculo fica para fase
  posterior, conforme a decisão fechada no roadmap §5.
