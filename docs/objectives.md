# Objetivos do Jogo — Temporada 1: Era do Conhecimento

> Explorar LukeLevel livremente, capturar Elementais, duelar com treinadores, ganhar fragmentos, comprar itens, conquistar os dez Selos e vencer o **Torneio dos Dez Selos** para se tornar Campeão de LukeLevel.

Este documento define os objetivos de gameplay e a especificação do mapa para a
próxima etapa de implementação. Os dados estruturados (cidades, prédios, áreas
de spawn e tabelas de encontro) ficam em [`map-season1.json`](./map-season1.json).

---

## 1. Loop principal

1. **Chegar numa cidade:** visitar casas, falar com NPCs, aprender curiosidades
   e receber missões locais.
2. **Preparar a equipe:** usar o **Centro de Cura** para restaurar o HP e o
   **Market** para comprar Orbe Mítica, poções e repelentes.
3. **Explorar a natureza:** entrar nas áreas de **mato alto, floresta e
   cavernas** ao redor da cidade — é lá que elementais selvagens aparecem.
4. **Batalhar e capturar:** ao encontrar um elemental (estágio inicial), lute por
   turnos, enfraqueça e capture com a Orbe Mítica — ou fuja para lutar depois.
5. **Evoluir e registrar:** ganhar XP, evoluir para os estágios 2 e final e
   completar a ficha no **Bookp**.
6. **Desafiar o Guardião da cidade** e conquistar o **Selo da Cidade**.
7. Explorar as regiões na ordem recomendada ou por atalhos, conquistar os dez Selos e disputar o Torneio dos Dez Selos.

## 2. Objetivos de campanha

A campanha narrativa e a rede de progressão foram detalhadas em [campaign-season1.md](./campaign-season1.md). O jogador não precisa completar o Bookp, evoluir todas as espécies ou capturar os três Elementais únicos para terminar a história. Esses são objetivos opcionais de exploração e coleção.



### Obrigatórios (história principal)

| # | Objetivo | Como concluir |
|---:|---|---|
| 1 | Chegar à Aldeia Primor e conhecer o básico | Falar com a NPC inicial, aprender a mover, abrir o Bookp e usar o Centro de Cura |
| 2 | Visitar as 10 cidades | Entrar na praça de cada cidade (marca a visita no diário) |
| 3 | Conquistar os 10 Selos | Derrotar o Guardião de cada cidade |
| 4 | Explorar e capturar espécies | Bookp completo é uma meta opcional de colecionador, não condição de final |
| 5 | Evoluir Elementais | Evoluir as linhagens desejadas; completar todas é opcional |
| 6 | Explorar zonas especiais | Primiero, Ternetura e Gliffu são encontros opcionais e não explicam a lore principal |
| 7 | Tornar-se Campeão de LukeLevel | Conquistar os 10 Selos e vencer o Torneio dos Dez Selos |

### Opcionais / conhecimento

- Fazer missões de NPCs (ver/capturar espécies específicas, entregar itens).
- Capturar os raros: Faiscote, Espectrim, Cerverim e Sirenim.
- Comprar o estoque completo de cada Market.
- Montar uma equipe equilibrada com representantes das 7 raças.

## 3. Mapa grande e explorável

- **Tamanho-alvo:** 256 × 192 tiles (32 px cada) — cerca de 6× o mapa atual.
- **Estrutura:** 10 cidades ligadas por rotas (caminhos, pontes, praias e
  atalhos), com zonas opcionais (Coração Partido, Picos da Tempestade, Campo de Pedras e Clareira dos Ecos), sem torná-las parte obrigatória da rota principal.
- **Viagem entre cidades:** acontece nos **pontos-limite** do mapa/áreas —
  placas e portões sinalizados nas bordas entre regiões; ao cruzar o ponto-limite,
  o jogador transita para a próxima área/cidade.
- **Terrenos:** grama comum, **mato alto**, chão de floresta (folhagem sob as
  árvores), **chão de caverna**, caminho de terra, praça/calçamento, areia,
  água, pedra/lava e neve/rocha de pico.
- **Perfuração visual:** cada cidade tem silhueta própria (telhados de aldeia,
  píer de porto, forjas, estufas de flores, torreões de pedra...).

Mapa esquemático (não está em escala):

