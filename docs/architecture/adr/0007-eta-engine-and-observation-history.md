# ADR-0007 — Motor ETA e histórico de observações

Status proposto para revisão em 27/12/2026. Diretrizes DEC-020 recebidas do responsável, com implementação futura nas issues #62–#67.

## Contexto

A base DEC-019 estima horários no navegador a partir de uma ETA oficial recente e tempos GTFS/fixos. O backend tem cliente SPTrans, cache e limites reutilizáveis. A ausência de observações persistidas e de versões reproduzíveis limita calibração e comparação. A prioridade recebida é acumular histórico confiável antes de depender de modelos sofisticados.

## Proposta

Evoluir o monólito por módulos de coleta, arquivo, geometria, rastreamento, segmentos, estatísticas, previsão e avaliação. Tempo e estado são entradas explícitas do motor. Compartilhar ETAs por sentido entre usuários. Preservar a seleção de ponto próximo no navegador e os contratos antigos durante a migração.

Antecipar à etapa 001 o arquivo de posições/ETAs oficiais permitidas, manifestos, recuperação e replay mínimo. Preservar captura e recebimento, versões do GTFS/modelo, rejeições e idempotência. Passagens inferidas e forecasts derivados referenciam a origem e são reconstruíveis. Propor lotes JSONL selados com um escritor em volume persistente comprovado para o primeiro piloto. Um índice SQLite em disco local ou armazenamento externo pode ser acrescentado após medir a necessidade e aprovar custo/retenção.

Adotar eixo métrico com apoio de shape_dist_traveled validado, projeção com continuidade e EWMA. Estimar por segmentos com GTFS, observações históricas e evidência recente de trânsito. Oficial recente e consistente mantém prioridade. O modelo por posição opera com sua própria evidência quando falta ETA oficial. O fallback atual continua disponível segundo SPEC-005.

Validar por replay em ordem de disponibilidade e blocos temporais de teste. Usar MAE, RMSE, P90, viés, cobertura e calibração, distinguindo rótulos inferidos de chegada em campo. Manter parâmetros, confiança e hipóteses explicitamente versionados. Kalman, HMM e ML são opções futuras condicionadas à comparação com baselines simples.

## Alternativas avaliadas

| Alternativa | Consequência |
|---|---|
| Continuar guardando apenas agregados após construir todo o motor | Perde oportunidades de reprocessamento e adia a formação do histórico |
| Arquivar origem selecionada, depois gerar derivados/agregados | Permite replay e correção de normalizadores, exige retenção e controle de volume |
| Persistência inicial por lotes JSONL e um escritor | APIs nativas, leitura sequencial e recuperação verificável, índices posteriores conforme necessidade |
| SQLite desde o primeiro piloto | Consultas e transações úteis, dependência de filesystem e estratégia de acesso a validar |
| Banco gerenciado/fila/microsserviços na primeira entrega | Mais operação e custo, a avaliar quando carga e disponibilidade exigirem |

## Consequências e decisões abertas

F1 sem Always On e pacote de aplicação para leitura exigem escolha de runtime e volume antes de prometer coleta contínua. História parcial pode ser útil com lacunas registradas e cobertura medida. Token/cookies e coordenadas dos usuários permanecem fora da persistência operacional. Custos, retenção, host, disponibilidade e limiares de promoção dependem de aprovação do responsável.

Detalhes, evidências do código, envelopes, hipóteses matemáticas, falhas e gates no [plano do motor](../eta-engine.md). Regras de aceitação planejadas em [SPEC-007](../../specs/vehicle-tracking.md). As decisões existentes ADR-0001/0003/0005/0006 e DEC-019 continuam orientando o piloto durante a evolução.
