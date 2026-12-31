# ETA-V2-01 — Investigação de cobertura oficial (#91)

**Status:** IN_PROGRESS
**Referências:** REQ-006/009/010/013, SPEC-005, ADR-0003, #91

## Objetivo

Investigar se a consulta direta a uma parada pode complementar
`/Previsao/Linha` com segurança e custo limitado. Não ativar a consulta sem
validar associação ao sentido e ao veículo, idade da referência, orçamento,
coalescência, tratamento de falha e ganho. Preservar a resposta por linha em
caso de erro ou 429.

## Dependências e limites

Etapa 0 e decisões de produto registradas na #91. Usar uma parada escolhida
sem transmitir coordenadas do usuário. Manter limites globais do cliente,
pequeno orçamento por linha, TTL e coalescência; não consultar todas as
paradas. Não persistir credenciais, cookies, payload bruto ou localização.

## Evidência pontual

Na amostra limitada do sentido 33391, o catálogo GTFS tinha 51 paradas e a
resposta por linha tinha seis paradas com veículos; foi escolhida a parada
910813, sem veículos na resposta por linha daquela consulta. `/Previsao` e
`/Previsao/Parada` responderam com estrutura `hr`/`p` e uma linha `cl` 33391,
com três veículos. Nova consulta direta encontrou uma linha correspondente,
três IDs de veículo e três horários normalizáveis, referência válida com idade
de 22 s. As consultas não foram atômicas; o resultado indica potencial ganho,
mas não prova cobertura sistemática ou identidade dos veículos entre fontes.
Uma consulta prévia ao cadastro por linha retornou lista vazia.

## Restante e critérios

- O protótipo isolado de normalização e testes sintéticos foi retirado do
  deploy incremental para manter o escopo restrito. Criar e validar o tratamento
  de ausência, sentido, duplicidade, horários e associação de veículo em
  conjunto com a política de mesclagem antes de conectar à rota HTTP.
- Definir como preservar idade própria de cada resposta direta sem renová-la
  ao fundir com a resposta por linha; não presumir timestamp global comum.
- Definir e testar orçamento pequeno por linha, cache, coalescência, resposta
  anterior em falha/429 e ausência de chamadas por parada ou por usuário.
- Verificar que a seleção do alvo não transmite coordenadas e que deduplicação
  não mistura sentidos. Só integrar após satisfazer esses critérios.
- Executar testes de servidor e os comandos de CI, registrar evidências e
  resultado na #91; sem ganho comprovado, encerrar investigação sem ativar.

## Progresso de validação

O protótipo removido passou 16 testes de servidor e typecheck/lint antes de
ser excluído do escopo do deploy incremental. Nenhuma chamada direta foi
integrada ao aplicativo.
