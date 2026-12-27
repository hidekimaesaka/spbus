# Fluxo de dados

Contratos internos propostos para implementação, em JSON:

| Rota | Resposta de sucesso |
|---|---|
| GET /api/lines?query=175 | { lines: [{ id, code, direction, destination, circular }] } |
| GET /api/lines/:lineId/stops?code=175T-10&destination=Metrô+Jabaquara | { stops: [{ id, name, address, latitude, longitude }], coverage: "scheduled" ou "monitored", circular (opcional), order: "unknown" ou "itinerary", sequence (opcional), travelSeconds (opcional) } |
| GET /api/lines/:lineId/predictions | { generatedAt, fetchedAt, stale, predictions: [{ stopId, name, address (opcional), latitude, longitude, arrivals: [{ vehicleId, arrivalAt }] }] } |

IDs são strings canônicas; lineId representa cl por sentido; endereço e coordenadas opcionais são null quando ausentes. Datas ISO 8601 com offset/UTC; generatedAt null se não resolvível. Resposta vazia válida é array vazio. Erros: HTTP 400 entrada inválida, 404 linha inexistente comprovadamente, 429 limite local, 502 resposta inválida externa, 503 indisponibilidade, 504 timeout; envelope { error: { code, message } }. Não retornar payload cru, token ou cookie.

Busca → cache de consulta → Olho Vivo → normalização → opções. Seleção → paradas e previsões em paralelo → associação por identificador → renderização. Geolocalização fica no dispositivo. Polling apenas previsões; metadados estáticos ficam em cache. Dados antigos carregam marca temporal; não substituir sucesso anterior por resposta de erro.

Amostras de I01 comprovaram que as previsões podem conter paradas ausentes do catálogo e nomes vazios. Preservar nome e coordenadas, usar “Parada <id>” quando nome ausente e endereço null. Ver [validação](integration-validation.md).

O catálogo GTFS versionado enriquece endereços ausentes nas respostas de paradas e previsões conforme [ADR-0006](adr/0006-gtfs-stop-catalog.md). O contrato adicional address é opcional em previsões, compatível com respostas anteriores.

`sequence` preserva ocorrências na ordem do itinerário e `travelSeconds` contém segundos acumulados desde a primeira parada, quando comprovados pelo GTFS. Estimativas calculadas e a última referência de previsão ficam em memória no navegador da consulta ativa; não alteram o contrato Olho Vivo. A idade original da referência governa expiração conforme SPEC-005.
