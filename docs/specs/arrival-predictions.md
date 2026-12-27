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

O responsável autorizou ETA própria complementar em 27/12/2026. Prioridade por parada para a primeira chegada válida do Olho Vivo. Quando ausente, calcular a partir de ao menos uma previsão oficial do mesmo sentido, capturada há menos de cinco minutos, e sequência GTFS inequívoca. Usar diferença dos tempos relativos programados GTFS. Se o perfil temporal estiver ausente ou inválido, usar 60 segundos por trecho, aprovado pelo responsável. Os tempos GTFS são programação e não medições de trânsito. Para cada veículo, usar a âncora mais próxima na sequência e apresentar a menor chegada futura calculada. Resultados passados ou além da janela de 180 minutos da referência são descartados.

O navegador retém a última resposta com chegadas para a consulta ativa, incluindo quando nova consulta válida vier vazia. Erro ou resposta vazia não renova a hora da âncora. Referências expiram aos cinco minutos, mesmo que a ETA calculada ainda esteja no futuro. Sem âncora recente, sequência inequívoca ou ocorrência de parada identificável, manter ausência explícita. Não simular uma segunda volta nem outra viagem em circulares. Perfil legado sem sequência continua funcional com previsões oficiais.

Exibir junto do tempo “Estimativa calculada · tempo programado” ou “Estimativa calculada · 1 min por parada”. Evitar afirmar ausência de GPS a partir da ausência de ETA. Nenhuma posição do usuário ou previsão é salva em disco nesta entrega.

| ID | Given | When | Then |
|---|---|---|---|
| AC-05-06 | sequência comprovada e uma ETA recente | calcular outra parada | diferença temporal GTFS prioritária, fallback 60 s/trecho, origem explícita |
| AC-05-07 | consulta falha ou retorna vazia | usar referência anterior | manter idade original, expirar aos cinco minutos, não inventar nova viagem |
| AC-05-08 | ETA oficial e cálculo disponíveis | escolher próxima chegada | ETA oficial prioritária e sentido isolado |

TC-05-06/07/08 em `tests/arrival-estimation.test.ts`, `tests/test_update_stop_catalog.py` e `e2e/journey.spec.ts`. A precisão real exige comparação com chegadas observadas. Pesquisa e evolução por posição/shape em [live-transit-research](../architecture/live-transit-research.md).

## Horário programado sem rastreio — decisão do responsável / issue #77

Em 27/12/2026, o responsável escolheu exibir **HH:mm aproximado em cinza**, identificado por texto como “Horário aproximado da programação · sem confirmação em tempo real”, quando não houver rastreamento GPS comprovado. O indicador verde animado fica reservado a posição GPS recente e associada inequivocamente ao veículo, percurso e sentido; respeitar `prefers-reduced-motion` e fornecer rótulo textual independente da cor. ETA oficial sem evidência GPS associada não recebe o indicador verde. Ausência de ETA por parada, por si só, não comprova ausência de GPS.

**Ainda não implementado.** O GTFS disponível usa `frequencies.txt` sem `exact_times`: intervalo entre partidas não determina fase nem um horário pontual garantido. Antes de mostrar HH:mm, importar e validar frequência, calendário/exceções, dia de serviço, percurso e ocorrência da parada; definir uma referência calculável e explicitamente aproximada, sua validade e a política para ambiguidades e horários passados. Sem referência defensável, manter “Sem previsão no momento” em vez de inventar partida. Horário programado não substitui ETA oficial nem previsões calculadas segundo as regras vigentes; não deve parecer uma chegada confirmada. Testar faixas, virada de dia, serviço inativo, trajetos ambíguos, frescor do GPS e movimento reduzido. A apresentação GPS depende das etapas #64/#65 e da validação #67; acompanhar implementação nesta [issue #77](https://github.com/hidekimaesaka/spbus/issues/77).

### Critérios independentes da política de horário pontual

| ID | Given | When | Then |
|---|---|---|---|
| AC-05-09 | sem ETA oficial ou cálculo válido e sem referência programada defensável | exibir parada | manter “Sem previsão no momento”; não inferir ausência de GPS apenas da falta de ETA |
| AC-05-10 | ETA oficial sem posição GPS recente comprovadamente vinculada ao veículo e sentido | exibir previsão | não mostrar indicador verde nem anunciar rastreamento ao vivo |
| AC-05-11 | evidência GPS recente, vinculada sem ambiguidade ao veículo, percurso, sentido e chegada exibida | exibir previsão | apresentar indicador verde e texto explícito de rastreamento; ao perder validade ou associação, retirar o indicador |
| AC-05-12 | AC-05-11 satisfeito e preferência por movimento reduzido ativa | exibir previsão | indicador verde estático, sem animação; estado distinguível por texto e não apenas cor |

TC-05-09 a TC-05-12: testes unitários dos estados/prioridade e vínculo de proveniência, testes de componente com preferência por movimento reduzido, e E2E/auditoria de contraste, leitor de tela e ausência de movimento. O limiar de frescor e a evidência de associação devem vir da SPEC-007 e de sua validação; não presumir que qualquer ETA oficial prove GPS. Critérios de HH:mm e testes de calendário/faixa/virada de dia serão definidos após a decisão pendente abaixo.

**Decisão do responsável (#77):** para faixas de frequência sem `exact_times`, mostrar HH:mm aproximado representativo de uma janela de passagem, sempre acompanhado do aviso de programação sem confirmação em tempo real. Esse valor não identifica uma partida real. Ainda é necessário definir e validar tecnicamente a janela que cruza o presente, sua largura máxima, o vínculo de serviço/variante/ocorrência e a validade do snapshot antes de implementar a geração de HH:mm. Não transformar `stop_times` da viagem-modelo em partida confirmada. Se não houver janela defensável, manter “Sem previsão no momento”.
