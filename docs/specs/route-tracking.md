# SPEC-003 — Resultado e paradas

## Contexto
Produto spbus, requisitos REQ-003, REQ-004, REQ-005, REQ-013, REQ-014. Ver [requisitos](../product/requirements.md).

## Objetivo
Exibir linha, sentido e paradas cadastradas do sentido com previsões quando disponíveis.

## Requisitos funcionais e regras de negócio
Carregar paradas GTFS do código e destino selecionados e previsões Olho Vivo em paralelo; em linha circular com percurso GTFS fechado, único e extremos validados pelo nome da rota, aceitar também o outro extremo e identificar itinerário circular completo; se não houver correspondência única e completa, consultar catálogo Olho Vivo e explicitar cobertura parcial; associar por cp; manter paradas sem previsão, incluir parada prevista ausente do catálogo com campos conhecidos e sem inventar endereço; deduplicar por cp. Usar sequência GTFS quando todas as viagens do código/sentido/destino possuem a mesma sequência. Em cobertura legada ou ambígua, ordenar alfabeticamente por nome e id. Nome da lista Paradas da linha quando GTFS identificado, Paradas monitoradas no fallback; usar trajetória vertical somente se ordem comprovada. Endereço indisponível com fallback de nome.

## Requisitos não funcionais
Layout responsivo; dados longos quebram linha, foco título ao selecionar, ação Voltar/Pesquisar outra linha. Aplicam-se [acessibilidade](../design/accessibility.md), [contratos](../architecture/data-flow.md) e estratégia de testes.

## Fluxo principal
Selecionar → resumo de código/destino → loading → lista de paradas e previsão individual.

## Fluxos alternativos
Sem catálogo e sem previsão: Não encontramos paradas cadastradas ou monitoradas para esta linha (apenas se respostas válidas vazias). Falha parcial: mostrar dados disponíveis e aviso. Erro inicial: Tentar novamente.

## Casos extremos
Parada sem endereço, coordenada inválida, duplicado, ausência de previsão, catálogo e previsão divergentes, linha circular.

## Critérios de aceitação

| ID | Given | When | Then |
|---|---|---|---|
| AC-03-01 | linha e sentido selecionados | resposta válida | mostrar código, destino e paradas cadastradas do sentido ou cobertura monitorada explícita |
| AC-03-02 | parada sem ETA ou endereço | renderizar | parada permanece visível com ausência explicitada |
| AC-03-03 | ordem não comprovada | renderizar | lista alfabética sem sugerir ordem de trajeto |
| AC-03-04 | falha parcial | receber um dos conjuntos | mostrar dados disponíveis com aviso de falha |

## Dependências
SPEC-002, SPEC-004, SPEC-005; I05, I06.

## Penpot
DES-001, DES-002, DES-003. IDs e limitações em [design review](../design/design-review.md).

## Questões pendentes
I01 confirmou união por cp e divergência entre ordens. A lista permanece alfabética; não há garantia de sequência de itinerário. Quando np vazio, apresentar “Parada <id>”.

### Complemento cadastral (issue #47)
Quando ed é ausente ou np é genérico, utilizar stop_name do GTFS oficial somente com correspondência exata do ID e distância cadastral de até 50 m. Preservar dados cadastrais existentes e previsões; manter fallback explícito quando faltar correspondência. A lista mostra uma única vez nome e endereço idênticos. Ver ADR-0006.

## DEC-019 — resumo e sequência

O resultado mantém código e sentido compactos como contexto. O ponto próximo, nome da parada, tempo em minutos e horário da próxima chegada precedem a lista de outras paradas, em coluna única também no desktop. Localização e distância ficam em detalhes expansíveis após o resumo. Sem localização autorizada, a ação contextual continua disponível e a lista permanece acessível. Mensagens de falha/precisão ficam visíveis e anunciadas. O foco inicial permanece no título da linha e polling preserva foco/rolagem.

O snapshot schemaVersion 4 acrescenta sequência completa e perfil de segundos acumulados por percurso. Sequência só é publicada quando há um único itinerário entre as viagens agrupadas. Tempos válidos e crescentes geram perfil por medianas de duração dos segmentos. Fechamento circular mantém ocorrência final para validação; cálculo não cria outra volta. Respostas anteriores sem campos opcionais continuam aceitas. Atualização bimestral e manual conforme ADR-0006.
