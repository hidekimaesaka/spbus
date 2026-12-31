# SPEC-009 — Feedback contextual de previsões

**Estado:** retenção de 30 dias e uso de Cosmos DB aprovados pelo responsável
na [#93](https://github.com/hidekimaesaka/spbus/issues/93); implementação local
concluída, integração/publicação pendentes. A decisão de armazenamento está em
[ADR-0008](../architecture/adr/0008-feedback-storage.md).
REQ-006/010/013/014/015, DES-001/002, SPEC-005/007. O feedback é voluntário e
não substitui medição automática, observação independente ou erro matemático.
Registro de popularidade de linhas e dashboard estão fora do escopo.

A conta Cosmos DB `spbus-feedback-hidekimsk` foi provisionada em Central US
com Free Tier, região única, consistência Session, TLS 1.2 e autenticação por
identidade. Para compatibilidade com o Free Tier, ela usa throughput
provisionado, não serverless. Ainda não há respostas armazenadas. O banco
`spbus-feedback` e o contêiner `responses` já estão provisionados, com
400 RU/s compartilhados e TTL de 30 dias. As franquias
do Free Tier são 1.000 RU/s e 25 GB; exceder
limites e tráfego entre regiões pode gerar cobrança.

## Experiência e contexto

Próximo ou após o horário originalmente apresentado, oferecer no máximo uma
solicitação por sessão, inline e sem popup: “O ônibus chegou no tempo previsto?”
com Sim e Não. Se Não, oferecer “Chegou antes”, “Chegou atrasado” e “Não
apareceu”. Após envio confirmado, substituir por agradecimento discreto; erro
de rede deve permitir recuperação sem afetar a consulta.

O contexto da previsão exibida deve ser congelado antes de qualquer atualização
posterior. Preservar, quando disponíveis, identificador da previsão, linha,
sentido, parada, veículo, instantes de consulta e previsão original, instante
da resposta, origem/método e versão do algoritmo. Programação ou informação
antiga não deve ser apresentada como previsão em tempo real. Não inferir
precisão matemática das respostas.

Na implementação atual, o candidato é uma previsão direta da SPTrans gerada há
menos de 90 segundos e com chegada entre dois minutos no passado e cinco
minutos no futuro; previsões programadas/estimadas não qualificam. A pergunta
aparece quando o horário congelado é alcançado. A chave de sessão local impede
outra solicitação na mesma aba/sessão; falha de `sessionStorage` mantém a
proteção somente enquanto a página está carregada.

## Segurança e privacidade

Sem cadastro, coordenadas de usuário, nome, IP persistido ou texto livre.
O identificador da parada e o instante de resposta podem revelar o contexto
aproximado da consulta, mesmo sem coordenadas, e exigem descrição clara na
política de privacidade. Usar validação de schema e tamanho, proteção limitada
contra spam, idempotência e acesso restrito. Sem autenticação não é possível
garantir que as respostas sejam genuínas.

O corpo da API aceita somente os campos enumerados no contrato. Um UUID
aleatório é chave de idempotência e partition key; duplicatas não sobrescrevem
o primeiro registro. O endpoint limita o corpo e aplica até cinco envios por
minuto por IP em memória; o IP não integra o documento nem os logs.

A persistência não pode bloquear a consulta de previsão. Contagem de uma
solicitação por sessão não garante unicidade entre sessões ou dispositivos.
As respostas expiram após 30 dias. O destino é uma conta Cosmos DB Free Tier
em Central US, com autenticação Microsoft Entra e acesso da aplicação limitado
ao banco de feedback. O modo provisionado compartilha 400 RU/s no banco; a
franquia Free Tier cobre até 1.000 RU/s e 25 GB. Tráfego entre regiões e
excedentes podem gerar cobrança. Não ativar coleta se as configurações de
armazenamento ou identidade estiverem ausentes.

## Critérios de aceitação

- AC-09-01 / TC-09-01: pergunta surge apenas no momento elegível, com opções
  acessíveis e no máximo uma solicitação por sessão.
- AC-09-02 / TC-09-02: resposta negativa exige uma das três alternativas; envio
  confirmado mostra agradecimento e falha permite recuperação.
- AC-09-03 / TC-09-03: atualização da API não altera o contexto da previsão
  original; origens e timestamps mantêm sua proveniência.
- AC-09-04 / TC-09-04: validação, limites e deduplicação funcionam e falhas do
  armazenamento não interrompem a jornada de consulta.
- AC-09-05 / TC-09-05: política de privacidade e retenção refletem a decisão
  aprovada; agregações futuras não são apresentadas como precisão matemática.
