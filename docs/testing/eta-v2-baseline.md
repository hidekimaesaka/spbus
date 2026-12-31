# ETA V2 — linha de base da etapa 0 (#91)

O código anterior à V2 usa ETA oficial por parada com prioridade; sem ela,
estima no navegador a partir de âncora oficial recente e tempos GTFS válidos,
ou 60 s/trecho quando não existem tempos válidos. Esse último comportamento
foi aprovado para remoção da escolha publicada, mas permanece comparador.
Programação aproximada é distinta de previsão em tempo real.

## Grade sintética congelada

O cenário original de `tests/arrival-estimation.test.ts` fixava emissão em
`2026-12-27T12:00:00Z`, paradas ordenadas 1, 2 e 3, veículo 100 com ETA
na parada 2 às 12:02, e alvos nas três paradas. Com GTFS `[0,90,300]`
segundos, o alvo 3 é 12:05:30; sem perfil válido, o baseline fixo fornece
12:03:00. Este valor fixo é registro histórico e não é mais executado pelo
motor modificado da branch #91. O teste atual fixa referência antiga aos cinco minutos, ausência de
referência, duplicidade de ocorrência e prioridade oficial. Não são medições
de precisão, nem substituem a grade de avaliação real por passagem e horizonte
que deve ser fixada antes da coleta de teste.

`e2e/journey.spec.ts` cobre a jornada e expiração da estimativa; os testes de
programação ficam em `tests/schedule.test.ts`. Os três testes vazios
TC-05-10/11/12 em `tests/arrival-estimation.test.ts` não são evidência de GPS,
apesar de o executor contá-los como aprovados. Avaliação futura deve distinguir
passagens inferidas por GPS de chegadas observadas em campo.

## Verificação inicial

Antes de alterações, typecheck, lint, format:check e build passaram; Vitest
informou 70 testes aprovados, incluindo os testes vazios acima; Playwright
informou 27 aprovados e um ignorado. Não houve coleta nem publicação.
