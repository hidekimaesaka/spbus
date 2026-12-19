# SPEC-006 — Persistência local

## Contexto
Produto spbus, requisitos REQ-011, REQ-013. Ver [requisitos](../product/requirements.md).

## Objetivo
Restaurar última linha e sentido selecionados sem passo extra.

## Requisitos funcionais e regras de negócio
Salvar após seleção no localStorage chave spbus:last-line com schemaVersion=1, id, code, direction, destination, circular. Restaurar ao abrir e buscar dados atuais; validar tipo e campos; se linha inexistente comprovadamente, remover e retornar busca. Não salvar texto parcial, previsões, coordenadas de localização nem credenciais. A chave independente spbus:use-location contém somente a preferência booleana de uso da localização, registrada após sucesso da solicitação e removida após falha ou negação. Seleção nova substitui anterior; voltar permite pesquisar e mantém última seleção até nova seleção.

## Requisitos não funcionais
Tolerar storage bloqueado, indisponível, corrompido ou versão desconhecida sem quebrar fluxo. Aplicam-se [acessibilidade](../design/accessibility.md), [contratos](../architecture/data-flow.md) e estratégia de testes.

## Fluxo principal
Selecionar → gravar → encerrar → abrir → restaurar → atualizar dados.

## Fluxos alternativos
Storage inválido: iniciar busca; falha externa: preservar seleção e oferecer retry ou pesquisar outra linha.

## Casos extremos
JSON corrompido, versão futura, quota, navegador privado, linha desativada, troca de sentido.

## Critérios de aceitação

| ID | Given | When | Then |
|---|---|---|---|
| AC-06-01 | linha/sentido válidos selecionados | reabrir | restaurar e obter previsões atualizadas |
| AC-06-02 | storage inválido/indisponível | abrir | pesquisa funcional sem erro fatal |
| AC-06-03 | linha removida comprovadamente | restaurar | limpar registro e oferecer pesquisa |
| AC-06-04 | nova seleção | reabrir | última seleção substitui anterior |

## Dependências
SPEC-002, SPEC-003; S06.

## Penpot
DES-003 para busca e resultado; restauração não desenhada.. IDs e limitações em [design review](../design/design-review.md).

## Questões pendentes
Nenhuma decisão de produto essencial pendente.
