# ETA-V2-00 — Contrato e linha de base

**Status:** IN_PROGRESS
**Issue:** [#91](https://github.com/hidekimaesaka/spbus/issues/91)

## Objetivo e contexto

Registrar a decisão de produto, a distinção entre comportamento atual e alvo,
os critérios de SPEC-005/007 e uma linha de base reproduzível antes de mudar
o motor. Referências: REQ-006/009/010/013, AC/TC-05-06–08,
AC/TC-07-04/06, ADR-0007 e DES-001/002.

## Dependências e limites

Decisão sobre DEC-019 e rótulos aprovada na #91; nenhum bloqueador nativo
cadastrado. Não alterar ainda o comportamento publicado, iniciar coleta,
contratar recursos ou promover GPS. As etapas posteriores seguem
`PLANO-ETA-ENGINE-V2.md`; avaliação real exige histórico e gates próprios.

## Instruções e arquivos

Atualizar `docs/specs/arrival-predictions.md`, `docs/specs/vehicle-tracking.md`,
`docs/architecture/eta-engine.md`, ADR-0007 e `docs/traceability.md`.
Documentar baseline e grade fixa em `docs/testing/eta-v2-baseline.md`, apoiados
nas fixtures existentes em `tests/arrival-estimation.test.ts`.

## Aceitação e validação

- Decisão, estado efetivo e comportamento pretendido distinguíveis nas specs.
- Baseline cobre oficial, GTFS, fixo, ausência e expiração, com emissão e alvos
  fixados; lacunas dos testes são identificadas sem alegar validação real.
- Executar `npm run typecheck`, `npm run lint`, `npm run format:check`,
  `npm test`, `npm run build` e `npm run test:e2e`, registrando resultados.
- Registrar evidências na #91. Conclusão da issue integral depende também das
  outras etapas, critérios, gates e integração verificada.

## Progresso

- Decisão explícita e início registrados na #91; baseline de comandos anterior
  às alterações aprovado, com 70 testes Vitest e 27 E2E; um E2E ignorado.
- Specs, ADR, arquitetura, rastreabilidade e grade sintética atualizadas.
- Identificados três testes GPS vazios que não comprovam comportamento.
- Após as alterações: typecheck, lint, format:check, test e build passaram;
  Vitest informou 70 aprovados (incluindo três testes vazios). Playwright:
  27 aprovados e um ignorado. `git diff --check` passou.

## Restante

Revisar e integrar os documentos; registrar resultados na issue.
Etapa 1 iniciada em `docs/tasks/eta-v2-etapa-1.md`; executar as etapas seguintes
na mesma issue, mantendo
seus critérios e gates separados. Não declarar concluídas as etapas de coleta,
avaliação ou promoção sem evidência.
