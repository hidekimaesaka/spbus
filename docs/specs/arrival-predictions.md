# SPEC-005 — Previsões de chegada

## Contexto
Produto spbus, requisitos REQ-006, REQ-009, REQ-010, REQ-013. Ver [requisitos](../product/requirements.md).

## Objetivo
Mostrar minutos confiáveis e horário absoluto por parada.

## Requisitos funcionais e regras de negócio
Normalizar hr e t em America/Sao_Paulo usando data de recebimento e referência mais próxima; rollover permitido quando referência perto da meia-noite e t plausivelmente no dia seguinte (janela máxima inicial 180 min, validar I01). Descartar timestamps inválidos ou passados, evitar transformar atraso em previsão de 24h. Ordenar chegadas válidas e mostrar primeira; minutos teto da diferença com relógio atual; até 60 s exibir Menos de 1 min, chegada na hora Agora. Atualizar contagem a cada minuto sem nova consulta. Polling e frescor no ADR-0003. Horário absoluto HH:mm. Referência hr é distinta de fetchedAt; não apresentar atualização nova se hr continua antigo.

## Requisitos não funcionais
Sem movimentar foco/scroll; sem anúncio repetido de temporizador; erro e envelhecimento explícitos; horários e minutos prioritários conforme design system. Aplicam-se [acessibilidade](../design/accessibility.md), [contratos](../architecture/data-flow.md) e estratégia de testes.

## Fluxo principal
Selecionar → consultar previsões da linha → associar por parada → mostrar menor ETA válida → atualizar automaticamente.

## Fluxos alternativos
Sem veículos/ETA válido: Sem previsão no momento. Falha: preservar dado conhecido e informar última atualização; após 90 s da referência ou quando a resposta for marcada como stale, suspender contagem e manter horário rotulado como desatualizado. Ocultar aba suspende polling; retornar verifica frescor.

## Casos extremos
Virada de dia, relógio inválido, resposta idêntica, horário passado, lista vazia, recarga concorrente, troca de linha, falha de rede.

## Critérios de aceitação

| ID | Given | When | Then |
|---|---|---|---|
| AC-05-01 | ETA válido em seis minutos | exibir | 6 min dominante e HH:mm secundário |
| AC-05-02 | parada sem previsão | renderizar | Sem previsão no momento |
| AC-05-03 | aba visível e intervalo vencido | polling | atualizar sem perder foco/scroll |
| AC-05-04 | dados com mais de 90 s ou resposta stale | renderizar | marcar antigos e suspender contagem até receber dados frescos |
| AC-05-05 | previsão às 00:03 com referência 23:59 | normalizar | ETA de quatro minutos sem atraso de 24h |

## Dependências
SPEC-003, I06, I07, T03–T07.

## Penpot
DES-001, DES-002, DES-003. IDs e limitações em [design review](../design/design-review.md).

## Questões pendentes
I01 confirmou exemplo hr/t em horário local e ta UTC. Janela inicial de 180 minutos mantida; cadência exata e virada de dia ao vivo ainda não confirmadas. Fixtures cobrem virada de dia.

## Estimativas calculadas — DEC-019 / issue #58

**Revisão aprovada — issue #91:** o responsável aprovou retirar a publicação do
fallback fixo de 60 s/trecho quando faltar perfil GTFS válido. A entrega
incremental da #91 implementa essa mudança. O fixo permanece como
baseline histórico, não na escolha publicada após a mudança. Sem base suficiente,
apresentar programação aproximada quando
aplicável ou ausência explícita. Os rótulos aprovados são “Previsão SPTrans”,
“Estimativa por percurso” e “Horário da programação”; não dependem só de cor.
Não publicar candidato GPS antes do gate de avaliação.

O responsável autorizou ETA própria complementar em 27/12/2026. Prioridade por parada para a primeira chegada válida do Olho Vivo. Quando ausente, calcular a partir de ao menos uma previsão oficial do mesmo sentido, capturada há menos de cinco minutos, e sequência GTFS inequívoca. Usar diferença dos tempos relativos programados GTFS. Se o perfil temporal estiver ausente ou inválido, não publicar estimativa fixa. Os tempos GTFS são programação e não medições de trânsito. Para cada veículo, usar a âncora mais próxima na sequência e apresentar a menor chegada futura calculada. Resultados passados ou além da janela de 180 minutos da referência são descartados.

O navegador retém a última resposta com chegadas para a consulta ativa, incluindo quando nova consulta válida vier vazia. Erro ou resposta vazia não renova a hora da âncora. Referências expiram aos cinco minutos, mesmo que a ETA calculada ainda esteja no futuro. Sem âncora recente, sequência inequívoca ou ocorrência de parada identificável, manter ausência explícita. Não simular uma segunda volta nem outra viagem em circulares. Perfil legado sem sequência continua funcional com previsões oficiais.

Exibir junto do tempo “Estimativa por percurso · tempo programado”. Evitar afirmar ausência de GPS a partir da ausência de ETA. Nenhuma posição do usuário ou previsão é salva em disco nesta entrega.

| ID | Given | When | Then |
|---|---|---|---|
| AC-05-06 | sequência comprovada e uma ETA recente | calcular outra parada | diferença temporal GTFS válida ou ausência; origem explícita |
| AC-05-07 | consulta falha ou retorna vazia | usar referência anterior | manter idade original, expirar aos cinco minutos, não inventar nova viagem |
| AC-05-08 | ETA oficial e cálculo disponíveis | escolher próxima chegada | ETA oficial prioritária e sentido isolado |

TC-05-06/07/08 em `tests/arrival-estimation.test.ts`, `tests/test_update_stop_catalog.py` e `e2e/journey.spec.ts`. A precisão real exige comparação com chegadas observadas. Pesquisa e evolução por posição/shape em [live-transit-research](../architecture/live-transit-research.md).

Na entrega da #91, AC/TC-05-06 deve verificar perfil GTFS válido e ausência de
estimativa fixa publicada para perfil ausente ou inválido; AC/TC-05-07 mantém a
idade original e a expiração; AC/TC-05-08 preserva prioridade da previsão
oficial. Interpolação exige referências ordenadas do mesmo veículo e ocorrência,
sem cruzar sentido, volta ou horários inconsistentes. Esses critérios são alvo
da etapa 2, não uma afirmação de que o código atual já os satisfaz.

## Horário programado e GPS — issue #80

Quando não houver previsão válida para a parada, usar o GTFS oficial para exibir um horário aproximado em cinza, identificado como programação sem confirmação em tempo real. Usar o calendário do serviço, o sentido e a ocorrência da parada. Para frequências sem partida exata, o centro da janela restante é uma referência aproximada, não uma partida confirmada. Não exibir referência quando não houver dados suficientes; limitar a consulta a três horas. A previsão oficial e a estimativa existente continuam prioritárias.

Mostrar o indicador verde animado quando a própria previsão oficial trouxer posição válida e captura recente do mesmo veículo. Retirar o indicador após 90 segundos, respeitar preferência por movimento reduzido e fornecer texto acessível. Ausência de previsão não prova ausência de GPS.

REQ-006/009/010/013/015 → SPEC-005 / DES-001/002 → #80 → AC-05-09 a 12 / testes de programação, normalização e componente. A precisão da referência programada depende do GTFS e não equivale à observação de uma passagem real.

- AC-05-09: sem previsão e sem programação compatível, mostrar ausência de previsão.
- AC-05-10: não indicar GPS quando faltar posição válida ou recente na previsão.
- AC-05-11: mostrar indicador GPS enquanto a captura associada estiver recente.
- AC-05-12: respeitar movimento reduzido e identificar o estado também por texto.
