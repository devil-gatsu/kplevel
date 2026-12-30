# Roadmap de Desenvolvimento — KpLevel / Mundos de Mitos

> Documento de desenvolvimento. A implementação está avançada, mas o jogo ainda não passou por uma rodada integral de testes no navegador. Não confundir “presente no código” com “validado em gameplay”.

## 1. Base do projeto

- Phaser 3 vendorizado no repositório, sem CDN.
- Servidor local sem pacotes extras e launcher Windows.
- 40 espécies da Temporada 1, linhas de evolução e sprites carregados por dados.
- Mundo dividido em cidades/áreas com transições por portões.
- Combate por turnos, captura, fuga, XP, evolução, equipe e reserva.
- Bookp, Market, inventário, itens, Centros de Cura, interiores, NPCs, missões, Guardiões e Selos implementados em diferentes níveis.
- Save automático via localStorage.

## 2. Melhorias já feitas nesta rodada

- Corrigidas as áreas de encontro que estavam parcial ou totalmente fora dos limites de suas cidades, tornando-as alcançáveis no desenho de cada área.
- Controles touch ligados ao movimento, ação e Bookp; criação dos controles evita duplicação entre reentradas na cena.
- Guardiões passam a usar três espécies distintas, buscando a terceira entre os spawns locais quando não está definida no JSON.
- Inventário fora de batalha para usar Poção, Elixir Total e Repelente.
- Compra de Repelente não ativa seu efeito; uso em batalha é bloqueado.
- Orbe Aprimorada restrita aos Markets de Brasa Viva, Vale da Aurora e Pedrânia.
- Novo jogo pede confirmação antes de apagar o save.
- README atualizado com inicialização e controles.
- Auditoria de implementação registrada em `docs/implementation-audit.md`.

## 3. Trabalho de implementação ainda pendente

### Campanha e mundo
- Incorporar a nova estrutura narrativa da Temporada 1: protagonista treinador comum, dez Selos, Torneio dos Dez Selos como final; lore dos Elementais/Ruptura fica discreta e não obrigatória.
- Implementar rede de rotas com progressão sugerida, atalhos e exploração opcional conforme docs/campaign-season1.md; não exigir Bookp completo, evoluções totais ou captura dos três únicos para concluir campanha.
- Criar duelos opcionais, NPCs locais, itens escondidos e missões curtas que recompensem exploração sem tornar a rota principal linear.
- Definir o Torneio dos Dez Selos e o Campeão como conclusão da Temporada 1.
- Criar acesso jogável às zonas especiais reais do mapa (Coração Partido e Picos da Tempestade); hoje os encontros estão ligados a altares em cidades-tema.
- Conferir a ligação entre o mapa de rotas definido no JSON e o caminho de progressão desejado, incluindo rota até Pedrânia e todas as cidades.
- Revisar posicionamento de edifícios, portas, NPCs, placas, altares e áreas de spawn para evitar bloqueios/overlap no layout.
- Garantir que visita a cidade, missão, Guardião, Selo e recompensa tenham feedback visual claro.
- Verificar se todas as cidades têm NPCs e prédios com conteúdo próprio, em vez de diálogos genéricos reutilizados.

### Sistemas e regras
- Consolidar as regras de equipe, reserva e duplicatas; o Bookp deve permitir administrar indivíduos e não só espécies.
- Rever lógica de captura e registrar bônus por espécie nova sem premiar capturas repetidas indevidamente.
- Revisar progressão de XP, evolução, atributos, aprendizado de golpes e balanceamento das sete raças.
- Garantir que itens funcionem de forma coerente em combate e exploração, incluindo cura/revivência de membros não principais.
- Revisar missão por cidade, condições de conclusão, recompensas e persistência.
- Verificar sequência de Guardiões, substituição de elemental desmaiado, prêmio de Selo e revanche.
- Implementar o desafio final de forma consistente com a localização e os requisitos definidos na lore/mapa.

### Interface e apresentação
- Melhorar HUD, feedback de interação, menus de itens, Bookp e Market para desktop e celular.
- Garantir que textos e menus não sejam cortados na resolução FIT, em especial telas de Bookp/Market e diálogos longos.
- Harmonizar arte de cidade, edifícios, interiores, NPCs e criaturas; revisar escala e colisões dos sprites.
- Redesenhar a tela inicial com identidade visual da Era da Exploração, título, chamada de campanha e instrução de entrada.
- Adicionar falas específicas para moradores e casas nas dez cidades, apresentando costumes, rotas, habitats, Líderes e objetivos regionais sem aprofundar a lore da Ruptura.
- Registrar a direção de personagens, diálogos e lore em `docs/characters-city-dialogue-season1.md`.
- Melhorar tutorial inicial para ensinar movimento, interação, encontro, captura, cura, Market e Bookp.

### Persistência
- Validar formato de save e restaurar com segurança saves incompletos/corrompidos.
- Salvar e recuperar posição, cidade/área, equipe/reserva, HP/XP/estágios, Bookp, fragmentos, itens, visitas, missões, Selos e progresso final.
- Confirmar que Novo Jogo limpa todos os dados relevantes sem afetar preferências fora do save.

## 4. Etapas antes da fase de testes

1. Concluir os itens de implementação acima e reconciliar os documentos de design com o código.
2. Fazer uma revisão estática final de todas as cenas e dados.
3. Preparar roteiro de aceitação com caminhos reproduzíveis e critérios objetivos.
4. Congelar uma versão candidata e iniciar a rodada de testes no navegador.
5. Corrigir bugs encontrados, repetir testes de regressão e só então declarar a versão pronta.

## 5. Fase de testes — ainda não iniciada

A rodada de testes fica deliberadamente para depois da conclusão do desenvolvimento, conforme decisão do responsável pelo projeto.

Quando começar, cobrir pelo menos:
- início/continuação/Novo Jogo e save/load;
- exploração, colisão, portões e chegada a todas as cidades;
- encontros corretos por área, chance, repelente e encontros únicos;
- batalha selvagem e de Guardião, golpes, eficácia, troca, derrota e fuga;
- captura, duplicatas, equipe de seis e Reserva;
- XP, níveis 16/32, evolução e sprites;
- Bookp, inventário, Market, itens e Centros de Cura;
- missões, Selos, Primordiais e desafio final;
- teclado, touch, desktop, celular, textos, escala e console do navegador.

**Critério de pronto:** todos os itens do roteiro executados no navegador, sem bloqueadores, com resultados registrados e regressão aprovada.
