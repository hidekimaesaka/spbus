# spbus

Aplicação web responsiva para consultar a chegada dos ônibus de São Paulo, com foco na acessibilidade e na autonomia de pessoas idosas. O spbus usa a API Olho Vivo da SPTrans para apresentar as previsões de chegada das linhas e identificar o ponto monitorado mais próximo do usuário.

**Situação atual:** configuração inicial, temas e favoritas publicados no piloto HTTPS no Azure App Service F1 Free. O APK Android usa o mesmo piloto pela WebView. A distribuição pela Google Play está em preparação na issue #49.

[**Abrir piloto web**](https://spbus-hidekimsk.azurewebsites.net/) · [**Baixar APK Android**](https://github.com/hidekimaesaka/spbus/releases/download/v0.1.0-pilot/spbus.apk) · [Release](https://github.com/hidekimaesaka/spbus/releases/tag/v0.1.0-pilot)

[Plano de desenvolvimento](docs/plan.md) · [Roadmap](docs/roadmap.md) · [Issues](https://github.com/hidekimaesaka/spbus/issues) · [Milestones](https://github.com/hidekimaesaka/spbus/milestones) · [Penpot](https://design.penpot.app/?screen=workspace&team-id=abd6e11f-0a53-80b6-8009-1e528f244652&file-id=abd6e11f-0a53-80b6-8009-1e541f48d754&page-id=abd6e11f-0a53-80b6-8009-1e541f48d755)

## Telas do aplicativo

### Celular

| Pesquisa da linha | Seleção do sentido | Previsões e ponto mais próximo |
| :---: | :---: | :---: |
| <img src="docs/screenshots/pesquisa-mobile.png" alt="Tela de pesquisa com campo para o número da linha e botão Pesquisar" width="240"> | <img src="docs/screenshots/sugestoes-mobile.png" alt="Sugestões da linha 175T-10 nos sentidos Metrô Jabaquara e Metrô Santana" width="240"> | <img src="docs/screenshots/resultado-mobile.png" alt="Resultado da linha com ponto mais próximo em destaque, previsão de seis minutos e lista de paradas" width="240"> |

### Computador

![Resultado no desktop, com resumo do ponto mais próximo à esquerda e lista de paradas e previsões à direita](docs/screenshots/resultado-desktop.png)

Capturas anteriores às revisões de paleta e hierarquia DEC-018/019, com dados, previsões de chegada e localização de demonstração.

## Sumário

- [Telas do aplicativo](#telas-do-aplicativo)
- [Objetivo e escopo](#objetivo-e-escopo)
- [Experiência do usuário](#experiência-do-usuário)
- [Requisitos funcionais](#requisitos-funcionais)
- [Design e acessibilidade](#design-e-acessibilidade)
- [Arquitetura](#arquitetura)
- [Integração com a SPTrans](#integração-com-a-sptrans)
- [Atualização e resiliência](#atualização-e-resiliência)
- [Geolocalização e privacidade](#geolocalização-e-privacidade)
- [Organização do repositório](#organização-do-repositório)
- [Especificações e documentação](#especificações-e-documentação)
- [Plano de desenvolvimento](#plano-de-desenvolvimento)
- [Como contribuir](#como-contribuir)
- [Testes e critérios de qualidade](#testes-e-critérios-de-qualidade)
- [Deployment e observabilidade](#deployment-e-observabilidade)
- [Referências](#referências)

## Objetivo e escopo

A principal necessidade é responder rapidamente à pergunta **quanto tempo falta para meu ônibus chegar ao ponto mais próximo?**

O público prioritário são pessoas idosas, que devem conseguir fazer a consulta sem assistência, com uma interface de alto contraste, textos legíveis, poucas ações e informação direta. A aplicação funciona em navegadores mobile e desktop, em português brasileiro.

O MVP contempla a pesquisa por código completo ou parcial, escolha do sentido, lista de paradas do sentido, endereços disponíveis, previsões de chegada, localização opcional, distância aproximada, configuração inicial e linhas favoritas com sentido.

Login, cadastro, mapas, roteamento a pé e planejamento de viagens estão fora do escopo inicial. A configuração local pede nome ou apelido, aparência e favoritas. A DEC-019 aprova estimativas complementares identificadas, conforme SPEC-005.

O GTFS oficial fornece as paradas físicas do sentido escolhido quando código e destino têm correspondência inequívoca. O Olho Vivo fornece previsões, restritas aos pontos monitorados, e complementa a lista com pontos previstos. Ausência de correspondência GTFS implica cobertura parcial explícita, com o rótulo “Ponto monitorado mais próximo”. Consulte [ADR-0006](docs/architecture/adr/0006-gtfs-stop-catalog.md).

Documentos de referência: [visão](docs/product/vision.md), [requisitos](docs/product/requirements.md), [jornadas](docs/product/user-journeys.md) e [ADR-0002](docs/architecture/adr/0002-transit-data-sources.md).

## Experiência do usuário

```mermaid
flowchart TD
    A[Abrir aplicativo] --> B{Configuração concluída?}
    B -->|Não| C[Nome, aparência e favoritas]
    C --> D[Minhas linhas]
    B -->|Sim| D
    D --> E[Selecionar favorita ou pesquisar linha]
    E --> F[Exibir paradas e previsões]
    F --> G[Localização opcional e atualização]
    G --> D
```

### Pesquisa

O usuário digita, por exemplo, `175` ou `175T-10`. A pesquisa disponibiliza sugestões com o código e o destino por extenso. Cada sentido possui uma opção própria. Ao selecionar uma opção, o resultado carrega diretamente.

A busca é acionada a partir de dois caracteres, usa debounce de 350 ms e apresenta seu estado de carregamento, ausência de resultados ou falha. A seleção também funciona por teclado, com foco acessível e confirmação por Enter.

### Resultado

O resultado identifica a linha e o destino selecionados. No resumo da parada próxima, o tempo restante recebe o maior destaque, acompanhado do horário previsto, endereço, distância e indicador de atualização. A lista das demais paradas aparece abaixo do resumo, em coluna única, com informações do sentido selecionado.

Exemplo ilustrativo de conteúdo:

```text
175T-10
Sentido Metrô Santana

Ponto mais próximo
6 min
Chegada prevista às 14:36
Av. Imirim, 2135
Distância aproximada: 180 m

Última atualização às 14:30
```

Os valores do exemplo são ilustrativos e não representam uma consulta ao vivo.

### Estados e recuperação

| Situação | Comportamento esperado |
|---|---|
| Buscando linhas | Feedback de carregamento com entrada disponível |
| Nenhuma linha encontrada | Mensagem clara e possibilidade de corrigir a consulta |
| Sem previsão em uma parada | Manter a parada e exibir “Sem previsão no momento” |
| Sem paradas disponíveis | Informar ausência de cadastro e monitoramento |
| Endereço ausente | Exibir o nome e informar que o endereço está indisponível |
| Localização não solicitada | Ação “Encontrar ponto mais próximo” |
| Localização negada ou indisponível | Manter consulta e permitir nova tentativa voluntária |
| Localização imprecisa | Informar aproximação |
| Falha de conexão | Exibir aviso, dados conhecidos identificados e ação de recuperação |
| Previsões antigas | Indicar última atualização e suspender contagem conforme a política de frescor |
| Armazenamento local indisponível | Permitir pesquisa normalmente |

## Requisitos funcionais

Cada requisito possui um identificador estável e uma especificação canônica. Os detalhes, fluxos, regras de negócio, edge cases e critérios de aceitação estão nos documentos vinculados.

| Requisito | Descrição | Especificação |
|---|---|---|
| REQ-001 | Pesquisar linha por código completo ou parcial | [SPEC-001](docs/specs/line-search.md) |
| REQ-002 | Exibir sugestões com destino e sentido | [SPEC-002](docs/specs/autocomplete.md) |
| REQ-003 | Selecionar o sentido diretamente | [SPEC-002](docs/specs/autocomplete.md) |
| REQ-004 | Listar as paradas do sentido | [SPEC-003](docs/specs/route-tracking.md) |
| REQ-005 | Apresentar endereços disponíveis | [SPEC-003](docs/specs/route-tracking.md) |
| REQ-006 | Exibir minutos restantes e horário previsto | [SPEC-005](docs/specs/arrival-predictions.md) |
| REQ-007 | Encontrar a parada física mais próxima do sentido | [SPEC-004](docs/specs/nearest-stop.md) |
| REQ-008 | Exibir distância aproximada em linha reta | [SPEC-004](docs/specs/nearest-stop.md) |
| REQ-009 | Atualizar previsões automaticamente | [SPEC-005](docs/specs/arrival-predictions.md) |
| REQ-010 | Indicar atualização dos dados | [SPEC-005](docs/specs/arrival-predictions.md) |
| REQ-011 | Configuração inicial e favoritas locais | [SPEC-006](docs/specs/local-persistence.md) |
| REQ-012 | Solicitar permissão contextual de localização | [SPEC-004](docs/specs/nearest-stop.md) |
| REQ-013 | Tratar erros e indisponibilidades | [Requisitos](docs/product/requirements.md) e todas as specs |
| REQ-014 | Interface responsiva | [Design system](docs/design/design-system.md) |
| REQ-015 | Conformidade WCAG 2.2 AA | [Acessibilidade](docs/design/accessibility.md) |

## Design e acessibilidade

A identidade utiliza fundo claro, texto escuro, ações azuis e separadores definidos, conforme DEC-018 aprovada na issue #57. O ponto próximo recebe fundo azul-claro, borda azul e rótulo explícito. Falhas usam vermelho escuro com mensagem textual de recuperação.

### Referências visuais

O [arquivo spbus no Penpot](https://design.penpot.app/?screen=workspace&team-id=abd6e11f-0a53-80b6-8009-1e528f244652&file-id=abd6e11f-0a53-80b6-8009-1e541f48d754&page-id=abd6e11f-0a53-80b6-8009-1e541f48d755) contém três imagens de referência.

| ID | Referência | Dimensão da imagem |
|---|---|---|
| DES-001 | Resultado mobile | 941 × 1672 |
| DES-002 | Resultado desktop | 1672 × 941 |
| DES-003 | Pesquisa, sugestões e resultado mobile | 1536 × 1024 |

As dimensões são das imagens rasterizadas. Família e tamanho tipográficos exatos, espaçamentos CSS e comportamento interativo foram definidos nas especificações a partir da análise visual, com validação futura. Os IDs das formas e limitações do MCP estão registrados na [revisão de design](docs/design/design-review.md).

### Design system

| Token | Valor |
|---|---|
| Fundo | `#F8FAFC` |
| Texto principal | `#0F172A` |
| Texto secundário | `#475569` |
| Bordas | `#64748B` |
| Fundo de destaque | `#EFF6FF` |
| Texto de destaque | `#0F172A` |

Fonte escolhida: Atkinson Hyperlegible Next, armazenada com o aplicativo. Os controles terão áreas de interação de pelo menos 48 × 48 CSS px. Os minutos recebem maior escala visual do que o horário absoluto.

No mobile, o resumo do ponto fica antes da lista. No desktop, o resumo também precede a lista, em coluna única. O layout deve refluir para uma coluna, guardar a ordem semântica e acomodar textos extensos.

### Acessibilidade

- WCAG 2.2 nível AA, contrastes normativos e foco perceptível.
- Operação por teclado e leitores de tela.
- Combobox acessível e sugestões selecionáveis por toque.
- Redimensionamento de texto a 200% e reflow a 320 CSS px.
- Compatibilidade com teclado virtual e zoom do navegador.
- Mensagens de estado textuais e anúncios acessíveis.
- Atualização sem deslocamento do foco ou da rolagem.

A validação automatizada executada está registrada no relatório de validação. A verificação com leitor de tela real e participantes idosos permanece pendente.

Consulte [design system](docs/design/design-system.md), [acessibilidade](docs/design/accessibility.md) e [revisão de design](docs/design/design-review.md).

## Arquitetura

O projeto adota um monólito web em TypeScript, com frontend e backend no mesmo repositório e serviço de produção. O servidor é responsável pela sessão e pelas chamadas à SPTrans. O navegador apresenta os resultados e calcula a distância.

| Camada | Tecnologia | Responsabilidade |
|---|---|---|
| Interface | React e TypeScript | Pesquisa, sugestões, resultados e estados |
| Build | Vite | Desenvolvimento e build do frontend |
| Servidor | Fastify e TypeScript | HTTP, sessão externa, contratos, erros e cache |
| Dados compartilhados | TypeScript | Tipos e contratos internos |
| Persistência | LocalStorage | Última seleção |
| Cache | Memória do servidor | Redução de consultas à SPTrans |
| Geolocalização | API do navegador | Localização opcional |
| Testes | Vitest, Fastify Inject, Playwright, axe-core | Qualidade funcional e acessibilidade |

```mermaid
flowchart LR
    U[Navegador] --> F[Frontend React]
    F --> L[LocalStorage]
    F --> G[Geolocalização]
    F -->|HTTPS, mesmo domínio| B[API Fastify]
    B --> C[Cache em memória]
    B --> S[Cliente SPTrans]
    S -->|HTTPS, sessão| O[Olho Vivo]
```

A arquitetura evita banco de dados, serviços distribuídos, filas e Redis até que exista uma necessidade comprovada. Os trade-offs e a decisão estão descritos em [ADR-0001](docs/architecture/adr/0001-application-architecture.md).

### Contratos internos previstos

| Método | Rota | Resultado |
|---|---|---|
| GET | `/api/lines?query=175` | Opções de linha e sentido |
| GET | `/api/lines/:lineId/stops` | Paradas, endereços e coordenadas disponíveis |
| GET | `/api/lines/:lineId/predictions` | Previsões agrupadas por parada e metadados de atualização |

`lineId` corresponde ao identificador da SPTrans específico do sentido. Os tipos, formatos, códigos HTTP, tratamento de dados inválidos e envelopes de erro estão definidos em [fluxo de dados](docs/architecture/data-flow.md). A issue [#3](https://github.com/hidekimaesaka/spbus/issues/3) implementará esses contratos.

## Integração com a SPTrans

A API documentada é a versão 2.1 e usa HTTPS.

Base: `https://api.olhovivo.sptrans.com.br/v2.1`

Endpoints principais:

| Método | Endpoint | Parâmetro principal |
|---|---|---|
| POST | `/Login/Autenticar` | `token` |
| GET | `/Linha/Buscar` | `termosBusca` |
| GET | `/Parada/BuscarParadasPorLinha` | `codigoLinha` |
| GET | `/Previsao/Linha` | `codigoLinha` |

Outras operações documentadas, incluindo localização de veículos e pesquisa por sentido, estão inventariadas em [integrações](docs/architecture/integrations.md).

O servidor autentica, reaproveita a sessão conforme o comportamento confirmado, normaliza as respostas e associa as paradas às previsões pelo identificador `cp`. A interface utiliza informações derivadas desses dados, mantendo a origem e os horários disponíveis. A ordenação de itinerário será apresentada somente quando comprovada.

A [issue #5](https://github.com/hidekimaesaka/spbus/issues/5) registrou a autenticação real, cookie de sessão, sentidos, cobertura parcial, endereços, associação dos identificadores e horários. Duração da sessão, cadência exata, quota e virada de dia ao vivo ainda não foram confirmadas. [Plano de validação](docs/architecture/integration-validation.md).

### Credenciais

A chave do Olho Vivo será fornecida ao ambiente do servidor como `SPTRANS_TOKEN`. O valor real deve permanecer em configuração local ignorada pelo Git ou no gerenciador de segredos da hospedagem. O navegador recebe apenas os contratos internos. Logs, fixtures, issues e documentação devem excluir valores de credenciais e cookies.

Nenhuma API adicional é necessária para o escopo aprovado. Qualquer ampliação de fontes passa por avaliação de cobertura, custo e autorização da decisão correspondente.

## Atualização e resiliência

Valores iniciais aprovados, sujeitos à validação da integração:

| Parâmetro | Valor inicial |
|---|---|
| Debounce da pesquisa | 350 ms |
| Cache de busca | 10 min |
| Cache de paradas | 24 h |
| Cache de previsões | 20 s |
| Polling em aba visível | 30 s |
| Timeout upstream | 8 s |
| Concorrência upstream máxima | 5 |
| Limite local por IP | 60 chamadas/min |
| Limite upstream global inicial | 120 chamadas/min |
| Limite LRU por tipo de cache | 1.000 entradas |
| Marca de dado antigo | 90 s |
| Suspensão da contagem | 5 min sem atualização |

Requisições equivalentes concorrentes são agrupadas e sessões expiradas têm renovação coordenada. Falhas transitórias recebem retentativa limitada e backoff, respeitando `Retry-After`. Em segundo plano, o polling é suspenso. A reabertura da aba verifica a atualidade. A última resposta conhecida é preservada temporariamente com seu horário original.

Os tempos são normalizados em `America/Sao_Paulo`, considerando a referência do upstream e a virada do dia. A previsão principal é o menor horário válido por parada. A política completa consta de [SPEC-005](docs/specs/arrival-predictions.md) e [ADR-0003](docs/architecture/adr/0003-sptrans-session-and-cache.md).

## Geolocalização e privacidade

A localização é solicitada por ação contextual na primeira utilização. A posição em memória é reutilizada nas pesquisas seguintes e pode ser atualizada voluntariamente. Ao reabrir uma consulta, a preferência de uso autorizada permite obter uma posição atual; somente essa preferência é persistida. O cálculo de Haversine compara a localização do dispositivo com as coordenadas válidas das paradas cadastradas daquele sentido. O resultado indica distância aproximada em linha reta, em metros ou quilômetros.

A localização fica somente em memória no navegador. A consulta continua disponível se a permissão for negada, se o dispositivo não fornecer coordenadas ou se a precisão for insuficiente. A última seleção é armazenada localmente com versão do formato que permite validação e recuperação.

Detalhes: [SPEC-004](docs/specs/nearest-stop.md), [SPEC-006](docs/specs/local-persistence.md) e [ADR-0004](docs/architecture/adr/0004-client-side-geolocation.md).

## Organização do repositório

Estrutura documental presente:

```text
spbus/
├── README.md
├── AGENTS.md
├── .gitignore
└── docs/
    ├── plan.md
    ├── roadmap.md
    ├── traceability.md
    ├── product/
    ├── specs/
    ├── design/
    ├── architecture/
    │   └── adr/
    └── testing/
```

Estrutura técnica planejada para as issues de implementação:

```text
src/
├── client/
├── server/
└── shared/
tests/
package.json
```

A estrutura de aplicação e os scripts npm foram introduzidos pela [issue #1](https://github.com/hidekimaesaka/spbus/issues/1). A configuração de qualidade está na [issue #2](https://github.com/hidekimaesaka/spbus/issues/2) e a integração contínua na [issue #4](https://github.com/hidekimaesaka/spbus/issues/4).

### Preparação do ambiente

O repositório pode ser clonado com GitHub CLI (requer acesso autorizado):

```bash
gh repo clone hidekimaesaka/spbus
cd spbus
```

Requisitos: Node.js 22.13 ou superior e npm. Instale as dependências com `npm ci`. Configure localmente `SPTRANS_TOKEN` em `.env` (use `.env.example` como referência). O arquivo real é ignorado pelo Git.

Para desenvolvimento, execute em terminais separados:

```bash
npm run dev
npm run dev:client
```

O frontend Vite utiliza http://localhost:5173 e encaminha `/api` ao Fastify em http://localhost:3001.

Para validar e executar a aplicação compilada:

```bash
npm run typecheck
npm run lint
npm run format:check
npm test
npm run build
npm start
```

Acesse http://localhost:3001. O servidor serve o frontend compilado e a API no mesmo domínio. O token é carregado no processo do servidor; nenhuma chave é necessária ao build ou à CI.

## Especificações e documentação

### Produto e processo

| Documento | Conteúdo |
|---|---|
| [docs/plan.md](docs/plan.md) | Plano aprovado, gates, fluxo de issues e decisões |
| [docs/roadmap.md](docs/roadmap.md) | Backlog completo, estimativas e bloqueadores |
| [docs/traceability.md](docs/traceability.md) | Requisitos, specs, Penpot, issues e testes |
| [docs/product/vision.md](docs/product/vision.md) | Visão e limites do MVP |
| [docs/product/requirements.md](docs/product/requirements.md) | Catálogo REQ |
| [docs/product/user-journeys.md](docs/product/user-journeys.md) | Jornadas e alternativas |
| [AGENTS.md](AGENTS.md) | Instruções de execução para agentes |

### Especificações funcionais

| ID | Documento | Conteúdo |
|---|---|---|
| SPEC-001 | [line-search.md](docs/specs/line-search.md) | Pesquisa, normalização, ranking, vazio e erro |
| SPEC-002 | [autocomplete.md](docs/specs/autocomplete.md) | Sugestões, sentidos, teclado, debounce e concorrência |
| SPEC-003 | [route-tracking.md](docs/specs/route-tracking.md) | Resumo, paradas, endereços, cobertura e ordenação |
| SPEC-004 | [nearest-stop.md](docs/specs/nearest-stop.md) | Permissões, Haversine, precisão, destaque |
| SPEC-005 | [arrival-predictions.md](docs/specs/arrival-predictions.md) | ETA, fuso, virada do dia, atualização e dados antigos |
| SPEC-006 | [local-persistence.md](docs/specs/local-persistence.md) | Persistência, restauração e recuperação |
| SPEC-008 | [update-announcements.md](docs/specs/update-announcements.md) | Comunicados locais de atualização |
| SPEC-009 | [prediction-feedback.md](docs/specs/prediction-feedback.md) | Feedback voluntário e contexto da previsão |

Cada spec registra contexto, objetivo, requisitos funcionais e não funcionais, regras de negócio, fluxos, casos extremos, critérios Given/When/Then, dependências, referências ao Penpot e questões pendentes. Os IDs `AC-SS-NN` identificam critérios de aceitação e `TC-SS-NN` identificam os testes correspondentes.

### Design

- [Design system](docs/design/design-system.md)
- [Acessibilidade](docs/design/accessibility.md)
- [Revisão visual e estados](docs/design/design-review.md)

### Arquitetura e integrações

- [Visão arquitetural](docs/architecture/overview.md)
- [Fluxo de dados e contratos](docs/architecture/data-flow.md)
- [Integrações oficiais](docs/architecture/integrations.md)
- [Validação da integração](docs/architecture/integration-validation.md)
- [Deployment e operação](docs/architecture/deployment.md)

### Architecture Decision Records

| ADR | Decisão |
|---|---|
| [ADR-0001](docs/architecture/adr/0001-application-architecture.md) | Monólito web TypeScript |
| [ADR-0002](docs/architecture/adr/0002-transit-data-sources.md) | Olho Vivo como fonte inicial |
| [ADR-0003](docs/architecture/adr/0003-sptrans-session-and-cache.md) | Sessão, cache e limites de chamadas |
| [ADR-0004](docs/architecture/adr/0004-client-side-geolocation.md) | Localização no navegador |
| [ADR-0005](docs/architecture/adr/0005-deployment.md) | Serviço único gerenciado |
| [ADR-0006](docs/architecture/adr/0006-gtfs-stop-catalog.md) | Complemento cadastral GTFS |
| [ADR-0008](docs/architecture/adr/0008-feedback-storage.md) | Persistência e privacidade do feedback |

### Testes

- [Estratégia de testes](docs/testing/test-strategy.md)
- [Relatório de validação do MVP](docs/testing/validation-mvp.md)
- [Aplicativo Android e instalação](android/README.md)
- [Critérios de aceitação transversais](docs/testing/acceptance-criteria.md)

## Plano de desenvolvimento

O [plano aprovado](docs/plan.md) registra as decisões, etapas, dependências, riscos, pontos de validação e processo de execução. O [roadmap](docs/roadmap.md) mantém o detalhamento das 42 issues de implementação. A [matriz de rastreabilidade](docs/traceability.md) vincula as issues reais às respectivas especificações.

| Milestone | Issues de desenvolvimento | Entrega |
|---|---:|---|
| [Project Foundation](https://github.com/hidekimaesaka/spbus/milestone/1) | 4 | Estrutura, contratos e CI |
| [SPTrans Integration](https://github.com/hidekimaesaka/spbus/milestone/2) | 8 | Integração validada, sessão, cache e resiliência |
| [Line Search and Autocomplete](https://github.com/hidekimaesaka/spbus/milestone/3) | 6 | Pesquisa, sugestões e persistência |
| [Bus Tracking](https://github.com/hidekimaesaka/spbus/milestone/4) | 7 | Paradas, previsões e atualização |
| [Geolocation and Nearest Stop](https://github.com/hidekimaesaka/spbus/milestone/5) | 5 | Permissão, cálculo e destaque |
| [UI and Accessibility](https://github.com/hidekimaesaka/spbus/milestone/6) | 4 | Componentes, responsividade, foco e teclado |
| [Testing and Quality Assurance](https://github.com/hidekimaesaka/spbus/milestone/7) | 5 | Testes e validação de acessibilidade/usabilidade |
| [Deployment and Observability](https://github.com/hidekimaesaka/spbus/milestone/8) | 3 | Publicação e operação |
| **Total** | **42** | **113 pontos de complexidade relativa** |

O backlog original possui 66 relações nativas de bloqueio. Tasks complementares são registradas em issues próprias quando surgem, como o detalhamento documental da [issue #43](https://github.com/hidekimaesaka/spbus/issues/43). O estado atual deve ser consultado diretamente no GitHub.

## Como contribuir

O desenvolvimento segue Spec-Driven Development. O GitHub concentra planejamento, código, revisão e acompanhamento.

1. Ler a issue e as especificações relacionadas.
2. Confirmar que os bloqueadores foram resolvidos e registrar o início do trabalho na issue.
3. Criar uma branch de trabalho associada à issue.
4. Implementar dentro do escopo, registrando decisões, desvios e descobertas na issue.
5. Quando uma escolha importante depender de definição do responsável pelo produto, comentar a dúvida na issue, solicitar decisão e registrar a resposta recebida antes de implementar a parte dependente.
6. Atualizar as especificações ou ADRs pertinentes quando o comportamento autorizado mudar.
7. Validar critérios de aceitação e testes aplicáveis.
8. Criar PR vinculado à issue e resolver os checks de CI.
9. Encerrar a issue após a entrega verificada e o registro das evidências.

Novas etapas ou subdivisões exigem uma issue própria, criada após a verificação de duplicidade, com milestone, escopo, critérios, referências, prioridade, estimativa e dependências. As etapas existentes devem reutilizar as 42 issues já cadastradas.

Comandos de acompanhamento via GitHub CLI:

```bash
gh issue list --state open --limit 100
gh issue view 1 --comments
gh issue list --milestone "Project Foundation" --state all
```

A política completa de execução, documentação de decisões e intervenções encontra-se em [docs/plan.md](docs/plan.md). As instruções [AGENTS.md](AGENTS.md) orientam agentes futuros a adotá-la.

## Testes e critérios de qualidade

| Camada | Ferramenta prevista | Cobertura |
|---|---|---|
| Unidades | Vitest | Pesquisa, sentidos, previsão, distância, persistência |
| Integração | Fastify Inject | Contratos, sessão, cache, falhas, limites |
| End-to-end | Playwright | Jornada mobile/desktop, seleção, restauração e erros |
| Acessibilidade automatizada | axe-core | Semântica, contrastes verificáveis e componentes |
| Acessibilidade manual | Teclado, leitor de tela, zoom | Foco, navegação, mensagens e reflow |
| Usabilidade | Pessoas idosas | Compreensão da interface e conclusão sem assistência |

A CI deverá utilizar fixtures sanitizadas e não depender de credenciais reais da SPTrans. Os critérios de aceitação funcionais pertencem às specs; os critérios transversais estão em [testing/acceptance-criteria.md](docs/testing/acceptance-criteria.md).

**Definition of Done.** A entrega deve atender ao escopo e critérios da issue, passar os checks aplicáveis, manter documentação coerente, registrar as decisões e evidências de validação e ter PR vinculado. O fechamento ocorre somente após integração e verificação.

## Deployment e observabilidade

A opção aprovada é um serviço gerenciado persistente, com frontend e backend publicados juntos, HTTPS, segredos de ambiente e health check local. O responsável autorizou Azure somente sem custos incrementais e sem excluir recursos existentes, na [issue #41](https://github.com/hidekimaesaka/spbus/issues/41).

Logs estruturados deverão permitir acompanhar latência, falhas externas, consultas e cache sem expor tokens, cookies ou coordenadas do usuário. O teste de produção vai confirmar a jornada, recuperação, saúde, frescor dos dados e limites de operação.

O [runbook de deployment](docs/architecture/deployment.md) descreve Docker, Azure App Service F1, o smoke local e a recuperação. O piloto Azure tem custo de compute zero e limitações do plano gratuito. Decisão e consequências: [ADR-0005](docs/architecture/adr/0005-deployment.md). Riscos e critérios de saída: [plano](docs/plan.md).

## Referências

- [Documentação oficial do Olho Vivo](https://www.sptrans.com.br/desenvolvedores/api-do-olho-vivo-guia-de-referencia/documentacao-api/)
- [Área do desenvolvedor da SPTrans](https://www.sptrans.com.br/desenvolvedores/)
- [WCAG 2.2 — W3C](https://www.w3.org/TR/WCAG22/)
- [Arquivo visual spbus no Penpot](https://design.penpot.app/?screen=workspace&team-id=abd6e11f-0a53-80b6-8009-1e528f244652&file-id=abd6e11f-0a53-80b6-8009-1e541f48d754&page-id=abd6e11f-0a53-80b6-8009-1e541f48d755)

### Estimativas complementares e atualização cadastral

A previsão Olho Vivo tem prioridade. Sem ETA por parada, uma referência oficial recente pode alimentar cálculo pelos tempos programados do percurso GTFS; sem perfil temporal válido, não se usa o antigo fallback fixo de 1 minuto por trecho. A tela identifica a origem calculada e a referência expira em cinco minutos. Cadastro estático tem atualização bimestral por PR revisável e disparo manual. Consulte [SPEC-005](docs/specs/arrival-predictions.md), [ADR-0006](docs/architecture/adr/0006-gtfs-stop-catalog.md) e a [pesquisa sobre Google Maps, Moovit e SPTrans](docs/architecture/live-transit-research.md).

### Comunicados de atualização

O arquivo `src/client/announcement-config.ts` centraliza o comunicado incluído na release. `null` desativa a exibição. Para uma nova mensagem, defina um objeto com `id` novo, `enabled: true`, `title` e `message`; o identificador aceita letras, números, `_` e `-`. Use texto curto e revise o conteúdo antes de publicar. O app exibe o comunicado após a configuração inicial e lembra no armazenamento local quando ele é dispensado. Não há consulta de rede extra; limpar os dados do app remove essa lembrança.

O comunicado aprovado para esta release anuncia o feedback voluntário e sua retenção de 30 dias, com link à política de privacidade.

### Feedback sobre previsões

O feedback é voluntário e aparece inline após o horário original de uma previsão recente da SPTrans. Há uma solicitação por sessão; para “não”, o usuário pode indicar se o ônibus chegou antes, atrasado ou não apareceu. A resposta e o contexto mínimo da previsão são guardados no Cosmos DB por 30 dias, sem nome, coordenadas, IP persistido ou texto livre. Consulte a [política de privacidade](public/privacidade.html) e a [SPEC-009](docs/specs/prediction-feedback.md). O feedback não é usado como verdade de campo ou medida de precisão do ETA.
