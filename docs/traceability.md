# Rastreabilidade

REQ → SPEC → DES → issue → AC → TC. Requisitos em [requirements](product/requirements.md); referências visuais em [design review](design/design-review.md); critérios funcionais nas specs e transversais em [acceptance criteria](testing/acceptance-criteria.md). TC-SS-NN corresponde a AC-SS-NN. Testes serão implementados pelas issues de QA.

| Ref | Issue | Documentos | Bloqueadores |
|---|---|---|---|
| F01 | [#1 Initialize application structure](https://github.com/hidekimaesaka/spbus/issues/1) | [architecture/overview.md](architecture/overview.md) | — |
| F02 | [#2 Configure TypeScript and code quality checks](https://github.com/hidekimaesaka/spbus/issues/2) | [architecture/overview.md](architecture/overview.md) | [#1](https://github.com/hidekimaesaka/spbus/issues/1) |
| F03 | [#3 Define shared API contracts](https://github.com/hidekimaesaka/spbus/issues/3) | [architecture/data-flow.md](architecture/data-flow.md), [architecture/integrations.md](architecture/integrations.md) | [#1](https://github.com/hidekimaesaka/spbus/issues/1) |
| F04 | [#4 Configure continuous integration](https://github.com/hidekimaesaka/spbus/issues/4) | [testing/test-strategy.md](testing/test-strategy.md), [architecture/overview.md](architecture/overview.md) | [#2](https://github.com/hidekimaesaka/spbus/issues/2) |
| I01 | [#5 Validate SPTrans API behavior and data coverage](https://github.com/hidekimaesaka/spbus/issues/5) | [architecture/integration-validation.md](architecture/integration-validation.md), [architecture/integrations.md](architecture/integrations.md) | — |
| I02 | [#6 Implement SPTrans authentication client](https://github.com/hidekimaesaka/spbus/issues/6) | [architecture/integrations.md](architecture/integrations.md), [architecture/adr/0003-sptrans-session-and-cache.md](architecture/adr/0003-sptrans-session-and-cache.md) | [#1](https://github.com/hidekimaesaka/spbus/issues/1), [#5](https://github.com/hidekimaesaka/spbus/issues/5) |
| I03 | [#7 Implement session renewal and HTTP error handling](https://github.com/hidekimaesaka/spbus/issues/7) | [architecture/adr/0003-sptrans-session-and-cache.md](architecture/adr/0003-sptrans-session-and-cache.md), [architecture/data-flow.md](architecture/data-flow.md) | [#6](https://github.com/hidekimaesaka/spbus/issues/6) |
| I04 | [#8 Implement bus line search endpoint](https://github.com/hidekimaesaka/spbus/issues/8) | [specs/line-search.md](specs/line-search.md), [architecture/data-flow.md](architecture/data-flow.md) | [#7](https://github.com/hidekimaesaka/spbus/issues/7), [#3](https://github.com/hidekimaesaka/spbus/issues/3) |
| I05 | [#9 Implement bus stop retrieval and normalization](https://github.com/hidekimaesaka/spbus/issues/9) | [specs/route-tracking.md](specs/route-tracking.md), [architecture/data-flow.md](architecture/data-flow.md) | [#7](https://github.com/hidekimaesaka/spbus/issues/7), [#3](https://github.com/hidekimaesaka/spbus/issues/3) |
| I06 | [#10 Implement arrival prediction retrieval](https://github.com/hidekimaesaka/spbus/issues/10) | [specs/arrival-predictions.md](specs/arrival-predictions.md), [architecture/data-flow.md](architecture/data-flow.md) | [#7](https://github.com/hidekimaesaka/spbus/issues/7), [#3](https://github.com/hidekimaesaka/spbus/issues/3) |
| I07 | [#11 Implement bounded upstream cache and request deduplication](https://github.com/hidekimaesaka/spbus/issues/11) | [architecture/adr/0003-sptrans-session-and-cache.md](architecture/adr/0003-sptrans-session-and-cache.md), [architecture/data-flow.md](architecture/data-flow.md) | [#8](https://github.com/hidekimaesaka/spbus/issues/8), [#9](https://github.com/hidekimaesaka/spbus/issues/9), [#10](https://github.com/hidekimaesaka/spbus/issues/10) |
| I08 | [#12 Implement external request limits and retry policy](https://github.com/hidekimaesaka/spbus/issues/12) | [architecture/adr/0003-sptrans-session-and-cache.md](architecture/adr/0003-sptrans-session-and-cache.md), [architecture/integrations.md](architecture/integrations.md) | [#7](https://github.com/hidekimaesaka/spbus/issues/7) |
| S01 | [#13 Build accessible line search input](https://github.com/hidekimaesaka/spbus/issues/13) | [specs/line-search.md](specs/line-search.md), [specs/autocomplete.md](specs/autocomplete.md), [design/accessibility.md](design/accessibility.md) | [#3](https://github.com/hidekimaesaka/spbus/issues/3), [#31](https://github.com/hidekimaesaka/spbus/issues/31) |
| S02 | [#14 Implement debounced line search](https://github.com/hidekimaesaka/spbus/issues/14) | [specs/line-search.md](specs/line-search.md), [specs/autocomplete.md](specs/autocomplete.md) | [#13](https://github.com/hidekimaesaka/spbus/issues/13), [#8](https://github.com/hidekimaesaka/spbus/issues/8) |
| S03 | [#15 Build autocomplete suggestions with destination](https://github.com/hidekimaesaka/spbus/issues/15) | [specs/autocomplete.md](specs/autocomplete.md), [specs/route-tracking.md](specs/route-tracking.md) | [#14](https://github.com/hidekimaesaka/spbus/issues/14) |
| S04 | [#16 Implement autocomplete keyboard navigation](https://github.com/hidekimaesaka/spbus/issues/16) | [specs/autocomplete.md](specs/autocomplete.md), [design/accessibility.md](design/accessibility.md) | [#15](https://github.com/hidekimaesaka/spbus/issues/15) |
| S05 | [#17 Handle search loading, empty and error states](https://github.com/hidekimaesaka/spbus/issues/17) | [specs/line-search.md](specs/line-search.md), [specs/autocomplete.md](specs/autocomplete.md) | [#14](https://github.com/hidekimaesaka/spbus/issues/14) |
| S06 | [#18 Implement last selected line persistence](https://github.com/hidekimaesaka/spbus/issues/18) | [specs/local-persistence.md](specs/local-persistence.md) | [#15](https://github.com/hidekimaesaka/spbus/issues/15) |
| T01 | [#19 Build selected line and destination summary](https://github.com/hidekimaesaka/spbus/issues/19) | [specs/route-tracking.md](specs/route-tracking.md), [design/design-system.md](design/design-system.md) | [#15](https://github.com/hidekimaesaka/spbus/issues/15), [#31](https://github.com/hidekimaesaka/spbus/issues/31) |
| T02 | [#20 Build bus stop list with addresses](https://github.com/hidekimaesaka/spbus/issues/20) | [specs/route-tracking.md](specs/route-tracking.md), [design/design-system.md](design/design-system.md) | [#9](https://github.com/hidekimaesaka/spbus/issues/9), [#31](https://github.com/hidekimaesaka/spbus/issues/31) |
| T03 | [#21 Merge bus stops and arrival predictions](https://github.com/hidekimaesaka/spbus/issues/21) | [specs/route-tracking.md](specs/route-tracking.md), [specs/arrival-predictions.md](specs/arrival-predictions.md), [architecture/data-flow.md](architecture/data-flow.md) | [#9](https://github.com/hidekimaesaka/spbus/issues/9), [#10](https://github.com/hidekimaesaka/spbus/issues/10) |
| T04 | [#22 Calculate remaining arrival time](https://github.com/hidekimaesaka/spbus/issues/22) | [specs/arrival-predictions.md](specs/arrival-predictions.md) | [#21](https://github.com/hidekimaesaka/spbus/issues/21) |
| T05 | [#23 Handle unavailable arrival predictions](https://github.com/hidekimaesaka/spbus/issues/23) | [specs/arrival-predictions.md](specs/arrival-predictions.md), [specs/route-tracking.md](specs/route-tracking.md) | [#21](https://github.com/hidekimaesaka/spbus/issues/21) |
| T06 | [#24 Implement periodic arrival prediction refresh](https://github.com/hidekimaesaka/spbus/issues/24) | [specs/arrival-predictions.md](specs/arrival-predictions.md), [architecture/adr/0003-sptrans-session-and-cache.md](architecture/adr/0003-sptrans-session-and-cache.md) | [#21](https://github.com/hidekimaesaka/spbus/issues/21), [#11](https://github.com/hidekimaesaka/spbus/issues/11) |
| T07 | [#25 Display prediction freshness and recovery actions](https://github.com/hidekimaesaka/spbus/issues/25) | [specs/arrival-predictions.md](specs/arrival-predictions.md), [architecture/adr/0003-sptrans-session-and-cache.md](architecture/adr/0003-sptrans-session-and-cache.md) | [#24](https://github.com/hidekimaesaka/spbus/issues/24) |
| G01 | [#26 Implement contextual geolocation permission](https://github.com/hidekimaesaka/spbus/issues/26) | [specs/nearest-stop.md](specs/nearest-stop.md), [design/accessibility.md](design/accessibility.md) | [#31](https://github.com/hidekimaesaka/spbus/issues/31) |
| G02 | [#27 Calculate distance between user and bus stops](https://github.com/hidekimaesaka/spbus/issues/27) | [specs/nearest-stop.md](specs/nearest-stop.md) | [#3](https://github.com/hidekimaesaka/spbus/issues/3) |
| G03 | [#28 Determine nearest stop for selected direction](https://github.com/hidekimaesaka/spbus/issues/28) | [specs/nearest-stop.md](specs/nearest-stop.md), [specs/route-tracking.md](specs/route-tracking.md) | [#26](https://github.com/hidekimaesaka/spbus/issues/26), [#27](https://github.com/hidekimaesaka/spbus/issues/27), [#9](https://github.com/hidekimaesaka/spbus/issues/9) |
| G04 | [#29 Highlight nearest bus stop and arrival time](https://github.com/hidekimaesaka/spbus/issues/29) | [specs/nearest-stop.md](specs/nearest-stop.md), [design/design-system.md](design/design-system.md), [specs/arrival-predictions.md](specs/arrival-predictions.md) | [#28](https://github.com/hidekimaesaka/spbus/issues/28), [#22](https://github.com/hidekimaesaka/spbus/issues/22) |
| G05 | [#30 Handle denied and unavailable geolocation](https://github.com/hidekimaesaka/spbus/issues/30) | [specs/nearest-stop.md](specs/nearest-stop.md), [design/accessibility.md](design/accessibility.md) | [#26](https://github.com/hidekimaesaka/spbus/issues/26) |
| U01 | [#31 Implement design system tokens and base components](https://github.com/hidekimaesaka/spbus/issues/31) | [design/design-system.md](design/design-system.md), [design/accessibility.md](design/accessibility.md), [design/design-review.md](design/design-review.md) | [#1](https://github.com/hidekimaesaka/spbus/issues/1) |
| U02 | [#32 Implement responsive search and results layouts](https://github.com/hidekimaesaka/spbus/issues/32) | [design/design-system.md](design/design-system.md), [design/design-review.md](design/design-review.md), [design/accessibility.md](design/accessibility.md) | [#15](https://github.com/hidekimaesaka/spbus/issues/15), [#20](https://github.com/hidekimaesaka/spbus/issues/20) |
| U03 | [#33 Implement accessible focus and status announcements](https://github.com/hidekimaesaka/spbus/issues/33) | [design/accessibility.md](design/accessibility.md), [specs/autocomplete.md](specs/autocomplete.md), [specs/arrival-predictions.md](specs/arrival-predictions.md) | [#16](https://github.com/hidekimaesaka/spbus/issues/16), [#25](https://github.com/hidekimaesaka/spbus/issues/25) |
| U04 | [#34 Support text scaling and mobile virtual keyboards](https://github.com/hidekimaesaka/spbus/issues/34) | [design/accessibility.md](design/accessibility.md), [design/design-system.md](design/design-system.md) | [#32](https://github.com/hidekimaesaka/spbus/issues/32) |
| Q01 | [#35 Add SPTrans client integration tests](https://github.com/hidekimaesaka/spbus/issues/35) | [testing/test-strategy.md](testing/test-strategy.md), [architecture/integrations.md](architecture/integrations.md), [architecture/adr/0003-sptrans-session-and-cache.md](architecture/adr/0003-sptrans-session-and-cache.md) | [#12](https://github.com/hidekimaesaka/spbus/issues/12), [#11](https://github.com/hidekimaesaka/spbus/issues/11) |
| Q02 | [#36 Add line search and persistence unit tests](https://github.com/hidekimaesaka/spbus/issues/36) | [testing/test-strategy.md](testing/test-strategy.md), [specs/line-search.md](specs/line-search.md), [specs/autocomplete.md](specs/autocomplete.md), [specs/local-persistence.md](specs/local-persistence.md) | [#18](https://github.com/hidekimaesaka/spbus/issues/18) |
| Q03 | [#37 Add prediction and distance unit tests](https://github.com/hidekimaesaka/spbus/issues/37) | [testing/test-strategy.md](testing/test-strategy.md), [specs/arrival-predictions.md](specs/arrival-predictions.md), [specs/nearest-stop.md](specs/nearest-stop.md) | [#28](https://github.com/hidekimaesaka/spbus/issues/28), [#22](https://github.com/hidekimaesaka/spbus/issues/22) |
| Q04 | [#38 Add mobile and desktop end-to-end tests](https://github.com/hidekimaesaka/spbus/issues/38) | [testing/test-strategy.md](testing/test-strategy.md), [testing/acceptance-criteria.md](testing/acceptance-criteria.md), [specs/route-tracking.md](specs/route-tracking.md) | [#29](https://github.com/hidekimaesaka/spbus/issues/29), [#34](https://github.com/hidekimaesaka/spbus/issues/34), [#30](https://github.com/hidekimaesaka/spbus/issues/30), [#17](https://github.com/hidekimaesaka/spbus/issues/17) |
| Q05 | [#39 Validate WCAG 2.2 AA and elderly usability](https://github.com/hidekimaesaka/spbus/issues/39) | [design/accessibility.md](design/accessibility.md), [testing/test-strategy.md](testing/test-strategy.md), [testing/acceptance-criteria.md](testing/acceptance-criteria.md) | [#33](https://github.com/hidekimaesaka/spbus/issues/33), [#38](https://github.com/hidekimaesaka/spbus/issues/38) |
| D01 | [#40 Implement health checks and structured logging](https://github.com/hidekimaesaka/spbus/issues/40) | [architecture/overview.md](architecture/overview.md), [architecture/adr/0003-sptrans-session-and-cache.md](architecture/adr/0003-sptrans-session-and-cache.md), [testing/acceptance-criteria.md](testing/acceptance-criteria.md) | [#7](https://github.com/hidekimaesaka/spbus/issues/7) |
| D02 | [#41 Configure secure production deployment](https://github.com/hidekimaesaka/spbus/issues/41) | [architecture/adr/0005-deployment.md](architecture/adr/0005-deployment.md), [architecture/overview.md](architecture/overview.md) | [#4](https://github.com/hidekimaesaka/spbus/issues/4), [#40](https://github.com/hidekimaesaka/spbus/issues/40), [#35](https://github.com/hidekimaesaka/spbus/issues/35) |
| D03 | [#42 Validate production behavior and operational limits](https://github.com/hidekimaesaka/spbus/issues/42) | [architecture/adr/0005-deployment.md](architecture/adr/0005-deployment.md), [testing/acceptance-criteria.md](testing/acceptance-criteria.md), [architecture/integration-validation.md](architecture/integration-validation.md) | [#41](https://github.com/hidekimaesaka/spbus/issues/41), [#39](https://github.com/hidekimaesaka/spbus/issues/39) |

## Matriz de aceitação

Os testes planejados ainda não existem. Cada ID de teste corresponde ao critério de aceitação indicado.

| Requisitos | Spec / design | Critérios | Issues de implementação | Testes planejados / issue |
|---|---|---|---|---|
| REQ-001, REQ-013 | SPEC-001 / DES-003 | AC-01-01 a 04 | #8, #13, #14, #17 | TC-01-01 a 04 / #36 |
| REQ-002, REQ-003 | SPEC-002 / DES-003 | AC-02-01 a 04 | #15, #16 | TC-02-01 a 04 / #36, #38 |
| REQ-004, REQ-005, REQ-013 | SPEC-003 / DES-001 a 003 | AC-03-01 a 04 | #9, #19, #20, #21, #23 | TC-03-01 a 04 / #38 |
| REQ-007, REQ-008, REQ-012 | SPEC-004 / DES-001 a 003 | AC-04-01 a 04 | #26 a #30 | TC-04-01 a 04 / #37, #38 |
| REQ-006, REQ-009, REQ-010 | SPEC-005 / DES-001 a 003 | AC-05-01 a 05 | #10, #21 a #25 | TC-05-01 a 05 / #37, #38 |
| REQ-011 | SPEC-006 / DES-003 | AC-06-01 a 04 | #18 | TC-06-01 a 04 / #36, #38 |
| REQ-014, REQ-015 | Design system e WCAG | AC-UI-01 a 04 | #31 a #34 | TC-UI-01 a 04 / #38, #39 |
| REQ-013 | ADR-0003, integrações | AC-INT-01 a 03 | #6, #7, #11, #12 | TC-INT-01 a 03 / #35 |
| REQ-009, REQ-010, REQ-013 | Arquitetura, ADR-0005 | AC-OPS-01 a 02 | #40 a #42 | TC-OPS-01 a 02 / #42 |

## Documentação e processo

A [issue #43](https://github.com/hidekimaesaka/spbus/issues/43) registra o README, o [plano de execução](plan.md) e as instruções de trabalho para agentes em [AGENTS.md](../AGENTS.md). Este trabalho é complementar à linha de base de 42 issues de desenvolvimento.

## Complemento do piloto

| Decisão | Artefato | Issue |
|---|---|---|
| DEC-011 | [Deployment Azure F1](architecture/deployment.md) | [#41](https://github.com/hidekimaesaka/spbus/issues/41), [#42](https://github.com/hidekimaesaka/spbus/issues/42) |
| DEC-012 | [Android APK](../android/README.md) | [#45](https://github.com/hidekimaesaka/spbus/issues/45) |
| DEC-013 | [Validação do MVP](testing/validation-mvp.md) | [#39](https://github.com/hidekimaesaka/spbus/issues/39) |

| REQ-005 / SPEC-003 | [#47 — Enriquecer endereços de paradas](https://github.com/hidekimaesaka/spbus/issues/47) | [ADR-0006](architecture/adr/0006-gtfs-stop-catalog.md) | Testes stop-catalog.test.ts e smoke 175T-10 |

| REQ-004/007 / SPEC-003/004 | [#28 — Ponto físico mais próximo do sentido](https://github.com/hidekimaesaka/spbus/issues/28) | DEC-015, ADR-0006, AC-04-01/03 | TC-04-01/03, stop-catalog.test.ts e journey.spec.ts |

| REQ-007/012 / SPEC-004/006 | [#26 — Reutilização da localização](https://github.com/hidekimaesaka/spbus/issues/26) | DEC-016, ADR-0004, TC-04/06 no journey.spec.ts |

## Correção de teclado virtual

REQ-002/003/014/015 → SPEC-002 / DES-003 → [#56](https://github.com/hidekimaesaka/spbus/issues/56) → AC-02-04 → TC-02-04 / TC-UI-03 em `e2e/journey.spec.ts`. Verificar visibilidade inicial da lista e após redimensionamento, foco preservado e seleção por toque. A validação física com teclado Android real integra o acompanhamento de #39.

## Hierarquia por cores

REQ-014/015 → DES-001/002/003 / DEC-018 → [#57](https://github.com/hidekimaesaka/spbus/issues/57) → AC-UI-01/02/03/04 → TC-UI em `e2e/journey.spec.ts`. Cobertura axe inclui opção ativa e falhas de busca/localização. Avaliação humana permanece na #39.

## Tracking e estimativas complementares

REQ-004/006/007/009/010/013/014/015 → SPEC-003/004/005 / DES-001/002 / DEC-019 → [#58](https://github.com/hidekimaesaka/spbus/issues/58) → AC-05-06/07/08, AC-04-03, AC-UI → TC-05-06/07/08, TC-UI, `tests/test_update_stop_catalog.py`. Cadastro schema 4 e workflow de revisão bimestral vinculados ao ADR-0006. [Pesquisa de fontes e evolução por posição](architecture/live-transit-research.md).

## Evolução por posição e percurso

REQ-004/006/007/009/010/013/014/015 → [SPEC-007](specs/vehicle-tracking.md) / DES-001/002 → TRK-001 a TRK-006 / #62 a #67 → AC-07-01 a AC-07-06 → TC-07-01 a TC-07-06 planejados. Base implementada em #58 / DEC-019. As dependências nativas e critérios das issues orientam a execução.

Atualização: #62–#67 foram encerradas por consolidação na #80. A
[#91](https://github.com/hidekimaesaka/spbus/issues/91) acompanha a V2:
REQ-006/009/010/013 → SPEC-005/007 / ADR-0007 / DES-001/002 →
AC/TC-05-06–08 e AC/TC-07-04/06. A revisão de fallback e rótulos foi aprovada;
implementação, avaliação e promoção são estados distintos. A linha de base
reproduzível está em [eta-v2-baseline](testing/eta-v2-baseline.md).
Na #91, o responsável também determinou que avaliação e coleta não sejam
delegadas aos usuários: SPEC-007 e a arquitetura distinguem replay automático
com passagens inferidas de evidência independente obtida pela equipe.

## Revisão do ETA Engine — DEC-020

REQ-004/006/007/009/010/013/014/015 → SPEC-007 / ADR-0007 proposto → TRK-001 a TRK-006 / #62–#67 → AC/TC-07-01 a 06 planejados. A prioridade de TRK-001 inclui arquivo de observações, manifesto, recuperação e replay mínimo. TRK-002/003 tratam eixo linear, matching/EWMA e passagens; TRK-004 motor compartilhado e proveniência; TRK-005 históricos/trânsito; TRK-006 avaliação científica e promoção. O runtime atual continua documentado em SPEC-005 / DEC-019.

## Melhoria imediata da experiência de previsões

REQ-006/007/010 → [SPEC-005](specs/arrival-predictions.md) / DES-001/002 → [#75](https://github.com/hidekimaesaka/spbus/issues/75) → AC-MVP-01 / AC-05-04 → TC-MVP-01 (`tests/client.test.tsx`, `tests/refresh.test.tsx`, `e2e/journey.spec.ts`). A interface não promete contagem regressiva baseada em dados desatualizados; não depende da ativação do ETA Engine.

## Programação aproximada e indicador GPS

REQ-006/010/013/015 → [SPEC-005](specs/arrival-predictions.md) / [SPEC-007](specs/vehicle-tracking.md) / DES-001/002 → [#77](https://github.com/hidekimaesaka/spbus/issues/77) (aberta) → AC-05-09 a 12 / TC-05-09 a 12 planejados. HH:mm cinza ainda depende de decisão sobre representação da frequência e critérios próprios; verde animado exige GPS recente associado e depende de #64/#65/#67. Não alterar as referências Penpot sem aprovação.

## Horários do MVP

REQ-006/009/010/013/015 → SPEC-005 / DES-001/002 → [#80](https://github.com/hidekimaesaka/spbus/issues/80) → AC-05-09 a 12 → `tests/schedule.test.ts`, `tests/server.test.ts`, `tests/client.test.tsx` e `e2e/journey.spec.ts`. A #80 consolida as antigas #62–#67 e #77.

## Configuração inicial e favoritas

REQ-011/013/014/015 → SPEC-006 / temas e Roboto Mono no plano MVP → #83 e cenas #82 → AC-06-01 a 05 → TC-06 em `tests/client.test.tsx`, `e2e/onboarding.spec.ts` e `e2e/scenes.spec.ts`. A última linha é sugerida para usuários existentes. As referências anteriores de restauração direta da última linha foram substituídas por esta jornada.

## Comunicados de atualização

REQ-011/013/014/015 → [SPEC-008](specs/update-announcements.md) / DES-001/002 →
[#93](https://github.com/hidekimaesaka/spbus/issues/93) → AC/TC-08-01–04
(`docs/tasks/issue-93-comunicados.md`). Configuração local sem rede,
comunicado desativado por padrão; feedback permanece uma especificação
separada. Contagem agregada de linhas e ranking foram retirados do escopo.

REQ-006/010/013/014/015 → [SPEC-009](specs/prediction-feedback.md) →
[#93](https://github.com/hidekimaesaka/spbus/issues/93) → AC/TC-09-01–05
aplicados e cobertos por testes de contrato, API, componente e E2E. Cosmos Free
Tier com TTL de 30 dias aprovado; implementação local concluída, dependente de
integração/publicação para ativar o endpoint.

## Redesign visual de transporte

REQ-001–015 → SPEC-001–006 / design system → #87 → AC-UI-01 a 04 e AC-06 → `e2e/redesign.spec.ts` (360, 390 e 430 px), `e2e/journey.spec.ts`, `e2e/onboarding.spec.ts` e verificações de acessibilidade. Referências DES-001–003 mantidas; o redesign da implementação foi solicitado pelo responsável.
