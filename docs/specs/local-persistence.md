# SPEC-006 — Configuração e persistência local

REQ-011 e REQ-013. A issue #83 implementa a primeira configuração e a inicial de favoritas. A #82 fornece as cenas de abertura e finalização.

Na primeira apresentação da jornada, inclusive em instalações existentes, perguntar nome ou apelido, apresentar os temas Cobalto, Jardim e Ameixa e os tamanhos Padrão, Grande e Extra grande, permitir adicionar linhas por código e sentido e apresentar a finalização. O usuário pode continuar sem favoritas. A última linha válida anteriormente salva é oferecida como sugestão, mediante confirmação. Após a finalização, abrir Minhas linhas, com pesquisa, acesso às previsões, remoção e inclusão de favoritas e configuração de aparência.

Guardar localmente nome, tema, tamanho, favoritas e etapa. Favoritas são identificadas por linha e sentido. Guardar separadamente se cada cena foi apresentada e exibir sua forma estática quando retomada. Respeitar movimento reduzido. A última linha segue salva em `spbus:last-line` com schemaVersion=1 para sugestão e compatibilidade, sem gravação de previsões, coordenadas ou credenciais. `spbus:use-location` permanece independente. Em armazenamento inválido ou indisponível, permitir usar o aplicativo durante a sessão.

| Critério | Comportamento |
|---|---|
| AC-06-01 | Primeira abertura apresenta a configuração. Reabertura após conclusão mostra favoritas. |
| AC-06-02 | Dados inválidos ou armazenamento indisponível não impedem pesquisa. |
| AC-06-03 | Última linha existente é sugerida e sua seleção exige confirmação. |
| AC-06-04 | Preferências, favoritas e progresso persistem, distinguindo sentidos. |
| AC-06-05 | Uma cena apresentada não anima novamente ao retomar ou reabrir. Movimento reduzido apresenta estado estático. |

TC-06 inclui `tests/client.test.tsx`, `e2e/onboarding.spec.ts` e `e2e/scenes.spec.ts`. SPEC-001/002 descrevem pesquisa e sentido. As referências DES-001 a DES-003 continuam no Penpot. Os novos layouts e temas são registrados em [plano MVP](../plano-mvp-favoritos.md).
