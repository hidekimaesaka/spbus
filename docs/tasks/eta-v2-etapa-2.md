# ETA-V2-02 — Fallback e apresentação (#91)

**Status:** IN_PROGRESS
**Referências:** REQ-006/009/010/013/015, SPEC-005/007, AC/TC-05-06–08,
DES-001/002, ADR-0007.

## Objetivo e dependências

Após decisão explícita do responsável e investigação da etapa 1 sem ativação
de consulta adicional, retirar o fallback fixo publicado, preservar prioridade
oficial e identificar previsão, estimativa e programação por texto. Extrair o
cálculo para módulo puro compartilhável e investigar interpolação entre
referências comprovadas do mesmo veículo e ocorrência.

## Progresso

- Removido fallback fixo para perfil GTFS ausente/inválido; programação ou
  ausência continuam disponíveis. Testes de GTFS, ausência e prioridade ajustados.
- Rótulos aprovados aplicados; cálculo movido para `src/shared/route.ts`, com
  reexportação compatível no cliente.
- Interpolação ainda não implementada: mesmo veículo e horários ordenados, por
  si só, não comprovam a mesma ocorrência/viagem, especialmente em variantes
  e circulares. Não publicar esse cálculo até modelar e testar essa evidência.

## Validação e restante

Executar typecheck, lint, format:check, testes, build e E2E após as mudanças;
registrar resultados na #91. Cobrir a ausência de perfil também na interface;
revisar a implementação e a documentação canônica. Sem evidência inequívoca de
ocorrência, manter interpolação desligada e a etapa incompleta. Não ativar GPS.
