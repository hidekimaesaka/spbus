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

## Validação humana pendente

A issue #39 requer leitor de tela real e participantes idosos. A execução automatizada verifica semântica, estados e contraste detectável, porém não comprova conformidade WCAG integral nem usabilidade com o público-alvo. A publicação de produção fica condicionada a esta validação ou decisão explícita do responsável sobre alteração do escopo de aceitação.

Roteiro para participantes, sem coletar nomes, localizações ou informações pessoais:

1. Encontrar a linha 175T usando parte do código, identificar e escolher o destino desejado.
2. Identificar o tempo até a chegada e distinguir número da linha, minutos e horário.
3. Encontrar ponto próximo mediante permissão voluntária; repetir sem permissão, localizando a alternativa disponível.
4. Interpretar mensagem de previsão indisponível e recuperar uma falha de consulta.
5. Reabrir e trocar a última linha selecionada.

Registrar conclusão sem ajuda (sim/não), ações ou confusões observadas, barreira, severidade e recomendação. Validar com leitor de tela real: anunciar input, expansão, opção ativa, destino, título ao selecionar, status e alterações sem anúncios repetidos. Testar leitor de tela em combinação real efetivamente disponível e anotar navegador/sistema. Bloquear release por falhas AA e registrar correção e reteste em issue.
