# SPEC-002 — Autocomplete

## Contexto
Produto spbus, requisitos REQ-002, REQ-003, REQ-013. Ver [requisitos](../product/requirements.md).

## Objetivo
Selecionar linha e direção em uma única ação.

## Requisitos funcionais e regras de negócio
Debounce 350 ms; cada cl é opção independente, destino derivado do letreiro do sentido (tp para sl=1, ts para sl=2 conforme documentação, conferir I01); circular recebe rótulo Circular quando aplicável. Enter em opção ativa seleciona; sem opção ativa aciona busca; clique/toque seleciona. Botão Pesquisar submete consulta imediatamente. Cancelar ou ignorar resposta obsoleta.

## Requisitos não funcionais
Combobox acessível; scroll dentro das sugestões; nenhum foco roubado por respostas; áreas 48 px. Aplicam-se [acessibilidade](../design/accessibility.md), [contratos](../architecture/data-flow.md) e estratégia de testes.

## Fluxo principal
Digitar → sugestões → selecionar código/destino → resultado e foco no título.

## Fluxos alternativos
Escape fecha sugestões sem apagar; Tab avança; setas percorrem opções; loading Buscando linhas…; erro/vazio conforme SPEC-001.

## Casos extremos
Respostas fora de ordem, IME, teclado virtual, dois sentidos com mesmo código, circular sem segundo terminal.

## Recuperação do teclado virtual — issue #56

Ao abrir as sugestões ou redimensionar a área visível com a lista aberta, recalcular seu limite de altura e rolar a página somente o necessário para trazer a lista para a área visível. Preservar o foco da entrada, a digitação e a navegação por setas. A lista continua rolável para acessar todos os destinos. Usar visualViewport quando disponível e a altura da janela como fallback. Validar TC-02-04 / TC-UI-03 sem rolagem prévia feita pelo teste, incluindo redução adicional da altura com resultados já exibidos. A emulação não comprova comportamento do teclado físico Android.

## Critérios de aceitação

| ID | Given | When | Then |
|---|---|---|---|
| AC-02-01 | linha com dois sentidos | selecionar sugestão | consultar exclusivamente cl selecionado |
| AC-02-02 | resultados e foco na entrada | usar setas e Enter | opção ativa selecionada sem mouse |
| AC-02-03 | duas buscas concorrentes | resposta anterior chega depois | somente resultado atual é mostrado |
| AC-02-04 | teclado virtual aberto | rolar e tocar opção | seleção disponível e acessível |

## Dependências
SPEC-001, F03, S01–S05.

## Penpot
DES-003. IDs e limitações em [design review](../design/design-review.md).

## Questões pendentes
I01 observou dois sentidos com tp/ts iguais entre os respectivos registros e lc true para linhas circulares. Mantida a regra documentada de sentido.
