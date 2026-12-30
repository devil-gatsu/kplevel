# KpLevel — Auditoria de implementação

Atualizado em 2026-12-30. Esta lista é uma revisão estática do código e dos dados; ainda não é um relatório de teste em navegador.

## Confirmado no código

- [x] Phaser 3 carregado de `vendor/phaser.min.js` sem CDN.
- [x] Tela de título e entrada no mundo.
- [x] Dados de 40 espécies e sprites de evolução declarados.
- [x] Modelo de criatura com nível, XP, estágio, atributos e golpes.
- [x] Batalha por turnos, tipos, acerto, dano, itens, captura e fuga.
- [x] Equipe até 6 e reserva de capturas adicionais.
- [x] Bookp com grade das espécies, status visto/capturado e gestão básica da equipe.
- [x] Market com compra de itens usando fragmentos.
- [x] Estado persistido em localStorage.
- [x] Dados do mapa da temporada com 10 cidades, áreas selvagens e spawns.
- [x] Geração procedural de tiles, casas, banca, placas e NPCs.
- [x] Rotas e cenas para Centro de Cura, Market, Bookp, interiores e duelos de Guardião estão presentes no código.
- [x] Servidor local sem dependências adicionais, launcher Windows e instruções README adicionados.
- [x] Checagem de referências no HTML e PNGs: nenhum caminho analisado ausente.
- [x] Corrigidas as coordenadas de todas as áreas de encontro para ficarem dentro dos limites jogáveis de cada cidade (fonte JSON e mapa JS gerado).
- [x] Controles virtuais de toque conectados ao movimento, interação e abertura do Bookp; controles não duplicam ao reentrar na cena.
- [x] Fila de Guardião ajustada para usar três espécies distintas, escolhendo a terceira entre spawns locais quando não definida no dado do Guardião.
- [x] Inventário fora de batalha adicionado: Poção, Elixir Total e Repelente podem ser usados pelo menu (tecla I); compra do repelente não ativa seu efeito e ele não pode ser consumido durante combate.
- [x] Orbe Aprimorada restrita aos Markets de Brasa Viva, Vale da Aurora e Pedrânia.
- [x] Novo jogo (tecla N na tela de título) pede confirmação antes de apagar o save.

## Divergências / pendências que a implementação precisa resolver

- [ ] `docs/roadmap.md` ainda descreve sistemas como “faltando” ou “protótipo pequeno”, embora o código atual tenha versões desses sistemas. Atualizar roadmap após validação real.
- [ ] Confirmar no jogo se o mapa grande realmente permite chegar às 10 cidades e se gates/transições são alcançáveis.
- [ ] Criar transições/áreas reais para Coração Partido e Picos da Tempestade: no momento os Primordiais são acionados em altares dentro de cidades-tema, não em suas zonas globais descritas no mapa.
- [ ] Confirmar se todas as áreas de spawn usam exatamente o tile/retângulo correto e se encontros não acontecem fora dos biomas esperados.
- [ ] Verificar em runtime interação de prédios, NPCs, Centro de Cura e Market nas 10 cidades.
- [ ] Validar batalhas selvagens e de Guardião, troca de criaturas, derrota, fuga, captura, XP e evolução.
- [ ] Confirmar se os itens têm o efeito anunciado; repelente e itens de cura podem ter comportamentos diferentes do texto/expectativa.
- [ ] Testar save/load, novo jogo, save corrompido e compatibilidade de saves antigos.
- [ ] Conferir layout em telas pequenas, resolução FIT, Bookp e Market (telas fixas de 1000×540).
- [ ] Conferir acessibilidade básica: uso por teclado, touch, instruções e feedback das ações.
- [ ] Conferir erros do console, assets carregados, memória e eventuais erros de Phaser.

## Ordem de trabalho sugerida — antes da fase de testes finais

1. Consolidar a especificação do gameplay e eliminar contradições nos docs.
2. Fazer revisão estática detalhada das cenas e regras, corrigindo defeitos óbvios.
3. Completar funcionalidades de campanha que estão apenas parcialmente ligadas.
4. Melhorar experiência visual/UI e fluxo do jogador, mantendo a jogabilidade.
5. Criar um roteiro de testes de aceitação alinhado à especificação.
6. Quando o conteúdo estiver completo, executar rodada integral de testes no navegador e corrigir os defeitos encontrados.

## Critério para declarar “pronto”

Só marcar o projeto como pronto após uma rodada real de jogo no navegador cobrindo: início, exploração, cidades e gates, encontro, batalha, captura, evolução, Bookp/equipe/reserva, Market/itens, Centro de Cura, Guardiões/Selos, save/load, primordial/final e comportamento em resolução mobile/desktop.


## Atualização visual do personagem — 2026-12-30

- O personagem usa spritesheet próprio em SVG (12 frames: 4 orientações × 3 poses de caminhada), com arte de frente, costas, perfil esquerdo e perfil direito.
- A exploração toca animação por direção, preserva a orientação ao parar e mantém movimento diagonal normalizado.
- Corpo de colisão ajustado à região dos pés para reduzir colisões visuais com o cenário.
- Alteração revisada estaticamente; a etapa de teste no navegador continua reservada para o fim do desenvolvimento.
