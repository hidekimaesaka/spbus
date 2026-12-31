# Plano técnico — ETA Engine V2

**Status:** proposta para aprovação. Este documento registra o plano; não autoriza implementação, ativação de coleta nem promoção de previsões.

## Recomendação

Entregar hoje uma V2 em **modo de observação**, com melhorias conservadoras na cobertura e na apresentação. Não substituir previsões visíveis por ETAs calculadas por posição antes de compará-las com chegadas observadas. É melhor mostrar “Sem previsão no momento” do que um horário convincente sem evidência suficiente.

## Diagnóstico do repositório

- `/api/lines/:lineId/predictions` consulta apenas `/Previsao/Linha`, com cache de 20 s e coalescência (`src/server/app.ts`). Ainda não consulta diretamente uma parada quando a previsão por linha está ausente.
- A previsão complementar roda no navegador (`src/client/route.ts`, `src/client/Results.tsx`). Usa diferença de tempos GTFS quando disponível; caso contrário, aplica **60 s por trecho**, conforme DEC-019. Mudar essa regra exige aprovação e atualização da SPEC-005.
- Já existem geometria GTFS versionada (`src/server/route-patterns.ts`), coletor de `/Posicao/Linha` e ETAs oficiais (`src/server/eta/collector.ts`), arquivo de observações, map matching, estado por veículo, EWMA, passagens inferidas e replay (`src/server/eta/tracker.ts`, `tracker-replay.ts`). Essas peças ainda não alimentam a rota de previsões do aplicativo.
- O coletor existente é separado do Fastify e fica desligado por padrão. Seu ensaio documentado foi curto; não equivale a histórico calibrado nem a disponibilidade contínua. O App Service F1 não tem *Always On*.
- A interface já distingue estimativa e programação e suspende a contagem de dado antigo, mas o contrato `Arrival` ainda não expressa proveniência e confiança por previsão. O relato de divergência de horários na [#89](https://github.com/hidekimaesaka/spbus/issues/89) motiva medir erros, mas não prova qual previsão estava correta.

As issues #62–#67 foram encerradas por consolidação na #80, não por conclusão integral do motor descrito nelas. Antes da execução, verificar duplicidade e registrar o novo escopo em issue apropriada, sem reabrir ou criar issues automaticamente. `docs/architecture/eta-engine.md`, ADR-0007, SPEC-007 e `docs/traceability.md` precisam refletir o estado efetivo do código.

## Ordem de decisão por parada

1. **Oficial válida:** manter a ETA da SPTrans, desde que horário, idade, sentido e associação sejam válidos. Dado recebido agora não torna uma captura antiga recente.
2. **Oficial obtida diretamente para a parada:** investigar `/Previsao` com `codigoParada` e `codigoLinha` (e comparar `/Previsao/Parada`). Usar somente após validar resposta, sentido, veículo e custo de chamadas; não presumir que o endpoint acrescentará cobertura.
3. **Interpolação oficial:** se houver duas referências ordenadas do mesmo veículo, sentido e ocorrência de percurso, interpolar apenas para paradas entre elas, preferindo fração de distância no shape. Rejeitar horários invertidos, referências antigas e trechos ambíguos. Identificar como **estimado**, não oficial.
4. **Candidato por GPS:** usar `/Posicao/Linha` com matching e EWMA existentes; calcular distância e tempo restantes por segmentos. Inicialmente, **não publicar** o candidato.
5. **Fallback conservador:** perfil GTFS inequívoco, explicitamente rotulado; depois programação aproximada quando aplicável; caso contrário, ausência explícita. Remover o fallback fixo de 60 s/trecho da escolha publicada somente após aprovação da revisão da DEC-019. Não o trocar por velocidade constante arbitrária.

Para um veículo no segmento `k`, a hipótese inicial é `ETA = fração restante × duração(k) + soma das durações seguintes`, usando distâncias métricas do shape e tempos relativos GTFS válidos. A EWMA pode ajustar o trecho corrente dentro de limites. Parada, lacuna de captura, variante ambígua, percurso encerrado ou ponto já ultrapassado exigem rejeição ou menor confiança — nunca uma nova volta presumida.

## Etapas incrementais

| Etapa e prazo | Entrega, arquivos principais e dependências | Aceitação e testes | Esforço |
|---|---|---|---:|
| **0 — contrato e linha de base, hoje** | Aprovar mudança do fallback e critérios de exibição; atualizar `docs/specs/arrival-predictions.md`, `docs/specs/vehicle-tracking.md`, `docs/architecture/eta-engine.md`, ADR-0007 e rastreabilidade. Congelar casos do motor atual e um conjunto de instantes/alvos para comparação. | SPEC-005/007, REQ-006/009/010/013; AC/TC-05-06–08 e AC/TC-07-04/06 revisados antes de codificar. Fixtures reproduzem oficial, GTFS, fixo, ausência e dado antigo. | 1–2 h |
| **1 — cobertura oficial, hoje** | Validar respostas sanitizadas de `/Previsao` para paradas sem ETA na consulta por linha; adicionar consulta condicional e limitada em `src/server/app.ts`, `sptrans.ts`/`normalization.ts` conforme necessário. Manter `Cache` e limites existentes. | Uma parada sem ETA por linha pode receber a oficial direta somente se validada; duplicatas não geram chamadas extras; falha/429 não apaga resposta anterior. `tests/server.test.ts`, fixtures de sentido, vazio, idade e orçamento. Se o endpoint não trouxer ganho comprovado, encerrar a investigação sem ativá-lo. | 2–3 h |
| **2 — interpolação e fallback, hoje se as anteriores passarem** | Extrair cálculo de `src/client/route.ts` para função pura reutilizável no backend/replay; interpolar referências oficiais do mesmo veículo entre ocorrências comprovadas. Para trechos sem perfil GTFS válido, deixar de publicar o número fixo após aprovação, em vez de inventar precisão. Ajustar `src/shared/contracts.ts`, `src/client/useRouteData.ts`, `Results.tsx`. | Oficial sempre prevalece; interpolação não cruza veículo, sentido, volta ou horário inconsistente; sem base suficiente aparece ausência/programação rotulada. `tests/arrival-estimation.test.ts`, `tests/server.test.ts`, `tests/client.test.tsx`, `e2e/journey.spec.ts`. | 3–4 h |
| **3 — integração GPS em *shadow mode*, hoje se houver tempo** | Criar módulo puro de ETA por segmentos em `src/server/eta/`, compondo `route-patterns.ts`, `tracker.ts` e observações de `/Posicao/Linha`. Calcular no backend por linha/sentido e versão do percurso, compartilhado entre usuários; registrar candidato e motivos de rejeição sem alterar previsão exibida. | GPS recente e matching inequívoco geram ETA apenas para ocorrências adiante; posição antiga, salto, garagem, variante ou volta ambígua não geram promessa. Replay determinístico e testes de cache, CPU e chamadas. | 4–6 h |
| **4 — histórico e trânsito recente, após coleta** | Derivar durações de passagens qualificadas do arquivo existente; agregar por versão/percurso, segmento, tipo de dia e faixa horária, com amostras independentes e dispersão. Combinar GTFS com mediana histórica à medida que houver amostra; aplicar fator robusto, limitado e com decaimento para tráfego recente. | Cold start retorna ao GTFS/ausência; dados futuros, duplicados ou de outra variante não entram no cálculo. `tests/observation-history.test.ts`, `tests/tracker.test.ts` e replay temporal. Não ativar nem ampliar coleta ou armazenamento por este plano sem gate operacional. | 1–3 dias de código, mais coleta |
| **5 — avaliação e promoção, após observações reais** | Acrescentar avaliador/replay e relatório em `src/server/eta/` e `docs/testing/`; ensaiar UI em `Results.tsx`, estilos e E2E. Ativar por configuração reversível somente após gate aprovado. | MAE, P90 do erro absoluto, cobertura e casos de “ônibus prometido que não passou”, por horizonte e sentido; comparação pareada com oficial, motor atual, fixo, GTFS e GPS. Chegadas observadas em campo separadas de passagens inferidas por GPS. Teste Android/leitor de tela e rollback. | 1–2 dias, mais janela de observação |

**Prazo realista para hoje:** etapas 0–2, condicionadas à aprovação e à validação da API; a etapa 3 pode produzir um protótipo verificável em *shadow mode*, não uma promoção segura. As etapas 4–5 não podem ser consideradas concluídas hoje sem histórico representativo e observações reais. As estimativas são horas de trabalho técnico, não garantia de precisão.

## Limites e riscos

- **SPTrans/F1:** consultar parada diretamente apenas em falta de ETA e com limite pequeno de alvos, TTL, coalescência e orçamento explícito por linha; não fazer uma chamada por parada ou por usuário. O navegador pode informar o ID da parada escolhida, nunca suas coordenadas. O F1 tem quota de CPU e pode dormir; estado EWMA em memória expira/recomeça após reinício. Não pressupor compartilhamento de cache com o coletor Azure Functions separado.
- **Matching e GTFS:** `codigoLinha` identifica o sentido na API, mas a seleção do pattern GTFS precisa ser inequívoca. O mesmo `stopId` pode ocorrer mais de uma vez; usar `stopSequence` e versão do snapshot. `frequencies.txt` sem `exact_times` não confirma partida.
- **Confiança visual:** rótulos textuais próximos do horário — **“Previsão SPTrans”**, **“Estimativa por percurso”**, **“Horário da programação”** — além das cores; GPS só quando associado e recente. Suspender contagem de evidência antiga, arredondar minutos e não exibir intervalos/confiança probabilística sem calibração. Preservar foco, contraste e movimento reduzido; nenhuma alteração no Penpot sem aprovação.
- **Medição:** fixar a grade de emissões antes do teste, contar indisponibilidade na cobertura e agregar por passagem/horizonte para não favorecer veículos consultados mais vezes. Separar treino, calibração e teste por períodos. Definir limiares numéricos de promoção com dados de calibração, antes de abrir o conjunto de teste; não prometer hoje uma meta de MAE sem amostra.

## Referências arquiteturais

A inspiração é arquitetural, não uma dependência nova:

- [OneBusAway Vehicle Positions — Arrival predictions](https://github.com/OneBusAway/vehicle-positions/blob/main/docs/arrival-predictions.md): calcula trechos restantes, aprende tempos de viagens concluídas e mede por replay antes de habilitar previsões.
- [TheTransitClock](https://thetransitclock.github.io/): adapta previsões a condições recentes.

Para o SPBus, começar com segmentos, mediana robusta e EWMA já disponível, sem incorporar Kalman, novos serviços ou bibliotecas antes de demonstrar ganho.

## Gate de execução

Após aprovação, registrar decisão e etapas na issue adequada, atualizar specs/ADR/AC/TC, implementar uma etapa por vez e executar:

```bash
npm run typecheck
npm run lint
npm run format:check
npm test
npm run build
npm run test:e2e
```

E2E deve ser executado quando pertinente à etapa. Esta proposta não autoriza publicação, habilitação de coleta, contratação de serviços ou promoção de previsões.
