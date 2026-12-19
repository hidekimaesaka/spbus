# Instruções de trabalho — spbus

O projeto segue Spec-Driven Development. Leia o [README](README.md), o [plano aprovado](docs/plan.md), a [rastreabilidade](docs/traceability.md) e as especificações vinculadas à issue antes de implementar.

- Gerencie repositório, issues, milestones, dependências e PRs com `gh`.
- Reutilize a issue correspondente à etapa; procure duplicatas antes de criar uma issue para trabalho adicional.
- Registre o início da etapa na issue, consulte bloqueadores e mantenha a execução dentro do escopo e critérios aprovados.
- Registre descobertas, decisões, desvios e impactos relevantes na issue e atualize a spec ou ADR canônico quando necessário.
- Quando uma decisão importante depender do usuário, registre a questão e alternativas na issue, solicite a decisão e registre a resposta recebida antes de executar a parte dependente. Continue o trabalho independente permitido.
- Vincule a entrega, testes e evidências à issue; feche somente após critérios satisfeitos e integração verificada. Mantenha issues incompletas abertas.
- Use os IDs REQ, SPEC, DES, AC e TC definidos na documentação para manter rastreabilidade.
- Preserve a simplicidade, cobertura explícita e as decisões de acessibilidade. Não grave valores de SPTRANS_TOKEN, cookies ou localização do usuário no Git ou nas issues.
- Alterações nas referências do Penpot e decisões de produto significativas exigem aprovação do responsável pelo produto, conforme o plano.

O processo completo, incluindo abertura, decisões, intervenções e encerramento, está em [docs/plan.md, seção 5](docs/plan.md#5-política-de-trabalho-por-issue).
