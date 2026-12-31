# NOT-001 — Comunicado de atualização (#93)

**Status:** IN_PROGRESS

## Objetivo e referências

Implementar componente reutilizável e configuração local para comunicados, sem
custos de rede ou conta. REQ-011/013/014/015, SPEC-008, DES-001/002,
AC/TC-08-01–04. A issue #93 não possui bloqueadores nativos.

## Instruções e limites

Usar configuração central explícita e revisada; exibir só na página inicial
após onboarding e persistir IDs de comunicados dispensados. Preservar
acessibilidade, foco e movimento reduzido; indisponibilidade de localStorage
não pode bloquear navegação. Não criar anúncio prometendo feedback antes de
sua implementação. Não modificar Penpot; a infraestrutura do feedback segue a
decisão aprovada e descrita na SPEC-009.

## Critérios e testes

- Exibir apenas comunicado válido, habilitado e não visto; novo ID é independente.
- Dispensar por botão e persistir, não interromper onboarding ou outras telas.
- Testar persistência, falta de configuração, erro de armazenamento, teclado
  e diálogo acessível. Rodar typecheck, lint, formatação, Vitest, build e E2E.
- Documentar configuração e registrar evidência na #93; não fechar a issue
  enquanto feedback e integração ainda não estiverem concluídos.

## Progresso e restante

Implementação local com configuração central e componente de diálogo,
persistência local e documentação no README. Testes de componente exercitam
abertura, persistência, novo ID, desativação, erro de armazenamento e Escape.
Typecheck, lint, format:check, build, 85 testes Vitest, seis testes Python e
31 E2E passaram; um E2E foi ignorado. Os três testes GPS vazios preexistentes
continuam incluídos nos 85 e não são evidência de comportamento.

O responsável aprovou o texto do comunicado e ele está habilitado na
configuração desta release. O E2E desktop/mobile exercita diálogo nativo, foco,
axe, dispensação e persistência. O CSS desativa a animação com movimento
reduzido; validação manual com leitor de tela ainda não foi feita. A política
de armazenamento de dados de servidor foi atualizada para o feedback.

## Feedback — progresso

A conta Cosmos DB `spbus-feedback-hidekimsk` foi criada em Central US no Free
Tier, com consistência Session, região única, TLS 1.2 e autenticação por
identidade. O modo serverless da conta existente é incompatível com Free Tier;
esta conta usa throughput provisionado. O responsável aprovou retenção de 30
dias. Banco e contêiner foram provisionados com TTL de 2.592.000 segundos,
400 RU/s compartilhados e chave de partição aleatória `/id`. A identidade
gerenciada do App Service recebeu Cosmos DB Built-in Data Contributor apenas
no banco `spbus-feedback`. Implementação e testes locais do fluxo foram
concluídos; nenhuma resposta foi coletada.

Implementados contrato fechado, limite do corpo, rate limit em memória de
cinco envios/minuto por IP, idempotência por UUID, Cosmos SDK com
DefaultAzureCredential, contexto congelado somente de previsão recente
SPTrans, pergunta inline, três motivos para “Não”, retry e agradecimento.
Nenhuma coordenada, nome, IP ou texto livre é persistido. A política de
privacidade e o README foram atualizados.

Verificação local: typecheck, lint, format:check e build passaram; Vitest 85,
Python 6 e Playwright 31 passaram, 1 E2E foi ignorado. TC-09 verifica em
navegador desktop e mobile que uma atualização posterior não altera a previsão
original enviada. `npm audit --omit=dev` ainda reporta quatro vulnerabilidades
moderadas herdadas em `@fastify/static`/`glob`/`minimatch`; não foi aplicada
atualização potencialmente incompatível.

Commits `f8ec3a5` e `7d97075` e PR
[#94](https://github.com/hidekimaesaka/spbus/pull/94) foram criados. Sem merge
ou deploy. Configurações não secretas do Cosmos foram
registradas no App Service e a identidade/role foram provisionadas, mas o
endpoint e a persistência não foram exercitados pelo processo publicado.
O código atualizado e o comunicado aprovado estão no PR #94; sem deploy nem
coleta de respostas.
