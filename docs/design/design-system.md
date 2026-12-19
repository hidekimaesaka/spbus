# Design system

| Token | Valor |
|---|---|
| Fundo | #000000 |
| Texto principal | #FFFFFF |
| Texto secundário | #B3B3B3 |
| Borda | #808080 |
| Destaque | #FFFFFF |
| Texto destaque | #000000 |
| Texto secundário no destaque | #4D4D4D |

Fonte Atkinson Hyperlegible Next, com fallback sans-serif de sistema; preferir fonte hospedada localmente se licenciada. Tamanhos iniciais em rem equivalentes a 48 px (minutos), 32 (código), 24 (título), 22 (sugestão), 18 (endereço/ação), 16 (secundário). Entrelinhas 1,5 para texto corrido. Espaçamento base 8 px; margens 16 px no mobile e 24 px desktop. Controles de pelo menos 48 × 48 CSS px. Sem sombras ou animações decorativas.

Mobile: código e destino, resumo do ponto mais próximo do sentido (rótulo de cobertura monitorada no fallback), minutos, endereço/distância, horário, atualização e demais paradas. Desktop a partir de 768 CSS px quando conteúdo couber: resumo à esquerda e lista à direita; quebrar em coluna única quando necessário. O DOM mantém a ordem lógica. Texto longo quebra linha sem truncamento de informação essencial. Lista de paradas simples, trajetória vertical apenas se ordenada. Ações com rótulo explícito, foco em alto contraste, indicador de estado textual. Consulte [revisão](design-review.md) e [acessibilidade](accessibility.md).
