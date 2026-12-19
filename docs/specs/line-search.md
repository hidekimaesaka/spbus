# SPEC-001 — Pesquisa de linhas

## Contexto
Produto spbus, requisitos REQ-001, REQ-013. Ver [requisitos](../product/requirements.md).

## Objetivo
Permitir localizar códigos conhecidos sem etapas intermediárias.

## Requisitos funcionais e regras de negócio
Normalizar espaços externos e caixa; aceitar letras, números, hífen; consultar a partir de 2 caracteres, máximo 32. Priorizar código exato, prefixo e substring; empates por código/destino/id; filtrar coincidências no código normalizado (inclusive sem hífen), deduplicar por cl; devolver todos os resultados válidos. Código lt-tl; sentido e circularidade são preservados.

## Requisitos não funcionais
Entrada acessível, debounce definido na SPEC-002; resposta por contrato interno, cache e limites no ADR-0003. Aplicam-se [acessibilidade](../design/accessibility.md), [contratos](../architecture/data-flow.md) e estratégia de testes.

## Fluxo principal
Digitar código → validar → API interna → normalizar → retornar sugestões.

## Fluxos alternativos
Menos de 2 caracteres: instrução de entrada. Vazio: Nenhuma linha encontrada. Falha: Não foi possível buscar linhas. Tentar novamente.

## Casos extremos
Entrada alfanumérica, espaços, caixa, linhas circulares, nomes longos, códigos com hífen, duplicados, respostas inválidas.

## Critérios de aceitação

| ID | Given | When | Then |
|---|---|---|---|
| AC-01-01 | código parcial 175 | buscar | opções correspondentes por código e destino |
| AC-01-02 | código exato e prefixos | buscar | exato aparece primeiro |
| AC-01-03 | consulta vazia ou curta | editar | nenhuma consulta externa |
| AC-01-04 | resposta vazia ou falha | buscar | estado de vazio ou erro distinto com nova tentativa |

## Dependências
I04, F03; SPEC-002; integração I01.

## Penpot
DES-003. IDs e limitações em [design review](../design/design-review.md).

## Questões pendentes
I01 confirmou códigos numéricos, alfanuméricos e circulares; tl numérico 1 é formatado como 01. Código completo com hífen funciona.
