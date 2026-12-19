# Arquitetura

Monólito web TypeScript: React/Vite no cliente, Fastify no servidor; build servido no mesmo domínio. Módulos client, server e shared, testes separados. Sem banco, Redis, filas ou microsserviços no MVP. Ver ADR-0001.

```mermaid
flowchart LR
  U[Navegador] --> B[Fastify]
  U --> L[LocalStorage]
  U --> G[Geolocalização]
  B --> C[Cache em memória]
  B --> S[Cliente SPTrans]
  S --> O[Olho Vivo HTTPS]
```

Servidor autentica e normaliza respostas, cacheia por consulta/linha, limita volume e expõe contratos estáveis. Navegador processa distância e apresenta dados. HTTPS, segredo de ambiente e observabilidade sem tokens, cookies ou coordenadas do usuário. Hospedagem única persistente inicialmente, CI e health checks.
