# ADR-0004 — Localização
Status: Accepted (19/12/2026)

Contexto: ponto próximo necessita coordenadas. Alternativas: servidor recebe localização ou cliente calcula localmente; roteamento a pé exigiria fonte adicional. Decisão: geolocalização contextual nativa e Haversine em memória no navegador, distância em linha reta. Sem transmissão ou persistência de coordenadas do usuário. Consequência: distância aproximada, permissão opcional, tratamento de precisão e ausência.
