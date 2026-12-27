# ADR-0002 — Fontes de transporte
Status: Accepted (19/12/2026)

Contexto: Olho Vivo documenta cobertura de paradas em corredores. Alternativas: Olho Vivo simples, GTFS para ampliar catálogo com associação a validar, ETA própria exigindo modelagem e precisão comprovada. Decisão: somente Olho Vivo no MVP, indicação “Ponto monitorado mais próximo”, lista de paradas monitoradas e ausência de previsão explícita. Consequência: cobertura parcial; não inferir trajetos/ETA; investigar GTFS futuramente mediante novo escopo.

Em 19/12/2026, a complementação cadastral por GTFS foi aprovada na issue #47 e registrada no [ADR-0006](0006-gtfs-stop-catalog.md). O escopo de previsão e cobertura continua definido pelo Olho Vivo.

A DEC-015 (#28) amplia a cobertura cadastral para todas as paradas do sentido identificadas no GTFS, preservando o Olho Vivo como fonte de previsão e a cobertura monitorada como alternativa. Ver ADR-0006 e SPEC-003/004.

DEC-019 / #58 autoriza, em 27/12/2026, estimativas próprias complementares a partir de uma ETA oficial recente e sequência GTFS validada. Usar tempos programados por segmento, com último fallback fixo de 60 s/trecho, ambos identificados como calculados e limitados a cinco minutos de idade da referência. Olho Vivo conserva prioridade. Regras canônicas em SPEC-005.