```text
Alto Céu (NW) ── Penhasco do Sol ── Picos da Tempestade ── Vale da Aurora (NE)
     │                                │                       │
Vila Crepúsculo ── Clareira ── Coração Partido ── Cidade Brasa Viva ── Porto Maré Alta (E)
     │                                │
Aldeia Sussurro ── Aldeia Primor ── Vila Lagoa Serena ───────── Pedrânia (SE)
```

Rotas sugeridas ao jogador (ordem de dificuldade):

**Primor → Lagoa Serena → Porto Maré Alta → Cidade Brasa Viva → Vale da Aurora
→ Penhasco do Sol → Alto Céu → Vila Crepúsculo → Aldeia Sussurro → Pedrânia**

## 4. As 10 cidades

Toda cidade tem **prédios temáticos acessíveis** — alguns só para entrar e
explorar, outros com interação: **casas** (NPCs e missões), **Centro de
Cura/hospital** (cura a equipe),
**Market** (loja de itens) e uma **área selvagem** de mato/floresta a poucos
passos da praça, onde os elementais aparecem.

| # | Cidade | Raça-tema | Área selvagem | Espécies iniciais (spawn) | Faixa de nível | Guardião / Selo |
|---:|---|---|---|---|---|---|
| 1 | **Aldeia Primor** | Normal | Campos e bordas de floresta; jardins e praças | Bambim, Lanefim, Pernim, Tatulim, Pipim, Ronronim | 2–5 | Marta — Selo Raiz |
| 2 | **Vila Lagoa Serena** | Água | Brejo, margens e riachos do lago | Peixim, Girim, Lagostim, Testudim, Libelim | 4–8 | Marina — Selo Maré |
| 3 | **Porto Maré Alta** | Água | Canaviais, jardins floridos e margem oeste do lago | Marim, Lontrin, Zumbim, Lagostim¹, Sirenim¹ | 6–10 | Capitão Bento — Selo Porto |
| 4 | **Cidade Brasa Viva** | Fogo | Caldeira, forjas abandonadas e fendas quentes | Fagulim, Lagartim, Brascar, Sibilim | 11–15 | Rhea, a Forjadora — Selo Brasa |
| 5 | **Vale da Aurora** | Luz | Pradarias do amanhecer e lagos do leste | Unicornim, Solim, Lampirim, Cisnelim | 14–19 | Solene — Selo Aurora |
| 6 | **Penhasco do Sol** | Fogo/Vento | Penhascos, colinas secas e picos ventosos | Cabrim, Ventrim, Faísque, Dracorim¹ | 10–14 | Solano — Selo Penhasco |
| 7 | **Alto Céu** | Vento | Copas altas, campos altos e cavernas | Penim, Corujim, Morceguim¹, Zumbim¹ | 12–16 | Aeliana — Selo Céu |
| 8 | **Vila Crepúsculo** | Sombra | Bosque do Crepúsculo, ruínas e cemitério de pedra | Umbrim, Araneim, Espectrim¹, Cerverim¹ | 12–17 | Vela — Selo Crepúsculo |
| 9 | **Aldeia Sussurro** | Fogo/Vento | Floresta do sudoeste e matas baixas | Faiscote¹, Bolotim, Tufim, Penim¹, Corujim¹ | 13–18 | Liana — Selo Sussurro |
| 10 | **Pedrânia** | Elemental/Normal | Campo de pedras e terra seca do sudeste | Tatulim, Lagartim¹, Pernim¹, Tufim¹ (+ Ternetura²) | 15–20 | Anciã Rocha — Selo Pedra |

¹ Espécie secundária/especial daquela área (menos frequente).
² Encontro único fixo (não é spawn comum): a **Ternetura** aguarda no Campo de Pedras.

### Zonas especiais (encontros únicos)

| Zona | Local | Encontro | Requisito |
|---|---|---|---|
| **Coração Partido** | Centro do mapa | **Primiero** | 10 Selos (desafio final) |
| **Picos da Tempestade** | Extremo norte | **Gliffu** | Selo Penhasco ou Selo Brasa |
| **Campo de Pedras** | Sudeste, perto de Pedrânia | **Ternetura** | Selo Pedra |

## 5. Estruturas de cada cidade

| Estrutura | Função | Interação |
|---|---|---|
| **Casas** | Moradores, missões de conhecimento, dicas de spawn | Falar com NPCs; algumas casas têm jardins (spawn urbano do Ronronim) |
| **Centro de Cura** | Restaurar HP de toda a equipe | Pressionar ESPAÇO/botão A na porta (como no protótipo atual); se a equipe desmaiar, o jogador acorda no último Centro visitado |
| **Market** | Loja de itens | Balcão do vendedor: abre menu de compra (teclado e toque) |
| **Praça / placa central** | Marco da cidade | Entrar na praça registra a visita; placa mostra nome e rotas |

