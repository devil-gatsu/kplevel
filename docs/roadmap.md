# Roadmap e Decisões Pendentes — LukeLevel

> O que já está definido, o que falta implementar e o que ainda precisamos
> **decidir** antes de cada etapa.

## 1. Já está pronto / definido ✅

| Frente | Estado |
|---|---|
| Lore de Lúria → Ruptura → LukeLevel | `docs/lore.md` |
| 40 elementais + linhas de evolução | `docs/elementals-season1.json` |
| Sprites 64×64 (111 estágios + 3 únicos) | `assets/el*.png`, `assets/elemental_*.png` |
| Folhas de contato por raça | `contact_sheets/` |
| Objetivos de campanha e mapa de 10 cidades | `docs/objectives.md`, `docs/map-season1.json` |
| Protótipo jogável | Título, mundo pequeno explorável, 1 Centro de Cura, batalha por turnos, captura com Orbe, XP/nível, Bookp com 7 espécies antigas |

## 2. O que falta implementar (sem decisão nova, é trabalho) 🔨

1. **Mapa grande** (256×192) substituindo o mapa atual 40×30.
2. **Migração de dados:** trocar as 7 espécies/tipos do protótipo
   (Dragão/Rocha/Voador/Sombrio) pelas 40 da Temporada 1 e suas 7 raças.
3. **Carregar os 114 sprites** novos no `Boot` e usá-los no mundo/Bookp/batalha.
4. **Edifícios interagíveis:** casas, Centros de Cura (10) e Markets (10) com
   sprites próprios e pontos de interação.
5. **NPCs** nas cidades (moradores, vendedores, Guardiões).
6. **Market funcional:** moeda (fragmentos), inventário e itens.
7. **Sistema de evolução** (instância com estágio 1/2/3).
8. **Guardiões e Selos** das 10 cidades.
9. **Salvamento** no navegador (localStorage).
10. **Encontros primordiais** (Primiero, Ternetura, Gliffu) como batalhas especiais.

## 3. O que ainda precisamos DEFINIR antes de implementar ⚠️

> **Atualização:** as decisões de mapa/encontros foram definidas pelo responsável
> e as demais recomendações abaixo foram adotadas como padrão oficial.

### 3.1 Decisões de escopo do mapa — DECIDIDAS ✅

| Decisão | Definição fechada |
|---|---|
| Formato do mundo | Mapa grande e explorável (256×192), dividido em áreas de cidade/rota. A viagem para outra cidade acontece nos **pontos-limite** sinalizados (placas/portões) nas bordas entre áreas, com transição ao cruzar. |
| Prédios das cidades | Edifícios **temáticos e acessíveis** em cada cidade. Alguns são **só para entrar/explorar**; outros têm interação (moradores/NPCs, **Market** e **Centro de Cura/hospital**). |
| Encontros com elementais | **Somente** em áreas de **mato alto, floresta e cavernas** (disparados por passo nesses tiles). Caminhos, praças, água e interiores não geram encontros. |

### 3.2 Modelo de dados do elemental (bloqueia batalha/Bookp/save)

- **Instância capturada:** hoje só tem `speciesKey`. Precisamos:
  `{dexId, stage (1|2|3), level, xp, hp, moves}` — o estágio muda sprite, status e golpes.
- **Stats:** fórmula por arquétipo (Tanque/Veloz/Atacante/Suporte...) × estágio,
  em vez de tabelar 111 criaturas na mão.
- **Golpes:** criar um conjunto por raça (4–6 golpes) e regra de aprendizado:
  estágio 1 = 2 golpes, estágio 2 = +1, final = +1.
- **Tabela de tipos 7×7:** Normal, Água, Fogo, Vento, Sombra, Luz, Elemental —
  super eficaz, pouco eficaz e imunidades (se houver), além do bônus de mesmo tipo.

### 3.3 Evolução

