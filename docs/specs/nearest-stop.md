# SPEC-004 — Ponto mais próximo do sentido selecionado

## Contexto
Produto spbus, requisitos REQ-007, REQ-008, REQ-012, REQ-013. Ver [requisitos](../product/requirements.md).

## Objetivo
Identificar a parada física mais próxima atendida pela linha e sentido selecionados sem exigir localização para pesquisar.

## Requisitos funcionais e regras de negócio
A primeira ação Encontrar ponto mais próximo usa getCurrentPosition após seleção; timeout 10 s, maximumAge 0 s e precisão alta se disponível. Validar lat [-90,90], lon [-180,180]; Haversine R=6371 km. Menor distância entre todas as paradas cadastradas no GTFS do sentido selecionado, complementadas por paradas retornadas nas previsões Olho Vivo; empate por ID lexical; sem previsão continua elegível. Mostrar distância aproximada em metros arredondados a 10 m abaixo de 1 km; quilômetros com uma casa decimal acima. Abaixo de 10 m exibir Menos de 10 m. Precisão superior a 100 m: informar localização aproximada.

## Requisitos não funcionais
Coordenadas em memória exclusivamente no navegador, nenhuma transmissão/persistência. Depois de autorização bem-sucedida, a posição em memória é reaproveitada nas pesquisas seguintes, com atualização voluntária. Somente a preferência booleana de uso da localização é persistida; ao reabrir uma consulta com essa preferência, solicitar posição atual uma vez. Após falha ou negação, nova tentativa depende de ação voluntária. Ação acessível por toque/teclado. Aplicam-se [acessibilidade](../design/accessibility.md), [contratos](../architecture/data-flow.md) e estratégia de testes.

## Fluxo principal
Selecionar → reutilizar posição autorizada ou solicitar localização contextual na primeira utilização → calcular → resumo destacado acima da lista, rótulo Ponto mais próximo. Se a associação GTFS for indisponível ou ambígua, usar rótulo Ponto monitorado mais próximo e informar cobertura parcial.

## Fluxos alternativos
Negada/timeout/indisponível: Não foi possível acessar sua localização, permitir nova tentativa voluntária; sem coordenada válida: Ponto mais próximo indisponível. Lista permanece usável.

## Casos extremos
Empates, ponto sem previsão, usuário distante, coordenadas nulas ou inválidas, troca de linha durante solicitação.

## Critérios de aceitação

| ID | Given | When | Then |
|---|---|---|---|
| AC-04-01 | três paradas válidas do sentido, incluindo uma sem monitoramento, e localização | calcular | menor distância com destaque e rótulo |
| AC-04-02 | permissão negada | solicitar | lista continua acessível, mensagem e ação voluntária |
| AC-04-03 | parada mais próxima sem ETA | calcular | destaque com estimativa identificada quando SPEC-005 permitir, ou Sem previsão no momento |
| AC-04-04 | coordenadas inválidas ou empate | calcular | ignorar inválidas e resolver empate por ID |

## Dependências
SPEC-003, SPEC-005; G01–G05.

## Penpot
DES-001, DES-002, DES-003. IDs e limitações em [design review](../design/design-review.md).

## Questões pendentes
Precisão e limiar propostos serão revisados em teste de usabilidade.

DEC-019 / #58 prioriza nome, minutos e horário no resumo do ponto próximo. Distância e ação de atualizar localização ficam em detalhes expansíveis, mantendo aviso de falha/precisão visível. A seleção do ponto continua independente de ter ETA.