### Itens do Market (MVP)

| Item | Efeito | Preço-base |
|---|---|---:|
| **Orbe Mítica** | Capturar elemental em batalha | 300 fragmentos |
| **Poção de Cura** | Restaurar 50 de HP de um elemental (fora/em batalha) | 150 |
| **Elixir Total** | Reviver e curar tudo de um elemental desmaiado | 500 |
| **Repelente** | Reduz encontros no mato por 100 passos | 200 |
| **Orbe Aprimorada** (cidades avançadas) | Bônus de captura | 900 |

Moeda: **fragmentos elementais**, ganhos ao vencer batalhas, capturar espécies
novas e cumprir missões.

## 6. Spawn de elementais no mato, na floresta e em cavernas

- **Onde:** tiles de **mato alto**, de **chão de floresta** (folhagem sob as
  árvores) e de **chão de caverna**. Caminhos, praças, água e interiores
  **não** geram encontros.
- **Como:** a cada passo dentro de um tile de encontro, rola-se uma chance
  (caverna maior, mato alto intermediário, floresta menor) e sorteia-se a
  espécie da tabela da área, ponderada pela raridade.
- **O que aparece:** sempre o **estágio inicial** da linhagem, em nível dentro
  da faixa da cidade. Evoluções 2/finais vêm de treino e vínculo — não nascem
  no mato (exceto confrontos especiais de Guardiões).
- **Pesos por raridade:** Comum 30 · Incomum 15 · Raro 6 · Muito raro 2 ·
  Primordial = encontro único fixo (sem peso de spawn comum).
- **Casos especiais:**
  - **Encontros urbanos:** Pipim e Ronronim aparecem nos canteiros de mato
    alto ao redor de praças, casas e Centros de Cura (tratados como mato
    alto para fins de encontro);
  - **raros de área:** Sirenim (margem oeste do lago), Faiscote (coração da
    floresta do sudoeste), Espectrim (cemitério de pedra) e Cerverim (Clareira
    dos Ecos);
  - **Dracorim selvagem:** muito raro nos picos (peso 1) — o normal é recebê-lo
    como companheiro inicial em Primor.

## 7. Campanha, rotas e exploração livre

Consulte [campaign-season1.md](./campaign-season1.md) para premissa, ordem sugerida, conexões principais e secundárias, acesso antecipado a regiões difíceis, conteúdo opcional, missões, economia e final no Torneio dos Dez Selos. A rota sugerida é uma curva de dificuldade, não uma sequência rígida: o jogador deve poder revisitar áreas e descobrir atalhos. A campanha principal não exige Bookp completo nem captura dos três únicos.

## 8. Implementação em fases

| Fase | Entrega |
|---|---|
| **1 — Mapa grande jogável** | Mundo 256×192 em áreas de cidade/rota com viagem pelos pontos-limite; 10 cidades com prédios temáticos acessíveis, Centros de Cura e Markets interagíveis; encontros só em mato alto, floresta e cavernas (por tabela); Bookp com os 40; migração dos tipos para as 7 raças |
| **2 — Campanha** | Guardiões e Selos nas 10 cidades; missões de NPC; economia de fragmentos e itens; salvamento no navegador |
| **3 — Evoluções e finais** | Evolução por nível/vínculo usando os sprites _2 e _3 já gerados; encontros únicos no Coração Partido, Picos e Campo de Pedras; expansão dos prédios e áreas exploráveis |

## 9. Critérios de aceite (roteiro de teste manual)

- [ ] Consigo andar de Primor até Lagoa Serena sem ficar preso em colisões
- [ ] Cada cidade tem casa(s), Centro de Cura funcional e Market abrindo a loja
- [ ] Entrar no mato/floresta gera encontros só com espécies daquela área
- [ ] Nenhum encontro acontece em caminho, praça ou dentro da cidade
- [ ] Capturar registra a espécie no Bookp (40 entradas)
- [ ] Desmaiar faz acordar no último Centro de Cura visitado, com a equipe curada
- [ ] Derrotar o Guardião concede o Selo da cidade
- [ ] Com 10 Selos, consigo chegar ao Coração Partido e enfrentar o Primiero
