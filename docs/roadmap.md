# Roadmap

O [plano aprovado](plan.md) utiliza GitHub Issues e milestones. Complexidade relativa, sem compromisso de prazo. Este roadmap preserva a linha de base das 42 issues de desenvolvimento. O processo de gestão de novas etapas, decisões e conclusão está na seção 5 do plano.

## M1 — Project Foundation

Estrutura, contratos e CI.

| Ref | Issue | Pontos | Bloqueadores |
|---|---|---:|---|
| F01 | Initialize application structure | 2 | — |
| F02 | Configure TypeScript and code quality checks | 2 | F01 |
| F03 | Define shared API contracts | 2 | F01 |
| F04 | Configure continuous integration | 3 | F02 |

## M2 — SPTrans Integration

Validação, autenticação e consulta resiliente.

| Ref | Issue | Pontos | Bloqueadores |
|---|---|---:|---|
| I01 | Validate SPTrans API behavior and data coverage | 3 | — |
| I02 | Implement SPTrans authentication client | 3 | F01, I01 |
| I03 | Implement session renewal and HTTP error handling | 3 | I02 |
| I04 | Implement bus line search endpoint | 3 | I03, F03 |
| I05 | Implement bus stop retrieval and normalization | 3 | I03, F03 |
| I06 | Implement arrival prediction retrieval | 3 | I03, F03 |
| I07 | Implement bounded upstream cache and request deduplication | 3 | I04, I05, I06 |
| I08 | Implement external request limits and retry policy | 3 | I03 |

## M3 — Line Search and Autocomplete

Pesquisa e seleção de sentido.

| Ref | Issue | Pontos | Bloqueadores |
|---|---|---:|---|
| S01 | Build accessible line search input | 2 | F03, U01 |
| S02 | Implement debounced line search | 2 | S01, I04 |
| S03 | Build autocomplete suggestions with destination | 3 | S02 |
| S04 | Implement autocomplete keyboard navigation | 3 | S03 |
| S05 | Handle search loading, empty and error states | 2 | S02 |
| S06 | Implement last selected line persistence | 2 | S03 |

## M4 — Bus Tracking

Paradas, previsões e atualização.

| Ref | Issue | Pontos | Bloqueadores |
|---|---|---:|---|
| T01 | Build selected line and destination summary | 2 | S03, U01 |
| T02 | Build bus stop list with addresses | 3 | I05, U01 |
| T03 | Merge bus stops and arrival predictions | 3 | I05, I06 |
| T04 | Calculate remaining arrival time | 3 | T03 |
| T05 | Handle unavailable arrival predictions | 2 | T03 |
| T06 | Implement periodic arrival prediction refresh | 3 | T03, I07 |
| T07 | Display prediction freshness and recovery actions | 2 | T06 |

## M5 — Geolocation and Nearest Stop

Localização opcional e ponto monitorado mais próximo.

| Ref | Issue | Pontos | Bloqueadores |
|---|---|---:|---|
| G01 | Implement contextual geolocation permission | 3 | U01 |
| G02 | Calculate distance between user and bus stops | 2 | F03 |
| G03 | Determine nearest stop for selected direction | 2 | G01, G02, I05 |
| G04 | Highlight nearest bus stop and arrival time | 3 | G03, T04 |
| G05 | Handle denied and unavailable geolocation | 2 | G01 |

## M6 — UI and Accessibility

Interface responsiva e WCAG 2.2 AA.

| Ref | Issue | Pontos | Bloqueadores |
|---|---|---:|---|
| U01 | Implement design system tokens and base components | 3 | F01 |
| U02 | Implement responsive search and results layouts | 3 | S03, T02 |
| U03 | Implement accessible focus and status announcements | 3 | S04, T07 |
| U04 | Support text scaling and mobile virtual keyboards | 3 | U02 |

## M7 — Testing and Quality Assurance

Validação automatizada e manual.

| Ref | Issue | Pontos | Bloqueadores |
|---|---|---:|---|
| Q01 | Add SPTrans client integration tests | 3 | I08, I07 |
| Q02 | Add line search and persistence unit tests | 2 | S06 |
| Q03 | Add prediction and distance unit tests | 3 | G03, T04 |
| Q04 | Add mobile and desktop end-to-end tests | 5 | G04, U04, G05, S05 |
| Q05 | Validate WCAG 2.2 AA and elderly usability | 3 | U03, Q04 |

## M8 — Deployment and Observability

Publicação segura e operação.

| Ref | Issue | Pontos | Bloqueadores |
|---|---|---:|---|
| D01 | Implement health checks and structured logging | 2 | I03 |
| D02 | Configure secure production deployment | 3 | F04, D01, Q01 |
| D03 | Validate production behavior and operational limits | 3 | D02, Q05 |

Entrega: fundação e validação → busca e resultados → localização e interface → QA → publicação. Integração, design e testes podem avançar em paralelo conforme bloqueadores.

## Evolução de rastreamento por posição — SPEC-007

Solicitada pelo responsável em 27/12/2026 após a [pesquisa](architecture/live-transit-research.md). Base funcional entregue na #58 / DEC-019. Etapas planejadas na milestone Bus Tracking, com resumo, critérios e dependências nativas nas issues.

| Ref | Issue | Bloqueadores |
|---|---|---|
| TRK-001 | [001 — Validar cobertura e frescor das posições da SPTrans](https://github.com/hidekimaesaka/spbus/issues/62) | #58 |
| TRK-002 | [002 — Preservar geometria e vínculos de percurso no catálogo GTFS](https://github.com/hidekimaesaka/spbus/issues/63) | #58 |
| TRK-003 | [003 — Integrar posições recentes e associar veículos ao percurso](https://github.com/hidekimaesaka/spbus/issues/64) | #62, #63 |
| TRK-004 | [004 — Calcular chegadas pela posição do ônibus e integrar ao resumo próximo](https://github.com/hidekimaesaka/spbus/issues/65) | #64, #58 |
| TRK-005 | [005 — Calibrar tempos com histórico operacional por trecho e faixa horária](https://github.com/hidekimaesaka/spbus/issues/66) | #64, #65 |
| TRK-006 | [006 — Validar precisão, usabilidade e publicação do rastreamento aprimorado](https://github.com/hidekimaesaka/spbus/issues/67) | #65, #66, #39/#42 para produção |

Critérios AC-07-01 a AC-07-06 e testes planejados TC-07-01 a TC-07-06 na [SPEC-007](specs/vehicle-tracking.md). Limiar de precisão e decisões de armazenamento serão aprovados nas etapas correspondentes antes da parte dependente.
