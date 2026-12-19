# ADR-0005 — Hospedagem
Status: Accepted (19/12/2026)

Contexto: sessão e cache em memória. Alternativas: VPS requer administração; serverless fragmenta cache; serviço gerenciado persistente reduz operação. Decisão: processo único gerenciado, HTTPS, segredos de ambiente, health check local sem chamada à SPTrans, CI e logs estruturados. Provedor/orçamento pendentes de D02, antes de contratação. Consequência: sem custos de banco/filas e sem promessa de alta disponibilidade. Avaliar memória e requisições antes de escalar.
