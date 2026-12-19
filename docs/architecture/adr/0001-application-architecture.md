# ADR-0001 — Arquitetura da aplicação
Status: Accepted (19/12/2026)

Contexto: projeto novo, interface responsiva e sessão externa. Alternativas: Next.js integra frontend/backend com abstrações adicionais; FastAPI exige dois ecossistemas; React/Vite + Fastify permite controle explícito com uma linguagem. Decisão: último, TypeScript, único repositório e processo de produção. Consequências: configurar build e contratos; baixo custo operacional, cache local, possibilidade de escalar depois com evidência.
