# Evolução do ETA Engine

Proposta para revisão em 27/12/2026, baseada no código `3621589`, nas diretrizes do responsável e nas etapas TRK-001 a TRK-006. Esta entrega analisa e planeja a evolução. As etapas de implementação permanecem abertas.

## Atualização V2 — issue #91

A tabela e o roadmap abaixo são a análise histórica daquele commit, não o
inventário atual. #62–#67 foram fechadas por consolidação em #80. O repositório
já possui geometria GTFS versionada, coletor separado e desligado por padrão,
arquivo de observações, matching, estado por veículo, EWMA, passagens inferidas
e replay; essas peças ainda não alimentam a rota de previsões do aplicativo.
O ensaio curto documentado não é histórico calibrado nem garantia de coleta
contínua. O cache do Fastify não é presumidamente compartilhado com Functions.

O responsável aprovou na #91 retirar da escolha publicada o fallback fixo de
60 s/trecho quando faltar perfil GTFS válido, além dos rótulos de SPEC-005.
A entrega incremental da #91 aplica a mudança; o fixo permanece como
baseline histórico para comparação. A ordem pretendida é oficial válida,
consulta direta somente se validada e limitada, interpolação oficial inequívoca,
GTFS/programação ou ausência. GPS é candidato em observação, nunca previsão
visível antes do gate. Não ativar nem ampliar coleta por esta decisão.

## Resultado da análise

O monólito React/Vite + Fastify/TypeScript comporta a evolução incremental. O cliente SPTrans, a sessão, os limites, o cache e a base GTFS são reutilizáveis. A prioridade imediata é preservar observações e sua proveniência para que os algoritmos futuros possam ser comparados nos mesmos dados.

| Parte | Situação verificada | Evolução necessária |
|---|---|---|
| `src/server/sptrans.ts` | Autenticação, renovação, timeout, retentativa, concorrência e orçamento de chamadas | Uma instância compartilhada para coleta e consultas, com orçamento combinado |
| `src/server/app.ts` | Busca/paradas/previsões sob demanda, cache de previsão de 20 s e coalescência | Coleta por sentido configurado e serviço de ETA compartilhado entre usuários |
| `src/server/normalization.ts` | Preserva veículo/horário da ETA, descarta `vs.py`, `vs.px` e `vs.ta` | Capturar posição e instante do veículo antes dessa redução, com contrato próprio |
| `src/shared/contracts.ts` | `Arrival` contém veículo e horário, resposta possui geração/recebimento/frescor globais | Proveniência e qualidade por previsão, ocorrência da parada e versão do modelo |
| `src/client/route.ts` | `estimateArrivals` é pura, usa âncora oficial, perfil GTFS ou 60 s/trecho e expira a referência aos cinco minutos | Extrair o baseline para módulo independente e reutilizá-lo no replay e no servidor |
| `src/client/useRouteData.ts` | Polling de 30 s com aba visível, última âncora em memória por consulta | UI consome resultado do motor, preservando contagem e estados atuais durante migração |
| `src/client/Results.tsx` | Ponto próximo, distância local, origem calculada e lista abaixo | Preservar jornada, apresentar confiança e intervalo com linguagem simples quando validados |
| `scripts/update-stop-catalog.py` | Schema 4 guarda paradas, sequência única e tempos relativos de chegada | Preservar geometria, vínculos de viagens, serviço, ocorrências e distância de origem |
| Persistência | Snapshot GTFS versionado e preferência/última linha locais | Arquivo histórico operacional, manifesto, retenção, exportação e restauração |
| Validação | 34 testes Vitest, três Python e 13 Playwright na base integrada | Trajetórias, replay, previsões registradas, rótulos de passagem e métricas quantitativas |

A função atual soma ou subtrai tempos entre paradas a partir de uma ETA oficial. Ela exige uma âncora recente. Também evita calcular ocorrências repetidas ambíguas. Essas restrições compõem o baseline de comparação e continuam documentadas em SPEC-005.

## Dados disponíveis e perdas atuais

