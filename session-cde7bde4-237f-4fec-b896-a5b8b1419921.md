# Moovit time display with GPS animation

**Session ID:** ses_d483ff6bdffeht1P1DRge12hjk
**Created:** 12/27/2026, 10:45:45 AM
**Updated:** 12/27/2026, 10:52:09 AM

---

## User

quero usar a mesma que o moovit usa, ele mostra um horario cinzinha e se tiver gps ele coloca a animacao em verde. quero o horario cinzinha pra quando nao temos rastreio.

---

## Assistant

_Thinking:_



**Tool: skill**

**Input:**
```json
{
  "id": "spec-driven-development"
}
```

<skill_content name="spec-driven-development">
# Skill: spec-driven-development

# Spec-Driven Development

## Core principles

- The repository is the source of truth.
- Conversation history is not a project dependency.
- Agents and models must be interchangeable.
- Every task must be independently executable.
- Prefer small, objectively verifiable tasks.
- Never assume undocumented requirements.

## Repository structure

AGENTS.md
docs/
  requirements.md
  architecture.md
  specs/
  tasks/
  adr/

Adapt this structure to existing project conventions.

## Planning

1. Inspect the repository.
2. Clarify requirements with the user.
3. Document functional and non-functional requirements.
4. Define architecture and technical contracts.
5. Document relevant architectural decisions.
6. Decompose implementation into small, ordered tasks.
7. Validate dependencies and acceptance criteria.
8. Obtain user approval before finalizing the plan.

## Task format

Every task must contain:

- Unique identifier and title.
- Status: TODO, IN_PROGRESS, BLOCKED or DONE.
- Objective and context.
- Dependencies.
- Specification references.
- Relevant files and modules.
- Detailed implementation instructions.
- Technical constraints.
- Out-of-scope items.
- Acceptance criteria.
- Required tests.
- Validation commands.
- Progress log.
- Remaining work.
- Definition of done.

## Implementation

1. Read AGENTS.md.
2. Read the assigned task and referenced specifications.
3. Inspect git status and git diff.
4. Verify task dependencies.
5. Set task status to IN_PROGRESS.
6. Implement only the assigned task.
7. Record progress after meaningful implementation steps.
8. Execute required validation commands.
9. Record actual test results.
10. Mark the task DONE only when acceptance criteria are met.

Do not automatically start another task.

## Context recovery

When resuming an interrupted task:

1. Read the task document.
2. Read its progress log and remaining work.
3. Inspect git status and git diff.
4. Inspect relevant implementation files.
5. Reconcile documented progress with actual code.
6. Continue from the first incomplete acceptance criterion.

Never depend on previous conversation history.
Never discard existing changes without authorization.

## GitHub integration

- Use GitHub Issues to track tasks.
- Each issue must reference its task document.
- Avoid duplicating specifications in issues.
- Keep task identifiers consistent.
- Use one branch per task when appropriate.
- Do not commit, push or merge without authorization.

## Efficiency

- Read only relevant files.
- Avoid repeated inspection of unchanged files.
- Avoid unnecessary explanations.
- Do not expand task scope.
- Stop retrying after two unsuccessful attempts.
- Document blockers before stopping.
- Escalate architectural decisions to the planner.

## Review

- Validate implementation against specifications.
- Inspect relevant Git changes.
- Verify acceptance criteria and test evidence.
- Report findings with file and line references.
- Never invent successful validation results.

## Completion

Report:

- Task identifier and status.
- Modified files.
- Acceptance criteria results.
- Tests executed.
- Remaining work and blockers.

Persist all information required for another agent
to continue without access to the current session.

Base directory for this skill: /home/hidekimsk/.agents/skills/spec-driven-development
Relative paths in this skill (e.g., scripts/, reference/) are relative to this base directory.
Note: file list is sampled.

<skill_files>
</skill_files>
</skill_content>

---

## Assistant

**Tool: shell**

**Input:**
```json
{
  "command": "git status --short && gh issue list --state open --limit 30",
  "workdir": "/home/hidekimsk/Projects/spbus"
}
```

67	OPEN	006 — Validar motor por replay, métricas e usabilidade	enhancement, priority: high	2026-12-27T10:43:47Z
66	OPEN	005 — Calibrar segmentos com históricos e trânsito recente	enhancement, priority: high	2026-12-27T10:43:46Z
65	OPEN	004 — Desacoplar motor ETA e compartilhar previsões com proveniência	enhancement, priority: high	2026-12-27T12:36:13Z
64	OPEN	003 — Rastrear veículos com map matching, EWMA e passagens	enhancement, priority: high	2026-12-27T13:09:05Z
63	OPEN	002 — Modelar percursos em eixo linear e preservar geometria GTFS	enhancement, priority: high	2026-12-27T13:01:03Z
62	OPEN	001 — Coletar e preservar histórico operacional confiável	enhancement, priority: high	2026-12-27T13:11:38Z
49	OPEN	Publish to google playstore		2026-12-19T10:36:04Z
42	OPEN	Validate production behavior and operational limits	enhancement, priority: high	2026-12-27T10:22:50Z
39	OPEN	Validate WCAG 2.2 AA and elderly usability	accessibility, enhancement, priority: high	2026-12-27T09:51:22Z


**Tool: grep**

**Input:**
```json
{
  "pattern": "Moovit|rastreio|cinza|previsão|horário",
  "path": "docs",
  "limit": 100
}
```

Found 85 matches
/home/hidekimsk/Projects/spbus/docs/architecture/integration-validation.md:
  Line 5: Amostra planejada: linhas com dois sentidos, circular, código alfanumérico, corredor e fora de corredor. Validar autenticação true/false, cookies/expiração/reautenticação, campos e tipos reais, correspondência cp entre paradas e previsões, destino tp/ts, coordenadas e endereços, ausência/ordem, relógio hr/t/ta e virada de dia. Medir cadência efetiva com consultas espaçadas; confirmar limites publicados ou com fornecedor sem teste agressivo. Registrar fixtures sanitizadas, horário de observação, discrepâncias e impacto nas specs. Se ordenação não comprovada, usar lista alfabética e título Paradas monitoradas. Se cobertura parcial, manter indicação explícita.

  Line 25: N102 retornou uma previsão com hr 02:33, t 02:38 e ta 05:33 UTC, consistente com America/Sao_Paulo. A diferença é cinco minutos. Muitas respostas apresentaram vs vazio, esperado no horário do ensaio. hr mudou de 02:32 para 02:33; a resolução é de minutos, a frequência exata de publicação e quota não foram confirmadas. Não houve teste agressivo de carga. A virada de dia é coberta por fixtures/teste determinístico; ainda não observada ao vivo. Limites iniciais conservadores do ADR-0003 mantidos e revisáveis conforme observabilidade real.


/home/hidekimsk/Projects/spbus/docs/architecture/deployment.md:
  Line 115: Smoke no Chromium mobile emulado acessando a origem HTTPS real: busca 175T, seleção do destino Jabaquara, lista carregada, localização emulada no ponto e destaque “Ponto monitorado mais próximo”, distância menor que 10 m, sem overflow horizontal. Não houve previsão de veículo naquele horário; estado Sem previsão no momento apresentado. O APK assinado foi publicado na [release v0.1.0-pilot](https://github.com/hidekimaesaka/spbus/releases/tag/v0.1.0-pilot). A validação em telefone físico e com participante depende da sessão de teste do responsável.

  Line 136: | Repetição | 200 | 122 ms | mesmo horário de geração, stale false |

  Line 138: Azure Monitor retornou, nos três intervalos horários iniciados às 07:00–09:00 UTC, 39 requisições no total, 7,664 segundos de CPU e médias de memória entre 69,6 e 70,9 MiB. Amostra de baixo tráfego; os limites de taxa/timeout foram verificados via Vitest (TC-OPS-01/02), sem carga agressiva no piloto. O SKU gratuito foi confirmado; não foi realizada apuração de faturamento.


/home/hidekimsk/Projects/spbus/docs/plan.md:
  Line 7: Entregar uma aplicação web responsiva e acessível para consultar a chegada dos ônibus de São Paulo, voltada principalmente a pessoas idosas. A jornada principal deve exigir a digitação do código da linha, seleção do sentido e leitura da previsão em minutos no ponto monitorado mais próximo.


/home/hidekimsk/Projects/spbus/docs/architecture/overview.md:
  Line 19: DEC-020 orienta preservar o monólito e separar coleta, arquivo operacional, geoprocessamento, rastreamento, estatísticas, previsão e avaliação. A coleta histórica confiável é a primeira entrega, seguida por geometria, estado por veículo, motor compartilhado e calibração. O [plano do motor](eta-engine.md), o [ADR-0007 proposto](adr/0007-eta-engine-and-observation-history.md) e a [SPEC-007](../specs/vehicle-tracking.md) registram inventário do código, contratos, hipóteses e decisões pendentes. A arquitetura descrita acima representa o runtime atual.


/home/hidekimsk/Projects/spbus/docs/testing/validation-mvp.md:
  Line 8: | Playwright Chromium desktop | Busca, destino, previsão, localização, persistência, negação, falha, retry, navegação por teclado e reflow |

  Line 31: 2. Identificar o tempo até a chegada e distinguir número da linha, minutos e horário.

  Line 33: 4. Interpretar mensagem de previsão indisponível e recuperar uma falha de consulta.

  Line 46: DEC-019 / #58 acrescenta referência GTFS por segmento e fallback de 60 s/trecho, com expiração de referência aos cinco minutos. Unidade e integração cobrem origem/prioridade, idade, horários passados, perfis ausentes/inválidos, snapshots legados e ocorrências circulares ambíguas. Importador é testado com ZIPs sintéticos e preserva sequência, perfis temporais e fallback de dados ausentes. E2E cobre resumo próximo antes da lista, cálculo a partir de uma âncora, resposta vazia, expiração e retorno da ETA oficial, com axe nos dois viewports. Inspeção visual mobile com dados simulados confirmou nome, minutos, horário e origem visíveis no primeiro resumo e detalhes expansíveis abaixo.

  Line 48: A pesquisa sobre Google Maps/Moovit e o ensaio pontual autenticado de posições estão em architecture/live-transit-research.md. Não foi medida precisão de chegada em campo. A validação humana e calibração permanecem no acompanhamento da #39 e nas limitações de SPEC-005.


/home/hidekimsk/Projects/spbus/docs/architecture/data-flow.md:
  Line 19: `sequence` preserva ocorrências na ordem do itinerário e `travelSeconds` contém segundos acumulados desde a primeira parada, quando comprovados pelo GTFS. Estimativas calculadas e a última referência de previsão ficam em memória no navegador da consulta ativa; não alteram o contrato Olho Vivo. A idade original da referência governa expiração conforme SPEC-005.


/home/hidekimsk/Projects/spbus/docs/product/user-journeys.md:
  Line 4: Abrir → digitar código → selecionar sugestão com destino → ver linha, previsão e paradas. A ação “Encontrar ponto mais próximo” solicita localização. Com permissão, o resumo mostra o ponto, minutos, endereço e distância.

  Line 10: Sem localização, listar as paradas e oferecer a ação contextual. Sem resultados de busca, manter a entrada editável. Sem previsão, mostrar o estado individual. Em falha de rede, manter dados válidos com indicação temporal e oferecer nova tentativa. Sem paradas monitoradas, informar explicitamente a restrição.


/home/hidekimsk/Projects/spbus/docs/architecture/live-transit-research.md:
  Line 1: # Pesquisa sobre previsões de ônibus em Google Maps, Moovit e SPTrans

  Line 5: **A explicação mais sustentada é a combinação de fontes oficiais, modelos próprios e horários programados apresentados em uma experiência contínua.** Não foi encontrada comprovação pública de que Google ou Moovit tenham, em São Paulo, uma API privada com previsão confiável para todos os pontos. Tampouco foi encontrada uma medição que sustente cobertura ao vivo “quase sempre” para todas as linhas.

  Line 9: O Google recebe dados das operadoras em GTFS estático e GTFS Realtime. O feed em tempo real complementa cadastro e programação com atualizações de viagens, posições e alertas. Isso permite aproveitar a capacidade de previsão da própria operadora, quando disponível. [Google Transit Partners](https://support.google.com/transitpartners/answer/2529130?hl=en), [Google Developers](https://developers.google.com/transit/gtfs-realtime)

  Line 11: Para localidades sem previsão oficial adequada, o Google publicou em 2019 um modelo que combina trânsito de automóveis, percursos, paradas e contexto geográfico/temporal. O treinamento usa trajetórias de ônibus fornecidas pelas operadoras e, adicionalmente, inferências anonimizadas de viagens. O modelo inclui efeitos de paradas, aceleração, conversões e faixas especiais, distinguindo a dinâmica do ônibus. A publicação demonstra capacidade técnica, mas não documenta o algoritmo exato ou a cobertura de cada linha paulistana em 2026. [Google Research, 27/06/2019](https://research.google/blog/predicting-bus-delays-with-machine-learning/)

  Line 13: O artigo BusTr, de 2020, descreve a previsão de atrasos e tempos de viagem a partir do trânsito nas vias, inclusive em sistemas sem rastreamento oficial em tempo real. Sua métrica experimental de melhora de 30% em MAPE é relativa ao baseline do estudo. Ela não comprova erro absoluto de poucos segundos nem precisão garantida em São Paulo. [BusTr, KDD 2020](https://arxiv.org/abs/2007.00882)

  Line 15: A equipe de tempo real do Moovit descreve duas entradas possíveis. Uma operadora pode entregar a ETA pronta, ou pode fornecer a posição geográfica do veículo, sobre a qual o Moovit calcula ETAs próprias para as próximas paradas. O relato distingue essas integrações e reconhece dificuldades de trânsito, eventos e qualidade de dados. [Entrevista técnica oficial do Moovit](https://updates.moovit.com/interview-with-real-time-team-leader/)

  Line 17: O produto TimePro exemplifica a segunda abordagem. A localização pode vir de um aplicativo instalado para o motorista, e o cálculo incorpora históricos de deslocamento e padrões de trânsito. Isso comprova que o fornecedor possui uma plataforma para produzir previsões próprias, mas não comprova implantação do TimePro na frota SPTrans. [Moovit TimePro](https://moovit.com/blog/timepro-real-time/)

  Line 19: A ajuda do Moovit também informa que combina GPS dos veículos com padrões históricos de trânsito e permite acompanhar a posição no mapa ou na sequência de paradas. A existência dessa camada explica tecnicamente como é possível oferecer ETA em um ponto que não veio pronto em uma API de previsão por parada. [Moovit, acompanhamento da linha](https://support.moovitapp.com/hc/en-us/articles/360022088519-Ver-5-36-Track-Your-Line-on-the-Map)

  Line 21: O crowdsourcing contribui para cadastro, qualidade e informações de uso. Uma publicação corporativa de 2017 descreve a combinação de dados públicos, dados anônimos de usuários e editores locais. Isso não estabelece que celulares de passageiros sejam o mecanismo predominante para confirmar a próxima chegada em São Paulo. [Moovit, Smart Transit Suite](https://moovit.com/blog/moovit-launches-urban-mobility-data-and-analytics-tools/)

  Line 25: Google Maps declara que algumas estações mostram partidas em tempo real e outras mostram a programação. Sua ajuda distingue atualizações ao vivo por cores e identifica em preto os horários sem atualização ao vivo. Uma partida exibida na tela pode continuar disponível mesmo quando falta confirmação recente do ônibus. [Ajuda do Google Maps](https://support.google.com/maps/answer/6142130?co=GENIE.Platform%3DAndroid&hl=en)

  Line 27: O Moovit faz distinção equivalente entre programação e previsão ao vivo. A programação pode vir da operadora, de fontes públicas e de colaboradores. A previsão em tempo real depende de dados GPS de fontes oficiais e pode variar em precisão. A existência de um horário, portanto, precisa ser interpretada junto com sua origem e atualização. [Moovit, horários estáticos e em tempo real](https://updates.moovit.com/real-time-and-static-schedules/)

  Line 35: A ata da Câmara Temática de Transporte Público de **19/08/2026** oferece três evidências relevantes. Na página impressa 4, a SPTrans afirma que Google, Moovit e outros aplicativos utilizam seus dados. Na página 15, um participante relata confusão entre partida programada e confirmada no Maps e descreve “ônibus fantasma”, incluindo suspeitas de retorno à garagem. Na página 25, a SPTrans informa que publicava GTFS estático e trabalhava para disponibilizar GTFS em tempo real. Esses últimos relatos são registros de reunião, não auditoria de precisão dos apps. A declaração de agosto também não demonstra o estado do projeto em dezembro. A pesquisa não localizou um endpoint público atual de GTFS-RT SPTrans com acesso e cobertura comprovados. [Ata oficial, 19/08/2026](https://prefeitura.sp.gov.br/documents/d/mobilidade/reuniao-da-camara-tematica-do-transporte-publico_19_08_2026-pdf)

  Line 37: Uma matéria de 2013 registra a integração do Moovit ao GPS da SPTrans e reproduz declaração da SPTrans sobre disponibilizar esses dados aos interessados. Serve como evidência histórica da integração, sem esclarecer arquitetura ou contratos atuais. [Mobile Time, 25/11/2013](https://www.mobiletime.com.br/noticias/25/11/2013/moovit-se-integra-ao-gps-dos-onibus-de-sao-paulo/)

  Line 41: A implementação atual normaliza as ETAs e guarda `vehicleId` e `arrivalAt`, mas descarta as posições e o `ta` presentes em cada veículo do retorno de previsão. O projeto também ainda não usa `/Posicao/Linha`. São duas oportunidades técnicas a avaliar antes de buscar outro fornecedor. A documentação local `docs/architecture/integration-validation.md` já registra cobertura variável de `/Previsao/Linha`, inclusive catálogo vazio em alguns sentidos.

  Line 45: Essa uniformidade é um sinal de que os tempos devem ser tratados como referência programada/modelada. O arquivo por si só não permite afirmar se foram produzidos por medição, interpolação ou outra regra interna da SPTrans. Os horários podem servir como baseline de duração relativa por segmento, depois de validação. Eles não comprovam trânsito atual. Uma simples troca automática do fallback aprovado de 60 segundos por esses tempos requer decisão de produto e verificação empírica.

  Line 47: `frequencies.txt` define intervalos por faixa horária e não contém `exact_times`. Pela especificação, a ausência desse campo representa serviço baseado em frequência, e os horários de `stop_times` servem para indicar deslocamentos relativos. Não se deve interpretar, por exemplo, o início de viagem-modelo às 16h como a única partida real do dia. `calendar.txt` da amostra contém serviço USD ativo todos os dias até 01/07/2027, outro aspecto a confrontar com a operação local. [Referência GTFS, frequencies e stop_times](https://gtfs.org/documentation/schedule/reference/)

  Line 56: | 2 | Medir `/Posicao/Linha` nas mesmas linhas e horários da consulta de ETA | Quantidade de veículos, idade de `ta`, continuidade e correspondência de sentido | Baixo a médio |

  Line 64: Para históricos, vale persistir estatísticas agregadas de deslocamento dos ônibus por trecho e faixa horária, acompanhadas de quantidade de amostras, dispersão e data de atualização. A primeira versão pode usar medianas, com fallback quando a amostra for pequena. Essa proposta não depende da localização dos usuários. O benefício deve ser demonstrado pela comparação com os baselines atuais, incluindo horários de pico e fim de operação.

  Line 72: Moovit oferece APIs documentadas para chegadas de linha, de parada e feeds GTFS-RT. A documentação exige credenciais licenciadas e referência a um gerente de conta. Também impõe diretrizes de cache. Não foi encontrado preço público verificável ou garantia de cobertura para todos os pontos paulistanos. É uma opção para avaliação comercial, caso o responsável autorize essa frente. [Moovit Public Transit APIs](https://api-docs.moovit.com/api-docs/5.1/MoovitPublicTransitAPIs.html)

  Line 74: Google Routes API oferece itinerários de transporte e horários de chegada/partida. Isso não equivale a um feed de todos os veículos e todas as ETAs utilizadas pelo aplicativo Maps. É necessário testar o caso exato e validar custos/termos antes de adotar. A documentação de trânsito também não permite ao cliente controlar livremente a inclusão de trânsito como nos trajetos de automóvel. [Google Routes, transit route](https://developers.google.com/maps/documentation/routes/transit-route)

  Line 82: Depois, coletar passagens observadas em um conjunto pequeno de paradas para comparar ETA oficial, 60 s por trecho, tempo relativo GTFS e posição mais modelo de trechos. Avaliar erro absoluto mediano, percentil 90, percentual de cobertura e casos em que a previsão desaparece ou promete um ônibus que não passa. Uma ETA oficial posterior pode ser usada como comparação auxiliar, mas não substitui a observação da chegada real. Esses resultados permitem escolher a evolução com base em benefício mensurado.


/home/hidekimsk/Projects/spbus/docs/architecture/adr/0003-sptrans-session-and-cache.md:
  Line 4: Contexto: token e estado de sessão externos, limites não confirmados. Alternativas: chamadas por usuário aumentam volume; Redis adiciona operação; cache em memória único é suficiente para MVP. Decisão: token de ambiente, sessão server-side confirmada em I01, autenticação concorrente coalescida e uma reautenticação em expiração comprovada. Cache de busca 10 min, paradas 24 h, previsões 20 s; polling 30 s enquanto visível, refresh ao voltar se expirado. Debounce 350 ms. Timeout 8 s, até uma retentativa transitória com jitter e backoff progressivo até 120 s; respeitar Retry-After. Limites locais iniciais: 60 chamadas/min por IP, máximo 5 upstream simultâneas e 120/min globais, configuráveis conforme I01. Cache LRU limitado a 1000 entradas por tipo; coalescer por chave. Após 90 s marcar dado antigo, após 5 min suspender contagem. Se falhar, preservar dado conhecido e horário original. Consequência: reinício perde cache/sessão; revisar limites e frescor após ensaio.


/home/hidekimsk/Projects/spbus/docs/product/requirements.md:
  Line 10: | REQ-006 | Minutos e horário previsto | SPEC-005 |


/home/hidekimsk/Projects/spbus/docs/product/vision.md:
  Line 7: Pesquisa de linha por código, escolha do destino, paradas do sentido, previsão, localização opcional e restauração da última linha. O MVP utiliza o GTFS para paradas cadastradas e o Olho Vivo para previsões. Quando faltar correspondência segura do sentido, a cobertura é limitada aos pontos monitorados.

  Line 9: Fora do escopo: cadastro, login, perfis, menus complexos, onboarding obrigatório, mapas, horários calculados por modelos próprios e planejamento de viagens.


/home/hidekimsk/Projects/spbus/docs/testing/test-strategy.md:
  Line 5: Cobrir timeout, retry, cache/deduplicação concorrente, recuperação, atualização antiga, zoom/reflow, teclado virtual, leitor de tela, foco e toque. Validação manual com pessoas idosas: localizar próxima chegada, selecionar destino, entender falta de previsão e recuperar erro, registrar sucesso sem assistência e problemas. WCAG AA requer revisão manual além de axe.


/home/hidekimsk/Projects/spbus/docs/architecture/adr/0007-eta-engine-and-observation-history.md:
  Line 7: A base DEC-019 estima horários no navegador a partir de uma ETA oficial recente e tempos GTFS/fixos. O backend tem cliente SPTrans, cache e limites reutilizáveis. A ausência de observações persistidas e de versões reproduzíveis limita calibração e comparação. A prioridade recebida é acumular histórico confiável antes de depender de modelos sofisticados.

  Line 11: Evoluir o monólito por módulos de coleta, arquivo, geometria, rastreamento, segmentos, estatísticas, previsão e avaliação. Tempo e estado são entradas explícitas do motor. Compartilhar ETAs por sentido entre usuários. Preservar a seleção de ponto próximo no navegador e os contratos antigos durante a migração.


/home/hidekimsk/Projects/spbus/docs/architecture/adr/0002-transit-data-sources.md:
  Line 4: Contexto: Olho Vivo documenta cobertura de paradas em corredores. Alternativas: Olho Vivo simples, GTFS para ampliar catálogo com associação a validar, ETA própria exigindo modelagem e precisão comprovada. Decisão: somente Olho Vivo no MVP, indicação “Ponto monitorado mais próximo”, lista de paradas monitoradas e ausência de previsão explícita. Consequência: cobertura parcial; não inferir trajetos/ETA; investigar GTFS futuramente mediante novo escopo.

  Line 6: Em 19/12/2026, a complementação cadastral por GTFS foi aprovada na issue #47 e registrada no [ADR-0006](0006-gtfs-stop-catalog.md). O escopo de previsão e cobertura continua definido pelo Olho Vivo.

  Line 8: A DEC-015 (#28) amplia a cobertura cadastral para todas as paradas do sentido identificadas no GTFS, preservando o Olho Vivo como fonte de previsão e a cobertura monitorada como alternativa. Ver ADR-0006 e SPEC-003/004.


/home/hidekimsk/Projects/spbus/docs/design/design-system.md:
  Line 19: Foco com contorno azul de 3 px e afastamento de 5 px. Resumo e linha do ponto próximo recebem borda azul e rótulo textual. Falhas de busca, localização e previsão usam vermelho e mensagem de recuperação. Estados desabilitados usam texto secundário sobre fundo claro. Contraste deve cumprir WCAG AA nos estados padrão, selecionado e de falha.

  Line 23: Mobile: código e destino, resumo do ponto mais próximo do sentido (rótulo de cobertura monitorada no fallback), minutos, endereço/distância, horário, atualização e demais paradas. DEC-019 / #58 adota coluna única em mobile e desktop, com largura máxima de 44rem. Código e sentido compactos, ponto próximo e próxima chegada no topo; detalhes de localização expansíveis e demais pontos abaixo por rolagem. O DOM mantém a ordem lógica. Texto longo quebra linha sem truncamento de informação essencial. Lista de paradas simples, trajetória vertical apenas se ordenada. Ações com rótulo explícito, foco em alto contraste, indicador de estado textual. Consulte [revisão](design-review.md) e [acessibilidade](accessibility.md).


/home/hidekimsk/Projects/spbus/docs/design/design-review.md:
  Line 11: As imagens apresentam preto, branco, cinza, texto sem serifa, separadores, trajetória vertical e destaque invertido. Dimensões CSS, famílias, contraste exato, áreas de toque, comportamento responsivo e interações não são verificáveis a partir de raster.

  Line 20: | Caixa alta e cinza pequenos | Capitalização normal e tamanho/contraste verificáveis |

  Line 26: Estados pendentes: loading pesquisa/previsão, vazio, falha de conexão, dados antigos, ausência de parada/endereço/previsão, permissão não solicitada/negada, localização imprecisa, foco e seleção. Ver specs para cópia e comportamento. Referências preservadas sem alterações.


/home/hidekimsk/Projects/spbus/docs/architecture/adr/0006-gtfs-stop-catalog.md:
  Line 8: Decisão: manter Olho Vivo para previsões e seleção do conjunto de paradas monitoradas. Usar snapshot compacto dos campos stop_id, stop_name, stop_lat, stop_lon do GTFS oficial para preencher nome ausente e endereço/descrição de localização. Complementar apenas correspondência exata de ID com coordenadas válidas a até 50 m, excluindo duplicidades conflitantes. Dados cadastrais existentes do Olho Vivo têm precedência; não alterar coordenadas, horários, sentidos ou quantidade de paradas monitoradas, nem inferir logradouros a partir de coordenadas. Quando o nome e endereço são idênticos, exibir uma vez na lista.

  Line 16: Em 19/12/2026 o responsável confirmou que o destaque deve identificar a parada física mais próxima que atende à linha e ao sentido escolhidos, mesmo sem previsão. A amostra 175T-10 Jabaquara tinha 57 paradas GTFS e 20 Olho Vivo; Santana tinha 51 e 17, respectivamente. Todos os IDs monitorados da amostra pertencem ao cadastro do sentido. Esta decisão amplia o conjunto de candidatos anteriormente limitado na DEC-014.


/home/hidekimsk/Projects/spbus/docs/architecture/eta-engine.md:
  Line 12: | `src/server/app.ts` | Busca/paradas/previsões sob demanda, cache de previsão de 20 s e coalescência | Coleta por sentido configurado e serviço de ETA compartilhado entre usuários |

  Line 13: | `src/server/normalization.ts` | Preserva veículo/horário da ETA, descarta `vs.py`, `vs.px` e `vs.ta` | Capturar posição e instante do veículo antes dessa redução, com contrato próprio |

  Line 14: | `src/shared/contracts.ts` | `Arrival` contém veículo e horário, resposta possui geração/recebimento/frescor globais | Proveniência e qualidade por previsão, ocorrência da parada e versão do modelo |

  Line 59: Módulos propostos em `src/server/eta/` abrangem coleta, observações, geometria, rastreamento, segmentos, estatísticas, previsão, replay e avaliação. Criar cada módulo quando sua etapa começar. Reutilizar `SptransClient`, `Cache`, validação de coordenadas e os testes atuais. O baseline puro pode migrar para `src/shared/eta/` mantendo uma exportação compatível para os chamadores atuais.

  Line 80: | ETA oficial | responseId, vehicleId, stopId, horário de origem, arrivalAt interpretado, generatedAt, receivedAt e versão do normalizador | Baseline e correção independente |

  Line 86: Todos os timestamps persistidos incluem data e UTC. O fuso America/Sao_Paulo e o dia de serviço são usados para agrupamentos. Há horários GTFS acima de 24h, captura atrasada e possibilidade de relógio inconsistente, cobertos pelos testes.

  Line 170: Cada previsão carrega `source`, `emittedAt`, `evidenceAt`, idade, `modelVersion`, `snapshotHash`, `confidence` e `reasonCodes`. Confiança inicial é uma categoria ordinal com regras verificáveis sobre frescor, associação, cobertura de segmentos e amostra. Uma categoria alta ainda depende de validação de calibração para ser expressa como probabilidade.

  Line 178: Usar o mesmo módulo de transição e previsão em execução e replay. Registrar forecast por veículo/sessão/ocorrência e emissão, junto da opção de próxima chegada da linha. Definir o alinhamento com a passagem real para medir também seleção de veículo e ônibus previstos que não passam. Separar treino/calibração e teste por datas e viagens, em blocos temporais. Cada previsão usa histórico estritamente anterior à sua emissão.

  Line 182: Para `e = horário_previsto − horário_observado`, MAE é a média de `|e|`, RMSE é a raiz da média de `e²`, P90 é o percentil 90 de `|e|` e viés é a média de `e`. Viés negativo indica antecipação. Publicar também número de eventos, horizonte, linha/sentido, tipo de dia, faixa horária, perda de captura e proporção de casos elegíveis com previsão. Agregar por passagem/horizonte para que polling frequente não dê peso desproporcional a uma viagem.

  Line 197: As etapas 001 e 002 podem avançar em paralelo. A captura de origem na 001 precede passagens e aprendizado. O replay mínimo nasce na 001 e ganha previsão/avaliação nas 004/006. A etapa 005 depende das passagens da 003 e pode produzir estatísticas enquanto a 004 evolui. O modo de observação calcula e registra o motor candidato preservando a experiência publicada até o gate de promoção.


/home/hidekimsk/Projects/spbus/docs/specs/vehicle-tracking.md:
  Line 7: REQ-004/006/007/009/010/013/014/015. A base DEC-019 / #58 já combina ETA oficial, referência recente e tempos relativos GTFS, com último fallback de 60 s/trecho. A evolução usa posição oficial fresca do veículo, associação ao percurso do sentido e progresso observado para produzir ETAs onde a API por parada não fornece horários. A [pesquisa](../architecture/live-transit-research.md) reúne fontes Google/Moovit/SPTrans, limitações e ensaio preliminar.

  Line 19: TRK-002 produz `sptrans-patterns-<SHA256 do ZIP>-<SHA256 do arquivo>.json.gz` ao lado do catálogo schema 5. O loader confere os hashes, aceita o nome legado baseado apenas no ZIP e trata ausência ou incompatibilidade como geometria indisponível, preservando o catálogo de paradas legado. Cada ocorrência conserva `stopSequence`, horários e distância GTFS bruta; a projeção métrica pode ser nula quando a geometria é ambígua ou distante. Exceções de serviço são preservadas. Distâncias brutas sem unidade comprovada não substituem o eixo em metros. O ZIP de origem desse snapshot foi preservado no arquivo operacional da TRK-001.

  Line 32: | AC-07-04 | Calcular ETA pura e compartilhada no backend com modo de observação, proveniência/confiança por previsão, registro e replay, preservando fallback e resumo próximo | TRK-004 / TC-07-04 |


/home/hidekimsk/Projects/spbus/docs/specs/arrival-predictions.md:
  Line 7: Mostrar minutos confiáveis e horário absoluto por parada.

  Line 10: Normalizar hr e t em America/Sao_Paulo usando data de recebimento e referência mais próxima; rollover permitido quando referência perto da meia-noite e t plausivelmente no dia seguinte (janela máxima inicial 180 min, validar I01). Descartar timestamps inválidos ou passados, evitar transformar atraso em previsão de 24h. Ordenar chegadas válidas e mostrar primeira; minutos teto da diferença com relógio atual; até 60 s exibir Menos de 1 min, chegada na hora Agora. Atualizar contagem a cada minuto sem nova consulta. Polling e frescor no ADR-0003. Horário absoluto HH:mm. Referência hr é distinta de fetchedAt; não apresentar atualização nova se hr continua antigo.

  Line 13: Sem movimentar foco/scroll; sem anúncio repetido de temporizador; erro e envelhecimento explícitos; horários e minutos prioritários conforme design system. Aplicam-se [acessibilidade](../design/accessibility.md), [contratos](../architecture/data-flow.md) e estratégia de testes.

  Line 19: Sem veículos/ETA válido: Sem previsão no momento. Falha: preservar dado conhecido e informar última atualização; após 90 s da referência ou quando a resposta for marcada como stale, suspender contagem e manter horário rotulado como desatualizado. Ocultar aba suspende polling; retornar verifica frescor.

  Line 22: Virada de dia, relógio inválido, resposta idêntica, horário passado, lista vazia, recarga concorrente, troca de linha, falha de rede.

  Line 29: | AC-05-02 | parada sem previsão | renderizar | Sem previsão no momento |

  Line 32: | AC-05-05 | previsão às 00:03 com referência 23:59 | normalizar | ETA de quatro minutos sem atraso de 24h |

  Line 41: I01 confirmou exemplo hr/t em horário local e ta UTC. Janela inicial de 180 minutos mantida; cadência exata e virada de dia ao vivo ainda não confirmadas. Fixtures cobrem virada de dia.

  Line 45: O responsável autorizou ETA própria complementar em 27/12/2026. Prioridade por parada para a primeira chegada válida do Olho Vivo. Quando ausente, calcular a partir de ao menos uma previsão oficial do mesmo sentido, capturada há menos de cinco minutos, e sequência GTFS inequívoca. Usar diferença dos tempos relativos programados GTFS. Se o perfil temporal estiver ausente ou inválido, usar 60 segundos por trecho, aprovado pelo responsável. Os tempos GTFS são programação e não medições de trânsito. Para cada veículo, usar a âncora mais próxima na sequência e apresentar a menor chegada futura calculada. Resultados passados ou além da janela de 180 minutos da referência são descartados.

  Line 49: Exibir junto do tempo “Estimativa calculada · tempo programado” ou “Estimativa calculada · 1 min por parada”. Evitar afirmar ausência de GPS a partir da ausência de ETA. Nenhuma posição do usuário ou previsão é salva em disco nesta entrega.


/home/hidekimsk/Projects/spbus/docs/specs/nearest-stop.md:
  Line 10: A primeira ação Encontrar ponto mais próximo usa getCurrentPosition após seleção; timeout 10 s, maximumAge 0 s e precisão alta se disponível. Validar lat [-90,90], lon [-180,180]; Haversine R=6371 km. Menor distância entre todas as paradas cadastradas no GTFS do sentido selecionado, complementadas por paradas retornadas nas previsões Olho Vivo; empate por ID lexical; sem previsão continua elegível. Mostrar distância aproximada em metros arredondados a 10 m abaixo de 1 km; quilômetros com uma casa decimal acima. Abaixo de 10 m exibir Menos de 10 m. Precisão superior a 100 m: informar localização aproximada.

  Line 22: Empates, ponto sem previsão, usuário distante, coordenadas nulas ou inválidas, troca de linha durante solicitação.

  Line 30: | AC-04-03 | parada mais próxima sem ETA | calcular | destaque com estimativa identificada quando SPEC-005 permitir, ou Sem previsão no momento |

  Line 42: DEC-019 / #58 prioriza nome, minutos e horário no resumo do ponto próximo. Distância e ação de atualizar localização ficam em detalhes expansíveis, mantendo aviso de falha/precisão visível. A seleção do ponto continua independente de ter ETA.


/home/hidekimsk/Projects/spbus/docs/specs/route-tracking.md:
  Line 10: Carregar paradas GTFS do código e destino selecionados e previsões Olho Vivo em paralelo; em linha circular com percurso GTFS fechado, único e extremos validados pelo nome da rota, aceitar também o outro extremo e identificar itinerário circular completo; se não houver correspondência única e completa, consultar catálogo Olho Vivo e explicitar cobertura parcial; associar por cp; manter paradas sem previsão, incluir parada prevista ausente do catálogo com campos conhecidos e sem inventar endereço; deduplicar por cp. Usar sequência GTFS quando todas as viagens do código/sentido/destino possuem a mesma sequência. Em cobertura legada ou ambígua, ordenar alfabeticamente por nome e id. Nome da lista Paradas da linha quando GTFS identificado, Paradas monitoradas no fallback; usar trajetória vertical somente se ordem comprovada. Endereço indisponível com fallback de nome.

  Line 16: Selecionar → resumo de código/destino → loading → lista de paradas e previsão individual.

  Line 19: Sem catálogo e sem previsão: Não encontramos paradas cadastradas ou monitoradas para esta linha (apenas se respostas válidas vazias). Falha parcial: mostrar dados disponíveis e aviso. Erro inicial: Tentar novamente.

  Line 22: Parada sem endereço, coordenada inválida, duplicado, ausência de previsão, catálogo e previsão divergentes, linha circular.

  Line 47: O resultado mantém código e sentido compactos como contexto. O ponto próximo, nome da parada, tempo em minutos e horário da próxima chegada precedem a lista de outras paradas, em coluna única também no desktop. Localização e distância ficam em detalhes expansíveis após o resumo. Sem localização autorizada, a ação contextual continua disponível e a lista permanece acessível. Mensagens de falha/precisão ficam visíveis e anunciadas. O foco inicial permanece no título da linha e polling preserva foco/rolagem.


**Tool: read**

**Input:**
```json
{
  "path": "README.md"
}
```

Read file README.md, lines 1-486
1: # spbus
2: 
3: Aplicação web responsiva para consultar a chegada dos ônibus de São Paulo, com foco na acessibilidade e na autonomia de pessoas idosas. O spbus usa a API Olho Vivo da SPTrans para apresentar as previsões de chegada das linhas e identificar o ponto monitorado mais próximo do usuário.
4: 
5: **Situação atual:** jornada funcional do MVP implementada e piloto HTTPS publicado no Azure App Service F1 Free. APK Android assinado disponível para validação com usuário. Testes unitários, integração e navegador passaram; validação humana e gate de produção permanecem abertos.
6: 
7: [**Abrir piloto web**](https://spbus-hidekimsk.azurewebsites.net/) · [**Baixar APK Android**](https://github.com/hidekimaesaka/spbus/releases/download/v0.1.0-pilot/spbus.apk) · [Release](https://github.com/hidekimaesaka/spbus/releases/tag/v0.1.0-pilot)
8: 
9: [Plano de desenvolvimento](docs/plan.md) · [Roadmap](docs/roadmap.md) · [Issues](https://github.com/hidekimaesaka/spbus/issues) · [Milestones](https://github.com/hidekimaesaka/spbus/milestones) · [Penpot](https://design.penpot.app/?screen=workspace&team-id=abd6e11f-0a53-80b6-8009-1e528f244652&file-id=abd6e11f-0a53-80b6-8009-1e541f48d754&page-id=abd6e11f-0a53-80b6-8009-1e541f48d755)
10: 
11: ## Telas do aplicativo
12: 
13: ### Celular
14: 
15: | Pesquisa da linha | Seleção do sentido | Previsões e ponto mais próximo |
16: | :---: | :---: | :---: |
17: | <img src="docs/screenshots/pesquisa-mobile.png" alt="Tela de pesquisa com campo para o número da linha e botão Pesquisar" width="240"> | <img src="docs/screenshots/sugestoes-mobile.png" alt="Sugestões da linha 175T-10 nos sentidos Metrô Jabaquara e Metrô Santana" width="240"> | <img src="docs/screenshots/resultado-mobile.png" alt="Resultado da linha com ponto mais próximo em destaque, previsão de seis minutos e lista de paradas" width="240"> |
18: 
19: ### Computador
20: 
21: ![Resultado no desktop, com resumo do ponto mais próximo à esquerda e lista de paradas e previsões à direita](docs/screenshots/resultado-desktop.png)
22: 
23: Capturas anteriores às revisões de paleta e hierarquia DEC-018/019, com dados, previsões de chegada e localização de demonstração.
24: 
25: ## Sumário
26: 
27: - [Telas do aplicativo](#telas-do-aplicativo)
28: - [Objetivo e escopo](#objetivo-e-escopo)
29: - [Experiência do usuário](#experiência-do-usuário)
30: - [Requisitos funcionais](#requisitos-funcionais)
31: - [Design e acessibilidade](#design-e-acessibilidade)
32: - [Arquitetura](#arquitetura)
33: - [Integração com a SPTrans](#integração-com-a-sptrans)
34: - [Atualização e resiliência](#atualização-e-resiliência)
35: - [Geolocalização e privacidade](#geolocalização-e-privacidade)
36: - [Organização do repositório](#organização-do-repositório)
37: - [Especificações e documentação](#especificações-e-documentação)
38: - [Plano de desenvolvimento](#plano-de-desenvolvimento)
39: - [Como contribuir](#como-contribuir)
40: - [Testes e critérios de qualidade](#testes-e-critérios-de-qualidade)
41: - [Deployment e observabilidade](#deployment-e-observabilidade)
42: - [Referências](#referências)
43: 
44: ## Objetivo e escopo
45: 
46: A principal necessidade é responder rapidamente à pergunta **quanto tempo falta para meu ônibus chegar ao ponto mais próximo?**
47: 
48: O público prioritário são pessoas idosas, que devem conseguir fazer a consulta sem assistência, com uma interface de alto contraste, textos legíveis, poucas ações e informação direta. A aplicação funciona em navegadores mobile e desktop, em português brasileiro.
49: 
50: O MVP contempla a pesquisa por código completo ou parcial, escolha do sentido, lista de paradas do sentido, endereços disponíveis, previsões de chegada, localização opcional, distância aproximada e restauração da última linha selecionada.
51: 
52: Login, cadastro, perfis, menus complexos, onboarding obrigatório, mapas, roteamento a pé, e planejamento de viagens estão fora do escopo inicial. A DEC-019 aprova estimativas complementares identificadas, conforme SPEC-005.
53: 
54: O GTFS oficial fornece as paradas físicas do sentido escolhido quando código e destino têm correspondência inequívoca. O Olho Vivo fornece previsões, restritas aos pontos monitorados, e complementa a lista com pontos previstos. Ausência de correspondência GTFS implica cobertura parcial explícita, com o rótulo “Ponto monitorado mais próximo”. Consulte [ADR-0006](docs/architecture/adr/0006-gtfs-stop-catalog.md).
55: 
56: Documentos de referência: [visão](docs/product/vision.md), [requisitos](docs/product/requirements.md), [jornadas](docs/product/user-journeys.md) e [ADR-0002](docs/architecture/adr/0002-transit-data-sources.md).
57: 
58: ## Experiência do usuário
59: 
60: ```mermaid
61: flowchart TD
62:     A[Abrir aplicativo] --> B{Última linha disponível?}
63:     B -->|Sim| R[Restaurar linha e sentido]
64:     B -->|Não| C[Digitar código]
65:     C --> D[Visualizar sugestões com destino]
66:     D --> E[Selecionar linha e sentido]
67:     E --> R
68:     R --> F[Exibir paradas e previsões]
69:     F --> G{Solicitar localização?}
70:     G -->|Sim| H[Calcular ponto monitorado mais próximo]
71:     G -->|Não| I[Manter lista de paradas]
72:     H --> J[Atualizar previsões]
73:     I --> J
74:     J --> K[Pesquisar outra linha]
75:     K --> C
76: ```
77: 
78: ### Pesquisa
79: 
80: O usuário digita, por exemplo, `175` ou `175T-10`. A pesquisa disponibiliza sugestões com o código e o destino por extenso. Cada sentido possui uma opção própria. Ao selecionar uma opção, o resultado carrega diretamente.
81: 
82: A busca é acionada a partir de dois caracteres, usa debounce de 350 ms e apresenta seu estado de carregamento, ausência de resultados ou falha. A seleção também funciona por teclado, com foco acessível e confirmação por Enter.
83: 
84: ### Resultado
85: 
86: O resultado identifica a linha e o destino selecionados. No resumo da parada próxima, o tempo restante recebe o maior destaque, acompanhado do horário previsto, endereço, distância e indicador de atualização. A lista das demais paradas aparece abaixo do resumo, em coluna única, com informações do sentido selecionado.
87: 
88: Exemplo ilustrativo de conteúdo:
89: 
90: ```text
91: 175T-10
92: Sentido Metrô Santana
93: 
94: Ponto mais próximo
95: 6 min
96: Chegada prevista às 14:36
97: Av. Imirim, 2135
98: Distância aproximada: 180 m
99: 
100: Última atualização às 14:30
101: ```
102: 
103: Os valores do exemplo são ilustrativos e não representam uma consulta ao vivo.
104: 
105: ### Estados e recuperação
106: 
107: | Situação | Comportamento esperado |
108: |---|---|
109: | Buscando linhas | Feedback de carregamento com entrada disponível |
110: | Nenhuma linha encontrada | Mensagem clara e possibilidade de corrigir a consulta |
111: | Sem previsão em uma parada | Manter a parada e exibir “Sem previsão no momento” |
112: | Sem paradas disponíveis | Informar ausência de cadastro e monitoramento |
113: | Endereço ausente | Exibir o nome e informar que o endereço está indisponível |
114: | Localização não solicitada | Ação “Encontrar ponto mais próximo” |
115: | Localização negada ou indisponível | Manter consulta e permitir nova tentativa voluntária |
116: | Localização imprecisa | Informar aproximação |
117: | Falha de conexão | Exibir aviso, dados conhecidos identificados e ação de recuperação |
118: | Previsões antigas | Indicar última atualização e suspender contagem conforme a política de frescor |
119: | Armazenamento local indisponível | Permitir pesquisa normalmente |
120: 
121: ## Requisitos funcionais
122: 
123: Cada requisito possui um identificador estável e uma especificação canônica. Os detalhes, fluxos, regras de negócio, edge cases e critérios de aceitação estão nos documentos vinculados.
124: 
125: | Requisito | Descrição | Especificação |
126: |---|---|---|
127: | REQ-001 | Pesquisar linha por código completo ou parcial | [SPEC-001](docs/specs/line-search.md) |
128: | REQ-002 | Exibir sugestões com destino e sentido | [SPEC-002](docs/specs/autocomplete.md) |
129: | REQ-003 | Selecionar o sentido diretamente | [SPEC-002](docs/specs/autocomplete.md) |
130: | REQ-004 | Listar as paradas do sentido | [SPEC-003](docs/specs/route-tracking.md) |
131: | REQ-005 | Apresentar endereços disponíveis | [SPEC-003](docs/specs/route-tracking.md) |
132: | REQ-006 | Exibir minutos restantes e horário previsto | [SPEC-005](docs/specs/arrival-predictions.md) |
133: | REQ-007 | Encontrar a parada física mais próxima do sentido | [SPEC-004](docs/specs/nearest-stop.md) |
134: | REQ-008 | Exibir distância aproximada em linha reta | [SPEC-004](docs/specs/nearest-stop.md) |
135: | REQ-009 | Atualizar previsões automaticamente | [SPEC-005](docs/specs/arrival-predictions.md) |
136: | REQ-010 | Indicar atualização dos dados | [SPEC-005](docs/specs/arrival-predictions.md) |
137: | REQ-011 | Restaurar a última linha e sentido | [SPEC-006](docs/specs/local-persistence.md) |
138: | REQ-012 | Solicitar permissão contextual de localização | [SPEC-004](docs/specs/nearest-stop.md) |
139: | REQ-013 | Tratar erros e indisponibilidades | [Requisitos](docs/product/requirements.md) e todas as specs |
140: | REQ-014 | Interface responsiva | [Design system](docs/design/design-system.md) |
141: | REQ-015 | Conformidade WCAG 2.2 AA | [Acessibilidade](docs/design/accessibility.md) |
142: 
143: ## Design e acessibilidade
144: 
145: A identidade utiliza fundo claro, texto escuro, ações azuis e separadores definidos, conforme DEC-018 aprovada na issue #57. O ponto próximo recebe fundo azul-claro, borda azul e rótulo explícito. Falhas usam vermelho escuro com mensagem textual de recuperação.
146: 
147: ### Referências visuais
148: 
149: O [arquivo spbus no Penpot](https://design.penpot.app/?screen=workspace&team-id=abd6e11f-0a53-80b6-8009-1e528f244652&file-id=abd6e11f-0a53-80b6-8009-1e541f48d754&page-id=abd6e11f-0a53-80b6-8009-1e541f48d755) contém três imagens de referência.
150: 
151: | ID | Referência | Dimensão da imagem |
152: |---|---|---|
153: | DES-001 | Resultado mobile | 941 × 1672 |
154: | DES-002 | Resultado desktop | 1672 × 941 |
155: | DES-003 | Pesquisa, sugestões e resultado mobile | 1536 × 1024 |
156: 
157: As dimensões são das imagens rasterizadas. Família e tamanho tipográficos exatos, espaçamentos CSS e comportamento interativo foram definidos nas especificações a partir da análise visual, com validação futura. Os IDs das formas e limitações do MCP estão registrados na [revisão de design](docs/design/design-review.md).
158: 
159: ### Design system
160: 
161: | Token | Valor |
162: |---|---|
163: | Fundo | `#F8FAFC` |
164: | Texto principal | `#0F172A` |
165: | Texto secundário | `#475569` |
166: | Bordas | `#64748B` |
167: | Fundo de destaque | `#EFF6FF` |
168: | Texto de destaque | `#0F172A` |
169: 
170: Fonte proposta e aprovada: Atkinson Hyperlegible Next, com fallback para fonte sem serifa do sistema. Os controles terão áreas de interação de pelo menos 48 × 48 CSS px. Os minutos recebem maior escala visual do que o horário absoluto.
171: 
172: No mobile, o resumo do ponto fica antes da lista. No desktop, o resumo também precede a lista, em coluna única. O layout deve refluir para uma coluna, guardar a ordem semântica e acomodar textos extensos.
173: 
174: ### Acessibilidade
175: 
176: - WCAG 2.2 nível AA, contrastes normativos e foco perceptível.
177: - Operação por teclado e leitores de tela.
178: - Combobox acessível e sugestões selecionáveis por toque.
179: - Redimensionamento de texto a 200% e reflow a 320 CSS px.
180: - Compatibilidade com teclado virtual e zoom do navegador.
181: - Mensagens de estado textuais e anúncios acessíveis.
182: - Atualização sem deslocamento do foco ou da rolagem.
183: 
184: A validação automatizada executada está registrada no relatório de validação. A verificação com leitor de tela real e participantes idosos permanece pendente.
185: 
186: Consulte [design system](docs/design/design-system.md), [acessibilidade](docs/design/accessibility.md) e [revisão de design](docs/design/design-review.md).
187: 
188: ## Arquitetura
189: 
190: O projeto adota um monólito web em TypeScript, com frontend e backend no mesmo repositório e serviço de produção. O servidor é responsável pela sessão e pelas chamadas à SPTrans. O navegador apresenta os resultados e calcula a distância.
191: 
192: | Camada | Tecnologia | Responsabilidade |
193: |---|---|---|
194: | Interface | React e TypeScript | Pesquisa, sugestões, resultados e estados |
195: | Build | Vite | Desenvolvimento e build do frontend |
196: | Servidor | Fastify e TypeScript | HTTP, sessão externa, contratos, erros e cache |
197: | Dados compartilhados | TypeScript | Tipos e contratos internos |
198: | Persistência | LocalStorage | Última seleção |
199: | Cache | Memória do servidor | Redução de consultas à SPTrans |
200: | Geolocalização | API do navegador | Localização opcional |
201: | Testes | Vitest, Fastify Inject, Playwright, axe-core | Qualidade funcional e acessibilidade |
202: 
203: ```mermaid
204: flowchart LR
205:     U[Navegador] --> F[Frontend React]
206:     F --> L[LocalStorage]
207:     F --> G[Geolocalização]
208:     F -->|HTTPS, mesmo domínio| B[API Fastify]
209:     B --> C[Cache em memória]
210:     B --> S[Cliente SPTrans]
211:     S -->|HTTPS, sessão| O[Olho Vivo]
212: ```
213: 
214: A arquitetura evita banco de dados, serviços distribuídos, filas e Redis até que exista uma necessidade comprovada. Os trade-offs e a decisão estão descritos em [ADR-0001](docs/architecture/adr/0001-application-architecture.md).
215: 
216: ### Contratos internos previstos
217: 
218: | Método | Rota | Resultado |
219: |---|---|---|
220: | GET | `/api/lines?query=175` | Opções de linha e sentido |
221: | GET | `/api/lines/:lineId/stops` | Paradas, endereços e coordenadas disponíveis |
222: | GET | `/api/lines/:lineId/predictions` | Previsões agrupadas por parada e metadados de atualização |
223: 
224: `lineId` corresponde ao identificador da SPTrans específico do sentido. Os tipos, formatos, códigos HTTP, tratamento de dados inválidos e envelopes de erro estão definidos em [fluxo de dados](docs/architecture/data-flow.md). A issue [#3](https://github.com/hidekimaesaka/spbus/issues/3) implementará esses contratos.
225: 
226: ## Integração com a SPTrans
227: 
228: A API documentada é a versão 2.1 e usa HTTPS.
229: 
230: Base: `https://api.olhovivo.sptrans.com.br/v2.1`
231: 
232: Endpoints principais:
233: 
234: | Método | Endpoint | Parâmetro principal |
235: |---|---|---|
236: | POST | `/Login/Autenticar` | `token` |
237: | GET | `/Linha/Buscar` | `termosBusca` |
238: | GET | `/Parada/BuscarParadasPorLinha` | `codigoLinha` |
239: | GET | `/Previsao/Linha` | `codigoLinha` |
240: 
241: Outras operações documentadas, incluindo localização de veículos e pesquisa por sentido, estão inventariadas em [integrações](docs/architecture/integrations.md).
242: 
243: O servidor autentica, reaproveita a sessão conforme o comportamento confirmado, normaliza as respostas e associa as paradas às previsões pelo identificador `cp`. A interface utiliza informações derivadas desses dados, mantendo a origem e os horários disponíveis. A ordenação de itinerário será apresentada somente quando comprovada.
244: 
245: A [issue #5](https://github.com/hidekimaesaka/spbus/issues/5) registrou a autenticação real, cookie de sessão, sentidos, cobertura parcial, endereços, associação dos identificadores e horários. Duração da sessão, cadência exata, quota e virada de dia ao vivo ainda não foram confirmadas. [Plano de validação](docs/architecture/integration-validation.md).
246: 
247: ### Credenciais
248: 
249: A chave do Olho Vivo será fornecida ao ambiente do servidor como `SPTRANS_TOKEN`. O valor real deve permanecer em configuração local ignorada pelo Git ou no gerenciador de segredos da hospedagem. O navegador recebe apenas os contratos internos. Logs, fixtures, issues e documentação devem excluir valores de credenciais e cookies.
250: 
251: Nenhuma API adicional é necessária para o escopo aprovado. Qualquer ampliação de fontes passa por avaliação de cobertura, custo e autorização da decisão correspondente.
252: 
253: ## Atualização e resiliência
254: 
255: Valores iniciais aprovados, sujeitos à validação da integração:
256: 
257: | Parâmetro | Valor inicial |
258: |---|---|
259: | Debounce da pesquisa | 350 ms |
260: | Cache de busca | 10 min |
261: | Cache de paradas | 24 h |
262: | Cache de previsões | 20 s |
263: | Polling em aba visível | 30 s |
264: | Timeout upstream | 8 s |
265: | Concorrência upstream máxima | 5 |
266: | Limite local por IP | 60 chamadas/min |
267: | Limite upstream global inicial | 120 chamadas/min |
268: | Limite LRU por tipo de cache | 1.000 entradas |
269: | Marca de dado antigo | 90 s |
270: | Suspensão da contagem | 5 min sem atualização |
271: 
272: Requisições equivalentes concorrentes são agrupadas e sessões expiradas têm renovação coordenada. Falhas transitórias recebem retentativa limitada e backoff, respeitando `Retry-After`. Em segundo plano, o polling é suspenso. A reabertura da aba verifica a atualidade. A última resposta conhecida é preservada temporariamente com seu horário original.
273: 
274: Os tempos são normalizados em `America/Sao_Paulo`, considerando a referência do upstream e a virada do dia. A previsão principal é o menor horário válido por parada. A política completa consta de [SPEC-005](docs/specs/arrival-predictions.md) e [ADR-0003](docs/architecture/adr/0003-sptrans-session-and-cache.md).
275: 
276: ## Geolocalização e privacidade
277: 
278: A localização é solicitada por ação contextual na primeira utilização. A posição em memória é reutilizada nas pesquisas seguintes e pode ser atualizada voluntariamente. Ao reabrir uma consulta, a preferência de uso autorizada permite obter uma posição atual; somente essa preferência é persistida. O cálculo de Haversine compara a localização do dispositivo com as coordenadas válidas das paradas cadastradas daquele sentido. O resultado indica distância aproximada em linha reta, em metros ou quilômetros.
279: 
280: A localização fica somente em memória no navegador. A consulta continua disponível se a permissão for negada, se o dispositivo não fornecer coordenadas ou se a precisão for insuficiente. A última seleção é armazenada localmente com versão do formato que permite validação e recuperação.
281: 
282: Detalhes: [SPEC-004](docs/specs/nearest-stop.md), [SPEC-006](docs/specs/local-persistence.md) e [ADR-0004](docs/architecture/adr/0004-client-side-geolocation.md).
283: 
284: ## Organização do repositório
285: 
286: Estrutura documental presente:
287: 
288: ```text
289: spbus/
290: ├── README.md
291: ├── AGENTS.md
292: ├── .gitignore
293: └── docs/
294:     ├── plan.md
295:     ├── roadmap.md
296:     ├── traceability.md
297:     ├── product/
298:     ├── specs/
299:     ├── design/
300:     ├── architecture/
301:     │   └── adr/
302:     └── testing/
303: ```
304: 
305: Estrutura técnica planejada para as issues de implementação:
306: 
307: ```text
308: src/
309: ├── client/
310: ├── server/
311: └── shared/
312: tests/
313: package.json
314: ```
315: 
316: A estrutura de aplicação e os scripts npm foram introduzidos pela [issue #1](https://github.com/hidekimaesaka/spbus/issues/1). A configuração de qualidade está na [issue #2](https://github.com/hidekimaesaka/spbus/issues/2) e a integração contínua na [issue #4](https://github.com/hidekimaesaka/spbus/issues/4).
317: 
318: ### Preparação do ambiente
319: 
320: O repositório pode ser clonado com GitHub CLI (requer acesso autorizado):
321: 
322: ```bash
323: gh repo clone hidekimaesaka/spbus
324: cd spbus
325: ```
326: 
327: Requisitos: Node.js 22.13 ou superior e npm. Instale as dependências com `npm ci`. Configure localmente `SPTRANS_TOKEN` em `.env` (use `.env.example` como referência). O arquivo real é ignorado pelo Git.
328: 
329: Para desenvolvimento, execute em terminais separados:
330: 
331: ```bash
332: npm run dev
333: npm run dev:client
334: ```
335: 
336: O frontend Vite utiliza http://localhost:5173 e encaminha `/api` ao Fastify em http://localhost:3001.
337: 
338: Para validar e executar a aplicação compilada:
339: 
340: ```bash
341: npm run typecheck
342: npm run lint
343: npm run format:check
344: npm test
345: npm run build
346: npm start
347: ```
348: 
349: Acesse http://localhost:3001. O servidor serve o frontend compilado e a API no mesmo domínio. O token é carregado no processo do servidor; nenhuma chave é necessária ao build ou à CI.
350: 
351: ## Especificações e documentação
352: 
353: ### Produto e processo
354: 
355: | Documento | Conteúdo |
356: |---|---|
357: | [docs/plan.md](docs/plan.md) | Plano aprovado, gates, fluxo de issues e decisões |
358: | [docs/roadmap.md](docs/roadmap.md) | Backlog completo, estimativas e bloqueadores |
359: | [docs/traceability.md](docs/traceability.md) | Requisitos, specs, Penpot, issues e testes |
360: | [docs/product/vision.md](docs/product/vision.md) | Visão e limites do MVP |
361: | [docs/product/requirements.md](docs/product/requirements.md) | Catálogo REQ |
362: | [docs/product/user-journeys.md](docs/product/user-journeys.md) | Jornadas e alternativas |
363: | [AGENTS.md](AGENTS.md) | Instruções de execução para agentes |
364: 
365: ### Especificações funcionais
366: 
367: | ID | Documento | Conteúdo |
368: |---|---|---|
369: | SPEC-001 | [line-search.md](docs/specs/line-search.md) | Pesquisa, normalização, ranking, vazio e erro |
370: | SPEC-002 | [autocomplete.md](docs/specs/autocomplete.md) | Sugestões, sentidos, teclado, debounce e concorrência |
371: | SPEC-003 | [route-tracking.md](docs/specs/route-tracking.md) | Resumo, paradas, endereços, cobertura e ordenação |
372: | SPEC-004 | [nearest-stop.md](docs/specs/nearest-stop.md) | Permissões, Haversine, precisão, destaque |
373: | SPEC-005 | [arrival-predictions.md](docs/specs/arrival-predictions.md) | ETA, fuso, virada do dia, atualização e dados antigos |
374: | SPEC-006 | [local-persistence.md](docs/specs/local-persistence.md) | Persistência, restauração e recuperação |
375: 
376: Cada spec registra contexto, objetivo, requisitos funcionais e não funcionais, regras de negócio, fluxos, casos extremos, critérios Given/When/Then, dependências, referências ao Penpot e questões pendentes. Os IDs `AC-SS-NN` identificam critérios de aceitação e `TC-SS-NN` identificam os testes correspondentes.
377: 
378: ### Design
379: 
380: - [Design system](docs/design/design-system.md)
381: - [Acessibilidade](docs/design/accessibility.md)
382: - [Revisão visual e estados](docs/design/design-review.md)
383: 
384: ### Arquitetura e integrações
385: 
386: - [Visão arquitetural](docs/architecture/overview.md)
387: - [Fluxo de dados e contratos](docs/architecture/data-flow.md)
388: - [Integrações oficiais](docs/architecture/integrations.md)
389: - [Validação da integração](docs/architecture/integration-validation.md)
390: - [Deployment e operação](docs/architecture/deployment.md)
391: 
392: ### Architecture Decision Records
393: 
394: | ADR | Decisão |
395: |---|---|
396: | [ADR-0001](docs/architecture/adr/0001-application-architecture.md) | Monólito web TypeScript |
397: | [ADR-0002](docs/architecture/adr/0002-transit-data-sources.md) | Olho Vivo como fonte inicial |
398: | [ADR-0003](docs/architecture/adr/0003-sptrans-session-and-cache.md) | Sessão, cache e limites de chamadas |
399: | [ADR-0004](docs/architecture/adr/0004-client-side-geolocation.md) | Localização no navegador |
400: | [ADR-0005](docs/architecture/adr/0005-deployment.md) | Serviço único gerenciado |
401: | [ADR-0006](docs/architecture/adr/0006-gtfs-stop-catalog.md) | Complemento cadastral GTFS |
402: 
403: ### Testes
404: 
405: - [Estratégia de testes](docs/testing/test-strategy.md)
406: - [Relatório de validação do MVP](docs/testing/validation-mvp.md)
407: - [Aplicativo Android e instalação](android/README.md)
408: - [Critérios de aceitação transversais](docs/testing/acceptance-criteria.md)
409: 
410: ## Plano de desenvolvimento
411: 
412: O [plano aprovado](docs/plan.md) registra as decisões, etapas, dependências, riscos, pontos de validação e processo de execução. O [roadmap](docs/roadmap.md) mantém o detalhamento das 42 issues de implementação. A [matriz de rastreabilidade](docs/traceability.md) vincula as issues reais às respectivas especificações.
413: 
414: | Milestone | Issues de desenvolvimento | Entrega |
415: |---|---:|---|
416: | [Project Foundation](https://github.com/hidekimaesaka/spbus/milestone/1) | 4 | Estrutura, contratos e CI |
417: | [SPTrans Integration](https://github.com/hidekimaesaka/spbus/milestone/2) | 8 | Integração validada, sessão, cache e resiliência |
418: | [Line Search and Autocomplete](https://github.com/hidekimaesaka/spbus/milestone/3) | 6 | Pesquisa, sugestões e persistência |
419: | [Bus Tracking](https://github.com/hidekimaesaka/spbus/milestone/4) | 7 | Paradas, previsões e atualização |
420: | [Geolocation and Nearest Stop](https://github.com/hidekimaesaka/spbus/milestone/5) | 5 | Permissão, cálculo e destaque |
421: | [UI and Accessibility](https://github.com/hidekimaesaka/spbus/milestone/6) | 4 | Componentes, responsividade, foco e teclado |
422: | [Testing and Quality Assurance](https://github.com/hidekimaesaka/spbus/milestone/7) | 5 | Testes e validação de acessibilidade/usabilidade |
423: | [Deployment and Observability](https://github.com/hidekimaesaka/spbus/milestone/8) | 3 | Publicação e operação |
424: | **Total** | **42** | **113 pontos de complexidade relativa** |
425: 
426: O backlog original possui 66 relações nativas de bloqueio. Tasks complementares são registradas em issues próprias quando surgem, como o detalhamento documental da [issue #43](https://github.com/hidekimaesaka/spbus/issues/43). O estado atual deve ser consultado diretamente no GitHub.
427: 
428: ## Como contribuir
429: 
430: O desenvolvimento segue Spec-Driven Development. O GitHub concentra planejamento, código, revisão e acompanhamento.
431: 
432: 1. Ler a issue e as especificações relacionadas.
433: 2. Confirmar que os bloqueadores foram resolvidos e registrar o início do trabalho na issue.
434: 3. Criar uma branch de trabalho associada à issue.
435: 4. Implementar dentro do escopo, registrando decisões, desvios e descobertas na issue.
436: 5. Quando uma escolha importante depender de definição do responsável pelo produto, comentar a dúvida na issue, solicitar decisão e registrar a resposta recebida antes de implementar a parte dependente.
437: 6. Atualizar as especificações ou ADRs pertinentes quando o comportamento autorizado mudar.
438: 7. Validar critérios de aceitação e testes aplicáveis.
439: 8. Criar PR vinculado à issue e resolver os checks de CI.
440: 9. Encerrar a issue após a entrega verificada e o registro das evidências.
441: 
442: Novas etapas ou subdivisões exigem uma issue própria, criada após a verificação de duplicidade, com milestone, escopo, critérios, referências, prioridade, estimativa e dependências. As etapas existentes devem reutilizar as 42 issues já cadastradas.
443: 
444: Comandos de acompanhamento via GitHub CLI:
445: 
446: ```bash
447: gh issue list --state open --limit 100
448: gh issue view 1 --comments
449: gh issue list --milestone "Project Foundation" --state all
450: ```
451: 
452: A política completa de execução, documentação de decisões e intervenções encontra-se em [docs/plan.md](docs/plan.md). As instruções [AGENTS.md](AGENTS.md) orientam agentes futuros a adotá-la.
453: 
454: ## Testes e critérios de qualidade
455: 
456: | Camada | Ferramenta prevista | Cobertura |
457: |---|---|---|
458: | Unidades | Vitest | Pesquisa, sentidos, previsão, distância, persistência |
459: | Integração | Fastify Inject | Contratos, sessão, cache, falhas, limites |
460: | End-to-end | Playwright | Jornada mobile/desktop, seleção, restauração e erros |
461: | Acessibilidade automatizada | axe-core | Semântica, contrastes verificáveis e componentes |
462: | Acessibilidade manual | Teclado, leitor de tela, zoom | Foco, navegação, mensagens e reflow |
463: | Usabilidade | Pessoas idosas | Compreensão da interface e conclusão sem assistência |
464: 
465: A CI deverá utilizar fixtures sanitizadas e não depender de credenciais reais da SPTrans. Os critérios de aceitação funcionais pertencem às specs; os critérios transversais estão em [testing/acceptance-criteria.md](docs/testing/acceptance-criteria.md).
466: 
467: **Definition of Done.** A entrega deve atender ao escopo e critérios da issue, passar os checks aplicáveis, manter documentação coerente, registrar as decisões e evidências de validação e ter PR vinculado. O fechamento ocorre somente após integração e verificação.
468: 
469: ## Deployment e observabilidade
470: 
471: A opção aprovada é um serviço gerenciado persistente, com frontend e backend publicados juntos, HTTPS, segredos de ambiente e health check local. O responsável autorizou Azure somente sem custos incrementais e sem excluir recursos existentes, na [issue #41](https://github.com/hidekimaesaka/spbus/issues/41).
472: 
473: Logs estruturados deverão permitir acompanhar latência, falhas externas, consultas e cache sem expor tokens, cookies ou coordenadas do usuário. O teste de produção vai confirmar a jornada, recuperação, saúde, frescor dos dados e limites de operação.
474: 
475: O [runbook de deployment](docs/architecture/deployment.md) descreve Docker, Azure App Service F1, o smoke local e a recuperação. O piloto Azure tem custo de compute zero e limitações do plano gratuito. Decisão e consequências: [ADR-0005](docs/architecture/adr/0005-deployment.md). Riscos e critérios de saída: [plano](docs/plan.md).
476: 
477: ## Referências
478: 
479: - [Documentação oficial do Olho Vivo](https://www.sptrans.com.br/desenvolvedores/api-do-olho-vivo-guia-de-referencia/documentacao-api/)
480: - [Área do desenvolvedor da SPTrans](https://www.sptrans.com.br/desenvolvedores/)
481: - [WCAG 2.2 — W3C](https://www.w3.org/TR/WCAG22/)
482: - [Arquivo visual spbus no Penpot](https://design.penpot.app/?screen=workspace&team-id=abd6e11f-0a53-80b6-8009-1e528f244652&file-id=abd6e11f-0a53-80b6-8009-1e541f48d754&page-id=abd6e11f-0a53-80b6-8009-1e541f48d755)
483: 
484: ### Estimativas complementares e atualização cadastral
485: 
486: A previsão Olho Vivo tem prioridade. Sem ETA por parada, uma referência oficial recente pode alimentar cálculo pelos tempos programados do percurso GTFS; quando esses tempos faltarem, o fallback aprovado usa 1 minuto por trecho. A tela identifica a origem calculada e a referência expira em cinco minutos. Cadastro estático tem atualização bimestral por PR revisável e disparo manual. Consulte [SPEC-005](docs/specs/arrival-predictions.md), [ADR-0006](docs/architecture/adr/0006-gtfs-stop-catalog.md) e a [pesquisa sobre Google Maps, Moovit e SPTrans](docs/architecture/live-transit-research.md).

**Tool: read**

**Input:**
```json
{
  "path": "docs/plan.md"
}
```

Read file docs/plan.md, lines 1-199
1: # Plano de desenvolvimento do spbus
2: 
3: **Status:** aprovado em 19/12/2026. Este documento consolida o planejamento de produto, arquitetura, design, especificações e execução. O GitHub é a fonte de acompanhamento das etapas; o [roadmap](roadmap.md) detalha o backlog e a [matriz de rastreabilidade](traceability.md) vincula requisitos, specs e issues.
4: 
5: ## 1. Objetivo e resultado
6: 
7: Entregar uma aplicação web responsiva e acessível para consultar a chegada dos ônibus de São Paulo, voltada principalmente a pessoas idosas. A jornada principal deve exigir a digitação do código da linha, seleção do sentido e leitura da previsão em minutos no ponto monitorado mais próximo.
8: 
9: A localização é voluntária e o fluxo de consulta opera sem ela. O escopo, requisitos e jornadas estão em [visão](product/vision.md), [requisitos](product/requirements.md) e [user journeys](product/user-journeys.md).
10: 
11: ## 2. Decisões aprovadas
12: 
13: A aprovação inicial incluiu as decisões DEC-001 a DEC-008 e a mudança de ferramenta de acompanhamento para o GitHub. A escolha posterior de registrar cada etapa, alterações e intervenções do responsável pelo produto nas issues foi solicitada em 19/12/2026 e formalizada na [issue #43](https://github.com/hidekimaesaka/spbus/issues/43).
14: 
15: | ID | Decisão | Registro |
16: |---|---|---|
17: | DEC-001 | Repositório privado hidekimaesaka/spbus, branch principal main | [GitHub](https://github.com/hidekimaesaka/spbus) |
18: | DEC-002 | Olho Vivo no MVP; indicar cobertura de pontos monitorados | [ADR-0002](architecture/adr/0002-transit-data-sources.md) |
19: | DEC-003 | Aplicação web responsiva | [ADR-0001](architecture/adr/0001-application-architecture.md) |
20: | DEC-004 | React, Vite, TypeScript e Fastify em monólito | [ADR-0001](architecture/adr/0001-application-architecture.md) |
21: | DEC-005 | Restaurar última linha e sentido | [SPEC-006](specs/local-persistence.md) |
22: | DEC-006 | Minutos em destaque e resumo próximo primeiro | [Design system](design/design-system.md) |
23: | DEC-007 | Distância em linha reta calculada no navegador | [ADR-0004](architecture/adr/0004-client-side-geolocation.md) |
24: | DEC-008 | Serviço único persistente, provedor a definir | [ADR-0005](architecture/adr/0005-deployment.md) |
25: | DEC-009 | Gerenciamento de repositório, issues, milestones e dependências via gh/GitHub | [Issue #43](https://github.com/hidekimaesaka/spbus/issues/43) |
26: | DEC-010 | Uma issue por etapa, registro de mudanças e decisões, fechamento após verificação | [Issue #43](https://github.com/hidekimaesaka/spbus/issues/43) |
27: 
28: As decisões de cache, sessão e limites estão em [ADR-0003](architecture/adr/0003-sptrans-session-and-cache.md). Valores operacionais iniciais dependem de comprovação na integração. Alterações devem ser registradas conforme o processo da seção 5.
29: 
30: ## 3. Plano de entrega
31: 
32: O plano original foi estruturado em 42 issues de desenvolvimento, oito milestones, 113 pontos de complexidade relativa e 66 relações de bloqueio. Os números são a linha de base do planejamento; o GitHub acompanha seu estado atual e eventuais trabalhos adicionais.
33: 
34: | Fase | Issues | Entrega e critério de saída |
35: |---|---|---|
36: | M1 — Project Foundation | #1–#4 | Estrutura, build, contratos e CI disponíveis |
37: | M2 — SPTrans Integration | #5–#12 | Comportamento da API comprovado, busca/paradas/previsões normalizadas, sessão resiliente e limites definidos |
38: | M3 — Line Search and Autocomplete | #13–#18 | Pesquisa por código, sentidos selecionáveis, estados acessíveis e restauração |
39: | M4 — Bus Tracking | #19–#25 | Resumo da linha, lista, ETA, atualização e recuperação |
40: | M5 — Geolocation and Nearest Stop | #26–#30 | Localização contextual, Haversine, seleção da menor distância e estados alternativos |
41: | M6 — UI and Accessibility | #31–#34 | Componentes de alto contraste, layouts responsivos, foco, mensagens e teclado |
42: | M7 — Testing and Quality Assurance | #35–#39 | Testes de integração, unidades, E2E e revisão manual WCAG/usabilidade |
43: | M8 — Deployment and Observability | #40–#42 | Health check, logs e validação de produção, publicação autorizada |
44: 
45: Cada etapa tem escopo, critérios, estimativa, prioridade e bloqueadores cadastrados no GitHub. A tabela de fases é uma visão de evolução do produto. A ordem executável depende das relações de bloqueio; por exemplo, os componentes de design da issue #31 podem começar após a fundação e são pré-requisitos de algumas funcionalidades.
46: 
47: ```mermaid
48: flowchart TD
49:     P[Planejamento aprovado] --> F[M1 Fundação]
50:     P --> V[Validação da SPTrans #5]
51:     F --> I[M2 Integração]
52:     V --> I
53:     F --> U[Design system #31]
54:     I --> S[M3 Pesquisa]
55:     I --> T[M4 Previsões]
56:     I --> G[M5 Localização]
57:     U --> S
58:     U --> T
59:     U --> G
60:     S --> A[M6 UI e acessibilidade]
61:     T --> A
62:     G --> A
63:     A --> Q[M7 QA]
64:     Q --> D[M8 Publicação e observabilidade]
65: ```
66: 
67: As relações reais, que permitem trabalho paralelo, são as dependências das issues. Testes e observabilidade podem avançar durante as entregas anteriores quando seus bloqueadores forem concluídos.
68: 
69: ## 4. Preparação e pontos de validação
70: 
71: - Fundação: confirmar ambiente Node.js, dependências mínimas, configuração de scripts e CI nas issues #1–#4.
72: - Integração: executar a [validação documentada](architecture/integration-validation.md) na issue #5 usando somente a variável de ambiente SPTRANS_TOKEN. Registrar evidência sanitizada e atualizar contratos e ADRs quando necessário.
73: - Design: consultar as referências DES-001 a DES-003 e [revisão visual](design/design-review.md). Implementar estados ausentes documentados nas specs. Alterações nos arquivos Penpot exigem aprovação.
74: - Qualidade: executar estratégia e critérios de [testes](testing/test-strategy.md), incluindo validação manual WCAG 2.2 AA e uso por pessoas idosas.
75: - Publicação: decidir provedor, orçamento e condições de hospedagem na issue #41. Obter autorização para despesas ou recursos externos necessários antes da contratação.
76: 
77: Nenhuma chave adicional é necessária para o MVP aprovado. Uma mudança de fonte, escopo ou custo deve ser levada ao responsável pelo produto com alternativas, trade-offs e recomendação.
78: 
79: ## 5. Política de trabalho por issue
80: 
81: ### 5.1 Planejamento e início
82: 
83: O GitHub é a ferramenta de trabalho. Utilizar gh para criar, consultar, comentar, atualizar e encerrar issues, milestones e PRs. Antes de começar uma etapa:
84: 
85: 1. Buscar por título, referência e escopo no backlog, evitando duplicidade.
86: 2. Reutilizar a issue existente; criar nova issue quando houver uma etapa necessária ainda não coberta.
87: 3. Manter título objetivo, contexto, escopo, referência de requisitos/specs/design, critérios de aceitação, prioridade, complexidade, milestone, bloqueadores reais e Definition of Done.
88: 4. Confirmar os bloqueadores; registrar o início da atividade na issue e trabalhar em branch própria quando houver código ou documentação a alterar.
89: 
90: As 42 issues já existentes cobrem todas as etapas originais. Issues adicionais representam trabalho novo ou desdobramento necessário e devem ser inseridas na milestone correspondente. Utilize relações nativas de dependência, atualize o roadmap e a rastreabilidade se a estrutura aprovada evoluir.
91: 
92: ### 5.2 Registro de decisões e alterações
93: 
94: A issue da etapa é o registro operacional de descobertas e decisões. Comente os fatos que mudam a execução ou que outro agente precisa conhecer. Registre:
95: 
96: - contexto e evidência da descoberta;
97: - alternativas consideradas e seus trade-offs relevantes;
98: - decisão e justificativa, indicando se veio do responsável pelo produto ou de decisão técnica de implementação;
99: - impactos em requisitos, specs, ADRs, testes, dependências e demais issues;
100: - documentos alterados e vínculo ao commit ou PR quando disponível.
101: 
102: Decisões rotineiras dentro das especificações aprovadas podem ser tomadas pelo agente. Decisões de produto importantes, alterações de escopo, custo relevante, integração adicional ou mudança de design existente dependem da definição do responsável pelo produto. Em caso de divergência entre documentação e comportamento real, registrar a evidência e a decisão antes de implementar uma mudança relevante. Atualizar a fonte canônica correspondente, evitando reproduzir especificações inteiras nos comentários.
103: 
104: #### Modelo de comentário de decisão
105: 
106: ```markdown
107: ## Decisão — data
108: 
109: **Contexto:** <descoberta e motivo da escolha>
110: **Alternativas:** <opções e respectivos trade-offs>
111: **Decisão:** <escolha e origem da decisão>
112: **Justificativa:** <motivo>
113: **Impacto:** <REQ/SPEC/ADR, testes e dependências afetados>
114: **Referências:** <documentos, PR ou commit>
115: ```
116: 
117: ### 5.3 Quando a interferência do usuário for necessária
118: 
119: Quando a escolha depender do responsável pelo produto:
120: 
121: 1. Registrar na issue da etapa a questão, evidência, alternativas, impacto e recomendação.
122: 2. Solicitar a decisão ao usuário de forma direta e explicar o contexto e os trade-offs.
123: 3. Continuar trabalho independente que não dependa da resposta.
124: 4. Registrar a resposta efetivamente recebida na issue, com data e decisão, sem atribuir aprovação implícita a ausência de resposta.
125: 5. Atualizar specs, ADRs, dependências ou novas issues impactadas conforme a decisão.
126: 6. Retomar a parte bloqueada quando a decisão estiver definida.
127: 
128: Uma issue bloqueada continua aberta. Uma questão de produto significativa em aberto deve aparecer claramente na issue e na especificação correspondente.
129: 
130: ### 5.4 Implementação, verificação e fechamento
131: 
132: A issue permanece aberta durante a implementação. Vincular a branch e o PR sempre que aplicável. A implementação orientada por especificação deve preservar as regras aprovadas, incluir testes suficientes para o comportamento afetado e produzir evidências de aceitação.
133: 
134: Antes de encerrar:
135: 
136: - verificar cada critério de aceitação e a Definition of Done;
137: - executar checks e testes aplicáveis, registrando o resultado;
138: - atualizar documentos e rastreabilidade quando a alteração exigir;
139: - confirmar revisão, integração e publicação da mudança no repositório;
140: - registrar resumo, decisões, testes, evidências e link do PR ou commit;
141: - fechar a issue após conclusão verificada.
142: 
143: Se a mudança não for concluída, manter a issue aberta com motivo e situação atual. Reabrir uma issue quando seu escopo original ficar comprovadamente incompleto; usar issue vinculada para regressão ou novo escopo. O mecanismo de fechamento automático por PR pode ser utilizado após os critérios serem atendidos.
144: 
145: #### Modelo de comentário de conclusão
146: 
147: ```markdown
148: ## Conclusão
149: 
150: - Entrega: <resultado concreto>
151: - Critérios: <validados e evidência>
152: - Testes: <comandos e resultados>
153: - Decisões/alterações: <referências>
154: - PR/commit: <link>
155: - Pendências: <se houver; avaliar manutenção da issue aberta>
156: ```
157: 
158: ### 5.5 Rastreabilidade
159: 
160: A cadeia é REQ → SPEC → DES quando aplicável → issue do GitHub → AC → TC. As referências estáveis estão em [traceability.md](traceability.md). Testes devem relacionar os IDs dos respectivos critérios. Uma mudança de especificação que afete uma issue existente requer atualização dessa issue e das dependências afetadas.
161: 
162: ## 6. Riscos e pontos de decisão
163: 
164: | Risco ou incerteza | Tratamento | Issue principal |
165: |---|---|---|
166: | Cobertura restrita a pontos monitorados | Validar cobertura; mensagem e identificação explícitas | #5, #9, #20 |
167: | Ordem de percurso e endereços | Verificar dados reais; fallback alfabético e ausência explícita | #5, #9, #20 |
168: | Quota, cadência, sessão | Testar autenticação, observar limites sem carga abusiva, ajustar parâmetros documentados | #5–#7, #11–#12 |
169: | ETA com dados antigos e virada do dia | Normalização, política de frescor e testes | #22, #25, #37 |
170: | Localização negada/imprecisa | Consulta alternativa, mensagens e validação | #26–#30 |
171: | Referências visuais rasterizadas | Definir componentes e validar estados, responsividade e teclado | #31–#34 |
172: | Usabilidade por idosos | Teste manual com participantes e tratamento de problemas | #39 |
173: | Custos e disponibilidade | Escolher serviço persistente com decisão de orçamento e validar operação | #41–#42 |
174: 
175: ## 7. Critério de conclusão do MVP
176: 
177: O MVP estará concluído quando os requisitos de lançamento estiverem verificados, as issues críticas estiverem encerradas com evidências, as previsões e os estados de erro estiverem coerentes com a cobertura real, a jornada for acessível em mobile e desktop e a validação de publicação tiver sido concluída. Pendências significativas ou critérios não satisfeitos mantêm suas issues abertas.
178: 
179: O [README](../README.md) apresenta a visão geral e o índice documental. O [roadmap](roadmap.md) mantém a decomposição das etapas e o GitHub registra a situação atual de execução.
180: 
181: ## 8. Decisões adicionais — piloto Azure e Android
182: 
183: - DEC-011: o responsável autorizou Azure com custo incremental zero, preservando todos os recursos existentes. O piloto usa App Service Linux F1 em East US, sem Always On. A configuração persistente de produção permanece dependente da aprovação de um plano compatível. [Issue #41](https://github.com/hidekimaesaka/spbus/issues/41), [runbook](architecture/deployment.md).
184: - DEC-012: gerar APK Android instalável para o avô do responsável, com WebView de origem HTTPS e permissão de localização contextual. [Issue #45](https://github.com/hidekimaesaka/spbus/issues/45), [Android](../android/README.md).
185: - DEC-013: o responsável informou que providenciará usuário idoso para validação. O APK e o piloto são entregues para esse teste; #39 aguarda evidência humana e #42 aguarda o gate de produção conforme dependência. Não considerar validação realizada antes da sessão e registro dos resultados.
186: 
187: - DEC-014: após identificação de endereços ausentes, o responsável solicitou a integração complementar gratuita de cadastro GTFS para paradas monitoradas. [Issue #47](https://github.com/hidekimaesaka/spbus/issues/47), [ADR-0006](architecture/adr/0006-gtfs-stop-catalog.md).
188: 
189: - DEC-015: após relato de ponto mais próximo incorreto, o responsável confirmou a seleção da parada física mais próxima atendida pela linha e sentido, mesmo sem ETA. A cobertura passa a incluir as paradas GTFS do sentido quando há correspondência inequívoca. [Issue #28](https://github.com/hidekimaesaka/spbus/issues/28), [ADR-0006](architecture/adr/0006-gtfs-stop-catalog.md).
190: 
191: - DEC-016: o responsável solicitou uma única autorização de localização. Reutilizar posição em memória nas pesquisas seguintes e lembrar somente a preferência de uso após sucesso, com atualização voluntária. [Issue #26](https://github.com/hidekimaesaka/spbus/issues/26), [ADR-0004](architecture/adr/0004-client-side-geolocation.md).
192: 
193: - DEC-017: o responsável autorizou distribuir spbus pelo teste interno da Google Play para validação com seu avô. Preservar pacote br.com.spbus e chave de assinatura, usar AAB e target API 36. A distribuição pública segue condicionada às issues #39/#42. [Issue #49](https://github.com/hidekimaesaka/spbus/issues/49).
194: 
195: - DEC-018: em 27/12/2026, o responsável aprovou a paleta clara proposta para reduzir a confusão relatada na #57. Fundo claro, texto escuro, ações azuis, ponto próximo azul-claro e falhas vermelho-escuro com texto explícito. Tokens canônicos em [design system](design/design-system.md). Referências Penpot preservadas como registro histórico. [Issue #57](https://github.com/hidekimaesaka/spbus/issues/57).
196: 
197: - DEC-019: em 27/12/2026, o responsável aprovou foco no ponto próximo e próxima chegada, ETA complementar a partir de referência recente, 60 s/trecho com validade de cinco minutos e, após análise do GTFS, prioridade dos tempos programados por trecho sobre esse fallback fixo. Autorizou reaproveitamento de dados estáticos e atualização aproximadamente bimestral. [Issue #58](https://github.com/hidekimaesaka/spbus/issues/58), [SPEC-005](specs/arrival-predictions.md), [ADR-0006](architecture/adr/0006-gtfs-stop-catalog.md).
198: 
199: - DEC-020: em 27/12/2026, o responsável forneceu a visão de longo prazo do ETA Engine com linear referencing, map matching, estado por veículo/EWMA, segmentos, histórico e trânsito recente, prioridade oficial consistente, incerteza e replay científico. A prioridade imediata é acumular histórico confiável. Solicitou análise e plano antes de implementar. O [plano detalhado](architecture/eta-engine.md) e o [ADR-0007](architecture/adr/0007-eta-engine-and-observation-history.md) são propostas para revisão. Reutilizar #62–#67, antecipando arquivo/replay mínimo para 001. Host, retenção, custo e parâmetros operacionais continuam sujeitos à decisão registrada antes da parte dependente.

**Tool: read**

**Input:**
```json
{
  "path": "docs/traceability.md"
}
```

Read file docs/traceability.md, lines 1-106
1: # Rastreabilidade
2: 
3: REQ → SPEC → DES → issue → AC → TC. Requisitos em [requirements](product/requirements.md); referências visuais em [design review](design/design-review.md); critérios funcionais nas specs e transversais em [acceptance criteria](testing/acceptance-criteria.md). TC-SS-NN corresponde a AC-SS-NN. Testes serão implementados pelas issues de QA.
4: 
5: | Ref | Issue | Documentos | Bloqueadores |
6: |---|---|---|---|
7: | F01 | [#1 Initialize application structure](https://github.com/hidekimaesaka/spbus/issues/1) | [architecture/overview.md](architecture/overview.md) | — |
8: | F02 | [#2 Configure TypeScript and code quality checks](https://github.com/hidekimaesaka/spbus/issues/2) | [architecture/overview.md](architecture/overview.md) | [#1](https://github.com/hidekimaesaka/spbus/issues/1) |
9: | F03 | [#3 Define shared API contracts](https://github.com/hidekimaesaka/spbus/issues/3) | [architecture/data-flow.md](architecture/data-flow.md), [architecture/integrations.md](architecture/integrations.md) | [#1](https://github.com/hidekimaesaka/spbus/issues/1) |
10: | F04 | [#4 Configure continuous integration](https://github.com/hidekimaesaka/spbus/issues/4) | [testing/test-strategy.md](testing/test-strategy.md), [architecture/overview.md](architecture/overview.md) | [#2](https://github.com/hidekimaesaka/spbus/issues/2) |
11: | I01 | [#5 Validate SPTrans API behavior and data coverage](https://github.com/hidekimaesaka/spbus/issues/5) | [architecture/integration-validation.md](architecture/integration-validation.md), [architecture/integrations.md](architecture/integrations.md) | — |
12: | I02 | [#6 Implement SPTrans authentication client](https://github.com/hidekimaesaka/spbus/issues/6) | [architecture/integrations.md](architecture/integrations.md), [architecture/adr/0003-sptrans-session-and-cache.md](architecture/adr/0003-sptrans-session-and-cache.md) | [#1](https://github.com/hidekimaesaka/spbus/issues/1), [#5](https://github.com/hidekimaesaka/spbus/issues/5) |
13: | I03 | [#7 Implement session renewal and HTTP error handling](https://github.com/hidekimaesaka/spbus/issues/7) | [architecture/adr/0003-sptrans-session-and-cache.md](architecture/adr/0003-sptrans-session-and-cache.md), [architecture/data-flow.md](architecture/data-flow.md) | [#6](https://github.com/hidekimaesaka/spbus/issues/6) |
14: | I04 | [#8 Implement bus line search endpoint](https://github.com/hidekimaesaka/spbus/issues/8) | [specs/line-search.md](specs/line-search.md), [architecture/data-flow.md](architecture/data-flow.md) | [#7](https://github.com/hidekimaesaka/spbus/issues/7), [#3](https://github.com/hidekimaesaka/spbus/issues/3) |
15: | I05 | [#9 Implement bus stop retrieval and normalization](https://github.com/hidekimaesaka/spbus/issues/9) | [specs/route-tracking.md](specs/route-tracking.md), [architecture/data-flow.md](architecture/data-flow.md) | [#7](https://github.com/hidekimaesaka/spbus/issues/7), [#3](https://github.com/hidekimaesaka/spbus/issues/3) |
16: | I06 | [#10 Implement arrival prediction retrieval](https://github.com/hidekimaesaka/spbus/issues/10) | [specs/arrival-predictions.md](specs/arrival-predictions.md), [architecture/data-flow.md](architecture/data-flow.md) | [#7](https://github.com/hidekimaesaka/spbus/issues/7), [#3](https://github.com/hidekimaesaka/spbus/issues/3) |
17: | I07 | [#11 Implement bounded upstream cache and request deduplication](https://github.com/hidekimaesaka/spbus/issues/11) | [architecture/adr/0003-sptrans-session-and-cache.md](architecture/adr/0003-sptrans-session-and-cache.md), [architecture/data-flow.md](architecture/data-flow.md) | [#8](https://github.com/hidekimaesaka/spbus/issues/8), [#9](https://github.com/hidekimaesaka/spbus/issues/9), [#10](https://github.com/hidekimaesaka/spbus/issues/10) |
18: | I08 | [#12 Implement external request limits and retry policy](https://github.com/hidekimaesaka/spbus/issues/12) | [architecture/adr/0003-sptrans-session-and-cache.md](architecture/adr/0003-sptrans-session-and-cache.md), [architecture/integrations.md](architecture/integrations.md) | [#7](https://github.com/hidekimaesaka/spbus/issues/7) |
19: | S01 | [#13 Build accessible line search input](https://github.com/hidekimaesaka/spbus/issues/13) | [specs/line-search.md](specs/line-search.md), [specs/autocomplete.md](specs/autocomplete.md), [design/accessibility.md](design/accessibility.md) | [#3](https://github.com/hidekimaesaka/spbus/issues/3), [#31](https://github.com/hidekimaesaka/spbus/issues/31) |
20: | S02 | [#14 Implement debounced line search](https://github.com/hidekimaesaka/spbus/issues/14) | [specs/line-search.md](specs/line-search.md), [specs/autocomplete.md](specs/autocomplete.md) | [#13](https://github.com/hidekimaesaka/spbus/issues/13), [#8](https://github.com/hidekimaesaka/spbus/issues/8) |
21: | S03 | [#15 Build autocomplete suggestions with destination](https://github.com/hidekimaesaka/spbus/issues/15) | [specs/autocomplete.md](specs/autocomplete.md), [specs/route-tracking.md](specs/route-tracking.md) | [#14](https://github.com/hidekimaesaka/spbus/issues/14) |
22: | S04 | [#16 Implement autocomplete keyboard navigation](https://github.com/hidekimaesaka/spbus/issues/16) | [specs/autocomplete.md](specs/autocomplete.md), [design/accessibility.md](design/accessibility.md) | [#15](https://github.com/hidekimaesaka/spbus/issues/15) |
23: | S05 | [#17 Handle search loading, empty and error states](https://github.com/hidekimaesaka/spbus/issues/17) | [specs/line-search.md](specs/line-search.md), [specs/autocomplete.md](specs/autocomplete.md) | [#14](https://github.com/hidekimaesaka/spbus/issues/14) |
24: | S06 | [#18 Implement last selected line persistence](https://github.com/hidekimaesaka/spbus/issues/18) | [specs/local-persistence.md](specs/local-persistence.md) | [#15](https://github.com/hidekimaesaka/spbus/issues/15) |
25: | T01 | [#19 Build selected line and destination summary](https://github.com/hidekimaesaka/spbus/issues/19) | [specs/route-tracking.md](specs/route-tracking.md), [design/design-system.md](design/design-system.md) | [#15](https://github.com/hidekimaesaka/spbus/issues/15), [#31](https://github.com/hidekimaesaka/spbus/issues/31) |
26: | T02 | [#20 Build bus stop list with addresses](https://github.com/hidekimaesaka/spbus/issues/20) | [specs/route-tracking.md](specs/route-tracking.md), [design/design-system.md](design/design-system.md) | [#9](https://github.com/hidekimaesaka/spbus/issues/9), [#31](https://github.com/hidekimaesaka/spbus/issues/31) |
27: | T03 | [#21 Merge bus stops and arrival predictions](https://github.com/hidekimaesaka/spbus/issues/21) | [specs/route-tracking.md](specs/route-tracking.md), [specs/arrival-predictions.md](specs/arrival-predictions.md), [architecture/data-flow.md](architecture/data-flow.md) | [#9](https://github.com/hidekimaesaka/spbus/issues/9), [#10](https://github.com/hidekimaesaka/spbus/issues/10) |
28: | T04 | [#22 Calculate remaining arrival time](https://github.com/hidekimaesaka/spbus/issues/22) | [specs/arrival-predictions.md](specs/arrival-predictions.md) | [#21](https://github.com/hidekimaesaka/spbus/issues/21) |
29: | T05 | [#23 Handle unavailable arrival predictions](https://github.com/hidekimaesaka/spbus/issues/23) | [specs/arrival-predictions.md](specs/arrival-predictions.md), [specs/route-tracking.md](specs/route-tracking.md) | [#21](https://github.com/hidekimaesaka/spbus/issues/21) |
30: | T06 | [#24 Implement periodic arrival prediction refresh](https://github.com/hidekimaesaka/spbus/issues/24) | [specs/arrival-predictions.md](specs/arrival-predictions.md), [architecture/adr/0003-sptrans-session-and-cache.md](architecture/adr/0003-sptrans-session-and-cache.md) | [#21](https://github.com/hidekimaesaka/spbus/issues/21), [#11](https://github.com/hidekimaesaka/spbus/issues/11) |
31: | T07 | [#25 Display prediction freshness and recovery actions](https://github.com/hidekimaesaka/spbus/issues/25) | [specs/arrival-predictions.md](specs/arrival-predictions.md), [architecture/adr/0003-sptrans-session-and-cache.md](architecture/adr/0003-sptrans-session-and-cache.md) | [#24](https://github.com/hidekimaesaka/spbus/issues/24) |
32: | G01 | [#26 Implement contextual geolocation permission](https://github.com/hidekimaesaka/spbus/issues/26) | [specs/nearest-stop.md](specs/nearest-stop.md), [design/accessibility.md](design/accessibility.md) | [#31](https://github.com/hidekimaesaka/spbus/issues/31) |
33: | G02 | [#27 Calculate distance between user and bus stops](https://github.com/hidekimaesaka/spbus/issues/27) | [specs/nearest-stop.md](specs/nearest-stop.md) | [#3](https://github.com/hidekimaesaka/spbus/issues/3) |
34: | G03 | [#28 Determine nearest stop for selected direction](https://github.com/hidekimaesaka/spbus/issues/28) | [specs/nearest-stop.md](specs/nearest-stop.md), [specs/route-tracking.md](specs/route-tracking.md) | [#26](https://github.com/hidekimaesaka/spbus/issues/26), [#27](https://github.com/hidekimaesaka/spbus/issues/27), [#9](https://github.com/hidekimaesaka/spbus/issues/9) |
35: | G04 | [#29 Highlight nearest bus stop and arrival time](https://github.com/hidekimaesaka/spbus/issues/29) | [specs/nearest-stop.md](specs/nearest-stop.md), [design/design-system.md](design/design-system.md), [specs/arrival-predictions.md](specs/arrival-predictions.md) | [#28](https://github.com/hidekimaesaka/spbus/issues/28), [#22](https://github.com/hidekimaesaka/spbus/issues/22) |
36: | G05 | [#30 Handle denied and unavailable geolocation](https://github.com/hidekimaesaka/spbus/issues/30) | [specs/nearest-stop.md](specs/nearest-stop.md), [design/accessibility.md](design/accessibility.md) | [#26](https://github.com/hidekimaesaka/spbus/issues/26) |
37: | U01 | [#31 Implement design system tokens and base components](https://github.com/hidekimaesaka/spbus/issues/31) | [design/design-system.md](design/design-system.md), [design/accessibility.md](design/accessibility.md), [design/design-review.md](design/design-review.md) | [#1](https://github.com/hidekimaesaka/spbus/issues/1) |
38: | U02 | [#32 Implement responsive search and results layouts](https://github.com/hidekimaesaka/spbus/issues/32) | [design/design-system.md](design/design-system.md), [design/design-review.md](design/design-review.md), [design/accessibility.md](design/accessibility.md) | [#15](https://github.com/hidekimaesaka/spbus/issues/15), [#20](https://github.com/hidekimaesaka/spbus/issues/20) |
39: | U03 | [#33 Implement accessible focus and status announcements](https://github.com/hidekimaesaka/spbus/issues/33) | [design/accessibility.md](design/accessibility.md), [specs/autocomplete.md](specs/autocomplete.md), [specs/arrival-predictions.md](specs/arrival-predictions.md) | [#16](https://github.com/hidekimaesaka/spbus/issues/16), [#25](https://github.com/hidekimaesaka/spbus/issues/25) |
40: | U04 | [#34 Support text scaling and mobile virtual keyboards](https://github.com/hidekimaesaka/spbus/issues/34) | [design/accessibility.md](design/accessibility.md), [design/design-system.md](design/design-system.md) | [#32](https://github.com/hidekimaesaka/spbus/issues/32) |
41: | Q01 | [#35 Add SPTrans client integration tests](https://github.com/hidekimaesaka/spbus/issues/35) | [testing/test-strategy.md](testing/test-strategy.md), [architecture/integrations.md](architecture/integrations.md), [architecture/adr/0003-sptrans-session-and-cache.md](architecture/adr/0003-sptrans-session-and-cache.md) | [#12](https://github.com/hidekimaesaka/spbus/issues/12), [#11](https://github.com/hidekimaesaka/spbus/issues/11) |
42: | Q02 | [#36 Add line search and persistence unit tests](https://github.com/hidekimaesaka/spbus/issues/36) | [testing/test-strategy.md](testing/test-strategy.md), [specs/line-search.md](specs/line-search.md), [specs/autocomplete.md](specs/autocomplete.md), [specs/local-persistence.md](specs/local-persistence.md) | [#18](https://github.com/hidekimaesaka/spbus/issues/18) |
43: | Q03 | [#37 Add prediction and distance unit tests](https://github.com/hidekimaesaka/spbus/issues/37) | [testing/test-strategy.md](testing/test-strategy.md), [specs/arrival-predictions.md](specs/arrival-predictions.md), [specs/nearest-stop.md](specs/nearest-stop.md) | [#28](https://github.com/hidekimaesaka/spbus/issues/28), [#22](https://github.com/hidekimaesaka/spbus/issues/22) |
44: | Q04 | [#38 Add mobile and desktop end-to-end tests](https://github.com/hidekimaesaka/spbus/issues/38) | [testing/test-strategy.md](testing/test-strategy.md), [testing/acceptance-criteria.md](testing/acceptance-criteria.md), [specs/route-tracking.md](specs/route-tracking.md) | [#29](https://github.com/hidekimaesaka/spbus/issues/29), [#34](https://github.com/hidekimaesaka/spbus/issues/34), [#30](https://github.com/hidekimaesaka/spbus/issues/30), [#17](https://github.com/hidekimaesaka/spbus/issues/17) |
45: | Q05 | [#39 Validate WCAG 2.2 AA and elderly usability](https://github.com/hidekimaesaka/spbus/issues/39) | [design/accessibility.md](design/accessibility.md), [testing/test-strategy.md](testing/test-strategy.md), [testing/acceptance-criteria.md](testing/acceptance-criteria.md) | [#33](https://github.com/hidekimaesaka/spbus/issues/33), [#38](https://github.com/hidekimaesaka/spbus/issues/38) |
46: | D01 | [#40 Implement health checks and structured logging](https://github.com/hidekimaesaka/spbus/issues/40) | [architecture/overview.md](architecture/overview.md), [architecture/adr/0003-sptrans-session-and-cache.md](architecture/adr/0003-sptrans-session-and-cache.md), [testing/acceptance-criteria.md](testing/acceptance-criteria.md) | [#7](https://github.com/hidekimaesaka/spbus/issues/7) |
47: | D02 | [#41 Configure secure production deployment](https://github.com/hidekimaesaka/spbus/issues/41) | [architecture/adr/0005-deployment.md](architecture/adr/0005-deployment.md), [architecture/overview.md](architecture/overview.md) | [#4](https://github.com/hidekimaesaka/spbus/issues/4), [#40](https://github.com/hidekimaesaka/spbus/issues/40), [#35](https://github.com/hidekimaesaka/spbus/issues/35) |
48: | D03 | [#42 Validate production behavior and operational limits](https://github.com/hidekimaesaka/spbus/issues/42) | [architecture/adr/0005-deployment.md](architecture/adr/0005-deployment.md), [testing/acceptance-criteria.md](testing/acceptance-criteria.md), [architecture/integration-validation.md](architecture/integration-validation.md) | [#41](https://github.com/hidekimaesaka/spbus/issues/41), [#39](https://github.com/hidekimaesaka/spbus/issues/39) |
49: 
50: ## Matriz de aceitação
51: 
52: Os testes planejados ainda não existem. Cada ID de teste corresponde ao critério de aceitação indicado.
53: 
54: | Requisitos | Spec / design | Critérios | Issues de implementação | Testes planejados / issue |
55: |---|---|---|---|---|
56: | REQ-001, REQ-013 | SPEC-001 / DES-003 | AC-01-01 a 04 | #8, #13, #14, #17 | TC-01-01 a 04 / #36 |
57: | REQ-002, REQ-003 | SPEC-002 / DES-003 | AC-02-01 a 04 | #15, #16 | TC-02-01 a 04 / #36, #38 |
58: | REQ-004, REQ-005, REQ-013 | SPEC-003 / DES-001 a 003 | AC-03-01 a 04 | #9, #19, #20, #21, #23 | TC-03-01 a 04 / #38 |
59: | REQ-007, REQ-008, REQ-012 | SPEC-004 / DES-001 a 003 | AC-04-01 a 04 | #26 a #30 | TC-04-01 a 04 / #37, #38 |
60: | REQ-006, REQ-009, REQ-010 | SPEC-005 / DES-001 a 003 | AC-05-01 a 05 | #10, #21 a #25 | TC-05-01 a 05 / #37, #38 |
61: | REQ-011 | SPEC-006 / DES-003 | AC-06-01 a 04 | #18 | TC-06-01 a 04 / #36, #38 |
62: | REQ-014, REQ-015 | Design system e WCAG | AC-UI-01 a 04 | #31 a #34 | TC-UI-01 a 04 / #38, #39 |
63: | REQ-013 | ADR-0003, integrações | AC-INT-01 a 03 | #6, #7, #11, #12 | TC-INT-01 a 03 / #35 |
64: | REQ-009, REQ-010, REQ-013 | Arquitetura, ADR-0005 | AC-OPS-01 a 02 | #40 a #42 | TC-OPS-01 a 02 / #42 |
65: 
66: ## Documentação e processo
67: 
68: A [issue #43](https://github.com/hidekimaesaka/spbus/issues/43) registra o README, o [plano de execução](plan.md) e as instruções de trabalho para agentes em [AGENTS.md](../AGENTS.md). Este trabalho é complementar à linha de base de 42 issues de desenvolvimento.
69: 
70: ## Complemento do piloto
71: 
72: | Decisão | Artefato | Issue |
73: |---|---|---|
74: | DEC-011 | [Deployment Azure F1](architecture/deployment.md) | [#41](https://github.com/hidekimaesaka/spbus/issues/41), [#42](https://github.com/hidekimaesaka/spbus/issues/42) |
75: | DEC-012 | [Android APK](../android/README.md) | [#45](https://github.com/hidekimaesaka/spbus/issues/45) |
76: | DEC-013 | [Validação do MVP](testing/validation-mvp.md) | [#39](https://github.com/hidekimaesaka/spbus/issues/39) |
77: 
78: | REQ-005 / SPEC-003 | [#47 — Enriquecer endereços de paradas](https://github.com/hidekimaesaka/spbus/issues/47) | [ADR-0006](architecture/adr/0006-gtfs-stop-catalog.md) | Testes stop-catalog.test.ts e smoke 175T-10 |
79: 
80: | REQ-004/007 / SPEC-003/004 | [#28 — Ponto físico mais próximo do sentido](https://github.com/hidekimaesaka/spbus/issues/28) | DEC-015, ADR-0006, AC-04-01/03 | TC-04-01/03, stop-catalog.test.ts e journey.spec.ts |
81: 
82: | REQ-007/012 / SPEC-004/006 | [#26 — Reutilização da localização](https://github.com/hidekimaesaka/spbus/issues/26) | DEC-016, ADR-0004, TC-04/06 no journey.spec.ts |
83: 
84: ## Correção de teclado virtual
85: 
86: REQ-002/003/014/015 → SPEC-002 / DES-003 → [#56](https://github.com/hidekimaesaka/spbus/issues/56) → AC-02-04 → TC-02-04 / TC-UI-03 em `e2e/journey.spec.ts`. Verificar visibilidade inicial da lista e após redimensionamento, foco preservado e seleção por toque. A validação física com teclado Android real integra o acompanhamento de #39.
87: 
88: ## Hierarquia por cores
89: 
90: REQ-014/015 → DES-001/002/003 / DEC-018 → [#57](https://github.com/hidekimaesaka/spbus/issues/57) → AC-UI-01/02/03/04 → TC-UI em `e2e/journey.spec.ts`. Cobertura axe inclui opção ativa e falhas de busca/localização. Avaliação humana permanece na #39.
91: 
92: ## Tracking e estimativas complementares
93: 
94: REQ-004/006/007/009/010/013/014/015 → SPEC-003/004/005 / DES-001/002 / DEC-019 → [#58](https://github.com/hidekimaesaka/spbus/issues/58) → AC-05-06/07/08, AC-04-03, AC-UI → TC-05-06/07/08, TC-UI, `tests/test_update_stop_catalog.py`. Cadastro schema 4 e workflow de revisão bimestral vinculados ao ADR-0006. [Pesquisa de fontes e evolução por posição](architecture/live-transit-research.md).
95: 
96: ## Evolução por posição e percurso
97: 
98: REQ-004/006/007/009/010/013/014/015 → [SPEC-007](specs/vehicle-tracking.md) / DES-001/002 → TRK-001 a TRK-006 / #62 a #67 → AC-07-01 a AC-07-06 → TC-07-01 a TC-07-06 planejados. Base implementada em #58 / DEC-019. As dependências nativas e critérios das issues orientam a execução.
99: 
100: ## Revisão do ETA Engine — DEC-020
101: 
102: REQ-004/006/007/009/010/013/014/015 → SPEC-007 / ADR-0007 proposto → TRK-001 a TRK-006 / #62–#67 → AC/TC-07-01 a 06 planejados. A prioridade de TRK-001 inclui arquivo de observações, manifesto, recuperação e replay mínimo. TRK-002/003 tratam eixo linear, matching/EWMA e passagens; TRK-004 motor compartilhado e proveniência; TRK-005 históricos/trânsito; TRK-006 avaliação científica e promoção. O runtime atual continua documentado em SPEC-005 / DEC-019.
103: 
104: ## Melhoria imediata da experiência de previsões
105: 
106: REQ-006/007/010 → [SPEC-005](specs/arrival-predictions.md) / DES-001/002 → [#75](https://github.com/hidekimaesaka/spbus/issues/75) → AC-MVP-01 / AC-05-04 → TC-MVP-01 (`tests/client.test.tsx`, `tests/refresh.test.tsx`, `e2e/journey.spec.ts`). A interface não promete contagem regressiva baseada em dados desatualizados; não depende da ativação do ETA Engine.

---

## Assistant

_Thinking:_

**Evaluating schedule options**

I find it interesting that the list might be closed. The user is asking about a schedule fallback without tracking, which indicates I need to focus on GTFS frequencies and make some calibration decisions. I really need to inspect the issue and specifications. It sounds like there's a bit of complexity here, and I want to ensure I get it right for the user! Let’s figure this out together!

**Tool: shell**

**Input:**
```json
{
  "command": "gh issue view 75 --comments",
  "workdir": "/home/hidekimsk/Projects/spbus"
}
```

GraphQL: Projects (classic) is being deprecated in favor of the new Projects experience, see: https://github.blog/changelog/2024-05-23-sunset-notice-projects-classic/. (repository.issue.projectCards)

Exit code: 1

**Tool: shell**

**Input:**
```json
{
  "command": "gh issue list --state all --search 'horário programado' --limit 30",
  "workdir": "/home/hidekimsk/Projects/spbus"
}
```

58	CLOSED	Estimar tempo de todos os pontos		2026-12-27T10:25:26Z


**Tool: read**

**Input:**
```json
{
  "path": "docs/specs/arrival-predictions.md"
}
```

Read file docs/specs/arrival-predictions.md, lines 1-57
1: # SPEC-005 — Previsões de chegada
2: 
3: ## Contexto
4: Produto spbus, requisitos REQ-006, REQ-009, REQ-010, REQ-013. Ver [requisitos](../product/requirements.md).
5: 
6: ## Objetivo
7: Mostrar minutos confiáveis e horário absoluto por parada.
8: 
9: ## Requisitos funcionais e regras de negócio
10: Normalizar hr e t em America/Sao_Paulo usando data de recebimento e referência mais próxima; rollover permitido quando referência perto da meia-noite e t plausivelmente no dia seguinte (janela máxima inicial 180 min, validar I01). Descartar timestamps inválidos ou passados, evitar transformar atraso em previsão de 24h. Ordenar chegadas válidas e mostrar primeira; minutos teto da diferença com relógio atual; até 60 s exibir Menos de 1 min, chegada na hora Agora. Atualizar contagem a cada minuto sem nova consulta. Polling e frescor no ADR-0003. Horário absoluto HH:mm. Referência hr é distinta de fetchedAt; não apresentar atualização nova se hr continua antigo.
11: 
12: ## Requisitos não funcionais
13: Sem movimentar foco/scroll; sem anúncio repetido de temporizador; erro e envelhecimento explícitos; horários e minutos prioritários conforme design system. Aplicam-se [acessibilidade](../design/accessibility.md), [contratos](../architecture/data-flow.md) e estratégia de testes.
14: 
15: ## Fluxo principal
16: Selecionar → consultar previsões da linha → associar por parada → mostrar menor ETA válida → atualizar automaticamente.
17: 
18: ## Fluxos alternativos
19: Sem veículos/ETA válido: Sem previsão no momento. Falha: preservar dado conhecido e informar última atualização; após 90 s da referência ou quando a resposta for marcada como stale, suspender contagem e manter horário rotulado como desatualizado. Ocultar aba suspende polling; retornar verifica frescor.
20: 
21: ## Casos extremos
22: Virada de dia, relógio inválido, resposta idêntica, horário passado, lista vazia, recarga concorrente, troca de linha, falha de rede.
23: 
24: ## Critérios de aceitação
25: 
26: | ID | Given | When | Then |
27: |---|---|---|---|
28: | AC-05-01 | ETA válido em seis minutos | exibir | 6 min dominante e HH:mm secundário |
29: | AC-05-02 | parada sem previsão | renderizar | Sem previsão no momento |
30: | AC-05-03 | aba visível e intervalo vencido | polling | atualizar sem perder foco/scroll |
31: | AC-05-04 | dados com mais de 90 s ou resposta stale | renderizar | marcar antigos e suspender contagem até receber dados frescos |
32: | AC-05-05 | previsão às 00:03 com referência 23:59 | normalizar | ETA de quatro minutos sem atraso de 24h |
33: 
34: ## Dependências
35: SPEC-003, I06, I07, T03–T07.
36: 
37: ## Penpot
38: DES-001, DES-002, DES-003. IDs e limitações em [design review](../design/design-review.md).
39: 
40: ## Questões pendentes
41: I01 confirmou exemplo hr/t em horário local e ta UTC. Janela inicial de 180 minutos mantida; cadência exata e virada de dia ao vivo ainda não confirmadas. Fixtures cobrem virada de dia.
42: 
43: ## Estimativas calculadas — DEC-019 / issue #58
44: 
45: O responsável autorizou ETA própria complementar em 27/12/2026. Prioridade por parada para a primeira chegada válida do Olho Vivo. Quando ausente, calcular a partir de ao menos uma previsão oficial do mesmo sentido, capturada há menos de cinco minutos, e sequência GTFS inequívoca. Usar diferença dos tempos relativos programados GTFS. Se o perfil temporal estiver ausente ou inválido, usar 60 segundos por trecho, aprovado pelo responsável. Os tempos GTFS são programação e não medições de trânsito. Para cada veículo, usar a âncora mais próxima na sequência e apresentar a menor chegada futura calculada. Resultados passados ou além da janela de 180 minutos da referência são descartados.
46: 
47: O navegador retém a última resposta com chegadas para a consulta ativa, incluindo quando nova consulta válida vier vazia. Erro ou resposta vazia não renova a hora da âncora. Referências expiram aos cinco minutos, mesmo que a ETA calculada ainda esteja no futuro. Sem âncora recente, sequência inequívoca ou ocorrência de parada identificável, manter ausência explícita. Não simular uma segunda volta nem outra viagem em circulares. Perfil legado sem sequência continua funcional com previsões oficiais.
48: 
49: Exibir junto do tempo “Estimativa calculada · tempo programado” ou “Estimativa calculada · 1 min por parada”. Evitar afirmar ausência de GPS a partir da ausência de ETA. Nenhuma posição do usuário ou previsão é salva em disco nesta entrega.
50: 
51: | ID | Given | When | Then |
52: |---|---|---|---|
53: | AC-05-06 | sequência comprovada e uma ETA recente | calcular outra parada | diferença temporal GTFS prioritária, fallback 60 s/trecho, origem explícita |
54: | AC-05-07 | consulta falha ou retorna vazia | usar referência anterior | manter idade original, expirar aos cinco minutos, não inventar nova viagem |
55: | AC-05-08 | ETA oficial e cálculo disponíveis | escolher próxima chegada | ETA oficial prioritária e sentido isolado |
56: 
57: TC-05-06/07/08 em `tests/arrival-estimation.test.ts`, `tests/test_update_stop_catalog.py` e `e2e/journey.spec.ts`. A precisão real exige comparação com chegadas observadas. Pesquisa e evolução por posição/shape em [live-transit-research](../architecture/live-transit-research.md).

**Tool: read**

**Input:**
```json
{
  "path": "docs/specs/vehicle-tracking.md"
}
```

Read file docs/specs/vehicle-tracking.md, lines 1-53
1: # SPEC-007 — Rastreamento por posição e percurso
2: 
3: Status proposto para revisão em 27/12/2026 após diretrizes DEC-020. O detalhamento de arquitetura e os parâmetros aguardam revisão. A execução das etapas permanece nas issues numeradas existentes.
4: 
5: ## Contexto e objetivo
6: 
7: REQ-004/006/007/009/010/013/014/015. A base DEC-019 / #58 já combina ETA oficial, referência recente e tempos relativos GTFS, com último fallback de 60 s/trecho. A evolução usa posição oficial fresca do veículo, associação ao percurso do sentido e progresso observado para produzir ETAs onde a API por parada não fornece horários. A [pesquisa](../architecture/live-transit-research.md) reúne fontes Google/Moovit/SPTrans, limitações e ensaio preliminar.
8: 
9: ## Direção técnica
10: 
11: Preservar a prioridade da ETA oficial. A camada de posição exige veículo e sentido identificados, timestamp de captura válido, shape compatível e associação inequívoca à ocorrência da viagem. Tempos programados GTFS e a cadeia de fallback da SPEC-005 permanecem disponíveis nas condições aprovadas. A tela mantém ponto próximo e próxima chegada no topo, origem e atualização explícitas, com outros pontos abaixo.
12: 
13: O cadastro estático inclui geometria e vínculos de percurso em snapshot versionado, com importação atômica, compatibilidade com schemas anteriores e revisão bimestral/manual. A atualização de posições segue a cadência operacional validada, usando cliente, cache, coalescência e limites existentes. Posições do usuário continuam exclusivamente no navegador.
14: 
15: A primeira etapa preserva observações operacionais selecionadas, ETAs oficiais e manifestos para replay, com versão de schema/normalizador/GTFS e instantes de captura e recebimento. Derivados e previsões emitidas referenciam essa origem. Host, retenção, caminho persistente e eventual custo devem ser aprovados antes de habilitar coleta. Histórico operacional derivado deve usar estatísticas agregadas por trecho/faixa horária, com quantidade de amostras, dispersão e idade. A tecnologia de armazenamento, retenção, custo e limiares de ativação serão decididos em ADR antes de provisionar recursos. Excluir amostras antigas, desvios, garagem e correspondências ambíguas. Calibração exige comparação com dados separados e chegadas observadas.
16: 
17: Para o piloto de TRK-001, a decisão registrada na [ADR-0007](../architecture/adr/0007-eta-engine-and-observation-history.md) fixa 30 dias no contêiner primário e 37 dias totais na exportação diária, com sete dias de recuperação após a exclusão primária. O coletor permanece desligado até a validação do artefato GTFS de origem, custo real e ensaios operacionais.
18: 
19: TRK-002 produz `sptrans-patterns-<SHA256 do ZIP>-<SHA256 do arquivo>.json.gz` ao lado do catálogo schema 5. O loader confere os hashes, aceita o nome legado baseado apenas no ZIP e trata ausência ou incompatibilidade como geometria indisponível, preservando o catálogo de paradas legado. Cada ocorrência conserva `stopSequence`, horários e distância GTFS bruta; a projeção métrica pode ser nula quando a geometria é ambígua ou distante. Exceções de serviço são preservadas. Distâncias brutas sem unidade comprovada não substituem o eixo em metros. O ZIP de origem desse snapshot foi preservado no arquivo operacional da TRK-001.
20: 
21: TRK-003 usa transição pura por veículo e percurso explicitamente selecionado. A sessão operacional nasce do primeiro evento aceito e é distinta do `tripId` modelo do GTFS; troca de veículo, linha, percurso, versão do snapshot ou lacuna acima de 180 s inicia sessão nova. Capturas futuras/antigas, fora de ordem, fora do corredor, ambiguidades, saltos e recuos incompatíveis são rejeitados com motivo. Recuo pequeno é tratado como ruído sem reduzir progresso. Passagens inferidas conservam intervalo das duas capturas e IDs das evidências; ocorrência sem projeção e transição entre sessões não produz passagem. Os limites geométricos e temporais do módulo são hipóteses para calibração, não limiares aprovados de promoção. O replay libera registros por `receivedAt` e mantém a ordem do arquivo.
22: 
23: Uma captura válida fora do corredor encerra a continuidade do veículo; no retorno nasce sessão nova, sem passagem inferida através do desvio/garagem. Capturas inválidas e saltos isolados não contam como prova de nova viagem e não criam passagens. O replay aplica a mesma regra de transição que a execução normal.
24: 
25: ## Critérios e etapas
26: 
27: | ID | Critério de saída | Etapa / teste |
28: |---|---|---|
29: | AC-07-01 | Entregar coleta e arquivo confiável com manifesto, idempotência, recuperação e replay mínimo, medindo cobertura/idade/volume e aprovando host/retenção/orçamento antes de ativar | TRK-001 / TC-07-01 |
30: | AC-07-02 | Importar shapes e vínculos viagem/sentido/serviço/ocorrências, eixo linear e distâncias de origem com integridade e compatibilidade legada | TRK-002 / TC-07-02 |
31: | AC-07-03 | Associar posição ao percurso com continuidade, manter estado por veículo/sessão e EWMA, derivar passagens qualificadas e censurar lacunas/ambiguidades | TRK-003 / TC-07-03 |
32: | AC-07-04 | Calcular ETA pura e compartilhada no backend com modo de observação, proveniência/confiança por previsão, registro e replay, preservando fallback e resumo próximo | TRK-004 / TC-07-04 |
33: | AC-07-05 | Combinar GTFS e histórico por segmento/dia/faixa com peso por amostra, ajustar com trânsito recente e demonstrar ganho sem vazamento temporal | TRK-005 / TC-07-05 |
34: | AC-07-06 | Avaliar MAE/RMSE/P90/viés/cobertura/calibração e promessas falsas por replay e campo, validar UX e publicar gradualmente com recuperação | TRK-006 / TC-07-06 |
35: 
36: Os testes acima são planejados. Fixtures devem cobrir dados ausentes/antigos, paralelas/cruzamentos, GPS fora do percurso, garagem, teletransporte, variantes, circular e troca de volta. Validação compara erro absoluto mediano, percentil 90 e cobertura, com limiares aprovados na primeira etapa. Axe, teclado, leitor de tela e Android real verificam a jornada afetada. Gates de produção existentes continuam nas issues #39/#42.
37: 
38: ## Arquitetura e hipóteses
39: 
40: A arquitetura modular, dados a preservar, linear referencing, score de map matching, EWMA, mistura histórica, ajuste de trânsito e replay estão detalhados no [plano do ETA Engine](../architecture/eta-engine.md) e no [ADR-0007 proposto](../architecture/adr/0007-eta-engine-and-observation-history.md). Parâmetros geométricos/temporais, pesos e critérios numéricos são hipóteses para calibração. Coleta bruta inicia na 001 e precede dependências de passagens/modelo.
41: 
42: ## Questões para decidir durante a execução
43: 
44: A primeira etapa deve propor e registrar aprovação dos limiares de frescor e precisão usando as medições. A primeira também define armazenamento da origem e retenção. A quinta pode evoluir índices e agregados, com aprovação de custos ou provedores adicionais quando necessários. A pesquisa preliminar confirma resposta de posição em dois sentidos da 175T, sem comprovar cobertura contínua, precisão de ETA ou disponibilidade em todas as linhas.
45: 
46: ## Issues
47: 
48: - [001 — Validar cobertura e frescor das posições da SPTrans](https://github.com/hidekimaesaka/spbus/issues/62)
49: - [002 — Preservar geometria e vínculos de percurso no catálogo GTFS](https://github.com/hidekimaesaka/spbus/issues/63)
50: - [003 — Integrar posições recentes e associar veículos ao percurso](https://github.com/hidekimaesaka/spbus/issues/64)
51: - [004 — Calcular chegadas pela posição do ônibus e integrar ao resumo próximo](https://github.com/hidekimaesaka/spbus/issues/65)
52: - [005 — Calibrar tempos com histórico operacional por trecho e faixa horária](https://github.com/hidekimaesaka/spbus/issues/66)
53: - [006 — Validar precisão, usabilidade e publicação do rastreamento aprimorado](https://github.com/hidekimaesaka/spbus/issues/67)

**Tool: read**

**Input:**
```json
{
  "path": "docs/architecture/live-transit-research.md",
  "offset": 39,
  "limit": 47
}
```

Read file docs/architecture/live-transit-research.md, lines 39-85
39: ## Oportunidades concretas encontradas no projeto
40: 
41: A implementação atual normaliza as ETAs e guarda `vehicleId` e `arrivalAt`, mas descarta as posições e o `ta` presentes em cada veículo do retorno de previsão. O projeto também ainda não usa `/Posicao/Linha`. São duas oportunidades técnicas a avaliar antes de buscar outro fornecedor. A documentação local `docs/architecture/integration-validation.md` já registra cobertura variável de `/Previsao/Linha`, inclusive catálogo vazio em alguns sentidos.
42: 
43: A inspeção do ZIP oficial disponível localmente confirmou `shapes.txt`, `trips.shape_id`, `stop_times.txt`, `frequencies.txt` e `calendar.txt`. Para a 175T-10, há uma viagem-modelo por sentido. O sentido Jabaquara tem 56 ocorrências de parada, duração de 124 minutos no modelo, 54 trechos com 132 segundos e um com 312 segundos. O sentido Santana tem 51 ocorrências, 111 minutos, 49 trechos com 130 segundos e um com 290 segundos. Os shapes associados têm 757 e 617 pontos, respectivamente.
44: 
45: Essa uniformidade é um sinal de que os tempos devem ser tratados como referência programada/modelada. O arquivo por si só não permite afirmar se foram produzidos por medição, interpolação ou outra regra interna da SPTrans. Os horários podem servir como baseline de duração relativa por segmento, depois de validação. Eles não comprovam trânsito atual. Uma simples troca automática do fallback aprovado de 60 segundos por esses tempos requer decisão de produto e verificação empírica.
46: 
47: `frequencies.txt` define intervalos por faixa horária e não contém `exact_times`. Pela especificação, a ausência desse campo representa serviço baseado em frequência, e os horários de `stop_times` servem para indicar deslocamentos relativos. Não se deve interpretar, por exemplo, o início de viagem-modelo às 16h como a única partida real do dia. `calendar.txt` da amostra contém serviço USD ativo todos os dias até 01/07/2027, outro aspecto a confrontar com a operação local. [Referência GTFS, frequencies e stop_times](https://gtfs.org/documentation/schedule/reference/)
48: 
49: O fallback de **1 minuto por trecho, com âncora válida por até 5 minutos**, já escolhido pelo responsável, funciona como uma regra provisória para cobrir lacunas de ETA. Na amostra da 175T, ele pode produzir tempos menores do que o baseline programado. Não é possível concluir o erro real sem observar chegadas. A hipótese deve entrar na validação quantitativa.
50: 
51: ## Evolução recomendada
52: 
53: | Etapa | Entrega | Evidência necessária | Esforço relativo |
54: |---|---|---|---|
55: | 1 | Manter ETA oficial prioritária, fallback identificado e ponto próximo no topo | Testes de origem, idade da âncora e UX | Baixo, já em execução |
56: | 2 | Medir `/Posicao/Linha` nas mesmas linhas e horários da consulta de ETA | Quantidade de veículos, idade de `ta`, continuidade e correspondência de sentido | Baixo a médio |
57: | 3 | Preservar shapes e projetar posições no percurso | Geometria monotônica, direção, variantes, desvios, circulares e proximidade das paradas | Médio |
58: | 4 | ETA própria usando posição fresca + duração por trecho | Testes de calibração contra passagem observada e comparação com 60 s/trecho | Médio |
59: | 5 | Ajustar duração com histórico por trecho/faixa horária | Amostra suficiente e validação fora do período de treino | Médio a alto |
60: | 6 | Avaliar fornecedor comercial ou novo feed oficial | Cobertura demonstrada, contrato, orçamento e licença | Depende do fornecedor |
61: 
62: Para a etapa de posição, a proposta é usar `codigoLinha` do sentido selecionado, confrontar o percurso GTFS correspondente, projetar o veículo sobre o shape e comparar leituras sucessivas. Um ponto geograficamente próximo pode pertencer ao sentido oposto ou a uma volta anterior. O cálculo deve usar a progressão no itinerário e o instante `ta`, conservar ocorrências repetidas e rejeitar associação ambígua. A posição atual junto da geometria e de um modelo por trecho permite estimar pontos sem ETA oficial.
63: 
64: Para históricos, vale persistir estatísticas agregadas de deslocamento dos ônibus por trecho e faixa horária, acompanhadas de quantidade de amostras, dispersão e data de atualização. A primeira versão pode usar medianas, com fallback quando a amostra for pequena. Essa proposta não depende da localização dos usuários. O benefício deve ser demonstrado pela comparação com os baselines atuais, incluindo horários de pico e fim de operação.
65: 
66: A atualização do cadastro e a atualização de operação precisam de cadências próprias. A revisão bimestral sugerida pode manter um piso operacional para o catálogo, com atualização manual em alterações conhecidas. Para maior cobertura de mudanças, é razoável verificar periodicamente a versão/hash do feed, propor atualização quando houver mudança e preservar o snapshot anterior se a importação falhar. A data de vigência deve ser validada. As boas práticas GTFS recomendam disponibilizar alterações com antecedência, o que torna dois meses um intervalo potencialmente longo para capturar mudanças de itinerário. [GTFS Schedule Best Practices](https://gtfs.org/documentation/schedule/schedule-best-practices/)
67: 
68: Para dados operacionais, a recomendação GTFS-RT é atualizar o feed em até 30 segundos e manter posições e atualizações de viagem com idade até 90 segundos. São referências do padrão, não uma promessa de frequência do Olho Vivo. O spbus deve medir a idade real de `ta`, conservar a hora original da última evidência e evitar rejuvenescer dados apenas porque foram buscados novamente. [GTFS Realtime Best Practices](https://gtfs.org/documentation/realtime/realtime-best-practices/)
69: 
70: ## APIs de terceiros e questões abertas
71: 
72: Moovit oferece APIs documentadas para chegadas de linha, de parada e feeds GTFS-RT. A documentação exige credenciais licenciadas e referência a um gerente de conta. Também impõe diretrizes de cache. Não foi encontrado preço público verificável ou garantia de cobertura para todos os pontos paulistanos. É uma opção para avaliação comercial, caso o responsável autorize essa frente. [Moovit Public Transit APIs](https://api-docs.moovit.com/api-docs/5.1/MoovitPublicTransitAPIs.html)
73: 
74: Google Routes API oferece itinerários de transporte e horários de chegada/partida. Isso não equivale a um feed de todos os veículos e todas as ETAs utilizadas pelo aplicativo Maps. É necessário testar o caso exato e validar custos/termos antes de adotar. A documentação de trânsito também não permite ao cliente controlar livremente a inclusão de trânsito como nos trajetos de automóvel. [Google Routes, transit route](https://developers.google.com/maps/documentation/routes/transit-route)
75: 
76: Continuam desconhecidos os feeds e acordos atualmente usados por cada app em São Paulo, a disponibilidade pública de eventuais novas integrações SMGO, a frequência real e completude de `/Posicao/Linha`, a qualidade dos tempos programados por linha e a precisão real do fallback de 60 segundos. A pesquisa documental não executou requisições autenticadas de posição nem medições de chegada em campo.
77: 
78: ## Ensaio de viabilidade sugerido
79: 
80: Comparar, no mesmo instante, `/Previsao/Linha` e `/Posicao/Linha` em uma amostra de linhas com dois sentidos, circular, corredor e fora de corredor. Registrar somente dados operacionais necessários, sem token, cookies ou coordenadas de usuário. Contabilizar a presença de ETAs, a quantidade de veículos, a idade do GPS, mudanças de posição e a possibilidade de associar veículo, sentido e shape. Repetir em pico, entrepico e fim de operação, com cadência compatível com os limites do provedor.
81: 
82: Depois, coletar passagens observadas em um conjunto pequeno de paradas para comparar ETA oficial, 60 s por trecho, tempo relativo GTFS e posição mais modelo de trechos. Avaliar erro absoluto mediano, percentil 90, percentual de cobertura e casos em que a previsão desaparece ou promete um ônibus que não passa. Uma ETA oficial posterior pode ser usada como comparação auxiliar, mas não substitui a observação da chegada real. Esses resultados permitem escolher a evolução com base em benefício mensurado.
83: 
84: ## Ensaio autenticado pontual — 27/12/2026
85: 
[Output truncated. Continue reading with offset: 86]

---

## Assistant

_Thinking:_

**Clarifying scheduling options**

I need to decide whether to clarify the schedule without GPS or ETA data. The user specifically wants a scheduled time that's not tracked, which makes it a bit tricky. Should I ask about how often they need this approximation? Since GTFS headways aren’t exact, I realize this is a critical decision. I think I’ll start by registering the issue and finding #75 via the API to get more information.

Entendi: você quer manter um horário visível em cinza quando não houver rastreamento, e distinguir visualmente a chegada confirmada por GPS. Vou conferir como o app trata hoje as previsões e os horários do GTFS, porque um horário programado não pode ser apresentado como se fosse uma chegada confirmada.

**Tool: shell**

**Input:**
```json
{
  "command": "gh api repos/hidekimaesaka/spbus/issues/75 --jq '{state,title,body}'",
  "workdir": "/home/hidekimsk/Projects/spbus"
}
```

{"body":"## Objetivo\nMelhorar imediatamente a experiência dos testers sem depender da coleta histórica ou da promoção do ETA Engine (#62–#67). Hoje a tela informa dados desatualizados após 90 s, mas continua exibindo contagem de minutos como se a previsão ainda fosse atual.\n\n## Escopo\n- Na lista de paradas e no resumo do ponto próximo, não apresentar contagem regressiva para referência desatualizada (90 s) nem para resposta marcada `stale`.\n- Preservar horário absoluto e identificar que se trata de dado antigo; manter estimativas e previsões frescas como estão.\n- Garantir teste unitário e fluxo de interface para previsão fresca/antiga e recuperação após atualização.\n\n## Fora de escopo\nSem ativação de coleta, deploy, mudanças de contrato, localização do usuário, novos custos, promessa de GPS em tempo real ou fechamento das issues #62–#67.\n\n## Rastreabilidade\nREQ-006/007/010 → SPEC-005 / SPEC-007 / DES-001/002 → esta issue → AC-MVP-01 → TC-MVP-01.\n\n## Critério de conclusão\nTestes e checks pertinentes aprovados; PR revisável e merge em main; validar estado integrado e fechar somente esta issue.","state":"closed","title":"MVP — indicar claramente previsões desatualizadas no acompanhamento da linha"}


---

## Assistant

_Thinking:_

**Considering user choices**

I’m thinking about the time budget and how to register a new issue. I need to ask the user for their preferences regarding the green GPS since it doesn't currently have GPS capability. It seems like I should present a clear choice along with my recommendations. If there’s a new scope, I might need to create a new issue based on this feedback. Clarity is key here!

**Tool: shell**

**Input:**
```json
{
  "command": "gh issue list --state all --search 'programação cinza GPS' --limit 30",
  "workdir": "/home/hidekimsk/Projects/spbus"
}
```

(no output, exit code 0)

---

## Assistant

**Tool: shell**

**Input:**
```json
{
  "command": "gh issue create --title 'Distinguir horário programado cinza de chegada rastreada por GPS' --label enhancement --body '## Contexto\nSolicitação do responsável em 27/12/2026: exibir horário cinza quando não houver rastreio, à maneira do Moovit; quando houver GPS, diferenciar em verde com animação. Não confundir ausência de ETA por parada com ausência comprovada de GPS.\n\n## Questão de produto antes da implementação\nO GTFS disponível usa `frequencies.txt` sem `exact_times`: partidas são por intervalo, não horários exatos garantidos. Quando não houver posição GPS fresca, devemos (A, recomendado) exibir **faixa aproximada de passagem** em cinza com rótulo textual “Horário estimado pela programação · sem confirmação em tempo real” somente quando serviço/sentido/faixa forem inequívocos, mantendo “Sem horário disponível” nos demais casos; ou (B) mostrar HH:mm calculado por intervalo, explicitamente aproximado, assumindo maior risco de ônibus fantasma? Para o verde, exigir GPS fresco associado inequivocamente ao sentido/veículo e respeitar redução de movimento; ETA oficial desacompanhada de posição não deve receber selo GPS.\n\n## Escopo proposto\nREQ-006/009/010/013/015 → SPEC-005/007 / DES-001/002 → critérios e testes a definir após decisão. Manter prioridade de ETA oficial, não alterar referências Penpot sem aprovação e não ligar o coletor por conta desta issue. Ver #64–#67 para integração futura de rastreamento.\n\n## Estado\nBLOCKED: aguardando decisão sobre representação da programação e confirmação sobre distinção verde/GPS; implementação e critérios finais dependem da resposta.'",
  "workdir": "/home/hidekimsk/Projects/spbus"
}
```

https://github.com/hidekimaesaka/spbus/issues/77


---

## Assistant

_Thinking:_

**Explaining GPS Implementation**

I need to clarify the user's question directly. It's important to explain that the green GPS feature isn’t currently implemented. I should also mention the necessity to schedule headway using GTFS. It seems crucial to ensure the user understands the current limitations while also providing them with enough information about the scheduling aspect. I'll present this clearly and concisely so they get the full picture without feeling overwhelmed.

**Tool: question**

**Input:**
```json
{
  "questions": [
    {
      "header": "Horário sem GPS",
      "question": "O GTFS da SPTrans informa intervalos de partidas, não horários exatos. Como você prefere mostrar a programação em cinza quando não houver rastreamento?",
      "options": [
        {
          "label": "Faixa aproximada (Recommended)",
          "description": "Mostrar um intervalo de passagem em cinza, identificado como programação sem confirmação em tempo real; evita prometer um ônibus específico."
        },
        {
          "label": "Horário aproximado",
          "description": "Mostrar HH:mm em cinza com aviso de que é estimado; pode sugerir precisão que os dados não têm."
        }
      ]
    },
    {
      "header": "Verde com GPS",
      "question": "Confirma que a animação verde só deve aparecer quando houver posição GPS recente e associada com segurança ao ônibus e ao sentido (e ficar sem animação para quem prefere movimento reduzido)?",
      "options": [
        {
          "label": "Sim (Recommended)",
          "description": "Verde significa rastreamento GPS efetivo, não apenas previsão oficial."
        },
        {
          "label": "Não",
          "description": "Definir outro significado para o indicador verde."
        }
      ]
    }
  ]
}
```

User has answered your questions: "O GTFS da SPTrans informa intervalos de partidas, não horários exatos. Como você prefere mostrar a programação em cinza quando não houver rastreamento?"="Horário aproximado", "Confirma que a animação verde só deve aparecer quando houver posição GPS recente e associada com segurança ao ônibus e ao sentido (e ficar sem animação para quem prefere movimento reduzido)?"="Sim (Recommended)". You can now continue with the user's answers in mind.

---

## Assistant

_Thinking:_



**Tool: shell**

**Input:**
```json
{
  "command": "gh api repos/hidekimaesaka/spbus/issues/64 --jq '{title,state,body}'",
  "workdir": "/home/hidekimsk/Projects/spbus"
}
```

{"body":"Manter estado individual de veículo e sessão operacional, associar GPS ao percurso com continuidade e produzir velocidades e passagens qualificadas para os históricos.\n\n## Estado e contexto\n\nTODO para implementação. Revisão de arquitetura DEC-020 em andamento, solicitada pelo responsável antes de implementar. Etapa TRK-003, complexidade proposta 8 pontos. Prioridade imediata do plano é coleta histórica confiável. Esta revisão adapta a issue existente e preserva seu histórico.\n\n## Escopo\n\nProjetar capturas em candidatos do percurso e considerar direção, posição anterior, velocidade plausível, progresso e ambiguidade. Usar EWMA com alpha dependente do intervalo de captura. Separar inicialização, em percurso, parado, sem captura, fora do percurso e mudança/fim de sessão. Derivar passagens com intervalo de incerteza e censurar lacunas.\n\n## Especificações e rastreabilidade\n\nREQ-004/006/007/009/010/013/014/015 conforme parte afetada, SPEC-003/004/005/007, AC-07-03 / TC-07-03. Diretrizes de longo prazo recebidas; parâmetros e proposta detalhada permanecem para revisão.\n\n- [Plano do ETA Engine](https://github.com/hidekimaesaka/spbus/blob/docs/eta-engine-data-first/docs/architecture/eta-engine.md)\n- [ADR-0007 proposto](https://github.com/hidekimaesaka/spbus/blob/docs/eta-engine-data-first/docs/architecture/adr/0007-eta-engine-and-observation-history.md)\n- [SPEC-007](https://github.com/hidekimaesaka/spbus/blob/docs/eta-engine-data-first/docs/specs/vehicle-tracking.md)\n- [Pesquisa e evidências](https://github.com/hidekimaesaka/spbus/blob/docs/eta-engine-data-first/docs/architecture/live-transit-research.md)\n- [Plano e política de execução](https://github.com/hidekimaesaka/spbus/blob/docs/eta-engine-data-first/docs/plan.md)\n\n## Dependências\n\n#62 e #63.\n\n## Arquivos e implementação\n\nMódulos puros de geometria/estado/segmentos em src/server/eta, contrato de observações e testes de trajetórias/replay. Reutilizar cliente, cache, testes e contratos existentes. Registrar início e decisões na issue, atualizar fontes canônicas e executar primeiro a menor entrega verificável do escopo.\n\n## Critérios de aceitação\n\n- [ ] Transição pura recebe observação, versão de percurso, estado, configuração e tempo explícitos, com desempate determinístico.\n- [ ] Duplicatas, GPS fora de ordem, parado, salto, via paralela, cruzamento, garagem, sentido/viagem diferentes e nova volta têm fixtures e rejeições rastreáveis.\n- [ ] Viagem-modelo GTFS e jornada operacional possuem identidades distintas; reinícios e versão nova do percurso têm política explícita.\n- [ ] EWMA preserva velocidade zero e reinicializa após lacuna longa, sem divisão por zero ou suavização de salto impossível.\n- [ ] Passagem referencia evidências e ocorrência, preserva intervalo de captura e qualidade, e diferencia inferência de confirmação em campo.\n\n## Validação e conclusão\n\n- [ ] Fixtures pertinentes ao critério e aos casos extremos da etapa.\n- [ ] Typecheck, lint, formatação, testes pertinentes e build aprovados, com CI do PR e da integração.\n- [ ] Playwright nos fluxos afetados, Python para importador e testes de falha/recuperação para persistência.\n- [ ] Evidências, parâmetros, hipóteses, decisões, PR/commit e limitações vinculados à issue.\n- [ ] Spec/ADR/rastreabilidade coerentes e integração verificada antes de encerrar.\n\n## Decisões e limites\n\nHost, persistência, retenção, custo, limites operacionais e limiares de promoção precisam de decisão registrada antes da parte dependente. A escolha inicial favorece módulos TypeScript, estatística simples e um escritor por arquivo. Kalman, HMM, ML e infraestrutura distribuída exigem comparação posterior com o baseline simples. Dados de usuários continuam restritos às políticas de privacidade existentes. A persistência operacional utiliza campos permitidos dos ônibus e mantém segredos e dados dos passageiros fora do histórico.\n\n## Registro de progresso\n\nPlanejada em 27/12/2026 e revisada após diretrizes DEC-020. Código desta evolução ainda em planejamento. Na 001, a execução atual é análise/documentação. Permanecem critérios e decisões acima.\n","state":"open","title":"003 — Rastrear veículos com map matching, EWMA e passagens"}


**Tool: shell**

**Input:**
```json
{
  "command": "gh api repos/hidekimaesaka/spbus/issues/65 --jq '{title,state,body}'",
  "workdir": "/home/hidekimsk/Projects/spbus"
}
```

{"body":"Calcular chegadas no backend a partir de posição e segmentos, reutilizar resultados entre usuários e registrar fonte, idade e confiança de cada previsão.\n\n## Estado e contexto\n\nTODO para implementação. Revisão de arquitetura DEC-020 em andamento, solicitada pelo responsável antes de implementar. Etapa TRK-004, complexidade proposta 8 pontos. Prioridade imediata do plano é coleta histórica confiável. Esta revisão adapta a issue existente e preserva seu histórico.\n\n## Escopo\n\nExtrair o baseline puro da #58 preservando chamadores. Introduzir motor por segmentos com fração restante do trecho atual, durações admissíveis e registro de forecasts. Comparar candidato em modo de observação antes de promover. Manter ETA oficial recente e consistente prioritária, referência recente GTFS/fixo como fallback e cálculo por posição independente da existência de ETA oficial.\n\n## Especificações e rastreabilidade\n\nREQ-004/006/007/009/010/013/014/015 conforme parte afetada, SPEC-003/004/005/007, AC-07-04 / TC-07-04. Diretrizes de longo prazo recebidas; parâmetros e proposta detalhada permanecem para revisão.\n\n- [Plano do ETA Engine](https://github.com/hidekimaesaka/spbus/blob/docs/eta-engine-data-first/docs/architecture/eta-engine.md)\n- [ADR-0007 proposto](https://github.com/hidekimaesaka/spbus/blob/docs/eta-engine-data-first/docs/architecture/adr/0007-eta-engine-and-observation-history.md)\n- [SPEC-007](https://github.com/hidekimaesaka/spbus/blob/docs/eta-engine-data-first/docs/specs/vehicle-tracking.md)\n- [Pesquisa e evidências](https://github.com/hidekimaesaka/spbus/blob/docs/eta-engine-data-first/docs/architecture/live-transit-research.md)\n- [Plano e política de execução](https://github.com/hidekimaesaka/spbus/blob/docs/eta-engine-data-first/docs/plan.md)\n\n## Dependências\n\n#64 e #58. Promoção depende da validação da 006 e dos limiares aprovados.\n\n## Arquivos e implementação\n\nsrc/client/route.ts, src/shared/contracts.ts, src/server/app.ts, módulos ETA/replay, src/client/Results.tsx, src/client/useRouteData.ts e e2e/journey.spec.ts. Reutilizar cliente, cache, testes e contratos existentes. Registrar início e decisões na issue, atualizar fontes canônicas e executar primeiro a menor entrega verificável do escopo.\n\n## Critérios de aceitação\n\n- [ ] Motor puro usa entradas/versionamento/relógio explícitos e o mesmo código executa no replay.\n- [ ] Com GPS recente e associação válida, produzir ETA para próximas ocorrências sem depender de âncora oficial; excluir veículo já passado e volta incompatível.\n- [ ] Escolha oficial usa frescor e consistência verificáveis; correção por âncora do mesmo veículo é limitada e registrada.\n- [ ] Forecast inclui source, emittedAt/evidenceAt, versões, alvo/veículo quando conhecido, confidence ordinal e reasonCodes. Leituras do cache preservam emissão e idade.\n- [ ] Cache por sentido/percurso/modelo/dados compartilha trabalho entre passageiros e respeita orçamento combinado.\n- [ ] UI mantém ponto próximo e próxima chegada no topo, origem breve e incerteza sem precisão artificial; migração preserva contratos e fallback de cinco minutos/60 s.\n\n## Validação e conclusão\n\n- [ ] Fixtures pertinentes ao critério e aos casos extremos da etapa.\n- [ ] Typecheck, lint, formatação, testes pertinentes e build aprovados, com CI do PR e da integração.\n- [ ] Playwright nos fluxos afetados, Python para importador e testes de falha/recuperação para persistência.\n- [ ] Evidências, parâmetros, hipóteses, decisões, PR/commit e limitações vinculados à issue.\n- [ ] Spec/ADR/rastreabilidade coerentes e integração verificada antes de encerrar.\n\n## Decisões e limites\n\nHost, persistência, retenção, custo, limites operacionais e limiares de promoção precisam de decisão registrada antes da parte dependente. A escolha inicial favorece módulos TypeScript, estatística simples e um escritor por arquivo. Kalman, HMM, ML e infraestrutura distribuída exigem comparação posterior com o baseline simples. Dados de usuários continuam restritos às políticas de privacidade existentes. A persistência operacional utiliza campos permitidos dos ônibus e mantém segredos e dados dos passageiros fora do histórico.\n\n## Registro de progresso\n\nPlanejada em 27/12/2026 e revisada após diretrizes DEC-020. Código desta evolução ainda em planejamento. Na 001, a execução atual é análise/documentação. Permanecem critérios e decisões acima.\n","state":"open","title":"004 — Desacoplar motor ETA e compartilhar previsões com proveniência"}


**Tool: grep**

**Input:**
```json
{
  "pattern": "frequencies|headway|exact_times",
  "path": "src",
  "limit": 80
}
```

No matches found

**Tool: shell**

**Input:**
```json
{
  "command": "git status --short && git branch --show-current",
  "workdir": "/home/hidekimsk/Projects/spbus"
}
```

main


---

## Assistant

_Thinking:_

**Documenting task specifications**

I think I should focus on creating a documentation plan for now, since the user expects implementation, but frequencies aren't available yet. It seems best to document the decision-making process and specifications rather than claiming immediate implementation. I wonder if the user wants to get started; maybe I should create a task specification and keep a record of everything. It’s important to clarify the reasons for no immediate action.

Você escolheu **HH:mm aproximado em cinza**, com aviso de que vem da programação, e **verde animado apenas com GPS recente e confiável**. Há uma limitação importante: o app ainda não importa os intervalos de partidas do GTFS nem associa GPS às chegadas exibidas. Vou registrar essa decisão na especificação e na issue, sem pintar as previsões atuais de verde indevidamente.

**Tool: shell**

**Input:**
```json
{
  "command": "gh issue comment 77 --body '## Decisão do responsável — 27/12/2026\n\n**Contexto:** o GTFS da SPTrans usa frequências sem `exact_times`; o app atual não importa essas frequências e ainda não associa posição GPS às ETAs exibidas.\n**Alternativas:** faixa de passagem aproximada (menor falsa precisão) ou HH:mm aproximado (formato preferido pelo responsável, com risco maior de ônibus fantasma).\n**Decisão:** o responsável escolheu HH:mm aproximado em cinza, identificado textualmente como horário da programação sem confirmação em tempo real. Confirmou indicador verde animado exclusivamente para posição GPS recente e inequivocamente associada ao veículo/sentido, respeitando preferência por movimento reduzido. ETA oficial sem GPS comprovado não recebe indicador verde.\n**Impacto:** SPEC-005/007, REQ-006/010/015; preparar importação de frequencies/calendar e vínculo com viagem/sentido/dia de serviço, política de cálculo e expiração, testes de virada de dia, exceções, intervalos e ambiguidades. Integração verde depende de #64/#65 e gate #67. Sem habilitar coleta nem alterar Penpot. Não inferir horário exato de uma frequência sem fase conhecida.\n**Situação:** decisão de apresentação definida; cálculo da referência programada e critérios de precisão ainda requerem implementação/validação. Issue permanece aberta.'",
  "workdir": "/home/hidekimsk/Projects/spbus"
}
```

https://github.com/hidekimaesaka/spbus/issues/77#issuecomment-8121812693


---

## Assistant

_Thinking:_

**Clarifying document edits**

I see that I need to edit the canonical specifications to address conflicts with the existing content. It looks like a note might be required, perhaps to highlight the need for a forecast. I'm considering proposing a separate section for clarity and better organization. I'll make sure to be concise in my edits to avoid any confusion and ensure everything is clear and easy to follow.

**Tool: patch**

**Input:**
```json
{
  "patchText": "*** Begin Patch\n*** Update File: docs/specs/arrival-predictions.md\n@@\n TC-05-06/07/08 em `tests/arrival-estimation.test.ts`, `tests/test_update_stop_catalog.py` e `e2e/journey.spec.ts`. A precisão real exige comparação com chegadas observadas. Pesquisa e evolução por posição/shape em [live-transit-research](../architecture/live-transit-research.md).\n+\n+## Horário programado sem rastreio — decisão do responsável / issue #77\n+\n+Em 27/12/2026, o responsável escolheu exibir **HH:mm aproximado em cinza**, identificado por texto como “Horário aproximado da programação · sem confirmação em tempo real”, quando não houver rastreamento GPS comprovado. O indicador verde animado fica reservado a posição GPS recente e associada inequivocamente ao veículo, percurso e sentido; respeitar `prefers-reduced-motion` e fornecer rótulo textual independente da cor. ETA oficial sem evidência GPS associada não recebe o indicador verde. Ausência de ETA por parada, por si só, não comprova ausência de GPS.\n+\n+**Ainda não implementado.** O GTFS disponível usa `frequencies.txt` sem `exact_times`: intervalo entre partidas não determina fase nem um horário pontual garantido. Antes de mostrar HH:mm, importar e validar frequência, calendário/exceções, dia de serviço, percurso e ocorrência da parada; definir uma referência calculável e explicitamente aproximada, sua validade e a política para ambiguidades e horários passados. Sem referência defensável, manter “Sem previsão no momento” em vez de inventar partida. Horário programado não substitui ETA oficial nem previsões calculadas segundo as regras vigentes; não deve parecer uma chegada confirmada. Testar faixas, virada de dia, serviço inativo, trajetos ambíguos, frescor do GPS e movimento reduzido. A apresentação GPS depende das etapas #64/#65 e da validação #67; acompanhar implementação nesta [issue #77](https://github.com/hidekimaesaka/spbus/issues/77).\n*** End Patch"
}
```

Success. Updated the following files:
M docs/specs/arrival-predictions.md

---

## Assistant

_Thinking:_

**Considering document planning**

I’m thinking about whether to document the plan and ensure traceability. It might seem not strictly necessary at first, but traceability can be useful. It helps track changes and maintain organization, especially if decisions need to be revisited later. Maybe I’ll lean toward updating traceability after all, since it could clarify things in the long run. I'll keep it in mind as I move forward with the planning.

**Tool: patch**

**Input:**
```json
{
  "patchText": "*** Begin Patch\n*** Update File: docs/traceability.md\n@@\n REQ-006/007/010 → [SPEC-005](specs/arrival-predictions.md) / DES-001/002 → [#75](https://github.com/hidekimaesaka/spbus/issues/75) → AC-MVP-01 / AC-05-04 → TC-MVP-01 (`tests/client.test.tsx`, `tests/refresh.test.tsx`, `e2e/journey.spec.ts`). A interface não promete contagem regressiva baseada em dados desatualizados; não depende da ativação do ETA Engine.\n+\n+## Programação aproximada e indicador GPS\n+\n+REQ-006/010/015 → [SPEC-005](specs/arrival-predictions.md) / SPEC-007 / DES-001/002 → [#77](https://github.com/hidekimaesaka/spbus/issues/77) (aberta) → critérios e testes a definir antes da implementação. HH:mm aproximado em cinza exige referência programada defensável; verde animado exige GPS recente associado e depende de #64/#65/#67. Não alterar as referências Penpot sem aprovação.\n*** End Patch"
}
```

Success. Updated the following files:
M docs/traceability.md

---

## Assistant

**Tool: shell**

**Input:**
```json
{
  "command": "git diff --check && git status --short",
  "workdir": "/home/hidekimsk/Projects/spbus"
}
```

 M docs/specs/arrival-predictions.md
 M docs/traceability.md


---

## Assistant

_Thinking:_



**Tool: shell**

**Input:**
```json
{
  "command": "gh issue comment 77 --body 'Registro documental nesta sessão: SPEC-005 (`docs/specs/arrival-predictions.md`) e rastreabilidade (`docs/traceability.md`) atualizadas localmente com a decisão e limites; `git diff --check` passou. Sem código, PR, testes de comportamento ou integração nesta etapa. Próximo passo: especificar fonte/fase defensável do HH:mm a partir do GTFS e seus critérios/testes, implementar importação e UI; integrar verde somente após associação GPS válida em #64/#65. Manter aberta.'",
  "workdir": "/home/hidekimsk/Projects/spbus"
}
```

https://github.com/hidekimaesaka/spbus/issues/77#issuecomment-8121816094


---

## User

quero usar a mesma que o moovit usa, ele mostra um horario cinzinha e se tiver gps ele coloca a animacao em verde. quero o horario cinzinha pra quando nao temos rastreio.

---

## User

continue

---

## Assistant

_Thinking:_

**Inspecting documents and status**

I need to check the documentation and current status of the skill. It's essential to ensure everything is functioning correctly and that I fully understand the necessary guidelines. I'll look through the relevant materials carefully to clarify any uncertainties. I'm curious about whether there's anything I may have missed or overlooked, so I’ll take my time to ensure I have a comprehensive view. Let's make sure I'm up to date on everything!

**Tool: skill**

**Input:**
```json
{
  "id": "spec-driven-development"
}
```

<skill_content name="spec-driven-development">
# Skill: spec-driven-development

# Spec-Driven Development

## Core principles

- The repository is the source of truth.
- Conversation history is not a project dependency.
- Agents and models must be interchangeable.
- Every task must be independently executable.
- Prefer small, objectively verifiable tasks.
- Never assume undocumented requirements.

## Repository structure

AGENTS.md
docs/
  requirements.md
  architecture.md
  specs/
  tasks/
  adr/

Adapt this structure to existing project conventions.

## Planning

1. Inspect the repository.
2. Clarify requirements with the user.
3. Document functional and non-functional requirements.
4. Define architecture and technical contracts.
5. Document relevant architectural decisions.
6. Decompose implementation into small, ordered tasks.
7. Validate dependencies and acceptance criteria.
8. Obtain user approval before finalizing the plan.

## Task format

Every task must contain:

- Unique identifier and title.
- Status: TODO, IN_PROGRESS, BLOCKED or DONE.
- Objective and context.
- Dependencies.
- Specification references.
- Relevant files and modules.
- Detailed implementation instructions.
- Technical constraints.
- Out-of-scope items.
- Acceptance criteria.
- Required tests.
- Validation commands.
- Progress log.
- Remaining work.
- Definition of done.

## Implementation

1. Read AGENTS.md.
2. Read the assigned task and referenced specifications.
3. Inspect git status and git diff.
4. Verify task dependencies.
5. Set task status to IN_PROGRESS.
6. Implement only the assigned task.
7. Record progress after meaningful implementation steps.
8. Execute required validation commands.
9. Record actual test results.
10. Mark the task DONE only when acceptance criteria are met.

Do not automatically start another task.

## Context recovery

When resuming an interrupted task:

1. Read the task document.
2. Read its progress log and remaining work.
3. Inspect git status and git diff.
4. Inspect relevant implementation files.
5. Reconcile documented progress with actual code.
6. Continue from the first incomplete acceptance criterion.

Never depend on previous conversation history.
Never discard existing changes without authorization.

## GitHub integration

- Use GitHub Issues to track tasks.
- Each issue must reference its task document.
- Avoid duplicating specifications in issues.
- Keep task identifiers consistent.
- Use one branch per task when appropriate.
- Do not commit, push or merge without authorization.

## Efficiency

- Read only relevant files.
- Avoid repeated inspection of unchanged files.
- Avoid unnecessary explanations.
- Do not expand task scope.
- Stop retrying after two unsuccessful attempts.
- Document blockers before stopping.
- Escalate architectural decisions to the planner.

## Review

- Validate implementation against specifications.
- Inspect relevant Git changes.
- Verify acceptance criteria and test evidence.
- Report findings with file and line references.
- Never invent successful validation results.

## Completion

Report:

- Task identifier and status.
- Modified files.
- Acceptance criteria results.
- Tests executed.
- Remaining work and blockers.

Persist all information required for another agent
to continue without access to the current session.

Base directory for this skill: /home/hidekimsk/.agents/skills/spec-driven-development
Relative paths in this skill (e.g., scripts/, reference/) are relative to this base directory.
Note: file list is sampled.

<skill_files>
</skill_files>
</skill_content>

---

## Assistant

**Tool: shell**

**Input:**
```json
{
  "command": "git status --short && git diff -- docs/specs/arrival-predictions.md docs/traceability.md",
  "workdir": "/home/hidekimsk/Projects/spbus"
}
```

 M docs/specs/arrival-predictions.md
 M docs/traceability.md
diff --git a/docs/specs/arrival-predictions.md b/docs/specs/arrival-predictions.md
index 9f0e194..f5ea2ff 100644
--- a/docs/specs/arrival-predictions.md
+++ b/docs/specs/arrival-predictions.md
@@ -55,3 +55,9 @@ Exibir junto do tempo “Estimativa calculada · tempo programado” ou “Estim
 | AC-05-08 | ETA oficial e cálculo disponíveis | escolher próxima chegada | ETA oficial prioritária e sentido isolado |
 
 TC-05-06/07/08 em `tests/arrival-estimation.test.ts`, `tests/test_update_stop_catalog.py` e `e2e/journey.spec.ts`. A precisão real exige comparação com chegadas observadas. Pesquisa e evolução por posição/shape em [live-transit-research](../architecture/live-transit-research.md).
+
+## Horário programado sem rastreio — decisão do responsável / issue #77
+
+Em 27/12/2026, o responsável escolheu exibir **HH:mm aproximado em cinza**, identificado por texto como “Horário aproximado da programação · sem confirmação em tempo real”, quando não houver rastreamento GPS comprovado. O indicador verde animado fica reservado a posição GPS recente e associada inequivocamente ao veículo, percurso e sentido; respeitar `prefers-reduced-motion` e fornecer rótulo textual independente da cor. ETA oficial sem evidência GPS associada não recebe o indicador verde. Ausência de ETA por parada, por si só, não comprova ausência de GPS.
+
+**Ainda não implementado.** O GTFS disponível usa `frequencies.txt` sem `exact_times`: intervalo entre partidas não determina fase nem um horário pontual garantido. Antes de mostrar HH:mm, importar e validar frequência, calendário/exceções, dia de serviço, percurso e ocorrência da parada; definir uma referência calculável e explicitamente aproximada, sua validade e a política para ambiguidades e horários passados. Sem referência defensável, manter “Sem previsão no momento” em vez de inventar partida. Horário programado não substitui ETA oficial nem previsões calculadas segundo as regras vigentes; não deve parecer uma chegada confirmada. Testar faixas, virada de dia, serviço inativo, trajetos ambíguos, frescor do GPS e movimento reduzido. A apresentação GPS depende das etapas #64/#65 e da validação #67; acompanhar implementação nesta [issue #77](https://github.com/hidekimaesaka/spbus/issues/77).
diff --git a/docs/traceability.md b/docs/traceability.md
index 1e8b503..ef8fc5d 100644
--- a/docs/traceability.md
+++ b/docs/traceability.md
@@ -104,3 +104,7 @@ REQ-004/006/007/009/010/013/014/015 → SPEC-007 / ADR-0007 proposto → TRK-001
 ## Melhoria imediata da experiência de previsões
 
 REQ-006/007/010 → [SPEC-005](specs/arrival-predictions.md) / DES-001/002 → [#75](https://github.com/hidekimaesaka/spbus/issues/75) → AC-MVP-01 / AC-05-04 → TC-MVP-01 (`tests/client.test.tsx`, `tests/refresh.test.tsx`, `e2e/journey.spec.ts`). A interface não promete contagem regressiva baseada em dados desatualizados; não depende da ativação do ETA Engine.
+
+## Programação aproximada e indicador GPS
+
+REQ-006/010/015 → [SPEC-005](specs/arrival-predictions.md) / SPEC-007 / DES-001/002 → [#77](https://github.com/hidekimaesaka/spbus/issues/77) (aberta) → critérios e testes a definir antes da implementação. HH:mm aproximado em cinza exige referência programada defensável; verde animado exige GPS recente associado e depende de #64/#65/#67. Não alterar as referências Penpot sem aprovação.


**Tool: read**

**Input:**
```json
{
  "path": "README.md"
}
```

Read file README.md, lines 1-486
1: # spbus
2: 
3: Aplicação web responsiva para consultar a chegada dos ônibus de São Paulo, com foco na acessibilidade e na autonomia de pessoas idosas. O spbus usa a API Olho Vivo da SPTrans para apresentar as previsões de chegada das linhas e identificar o ponto monitorado mais próximo do usuário.
4: 
5: **Situação atual:** jornada funcional do MVP implementada e piloto HTTPS publicado no Azure App Service F1 Free. APK Android assinado disponível para validação com usuário. Testes unitários, integração e navegador passaram; validação humana e gate de produção permanecem abertos.
6: 
7: [**Abrir piloto web**](https://spbus-hidekimsk.azurewebsites.net/) · [**Baixar APK Android**](https://github.com/hidekimaesaka/spbus/releases/download/v0.1.0-pilot/spbus.apk) · [Release](https://github.com/hidekimaesaka/spbus/releases/tag/v0.1.0-pilot)
8: 
9: [Plano de desenvolvimento](docs/plan.md) · [Roadmap](docs/roadmap.md) · [Issues](https://github.com/hidekimaesaka/spbus/issues) · [Milestones](https://github.com/hidekimaesaka/spbus/milestones) · [Penpot](https://design.penpot.app/?screen=workspace&team-id=abd6e11f-0a53-80b6-8009-1e528f244652&file-id=abd6e11f-0a53-80b6-8009-1e541f48d754&page-id=abd6e11f-0a53-80b6-8009-1e541f48d755)
10: 
11: ## Telas do aplicativo
12: 
13: ### Celular
14: 
15: | Pesquisa da linha | Seleção do sentido | Previsões e ponto mais próximo |
16: | :---: | :---: | :---: |
17: | <img src="docs/screenshots/pesquisa-mobile.png" alt="Tela de pesquisa com campo para o número da linha e botão Pesquisar" width="240"> | <img src="docs/screenshots/sugestoes-mobile.png" alt="Sugestões da linha 175T-10 nos sentidos Metrô Jabaquara e Metrô Santana" width="240"> | <img src="docs/screenshots/resultado-mobile.png" alt="Resultado da linha com ponto mais próximo em destaque, previsão de seis minutos e lista de paradas" width="240"> |
18: 
19: ### Computador
20: 
21: ![Resultado no desktop, com resumo do ponto mais próximo à esquerda e lista de paradas e previsões à direita](docs/screenshots/resultado-desktop.png)
22: 
23: Capturas anteriores às revisões de paleta e hierarquia DEC-018/019, com dados, previsões de chegada e localização de demonstração.
24: 
25: ## Sumário
26: 
27: - [Telas do aplicativo](#telas-do-aplicativo)
28: - [Objetivo e escopo](#objetivo-e-escopo)
29: - [Experiência do usuário](#experiência-do-usuário)
30: - [Requisitos funcionais](#requisitos-funcionais)
31: - [Design e acessibilidade](#design-e-acessibilidade)
32: - [Arquitetura](#arquitetura)
33: - [Integração com a SPTrans](#integração-com-a-sptrans)
34: - [Atualização e resiliência](#atualização-e-resiliência)
35: - [Geolocalização e privacidade](#geolocalização-e-privacidade)
36: - [Organização do repositório](#organização-do-repositório)
37: - [Especificações e documentação](#especificações-e-documentação)
38: - [Plano de desenvolvimento](#plano-de-desenvolvimento)
39: - [Como contribuir](#como-contribuir)
40: - [Testes e critérios de qualidade](#testes-e-critérios-de-qualidade)
41: - [Deployment e observabilidade](#deployment-e-observabilidade)
42: - [Referências](#referências)
43: 
44: ## Objetivo e escopo
45: 
46: A principal necessidade é responder rapidamente à pergunta **quanto tempo falta para meu ônibus chegar ao ponto mais próximo?**
47: 
48: O público prioritário são pessoas idosas, que devem conseguir fazer a consulta sem assistência, com uma interface de alto contraste, textos legíveis, poucas ações e informação direta. A aplicação funciona em navegadores mobile e desktop, em português brasileiro.
49: 
50: O MVP contempla a pesquisa por código completo ou parcial, escolha do sentido, lista de paradas do sentido, endereços disponíveis, previsões de chegada, localização opcional, distância aproximada e restauração da última linha selecionada.
51: 
52: Login, cadastro, perfis, menus complexos, onboarding obrigatório, mapas, roteamento a pé, e planejamento de viagens estão fora do escopo inicial. A DEC-019 aprova estimativas complementares identificadas, conforme SPEC-005.
53: 
54: O GTFS oficial fornece as paradas físicas do sentido escolhido quando código e destino têm correspondência inequívoca. O Olho Vivo fornece previsões, restritas aos pontos monitorados, e complementa a lista com pontos previstos. Ausência de correspondência GTFS implica cobertura parcial explícita, com o rótulo “Ponto monitorado mais próximo”. Consulte [ADR-0006](docs/architecture/adr/0006-gtfs-stop-catalog.md).
55: 
56: Documentos de referência: [visão](docs/product/vision.md), [requisitos](docs/product/requirements.md), [jornadas](docs/product/user-journeys.md) e [ADR-0002](docs/architecture/adr/0002-transit-data-sources.md).
57: 
58: ## Experiência do usuário
59: 
60: ```mermaid
61: flowchart TD
62:     A[Abrir aplicativo] --> B{Última linha disponível?}
63:     B -->|Sim| R[Restaurar linha e sentido]
64:     B -->|Não| C[Digitar código]
65:     C --> D[Visualizar sugestões com destino]
66:     D --> E[Selecionar linha e sentido]
67:     E --> R
68:     R --> F[Exibir paradas e previsões]
69:     F --> G{Solicitar localização?}
70:     G -->|Sim| H[Calcular ponto monitorado mais próximo]
71:     G -->|Não| I[Manter lista de paradas]
72:     H --> J[Atualizar previsões]
73:     I --> J
74:     J --> K[Pesquisar outra linha]
75:     K --> C
76: ```
77: 
78: ### Pesquisa
79: 
80: O usuário digita, por exemplo, `175` ou `175T-10`. A pesquisa disponibiliza sugestões com o código e o destino por extenso. Cada sentido possui uma opção própria. Ao selecionar uma opção, o resultado carrega diretamente.
81: 
82: A busca é acionada a partir de dois caracteres, usa debounce de 350 ms e apresenta seu estado de carregamento, ausência de resultados ou falha. A seleção também funciona por teclado, com foco acessível e confirmação por Enter.
83: 
84: ### Resultado
85: 
86: O resultado identifica a linha e o destino selecionados. No resumo da parada próxima, o tempo restante recebe o maior destaque, acompanhado do horário previsto, endereço, distância e indicador de atualização. A lista das demais paradas aparece abaixo do resumo, em coluna única, com informações do sentido selecionado.
87: 
88: Exemplo ilustrativo de conteúdo:
89: 
90: ```text
91: 175T-10
92: Sentido Metrô Santana
93: 
94: Ponto mais próximo
95: 6 min
96: Chegada prevista às 14:36
97: Av. Imirim, 2135
98: Distância aproximada: 180 m
99: 
100: Última atualização às 14:30
101: ```
102: 
103: Os valores do exemplo são ilustrativos e não representam uma consulta ao vivo.
104: 
105: ### Estados e recuperação
106: 
107: | Situação | Comportamento esperado |
108: |---|---|
109: | Buscando linhas | Feedback de carregamento com entrada disponível |
110: | Nenhuma linha encontrada | Mensagem clara e possibilidade de corrigir a consulta |
111: | Sem previsão em uma parada | Manter a parada e exibir “Sem previsão no momento” |
112: | Sem paradas disponíveis | Informar ausência de cadastro e monitoramento |
113: | Endereço ausente | Exibir o nome e informar que o endereço está indisponível |
114: | Localização não solicitada | Ação “Encontrar ponto mais próximo” |
115: | Localização negada ou indisponível | Manter consulta e permitir nova tentativa voluntária |
116: | Localização imprecisa | Informar aproximação |
117: | Falha de conexão | Exibir aviso, dados conhecidos identificados e ação de recuperação |
118: | Previsões antigas | Indicar última atualização e suspender contagem conforme a política de frescor |
119: | Armazenamento local indisponível | Permitir pesquisa normalmente |
120: 
121: ## Requisitos funcionais
122: 
123: Cada requisito possui um identificador estável e uma especificação canônica. Os detalhes, fluxos, regras de negócio, edge cases e critérios de aceitação estão nos documentos vinculados.
124: 
125: | Requisito | Descrição | Especificação |
126: |---|---|---|
127: | REQ-001 | Pesquisar linha por código completo ou parcial | [SPEC-001](docs/specs/line-search.md) |
128: | REQ-002 | Exibir sugestões com destino e sentido | [SPEC-002](docs/specs/autocomplete.md) |
129: | REQ-003 | Selecionar o sentido diretamente | [SPEC-002](docs/specs/autocomplete.md) |
130: | REQ-004 | Listar as paradas do sentido | [SPEC-003](docs/specs/route-tracking.md) |
131: | REQ-005 | Apresentar endereços disponíveis | [SPEC-003](docs/specs/route-tracking.md) |
132: | REQ-006 | Exibir minutos restantes e horário previsto | [SPEC-005](docs/specs/arrival-predictions.md) |
133: | REQ-007 | Encontrar a parada física mais próxima do sentido | [SPEC-004](docs/specs/nearest-stop.md) |
134: | REQ-008 | Exibir distância aproximada em linha reta | [SPEC-004](docs/specs/nearest-stop.md) |
135: | REQ-009 | Atualizar previsões automaticamente | [SPEC-005](docs/specs/arrival-predictions.md) |
136: | REQ-010 | Indicar atualização dos dados | [SPEC-005](docs/specs/arrival-predictions.md) |
137: | REQ-011 | Restaurar a última linha e sentido | [SPEC-006](docs/specs/local-persistence.md) |
138: | REQ-012 | Solicitar permissão contextual de localização | [SPEC-004](docs/specs/nearest-stop.md) |
139: | REQ-013 | Tratar erros e indisponibilidades | [Requisitos](docs/product/requirements.md) e todas as specs |
140: | REQ-014 | Interface responsiva | [Design system](docs/design/design-system.md) |
141: | REQ-015 | Conformidade WCAG 2.2 AA | [Acessibilidade](docs/design/accessibility.md) |
142: 
143: ## Design e acessibilidade
144: 
145: A identidade utiliza fundo claro, texto escuro, ações azuis e separadores definidos, conforme DEC-018 aprovada na issue #57. O ponto próximo recebe fundo azul-claro, borda azul e rótulo explícito. Falhas usam vermelho escuro com mensagem textual de recuperação.
146: 
147: ### Referências visuais
148: 
149: O [arquivo spbus no Penpot](https://design.penpot.app/?screen=workspace&team-id=abd6e11f-0a53-80b6-8009-1e528f244652&file-id=abd6e11f-0a53-80b6-8009-1e541f48d754&page-id=abd6e11f-0a53-80b6-8009-1e541f48d755) contém três imagens de referência.
150: 
151: | ID | Referência | Dimensão da imagem |
152: |---|---|---|
153: | DES-001 | Resultado mobile | 941 × 1672 |
154: | DES-002 | Resultado desktop | 1672 × 941 |
155: | DES-003 | Pesquisa, sugestões e resultado mobile | 1536 × 1024 |
156: 
157: As dimensões são das imagens rasterizadas. Família e tamanho tipográficos exatos, espaçamentos CSS e comportamento interativo foram definidos nas especificações a partir da análise visual, com validação futura. Os IDs das formas e limitações do MCP estão registrados na [revisão de design](docs/design/design-review.md).
158: 
159: ### Design system
160: 
161: | Token | Valor |
162: |---|---|
163: | Fundo | `#F8FAFC` |
164: | Texto principal | `#0F172A` |
165: | Texto secundário | `#475569` |
166: | Bordas | `#64748B` |
167: | Fundo de destaque | `#EFF6FF` |
168: | Texto de destaque | `#0F172A` |
169: 
170: Fonte proposta e aprovada: Atkinson Hyperlegible Next, com fallback para fonte sem serifa do sistema. Os controles terão áreas de interação de pelo menos 48 × 48 CSS px. Os minutos recebem maior escala visual do que o horário absoluto.
171: 
172: No mobile, o resumo do ponto fica antes da lista. No desktop, o resumo também precede a lista, em coluna única. O layout deve refluir para uma coluna, guardar a ordem semântica e acomodar textos extensos.
173: 
174: ### Acessibilidade
175: 
176: - WCAG 2.2 nível AA, contrastes normativos e foco perceptível.
177: - Operação por teclado e leitores de tela.
178: - Combobox acessível e sugestões selecionáveis por toque.
179: - Redimensionamento de texto a 200% e reflow a 320 CSS px.
180: - Compatibilidade com teclado virtual e zoom do navegador.
181: - Mensagens de estado textuais e anúncios acessíveis.
182: - Atualização sem deslocamento do foco ou da rolagem.
183: 
184: A validação automatizada executada está registrada no relatório de validação. A verificação com leitor de tela real e participantes idosos permanece pendente.
185: 
186: Consulte [design system](docs/design/design-system.md), [acessibilidade](docs/design/accessibility.md) e [revisão de design](docs/design/design-review.md).
187: 
188: ## Arquitetura
189: 
190: O projeto adota um monólito web em TypeScript, com frontend e backend no mesmo repositório e serviço de produção. O servidor é responsável pela sessão e pelas chamadas à SPTrans. O navegador apresenta os resultados e calcula a distância.
191: 
192: | Camada | Tecnologia | Responsabilidade |
193: |---|---|---|
194: | Interface | React e TypeScript | Pesquisa, sugestões, resultados e estados |
195: | Build | Vite | Desenvolvimento e build do frontend |
196: | Servidor | Fastify e TypeScript | HTTP, sessão externa, contratos, erros e cache |
197: | Dados compartilhados | TypeScript | Tipos e contratos internos |
198: | Persistência | LocalStorage | Última seleção |
199: | Cache | Memória do servidor | Redução de consultas à SPTrans |
200: | Geolocalização | API do navegador | Localização opcional |
201: | Testes | Vitest, Fastify Inject, Playwright, axe-core | Qualidade funcional e acessibilidade |
202: 
203: ```mermaid
204: flowchart LR
205:     U[Navegador] --> F[Frontend React]
206:     F --> L[LocalStorage]
207:     F --> G[Geolocalização]
208:     F -->|HTTPS, mesmo domínio| B[API Fastify]
209:     B --> C[Cache em memória]
210:     B --> S[Cliente SPTrans]
211:     S -->|HTTPS, sessão| O[Olho Vivo]
212: ```
213: 
214: A arquitetura evita banco de dados, serviços distribuídos, filas e Redis até que exista uma necessidade comprovada. Os trade-offs e a decisão estão descritos em [ADR-0001](docs/architecture/adr/0001-application-architecture.md).
215: 
216: ### Contratos internos previstos
217: 
218: | Método | Rota | Resultado |
219: |---|---|---|
220: | GET | `/api/lines?query=175` | Opções de linha e sentido |
221: | GET | `/api/lines/:lineId/stops` | Paradas, endereços e coordenadas disponíveis |
222: | GET | `/api/lines/:lineId/predictions` | Previsões agrupadas por parada e metadados de atualização |
223: 
224: `lineId` corresponde ao identificador da SPTrans específico do sentido. Os tipos, formatos, códigos HTTP, tratamento de dados inválidos e envelopes de erro estão definidos em [fluxo de dados](docs/architecture/data-flow.md). A issue [#3](https://github.com/hidekimaesaka/spbus/issues/3) implementará esses contratos.
225: 
226: ## Integração com a SPTrans
227: 
228: A API documentada é a versão 2.1 e usa HTTPS.
229: 
230: Base: `https://api.olhovivo.sptrans.com.br/v2.1`
231: 
232: Endpoints principais:
233: 
234: | Método | Endpoint | Parâmetro principal |
235: |---|---|---|
236: | POST | `/Login/Autenticar` | `token` |
237: | GET | `/Linha/Buscar` | `termosBusca` |
238: | GET | `/Parada/BuscarParadasPorLinha` | `codigoLinha` |
239: | GET | `/Previsao/Linha` | `codigoLinha` |
240: 
241: Outras operações documentadas, incluindo localização de veículos e pesquisa por sentido, estão inventariadas em [integrações](docs/architecture/integrations.md).
242: 
243: O servidor autentica, reaproveita a sessão conforme o comportamento confirmado, normaliza as respostas e associa as paradas às previsões pelo identificador `cp`. A interface utiliza informações derivadas desses dados, mantendo a origem e os horários disponíveis. A ordenação de itinerário será apresentada somente quando comprovada.
244: 
245: A [issue #5](https://github.com/hidekimaesaka/spbus/issues/5) registrou a autenticação real, cookie de sessão, sentidos, cobertura parcial, endereços, associação dos identificadores e horários. Duração da sessão, cadência exata, quota e virada de dia ao vivo ainda não foram confirmadas. [Plano de validação](docs/architecture/integration-validation.md).
246: 
247: ### Credenciais
248: 
249: A chave do Olho Vivo será fornecida ao ambiente do servidor como `SPTRANS_TOKEN`. O valor real deve permanecer em configuração local ignorada pelo Git ou no gerenciador de segredos da hospedagem. O navegador recebe apenas os contratos internos. Logs, fixtures, issues e documentação devem excluir valores de credenciais e cookies.
250: 
251: Nenhuma API adicional é necessária para o escopo aprovado. Qualquer ampliação de fontes passa por avaliação de cobertura, custo e autorização da decisão correspondente.
252: 
253: ## Atualização e resiliência
254: 
255: Valores iniciais aprovados, sujeitos à validação da integração:
256: 
257: | Parâmetro | Valor inicial |
258: |---|---|
259: | Debounce da pesquisa | 350 ms |
260: | Cache de busca | 10 min |
261: | Cache de paradas | 24 h |
262: | Cache de previsões | 20 s |
263: | Polling em aba visível | 30 s |
264: | Timeout upstream | 8 s |
265: | Concorrência upstream máxima | 5 |
266: | Limite local por IP | 60 chamadas/min |
267: | Limite upstream global inicial | 120 chamadas/min |
268: | Limite LRU por tipo de cache | 1.000 entradas |
269: | Marca de dado antigo | 90 s |
270: | Suspensão da contagem | 5 min sem atualização |
271: 
272: Requisições equivalentes concorrentes são agrupadas e sessões expiradas têm renovação coordenada. Falhas transitórias recebem retentativa limitada e backoff, respeitando `Retry-After`. Em segundo plano, o polling é suspenso. A reabertura da aba verifica a atualidade. A última resposta conhecida é preservada temporariamente com seu horário original.
273: 
274: Os tempos são normalizados em `America/Sao_Paulo`, considerando a referência do upstream e a virada do dia. A previsão principal é o menor horário válido por parada. A política completa consta de [SPEC-005](docs/specs/arrival-predictions.md) e [ADR-0003](docs/architecture/adr/0003-sptrans-session-and-cache.md).
275: 
276: ## Geolocalização e privacidade
277: 
278: A localização é solicitada por ação contextual na primeira utilização. A posição em memória é reutilizada nas pesquisas seguintes e pode ser atualizada voluntariamente. Ao reabrir uma consulta, a preferência de uso autorizada permite obter uma posição atual; somente essa preferência é persistida. O cálculo de Haversine compara a localização do dispositivo com as coordenadas válidas das paradas cadastradas daquele sentido. O resultado indica distância aproximada em linha reta, em metros ou quilômetros.
279: 
280: A localização fica somente em memória no navegador. A consulta continua disponível se a permissão for negada, se o dispositivo não fornecer coordenadas ou se a precisão for insuficiente. A última seleção é armazenada localmente com versão do formato que permite validação e recuperação.
281: 
282: Detalhes: [SPEC-004](docs/specs/nearest-stop.md), [SPEC-006](docs/specs/local-persistence.md) e [ADR-0004](docs/architecture/adr/0004-client-side-geolocation.md).
283: 
284: ## Organização do repositório
285: 
286: Estrutura documental presente:
287: 
288: ```text
289: spbus/
290: ├── README.md
291: ├── AGENTS.md
292: ├── .gitignore
293: └── docs/
294:     ├── plan.md
295:     ├── roadmap.md
296:     ├── traceability.md
297:     ├── product/
298:     ├── specs/
299:     ├── design/
300:     ├── architecture/
301:     │   └── adr/
302:     └── testing/
303: ```
304: 
305: Estrutura técnica planejada para as issues de implementação:
306: 
307: ```text
308: src/
309: ├── client/
310: ├── server/
311: └── shared/
312: tests/
313: package.json
314: ```
315: 
316: A estrutura de aplicação e os scripts npm foram introduzidos pela [issue #1](https://github.com/hidekimaesaka/spbus/issues/1). A configuração de qualidade está na [issue #2](https://github.com/hidekimaesaka/spbus/issues/2) e a integração contínua na [issue #4](https://github.com/hidekimaesaka/spbus/issues/4).
317: 
318: ### Preparação do ambiente
319: 
320: O repositório pode ser clonado com GitHub CLI (requer acesso autorizado):
321: 
322: ```bash
323: gh repo clone hidekimaesaka/spbus
324: cd spbus
325: ```
326: 
327: Requisitos: Node.js 22.13 ou superior e npm. Instale as dependências com `npm ci`. Configure localmente `SPTRANS_TOKEN` em `.env` (use `.env.example` como referência). O arquivo real é ignorado pelo Git.
328: 
329: Para desenvolvimento, execute em terminais separados:
330: 
331: ```bash
332: npm run dev
333: npm run dev:client
334: ```
335: 
336: O frontend Vite utiliza http://localhost:5173 e encaminha `/api` ao Fastify em http://localhost:3001.
337: 
338: Para validar e executar a aplicação compilada:
339: 
340: ```bash
341: npm run typecheck
342: npm run lint
343: npm run format:check
344: npm test
345: npm run build
346: npm start
347: ```
348: 
349: Acesse http://localhost:3001. O servidor serve o frontend compilado e a API no mesmo domínio. O token é carregado no processo do servidor; nenhuma chave é necessária ao build ou à CI.
350: 
351: ## Especificações e documentação
352: 
353: ### Produto e processo
354: 
355: | Documento | Conteúdo |
356: |---|---|
357: | [docs/plan.md](docs/plan.md) | Plano aprovado, gates, fluxo de issues e decisões |
358: | [docs/roadmap.md](docs/roadmap.md) | Backlog completo, estimativas e bloqueadores |
359: | [docs/traceability.md](docs/traceability.md) | Requisitos, specs, Penpot, issues e testes |
360: | [docs/product/vision.md](docs/product/vision.md) | Visão e limites do MVP |
361: | [docs/product/requirements.md](docs/product/requirements.md) | Catálogo REQ |
362: | [docs/product/user-journeys.md](docs/product/user-journeys.md) | Jornadas e alternativas |
363: | [AGENTS.md](AGENTS.md) | Instruções de execução para agentes |
364: 
365: ### Especificações funcionais
366: 
367: | ID | Documento | Conteúdo |
368: |---|---|---|
369: | SPEC-001 | [line-search.md](docs/specs/line-search.md) | Pesquisa, normalização, ranking, vazio e erro |
370: | SPEC-002 | [autocomplete.md](docs/specs/autocomplete.md) | Sugestões, sentidos, teclado, debounce e concorrência |
371: | SPEC-003 | [route-tracking.md](docs/specs/route-tracking.md) | Resumo, paradas, endereços, cobertura e ordenação |
372: | SPEC-004 | [nearest-stop.md](docs/specs/nearest-stop.md) | Permissões, Haversine, precisão, destaque |
373: | SPEC-005 | [arrival-predictions.md](docs/specs/arrival-predictions.md) | ETA, fuso, virada do dia, atualização e dados antigos |
374: | SPEC-006 | [local-persistence.md](docs/specs/local-persistence.md) | Persistência, restauração e recuperação |
375: 
376: Cada spec registra contexto, objetivo, requisitos funcionais e não funcionais, regras de negócio, fluxos, casos extremos, critérios Given/When/Then, dependências, referências ao Penpot e questões pendentes. Os IDs `AC-SS-NN` identificam critérios de aceitação e `TC-SS-NN` identificam os testes correspondentes.
377: 
378: ### Design
379: 
380: - [Design system](docs/design/design-system.md)
381: - [Acessibilidade](docs/design/accessibility.md)
382: - [Revisão visual e estados](docs/design/design-review.md)
383: 
384: ### Arquitetura e integrações
385: 
386: - [Visão arquitetural](docs/architecture/overview.md)
387: - [Fluxo de dados e contratos](docs/architecture/data-flow.md)
388: - [Integrações oficiais](docs/architecture/integrations.md)
389: - [Validação da integração](docs/architecture/integration-validation.md)
390: - [Deployment e operação](docs/architecture/deployment.md)
391: 
392: ### Architecture Decision Records
393: 
394: | ADR | Decisão |
395: |---|---|
396: | [ADR-0001](docs/architecture/adr/0001-application-architecture.md) | Monólito web TypeScript |
397: | [ADR-0002](docs/architecture/adr/0002-transit-data-sources.md) | Olho Vivo como fonte inicial |
398: | [ADR-0003](docs/architecture/adr/0003-sptrans-session-and-cache.md) | Sessão, cache e limites de chamadas |
399: | [ADR-0004](docs/architecture/adr/0004-client-side-geolocation.md) | Localização no navegador |
400: | [ADR-0005](docs/architecture/adr/0005-deployment.md) | Serviço único gerenciado |
401: | [ADR-0006](docs/architecture/adr/0006-gtfs-stop-catalog.md) | Complemento cadastral GTFS |
402: 
403: ### Testes
404: 
405: - [Estratégia de testes](docs/testing/test-strategy.md)
406: - [Relatório de validação do MVP](docs/testing/validation-mvp.md)
407: - [Aplicativo Android e instalação](android/README.md)
408: - [Critérios de aceitação transversais](docs/testing/acceptance-criteria.md)
409: 
410: ## Plano de desenvolvimento
411: 
412: O [plano aprovado](docs/plan.md) registra as decisões, etapas, dependências, riscos, pontos de validação e processo de execução. O [roadmap](docs/roadmap.md) mantém o detalhamento das 42 issues de implementação. A [matriz de rastreabilidade](docs/traceability.md) vincula as issues reais às respectivas especificações.
413: 
414: | Milestone | Issues de desenvolvimento | Entrega |
415: |---|---:|---|
416: | [Project Foundation](https://github.com/hidekimaesaka/spbus/milestone/1) | 4 | Estrutura, contratos e CI |
417: | [SPTrans Integration](https://github.com/hidekimaesaka/spbus/milestone/2) | 8 | Integração validada, sessão, cache e resiliência |
418: | [Line Search and Autocomplete](https://github.com/hidekimaesaka/spbus/milestone/3) | 6 | Pesquisa, sugestões e persistência |
419: | [Bus Tracking](https://github.com/hidekimaesaka/spbus/milestone/4) | 7 | Paradas, previsões e atualização |
420: | [Geolocation and Nearest Stop](https://github.com/hidekimaesaka/spbus/milestone/5) | 5 | Permissão, cálculo e destaque |
421: | [UI and Accessibility](https://github.com/hidekimaesaka/spbus/milestone/6) | 4 | Componentes, responsividade, foco e teclado |
422: | [Testing and Quality Assurance](https://github.com/hidekimaesaka/spbus/milestone/7) | 5 | Testes e validação de acessibilidade/usabilidade |
423: | [Deployment and Observability](https://github.com/hidekimaesaka/spbus/milestone/8) | 3 | Publicação e operação |
424: | **Total** | **42** | **113 pontos de complexidade relativa** |
425: 
426: O backlog original possui 66 relações nativas de bloqueio. Tasks complementares são registradas em issues próprias quando surgem, como o detalhamento documental da [issue #43](https://github.com/hidekimaesaka/spbus/issues/43). O estado atual deve ser consultado diretamente no GitHub.
427: 
428: ## Como contribuir
429: 
430: O desenvolvimento segue Spec-Driven Development. O GitHub concentra planejamento, código, revisão e acompanhamento.
431: 
432: 1. Ler a issue e as especificações relacionadas.
433: 2. Confirmar que os bloqueadores foram resolvidos e registrar o início do trabalho na issue.
434: 3. Criar uma branch de trabalho associada à issue.
435: 4. Implementar dentro do escopo, registrando decisões, desvios e descobertas na issue.
436: 5. Quando uma escolha importante depender de definição do responsável pelo produto, comentar a dúvida na issue, solicitar decisão e registrar a resposta recebida antes de implementar a parte dependente.
437: 6. Atualizar as especificações ou ADRs pertinentes quando o comportamento autorizado mudar.
438: 7. Validar critérios de aceitação e testes aplicáveis.
439: 8. Criar PR vinculado à issue e resolver os checks de CI.
440: 9. Encerrar a issue após a entrega verificada e o registro das evidências.
441: 
442: Novas etapas ou subdivisões exigem uma issue própria, criada após a verificação de duplicidade, com milestone, escopo, critérios, referências, prioridade, estimativa e dependências. As etapas existentes devem reutilizar as 42 issues já cadastradas.
443: 
444: Comandos de acompanhamento via GitHub CLI:
445: 
446: ```bash
447: gh issue list --state open --limit 100
448: gh issue view 1 --comments
449: gh issue list --milestone "Project Foundation" --state all
450: ```
451: 
452: A política completa de execução, documentação de decisões e intervenções encontra-se em [docs/plan.md](docs/plan.md). As instruções [AGENTS.md](AGENTS.md) orientam agentes futuros a adotá-la.
453: 
454: ## Testes e critérios de qualidade
455: 
456: | Camada | Ferramenta prevista | Cobertura |
457: |---|---|---|
458: | Unidades | Vitest | Pesquisa, sentidos, previsão, distância, persistência |
459: | Integração | Fastify Inject | Contratos, sessão, cache, falhas, limites |
460: | End-to-end | Playwright | Jornada mobile/desktop, seleção, restauração e erros |
461: | Acessibilidade automatizada | axe-core | Semântica, contrastes verificáveis e componentes |
462: | Acessibilidade manual | Teclado, leitor de tela, zoom | Foco, navegação, mensagens e reflow |
463: | Usabilidade | Pessoas idosas | Compreensão da interface e conclusão sem assistência |
464: 
465: A CI deverá utilizar fixtures sanitizadas e não depender de credenciais reais da SPTrans. Os critérios de aceitação funcionais pertencem às specs; os critérios transversais estão em [testing/acceptance-criteria.md](docs/testing/acceptance-criteria.md).
466: 
467: **Definition of Done.** A entrega deve atender ao escopo e critérios da issue, passar os checks aplicáveis, manter documentação coerente, registrar as decisões e evidências de validação e ter PR vinculado. O fechamento ocorre somente após integração e verificação.
468: 
469: ## Deployment e observabilidade
470: 
471: A opção aprovada é um serviço gerenciado persistente, com frontend e backend publicados juntos, HTTPS, segredos de ambiente e health check local. O responsável autorizou Azure somente sem custos incrementais e sem excluir recursos existentes, na [issue #41](https://github.com/hidekimaesaka/spbus/issues/41).
472: 
473: Logs estruturados deverão permitir acompanhar latência, falhas externas, consultas e cache sem expor tokens, cookies ou coordenadas do usuário. O teste de produção vai confirmar a jornada, recuperação, saúde, frescor dos dados e limites de operação.
474: 
475: O [runbook de deployment](docs/architecture/deployment.md) descreve Docker, Azure App Service F1, o smoke local e a recuperação. O piloto Azure tem custo de compute zero e limitações do plano gratuito. Decisão e consequências: [ADR-0005](docs/architecture/adr/0005-deployment.md). Riscos e critérios de saída: [plano](docs/plan.md).
476: 
477: ## Referências
478: 
479: - [Documentação oficial do Olho Vivo](https://www.sptrans.com.br/desenvolvedores/api-do-olho-vivo-guia-de-referencia/documentacao-api/)
480: - [Área do desenvolvedor da SPTrans](https://www.sptrans.com.br/desenvolvedores/)
481: - [WCAG 2.2 — W3C](https://www.w3.org/TR/WCAG22/)
482: - [Arquivo visual spbus no Penpot](https://design.penpot.app/?screen=workspace&team-id=abd6e11f-0a53-80b6-8009-1e528f244652&file-id=abd6e11f-0a53-80b6-8009-1e541f48d754&page-id=abd6e11f-0a53-80b6-8009-1e541f48d755)
483: 
484: ### Estimativas complementares e atualização cadastral
485: 
486: A previsão Olho Vivo tem prioridade. Sem ETA por parada, uma referência oficial recente pode alimentar cálculo pelos tempos programados do percurso GTFS; quando esses tempos faltarem, o fallback aprovado usa 1 minuto por trecho. A tela identifica a origem calculada e a referência expira em cinco minutos. Cadastro estático tem atualização bimestral por PR revisável e disparo manual. Consulte [SPEC-005](docs/specs/arrival-predictions.md), [ADR-0006](docs/architecture/adr/0006-gtfs-stop-catalog.md) e a [pesquisa sobre Google Maps, Moovit e SPTrans](docs/architecture/live-transit-research.md).

**Tool: read**

**Input:**
```json
{
  "path": "docs/plan.md"
}
```

Read file docs/plan.md, lines 1-199
1: # Plano de desenvolvimento do spbus
2: 
3: **Status:** aprovado em 19/12/2026. Este documento consolida o planejamento de produto, arquitetura, design, especificações e execução. O GitHub é a fonte de acompanhamento das etapas; o [roadmap](roadmap.md) detalha o backlog e a [matriz de rastreabilidade](traceability.md) vincula requisitos, specs e issues.
4: 
5: ## 1. Objetivo e resultado
6: 
7: Entregar uma aplicação web responsiva e acessível para consultar a chegada dos ônibus de São Paulo, voltada principalmente a pessoas idosas. A jornada principal deve exigir a digitação do código da linha, seleção do sentido e leitura da previsão em minutos no ponto monitorado mais próximo.
8: 
9: A localização é voluntária e o fluxo de consulta opera sem ela. O escopo, requisitos e jornadas estão em [visão](product/vision.md), [requisitos](product/requirements.md) e [user journeys](product/user-journeys.md).
10: 
11: ## 2. Decisões aprovadas
12: 
13: A aprovação inicial incluiu as decisões DEC-001 a DEC-008 e a mudança de ferramenta de acompanhamento para o GitHub. A escolha posterior de registrar cada etapa, alterações e intervenções do responsável pelo produto nas issues foi solicitada em 19/12/2026 e formalizada na [issue #43](https://github.com/hidekimaesaka/spbus/issues/43).
14: 
15: | ID | Decisão | Registro |
16: |---|---|---|
17: | DEC-001 | Repositório privado hidekimaesaka/spbus, branch principal main | [GitHub](https://github.com/hidekimaesaka/spbus) |
18: | DEC-002 | Olho Vivo no MVP; indicar cobertura de pontos monitorados | [ADR-0002](architecture/adr/0002-transit-data-sources.md) |
19: | DEC-003 | Aplicação web responsiva | [ADR-0001](architecture/adr/0001-application-architecture.md) |
20: | DEC-004 | React, Vite, TypeScript e Fastify em monólito | [ADR-0001](architecture/adr/0001-application-architecture.md) |
21: | DEC-005 | Restaurar última linha e sentido | [SPEC-006](specs/local-persistence.md) |
22: | DEC-006 | Minutos em destaque e resumo próximo primeiro | [Design system](design/design-system.md) |
23: | DEC-007 | Distância em linha reta calculada no navegador | [ADR-0004](architecture/adr/0004-client-side-geolocation.md) |
24: | DEC-008 | Serviço único persistente, provedor a definir | [ADR-0005](architecture/adr/0005-deployment.md) |
25: | DEC-009 | Gerenciamento de repositório, issues, milestones e dependências via gh/GitHub | [Issue #43](https://github.com/hidekimaesaka/spbus/issues/43) |
26: | DEC-010 | Uma issue por etapa, registro de mudanças e decisões, fechamento após verificação | [Issue #43](https://github.com/hidekimaesaka/spbus/issues/43) |
27: 
28: As decisões de cache, sessão e limites estão em [ADR-0003](architecture/adr/0003-sptrans-session-and-cache.md). Valores operacionais iniciais dependem de comprovação na integração. Alterações devem ser registradas conforme o processo da seção 5.
29: 
30: ## 3. Plano de entrega
31: 
32: O plano original foi estruturado em 42 issues de desenvolvimento, oito milestones, 113 pontos de complexidade relativa e 66 relações de bloqueio. Os números são a linha de base do planejamento; o GitHub acompanha seu estado atual e eventuais trabalhos adicionais.
33: 
34: | Fase | Issues | Entrega e critério de saída |
35: |---|---|---|
36: | M1 — Project Foundation | #1–#4 | Estrutura, build, contratos e CI disponíveis |
37: | M2 — SPTrans Integration | #5–#12 | Comportamento da API comprovado, busca/paradas/previsões normalizadas, sessão resiliente e limites definidos |
38: | M3 — Line Search and Autocomplete | #13–#18 | Pesquisa por código, sentidos selecionáveis, estados acessíveis e restauração |
39: | M4 — Bus Tracking | #19–#25 | Resumo da linha, lista, ETA, atualização e recuperação |
40: | M5 — Geolocation and Nearest Stop | #26–#30 | Localização contextual, Haversine, seleção da menor distância e estados alternativos |
41: | M6 — UI and Accessibility | #31–#34 | Componentes de alto contraste, layouts responsivos, foco, mensagens e teclado |
42: | M7 — Testing and Quality Assurance | #35–#39 | Testes de integração, unidades, E2E e revisão manual WCAG/usabilidade |
43: | M8 — Deployment and Observability | #40–#42 | Health check, logs e validação de produção, publicação autorizada |
44: 
45: Cada etapa tem escopo, critérios, estimativa, prioridade e bloqueadores cadastrados no GitHub. A tabela de fases é uma visão de evolução do produto. A ordem executável depende das relações de bloqueio; por exemplo, os componentes de design da issue #31 podem começar após a fundação e são pré-requisitos de algumas funcionalidades.
46: 
47: ```mermaid
48: flowchart TD
49:     P[Planejamento aprovado] --> F[M1 Fundação]
50:     P --> V[Validação da SPTrans #5]
51:     F --> I[M2 Integração]
52:     V --> I
53:     F --> U[Design system #31]
54:     I --> S[M3 Pesquisa]
55:     I --> T[M4 Previsões]
56:     I --> G[M5 Localização]
57:     U --> S
58:     U --> T
59:     U --> G
60:     S --> A[M6 UI e acessibilidade]
61:     T --> A
62:     G --> A
63:     A --> Q[M7 QA]
64:     Q --> D[M8 Publicação e observabilidade]
65: ```
66: 
67: As relações reais, que permitem trabalho paralelo, são as dependências das issues. Testes e observabilidade podem avançar durante as entregas anteriores quando seus bloqueadores forem concluídos.
68: 
69: ## 4. Preparação e pontos de validação
70: 
71: - Fundação: confirmar ambiente Node.js, dependências mínimas, configuração de scripts e CI nas issues #1–#4.
72: - Integração: executar a [validação documentada](architecture/integration-validation.md) na issue #5 usando somente a variável de ambiente SPTRANS_TOKEN. Registrar evidência sanitizada e atualizar contratos e ADRs quando necessário.
73: - Design: consultar as referências DES-001 a DES-003 e [revisão visual](design/design-review.md). Implementar estados ausentes documentados nas specs. Alterações nos arquivos Penpot exigem aprovação.
74: - Qualidade: executar estratégia e critérios de [testes](testing/test-strategy.md), incluindo validação manual WCAG 2.2 AA e uso por pessoas idosas.
75: - Publicação: decidir provedor, orçamento e condições de hospedagem na issue #41. Obter autorização para despesas ou recursos externos necessários antes da contratação.
76: 
77: Nenhuma chave adicional é necessária para o MVP aprovado. Uma mudança de fonte, escopo ou custo deve ser levada ao responsável pelo produto com alternativas, trade-offs e recomendação.
78: 
79: ## 5. Política de trabalho por issue
80: 
81: ### 5.1 Planejamento e início
82: 
83: O GitHub é a ferramenta de trabalho. Utilizar gh para criar, consultar, comentar, atualizar e encerrar issues, milestones e PRs. Antes de começar uma etapa:
84: 
85: 1. Buscar por título, referência e escopo no backlog, evitando duplicidade.
86: 2. Reutilizar a issue existente; criar nova issue quando houver uma etapa necessária ainda não coberta.
87: 3. Manter título objetivo, contexto, escopo, referência de requisitos/specs/design, critérios de aceitação, prioridade, complexidade, milestone, bloqueadores reais e Definition of Done.
88: 4. Confirmar os bloqueadores; registrar o início da atividade na issue e trabalhar em branch própria quando houver código ou documentação a alterar.
89: 
90: As 42 issues já existentes cobrem todas as etapas originais. Issues adicionais representam trabalho novo ou desdobramento necessário e devem ser inseridas na milestone correspondente. Utilize relações nativas de dependência, atualize o roadmap e a rastreabilidade se a estrutura aprovada evoluir.
91: 
92: ### 5.2 Registro de decisões e alterações
93: 
94: A issue da etapa é o registro operacional de descobertas e decisões. Comente os fatos que mudam a execução ou que outro agente precisa conhecer. Registre:
95: 
96: - contexto e evidência da descoberta;
97: - alternativas consideradas e seus trade-offs relevantes;
98: - decisão e justificativa, indicando se veio do responsável pelo produto ou de decisão técnica de implementação;
99: - impactos em requisitos, specs, ADRs, testes, dependências e demais issues;
100: - documentos alterados e vínculo ao commit ou PR quando disponível.
101: 
102: Decisões rotineiras dentro das especificações aprovadas podem ser tomadas pelo agente. Decisões de produto importantes, alterações de escopo, custo relevante, integração adicional ou mudança de design existente dependem da definição do responsável pelo produto. Em caso de divergência entre documentação e comportamento real, registrar a evidência e a decisão antes de implementar uma mudança relevante. Atualizar a fonte canônica correspondente, evitando reproduzir especificações inteiras nos comentários.
103: 
104: #### Modelo de comentário de decisão
105: 
106: ```markdown
107: ## Decisão — data
108: 
109: **Contexto:** <descoberta e motivo da escolha>
110: **Alternativas:** <opções e respectivos trade-offs>
111: **Decisão:** <escolha e origem da decisão>
112: **Justificativa:** <motivo>
113: **Impacto:** <REQ/SPEC/ADR, testes e dependências afetados>
114: **Referências:** <documentos, PR ou commit>
115: ```
116: 
117: ### 5.3 Quando a interferência do usuário for necessária
118: 
119: Quando a escolha depender do responsável pelo produto:
120: 
121: 1. Registrar na issue da etapa a questão, evidência, alternativas, impacto e recomendação.
122: 2. Solicitar a decisão ao usuário de forma direta e explicar o contexto e os trade-offs.
123: 3. Continuar trabalho independente que não dependa da resposta.
124: 4. Registrar a resposta efetivamente recebida na issue, com data e decisão, sem atribuir aprovação implícita a ausência de resposta.
125: 5. Atualizar specs, ADRs, dependências ou novas issues impactadas conforme a decisão.
126: 6. Retomar a parte bloqueada quando a decisão estiver definida.
127: 
128: Uma issue bloqueada continua aberta. Uma questão de produto significativa em aberto deve aparecer claramente na issue e na especificação correspondente.
129: 
130: ### 5.4 Implementação, verificação e fechamento
131: 
132: A issue permanece aberta durante a implementação. Vincular a branch e o PR sempre que aplicável. A implementação orientada por especificação deve preservar as regras aprovadas, incluir testes suficientes para o comportamento afetado e produzir evidências de aceitação.
133: 
134: Antes de encerrar:
135: 
136: - verificar cada critério de aceitação e a Definition of Done;
137: - executar checks e testes aplicáveis, registrando o resultado;
138: - atualizar documentos e rastreabilidade quando a alteração exigir;
139: - confirmar revisão, integração e publicação da mudança no repositório;
140: - registrar resumo, decisões, testes, evidências e link do PR ou commit;
141: - fechar a issue após conclusão verificada.
142: 
143: Se a mudança não for concluída, manter a issue aberta com motivo e situação atual. Reabrir uma issue quando seu escopo original ficar comprovadamente incompleto; usar issue vinculada para regressão ou novo escopo. O mecanismo de fechamento automático por PR pode ser utilizado após os critérios serem atendidos.
144: 
145: #### Modelo de comentário de conclusão
146: 
147: ```markdown
148: ## Conclusão
149: 
150: - Entrega: <resultado concreto>
151: - Critérios: <validados e evidência>
152: - Testes: <comandos e resultados>
153: - Decisões/alterações: <referências>
154: - PR/commit: <link>
155: - Pendências: <se houver; avaliar manutenção da issue aberta>
156: ```
157: 
158: ### 5.5 Rastreabilidade
159: 
160: A cadeia é REQ → SPEC → DES quando aplicável → issue do GitHub → AC → TC. As referências estáveis estão em [traceability.md](traceability.md). Testes devem relacionar os IDs dos respectivos critérios. Uma mudança de especificação que afete uma issue existente requer atualização dessa issue e das dependências afetadas.
161: 
162: ## 6. Riscos e pontos de decisão
163: 
164: | Risco ou incerteza | Tratamento | Issue principal |
165: |---|---|---|
166: | Cobertura restrita a pontos monitorados | Validar cobertura; mensagem e identificação explícitas | #5, #9, #20 |
167: | Ordem de percurso e endereços | Verificar dados reais; fallback alfabético e ausência explícita | #5, #9, #20 |
168: | Quota, cadência, sessão | Testar autenticação, observar limites sem carga abusiva, ajustar parâmetros documentados | #5–#7, #11–#12 |
169: | ETA com dados antigos e virada do dia | Normalização, política de frescor e testes | #22, #25, #37 |
170: | Localização negada/imprecisa | Consulta alternativa, mensagens e validação | #26–#30 |
171: | Referências visuais rasterizadas | Definir componentes e validar estados, responsividade e teclado | #31–#34 |
172: | Usabilidade por idosos | Teste manual com participantes e tratamento de problemas | #39 |
173: | Custos e disponibilidade | Escolher serviço persistente com decisão de orçamento e validar operação | #41–#42 |
174: 
175: ## 7. Critério de conclusão do MVP
176: 
177: O MVP estará concluído quando os requisitos de lançamento estiverem verificados, as issues críticas estiverem encerradas com evidências, as previsões e os estados de erro estiverem coerentes com a cobertura real, a jornada for acessível em mobile e desktop e a validação de publicação tiver sido concluída. Pendências significativas ou critérios não satisfeitos mantêm suas issues abertas.
178: 
179: O [README](../README.md) apresenta a visão geral e o índice documental. O [roadmap](roadmap.md) mantém a decomposição das etapas e o GitHub registra a situação atual de execução.
180: 
181: ## 8. Decisões adicionais — piloto Azure e Android
182: 
183: - DEC-011: o responsável autorizou Azure com custo incremental zero, preservando todos os recursos existentes. O piloto usa App Service Linux F1 em East US, sem Always On. A configuração persistente de produção permanece dependente da aprovação de um plano compatível. [Issue #41](https://github.com/hidekimaesaka/spbus/issues/41), [runbook](architecture/deployment.md).
184: - DEC-012: gerar APK Android instalável para o avô do responsável, com WebView de origem HTTPS e permissão de localização contextual. [Issue #45](https://github.com/hidekimaesaka/spbus/issues/45), [Android](../android/README.md).
185: - DEC-013: o responsável informou que providenciará usuário idoso para validação. O APK e o piloto são entregues para esse teste; #39 aguarda evidência humana e #42 aguarda o gate de produção conforme dependência. Não considerar validação realizada antes da sessão e registro dos resultados.
186: 
187: - DEC-014: após identificação de endereços ausentes, o responsável solicitou a integração complementar gratuita de cadastro GTFS para paradas monitoradas. [Issue #47](https://github.com/hidekimaesaka/spbus/issues/47), [ADR-0006](architecture/adr/0006-gtfs-stop-catalog.md).
188: 
189: - DEC-015: após relato de ponto mais próximo incorreto, o responsável confirmou a seleção da parada física mais próxima atendida pela linha e sentido, mesmo sem ETA. A cobertura passa a incluir as paradas GTFS do sentido quando há correspondência inequívoca. [Issue #28](https://github.com/hidekimaesaka/spbus/issues/28), [ADR-0006](architecture/adr/0006-gtfs-stop-catalog.md).
190: 
191: - DEC-016: o responsável solicitou uma única autorização de localização. Reutilizar posição em memória nas pesquisas seguintes e lembrar somente a preferência de uso após sucesso, com atualização voluntária. [Issue #26](https://github.com/hidekimaesaka/spbus/issues/26), [ADR-0004](architecture/adr/0004-client-side-geolocation.md).
192: 
193: - DEC-017: o responsável autorizou distribuir spbus pelo teste interno da Google Play para validação com seu avô. Preservar pacote br.com.spbus e chave de assinatura, usar AAB e target API 36. A distribuição pública segue condicionada às issues #39/#42. [Issue #49](https://github.com/hidekimaesaka/spbus/issues/49).
194: 
195: - DEC-018: em 27/12/2026, o responsável aprovou a paleta clara proposta para reduzir a confusão relatada na #57. Fundo claro, texto escuro, ações azuis, ponto próximo azul-claro e falhas vermelho-escuro com texto explícito. Tokens canônicos em [design system](design/design-system.md). Referências Penpot preservadas como registro histórico. [Issue #57](https://github.com/hidekimaesaka/spbus/issues/57).
196: 
197: - DEC-019: em 27/12/2026, o responsável aprovou foco no ponto próximo e próxima chegada, ETA complementar a partir de referência recente, 60 s/trecho com validade de cinco minutos e, após análise do GTFS, prioridade dos tempos programados por trecho sobre esse fallback fixo. Autorizou reaproveitamento de dados estáticos e atualização aproximadamente bimestral. [Issue #58](https://github.com/hidekimaesaka/spbus/issues/58), [SPEC-005](specs/arrival-predictions.md), [ADR-0006](architecture/adr/0006-gtfs-stop-catalog.md).
198: 
199: - DEC-020: em 27/12/2026, o responsável forneceu a visão de longo prazo do ETA Engine com linear referencing, map matching, estado por veículo/EWMA, segmentos, histórico e trânsito recente, prioridade oficial consistente, incerteza e replay científico. A prioridade imediata é acumular histórico confiável. Solicitou análise e plano antes de implementar. O [plano detalhado](architecture/eta-engine.md) e o [ADR-0007](architecture/adr/0007-eta-engine-and-observation-history.md) são propostas para revisão. Reutilizar #62–#67, antecipando arquivo/replay mínimo para 001. Host, retenção, custo e parâmetros operacionais continuam sujeitos à decisão registrada antes da parte dependente.

**Tool: read**

**Input:**
```json
{
  "path": "docs/specs/arrival-predictions.md"
}
```

Read file docs/specs/arrival-predictions.md, lines 1-63
1: # SPEC-005 — Previsões de chegada
2: 
3: ## Contexto
4: Produto spbus, requisitos REQ-006, REQ-009, REQ-010, REQ-013. Ver [requisitos](../product/requirements.md).
5: 
6: ## Objetivo
7: Mostrar minutos confiáveis e horário absoluto por parada.
8: 
9: ## Requisitos funcionais e regras de negócio
10: Normalizar hr e t em America/Sao_Paulo usando data de recebimento e referência mais próxima; rollover permitido quando referência perto da meia-noite e t plausivelmente no dia seguinte (janela máxima inicial 180 min, validar I01). Descartar timestamps inválidos ou passados, evitar transformar atraso em previsão de 24h. Ordenar chegadas válidas e mostrar primeira; minutos teto da diferença com relógio atual; até 60 s exibir Menos de 1 min, chegada na hora Agora. Atualizar contagem a cada minuto sem nova consulta. Polling e frescor no ADR-0003. Horário absoluto HH:mm. Referência hr é distinta de fetchedAt; não apresentar atualização nova se hr continua antigo.
11: 
12: ## Requisitos não funcionais
13: Sem movimentar foco/scroll; sem anúncio repetido de temporizador; erro e envelhecimento explícitos; horários e minutos prioritários conforme design system. Aplicam-se [acessibilidade](../design/accessibility.md), [contratos](../architecture/data-flow.md) e estratégia de testes.
14: 
15: ## Fluxo principal
16: Selecionar → consultar previsões da linha → associar por parada → mostrar menor ETA válida → atualizar automaticamente.
17: 
18: ## Fluxos alternativos
19: Sem veículos/ETA válido: Sem previsão no momento. Falha: preservar dado conhecido e informar última atualização; após 90 s da referência ou quando a resposta for marcada como stale, suspender contagem e manter horário rotulado como desatualizado. Ocultar aba suspende polling; retornar verifica frescor.
20: 
21: ## Casos extremos
22: Virada de dia, relógio inválido, resposta idêntica, horário passado, lista vazia, recarga concorrente, troca de linha, falha de rede.
23: 
24: ## Critérios de aceitação
25: 
26: | ID | Given | When | Then |
27: |---|---|---|---|
28: | AC-05-01 | ETA válido em seis minutos | exibir | 6 min dominante e HH:mm secundário |
29: | AC-05-02 | parada sem previsão | renderizar | Sem previsão no momento |
30: | AC-05-03 | aba visível e intervalo vencido | polling | atualizar sem perder foco/scroll |
31: | AC-05-04 | dados com mais de 90 s ou resposta stale | renderizar | marcar antigos e suspender contagem até receber dados frescos |
32: | AC-05-05 | previsão às 00:03 com referência 23:59 | normalizar | ETA de quatro minutos sem atraso de 24h |
33: 
34: ## Dependências
35: SPEC-003, I06, I07, T03–T07.
36: 
37: ## Penpot
38: DES-001, DES-002, DES-003. IDs e limitações em [design review](../design/design-review.md).
39: 
40: ## Questões pendentes
41: I01 confirmou exemplo hr/t em horário local e ta UTC. Janela inicial de 180 minutos mantida; cadência exata e virada de dia ao vivo ainda não confirmadas. Fixtures cobrem virada de dia.
42: 
43: ## Estimativas calculadas — DEC-019 / issue #58
44: 
45: O responsável autorizou ETA própria complementar em 27/12/2026. Prioridade por parada para a primeira chegada válida do Olho Vivo. Quando ausente, calcular a partir de ao menos uma previsão oficial do mesmo sentido, capturada há menos de cinco minutos, e sequência GTFS inequívoca. Usar diferença dos tempos relativos programados GTFS. Se o perfil temporal estiver ausente ou inválido, usar 60 segundos por trecho, aprovado pelo responsável. Os tempos GTFS são programação e não medições de trânsito. Para cada veículo, usar a âncora mais próxima na sequência e apresentar a menor chegada futura calculada. Resultados passados ou além da janela de 180 minutos da referência são descartados.
46: 
47: O navegador retém a última resposta com chegadas para a consulta ativa, incluindo quando nova consulta válida vier vazia. Erro ou resposta vazia não renova a hora da âncora. Referências expiram aos cinco minutos, mesmo que a ETA calculada ainda esteja no futuro. Sem âncora recente, sequência inequívoca ou ocorrência de parada identificável, manter ausência explícita. Não simular uma segunda volta nem outra viagem em circulares. Perfil legado sem sequência continua funcional com previsões oficiais.
48: 
49: Exibir junto do tempo “Estimativa calculada · tempo programado” ou “Estimativa calculada · 1 min por parada”. Evitar afirmar ausência de GPS a partir da ausência de ETA. Nenhuma posição do usuário ou previsão é salva em disco nesta entrega.
50: 
51: | ID | Given | When | Then |
52: |---|---|---|---|
53: | AC-05-06 | sequência comprovada e uma ETA recente | calcular outra parada | diferença temporal GTFS prioritária, fallback 60 s/trecho, origem explícita |
54: | AC-05-07 | consulta falha ou retorna vazia | usar referência anterior | manter idade original, expirar aos cinco minutos, não inventar nova viagem |
55: | AC-05-08 | ETA oficial e cálculo disponíveis | escolher próxima chegada | ETA oficial prioritária e sentido isolado |
56: 
57: TC-05-06/07/08 em `tests/arrival-estimation.test.ts`, `tests/test_update_stop_catalog.py` e `e2e/journey.spec.ts`. A precisão real exige comparação com chegadas observadas. Pesquisa e evolução por posição/shape em [live-transit-research](../architecture/live-transit-research.md).
58: 
59: ## Horário programado sem rastreio — decisão do responsável / issue #77
60: 
61: Em 27/12/2026, o responsável escolheu exibir **HH:mm aproximado em cinza**, identificado por texto como “Horário aproximado da programação · sem confirmação em tempo real”, quando não houver rastreamento GPS comprovado. O indicador verde animado fica reservado a posição GPS recente e associada inequivocamente ao veículo, percurso e sentido; respeitar `prefers-reduced-motion` e fornecer rótulo textual independente da cor. ETA oficial sem evidência GPS associada não recebe o indicador verde. Ausência de ETA por parada, por si só, não comprova ausência de GPS.
62: 
63: **Ainda não implementado.** O GTFS disponível usa `frequencies.txt` sem `exact_times`: intervalo entre partidas não determina fase nem um horário pontual garantido. Antes de mostrar HH:mm, importar e validar frequência, calendário/exceções, dia de serviço, percurso e ocorrência da parada; definir uma referência calculável e explicitamente aproximada, sua validade e a política para ambiguidades e horários passados. Sem referência defensável, manter “Sem previsão no momento” em vez de inventar partida. Horário programado não substitui ETA oficial nem previsões calculadas segundo as regras vigentes; não deve parecer uma chegada confirmada. Testar faixas, virada de dia, serviço inativo, trajetos ambíguos, frescor do GPS e movimento reduzido. A apresentação GPS depende das etapas #64/#65 e da validação #67; acompanhar implementação nesta [issue #77](https://github.com/hidekimaesaka/spbus/issues/77).

**Tool: read**

**Input:**
```json
{
  "path": "docs/architecture/live-transit-research.md"
}
```

Read file docs/architecture/live-transit-research.md, lines 1-86
1: # Pesquisa sobre previsões de ônibus em Google Maps, Moovit e SPTrans
2: 
3: Pesquisa realizada em 27/12/2026 para o spbus e a issue #58. Foram consultadas documentação primária, publicações técnicas e a ata municipal de 19/08/2026. Também foi inspecionado o arquivo oficial baixado em 27/12/2026, identificado pelo hash no snapshot versionado `data/sptrans-stops.json`. A pesquisa documental foi realizada por subagente e orienta a implementação da issue #58.
4: 
5: **A explicação mais sustentada é a combinação de fontes oficiais, modelos próprios e horários programados apresentados em uma experiência contínua.** Não foi encontrada comprovação pública de que Google ou Moovit tenham, em São Paulo, uma API privada com previsão confiável para todos os pontos. Tampouco foi encontrada uma medição que sustente cobertura ao vivo “quase sempre” para todas as linhas.
6: 
7: ## O que os fornecedores documentam
8: 
9: O Google recebe dados das operadoras em GTFS estático e GTFS Realtime. O feed em tempo real complementa cadastro e programação com atualizações de viagens, posições e alertas. Isso permite aproveitar a capacidade de previsão da própria operadora, quando disponível. [Google Transit Partners](https://support.google.com/transitpartners/answer/2529130?hl=en), [Google Developers](https://developers.google.com/transit/gtfs-realtime)
10: 
11: Para localidades sem previsão oficial adequada, o Google publicou em 2019 um modelo que combina trânsito de automóveis, percursos, paradas e contexto geográfico/temporal. O treinamento usa trajetórias de ônibus fornecidas pelas operadoras e, adicionalmente, inferências anonimizadas de viagens. O modelo inclui efeitos de paradas, aceleração, conversões e faixas especiais, distinguindo a dinâmica do ônibus. A publicação demonstra capacidade técnica, mas não documenta o algoritmo exato ou a cobertura de cada linha paulistana em 2026. [Google Research, 27/06/2019](https://research.google/blog/predicting-bus-delays-with-machine-learning/)
12: 
13: O artigo BusTr, de 2020, descreve a previsão de atrasos e tempos de viagem a partir do trânsito nas vias, inclusive em sistemas sem rastreamento oficial em tempo real. Sua métrica experimental de melhora de 30% em MAPE é relativa ao baseline do estudo. Ela não comprova erro absoluto de poucos segundos nem precisão garantida em São Paulo. [BusTr, KDD 2020](https://arxiv.org/abs/2007.00882)
14: 
15: A equipe de tempo real do Moovit descreve duas entradas possíveis. Uma operadora pode entregar a ETA pronta, ou pode fornecer a posição geográfica do veículo, sobre a qual o Moovit calcula ETAs próprias para as próximas paradas. O relato distingue essas integrações e reconhece dificuldades de trânsito, eventos e qualidade de dados. [Entrevista técnica oficial do Moovit](https://updates.moovit.com/interview-with-real-time-team-leader/)
16: 
17: O produto TimePro exemplifica a segunda abordagem. A localização pode vir de um aplicativo instalado para o motorista, e o cálculo incorpora históricos de deslocamento e padrões de trânsito. Isso comprova que o fornecedor possui uma plataforma para produzir previsões próprias, mas não comprova implantação do TimePro na frota SPTrans. [Moovit TimePro](https://moovit.com/blog/timepro-real-time/)
18: 
19: A ajuda do Moovit também informa que combina GPS dos veículos com padrões históricos de trânsito e permite acompanhar a posição no mapa ou na sequência de paradas. A existência dessa camada explica tecnicamente como é possível oferecer ETA em um ponto que não veio pronto em uma API de previsão por parada. [Moovit, acompanhamento da linha](https://support.moovitapp.com/hc/en-us/articles/360022088519-Ver-5-36-Track-Your-Line-on-the-Map)
20: 
21: O crowdsourcing contribui para cadastro, qualidade e informações de uso. Uma publicação corporativa de 2017 descreve a combinação de dados públicos, dados anônimos de usuários e editores locais. Isso não estabelece que celulares de passageiros sejam o mecanismo predominante para confirmar a próxima chegada em São Paulo. [Moovit, Smart Transit Suite](https://moovit.com/blog/moovit-launches-urban-mobility-data-and-analytics-tools/)
22: 
23: ## Por que a percepção de cobertura pode ser maior
24: 
25: Google Maps declara que algumas estações mostram partidas em tempo real e outras mostram a programação. Sua ajuda distingue atualizações ao vivo por cores e identifica em preto os horários sem atualização ao vivo. Uma partida exibida na tela pode continuar disponível mesmo quando falta confirmação recente do ônibus. [Ajuda do Google Maps](https://support.google.com/maps/answer/6142130?co=GENIE.Platform%3DAndroid&hl=en)
26: 
27: O Moovit faz distinção equivalente entre programação e previsão ao vivo. A programação pode vir da operadora, de fontes públicas e de colaboradores. A previsão em tempo real depende de dados GPS de fontes oficiais e pode variar em precisão. A existência de um horário, portanto, precisa ser interpretada junto com sua origem e atualização. [Moovit, horários estáticos e em tempo real](https://updates.moovit.com/real-time-and-static-schedules/)
28: 
29: Para o spbus, a implicação de produto é manter rótulos curtos, como “Ao vivo”, “Estimativa calculada” ou “Horário programado”, próximos do tempo em minutos. A legenda por cor pode complementar o texto. A escolha de sempre exibir algum número não deve transformar uma frequência planejada em confirmação de um veículo específico.
30: 
31: ## Evidência específica de São Paulo
32: 
33: A SPTrans publica GTFS estático e a API Olho Vivo para monitoramento em tempo real. O guia da API documenta `/Posicao/Linha`, que retorna veículos de um sentido identificado por `codigoLinha`, com prefixo, latitude, longitude e `ta`, instante UTC da captura. `/Previsao/Linha` também inclui posição e captura dos veículos vinculados às previsões. A consulta de posições pode continuar útil onde a consulta de ETAs não oferece todos os pontos. Sua cobertura real precisa ser medida. [Área de desenvolvedores](https://www.sptrans.com.br/desenvolvedores/), [Guia Olho Vivo](https://www.sptrans.com.br/desenvolvedores/api-do-olho-vivo-guia-de-referencia/documentacao-api/)
34: 
35: A ata da Câmara Temática de Transporte Público de **19/08/2026** oferece três evidências relevantes. Na página impressa 4, a SPTrans afirma que Google, Moovit e outros aplicativos utilizam seus dados. Na página 15, um participante relata confusão entre partida programada e confirmada no Maps e descreve “ônibus fantasma”, incluindo suspeitas de retorno à garagem. Na página 25, a SPTrans informa que publicava GTFS estático e trabalhava para disponibilizar GTFS em tempo real. Esses últimos relatos são registros de reunião, não auditoria de precisão dos apps. A declaração de agosto também não demonstra o estado do projeto em dezembro. A pesquisa não localizou um endpoint público atual de GTFS-RT SPTrans com acesso e cobertura comprovados. [Ata oficial, 19/08/2026](https://prefeitura.sp.gov.br/documents/d/mobilidade/reuniao-da-camara-tematica-do-transporte-publico_19_08_2026-pdf)
36: 
37: Uma matéria de 2013 registra a integração do Moovit ao GPS da SPTrans e reproduz declaração da SPTrans sobre disponibilizar esses dados aos interessados. Serve como evidência histórica da integração, sem esclarecer arquitetura ou contratos atuais. [Mobile Time, 25/11/2013](https://www.mobiletime.com.br/noticias/25/11/2013/moovit-se-integra-ao-gps-dos-onibus-de-sao-paulo/)
38: 
39: ## Oportunidades concretas encontradas no projeto
40: 
41: A implementação atual normaliza as ETAs e guarda `vehicleId` e `arrivalAt`, mas descarta as posições e o `ta` presentes em cada veículo do retorno de previsão. O projeto também ainda não usa `/Posicao/Linha`. São duas oportunidades técnicas a avaliar antes de buscar outro fornecedor. A documentação local `docs/architecture/integration-validation.md` já registra cobertura variável de `/Previsao/Linha`, inclusive catálogo vazio em alguns sentidos.
42: 
43: A inspeção do ZIP oficial disponível localmente confirmou `shapes.txt`, `trips.shape_id`, `stop_times.txt`, `frequencies.txt` e `calendar.txt`. Para a 175T-10, há uma viagem-modelo por sentido. O sentido Jabaquara tem 56 ocorrências de parada, duração de 124 minutos no modelo, 54 trechos com 132 segundos e um com 312 segundos. O sentido Santana tem 51 ocorrências, 111 minutos, 49 trechos com 130 segundos e um com 290 segundos. Os shapes associados têm 757 e 617 pontos, respectivamente.
44: 
45: Essa uniformidade é um sinal de que os tempos devem ser tratados como referência programada/modelada. O arquivo por si só não permite afirmar se foram produzidos por medição, interpolação ou outra regra interna da SPTrans. Os horários podem servir como baseline de duração relativa por segmento, depois de validação. Eles não comprovam trânsito atual. Uma simples troca automática do fallback aprovado de 60 segundos por esses tempos requer decisão de produto e verificação empírica.
46: 
47: `frequencies.txt` define intervalos por faixa horária e não contém `exact_times`. Pela especificação, a ausência desse campo representa serviço baseado em frequência, e os horários de `stop_times` servem para indicar deslocamentos relativos. Não se deve interpretar, por exemplo, o início de viagem-modelo às 16h como a única partida real do dia. `calendar.txt` da amostra contém serviço USD ativo todos os dias até 01/07/2027, outro aspecto a confrontar com a operação local. [Referência GTFS, frequencies e stop_times](https://gtfs.org/documentation/schedule/reference/)
48: 
49: O fallback de **1 minuto por trecho, com âncora válida por até 5 minutos**, já escolhido pelo responsável, funciona como uma regra provisória para cobrir lacunas de ETA. Na amostra da 175T, ele pode produzir tempos menores do que o baseline programado. Não é possível concluir o erro real sem observar chegadas. A hipótese deve entrar na validação quantitativa.
50: 
51: ## Evolução recomendada
52: 
53: | Etapa | Entrega | Evidência necessária | Esforço relativo |
54: |---|---|---|---|
55: | 1 | Manter ETA oficial prioritária, fallback identificado e ponto próximo no topo | Testes de origem, idade da âncora e UX | Baixo, já em execução |
56: | 2 | Medir `/Posicao/Linha` nas mesmas linhas e horários da consulta de ETA | Quantidade de veículos, idade de `ta`, continuidade e correspondência de sentido | Baixo a médio |
57: | 3 | Preservar shapes e projetar posições no percurso | Geometria monotônica, direção, variantes, desvios, circulares e proximidade das paradas | Médio |
58: | 4 | ETA própria usando posição fresca + duração por trecho | Testes de calibração contra passagem observada e comparação com 60 s/trecho | Médio |
59: | 5 | Ajustar duração com histórico por trecho/faixa horária | Amostra suficiente e validação fora do período de treino | Médio a alto |
60: | 6 | Avaliar fornecedor comercial ou novo feed oficial | Cobertura demonstrada, contrato, orçamento e licença | Depende do fornecedor |
61: 
62: Para a etapa de posição, a proposta é usar `codigoLinha` do sentido selecionado, confrontar o percurso GTFS correspondente, projetar o veículo sobre o shape e comparar leituras sucessivas. Um ponto geograficamente próximo pode pertencer ao sentido oposto ou a uma volta anterior. O cálculo deve usar a progressão no itinerário e o instante `ta`, conservar ocorrências repetidas e rejeitar associação ambígua. A posição atual junto da geometria e de um modelo por trecho permite estimar pontos sem ETA oficial.
63: 
64: Para históricos, vale persistir estatísticas agregadas de deslocamento dos ônibus por trecho e faixa horária, acompanhadas de quantidade de amostras, dispersão e data de atualização. A primeira versão pode usar medianas, com fallback quando a amostra for pequena. Essa proposta não depende da localização dos usuários. O benefício deve ser demonstrado pela comparação com os baselines atuais, incluindo horários de pico e fim de operação.
65: 
66: A atualização do cadastro e a atualização de operação precisam de cadências próprias. A revisão bimestral sugerida pode manter um piso operacional para o catálogo, com atualização manual em alterações conhecidas. Para maior cobertura de mudanças, é razoável verificar periodicamente a versão/hash do feed, propor atualização quando houver mudança e preservar o snapshot anterior se a importação falhar. A data de vigência deve ser validada. As boas práticas GTFS recomendam disponibilizar alterações com antecedência, o que torna dois meses um intervalo potencialmente longo para capturar mudanças de itinerário. [GTFS Schedule Best Practices](https://gtfs.org/documentation/schedule/schedule-best-practices/)
67: 
68: Para dados operacionais, a recomendação GTFS-RT é atualizar o feed em até 30 segundos e manter posições e atualizações de viagem com idade até 90 segundos. São referências do padrão, não uma promessa de frequência do Olho Vivo. O spbus deve medir a idade real de `ta`, conservar a hora original da última evidência e evitar rejuvenescer dados apenas porque foram buscados novamente. [GTFS Realtime Best Practices](https://gtfs.org/documentation/realtime/realtime-best-practices/)
69: 
70: ## APIs de terceiros e questões abertas
71: 
72: Moovit oferece APIs documentadas para chegadas de linha, de parada e feeds GTFS-RT. A documentação exige credenciais licenciadas e referência a um gerente de conta. Também impõe diretrizes de cache. Não foi encontrado preço público verificável ou garantia de cobertura para todos os pontos paulistanos. É uma opção para avaliação comercial, caso o responsável autorize essa frente. [Moovit Public Transit APIs](https://api-docs.moovit.com/api-docs/5.1/MoovitPublicTransitAPIs.html)
73: 
74: Google Routes API oferece itinerários de transporte e horários de chegada/partida. Isso não equivale a um feed de todos os veículos e todas as ETAs utilizadas pelo aplicativo Maps. É necessário testar o caso exato e validar custos/termos antes de adotar. A documentação de trânsito também não permite ao cliente controlar livremente a inclusão de trânsito como nos trajetos de automóvel. [Google Routes, transit route](https://developers.google.com/maps/documentation/routes/transit-route)
75: 
76: Continuam desconhecidos os feeds e acordos atualmente usados por cada app em São Paulo, a disponibilidade pública de eventuais novas integrações SMGO, a frequência real e completude de `/Posicao/Linha`, a qualidade dos tempos programados por linha e a precisão real do fallback de 60 segundos. A pesquisa documental não executou requisições autenticadas de posição nem medições de chegada em campo.
77: 
78: ## Ensaio de viabilidade sugerido
79: 
80: Comparar, no mesmo instante, `/Previsao/Linha` e `/Posicao/Linha` em uma amostra de linhas com dois sentidos, circular, corredor e fora de corredor. Registrar somente dados operacionais necessários, sem token, cookies ou coordenadas de usuário. Contabilizar a presença de ETAs, a quantidade de veículos, a idade do GPS, mudanças de posição e a possibilidade de associar veículo, sentido e shape. Repetir em pico, entrepico e fim de operação, com cadência compatível com os limites do provedor.
81: 
82: Depois, coletar passagens observadas em um conjunto pequeno de paradas para comparar ETA oficial, 60 s por trecho, tempo relativo GTFS e posição mais modelo de trechos. Avaliar erro absoluto mediano, percentil 90, percentual de cobertura e casos em que a previsão desaparece ou promete um ônibus que não passa. Uma ETA oficial posterior pode ser usada como comparação auxiliar, mas não substitui a observação da chegada real. Esses resultados permitem escolher a evolução com base em benefício mensurado.
83: 
84: ## Ensaio autenticado pontual — 27/12/2026
85: 
86: Após a pesquisa documental, a execução principal consultou `/Posicao/Linha` com as credenciais existentes. O sentido 623 da 175T retornou cinco veículos com coordenadas e captura de cinco a 34 segundos de idade. O sentido 33391 retornou dois veículos com captura de 25 a 44 segundos. Foram registrados apenas totais e idades agregadas, sem token, cookies ou posições de usuários. A amostra confirma disponibilidade nessa consulta e orienta o próximo ensaio por shape e progressão. Não mede cobertura contínua, erro de ETA ou presença em todas as linhas.

**Tool: shell**

**Input:**
```json
{
  "command": "gh issue view 77 --comments --json title,body,state,comments",
  "workdir": "/home/hidekimsk/Projects/spbus"
}
```

{"body":"## Contexto\nSolicitação do responsável em 27/12/2026: exibir horário cinza quando não houver rastreio, à maneira do Moovit; quando houver GPS, diferenciar em verde com animação. Não confundir ausência de ETA por parada com ausência comprovada de GPS.\n\n## Questão de produto antes da implementação\nO GTFS disponível usa `frequencies.txt` sem `exact_times`: partidas são por intervalo, não horários exatos garantidos. Quando não houver posição GPS fresca, devemos (A, recomendado) exibir **faixa aproximada de passagem** em cinza com rótulo textual “Horário estimado pela programação · sem confirmação em tempo real” somente quando serviço/sentido/faixa forem inequívocos, mantendo “Sem horário disponível” nos demais casos; ou (B) mostrar HH:mm calculado por intervalo, explicitamente aproximado, assumindo maior risco de ônibus fantasma? Para o verde, exigir GPS fresco associado inequivocamente ao sentido/veículo e respeitar redução de movimento; ETA oficial desacompanhada de posição não deve receber selo GPS.\n\n## Escopo proposto\nREQ-006/009/010/013/015 → SPEC-005/007 / DES-001/002 → critérios e testes a definir após decisão. Manter prioridade de ETA oficial, não alterar referências Penpot sem aprovação e não ligar o coletor por conta desta issue. Ver #64–#67 para integração futura de rastreamento.\n\n## Estado\nBLOCKED: aguardando decisão sobre representação da programação e confirmação sobre distinção verde/GPS; implementação e critérios finais dependem da resposta.","comments":[{"id":"IC_kwDOWZQJ4s8AAAAB5BkG1Q","author":{"login":"hidekimaesaka"},"authorAssociation":"OWNER","body":"## Decisão do responsável — 27/12/2026\n\n**Contexto:** o GTFS da SPTrans usa frequências sem `exact_times`; o app atual não importa essas frequências e ainda não associa posição GPS às ETAs exibidas.\n**Alternativas:** faixa de passagem aproximada (menor falsa precisão) ou HH:mm aproximado (formato preferido pelo responsável, com risco maior de ônibus fantasma).\n**Decisão:** o responsável escolheu HH:mm aproximado em cinza, identificado textualmente como horário da programação sem confirmação em tempo real. Confirmou indicador verde animado exclusivamente para posição GPS recente e inequivocamente associada ao veículo/sentido, respeitando preferência por movimento reduzido. ETA oficial sem GPS comprovado não recebe indicador verde.\n**Impacto:** SPEC-005/007, REQ-006/010/015; preparar importação de frequencies/calendar e vínculo com viagem/sentido/dia de serviço, política de cálculo e expiração, testes de virada de dia, exceções, intervalos e ambiguidades. Integração verde depende de #64/#65 e gate #67. Sem habilitar coleta nem alterar Penpot. Não inferir horário exato de uma frequência sem fase conhecida.\n**Situação:** decisão de apresentação definida; cálculo da referência programada e critérios de precisão ainda requerem implementação/validação. Issue permanece aberta.","createdAt":"2026-12-27T13:46:37Z","includesCreatedEdit":false,"isMinimized":false,"minimizedReason":"","reactionGroups":[],"url":"https://github.com/hidekimaesaka/spbus/issues/77#issuecomment-8121812693","viewerDidAuthor":true},{"id":"IC_kwDOWZQJ4s8AAAAB5BkUHg","author":{"login":"hidekimaesaka"},"authorAssociation":"OWNER","body":"Registro documental nesta sessão: SPEC-005 (`docs/specs/arrival-predictions.md`) e rastreabilidade (`docs/traceability.md`) atualizadas localmente com a decisão e limites; `git diff --check` passou. Sem código, PR, testes de comportamento ou integração nesta etapa. Próximo passo: especificar fonte/fase defensável do HH:mm a partir do GTFS e seus critérios/testes, implementar importação e UI; integrar verde somente após associação GPS válida em #64/#65. Manter aberta.","createdAt":"2026-12-27T13:46:48Z","includesCreatedEdit":false,"isMinimized":false,"minimizedReason":"","reactionGroups":[],"url":"https://github.com/hidekimaesaka/spbus/issues/77#issuecomment-8121816094","viewerDidAuthor":true}],"state":"OPEN","title":"Distinguir horário programado cinza de chegada rastreada por GPS"}


**Tool: read**

**Input:**
```json
{
  "path": "docs/traceability.md"
}
```

Read file docs/traceability.md, lines 1-110
1: # Rastreabilidade
2: 
3: REQ → SPEC → DES → issue → AC → TC. Requisitos em [requirements](product/requirements.md); referências visuais em [design review](design/design-review.md); critérios funcionais nas specs e transversais em [acceptance criteria](testing/acceptance-criteria.md). TC-SS-NN corresponde a AC-SS-NN. Testes serão implementados pelas issues de QA.
4: 
5: | Ref | Issue | Documentos | Bloqueadores |
6: |---|---|---|---|
7: | F01 | [#1 Initialize application structure](https://github.com/hidekimaesaka/spbus/issues/1) | [architecture/overview.md](architecture/overview.md) | — |
8: | F02 | [#2 Configure TypeScript and code quality checks](https://github.com/hidekimaesaka/spbus/issues/2) | [architecture/overview.md](architecture/overview.md) | [#1](https://github.com/hidekimaesaka/spbus/issues/1) |
9: | F03 | [#3 Define shared API contracts](https://github.com/hidekimaesaka/spbus/issues/3) | [architecture/data-flow.md](architecture/data-flow.md), [architecture/integrations.md](architecture/integrations.md) | [#1](https://github.com/hidekimaesaka/spbus/issues/1) |
10: | F04 | [#4 Configure continuous integration](https://github.com/hidekimaesaka/spbus/issues/4) | [testing/test-strategy.md](testing/test-strategy.md), [architecture/overview.md](architecture/overview.md) | [#2](https://github.com/hidekimaesaka/spbus/issues/2) |
11: | I01 | [#5 Validate SPTrans API behavior and data coverage](https://github.com/hidekimaesaka/spbus/issues/5) | [architecture/integration-validation.md](architecture/integration-validation.md), [architecture/integrations.md](architecture/integrations.md) | — |
12: | I02 | [#6 Implement SPTrans authentication client](https://github.com/hidekimaesaka/spbus/issues/6) | [architecture/integrations.md](architecture/integrations.md), [architecture/adr/0003-sptrans-session-and-cache.md](architecture/adr/0003-sptrans-session-and-cache.md) | [#1](https://github.com/hidekimaesaka/spbus/issues/1), [#5](https://github.com/hidekimaesaka/spbus/issues/5) |
13: | I03 | [#7 Implement session renewal and HTTP error handling](https://github.com/hidekimaesaka/spbus/issues/7) | [architecture/adr/0003-sptrans-session-and-cache.md](architecture/adr/0003-sptrans-session-and-cache.md), [architecture/data-flow.md](architecture/data-flow.md) | [#6](https://github.com/hidekimaesaka/spbus/issues/6) |
14: | I04 | [#8 Implement bus line search endpoint](https://github.com/hidekimaesaka/spbus/issues/8) | [specs/line-search.md](specs/line-search.md), [architecture/data-flow.md](architecture/data-flow.md) | [#7](https://github.com/hidekimaesaka/spbus/issues/7), [#3](https://github.com/hidekimaesaka/spbus/issues/3) |
15: | I05 | [#9 Implement bus stop retrieval and normalization](https://github.com/hidekimaesaka/spbus/issues/9) | [specs/route-tracking.md](specs/route-tracking.md), [architecture/data-flow.md](architecture/data-flow.md) | [#7](https://github.com/hidekimaesaka/spbus/issues/7), [#3](https://github.com/hidekimaesaka/spbus/issues/3) |
16: | I06 | [#10 Implement arrival prediction retrieval](https://github.com/hidekimaesaka/spbus/issues/10) | [specs/arrival-predictions.md](specs/arrival-predictions.md), [architecture/data-flow.md](architecture/data-flow.md) | [#7](https://github.com/hidekimaesaka/spbus/issues/7), [#3](https://github.com/hidekimaesaka/spbus/issues/3) |
17: | I07 | [#11 Implement bounded upstream cache and request deduplication](https://github.com/hidekimaesaka/spbus/issues/11) | [architecture/adr/0003-sptrans-session-and-cache.md](architecture/adr/0003-sptrans-session-and-cache.md), [architecture/data-flow.md](architecture/data-flow.md) | [#8](https://github.com/hidekimaesaka/spbus/issues/8), [#9](https://github.com/hidekimaesaka/spbus/issues/9), [#10](https://github.com/hidekimaesaka/spbus/issues/10) |
18: | I08 | [#12 Implement external request limits and retry policy](https://github.com/hidekimaesaka/spbus/issues/12) | [architecture/adr/0003-sptrans-session-and-cache.md](architecture/adr/0003-sptrans-session-and-cache.md), [architecture/integrations.md](architecture/integrations.md) | [#7](https://github.com/hidekimaesaka/spbus/issues/7) |
19: | S01 | [#13 Build accessible line search input](https://github.com/hidekimaesaka/spbus/issues/13) | [specs/line-search.md](specs/line-search.md), [specs/autocomplete.md](specs/autocomplete.md), [design/accessibility.md](design/accessibility.md) | [#3](https://github.com/hidekimaesaka/spbus/issues/3), [#31](https://github.com/hidekimaesaka/spbus/issues/31) |
20: | S02 | [#14 Implement debounced line search](https://github.com/hidekimaesaka/spbus/issues/14) | [specs/line-search.md](specs/line-search.md), [specs/autocomplete.md](specs/autocomplete.md) | [#13](https://github.com/hidekimaesaka/spbus/issues/13), [#8](https://github.com/hidekimaesaka/spbus/issues/8) |
21: | S03 | [#15 Build autocomplete suggestions with destination](https://github.com/hidekimaesaka/spbus/issues/15) | [specs/autocomplete.md](specs/autocomplete.md), [specs/route-tracking.md](specs/route-tracking.md) | [#14](https://github.com/hidekimaesaka/spbus/issues/14) |
22: | S04 | [#16 Implement autocomplete keyboard navigation](https://github.com/hidekimaesaka/spbus/issues/16) | [specs/autocomplete.md](specs/autocomplete.md), [design/accessibility.md](design/accessibility.md) | [#15](https://github.com/hidekimaesaka/spbus/issues/15) |
23: | S05 | [#17 Handle search loading, empty and error states](https://github.com/hidekimaesaka/spbus/issues/17) | [specs/line-search.md](specs/line-search.md), [specs/autocomplete.md](specs/autocomplete.md) | [#14](https://github.com/hidekimaesaka/spbus/issues/14) |
24: | S06 | [#18 Implement last selected line persistence](https://github.com/hidekimaesaka/spbus/issues/18) | [specs/local-persistence.md](specs/local-persistence.md) | [#15](https://github.com/hidekimaesaka/spbus/issues/15) |
25: | T01 | [#19 Build selected line and destination summary](https://github.com/hidekimaesaka/spbus/issues/19) | [specs/route-tracking.md](specs/route-tracking.md), [design/design-system.md](design/design-system.md) | [#15](https://github.com/hidekimaesaka/spbus/issues/15), [#31](https://github.com/hidekimaesaka/spbus/issues/31) |
26: | T02 | [#20 Build bus stop list with addresses](https://github.com/hidekimaesaka/spbus/issues/20) | [specs/route-tracking.md](specs/route-tracking.md), [design/design-system.md](design/design-system.md) | [#9](https://github.com/hidekimaesaka/spbus/issues/9), [#31](https://github.com/hidekimaesaka/spbus/issues/31) |
27: | T03 | [#21 Merge bus stops and arrival predictions](https://github.com/hidekimaesaka/spbus/issues/21) | [specs/route-tracking.md](specs/route-tracking.md), [specs/arrival-predictions.md](specs/arrival-predictions.md), [architecture/data-flow.md](architecture/data-flow.md) | [#9](https://github.com/hidekimaesaka/spbus/issues/9), [#10](https://github.com/hidekimaesaka/spbus/issues/10) |
28: | T04 | [#22 Calculate remaining arrival time](https://github.com/hidekimaesaka/spbus/issues/22) | [specs/arrival-predictions.md](specs/arrival-predictions.md) | [#21](https://github.com/hidekimaesaka/spbus/issues/21) |
29: | T05 | [#23 Handle unavailable arrival predictions](https://github.com/hidekimaesaka/spbus/issues/23) | [specs/arrival-predictions.md](specs/arrival-predictions.md), [specs/route-tracking.md](specs/route-tracking.md) | [#21](https://github.com/hidekimaesaka/spbus/issues/21) |
30: | T06 | [#24 Implement periodic arrival prediction refresh](https://github.com/hidekimaesaka/spbus/issues/24) | [specs/arrival-predictions.md](specs/arrival-predictions.md), [architecture/adr/0003-sptrans-session-and-cache.md](architecture/adr/0003-sptrans-session-and-cache.md) | [#21](https://github.com/hidekimaesaka/spbus/issues/21), [#11](https://github.com/hidekimaesaka/spbus/issues/11) |
31: | T07 | [#25 Display prediction freshness and recovery actions](https://github.com/hidekimaesaka/spbus/issues/25) | [specs/arrival-predictions.md](specs/arrival-predictions.md), [architecture/adr/0003-sptrans-session-and-cache.md](architecture/adr/0003-sptrans-session-and-cache.md) | [#24](https://github.com/hidekimaesaka/spbus/issues/24) |
32: | G01 | [#26 Implement contextual geolocation permission](https://github.com/hidekimaesaka/spbus/issues/26) | [specs/nearest-stop.md](specs/nearest-stop.md), [design/accessibility.md](design/accessibility.md) | [#31](https://github.com/hidekimaesaka/spbus/issues/31) |
33: | G02 | [#27 Calculate distance between user and bus stops](https://github.com/hidekimaesaka/spbus/issues/27) | [specs/nearest-stop.md](specs/nearest-stop.md) | [#3](https://github.com/hidekimaesaka/spbus/issues/3) |
34: | G03 | [#28 Determine nearest stop for selected direction](https://github.com/hidekimaesaka/spbus/issues/28) | [specs/nearest-stop.md](specs/nearest-stop.md), [specs/route-tracking.md](specs/route-tracking.md) | [#26](https://github.com/hidekimaesaka/spbus/issues/26), [#27](https://github.com/hidekimaesaka/spbus/issues/27), [#9](https://github.com/hidekimaesaka/spbus/issues/9) |
35: | G04 | [#29 Highlight nearest bus stop and arrival time](https://github.com/hidekimaesaka/spbus/issues/29) | [specs/nearest-stop.md](specs/nearest-stop.md), [design/design-system.md](design/design-system.md), [specs/arrival-predictions.md](specs/arrival-predictions.md) | [#28](https://github.com/hidekimaesaka/spbus/issues/28), [#22](https://github.com/hidekimaesaka/spbus/issues/22) |
36: | G05 | [#30 Handle denied and unavailable geolocation](https://github.com/hidekimaesaka/spbus/issues/30) | [specs/nearest-stop.md](specs/nearest-stop.md), [design/accessibility.md](design/accessibility.md) | [#26](https://github.com/hidekimaesaka/spbus/issues/26) |
37: | U01 | [#31 Implement design system tokens and base components](https://github.com/hidekimaesaka/spbus/issues/31) | [design/design-system.md](design/design-system.md), [design/accessibility.md](design/accessibility.md), [design/design-review.md](design/design-review.md) | [#1](https://github.com/hidekimaesaka/spbus/issues/1) |
38: | U02 | [#32 Implement responsive search and results layouts](https://github.com/hidekimaesaka/spbus/issues/32) | [design/design-system.md](design/design-system.md), [design/design-review.md](design/design-review.md), [design/accessibility.md](design/accessibility.md) | [#15](https://github.com/hidekimaesaka/spbus/issues/15), [#20](https://github.com/hidekimaesaka/spbus/issues/20) |
39: | U03 | [#33 Implement accessible focus and status announcements](https://github.com/hidekimaesaka/spbus/issues/33) | [design/accessibility.md](design/accessibility.md), [specs/autocomplete.md](specs/autocomplete.md), [specs/arrival-predictions.md](specs/arrival-predictions.md) | [#16](https://github.com/hidekimaesaka/spbus/issues/16), [#25](https://github.com/hidekimaesaka/spbus/issues/25) |
40: | U04 | [#34 Support text scaling and mobile virtual keyboards](https://github.com/hidekimaesaka/spbus/issues/34) | [design/accessibility.md](design/accessibility.md), [design/design-system.md](design/design-system.md) | [#32](https://github.com/hidekimaesaka/spbus/issues/32) |
41: | Q01 | [#35 Add SPTrans client integration tests](https://github.com/hidekimaesaka/spbus/issues/35) | [testing/test-strategy.md](testing/test-strategy.md), [architecture/integrations.md](architecture/integrations.md), [architecture/adr/0003-sptrans-session-and-cache.md](architecture/adr/0003-sptrans-session-and-cache.md) | [#12](https://github.com/hidekimaesaka/spbus/issues/12), [#11](https://github.com/hidekimaesaka/spbus/issues/11) |
42: | Q02 | [#36 Add line search and persistence unit tests](https://github.com/hidekimaesaka/spbus/issues/36) | [testing/test-strategy.md](testing/test-strategy.md), [specs/line-search.md](specs/line-search.md), [specs/autocomplete.md](specs/autocomplete.md), [specs/local-persistence.md](specs/local-persistence.md) | [#18](https://github.com/hidekimaesaka/spbus/issues/18) |
43: | Q03 | [#37 Add prediction and distance unit tests](https://github.com/hidekimaesaka/spbus/issues/37) | [testing/test-strategy.md](testing/test-strategy.md), [specs/arrival-predictions.md](specs/arrival-predictions.md), [specs/nearest-stop.md](specs/nearest-stop.md) | [#28](https://github.com/hidekimaesaka/spbus/issues/28), [#22](https://github.com/hidekimaesaka/spbus/issues/22) |
44: | Q04 | [#38 Add mobile and desktop end-to-end tests](https://github.com/hidekimaesaka/spbus/issues/38) | [testing/test-strategy.md](testing/test-strategy.md), [testing/acceptance-criteria.md](testing/acceptance-criteria.md), [specs/route-tracking.md](specs/route-tracking.md) | [#29](https://github.com/hidekimaesaka/spbus/issues/29), [#34](https://github.com/hidekimaesaka/spbus/issues/34), [#30](https://github.com/hidekimaesaka/spbus/issues/30), [#17](https://github.com/hidekimaesaka/spbus/issues/17) |
45: | Q05 | [#39 Validate WCAG 2.2 AA and elderly usability](https://github.com/hidekimaesaka/spbus/issues/39) | [design/accessibility.md](design/accessibility.md), [testing/test-strategy.md](testing/test-strategy.md), [testing/acceptance-criteria.md](testing/acceptance-criteria.md) | [#33](https://github.com/hidekimaesaka/spbus/issues/33), [#38](https://github.com/hidekimaesaka/spbus/issues/38) |
46: | D01 | [#40 Implement health checks and structured logging](https://github.com/hidekimaesaka/spbus/issues/40) | [architecture/overview.md](architecture/overview.md), [architecture/adr/0003-sptrans-session-and-cache.md](architecture/adr/0003-sptrans-session-and-cache.md), [testing/acceptance-criteria.md](testing/acceptance-criteria.md) | [#7](https://github.com/hidekimaesaka/spbus/issues/7) |
47: | D02 | [#41 Configure secure production deployment](https://github.com/hidekimaesaka/spbus/issues/41) | [architecture/adr/0005-deployment.md](architecture/adr/0005-deployment.md), [architecture/overview.md](architecture/overview.md) | [#4](https://github.com/hidekimaesaka/spbus/issues/4), [#40](https://github.com/hidekimaesaka/spbus/issues/40), [#35](https://github.com/hidekimaesaka/spbus/issues/35) |
48: | D03 | [#42 Validate production behavior and operational limits](https://github.com/hidekimaesaka/spbus/issues/42) | [architecture/adr/0005-deployment.md](architecture/adr/0005-deployment.md), [testing/acceptance-criteria.md](testing/acceptance-criteria.md), [architecture/integration-validation.md](architecture/integration-validation.md) | [#41](https://github.com/hidekimaesaka/spbus/issues/41), [#39](https://github.com/hidekimaesaka/spbus/issues/39) |
49: 
50: ## Matriz de aceitação
51: 
52: Os testes planejados ainda não existem. Cada ID de teste corresponde ao critério de aceitação indicado.
53: 
54: | Requisitos | Spec / design | Critérios | Issues de implementação | Testes planejados / issue |
55: |---|---|---|---|---|
56: | REQ-001, REQ-013 | SPEC-001 / DES-003 | AC-01-01 a 04 | #8, #13, #14, #17 | TC-01-01 a 04 / #36 |
57: | REQ-002, REQ-003 | SPEC-002 / DES-003 | AC-02-01 a 04 | #15, #16 | TC-02-01 a 04 / #36, #38 |
58: | REQ-004, REQ-005, REQ-013 | SPEC-003 / DES-001 a 003 | AC-03-01 a 04 | #9, #19, #20, #21, #23 | TC-03-01 a 04 / #38 |
59: | REQ-007, REQ-008, REQ-012 | SPEC-004 / DES-001 a 003 | AC-04-01 a 04 | #26 a #30 | TC-04-01 a 04 / #37, #38 |
60: | REQ-006, REQ-009, REQ-010 | SPEC-005 / DES-001 a 003 | AC-05-01 a 05 | #10, #21 a #25 | TC-05-01 a 05 / #37, #38 |
61: | REQ-011 | SPEC-006 / DES-003 | AC-06-01 a 04 | #18 | TC-06-01 a 04 / #36, #38 |
62: | REQ-014, REQ-015 | Design system e WCAG | AC-UI-01 a 04 | #31 a #34 | TC-UI-01 a 04 / #38, #39 |
63: | REQ-013 | ADR-0003, integrações | AC-INT-01 a 03 | #6, #7, #11, #12 | TC-INT-01 a 03 / #35 |
64: | REQ-009, REQ-010, REQ-013 | Arquitetura, ADR-0005 | AC-OPS-01 a 02 | #40 a #42 | TC-OPS-01 a 02 / #42 |
65: 
66: ## Documentação e processo
67: 
68: A [issue #43](https://github.com/hidekimaesaka/spbus/issues/43) registra o README, o [plano de execução](plan.md) e as instruções de trabalho para agentes em [AGENTS.md](../AGENTS.md). Este trabalho é complementar à linha de base de 42 issues de desenvolvimento.
69: 
70: ## Complemento do piloto
71: 
72: | Decisão | Artefato | Issue |
73: |---|---|---|
74: | DEC-011 | [Deployment Azure F1](architecture/deployment.md) | [#41](https://github.com/hidekimaesaka/spbus/issues/41), [#42](https://github.com/hidekimaesaka/spbus/issues/42) |
75: | DEC-012 | [Android APK](../android/README.md) | [#45](https://github.com/hidekimaesaka/spbus/issues/45) |
76: | DEC-013 | [Validação do MVP](testing/validation-mvp.md) | [#39](https://github.com/hidekimaesaka/spbus/issues/39) |
77: 
78: | REQ-005 / SPEC-003 | [#47 — Enriquecer endereços de paradas](https://github.com/hidekimaesaka/spbus/issues/47) | [ADR-0006](architecture/adr/0006-gtfs-stop-catalog.md) | Testes stop-catalog.test.ts e smoke 175T-10 |
79: 
80: | REQ-004/007 / SPEC-003/004 | [#28 — Ponto físico mais próximo do sentido](https://github.com/hidekimaesaka/spbus/issues/28) | DEC-015, ADR-0006, AC-04-01/03 | TC-04-01/03, stop-catalog.test.ts e journey.spec.ts |
81: 
82: | REQ-007/012 / SPEC-004/006 | [#26 — Reutilização da localização](https://github.com/hidekimaesaka/spbus/issues/26) | DEC-016, ADR-0004, TC-04/06 no journey.spec.ts |
83: 
84: ## Correção de teclado virtual
85: 
86: REQ-002/003/014/015 → SPEC-002 / DES-003 → [#56](https://github.com/hidekimaesaka/spbus/issues/56) → AC-02-04 → TC-02-04 / TC-UI-03 em `e2e/journey.spec.ts`. Verificar visibilidade inicial da lista e após redimensionamento, foco preservado e seleção por toque. A validação física com teclado Android real integra o acompanhamento de #39.
87: 
88: ## Hierarquia por cores
89: 
90: REQ-014/015 → DES-001/002/003 / DEC-018 → [#57](https://github.com/hidekimaesaka/spbus/issues/57) → AC-UI-01/02/03/04 → TC-UI em `e2e/journey.spec.ts`. Cobertura axe inclui opção ativa e falhas de busca/localização. Avaliação humana permanece na #39.
91: 
92: ## Tracking e estimativas complementares
93: 
94: REQ-004/006/007/009/010/013/014/015 → SPEC-003/004/005 / DES-001/002 / DEC-019 → [#58](https://github.com/hidekimaesaka/spbus/issues/58) → AC-05-06/07/08, AC-04-03, AC-UI → TC-05-06/07/08, TC-UI, `tests/test_update_stop_catalog.py`. Cadastro schema 4 e workflow de revisão bimestral vinculados ao ADR-0006. [Pesquisa de fontes e evolução por posição](architecture/live-transit-research.md).
95: 
96: ## Evolução por posição e percurso
97: 
98: REQ-004/006/007/009/010/013/014/015 → [SPEC-007](specs/vehicle-tracking.md) / DES-001/002 → TRK-001 a TRK-006 / #62 a #67 → AC-07-01 a AC-07-06 → TC-07-01 a TC-07-06 planejados. Base implementada em #58 / DEC-019. As dependências nativas e critérios das issues orientam a execução.
99: 
100: ## Revisão do ETA Engine — DEC-020
101: 
102: REQ-004/006/007/009/010/013/014/015 → SPEC-007 / ADR-0007 proposto → TRK-001 a TRK-006 / #62–#67 → AC/TC-07-01 a 06 planejados. A prioridade de TRK-001 inclui arquivo de observações, manifesto, recuperação e replay mínimo. TRK-002/003 tratam eixo linear, matching/EWMA e passagens; TRK-004 motor compartilhado e proveniência; TRK-005 históricos/trânsito; TRK-006 avaliação científica e promoção. O runtime atual continua documentado em SPEC-005 / DEC-019.
103: 
104: ## Melhoria imediata da experiência de previsões
105: 
106: REQ-006/007/010 → [SPEC-005](specs/arrival-predictions.md) / DES-001/002 → [#75](https://github.com/hidekimaesaka/spbus/issues/75) → AC-MVP-01 / AC-05-04 → TC-MVP-01 (`tests/client.test.tsx`, `tests/refresh.test.tsx`, `e2e/journey.spec.ts`). A interface não promete contagem regressiva baseada em dados desatualizados; não depende da ativação do ETA Engine.
107: 
108: ## Programação aproximada e indicador GPS
109: 
110: REQ-006/010/015 → [SPEC-005](specs/arrival-predictions.md) / SPEC-007 / DES-001/002 → [#77](https://github.com/hidekimaesaka/spbus/issues/77) (aberta) → critérios e testes a definir antes da implementação. HH:mm aproximado em cinza exige referência programada defensável; verde animado exige GPS recente associado e depende de #64/#65/#67. Não alterar as referências Penpot sem aprovação.

---

## Assistant

_Thinking:_

**Evaluating time options**

I’m trying to figure out the remaining time budget for referencing GTFS frequency and headway. It seems I can’t pinpoint the exact HH:mm, so maybe proposing a midpoint of the next possible arrival could work, although it might be just an estimate. I’ll need to make a decision for a representative time policy. I should ask the user for options after I record the issue, and I need to inspect tracking too.

**Tool: read**

**Input:**
```json
{
  "path": "docs/specs/vehicle-tracking.md"
}
```

Read file docs/specs/vehicle-tracking.md, lines 1-53
1: # SPEC-007 — Rastreamento por posição e percurso
2: 
3: Status proposto para revisão em 27/12/2026 após diretrizes DEC-020. O detalhamento de arquitetura e os parâmetros aguardam revisão. A execução das etapas permanece nas issues numeradas existentes.
4: 
5: ## Contexto e objetivo
6: 
7: REQ-004/006/007/009/010/013/014/015. A base DEC-019 / #58 já combina ETA oficial, referência recente e tempos relativos GTFS, com último fallback de 60 s/trecho. A evolução usa posição oficial fresca do veículo, associação ao percurso do sentido e progresso observado para produzir ETAs onde a API por parada não fornece horários. A [pesquisa](../architecture/live-transit-research.md) reúne fontes Google/Moovit/SPTrans, limitações e ensaio preliminar.
8: 
9: ## Direção técnica
10: 
11: Preservar a prioridade da ETA oficial. A camada de posição exige veículo e sentido identificados, timestamp de captura válido, shape compatível e associação inequívoca à ocorrência da viagem. Tempos programados GTFS e a cadeia de fallback da SPEC-005 permanecem disponíveis nas condições aprovadas. A tela mantém ponto próximo e próxima chegada no topo, origem e atualização explícitas, com outros pontos abaixo.
12: 
13: O cadastro estático inclui geometria e vínculos de percurso em snapshot versionado, com importação atômica, compatibilidade com schemas anteriores e revisão bimestral/manual. A atualização de posições segue a cadência operacional validada, usando cliente, cache, coalescência e limites existentes. Posições do usuário continuam exclusivamente no navegador.
14: 
15: A primeira etapa preserva observações operacionais selecionadas, ETAs oficiais e manifestos para replay, com versão de schema/normalizador/GTFS e instantes de captura e recebimento. Derivados e previsões emitidas referenciam essa origem. Host, retenção, caminho persistente e eventual custo devem ser aprovados antes de habilitar coleta. Histórico operacional derivado deve usar estatísticas agregadas por trecho/faixa horária, com quantidade de amostras, dispersão e idade. A tecnologia de armazenamento, retenção, custo e limiares de ativação serão decididos em ADR antes de provisionar recursos. Excluir amostras antigas, desvios, garagem e correspondências ambíguas. Calibração exige comparação com dados separados e chegadas observadas.
16: 
17: Para o piloto de TRK-001, a decisão registrada na [ADR-0007](../architecture/adr/0007-eta-engine-and-observation-history.md) fixa 30 dias no contêiner primário e 37 dias totais na exportação diária, com sete dias de recuperação após a exclusão primária. O coletor permanece desligado até a validação do artefato GTFS de origem, custo real e ensaios operacionais.
18: 
19: TRK-002 produz `sptrans-patterns-<SHA256 do ZIP>-<SHA256 do arquivo>.json.gz` ao lado do catálogo schema 5. O loader confere os hashes, aceita o nome legado baseado apenas no ZIP e trata ausência ou incompatibilidade como geometria indisponível, preservando o catálogo de paradas legado. Cada ocorrência conserva `stopSequence`, horários e distância GTFS bruta; a projeção métrica pode ser nula quando a geometria é ambígua ou distante. Exceções de serviço são preservadas. Distâncias brutas sem unidade comprovada não substituem o eixo em metros. O ZIP de origem desse snapshot foi preservado no arquivo operacional da TRK-001.
20: 
21: TRK-003 usa transição pura por veículo e percurso explicitamente selecionado. A sessão operacional nasce do primeiro evento aceito e é distinta do `tripId` modelo do GTFS; troca de veículo, linha, percurso, versão do snapshot ou lacuna acima de 180 s inicia sessão nova. Capturas futuras/antigas, fora de ordem, fora do corredor, ambiguidades, saltos e recuos incompatíveis são rejeitados com motivo. Recuo pequeno é tratado como ruído sem reduzir progresso. Passagens inferidas conservam intervalo das duas capturas e IDs das evidências; ocorrência sem projeção e transição entre sessões não produz passagem. Os limites geométricos e temporais do módulo são hipóteses para calibração, não limiares aprovados de promoção. O replay libera registros por `receivedAt` e mantém a ordem do arquivo.
22: 
23: Uma captura válida fora do corredor encerra a continuidade do veículo; no retorno nasce sessão nova, sem passagem inferida através do desvio/garagem. Capturas inválidas e saltos isolados não contam como prova de nova viagem e não criam passagens. O replay aplica a mesma regra de transição que a execução normal.
24: 
25: ## Critérios e etapas
26: 
27: | ID | Critério de saída | Etapa / teste |
28: |---|---|---|
29: | AC-07-01 | Entregar coleta e arquivo confiável com manifesto, idempotência, recuperação e replay mínimo, medindo cobertura/idade/volume e aprovando host/retenção/orçamento antes de ativar | TRK-001 / TC-07-01 |
30: | AC-07-02 | Importar shapes e vínculos viagem/sentido/serviço/ocorrências, eixo linear e distâncias de origem com integridade e compatibilidade legada | TRK-002 / TC-07-02 |
31: | AC-07-03 | Associar posição ao percurso com continuidade, manter estado por veículo/sessão e EWMA, derivar passagens qualificadas e censurar lacunas/ambiguidades | TRK-003 / TC-07-03 |
32: | AC-07-04 | Calcular ETA pura e compartilhada no backend com modo de observação, proveniência/confiança por previsão, registro e replay, preservando fallback e resumo próximo | TRK-004 / TC-07-04 |
33: | AC-07-05 | Combinar GTFS e histórico por segmento/dia/faixa com peso por amostra, ajustar com trânsito recente e demonstrar ganho sem vazamento temporal | TRK-005 / TC-07-05 |
34: | AC-07-06 | Avaliar MAE/RMSE/P90/viés/cobertura/calibração e promessas falsas por replay e campo, validar UX e publicar gradualmente com recuperação | TRK-006 / TC-07-06 |
35: 
36: Os testes acima são planejados. Fixtures devem cobrir dados ausentes/antigos, paralelas/cruzamentos, GPS fora do percurso, garagem, teletransporte, variantes, circular e troca de volta. Validação compara erro absoluto mediano, percentil 90 e cobertura, com limiares aprovados na primeira etapa. Axe, teclado, leitor de tela e Android real verificam a jornada afetada. Gates de produção existentes continuam nas issues #39/#42.
37: 
38: ## Arquitetura e hipóteses
39: 
40: A arquitetura modular, dados a preservar, linear referencing, score de map matching, EWMA, mistura histórica, ajuste de trânsito e replay estão detalhados no [plano do ETA Engine](../architecture/eta-engine.md) e no [ADR-0007 proposto](../architecture/adr/0007-eta-engine-and-observation-history.md). Parâmetros geométricos/temporais, pesos e critérios numéricos são hipóteses para calibração. Coleta bruta inicia na 001 e precede dependências de passagens/modelo.
41: 
42: ## Questões para decidir durante a execução
43: 
44: A primeira etapa deve propor e registrar aprovação dos limiares de frescor e precisão usando as medições. A primeira também define armazenamento da origem e retenção. A quinta pode evoluir índices e agregados, com aprovação de custos ou provedores adicionais quando necessários. A pesquisa preliminar confirma resposta de posição em dois sentidos da 175T, sem comprovar cobertura contínua, precisão de ETA ou disponibilidade em todas as linhas.
45: 
46: ## Issues
47: 
48: - [001 — Validar cobertura e frescor das posições da SPTrans](https://github.com/hidekimaesaka/spbus/issues/62)
49: - [002 — Preservar geometria e vínculos de percurso no catálogo GTFS](https://github.com/hidekimaesaka/spbus/issues/63)
50: - [003 — Integrar posições recentes e associar veículos ao percurso](https://github.com/hidekimaesaka/spbus/issues/64)
51: - [004 — Calcular chegadas pela posição do ônibus e integrar ao resumo próximo](https://github.com/hidekimaesaka/spbus/issues/65)
52: - [005 — Calibrar tempos com histórico operacional por trecho e faixa horária](https://github.com/hidekimaesaka/spbus/issues/66)
53: - [006 — Validar precisão, usabilidade e publicação do rastreamento aprimorado](https://github.com/hidekimaesaka/spbus/issues/67)

---

## Assistant

_Thinking:_

**Clarifying time phase choice**

I need to determine the key choice for the HH:mm time phase, as it’s currently not resolvable. I think it would be good to document the question and establish independent criteria for making this choice. That way, I can ensure I have clear guidelines to follow. It’s all about setting a solid foundation for the decision-making process, so nothing gets lost in translation.

A apresentação está definida, mas encontrei um limite nos dados: o GTFS informa intervalos de partidas, não horários exatos. Vou registrar critérios para não mostrar um horário inventado e pedir sua escolha para os casos em que só existe essa frequência.

**Tool: patch**

**Input:**
```json
{
  "patchText": "*** Begin Patch\n*** Update File: docs/specs/arrival-predictions.md\n@@\n **Ainda não implementado.** O GTFS disponível usa `frequencies.txt` sem `exact_times`: intervalo entre partidas não determina fase nem um horário pontual garantido. Antes de mostrar HH:mm, importar e validar frequência, calendário/exceções, dia de serviço, percurso e ocorrência da parada; definir uma referência calculável e explicitamente aproximada, sua validade e a política para ambiguidades e horários passados. Sem referência defensável, manter “Sem previsão no momento” em vez de inventar partida. Horário programado não substitui ETA oficial nem previsões calculadas segundo as regras vigentes; não deve parecer uma chegada confirmada. Testar faixas, virada de dia, serviço inativo, trajetos ambíguos, frescor do GPS e movimento reduzido. A apresentação GPS depende das etapas #64/#65 e da validação #67; acompanhar implementação nesta [issue #77](https://github.com/hidekimaesaka/spbus/issues/77).\n+\n+### Critérios independentes da política de horário pontual\n+\n+| ID | Given | When | Then |\n+|---|---|---|---|\n+| AC-05-09 | sem ETA oficial ou cálculo válido e sem referência programada defensável | exibir parada | manter “Sem previsão no momento”; não inferir ausência de GPS apenas da falta de ETA |\n+| AC-05-10 | ETA oficial sem posição GPS recente comprovadamente vinculada ao veículo e sentido | exibir previsão | não mostrar indicador verde nem anunciar rastreamento ao vivo |\n+| AC-05-11 | evidência GPS recente, vinculada sem ambiguidade ao veículo, percurso, sentido e chegada exibida | exibir previsão | apresentar indicador verde e texto explícito de rastreamento; ao perder validade ou associação, retirar o indicador |\n+| AC-05-12 | AC-05-11 satisfeito e preferência por movimento reduzido ativa | exibir previsão | indicador verde estático, sem animação; estado distinguível por texto e não apenas cor |\n+\n+TC-05-09 a TC-05-12: testes unitários dos estados/prioridade e vínculo de proveniência, testes de componente com preferência por movimento reduzido, e E2E/auditoria de contraste, leitor de tela e ausência de movimento. O limiar de frescor e a evidência de associação devem vir da SPEC-007 e de sua validação; não presumir que qualquer ETA oficial prove GPS. Critérios de HH:mm e testes de calendário/faixa/virada de dia serão definidos após a decisão pendente abaixo.\n+\n+**Questão de produto pendente (#77):** sem `exact_times`, o início de faixa e o `headway_secs` não identificam a fase das partidas. Para uma faixa elegível, escolher entre (A) exibir HH:mm como centro de uma janela provável de passagem, identificado como aproximação de frequência, sem afirmar partida exata; ou (B) não exibir HH:mm até obter horários pontuais verificáveis em outra fonte autorizada, mantendo o estado sem previsão. Mesmo em A, definir regra para janelas que atravessem o presente e duração máxima aceitável antes de implementar. Não transformar `stop_times` da viagem-modelo em partida confirmada.\n*** Update File: docs/traceability.md\n@@\n-REQ-006/010/015 → [SPEC-005](specs/arrival-predictions.md) / SPEC-007 / DES-001/002 → [#77](https://github.com/hidekimaesaka/spbus/issues/77) (aberta) → critérios e testes a definir antes da implementação. HH:mm aproximado em cinza exige referência programada defensável; verde animado exige GPS recente associado e depende de #64/#65/#67. Não alterar as referências Penpot sem aprovação.\n+REQ-006/010/013/015 → [SPEC-005](specs/arrival-predictions.md) / [SPEC-007](specs/vehicle-tracking.md) / DES-001/002 → [#77](https://github.com/hidekimaesaka/spbus/issues/77) (aberta) → AC-05-09 a 12 / TC-05-09 a 12 planejados. HH:mm cinza ainda depende de decisão sobre representação da frequência e critérios próprios; verde animado exige GPS recente associado e depende de #64/#65/#67. Não alterar as referências Penpot sem aprovação.\n*** End Patch"
}
```

Success. Updated the following files:
M docs/specs/arrival-predictions.md
M docs/traceability.md

---

## Assistant

_Thinking:_



**Tool: shell**

**Input:**
```json
{
  "command": "gh issue comment 77 --body '## Questão pendente — 27/12/2026\n\n**Evidência:** `frequencies.txt` sem `exact_times` informa headway por faixa, mas não fixa a fase das partidas. `stop_times` da viagem-modelo informa deslocamentos relativos, não uma partida confirmada. Assim, HH:mm pontual não pode ser deduzido como horário de ônibus específico.\n\n**Alternativas para decisão do responsável:** (A) HH:mm representativo do centro de uma janela provável de passagem, com aviso explícito de aproximação de frequência e sem confirmação em tempo real; requer política adicional de janela que atravessa o presente e largura máxima. (B) não mostrar HH:mm nesses casos até obter horários pontuais verificáveis de fonte autorizada; manter “Sem previsão no momento”. A atende à preferência de ver um número, mas traz risco de ônibus fantasma; B evita falsa precisão, mas deixa lacunas.\n\n**Impacto:** critérios AC-05-09 a 12 e testes correspondentes documentados em SPEC-005 para estados sem referência e indicador GPS (independentes da escolha). Cálculo de HH:mm, aceitação e implementação aguardam decisão. GPS verde depende de associação comprovada em #64/#65 e validação #67. Alterações locais em `docs/specs/arrival-predictions.md` e `docs/traceability.md`; nenhuma implementação de código ou teste comportamental realizada nesta sessão. Issue aberta.'",
  "workdir": "/home/hidekimsk/Projects/spbus"
}
```

https://github.com/hidekimaesaka/spbus/issues/77#issuecomment-8121868032


---

## Assistant

**Tool: shell**

**Input:**
```json
{
  "command": "git diff --check",
  "workdir": "/home/hidekimsk/Projects/spbus"
}
```

(no output, exit code 0)

---

## Assistant

_Thinking:_



**Tool: question**

**Input:**
```json
{
  "questions": [
    {
      "header": "Horário sem GPS",
      "question": "Quando o GTFS só informa intervalos de partidas, sem horário exato, como você quer que o spbus apresente o horário cinza?",
      "options": [
        {
          "label": "HH:mm aproximado (Recommended)",
          "description": "Mostrar um horário representativo da faixa, com aviso claro de que não corresponde a partida confirmada; pode sugerir um ônibus que não venha naquele minuto."
        },
        {
          "label": "Sem horário nesse caso",
          "description": "Mostrar “Sem previsão no momento” até existir uma fonte com horários pontuais verificáveis; evita falsa precisão."
        }
      ]
    }
  ]
}
```

User has answered your questions: "Quando o GTFS só informa intervalos de partidas, sem horário exato, como você quer que o spbus apresente o horário cinza?"="HH:mm aproximado (Recommended)". You can now continue with the user's answers in mind.

---

## Assistant

_Thinking:_



**Tool: patch**

**Input:**
```json
{
  "patchText": "*** Begin Patch\n*** Update File: docs/specs/arrival-predictions.md\n@@\n-**Questão de produto pendente (#77):** sem `exact_times`, o início de faixa e o `headway_secs` não identificam a fase das partidas. Para uma faixa elegível, escolher entre (A) exibir HH:mm como centro de uma janela provável de passagem, identificado como aproximação de frequência, sem afirmar partida exata; ou (B) não exibir HH:mm até obter horários pontuais verificáveis em outra fonte autorizada, mantendo o estado sem previsão. Mesmo em A, definir regra para janelas que atravessem o presente e duração máxima aceitável antes de implementar. Não transformar `stop_times` da viagem-modelo em partida confirmada.\n+**Decisão do responsável (#77):** para faixas de frequência sem `exact_times`, mostrar HH:mm aproximado representativo de uma janela de passagem, sempre acompanhado do aviso de programação sem confirmação em tempo real. Esse valor não identifica uma partida real. Ainda é necessário definir e validar tecnicamente a janela que cruza o presente, sua largura máxima, o vínculo de serviço/variante/ocorrência e a validade do snapshot antes de implementar a geração de HH:mm. Não transformar `stop_times` da viagem-modelo em partida confirmada. Se não houver janela defensável, manter “Sem previsão no momento”.\n*** End Patch"
}
```

Success. Updated the following files:
M docs/specs/arrival-predictions.md

---

## Assistant

**Tool: shell**

**Input:**
```json
{
  "command": "gh issue comment 77 --body '## Decisão do responsável — 27/12/2026\n\nO responsável escolheu a alternativa A: mostrar HH:mm aproximado representativo de uma janela de frequência, identificado como programação sem confirmação em tempo real, mesmo quando `frequencies.txt` não tem `exact_times`. Registrado em SPEC-005. Isso **não** autoriza tratar a viagem-modelo como partida real. Antes da implementação, falta definir/validar largura da janela, tratamento de janela atravessando o presente, serviço/variante/ocorrência e validade do snapshot; sem janela defensável, manter ausência explícita. Indicador verde permanece condicionado à evidência GPS vinculada e fresca (#64/#65/#67). Issue aberta.'",
  "workdir": "/home/hidekimsk/Projects/spbus"
}
```

https://github.com/hidekimaesaka/spbus/issues/77#issuecomment-8121872642


---

## Assistant

Você confirmou que quer **HH:mm aproximado em cinza** mesmo quando o GTFS informa apenas intervalos de partidas. Registrei a decisão na [issue #77](https://github.com/hidekimaesaka/spbus/issues/77) e atualizei `docs/specs/arrival-predictions.md` e `docs/traceability.md` com critérios para não confundir programação com rastreamento GPS.

**Ainda não há mudança na tela.** Antes de calcular o horário, preciso definir e validar qual janela de passagem o HH:mm representa; o intervalo do GTFS não confirma uma partida naquele minuto. O indicador verde continua reservado a GPS recente associado com segurança ao ônibus e ao sentido, respeitando movimento reduzido. A issue permanece aberta. `git diff --check` passou; não executei testes de comportamento porque não alterei código.

---

## User

continue

---

## Assistant

_Thinking:_

**Inspecting architecture**

I need to make sure I'm progressing substantially, so I’m going to take a quick look at the importer architecture. It’s essential to understand how it all fits together and functions. By inspecting this, I can identify any areas for improvement or adjustment. I want to ensure things are running smoothly. Let’s see what I discover during this inspection!

**Tool: shell**

**Input:**
```json
{
  "command": "git status --short && ls scripts && ls src/client && ls data",
  "workdir": "/home/hidekimsk/Projects/spbus"
}
```

 M docs/specs/arrival-predictions.md
 M docs/traceability.md
__pycache__
package-azure.sh
package-functions.sh
route_patterns.py
update-stop-catalog.py
App.tsx
LineSearch.tsx
Results.tsx
api.ts
location.ts
main.tsx
persistence.ts
route.ts
styles.css
useRouteData.ts
vite-env.d.ts
sptrans-patterns-debb509ca9d767033047fb125edd297422c468ca6b290dc9944040b593f6f341-29279e9a44afb09f7c48cdf7e069e6ec25cd66e232b6c5595da3c9406c6cec22.json.gz
sptrans-patterns-debb509ca9d767033047fb125edd297422c468ca6b290dc9944040b593f6f341.json.gz
sptrans-stops.json


**Tool: shell**

**Input:**
```json
{
  "command": "gh issue view 77 --json body,state,milestone,labels",
  "workdir": "/home/hidekimsk/Projects/spbus"
}
```

{"body":"## Contexto\nSolicitação do responsável em 27/12/2026: exibir horário cinza quando não houver rastreio, à maneira do Moovit; quando houver GPS, diferenciar em verde com animação. Não confundir ausência de ETA por parada com ausência comprovada de GPS.\n\n## Questão de produto antes da implementação\nO GTFS disponível usa `frequencies.txt` sem `exact_times`: partidas são por intervalo, não horários exatos garantidos. Quando não houver posição GPS fresca, devemos (A, recomendado) exibir **faixa aproximada de passagem** em cinza com rótulo textual “Horário estimado pela programação · sem confirmação em tempo real” somente quando serviço/sentido/faixa forem inequívocos, mantendo “Sem horário disponível” nos demais casos; ou (B) mostrar HH:mm calculado por intervalo, explicitamente aproximado, assumindo maior risco de ônibus fantasma? Para o verde, exigir GPS fresco associado inequivocamente ao sentido/veículo e respeitar redução de movimento; ETA oficial desacompanhada de posição não deve receber selo GPS.\n\n## Escopo proposto\nREQ-006/009/010/013/015 → SPEC-005/007 / DES-001/002 → critérios e testes a definir após decisão. Manter prioridade de ETA oficial, não alterar referências Penpot sem aprovação e não ligar o coletor por conta desta issue. Ver #64–#67 para integração futura de rastreamento.\n\n## Estado\nBLOCKED: aguardando decisão sobre representação da programação e confirmação sobre distinção verde/GPS; implementação e critérios finais dependem da resposta.","labels":[{"id":"LA_kwDOWZQJ4s8AAAADJvo_CA","name":"enhancement","description":"New feature or request","color":"a2eeef"}],"milestone":null,"state":"OPEN"}


**Tool: shell**

**Input:**
```json
{
  "command": "rg -n 'frequencies|calendar_dates|stop_times|service_id|schemaVersion' scripts src/server | head -100",
  "workdir": "/home/hidekimsk/Projects/spbus"
}
```

scripts/update-stop-catalog.py:86:    with source.open('stop_times.txt') as raw:
scripts/update-stop-catalog.py:176:    "schemaVersion": 5,
scripts/update-stop-catalog.py:188:                and previous.get("metadata", {}).get("schemaVersion") == metadata["schemaVersion"]
src/server/route-patterns.ts:44:  schemaVersion: 1;
src/server/route-patterns.ts:73:      snapshot.schemaVersion !== 1 ||
scripts/route_patterns.py:89:        row['service_id']: [
scripts/route_patterns.py:96:    if 'calendar_dates.txt' in source.namelist():
scripts/route_patterns.py:97:        for row in rows(source, 'calendar_dates.txt'):
scripts/route_patterns.py:98:            if row.get('service_id') and row.get('date') and row.get('exception_type') in ('1', '2'):
scripts/route_patterns.py:99:                exceptions.append([row['service_id'], row['date'], int(row['exception_type'])])
scripts/route_patterns.py:138:    for row in rows(source, 'stop_times.txt'):
scripts/route_patterns.py:178:            'serviceId': trip.get('service_id'), 'shapeId': shape_id,
scripts/route_patterns.py:183:        'schemaVersion': 1, 'sourceGtfsSha256': source_sha,
src/server/eta/archive.ts:46:  schemaVersion: number;
src/server/eta/archive.ts:337:      schemaVersion: OBSERVATION_SCHEMA,
src/server/eta/blob-archive.ts:149:      schemaVersion: OBSERVATION_SCHEMA,


---

## Assistant

_Thinking:_

**Considering implementation strategy**

I'm thinking maybe I should prioritize implementing the specification policy first since it seems complex. That might help clarify the process. I believe it could be beneficial to inspect sample scripts as part of this, to get a better understanding of how to move forward effectively. This way, I can ensure I'm aligned with the requirements and not missing anything essential right off the bat. Let's see how this plan plays out!

**Tool: read**

**Input:**
```json
{
  "path": "scripts/route_patterns.py"
}
```

Read file scripts/route_patterns.py, lines 1-195
1: """Build versioned, compact GTFS geometry for the ETA engine."""
2: 
3: import csv
4: import gzip
5: import hashlib
6: import io
7: import json
8: import math
9: 
10: EARTH_METERS = 6_371_000
11: 
12: 
13: def rows(source, name):
14:     with source.open(name) as raw:
15:         yield from csv.DictReader(io.TextIOWrapper(raw, encoding="utf-8-sig"))
16: 
17: 
18: def meters(a, b):
19:     lat1, lon1 = map(math.radians, a)
20:     lat2, lon2 = map(math.radians, b)
21:     dlat, dlon = lat2 - lat1, lon2 - lon1
22:     h = math.sin(dlat / 2) ** 2 + math.cos(lat1) * math.cos(lat2) * math.sin(dlon / 2) ** 2
23:     return 2 * EARTH_METERS * math.asin(min(1, math.sqrt(h)))
24: 
25: 
26: def optional_distance(value):
27:     try:
28:         result = float(value)
29:         return result if math.isfinite(result) and result >= 0 else None
30:     except (TypeError, ValueError):
31:         return None
32: 
33: 
34: def project(point, shape, minimum=0.0):
35:     """Project a stop in order; do not guess among similarly close candidates."""
36:     lat, lon = point
37:     scale_x = 111_320 * math.cos(math.radians(lat))
38:     scale_y = 111_320
39:     candidates = []
40:     for index in range(1, len(shape)):
41:         a, b = shape[index - 1], shape[index]
42:         start, end = a[2], b[2]
43:         if end < minimum or end <= start:
44:             continue
45:         ax, ay = (a[1] - lon) * scale_x, (a[0] - lat) * scale_y
46:         dx, dy = (b[1] - a[1]) * scale_x, (b[0] - a[0]) * scale_y
47:         norm = dx * dx + dy * dy
48:         if norm == 0:
49:             continue
50:         fraction = max(0, min(1, -(ax * dx + ay * dy) / norm))
51:         progress = start + fraction * (end - start)
52:         if progress + 0.01 < minimum:
53:             continue
54:         distance = math.hypot(ax + fraction * dx, ay + fraction * dy)
55:         if distance <= 100:
56:             candidates.append((distance, progress, index))
57:     if not candidates:
58:         return None
59:     candidates.sort()
60:     best = candidates[0]
61:     # A close alternative far apart along a loop is ambiguous.
62:     if any(
63:         candidate[0] <= best[0] + 8 and abs(candidate[1] - best[1]) > 100
64:         for candidate in candidates[1:]
65:     ):
66:         return None
67:     return round(best[1], 1)
68: 
69: 
70: def raw_progress(value, shape):
71:     """Interpolate a GTFS stop distance only along an unambiguous raw axis."""
72:     if value is None or shape['rawToMeters'] is None:
73:         return None
74:     points = shape['points']
75:     candidates = []
76:     for a, b in zip(points, points[1:]):
77:         if a[3] is None or b[3] is None or b[3] <= a[3]:
78:             continue
79:         if a[3] <= value <= b[3]:
80:             fraction = (value - a[3]) / (b[3] - a[3])
81:             candidates.append(a[2] + fraction * (b[2] - a[2]))
82:     if not candidates or max(candidates) - min(candidates) > 1:
83:         return None
84:     return round(candidates[0], 1)
85: 
86: 
87: def build(source, stops, source_sha):
88:     services = {
89:         row['service_id']: [
90:             row.get(day, '0') == '1'
91:             for day in ('monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday')
92:         ] + [row.get('start_date'), row.get('end_date')]
93:         for row in rows(source, 'calendar.txt')
94:     } if 'calendar.txt' in source.namelist() else {}
95:     exceptions = []
96:     if 'calendar_dates.txt' in source.namelist():
97:         for row in rows(source, 'calendar_dates.txt'):
98:             if row.get('service_id') and row.get('date') and row.get('exception_type') in ('1', '2'):
99:                 exceptions.append([row['service_id'], row['date'], int(row['exception_type'])])
100:     exceptions.sort()
101:     trips = {
102:         row['trip_id']: row
103:         for row in rows(source, 'trips.txt')
104:         if row.get('route_id') and row.get('shape_id')
105:     }
106:     shapes = {}
107:     if 'shapes.txt' in source.namelist():
108:         for row in rows(source, 'shapes.txt'):
109:             try:
110:                 lat, lon = float(row['shape_pt_lat']), float(row['shape_pt_lon'])
111:                 sequence = int(row['shape_pt_sequence'])
112:                 if not math.isfinite(lat + lon) or abs(lat) > 90 or abs(lon) > 180:
113:                     continue
114:                 shapes.setdefault(row['shape_id'], []).append((sequence, lat, lon, optional_distance(row.get('shape_dist_traveled'))))
115:             except (KeyError, ValueError):
116:                 continue
117:     geometry = {}
118:     for shape_id, points in shapes.items():
119:         points.sort()
120:         if len(points) < 2 or len({p[0] for p in points}) != len(points):
121:             continue
122:         axis = []
123:         total = 0.0
124:         for index, (_, lat, lon, raw) in enumerate(points):
125:             if index:
126:                 total += meters(points[index - 1][1:3], (lat, lon))
127:             axis.append([round(lat, 6), round(lon, 6), round(total, 1), raw])
128:         raw = [point[3] for point in axis]
129:         valid_raw = all(value is not None for value in raw) and all(
130:             raw[index] >= raw[index - 1] for index in range(1, len(raw))
131:         )
132:         scale = None
133:         if valid_raw and raw[-1] > raw[0] and total > 0:
134:             scale = round(total / (raw[-1] - raw[0]), 6)
135:         geometry[shape_id] = {'points': axis, 'rawToMeters': scale, 'rawUnit': 'unverified' if scale is not None else 'invalid_or_missing'}
136: 
137:     occurrences = {}
138:     for row in rows(source, 'stop_times.txt'):
139:         if row['trip_id'] not in trips:
140:             continue
141:         try:
142:             sequence = int(row['stop_sequence'])
143:         except ValueError:
144:             continue
145:         occurrences.setdefault(row['trip_id'], []).append([
146:             sequence, row['stop_id'], row.get('arrival_time'), row.get('departure_time'),
147:             optional_distance(row.get('shape_dist_traveled')),
148:         ])
149:     patterns = []
150:     for trip_id, trip in sorted(trips.items()):
151:         shape_id = trip['shape_id']
152:         shape = geometry.get(shape_id)
153:         visits = sorted(occurrences.get(trip_id, []))
154:         if not shape or len(visits) < 2 or len({v[0] for v in visits}) != len(visits):
155:             continue
156:         progress = 0.0
157:         projected = []
158:         raw_values = [visit[4] for visit in visits]
159:         raw_valid = all(value is not None for value in raw_values) and all(
160:             raw_values[index] >= raw_values[index - 1] for index in range(1, len(raw_values))
161:         )
162:         for sequence, stop_id, arrival, departure, raw in visits:
163:             coords = stops.get(stop_id)
164:             value = raw_progress(raw, shape) if raw_valid else None
165:             if value is None:
166:                 value = project(coords, shape['points'], progress) if coords else None
167:             if value is not None and value < progress:
168:                 value = None
169:             if value is not None:
170:                 progress = value
171:             projected.append([sequence, stop_id, arrival, departure, raw, value])
172:         identity = [source_sha, shape_id, trip.get('direction_id'),
173:                     [[v[0], v[1]] for v in visits]]
174:         pattern_id = hashlib.sha256(json.dumps(identity, separators=(',', ':')).encode()).hexdigest()[:24]
175:         patterns.append({
176:             'patternId': pattern_id, 'tripId': trip_id, 'routeId': trip['route_id'],
177:             'directionId': trip.get('direction_id'), 'headsign': trip.get('trip_headsign'),
178:             'serviceId': trip.get('service_id'), 'shapeId': shape_id,
179:             'occurrences': projected,
180:         })
181:     used_shapes = {pattern['shapeId'] for pattern in patterns}
182:     return {
183:         'schemaVersion': 1, 'sourceGtfsSha256': source_sha,
184:         'services': services,
185:         'serviceExceptions': exceptions,
186:         'shapes': {key: geometry[key] for key in sorted(used_shapes)},
187:         'patterns': patterns,
188:     }
189: 
190: 
191: def write(snapshot, path):
192:     encoded = json.dumps(snapshot, ensure_ascii=False, separators=(',', ':'), sort_keys=True).encode()
193:     with open(path, 'wb') as raw:
194:         with gzip.GzipFile(fileobj=raw, mode='wb', mtime=0, filename='') as compressed:
195:             compressed.write(encoded)

**Tool: read**

**Input:**
```json
{
  "path": "src/server/route-patterns.ts"
}
```

Read file src/server/route-patterns.ts, lines 1-84
1: import { readFileSync } from 'node:fs';
2: import { dirname, join } from 'node:path';
3: import { gunzipSync } from 'node:zlib';
4: import { createHash } from 'node:crypto';
5: 
6: export function patternReference(name: unknown, sourceSha: unknown, bytes: Buffer): boolean {
7:   if (
8:     typeof name !== 'string' ||
9:     typeof sourceSha !== 'string' ||
10:     !/^[a-f0-9]{64}$/.test(sourceSha)
11:   )
12:     return false;
13:   const legacy = `sptrans-patterns-${sourceSha}.json.gz`;
14:   if (name === legacy) return true;
15:   const contentHash = createHash('sha256').update(bytes).digest('hex');
16:   return name === `sptrans-patterns-${sourceSha}-${contentHash}.json.gz`;
17: }
18: 
19: export type ShapePoint = [
20:   latitude: number,
21:   longitude: number,
22:   meters: number,
23:   rawDistance: number | null,
24: ];
25: export type StopOccurrence = [
26:   sequence: number,
27:   stopId: string,
28:   arrival: string | null,
29:   departure: string | null,
30:   rawDistance: number | null,
31:   meters: number | null,
32: ];
33: export interface RoutePattern {
34:   patternId: string;
35:   tripId: string;
36:   routeId: string;
37:   directionId: string | null;
38:   headsign: string | null;
39:   serviceId: string | null;
40:   shapeId: string;
41:   occurrences: StopOccurrence[];
42: }
43: export interface PatternSnapshot {
44:   schemaVersion: 1;
45:   sourceGtfsSha256: string;
46:   services: Record<
47:     string,
48:     [boolean, boolean, boolean, boolean, boolean, boolean, boolean, string, string]
49:   >;
50:   serviceExceptions?: [serviceId: string, date: string, exceptionType: 1 | 2][];
51:   shapes: Record<string, { points: ShapePoint[]; rawToMeters: number | null; rawUnit: string }>;
52:   patterns: RoutePattern[];
53: }
54: 
55: export function loadPatternSnapshot(catalogPath: string): PatternSnapshot | undefined {
56:   try {
57:     const catalog = JSON.parse(readFileSync(catalogPath, 'utf8')) as {
58:       metadata?: { archiveSha256?: string; patternsFile?: string };
59:     };
60:     const hash = catalog.metadata?.archiveSha256;
61:     const name = catalog.metadata?.patternsFile;
62:     if (
63:       !hash ||
64:       !name ||
65:       !/^[a-f0-9]{64}$/.test(hash) ||
66:       !/^sptrans-patterns-[a-f0-9]{64}(?:-[a-f0-9]{64})?\.json\.gz$/.test(name)
67:     )
68:       return undefined;
69:     const bytes = readFileSync(join(dirname(catalogPath), name));
70:     if (!patternReference(name, hash, bytes)) return undefined;
71:     const snapshot = JSON.parse(gunzipSync(bytes).toString('utf8')) as PatternSnapshot;
72:     if (
73:       snapshot.schemaVersion !== 1 ||
74:       snapshot.sourceGtfsSha256 !== hash ||
75:       !Array.isArray(snapshot.patterns) ||
76:       !snapshot.shapes ||
77:       !snapshot.services
78:     )
79:       return undefined;
80:     return snapshot;
81:   } catch {
82:     return undefined;
83:   }
84: }

**Tool: read**

**Input:**
```json
{
  "path": "src/client/Results.tsx"
}
```

Read file src/client/Results.tsx, lines 1-238
1: import { useEffect, useRef } from 'react';
2: import type { Line, PredictionsResponse } from '../shared/contracts.js';
3: import { displayClock, remainingTime } from '../shared/time.js';
4: import { mergeStops, estimateArrivals, nextArrival, type RouteStop } from './route.js';
5: import { formatDistance, nearestStop, type useLocationAccess } from './location.js';
6: import { useRouteData } from './useRouteData.js';
7: 
8: interface Props {
9:   line: Line;
10:   onBack: () => void;
11:   onRemoved: () => void;
12:   locationAccess: ReturnType<typeof useLocationAccess>;
13: }
14: 
15: export function ArrivalDisplay({
16:   stop,
17:   now,
18:   predictions,
19:   failed = false,
20:   stale = false,
21: }: {
22:   stop: RouteStop;
23:   now: number;
24:   predictions: PredictionsResponse | null;
25:   failed?: boolean;
26:   stale?: boolean;
27: }) {
28:   const arrival = nextArrival(stop.arrivals, now);
29:   const generated = Date.parse(arrival?.referenceAt ?? predictions?.generatedAt ?? '');
30:   const missing = failed && !predictions ? 'Previsão indisponível' : 'Sem previsão no momento';
31:   if (!Number.isFinite(generated)) return <span className="secondary">{missing}</span>;
32:   if (stale || now - generated >= 90_000) {
33:     const arrival = stop.arrivals[0];
34:     return arrival ? (
35:       <div className="arrival">
36:         <span className="secondary">Previsão desatualizada</span>
37:         <span className="absolute-time">{displayClock(arrival.arrivalAt)}</span>
38:       </div>
39:     ) : (
40:       <span className="secondary">Sem previsão no momento</span>
41:     );
42:   }
43:   const remaining = arrival ? remainingTime(arrival.arrivalAt, now) : null;
44:   if (!arrival || !remaining) return <span className="secondary">Sem previsão no momento</span>;
45:   return (
46:     <div className="arrival">
47:       <strong className="minutes">{remaining}</strong>
48:       <span className="absolute-time">Chegada às {displayClock(arrival.arrivalAt)}</span>
49:       {arrival.estimated && (
50:         <span className="secondary">
51:           Estimativa calculada
52:           {arrival.estimateMethod === 'fixed' ? ' · 1 min por parada' : ' · tempo programado'}
53:         </span>
54:       )}
55:     </div>
56:   );
57: }
58: 
59: export function Results({ line, onBack, onRemoved, locationAccess }: Props) {
60:   const { data, now, loading, retrying, retry } = useRouteData(line, onRemoved);
61:   const { location, status: locationState, findLocation } = locationAccess;
62:   const title = useRef<HTMLHeadingElement>(null);
63:   const locationSummary = useRef<HTMLElement>(null);
64:   const requestedLocation = useRef(false);
65:   useEffect(() => {
66:     if (locationState === 'loading' || !requestedLocation.current) return;
67:     requestedLocation.current = false;
68:     if (locationState === 'success') locationSummary.current?.focus();
69:   }, [locationState]);
70:   useEffect(() => {
71:     title.current?.focus();
72:   }, []);
73: 
74:   const stops = estimateArrivals(
75:     mergeStops(data.stops, data.predictions?.predictions ?? [], data.sequence),
76:     data.sequence,
77:     data.referencePredictions,
78:     now,
79:     data.travelSeconds,
80:   );
81:   const closest = location && data.stopsLoaded ? nearestStop(location, stops) : null;
82:   const fullCoverage = data.coverage === 'scheduled';
83:   const nearestLabel = fullCoverage ? 'Ponto mais próximo' : 'Ponto monitorado mais próximo';
84:   const failed = data.stopsFailed || data.predictionsFailed;
85:   const hasEstimates = stops.some((stop) => stop.arrivals.some((arrival) => arrival.estimated));
86:   const reference = hasEstimates
87:     ? data.referencePredictions?.generatedAt
88:     : data.predictions?.generatedAt;
89:   const outdated =
90:     !!reference &&
91:     (data.predictions?.stale || data.predictionsFailed || now - Date.parse(reference) >= 90_000);
92:   const recovery = failed || outdated || (!!data.predictions && !reference);
93:   const display = (stop: RouteStop) => (
94:     <ArrivalDisplay
95:       stop={stop}
96:       now={now}
97:       predictions={data.predictions}
98:       failed={data.predictionsFailed}
99:       stale={data.predictions?.stale}
100:     />
101:   );
102: 
103:   return (
104:     <main className="results-page">
105:       <header className="results-header">
106:         <button className="back" onClick={onBack}>
107:           <span aria-hidden="true">←</span> Voltar
108:         </button>
109:       </header>
110:       <div className="results-layout">
111:         <section className="line-summary" aria-labelledby="line-title">
112:           <h1 id="line-title" tabIndex={-1} ref={title}>
113:             {line.code}
114:           </h1>
115:           <p className="line-destination">
116:             Sentido {line.destination}
117:             {line.circular ? ' · Circular' : ''}
118:           </p>
119:           {data.circular && <p className="secondary">Itinerário circular completo.</p>}
120:           {closest && (
121:             <section className="nearest-summary" aria-labelledby="nearest-title">
122:               <h2 id="nearest-title">{nearestLabel}</h2>
123:               <p className="nearest-name">{closest.stop.name}</p>
124:               {display(closest.stop)}
125:               {closest.stop.name !== closest.stop.address && (
126:                 <p>{closest.stop.address ?? 'Endereço indisponível'}</p>
127:               )}
128:             </section>
129:           )}
130:           <details className="location-details" open={!closest || undefined}>
131:             <summary ref={locationSummary}>Localização e distância</summary>
132:             <button
133:               className="location-action"
134:               aria-disabled={locationState === 'loading'}
135:               onClick={() => {
136:                 if (locationState !== 'loading') {
137:                   requestedLocation.current = true;
138:                   findLocation();
139:                 }
140:               }}
141:             >
142:               {locationState === 'loading'
143:                 ? 'Buscando localização…'
144:                 : location
145:                   ? 'Atualizar localização'
146:                   : 'Encontrar ponto mais próximo'}
147:             </button>
148:             {closest && (
149:               <p className="secondary">
150:                 Distância aproximada em linha reta: {formatDistance(closest.distance)}
151:               </p>
152:             )}
153:           </details>
154:           <div role="status" aria-live="polite" className="location-status">
155:             {locationState === 'error' && (
156:               <p className="feedback-error">
157:                 Não foi possível acessar sua localização. Você pode tentar novamente.
158:               </p>
159:             )}
160:             {locationState === 'success' && location && location.accuracy > 100 && (
161:               <p>Sua localização é aproximada.</p>
162:             )}
163:             {locationState === 'success' && !closest && !loading && (
164:               <p>Ponto mais próximo indisponível.</p>
165:             )}
166:             {closest && (
167:               <span className="sr-only">
168:                 {nearestLabel}: {closest.stop.name}.
169:               </span>
170:             )}
171:           </div>
172:           {reference ? (
173:             <p className="secondary">
174:               {outdated ? 'Dados desatualizados. ' : ''}Última atualização às{' '}
175:               {displayClock(reference)}
176:             </p>
177:           ) : (
178:             data.predictionsLoaded && (
179:               <p className="secondary">Horário de atualização indisponível.</p>
180:             )
181:           )}
182:         </section>
183:         <section aria-labelledby="stops-title" className="stops-section">
184:           <h2 id="stops-title">{fullCoverage ? 'Paradas da linha' : 'Paradas monitoradas'}</h2>
185:           {!fullCoverage && !loading && (
186:             <p className="secondary">
187:               Cobertura parcial: outras paradas podem estar mais próximas.
188:             </p>
189:           )}
190:           <div role="status" aria-live="polite">
191:             {loading && <p>Buscando horários de chegada…</p>}
192:             {!loading && !failed && stops.length === 0 && (
193:               <p>Não encontramos paradas cadastradas ou monitoradas para esta linha.</p>
194:             )}
195:             {failed && (
196:               <p className="feedback-error">
197:                 {data.stopsFailed && data.predictionsFailed
198:                   ? 'Não foi possível carregar as paradas e previsões.'
199:                   : data.stopsFailed
200:                     ? 'Não foi possível carregar todos os endereços.'
201:                     : 'Não foi possível carregar as previsões.'}
202:               </p>
203:             )}
204:             {!failed && outdated && <p>Dados desatualizados. Tente atualizar novamente.</p>}
205:           </div>
206:           <button
207:             className="secondary-button refresh-action"
208:             aria-disabled={retrying || loading}
209:             onClick={() => {
210:               if (!retrying && !loading) retry();
211:             }}
212:           >
213:             {retrying ? 'Atualizando…' : recovery ? 'Tentar novamente' : 'Atualizar previsões'}
214:           </button>
215:           <ul className="stop-list">
216:             {stops.map((stop) => (
217:               <li
218:                 key={stop.id}
219:                 className={'stop-row' + (closest?.stop.id === stop.id ? ' nearest-row' : '')}
220:               >
221:                 <div className="stop-info">
222:                   <strong>{stop.name}</strong>
223:                   {closest?.stop.id === stop.id && (
224:                     <span className="secondary">{nearestLabel}</span>
225:                   )}
226:                   {stop.name !== stop.address && (
227:                     <span className="secondary">{stop.address ?? 'Endereço indisponível'}</span>
228:                   )}
229:                 </div>
230:                 {display(stop)}
231:               </li>
232:             ))}
233:           </ul>
234:         </section>
235:       </div>
236:     </main>
237:   );
238: }

---

## Assistant

_Thinking:_

**Considering import frequency**

I'm thinking about whether I should implement independent import frequency into the pattern snapshot. The user expects progress on this, and I need to consider how to add an importer along with tests for independence. I realize there shouldn't be a UI until the policy is proven. I'll need to inspect the tests in Python to ensure everything works smoothly. It feels important to get this right for a good outcome!

**Tool: grep**

**Input:**
```json
{
  "pattern": "route_patterns|serviceExceptions|patternsFile",
  "path": "tests",
  "limit": 60
}
```

Found 7 matches
/home/hidekimsk/Projects/spbus/tests/test_update_stop_catalog.py:
  Line 33:             pattern_path = output.with_name(result['metadata']['patternsFile'])

  Line 68:             name = catalog['metadata']['patternsFile']

  Line 72:             self.assertEqual(snapshot['serviceExceptions'], [['weekday', '20261225', 2], ['weekday', '20261227', 1]])


/home/hidekimsk/Projects/spbus/tests/test_route_patterns.py:
  Line 8: from route_patterns import build, project

  Line 27:         self.assertEqual(result['serviceExceptions'], [['week', '20261225', 2], ['week', '20261226', 1]])


/home/hidekimsk/Projects/spbus/tests/observation-history.test.ts:
  Line 255:           metadata: { schemaVersion: 5, archiveSha256: sourceSha, patternsFile: name },

  Line 287:           metadata: { schemaVersion: 5, archiveSha256: sourceSha, patternsFile: patternName },


---

## Assistant

**Tool: read**

**Input:**
```json
{
  "path": "tests/test_route_patterns.py"
}
```

Read file tests/test_route_patterns.py, lines 1-36
1: import io
2: import sys
3: import unittest
4: import zipfile
5: from pathlib import Path
6: 
7: sys.path.insert(0, str(Path(__file__).resolve().parents[1] / 'scripts'))
8: from route_patterns import build, project
9: 
10: 
11: class RoutePatternsTest(unittest.TestCase):
12:     def test_loop_ambiguity_and_ordered_occurrences(self):
13:         shape = [[0, 0, 0, None], [0, .001, 111, None], [0, 0, 222, None]]
14:         self.assertIsNone(project((0, .0005), shape))
15:         self.assertEqual(project((0, .0005), shape, 112), 166.5)
16: 
17:         raw = io.BytesIO()
18:         with zipfile.ZipFile(raw, 'w') as out:
19:             out.writestr('trips.txt', 'trip_id,route_id,direction_id,service_id,shape_id\nt,R,0,week,S\n')
20:             out.writestr('calendar.txt', 'service_id,monday,tuesday,wednesday,thursday,friday,saturday,sunday,start_date,end_date\nweek,1,1,1,1,1,0,0,20260101,20261231\n')
21:             out.writestr('calendar_dates.txt', 'service_id,date,exception_type\nweek,20261225,2\nweek,20261226,1\n')
22:             out.writestr('shapes.txt', 'shape_id,shape_pt_lat,shape_pt_lon,shape_pt_sequence,shape_dist_traveled\nS,0,0,1,0\nS,0,0.001,2,0.1\nS,0,0,3,0.2\n')
23:             out.writestr('stop_times.txt', 'trip_id,stop_id,stop_sequence,arrival_time,departure_time,shape_dist_traveled\nt,A,1,08:00:00,08:01:00,0\nt,B,2,08:02:00,08:03:00,0.1\nt,A,3,08:04:00,08:05:00,0.2\n')
24:         with zipfile.ZipFile(raw) as source:
25:             result = build(source, {'A': (0, 0), 'B': (0, .001)}, 'abc')
26:         self.assertEqual(result['services']['week'][:2], [True, True])
27:         self.assertEqual(result['serviceExceptions'], [['week', '20261225', 2], ['week', '20261226', 1]])
28:         self.assertEqual(result['patterns'][0]['occurrences'][0][0:2], [1, 'A'])
29:         self.assertEqual(result['patterns'][0]['occurrences'][-1][0:2], [3, 'A'])
30:         self.assertEqual(result['patterns'][0]['occurrences'][-1][4], .2)
31:         self.assertEqual(result['patterns'][0]['occurrences'][-1][5], result['shapes']['S']['points'][-1][2])
32:         self.assertGreater(result['shapes']['S']['rawToMeters'], 1000)
33: 
34: 
35: if __name__ == '__main__':
36:     unittest.main()

---

## Assistant

_Thinking:_

**Considering trip importer logic**

I'm thinking about implementing an importer for trip frequencies, including validation and optional backwards compatibility. I want to define the structure to capture each trip, like start, end, headway, and whether there are exact times. If the exact times aren't supported, I should reject them or store them as 1. It raises a question about whether I need to import all valid entries and reject the invalid ones to ensure safety. I need to mark a trip invalid instead of allowing partial data, as missing information could confuse the schedule.

Vou avançar na parte independente: preservar e validar as frequências do GTFS no artefato de percursos, com testes. Isso prepara o cálculo do horário cinza sem ainda exibir um HH:mm que não foi validado.

**Tool: patch**

**Input:**
```json
{
  "patchText": "*** Begin Patch\n*** Update File: scripts/route_patterns.py\n@@\n def build(source, stops, source_sha):\n@@\n     trips = {\n@@\n     }\n+    frequencies = {}\n+    invalid_frequency_trips = set()\n+    if 'frequencies.txt' in source.namelist():\n+        for row in rows(source, 'frequencies.txt'):\n+            trip_id = row.get('trip_id')\n+            if not trip_id or trip_id not in trips:\n+                continue\n+            try:\n+                start = gtfs_seconds(row.get('start_time'))\n+                end = gtfs_seconds(row.get('end_time'))\n+                headway = int(row.get('headway_secs', ''))\n+                exact = row.get('exact_times', '')\n+                if start >= end or headway <= 0 or exact not in ('', '0', '1'):\n+                    raise ValueError('invalid frequency')\n+                frequencies.setdefault(trip_id, []).append([start, end, headway, exact == '1'])\n+            except (TypeError, ValueError):\n+                invalid_frequency_trips.add(trip_id)\n+    for trip_id in invalid_frequency_trips:\n+        frequencies.pop(trip_id, None)\n+    for ranges in frequencies.values():\n+        ranges.sort()\n@@\n         'serviceExceptions': exceptions,\n+        'frequencies': frequencies,\n         'shapes': {key: geometry[key] for key in sorted(used_shapes)},\n@@\n     }\n+\n+\n+def gtfs_seconds(value):\n+    \"\"\"GTFS service-day clock (hours may exceed 24).\"\"\"\n+    parts = value.split(':')\n+    if len(parts) != 3 or any(len(part) != 2 or not part.isascii() or not part.isdigit() for part in parts):\n+        raise ValueError('invalid GTFS time')\n+    hour, minute, second = map(int, parts)\n+    if minute > 59 or second > 59:\n+        raise ValueError('invalid GTFS time')\n+    return hour * 3600 + minute * 60 + second\n*** Update File: src/server/route-patterns.ts\n@@\n export interface PatternSnapshot {\n@@\n   serviceExceptions?: [serviceId: string, date: string, exceptionType: 1 | 2][];\n+  /** GTFS service-day seconds; optional for older snapshots. No phase implied when exactTimes=false. */\n+  frequencies?: Record<\n+    string,\n+    [startSeconds: number, endSeconds: number, headwaySeconds: number, exactTimes: boolean][]\n+  >;\n*** Update File: tests/test_route_patterns.py\n@@\n             out.writestr('stop_times.txt', 'trip_id,stop_id,stop_sequence,arrival_time,departure_time,shape_dist_traveled\\nt,A,1,08:00:00,08:01:00,0\\nt,B,2,08:02:00,08:03:00,0.1\\nt,A,3,08:04:00,08:05:00,0.2\\n')\n+            out.writestr('frequencies.txt', 'trip_id,start_time,end_time,headway_secs,exact_times\\nt,23:00:00,25:00:00,600,\\n')\n@@\n         self.assertEqual(result['serviceExceptions'], [['week', '20261225', 2], ['week', '20261226', 1]])\n+        self.assertEqual(result['frequencies']['t'], [[82800, 90000, 600, False]])\n@@\n         self.assertGreater(result['shapes']['S']['rawToMeters'], 1000)\n+\n+    def test_invalid_frequency_does_not_leave_partial_schedule(self):\n+        raw = io.BytesIO()\n+        with zipfile.ZipFile(raw, 'w') as out:\n+            out.writestr('trips.txt', 'trip_id,route_id,direction_id,service_id,shape_id\\nt,R,0,week,S\\n')\n+            out.writestr('shapes.txt', 'shape_id,shape_pt_lat,shape_pt_lon,shape_pt_sequence\\nS,0,0,1\\nS,0,0.001,2\\n')\n+            out.writestr('stop_times.txt', 'trip_id,stop_id,stop_sequence,arrival_time,departure_time\\nt,A,1,08:00:00,08:00:00\\nt,B,2,08:02:00,08:02:00\\n')\n+            out.writestr('frequencies.txt', 'trip_id,start_time,end_time,headway_secs\\nt,08:00:00,09:00:00,600\\nt,08:00:00,09:00:00,0\\n')\n+        with zipfile.ZipFile(raw) as source:\n+            result = build(source, {'A': (0, 0), 'B': (0, .001)}, 'abc')\n+        self.assertNotIn('t', result['frequencies'])\n*** End Patch"
}
```

Success. Updated the following files:
M scripts/route_patterns.py
M src/server/route-patterns.ts
M tests/test_route_patterns.py

---

## User

continue

---

## User

continue

---

## User

continue

---

## User

continue
