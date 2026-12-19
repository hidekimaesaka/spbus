# ADR-0004 — Localização
Status: Accepted (19/12/2026)

Contexto: ponto próximo necessita coordenadas. Alternativas: servidor recebe localização ou cliente calcula localmente; roteamento a pé exigiria fonte adicional. Decisão: geolocalização contextual nativa e Haversine em memória no navegador, distância em linha reta. Sem transmissão ou persistência de coordenadas do usuário. Consequência: distância aproximada, permissão opcional, tratamento de precisão e ausência.

## DEC-016 — Reutilização de localização (#26)

Em 19/12/2026 o responsável solicitou uma única autorização para evitar repetir a ação a cada pesquisa. A posição obtida é compartilhada no estado da aplicação entre seleções. A preferência booleana de uso é registrada somente após sucesso, permitindo solicitar posição atual uma vez ao reabrir a consulta. Coordenadas e precisão continuam exclusivamente em memória. Uma falha remove a preferência e mantém recuperação voluntária; a atualização manual solicita uma posição nova. Permissões e eventuais novas solicitações do navegador/sistema continuam sob controle do dispositivo.
