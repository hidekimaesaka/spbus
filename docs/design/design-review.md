# Revisão de design

Arquivo [spbus, Page 1](https://design.penpot.app/?screen=workspace&team-id=abd6e11f-0a53-80b6-8009-1e528f244652&file-id=abd6e11f-0a53-80b6-8009-1e541f48d754&page-id=abd6e11f-0a53-80b6-8009-1e541f48d755). Inventário MCP: uma página e três retângulos com preenchimento de imagem, sem componentes, cores ou tipografias cadastrados nas bibliotecas inspecionadas.

| ID | Shape ID | Dimensão raster | Conteúdo |
|---|---|---|---|
| DES-001 | 974b65d1-fe38-8045-8009-1e6ca491d6da | 941 × 1672 | Resultado mobile |
| DES-002 | 974b65d1-fe38-8045-8009-1e6d1d5b37c5 | 1672 × 941 | Resultado desktop |
| DES-003 | 974b65d1-fe38-8045-8009-1e6dddfb7e70 | 1536 × 1024 | Pesquisa, sugestões, resultado mobile |

As imagens apresentam preto, branco, cinza, texto sem serifa, separadores, trajetória vertical e destaque invertido. Dimensões CSS, famílias, contraste exato, áreas de toque, comportamento responsivo e interações não são verificáveis a partir de raster.

| Observação | Recomendação e motivo |
|---|---|
| Horário domina mobile e lista desktop | Priorizar minutos para eliminar cálculo mental |
| Código muito grande | Reduzir após seleção para deixar chegada visível |
| Ponto próximo no meio da lista mobile | Resumo no início para acesso imediato |
| Botão pesquisar concorrente com sugestões | Seleção imediata e formulário explícito para busca, sem nova etapa |
| Seta sem rótulo em DES-001/002 | Texto Voltar para clareza |
| Caixa alta e cinza pequenos | Capitalização normal e tamanho/contraste verificáveis |
| Atualizado agora distante no mobile | Aproximar do resumo |
| Busca desktop ausente | Mesmo fluxo responsivo |
| Teclado virtual/foco indefinidos | Sugestões roláveis e foco visível |
| Linha vertical induz ordem de trajeto | Usar somente com ordenação comprovada |

Estados pendentes: loading pesquisa/previsão, vazio, falha de conexão, dados antigos, ausência de parada/endereço/previsão, permissão não solicitada/negada, localização imprecisa, foco e seleção. Ver specs para cópia e comportamento. Referências preservadas sem alterações.

## Revisão aprovada — 27/12/2026

DEC-018 / #57 substitui a paleta monocromática das imagens de referência pela paleta clara do [design system](design-system.md). A aprovação do responsável foi registrada na issue. As referências DES-001/002/003 continuam orientando a estrutura e hierarquia. Os arquivos Penpot permanecem como registro da proposta anterior. Validar estados de erro, foco e seleção com contraste AA, além da sessão humana pendente em #39 para avaliar o esforço cognitivo.

## Resumo prioritário — DEC-019 / #58

O responsável solicitou ponto próximo e próxima chegada como informação principal, com demais paradas abaixo por rolagem e menor esforço cognitivo. A implementação passa a uma coluna também no desktop, mantém código/sentido compactos e recolhe distância e atualização de localização em detalhes expansíveis. A origem calculada fica junto da ETA. Penpot permanece como referência histórica; as decisões aprovadas e tokens canônicos orientam esta revisão.
