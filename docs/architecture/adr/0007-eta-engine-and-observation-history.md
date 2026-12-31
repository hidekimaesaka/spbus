# ADR-0007 — Motor ETA e histórico de observações

Status proposto para revisão em 27/12/2026. Diretrizes DEC-020 recebidas do responsável, com implementação futura nas issues #62–#67.

**Atualização #91:** o texto seguinte preserva a proposta e o ensaio históricos.
#62–#67 foram encerradas por consolidação na #80, não por conclusão integral.
Coletor, arquivo, geometria, matching/EWMA e replay existem, mas não alimentam
ETAs GPS publicadas. O responsável aprovou retirar o fallback fixo da escolha
publicada quando faltar GTFS válido e aprovou os rótulos de SPEC-005; a entrega
incremental da #91 aplica a mudança. O fixo segue como comparador histórico.
Modo de observação não autoriza ativar coleta, ampliar armazenamento, contratar
serviços ou promover previsões; os gates operacionais e de avaliação permanecem.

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

Em 27/12/2026, o responsável aprovou a amostra do sentido 175T → Metrô Santana (`codigoLinha=33391`), a cada 60 s entre 05:00 e 00:00 (America/Sao_Paulo), Azure Functions com Blob Hot LRS para preparação e alerta de US$5/mês, com revisão antes de US$10. A coleta fica desligada até testes. O primário conserva 30 dias e a exportação diária vai para outro contêiner da mesma conta. Ao pedir a opção mais econômica para a cópia, o responsável delegou a escolha do prazo; adotamos 37 dias totais de retenção da exportação, dando sete dias de recuperação após a exclusão primária. Snapshots e ZIPs GTFS referenciados ficam preservados. A cópia na mesma conta não protege contra perda da conta inteira.

Antes da operação contínua, confirmar o artefato ZIP GTFS de origem no contêiner, custo real na assinatura Azure for Students, testes de exportação/restauração e de reinício, e provisionamento desabilitado. A política de 37 dias pode ser revista após medir o volume real. O orçamento do piloto prevê até 1.140 ciclos e 2.280 consultas de dados por dia, além de autenticação e retentativas.

Ensaio controlado em 27/12/2026: o ZIP GTFS local e a cópia em Blob conferiram com o SHA-256 do catálogo. O pacote `f5e5369` foi instalado no Function App existente com os temporizadores inicialmente desativados. Uma janela limitada produziu dois ciclos, quatro respostas, 21 observações únicas e 15.774 bytes de payload; não houve respostas vazias, inválidas ou com erro, nem rejeições ou conflitos. O P90 da idade GPS foi 15,638 s. A exportação copiou seis objetos e o replay da cópia leu 25 registros, incluindo 16 ETAs oficiais. Repetir a exportação após reinício preservou o mesmo hash. Os dois temporizadores e `SPBUS_HISTORY_ENABLED` voltaram ao estado desativado. A amostra é curta e não comprova cobertura diária nem custo mensal. A API de consumo da assinatura retornou `pretaxCost=None`; o orçamento de US$5 está configurado. Redeploy e revisão de produto permanecem pendentes antes de encerrar a #62.

F1 sem Always On e pacote de aplicação para leitura exigem escolha de runtime e volume antes de prometer coleta contínua. História parcial pode ser útil com lacunas registradas e cobertura medida. Token/cookies e coordenadas dos usuários permanecem fora da persistência operacional. Custos, retenção, host, disponibilidade e limiares de promoção dependem de aprovação do responsável.

Detalhes, evidências do código, envelopes, hipóteses matemáticas, falhas e gates no [plano do motor](../eta-engine.md). Regras de aceitação planejadas em [SPEC-007](../../specs/vehicle-tracking.md). As decisões existentes ADR-0001/0003/0005/0006 e DEC-019 continuam orientando o piloto durante a evolução.