| Decisão | Recomendação (MVP simples) |
|---|---|
| Quando evolui? | Estágio 2 no **nível 16**, estágio final no **nível 32** |
| Gasta algo? | Não — só nível (vínculo/bioma ficam para fase posterior) |
| Evolui em batalha? | Sim, logo após ganhar XP (como já fazemos com nível) |

### 3.4 Equipe, captura e reserva

| Decisão | Recomendação |
|---|---|
| Tamanho da equipe | **Máx. 6** em batalha |
| Capturou o 7º? | Vai para a **Reserva** (lista simples dentro do Bookp, trocável com o principal) |
| Duplicatas de espécie | Permitidas (cada captura é um indivíduo) |
| Primordiais podem ser capturados? | Sim, com taxa baixa — fazem parte do Bookp 40 |

### 3.5 Batalhas de Guardião

- **Formato:** time de 3 do Guardião em duelos sequenciais 1×1 (reaproveita o
  sistema atual); o jogador troca de monstro quando o atual desmaia.
- **Sem captura** contra Guardiões/NPCs; sem fugir de Guardião.
- **Recompensa:** Selo da cidade + fragmentos + (opcional) um item.
- **Primordiais:** batalha única especial (sem fuga; captura liberada ao enfraquecer).

### 3.6 Economia e itens

- **Moeda:** fragmentos elementais (ganho por vitória: ~nível × 20; bônus 100 por espécie nova).
- **Preços-base:** Orbe Mítica 300 · Poção 150 · Elixir Total 500 · Repelente 200 ·
  Orbe Aprimorada 900 (só cidades avançadas).
- **Market vende e compra?** MVP: **só comprar**. Venda de itens fica para depois.
- **Estoque por cidade:** igual em todas, exceto Orbe Aprimorada (só Brasa Viva,
  Vale da Aurora e Pedrânia).

### 3.7 Salvamento

- **O quê:** equipe/reserva, Bookp (vistos/capturados), posição, cidade atual,
  selos, visitas, fragmentos e inventário.
- **Quando:** salvar automaticamente ao curar, capturar, evoluir, conseguir selo
  e trocar de cidade. Botão "Novo jogo" na tela de título (com confirmação).

### 3.8 Arte que ainda falta gerar

- Casas (2–3 variantes), Market/banca, prédio do Guardião (opcional),
  placas de cidade, NPCs (morador, vendedor, guardiões) e tiles novos
  (mato alto com espigas, chão de floresta com folhas, calçamento de praça).

## 4. Ordem sugerida de implementação

1. **Fase 1A — Fundação:** migrar dados para a Temporada 1 (espécies/tipos/moves),
   instância com estágio, Bookp 40, carregar sprites novos.
2. **Fase 1B — Mapa grande:** 256×192 em áreas de cidade/rota, viagem pelos
   pontos-limite, 10 cidades com prédios temáticos acessíveis, Centros de Cura
   múltiplos e Markets com inventário/fragmentos.
3. **Fase 1C — Encontros:** spawn por passo apenas em mato alto, floresta e
   cavernas, usando `docs/map-season1.json`.
4. **Fase 2 — Campanha:** Guardiões/Selos, NPCs/missões, save.
5. **Fase 3 — Evoluções e finais:** evolução 16/32, primordiais e expansão dos
   prédios temáticos exploráveis.

## 5. Decisões fechadas

1. **Mapa grande explorável**, dividido em áreas; viagem entre cidades nos
   **pontos-limite** sinalizados nas bordas do mapa/áreas.
2. **Prédios temáticos acessíveis**: alguns só para entrar/explorar, outros com
   interação (NPCs, Market e Centro de Cura/hospital).
3. **Encontros somente em mato alto, floresta e cavernas.**
4. **Equipe máx. 6 + Reserva** no Bookp.
5. **Evolução por nível:** estágio 2 no 16, final no 32.
6. **Guardião:** 3 duelos sequenciais, sem captura.
7. **Market:** no MVP só compra; preços da tabela da seção 3.6.
