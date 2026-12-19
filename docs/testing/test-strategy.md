# Estratégia de testes

Vitest para unidades, Fastify Inject para integração com upstream simulado, Playwright para jornada mobile/desktop, axe-core para verificações de acessibilidade. Fixtures sanitizadas abrangendo tipos inconsistentes, respostas vazias, linhas circulares, ordem ausente, virada de dia, cookies e falhas. CI executa sem token real. Ensaios autenticados manuais com segredo de ambiente.

Cobrir timeout, retry, cache/deduplicação concorrente, recuperação, atualização antiga, zoom/reflow, teclado virtual, leitor de tela, foco e toque. Validação manual com pessoas idosas: localizar próxima chegada, selecionar destino, entender falta de previsão e recuperar erro, registrar sucesso sem assistência e problemas. WCAG AA requer revisão manual além de axe.

DoD: critérios testáveis satisfeitos, testes associados passam, CI verde, documentação coerente e PR vinculado à issue.
