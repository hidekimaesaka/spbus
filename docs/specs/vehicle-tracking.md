# SPEC-007 — Rastreamento por posição e percurso

Status proposto para revisão em 27/12/2026 após diretrizes DEC-020. O detalhamento de arquitetura e os parâmetros aguardam revisão. A execução das etapas permanece nas issues numeradas existentes.

**Atualização #91:** #62–#67 foram encerradas por consolidação em #80, não por
conclusão integral dos critérios abaixo. A evolução V2 é acompanhada na #91.
Geometria, coleta desligada por padrão, arquivo, matching, EWMA, passagens e
replay já existem; não alimentam um motor GPS publicado na rota de previsões.
AC/TC-07-04 requerem candidato apenas em observação com rejeições verificáveis;
AC/TC-07-06 requerem avaliação pareada e gate antes de qualquer promoção.
Limiar numérico deve ser definido com calibração antes de abrir o conjunto de
teste. Chegadas observadas em campo e passagens inferidas permanecem separadas.

## Contexto e objetivo

REQ-004/006/007/009/010/013/014/015. A base DEC-019 / #58 já combina ETA oficial, referência recente e tempos relativos GTFS, com último fallback de 60 s/trecho. A evolução usa posição oficial fresca do veículo, associação ao percurso do sentido e progresso observado para produzir ETAs onde a API por parada não fornece horários. A [pesquisa](../architecture/live-transit-research.md) reúne fontes Google/Moovit/SPTrans, limitações e ensaio preliminar.

## Direção técnica

Preservar a prioridade da ETA oficial. A camada de posição exige veículo e sentido identificados, timestamp de captura válido, shape compatível e associação inequívoca à ocorrência da viagem. Tempos programados GTFS e a cadeia de fallback da SPEC-005 permanecem disponíveis nas condições aprovadas. A tela mantém ponto próximo e próxima chegada no topo, origem e atualização explícitas, com outros pontos abaixo.

O cadastro estático inclui geometria e vínculos de percurso em snapshot versionado, com importação atômica, compatibilidade com schemas anteriores e revisão bimestral/manual. A atualização de posições segue a cadência operacional validada, usando cliente, cache, coalescência e limites existentes. Posições do usuário continuam exclusivamente no navegador.

A primeira etapa preserva observações operacionais selecionadas, ETAs oficiais e manifestos para replay, com versão de schema/normalizador/GTFS e instantes de captura e recebimento. Derivados e previsões emitidas referenciam essa origem. Host, retenção, caminho persistente e eventual custo devem ser aprovados antes de habilitar coleta. Histórico operacional derivado deve usar estatísticas agregadas por trecho/faixa horária, com quantidade de amostras, dispersão e idade. A tecnologia de armazenamento, retenção, custo e limiares de ativação serão decididos em ADR antes de provisionar recursos. Excluir amostras antigas, desvios, garagem e correspondências ambíguas. Calibração exige comparação com dados separados e chegadas observadas.

Para o piloto de TRK-001, a decisão registrada na [ADR-0007](../architecture/adr/0007-eta-engine-and-observation-history.md) fixa 30 dias no contêiner primário e 37 dias totais na exportação diária, com sete dias de recuperação após a exclusão primária. O coletor permanece desligado até a validação do artefato GTFS de origem, custo real e ensaios operacionais.

TRK-002 produz `sptrans-patterns-<SHA256 do ZIP>-<SHA256 do arquivo>.json.gz` ao lado do catálogo schema 5. O loader confere os hashes, aceita o nome legado baseado apenas no ZIP e trata ausência ou incompatibilidade como geometria indisponível, preservando o catálogo de paradas legado. Cada ocorrência conserva `stopSequence`, horários e distância GTFS bruta; a projeção métrica pode ser nula quando a geometria é ambígua ou distante. Exceções de serviço são preservadas. Distâncias brutas sem unidade comprovada não substituem o eixo em metros. O ZIP de origem desse snapshot foi preservado no arquivo operacional da TRK-001.

