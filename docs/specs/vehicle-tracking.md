# SPEC-007 — Rastreamento por posição e percurso

Status planejado em 27/12/2026, após solicitação do responsável para decompor a solução pesquisada em issues numeradas. A implementação das novas etapas aguarda execução e decisões registradas nas respectivas issues.

## Contexto e objetivo

REQ-004/006/007/009/010/013/014/015. A base DEC-019 / #58 já combina ETA oficial, referência recente e tempos relativos GTFS, com último fallback de 60 s/trecho. A evolução usa posição oficial fresca do veículo, associação ao percurso do sentido e progresso observado para produzir ETAs onde a API por parada não fornece horários. A [pesquisa](../architecture/live-transit-research.md) reúne fontes Google/Moovit/SPTrans, limitações e ensaio preliminar.

## Direção técnica

Preservar a prioridade da ETA oficial. A camada de posição exige veículo e sentido identificados, timestamp de captura válido, shape compatível e associação inequívoca à ocorrência da viagem. Tempos programados GTFS e a cadeia de fallback da SPEC-005 permanecem disponíveis nas condições aprovadas. A tela mantém ponto próximo e próxima chegada no topo, origem e atualização explícitas, com outros pontos abaixo.

O cadastro estático inclui geometria e vínculos de percurso em snapshot versionado, com importação atômica, compatibilidade com schemas anteriores e revisão bimestral/manual. A atualização de posições segue a cadência operacional validada, usando cliente, cache, coalescência e limites existentes. Posições do usuário continuam exclusivamente no navegador.

Histórico operacional deve usar estatísticas agregadas por trecho/faixa horária, com quantidade de amostras, dispersão e idade. A tecnologia de armazenamento, retenção, custo e limiares de ativação serão decididos em ADR antes de provisionar recursos. Excluir amostras antigas, desvios, garagem e correspondências ambíguas. Calibração exige comparação com dados separados e chegadas observadas.

## Critérios e etapas

| ID | Critério de saída | Etapa / teste |
|---|---|---|
| AC-07-01 | Medir cobertura e idade de posições/ETAs em linhas e horários representativos e aprovar limiares de uso e validação | TRK-001 / TC-07-01 |
| AC-07-02 | Importar shapes e vínculos viagem/sentido/ocorrências com integridade e compatibilidade legada | TRK-002 / TC-07-02 |
| AC-07-03 | Normalizar e associar posição fresca ao percurso, rejeitando sentido/volta/progresso incompatíveis | TRK-003 / TC-07-03 |
| AC-07-04 | Calcular ETAs para paradas futuras com origem/frescor claros e fallback aprovado no resumo próximo | TRK-004 / TC-07-04 |
| AC-07-05 | Demonstrar ganho de calibração histórica por trecho/faixa, com amostra e retenção aprovadas | TRK-005 / TC-07-05 |
| AC-07-06 | Medir erro, cobertura, promessas de ônibus que não passam, validar UX e integrar/publicar com recuperação | TRK-006 / TC-07-06 |

Os testes acima são planejados. Fixtures devem cobrir dados ausentes/antigos, paralelas/cruzamentos, GPS fora do percurso, garagem, teletransporte, variantes, circular e troca de volta. Validação compara erro absoluto mediano, percentil 90 e cobertura, com limiares aprovados na primeira etapa. Axe, teclado, leitor de tela e Android real verificam a jornada afetada. Gates de produção existentes continuam nas issues #39/#42.

## Questões para decidir durante a execução

A primeira etapa deve propor e registrar aprovação dos limiares de frescor e precisão usando as medições. A quinta deve definir armazenamento e retenção, com aprovação de custos ou provedores adicionais. A pesquisa preliminar confirma resposta de posição em dois sentidos da 175T, sem comprovar cobertura contínua, precisão de ETA ou disponibilidade em todas as linhas.

## Issues

- [001 — Validar cobertura e frescor das posições da SPTrans](https://github.com/hidekimaesaka/spbus/issues/62)
- [002 — Preservar geometria e vínculos de percurso no catálogo GTFS](https://github.com/hidekimaesaka/spbus/issues/63)
- [003 — Integrar posições recentes e associar veículos ao percurso](https://github.com/hidekimaesaka/spbus/issues/64)
- [004 — Calcular chegadas pela posição do ônibus e integrar ao resumo próximo](https://github.com/hidekimaesaka/spbus/issues/65)
- [005 — Calibrar tempos com histórico operacional por trecho e faixa horária](https://github.com/hidekimaesaka/spbus/issues/66)
- [006 — Validar precisão, usabilidade e publicação do rastreamento aprimorado](https://github.com/hidekimaesaka/spbus/issues/67)