A inspeção do ZIP oficial de 27/12/2026 confirmou `trips.txt` com `shape_id`, `direction_id` e `service_id`, `shapes.txt` com `shape_dist_traveled`, `stop_times.txt` com chegada/partida/sequência e `calendar.txt`. O `stop_times.txt` dessa amostra não contém `shape_dist_traveled`. `frequencies.txt` contém intervalos de operação e headway, com semântica de frequência conforme GTFS. A presença desses campos no ZIP não significa que todos os valores sejam utilizáveis.

O snapshot atual conserva uma sequência por grupo de código/sentido/destino e um perfil temporal agregado, mas descarta os identificadores de viagem/shape/serviço, a geometria e a decomposição chegada/partida. A coleta atual ocorre em função das consultas. O ensaio de `/Posicao/Linha` comprovou uma resposta útil nos dois sentidos da 175T, com cinco e dois veículos, sem constituir uma série histórica.

Uma versão do GTFS deve permanecer acessível para cada conjunto de observações e previsões. Guardar apenas o hash identifica a versão, mas o replay também exige o artefato correspondente. Preservar o ZIP ou os campos de origem necessários em arquivo operacional versionado, além do snapshot compacto do runtime. A atualização cadastral bimestral continua separada da coleta operacional. [Referência GTFS](https://gtfs.org/documentation/schedule/reference/)

## Arquitetura proposta

```mermaid
flowchart TD
  OV[Olho Vivo] --> COL[Coleta por sentido e orçamento compartilhado]
  COL --> ARC[Arquivo de observações e manifestos]
  COL --> NOR[Normalização e controle de qualidade]
  GTFS[GTFS versionado] --> GEO[Eixo linear e ocorrências de parada]
  NOR --> TRACK[Estado por veículo e sessão de viagem]
  GEO --> TRACK
  TRACK --> PASS[Passagens inferidas e tempos de segmento]
  PASS --> HIST[Estatísticas históricas e trânsito recente]
  TRACK --> ETA[Motor ETA puro]
  HIST --> ETA
  GEO --> ETA
  NOR --> ETA
  ETA --> FC[Arquivo de previsões emitidas]
  ETA --> CACHE[Cache de resultado por sentido e versão]
  CACHE --> API[Fastify com contratos compatíveis]
  API --> UI[Resumo do ponto próximo]
  ARC --> REPLAY[Replay com relógio e versões explícitos]
  FC --> EVAL[Avaliação e comparação de modelos]
  REPLAY --> EVAL
```

Continuar com um deployment e um coletor escritor por arquivo operacional no piloto. Separar responsabilidades em módulos TypeScript com entradas explícitas, sem dependências React no motor. A coleta conhece HTTP e o relógio. Geometria, transição de estado, estimação e avaliação recebem dados e tempo como argumentos. O armazenamento cuida de gravação, leitura, recuperação e índices. A rota HTTP adapta resultados para a interface.

Módulos propostos em `src/server/eta/` abrangem coleta, observações, geometria, rastreamento, segmentos, estatísticas, previsão, replay e avaliação. Criar cada módulo quando sua etapa começar. Reutilizar `SptransClient`, `Cache`, validação de coordenadas e os testes atuais. O baseline puro pode migrar para `src/shared/eta/` mantendo uma exportação compatível para os chamadores atuais.

O cache compartilhado usa sentido/percurso/versão do modelo e dos dados. Posição do usuário fica no navegador, que escolhe o ponto mais próximo entre ETAs reutilizáveis para todas as paradas do sentido. Previsões registradas identificam o instante de emissão do resultado do motor. Uma leitura do mesmo cache conserva essa emissão e a idade da evidência.

## Primeira entrega de dados históricos

A etapa 001 deve produzir arquivo operacional e leitor de replay mínimo antes de exigir geometria ou motor novo. Capturar posições de `/Posicao/Linha`, previsões oficiais e eventos da coleta para uma lista pequena de sentidos configurados. Os registros passam a existir mesmo quando a API retorna uma lista válida vazia. Ausência de veículos, falha, captura inválida e interrupção do coletor são estados distinguíveis.

A implementação inicial pode usar lotes JSONL selados e um manifesto, com APIs nativas do Node, em volume persistente validado. Um escritor finaliza o lote com identificador estável, checksum e renomeação no mesmo volume após flush. O leitor usa somente lotes completos. Na recuperação, reconhecer lotes finalizados ainda ausentes do manifesto e colocar fragmentos inválidos em quarentena, com contagem de rejeição. Ensaiar falha em cada limite de escrita, inclusive lote/manifesto, e repetição do mesmo lote.

Idempotência é por evento, preservando revisões conflitantes. A chave de uma posição inclui provedor, linha/sentido, veículo, instante de captura e conteúdo selecionado. Capturas idênticas repetidas são uma observação para o cálculo, enquanto tentativas de consulta conservam suas métricas. Mesmo veículo/instante com coordenadas diferentes é um conflito a analisar, com ambas as versões identificadas. Observações com timestamp inválido conservam o valor permitido de origem e motivo de rejeição, sem alimentar velocidades ou estatísticas.

Um índice SQLite em disco local pode ser acrescentado quando as consultas justificarem. A semântica do filesystem deve ser verificada antes de usar SQLite em volume de rede. Uma futura troca por armazenamento de objetos ou banco muda o adaptador de persistência, preservando os envelopes e o replay. [Considerações SQLite sobre arquivos em rede](https://www.sqlite.org/useovernet.html)

### Envelopes e retenção

| Registro | Campos mínimos planejados | Uso |
|---|---|---|
| Execução/lote | runId, sequence, schemaVersion, versão do coletor, início/fim, sentidos configurados, orçamento, contagens, hash do lote e lacunas | Detectar indisponibilidade, custo e completude |
| Resposta recebida | responseId, operação, sentido solicitado, requestAt, receivedAt, resultado, geração de origem e campos permitidos | Distinguir resposta vazia, erro e cache, reproduzir disponibilidade |
| Posição do ônibus | eventId, responseId, vehicleId, sentido solicitado, capturedAt de `ta`, coordenadas do veículo, valores de origem permitidos e flags de qualidade | Trajetória e reprocessamento |
| ETA oficial | responseId, vehicleId, stopId, horário de origem, arrivalAt interpretado, generatedAt, receivedAt e versão do normalizador | Baseline e correção independente |
| Associação derivada | eventIds, snapshotHash, patternId, journeySessionId, posição linear, distância transversal, estado e versão/configuração do matcher | Diagnóstico e rastreamento reproduzível |
| Passagem | veículo/sessão, patternId, stopSequence, stopId, instante ou intervalo inferido, evidências e qualidade | Tempos por segmento e validação auxiliar |
| Previsão emitida | predictionId, emittedAt, availableAt das entradas, targetOccurrence, veículo/sessão quando conhecido, arrivalAt, source, evidenceAt, confidence, reasonCodes e versões | Avaliação sem seleção retroativa |
| Estatística | percurso/sentido/ocorrência de segmento, tipo de dia, faixa horária, amostra independente, mediana, dispersão, idade e versão | Estimação histórica e trânsito recente |

Todos os timestamps persistidos incluem data e UTC. O fuso America/Sao_Paulo e o dia de serviço são usados para agrupamentos. Há horários GTFS acima de 24h, captura atrasada e possibilidade de relógio inconsistente, cobertos pelos testes.

Dados de origem operacionais devem ser selecionados por lista permitida. Token, cookie, cabeçalhos de autenticação, IP, sessão do passageiro e coordenadas de usuário ficam fora do arquivo histórico. Dados operacionais reais ficam em armazenamento próprio com acesso controlado. Fixtures no Git são sintéticas ou amostras deliberadamente sanitizadas.

Retenção e limites de bytes são parâmetros a aprovar na etapa 001 após medir uma amostra curta. A proposta é conservar origem tempo suficiente para replay e reconstrução, derivados como dados reconstruíveis e agregados por mais tempo quando úteis. Documentar o intervalo real de retenção de cada conjunto. Ao faltar espaço, sinalizar a falha e a lacuna de coleta. Exportação e confirmação de cópia precedem remoção dos dados que devem ser conservados.

Para a amostra 33391, a escolha de custo da ADR-0007 define 30 dias no primário e 37 dias na exportação. A exportação diária ocorre após a janela de coleta, copia lotes e artefatos referenciados para outro contêiner da mesma conta e confirma hashes antes da poda. Snapshots e ZIPs de origem permanecem preservados. O ZIP GTFS cujo SHA-256 está em `data/sptrans-stops.json` precisa ser disponibilizado em `gtfs/<sha256>.zip` no contêiner primário ou fornecido por `SPBUS_GTFS_ARCHIVE_PATH`; o coletor falha fechado se faltar. `SPBUS_HISTORY_ENABLED` inicia desligado e somente `true` permite coleta. A primeira ativação depende de testes de recuperação, restart/redeploy e custo real, registrados na #62.

Dimensionar por `bytes/dia = observações/dia × bytes médios por observação + previsões + manifestos`, separando arquivo comprimido e volume aberto. Dimensionar chamadas por `requisições/min = 60 × sentidos × operações por ciclo / intervalo em segundos`, reservando orçamento para autenticação, consultas e retentativas. Medir a amostra antes de extrapolar para toda a cidade.

## Persistência e disponibilidade do piloto

A configuração lida em 27/12/2026 tem Node 22, `alwaysOn=false` e `WEBSITE_RUN_FROM_PACKAGE=1`. O diretório publicado está montado para leitura. A persistência de um caminho externo ao pacote ainda precisa ser ensaiada no ambiente efetivo, com gravação, restart, redeploy e restauração de cópia. [Execução de pacote no App Service](https://learn.microsoft.com/en-us/azure/app-service/deploy-run-package)

O F1 possui quota de CPU e disponibilidade de piloto. Um temporizador dentro do processo coleta enquanto o processo estiver ativo. As lacunas entram no manifesto e nas métricas. Coleta contínua exige um runtime disponível durante a janela pretendida e armazenamento confirmado. O plano oferece coleta assistida em máquina existente com disco persistente como alternativa inicial, usando o mesmo coletor e limites. Escolha do host, retenção, cópia e eventual custo antecede habilitação da coleta. [Planos App Service](https://learn.microsoft.com/en-us/azure/app-service/overview-hosting-plans)

Observabilidade inicial inclui contadores de respostas/observações aceitas e rejeitadas por motivo, duplicação, atraso de ingestão, lacunas, bytes do arquivo, falhas de escrita, associação ambígua, estado expirado, origem/confiança das ETAs, latência do motor, uso de CPU/memória e taxa de acerto do cache. Limitar cardinalidade dos rótulos de métricas. Versionamento e evidências detalhadas ficam no arquivo operacional. Logs e métricas da aplicação seguem a sanitização existente.

Aumentar instâncias exige um proprietário da coleta por sentido ou coordenação equivalente, com gravação idempotente. Esse ponto de extensão está previsto, enquanto o piloto mantém um escritor e limites explícitos. A cadência de 30 s é hipótese inicial compatível com a consulta atual, sujeita a frescor real, quota e orçamento aprovado.

## Hipóteses matemáticas

### Eixo linear do percurso

Identificar `patternId` pela versão do GTFS, shape, sentido e sequência de ocorrências. Uma ocorrência usa `stopSequence`, pois o mesmo stopId pode aparecer várias vezes. O `trip_id` GTFS pode ser uma viagem-modelo por frequência. O rastreador mantém `journeySessionId` para a realização operacional inferida.

Para o segmento geométrico entre os pontos métricos A e B, projetar P com

`u = clamp(((P − A) · (B − A)) / ||B − A||², 0, 1)`

`Q = A + u(B − A)`

`s = S_A + u × comprimento(A,B)`

`S_A` é a distância acumulada antes do segmento. A distância transversal é `||P − Q||`. Projeção e normas usam coordenadas métricas locais ou cálculo geodésico equivalente, com erro verificado para a área de operação. Segmentos de comprimento zero são tratados antes da divisão.

O eixo canônico de distância física é em metros. Preservar também `shape_dist_traveled` de origem, validar monotonicidade e unidade e relacioná-lo ao eixo métrico. As unidades GTFS são definidas pelo produtor. Valores disponíveis sem unidade demonstrável conservam sua proveniência e ajudam na parametrização, enquanto as distâncias físicas são derivadas da geometria. Stop-times com distância fornecida exigem a mesma unidade dos shapes. Na amostra atual, as paradas precisam ser projetadas na sequência do shape, com associação monotônica e rejeição de ambiguidade. [Distâncias GTFS](https://gtfs.org/documentation/schedule/reference/#shapestxt)

### Map matching com continuidade

Gerar candidatos em um corredor do shape compatível com sentido/percurso. Rejeitar candidatos com velocidade ou salto de progresso incompatível com o intervalo entre capturas. Considerar recuo pequeno como ruído parametrizado. Usar posição anterior, direção de deslocamento quando observável e diferença entre progresso previsto e candidato.

Um score inicial determinístico combina distância transversal normalizada, desvio de progresso e direção. Os pesos, limites e margem entre os melhores candidatos são hipóteses versionadas a calibrar. Um único ponto em via paralela ou cruzamento pode deixar associação ambígua. Conservar uma pequena lista ordenada de candidatos até a próxima captura é uma evolução simples possível. Emitir estado de baixa confiança enquanto persistir ambiguidade. Kalman e HMM ficam para comparação futura contra esse baseline.

Estados planejados incluem inicializando, em percurso, parado, temporariamente sem captura, fora do percurso e fim/troca de sessão. Retorno à garagem é uma hipótese operacional a inferir por evidências, sem presumir que a API o identifique. Mudança de sentido, salto, lacuna longa ou nova versão de percurso reinicia a associação conforme regras explícitas.

### Velocidade por veículo e EWMA

Entre capturas válidas da mesma sessão, com `Δt > 0`, calcular `v = Δs / Δt`. Duplicatas têm peso zero. Capturas fora de ordem passam pela política de atraso e disponibilidade definida para o coletor, sem reescrever previsões já emitidas.

Usar `α = 1 − exp(−Δt/τ)` e `v_suave = αv + (1−α)v_anterior`. O parâmetro τ controla a memória em segundos e exige calibração. Velocidade próxima de zero conserva o estado parado. Uma lacuna longa inicia nova estimativa de velocidade. Estado por veículo tem expiração e limite de memória configurados, com evento de encerramento/lacuna em vez de continuidade presumida. Os limites plausíveis são configuráveis e auditados, com incerteza maior durante parada, ausência de captura e mudança de sessão.

### Passagens e tempos de segmento

Para capturas que envolvem uma ocorrência `s_i`, uma passagem inferida pode usar

`t_i = t_a + (s_i − s_a)/(s_b − s_a) × (t_b − t_a)`.

Conservar também `[t_a,t_b]`, o intervalo que limita a evidência. Exigir associação contínua, progresso positivo, proximidade e lacuna aceitáveis, mesma sessão e versão do percurso. Trechos com perda de captura ou correspondência ambígua ficam censurados. Cruzar a coordenada de uma parada caracteriza passagem inferida, com precisão e atendimento ainda sujeitos à validação.

Definir uma convenção única para duração entre ocorrências. O baseline atual usa diferenças entre chegadas GTFS, que podem incluir permanência no ponto anterior. A primeira versão mantém durações integradas. Adicionar uma parcela de dwell exige separar chegada/partida nos dados, evitando contagem duplicada.

### ETA por segmentos e independência da âncora

Para veículo localizado no segmento k, somar duração restante desse segmento às durações dos próximos até a ocorrência alvo. Como baseline simples, a fração restante do comprimento multiplica a duração do segmento. Essa hipótese de proporcionalidade ignora aceleração, dwell e semáforos, por isso precisa ser medida. EWMA pode ajustar o trecho atual dentro de limites calibrados. Estado parado aumenta a incerteza e exige tratamento próprio para evitar divisão por zero.

Com posição fresca e percurso associado, o modelo funciona independentemente de ETA oficial. Para cada parada, selecionar a próxima chegada plausível entre veículos elegíveis. Uma sessão que já ultrapassou a ocorrência contribui apenas para próximas ocorrências da mesma viagem comprovada. Uma nova volta depende de transição explícita da sessão.

A cadeia incremental é ETA oficial recente e consistente, ETA própria por posição, estimativa por âncora recente com GTFS, fallback fixo aprovado e ausência explícita quando faltam evidências suficientes. A política de cinco minutos continua regendo a âncora legada. Qualidade e validade das posições exigem limiares próprios, a aprovar com medições.

### Histórico e trânsito recente

Agrupar por versão/percurso/sentido, ocorrências do segmento, tipo de dia e faixa de entrada no trecho. Reaproveitar dados entre versões apenas com correspondência de segmento validada. Calendário de serviço e exceções documentadas determinam o tipo de dia. Ausência de um calendário de feriados confiável é uma flag, com uso do agrupamento conhecido.

Uma mistura inicial pode ser `T_base = (1−w)T_GTFS + w mediana_histórica`, com `w = n_efetivo/(n_efetivo+κ)`. O parâmetro κ e o mínimo de amostras são calibrados. `n_efetivo` representa viagens/passagens independentes, descontando recência e correlação. Repetir a mesma captura não aumenta a amostra. Falta de histórico ou perfil GTFS leva aos níveis seguintes do fallback, com origem identificada.

Ônibus que completaram recentemente o trecho geram razões `T_observado/T_base`. Uma mediana robusta, limitada e com decaimento temporal, ajusta o tempo histórico como fator de trânsito. Separar a janela recente da amostra usada no baseline evita contar a mesma evidência duas vezes. Começar por percurso/sentido/segmento. Compartilhar entre linhas exige demonstrar identidade física, direção e regime operacional do trecho.

### Correção por ETA oficial

Manter as previsões oficiais registradas separadamente. Verificar idade, veículo/sentido, plausibilidade e coerência entre ocorrências, tolerando resolução em minutos da fonte. Uma ETA consistente pode fornecer resíduo `ETA_oficial − ETA_modelo` para correção limitada de previsões próximas do mesmo veículo. A correção tem idade, alcance e versão próprios e deve preservar ordem temporal e durações admissíveis. A ETA oficial usada como âncora é referência do modelo, com identificação explícita na avaliação.

### Confiança e intervalo

Cada previsão carrega `source`, `emittedAt`, `evidenceAt`, idade, `modelVersion`, `snapshotHash`, `confidence` e `reasonCodes`. Confiança inicial é uma categoria ordinal com regras verificáveis sobre frescor, associação, cobertura de segmentos e amostra. Uma categoria alta ainda depende de validação de calibração para ser expressa como probabilidade.

Intervalos futuros podem usar quantis dos resíduos observados por horizonte e contexto, medindo cobertura real e largura. Somar quantis de cada segmento produz cobertura desconhecida quando há correlação. A primeira avaliação conserva o erro da viagem restante completa. A interface pode mostrar faixas arredondadas quando sustentadas pelos dados, mantendo a linguagem breve.

## Replay e validação científica

Conservar observações imutáveis e o instante em que ficaram disponíveis. No replay, liberar cada entrada conforme `receivedAt/availableAt` e sequência original do coletor, passando `now` explicitamente ao motor. Ordenar toda a trajetória por captura e disponibilizá-la antecipadamente vazaria informação do futuro. Versões de GTFS, regras, parâmetros e modelos históricos devem ser as disponíveis no instante simulado.

Usar o mesmo módulo de transição e previsão em execução e replay. Registrar forecast por veículo/sessão/ocorrência e emissão, junto da opção de próxima chegada da linha. Definir o alinhamento com a passagem real para medir também seleção de veículo e ônibus previstos que não passam. Separar treino/calibração e teste por datas e viagens, em blocos temporais. Cada previsão usa histórico estritamente anterior à sua emissão.

Comparações incluem baseline oficial, baseline da #58, fixo de 60 s/trecho, GTFS por distância, posição + EWMA, histórico e ajuste por trânsito. Fazer comparação pareada nos mesmos instantes e também publicar cobertura individual. Fixar antecipadamente uma grade de instantes, alvos e horizontes por sentido/percurso, registrando também resultado indisponível com motivo. Falta de GPS ou ETA conta na cobertura da grade. Indisponibilidade do coletor é publicada separadamente e relacionada à janela operacional pretendida, preservando a interpretação dos casos difíceis.

Para `e = horário_previsto − horário_observado`, MAE é a média de `|e|`, RMSE é a raiz da média de `e²`, P90 é o percentil 90 de `|e|` e viés é a média de `e`. Viés negativo indica antecipação. Publicar também número de eventos, horizonte, linha/sentido, tipo de dia, faixa horária, perda de captura e proporção de casos elegíveis com previsão. Agregar por passagem/horizonte para que polling frequente não dê peso desproporcional a uma viagem.

Calibração inclui cobertura e largura dos intervalos e desempenho por categoria de confiança. Publicar casos sem chegada observada, cancelamento, garagem e fim da janela de coleta como censurados ou falhas classificadas. Rótulos derivados de GPS e chegadas observadas em campo são conjuntos separados. ETA oficial é comparador auxiliar e âncora identificada. Promoção exige critérios numéricos definidos antes do conjunto de teste e evidência em campo.

## Roadmap e gates incrementais

| Etapa | Entrega independente | Medição e gate |
|---|---|---|
| 001 / #62 | Coletor limitado, envelopes de origem, arquivo durável, manifesto, exportação/recuperação e leitor de replay mínimo | Duplicação, conflitos, idade, lacunas, bytes/dia e sobrevivência a restart/redeploy. Host, retenção e orçamento aprovados antes da ativação |
| 002 / #63 | Snapshot geométrico com eixo linear, ocorrências, viagens/serviços e distâncias de origem | Projeção métrica, erro transversal, ambiguidade de paradas, integridade e compatibilidade legada |
| 003 / #64 | Matcher sequencial, estado por veículo/sessão, EWMA e passagens inferidas | Testes de continuidade, cruzamentos, paralelas, loops, duplicatas, perda de captura e censura |
| 004 / #65 | Motor compartilhado no servidor em modo de observação, contrato de proveniência, baseline preservado e ETA por posição | Replay determinístico, independência de âncora oficial, orçamento por sentido e comparação pareada antes de substituir a UI |
| 005 / #66 | Estatísticas por segmento/contexto e ajuste por trânsito recente | Amostra independente, pesos com cold start, ganho contra GTFS/fixo e avaliação temporal sem vazamento |
| 006 / #67 | Avaliação completa, calibração, teste humano e promoção gradual | MAE, RMSE, P90, viés, cobertura, calibração, promessas falsas e rollback com gates aprovados |

As etapas 001 e 002 podem avançar em paralelo. A captura de origem na 001 precede passagens e aprendizado. O replay mínimo nasce na 001 e ganha previsão/avaliação nas 004/006. A etapa 005 depende das passagens da 003 e pode produzir estatísticas enquanto a 004 evolui. O modo de observação calcula e registra o motor candidato preservando a experiência publicada até o gate de promoção.

## Decisões que precisam de aprovação

As diretrizes de longo prazo foram recebidas do responsável. A arquitetura detalhada e os parâmetros acima constituem proposta técnica. Antes da primeira coleta habilitada, confirmar host e caminho persistente, janela de operação, lista inicial de sentidos, orçamento de chamadas, retenção/exportação e eventual custo. Antes de promover previsões, aprovar limiares de frescor, associação, precisão, cobertura e confiança com base na amostra de calibração. Filtros Kalman/HMM e infraestrutura distribuída exigem evidência de ganho sobre a solução simples.
