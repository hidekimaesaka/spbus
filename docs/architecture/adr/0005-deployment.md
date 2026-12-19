# ADR-0005 — Hospedagem
Status: Accepted (19/12/2026)

Contexto: sessão e cache em memória. Alternativas: VPS requer administração; serverless fragmenta cache; serviço gerenciado persistente reduz operação. Decisão: processo único gerenciado, HTTPS, segredos de ambiente, health check local sem chamada à SPTrans, CI e logs estruturados. Provedor/orçamento pendentes de D02, antes de contratação. Consequência: sem custos de banco/filas e sem promessa de alta disponibilidade. Avaliar memória e requisições antes de escalar.

## DEC-011 — Piloto no Azure (19/12/2026)
O responsável autorizou exclusivamente recursos sem custo incremental, sem excluir recursos existentes, e solicitou APK para validação. O App Service Linux F1 em East US foi criado para o piloto. Não fornece Always On ou SLA e possui quota diária; a arquitetura de um único processo com sessão/cache em memória continua válida quando ativo. A produção persistente exige decisão adicional compatível com o orçamento. Consulte [deployment](../deployment.md) e issues #41/#42.
