# Relatório de validação do MVP

Data: 19/12/2026. Escopo: issues #23–#42 e comportamento integrado.

| Validação | Resultado |
|---|---|
| Vitest | 22 testes de unidade/integração, incluindo sessão, cache, timeout, health, busca, persistência, Haversine, polling, frescor e localização |
| Playwright Chromium desktop | Busca, destino, previsão, localização, persistência, negação, falha, retry, navegação por teclado e reflow |
| Playwright Chromium mobile (Pixel 7 emulado) | Mesmas jornadas, seleção por toque e viewport reduzido simulando teclado virtual |
| axe-core WCAG 2.2 A/AA (inclui 2.1) | Zero violações detectadas nos estados de busca, opções e resultados testados nos dois viewports |
| Reflow a 320 CSS px e texto em 200% | Sem scroll horizontal no resultado testado |
| Geolocalização | Negação preserva lista, sucesso mostra distância e ponto, armazenamento exclui coordenadas |
| Políticas de atualização | Teste de polling 30 s com suspensão oculta, recuperação, foco estável e suspensão de contagem após cinco minutos |
| Build Docker e saúde | Ensaio local com token em runtime, logs sanitizados e consulta real; ver [deployment](../architecture/deployment.md) |

A emulação de viewport pequeno e seleção por toque verifica comportamento de rolagem quando o espaço diminui. Não substitui validação física com teclado virtual e leitor de tela em dispositivo real.

## Reteste da revisão 60486ad — 19/12/2026

- Typecheck, lint, formatação e build aprovados; 26 testes Vitest, nove Playwright aprovados e um skip desktop intencional (teclado virtual mobile). Axe, teclado, reflow e texto a 200% passaram nos dois projetos Chromium.
- Orca 50.3 com AT-SPI2 2.60.4, Chromium desktop e Ubuntu 26.04.1: ensaio com paradas e linha simuladas. O registro de saída de voz confirmou “Número da linha”, papel de combobox editável, ambas as opções com código e destino ao usar as setas, título 175T-10 após Enter e nomes dos botões de localização e atualização. Esta amostra de TC-UI-02 comprova esses anúncios; os demais estados, uso de leitor de tela em dispositivo móvel e avaliação humana continuam pendentes.
- O responsável confirmou que a sessão com o participante idoso ainda não ocorreu e solicitou manter essa validação pendente (#39).

## Validação humana pendente

A issue #39 requer leitor de tela real e participantes idosos. A execução automatizada verifica semântica, estados e contraste detectável, porém não comprova conformidade WCAG integral nem usabilidade com o público-alvo. A publicação de produção fica condicionada a esta validação ou decisão explícita do responsável sobre alteração do escopo de aceitação.

Roteiro para participantes, sem coletar nomes, localizações ou informações pessoais:

1. Encontrar a linha 175T usando parte do código, identificar e escolher o destino desejado.
2. Identificar o tempo até a chegada e distinguir número da linha, minutos e horário.
3. Encontrar ponto próximo mediante permissão voluntária; repetir sem permissão, localizando a alternativa disponível.
4. Interpretar mensagem de previsão indisponível e recuperar uma falha de consulta.
5. Reabrir e trocar a última linha selecionada.

Registrar conclusão sem ajuda (sim/não), ações ou confusões observadas, barreira, severidade e recomendação. Validar com leitor de tela real: anunciar input, expansão, opção ativa, destino, título ao selecionar, status e alterações sem anúncios repetidos. Testar leitor de tela em combinação real efetivamente disponível e anotar navegador/sistema. Bloquear release por falhas AA e registrar correção e reteste em issue.

## Revisão de UX — 27/12/2026

#56 / PR #59 corrige a visibilidade das sugestões com viewport reduzido. #57 / DEC-018 aplica paleta clara, ações azuis, destaque azul-claro do ponto próximo, foco azul e falhas vermelho-escuro. A suíte local passou com 28 Vitest, 11 Playwright e um skip desktop intencional. Typecheck, lint, formatação e build passaram. Axe inclui busca, opções, opção ativa, resultados, destaque do ponto e falhas de busca/localização em desktop e mobile. Reflow, texto 200%, teclado, restauração e seleção por toque passaram. Inspeção visual da pesquisa mobile com os dois sentidos confirmou rótulos legíveis e ação azul.

A avaliação do esforço cognitivo após a mudança e a confirmação em Android físico com teclado virtual real permanecem na #39. A emulação e a aprovação da paleta não constituem essa avaliação humana.

## Estimativas complementares — 27/12/2026

DEC-019 / #58 acrescenta referência GTFS por segmento e fallback de 60 s/trecho, com expiração de referência aos cinco minutos. Unidade e integração cobrem origem/prioridade, idade, horários passados, perfis ausentes/inválidos, snapshots legados e ocorrências circulares ambíguas. Importador é testado com ZIPs sintéticos e preserva sequência, perfis temporais e fallback de dados ausentes. E2E cobre resumo próximo antes da lista, cálculo a partir de uma âncora, resposta vazia, expiração e retorno da ETA oficial, com axe nos dois viewports. Inspeção visual mobile com dados simulados confirmou nome, minutos, horário e origem visíveis no primeiro resumo e detalhes expansíveis abaixo.

A pesquisa sobre Google Maps/Moovit e o ensaio pontual autenticado de posições estão em architecture/live-transit-research.md. Não foi medida precisão de chegada em campo. A validação humana e calibração permanecem no acompanhamento da #39 e nas limitações de SPEC-005.
