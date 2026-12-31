# ADR-0008 — Persistência do feedback de previsões

**Status:** Accepted
**Data:** 31/12/2026
**Issue:** [#93](https://github.com/hidekimaesaka/spbus/issues/93)

## Contexto

O feedback voluntário exige persistência validada, deduplicada e com retenção
definida. O contexto pode indicar aproximadamente a linha, parada e horário da
consulta, mesmo sem coordenadas ou conta do usuário. O feedback não substitui
a coleta autônoma do ETA Engine nem é medida de precisão matemática.

## Decisão

- Usar a conta Cosmos DB `spbus-feedback-hidekimsk`, autorizada pelo responsável
  para o piloto. Free Tier, uma região em Central US e consistência Session.
- Free Tier não é compatível com serverless; usar throughput provisionado com
  400 RU/s compartilhados no banco `spbus-feedback`.
- Gravar no contêiner `responses`, chave de partição `/id` com UUID aleatório,
  TTL padrão de 2.592.000 segundos (30 dias), aprovado pelo responsável.
- Desabilitar autenticação local por chave. O App Service usa identidade
  gerenciada e Cosmos DB Built-in Data Contributor limitado ao banco de
  feedback.
- Guardar somente resposta, motivo fechado e contexto mínimo da previsão
  SPTrans: linha/sentido, parada, veículo, previsão original e timestamps.
  Não guardar nome, coordenadas, IP persistido nem texto livre.
- Tratar a resposta como satisfação declarada, nunca como ground truth para
  validação matemática ou autônoma do ETA.

## Alternativas

- A conta serverless de outro projeto não foi alterada; não oferece Free Tier.
- Blob Storage não foi escolhido porque documentos de feedback e idempotência
  são mais diretos no Cosmos DB.
- Memória do App Service não é durável e não atende ao objetivo de persistência.

## Consequências e riscos

O Free Tier cobre até 1.000 RU/s e 25 GB por conta, mas não é teto de cobrança:
excedentes e tráfego entre regiões podem gerar custo. O App Service está em
East US e o Cosmos DB em Central US. O limite de submissões é em memória e
reduz abuso simples, mas não garante unicidade entre processos ou autenticidade
das respostas. A coleta só deve ser ativada com configuração do endpoint e
identidade; não haverá dashboard administrativo.