TRK-003 usa transição pura por veículo e percurso explicitamente selecionado. A sessão operacional nasce do primeiro evento aceito e é distinta do `tripId` modelo do GTFS; troca de veículo, linha, percurso, versão do snapshot ou lacuna acima de 180 s inicia sessão nova. Capturas futuras/antigas, fora de ordem, fora do corredor, ambiguidades, saltos e recuos incompatíveis são rejeitados com motivo. Recuo pequeno é tratado como ruído sem reduzir progresso. Passagens inferidas conservam intervalo das duas capturas e IDs das evidências; ocorrência sem projeção e transição entre sessões não produz passagem. Os limites geométricos e temporais do módulo são hipóteses para calibração, não limiares aprovados de promoção. O replay libera registros por `receivedAt` e mantém a ordem do arquivo.

Uma captura válida fora do corredor encerra a continuidade do veículo; no retorno nasce sessão nova, sem passagem inferida através do desvio/garagem. Capturas inválidas e saltos isolados não contam como prova de nova viagem e não criam passagens. O replay aplica a mesma regra de transição que a execução normal.

## Critérios e etapas

| ID | Critério de saída | Etapa / teste |
|---|---|---|
| AC-07-01 | Entregar coleta e arquivo confiável com manifesto, idempotência, recuperação e replay mínimo, medindo cobertura/idade/volume e aprovando host/retenção/orçamento antes de ativar | TRK-001 / TC-07-01 |
| AC-07-02 | Importar shapes e vínculos viagem/sentido/serviço/ocorrências, eixo linear e distâncias de origem com integridade e compatibilidade legada | TRK-002 / TC-07-02 |
| AC-07-03 | Associar posição ao percurso com continuidade, manter estado por veículo/sessão e EWMA, derivar passagens qualificadas e censurar lacunas/ambiguidades | TRK-003 / TC-07-03 |
| AC-07-04 | Calcular ETA pura e compartilhada no backend com modo de observação, proveniência/confiança por previsão, registro e replay, preservando fallback e resumo próximo | TRK-004 / TC-07-04 |
| AC-07-05 | Combinar GTFS e histórico por segmento/dia/faixa com peso por amostra, ajustar com trânsito recente e demonstrar ganho sem vazamento temporal | TRK-005 / TC-07-05 |
| AC-07-06 | Avaliar MAE/RMSE/P90/viés/cobertura/calibração e promessas falsas por replay e campo, validar UX e publicar gradualmente com recuperação | TRK-006 / TC-07-06 |

Os testes acima são planejados. Fixtures devem cobrir dados ausentes/antigos, paralelas/cruzamentos, GPS fora do percurso, garagem, teletransporte, variantes, circular e troca de volta. Validação compara erro absoluto mediano, percentil 90 e cobertura, com limiares aprovados na primeira etapa. Axe, teclado, leitor de tela e Android real verificam a jornada afetada. Gates de produção existentes continuam nas issues #39/#42.

## Arquitetura e hipóteses

A arquitetura modular, dados a preservar, linear referencing, score de map matching, EWMA, mistura histórica, ajuste de trânsito e replay estão detalhados no [plano do ETA Engine](../architecture/eta-engine.md) e no [ADR-0007 proposto](../architecture/adr/0007-eta-engine-and-observation-history.md). Parâmetros geométricos/temporais, pesos e critérios numéricos são hipóteses para calibração. Coleta bruta inicia na 001 e precede dependências de passagens/modelo.

## Questões para decidir durante a execução

A primeira etapa deve propor e registrar aprovação dos limiares de frescor e precisão usando as medições. A primeira também define armazenamento da origem e retenção. A quinta pode evoluir índices e agregados, com aprovação de custos ou provedores adicionais quando necessários. A pesquisa preliminar confirma resposta de posição em dois sentidos da 175T, sem comprovar cobertura contínua, precisão de ETA ou disponibilidade em todas as linhas.

## Issues

- [001 — Validar cobertura e frescor das posições da SPTrans](https://github.com/hidekimaesaka/spbus/issues/62)
- [002 — Preservar geometria e vínculos de percurso no catálogo GTFS](https://github.com/hidekimaesaka/spbus/issues/63)
- [003 — Integrar posições recentes e associar veículos ao percurso](https://github.com/hidekimaesaka/spbus/issues/64)
- [004 — Calcular chegadas pela posição do ônibus e integrar ao resumo próximo](https://github.com/hidekimaesaka/spbus/issues/65)
- [005 — Calibrar tempos com histórico operacional por trecho e faixa horária](https://github.com/hidekimaesaka/spbus/issues/66)
- [006 — Validar precisão, usabilidade e publicação do rastreamento aprimorado](https://github.com/hidekimaesaka/spbus/issues/67)
