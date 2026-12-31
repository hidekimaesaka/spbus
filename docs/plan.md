# Plano de desenvolvimento do spbus

**Status:** aprovado em 19/12/2026. Este documento consolida o planejamento de produto, arquitetura, design, especificações e execução. O GitHub é a fonte de acompanhamento das etapas; o [roadmap](roadmap.md) detalha o backlog e a [matriz de rastreabilidade](traceability.md) vincula requisitos, specs e issues.

## 1. Objetivo e resultado

Entregar uma aplicação web responsiva e acessível para consultar a chegada dos ônibus de São Paulo, voltada principalmente a pessoas idosas. A jornada principal deve exigir a digitação do código da linha, seleção do sentido e leitura da previsão em minutos no ponto monitorado mais próximo.

A localização é voluntária e o fluxo de consulta opera sem ela. O escopo, requisitos e jornadas estão em [visão](product/vision.md), [requisitos](product/requirements.md) e [user journeys](product/user-journeys.md).

## 2. Decisões aprovadas

A aprovação inicial incluiu as decisões DEC-001 a DEC-008 e a mudança de ferramenta de acompanhamento para o GitHub. A escolha posterior de registrar cada etapa, alterações e intervenções do responsável pelo produto nas issues foi solicitada em 19/12/2026 e formalizada na [issue #43](https://github.com/hidekimaesaka/spbus/issues/43).

| ID | Decisão | Registro |
|---|---|---|
| DEC-001 | Repositório privado hidekimaesaka/spbus, branch principal main | [GitHub](https://github.com/hidekimaesaka/spbus) |
| DEC-002 | Olho Vivo no MVP; indicar cobertura de pontos monitorados | [ADR-0002](architecture/adr/0002-transit-data-sources.md) |
| DEC-003 | Aplicação web responsiva | [ADR-0001](architecture/adr/0001-application-architecture.md) |
| DEC-004 | React, Vite, TypeScript e Fastify em monólito | [ADR-0001](architecture/adr/0001-application-architecture.md) |
| DEC-005 | Restaurar última linha e sentido | [SPEC-006](specs/local-persistence.md) |
| DEC-006 | Minutos em destaque e resumo próximo primeiro | [Design system](design/design-system.md) |
| DEC-007 | Distância em linha reta calculada no navegador | [ADR-0004](architecture/adr/0004-client-side-geolocation.md) |
| DEC-008 | Serviço único persistente, provedor a definir | [ADR-0005](architecture/adr/0005-deployment.md) |
| DEC-009 | Gerenciamento de repositório, issues, milestones e dependências via gh/GitHub | [Issue #43](https://github.com/hidekimaesaka/spbus/issues/43) |
| DEC-010 | Uma issue por etapa, registro de mudanças e decisões, fechamento após verificação | [Issue #43](https://github.com/hidekimaesaka/spbus/issues/43) |

As decisões de cache, sessão e limites estão em [ADR-0003](architecture/adr/0003-sptrans-session-and-cache.md). Valores operacionais iniciais dependem de comprovação na integração. Alterações devem ser registradas conforme o processo da seção 5.

## 3. Plano de entrega

O plano original foi estruturado em 42 issues de desenvolvimento, oito milestones, 113 pontos de complexidade relativa e 66 relações de bloqueio. Os números são a linha de base do planejamento; o GitHub acompanha seu estado atual e eventuais trabalhos adicionais.

| Fase | Issues | Entrega e critério de saída |
|---|---|---|
| M1 — Project Foundation | #1–#4 | Estrutura, build, contratos e CI disponíveis |
| M2 — SPTrans Integration | #5–#12 | Comportamento da API comprovado, busca/paradas/previsões normalizadas, sessão resiliente e limites definidos |
| M3 — Line Search and Autocomplete | #13–#18 | Pesquisa por código, sentidos selecionáveis, estados acessíveis e restauração |
| M4 — Bus Tracking | #19–#25 | Resumo da linha, lista, ETA, atualização e recuperação |
| M5 — Geolocation and Nearest Stop | #26–#30 | Localização contextual, Haversine, seleção da menor distância e estados alternativos |
| M6 — UI and Accessibility | #31–#34 | Componentes de alto contraste, layouts responsivos, foco, mensagens e teclado |
| M7 — Testing and Quality Assurance | #35–#39 | Testes de integração, unidades, E2E e revisão manual WCAG/usabilidade |
| M8 — Deployment and Observability | #40–#42 | Health check, logs e validação de produção, publicação autorizada |

Cada etapa tem escopo, critérios, estimativa, prioridade e bloqueadores cadastrados no GitHub. A tabela de fases é uma visão de evolução do produto. A ordem executável depende das relações de bloqueio; por exemplo, os componentes de design da issue #31 podem começar após a fundação e são pré-requisitos de algumas funcionalidades.

```mermaid
flowchart TD
    P[Planejamento aprovado] --> F[M1 Fundação]
    P --> V[Validação da SPTrans #5]
    F --> I[M2 Integração]
    V --> I
    F --> U[Design system #31]
    I --> S[M3 Pesquisa]
    I --> T[M4 Previsões]
    I --> G[M5 Localização]
    U --> S
    U --> T
    U --> G
    S --> A[M6 UI e acessibilidade]
    T --> A
    G --> A
    A --> Q[M7 QA]
    Q --> D[M8 Publicação e observabilidade]
```

As relações reais, que permitem trabalho paralelo, são as dependências das issues. Testes e observabilidade podem avançar durante as entregas anteriores quando seus bloqueadores forem concluídos.

## 4. Preparação e pontos de validação

- Fundação: confirmar ambiente Node.js, dependências mínimas, configuração de scripts e CI nas issues #1–#4.
- Integração: executar a [validação documentada](architecture/integration-validation.md) na issue #5 usando somente a variável de ambiente SPTRANS_TOKEN. Registrar evidência sanitizada e atualizar contratos e ADRs quando necessário.
- Design: consultar as referências DES-001 a DES-003 e [revisão visual](design/design-review.md). Implementar estados ausentes documentados nas specs. Alterações nos arquivos Penpot exigem aprovação.
- Qualidade: executar estratégia e critérios de [testes](testing/test-strategy.md), incluindo validação manual WCAG 2.2 AA e uso por pessoas idosas.
- Publicação: decidir provedor, orçamento e condições de hospedagem na issue #41. Obter autorização para despesas ou recursos externos necessários antes da contratação.

Nenhuma chave adicional é necessária para o MVP aprovado. Uma mudança de fonte, escopo ou custo deve ser levada ao responsável pelo produto com alternativas, trade-offs e recomendação.

## 5. Política de trabalho por issue

### 5.1 Planejamento e início

O GitHub é a ferramenta de trabalho. Utilizar gh para criar, consultar, comentar, atualizar e encerrar issues, milestones e PRs. Antes de começar uma etapa:

1. Buscar por título, referência e escopo no backlog, evitando duplicidade.
2. Reutilizar a issue existente; criar nova issue quando houver uma etapa necessária ainda não coberta.
3. Manter título objetivo, contexto, escopo, referência de requisitos/specs/design, critérios de aceitação, prioridade, complexidade, milestone, bloqueadores reais e Definition of Done.
4. Confirmar os bloqueadores; registrar o início da atividade na issue e trabalhar em branch própria quando houver código ou documentação a alterar.

As 42 issues já existentes cobrem todas as etapas originais. Issues adicionais representam trabalho novo ou desdobramento necessário e devem ser inseridas na milestone correspondente. Utilize relações nativas de dependência, atualize o roadmap e a rastreabilidade se a estrutura aprovada evoluir.

### 5.2 Registro de decisões e alterações

A issue da etapa é o registro operacional de descobertas e decisões. Comente os fatos que mudam a execução ou que outro agente precisa conhecer. Registre:

- contexto e evidência da descoberta;
- alternativas consideradas e seus trade-offs relevantes;
- decisão e justificativa, indicando se veio do responsável pelo produto ou de decisão técnica de implementação;
- impactos em requisitos, specs, ADRs, testes, dependências e demais issues;
- documentos alterados e vínculo ao commit ou PR quando disponível.

Decisões rotineiras dentro das especificações aprovadas podem ser tomadas pelo agente. Decisões de produto importantes, alterações de escopo, custo relevante, integração adicional ou mudança de design existente dependem da definição do responsável pelo produto. Em caso de divergência entre documentação e comportamento real, registrar a evidência e a decisão antes de implementar uma mudança relevante. Atualizar a fonte canônica correspondente, evitando reproduzir especificações inteiras nos comentários.

#### Modelo de comentário de decisão

```markdown
## Decisão — data

**Contexto:** <descoberta e motivo da escolha>
**Alternativas:** <opções e respectivos trade-offs>
**Decisão:** <escolha e origem da decisão>
**Justificativa:** <motivo>
**Impacto:** <REQ/SPEC/ADR, testes e dependências afetados>
**Referências:** <documentos, PR ou commit>
```

### 5.3 Quando a interferência do usuário for necessária

Quando a escolha depender do responsável pelo produto:

1. Registrar na issue da etapa a questão, evidência, alternativas, impacto e recomendação.
2. Solicitar a decisão ao usuário de forma direta e explicar o contexto e os trade-offs.
3. Continuar trabalho independente que não dependa da resposta.
4. Registrar a resposta efetivamente recebida na issue, com data e decisão, sem atribuir aprovação implícita a ausência de resposta.
5. Atualizar specs, ADRs, dependências ou novas issues impactadas conforme a decisão.
6. Retomar a parte bloqueada quando a decisão estiver definida.

Uma issue bloqueada continua aberta. Uma questão de produto significativa em aberto deve aparecer claramente na issue e na especificação correspondente.

### 5.4 Implementação, verificação e fechamento

A issue permanece aberta durante a implementação. Vincular a branch e o PR sempre que aplicável. A implementação orientada por especificação deve preservar as regras aprovadas, incluir testes suficientes para o comportamento afetado e produzir evidências de aceitação.

Antes de encerrar:

- verificar cada critério de aceitação e a Definition of Done;
- executar checks e testes aplicáveis, registrando o resultado;
- atualizar documentos e rastreabilidade quando a alteração exigir;
- confirmar revisão, integração e publicação da mudança no repositório;
- registrar resumo, decisões, testes, evidências e link do PR ou commit;
- fechar a issue após conclusão verificada.

Se a mudança não for concluída, manter a issue aberta com motivo e situação atual. Reabrir uma issue quando seu escopo original ficar comprovadamente incompleto; usar issue vinculada para regressão ou novo escopo. O mecanismo de fechamento automático por PR pode ser utilizado após os critérios serem atendidos.

#### Modelo de comentário de conclusão

```markdown
## Conclusão

- Entrega: <resultado concreto>
- Critérios: <validados e evidência>
- Testes: <comandos e resultados>
- Decisões/alterações: <referências>
- PR/commit: <link>
- Pendências: <se houver; avaliar manutenção da issue aberta>
```

### 5.5 Rastreabilidade

A cadeia é REQ → SPEC → DES quando aplicável → issue do GitHub → AC → TC. As referências estáveis estão em [traceability.md](traceability.md). Testes devem relacionar os IDs dos respectivos critérios. Uma mudança de especificação que afete uma issue existente requer atualização dessa issue e das dependências afetadas.

## 6. Riscos e pontos de decisão

| Risco ou incerteza | Tratamento | Issue principal |
|---|---|---|
| Cobertura restrita a pontos monitorados | Validar cobertura; mensagem e identificação explícitas | #5, #9, #20 |
| Ordem de percurso e endereços | Verificar dados reais; fallback alfabético e ausência explícita | #5, #9, #20 |
| Quota, cadência, sessão | Testar autenticação, observar limites sem carga abusiva, ajustar parâmetros documentados | #5–#7, #11–#12 |
| ETA com dados antigos e virada do dia | Normalização, política de frescor e testes | #22, #25, #37 |
| Localização negada/imprecisa | Consulta alternativa, mensagens e validação | #26–#30 |
| Referências visuais rasterizadas | Definir componentes e validar estados, responsividade e teclado | #31–#34 |
| Usabilidade por idosos | Teste manual com participantes e tratamento de problemas | #39 |
| Custos e disponibilidade | Escolher serviço persistente com decisão de orçamento e validar operação | #41–#42 |

## 7. Critério de conclusão do MVP

O MVP estará concluído quando os requisitos de lançamento estiverem verificados, as issues críticas estiverem encerradas com evidências, as previsões e os estados de erro estiverem coerentes com a cobertura real, a jornada for acessível em mobile e desktop e a validação de publicação tiver sido concluída. Pendências significativas ou critérios não satisfeitos mantêm suas issues abertas.

O [README](../README.md) apresenta a visão geral e o índice documental. O [roadmap](roadmap.md) mantém a decomposição das etapas e o GitHub registra a situação atual de execução.

## 8. Decisões adicionais — piloto Azure e Android

- DEC-011: o responsável autorizou Azure com custo incremental zero, preservando todos os recursos existentes. O piloto usa App Service Linux F1 em East US, sem Always On. A configuração persistente de produção permanece dependente da aprovação de um plano compatível. [Issue #41](https://github.com/hidekimaesaka/spbus/issues/41), [runbook](architecture/deployment.md).
- DEC-012: gerar APK Android instalável para o avô do responsável, com WebView de origem HTTPS e permissão de localização contextual. [Issue #45](https://github.com/hidekimaesaka/spbus/issues/45), [Android](../android/README.md).
- DEC-013: o responsável informou que providenciará usuário idoso para validação. O APK e o piloto são entregues para esse teste; #39 aguarda evidência humana e #42 aguarda o gate de produção conforme dependência. Não considerar validação realizada antes da sessão e registro dos resultados.

- DEC-014: após identificação de endereços ausentes, o responsável solicitou a integração complementar gratuita de cadastro GTFS para paradas monitoradas. [Issue #47](https://github.com/hidekimaesaka/spbus/issues/47), [ADR-0006](architecture/adr/0006-gtfs-stop-catalog.md).

- DEC-015: após relato de ponto mais próximo incorreto, o responsável confirmou a seleção da parada física mais próxima atendida pela linha e sentido, mesmo sem ETA. A cobertura passa a incluir as paradas GTFS do sentido quando há correspondência inequívoca. [Issue #28](https://github.com/hidekimaesaka/spbus/issues/28), [ADR-0006](architecture/adr/0006-gtfs-stop-catalog.md).

- DEC-016: o responsável solicitou uma única autorização de localização. Reutilizar posição em memória nas pesquisas seguintes e lembrar somente a preferência de uso após sucesso, com atualização voluntária. [Issue #26](https://github.com/hidekimaesaka/spbus/issues/26), [ADR-0004](architecture/adr/0004-client-side-geolocation.md).

- DEC-017: o responsável autorizou distribuir spbus pelo teste interno da Google Play para validação com seu avô. Preservar pacote br.com.spbus e chave de assinatura, usar AAB e target API 36. A distribuição pública segue condicionada às issues #39/#42. [Issue #49](https://github.com/hidekimaesaka/spbus/issues/49).

- DEC-018: em 27/12/2026, o responsável aprovou a paleta clara proposta para reduzir a confusão relatada na #57. Fundo claro, texto escuro, ações azuis, ponto próximo azul-claro e falhas vermelho-escuro com texto explícito. Tokens canônicos em [design system](design/design-system.md). Referências Penpot preservadas como registro histórico. [Issue #57](https://github.com/hidekimaesaka/spbus/issues/57).

- DEC-019: em 27/12/2026, o responsável aprovou foco no ponto próximo e próxima chegada, ETA complementar a partir de referência recente, 60 s/trecho com validade de cinco minutos e, após análise do GTFS, prioridade dos tempos programados por trecho sobre esse fallback fixo. Autorizou reaproveitamento de dados estáticos e atualização aproximadamente bimestral. [Issue #58](https://github.com/hidekimaesaka/spbus/issues/58), [SPEC-005](specs/arrival-predictions.md), [ADR-0006](architecture/adr/0006-gtfs-stop-catalog.md).

- DEC-020: em 27/12/2026, o responsável forneceu a visão de longo prazo do ETA Engine com linear referencing, map matching, estado por veículo/EWMA, segmentos, histórico e trânsito recente, prioridade oficial consistente, incerteza e replay científico. A prioridade imediata é acumular histórico confiável. Solicitou análise e plano antes de implementar. O [plano detalhado](architecture/eta-engine.md) e o [ADR-0007](architecture/adr/0007-eta-engine-and-observation-history.md) são propostas para revisão. Reutilizar #62–#67, antecipando arquivo/replay mínimo para 001. Host, retenção, custo e parâmetros operacionais continuam sujeitos à decisão registrada antes da parte dependente.

- DEC-021: em 31/12/2026, o responsável aprovou Cosmos DB Free Tier e retenção de 30 dias para feedback voluntário. O banco usa throughput provisionado porque Free Tier não é compatível com serverless; o acesso da aplicação usa identidade gerenciada com escopo limitado. Excedentes e tráfego entre regiões podem gerar cobrança. O feedback não é verdade de campo para o ETA Engine. [Issue #93](https://github.com/hidekimaesaka/spbus/issues/93), [SPEC-009](specs/prediction-feedback.md), [ADR-0008](architecture/adr/0008-feedback-storage.md).
