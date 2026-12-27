# Design system

Paleta clara aprovada pelo responsável em 27/12/2026, DEC-018 / issue #57. Ações azuis, resumo do ponto próximo azul-claro e falhas em vermelho escuro com rótulos explícitos. Cor complementa a hierarquia e os textos.

| Token | Valor |
|---|---|
| Fundo | #F8FAFC |
| Superfície da entrada | #FFFFFF |
| Texto principal | #0F172A |
| Texto secundário | #475569 |
| Borda | #64748B |
| Ação e foco | #1D4ED8 |
| Texto da ação principal | #FFFFFF |
| Destaque do ponto próximo e opção ativa | #EFF6FF |
| Texto do destaque | #0F172A |
| Texto secundário do destaque | #475569 |
| Falha | #B91C1C |

Foco com contorno azul de 3 px e afastamento de 5 px. Resumo e linha do ponto próximo recebem borda azul e rótulo textual. Falhas de busca, localização e previsão usam vermelho e mensagem de recuperação. Estados desabilitados usam texto secundário sobre fundo claro. Contraste deve cumprir WCAG AA nos estados padrão, selecionado e de falha.

Fonte Atkinson Hyperlegible Next, com fallback sans-serif de sistema; preferir fonte hospedada localmente se licenciada. Tamanhos iniciais em rem equivalentes a 48 px (minutos), 32 (código), 24 (título), 22 (sugestão), 18 (endereço/ação), 16 (secundário). Entrelinhas 1,5 para texto corrido. Espaçamento base 8 px; margens 16 px no mobile e 24 px desktop. Controles de pelo menos 48 × 48 CSS px. Sem sombras ou animações decorativas.

Mobile: código e destino, resumo do ponto mais próximo do sentido (rótulo de cobertura monitorada no fallback), minutos, endereço/distância, horário, atualização e demais paradas. DEC-019 / #58 adota coluna única em mobile e desktop, com largura máxima de 44rem. Código e sentido compactos, ponto próximo e próxima chegada no topo; detalhes de localização expansíveis e demais pontos abaixo por rolagem. O DOM mantém a ordem lógica. Texto longo quebra linha sem truncamento de informação essencial. Lista de paradas simples, trajetória vertical apenas se ordenada. Ações com rótulo explícito, foco em alto contraste, indicador de estado textual. Consulte [revisão](design-review.md) e [acessibilidade](accessibility.md).
