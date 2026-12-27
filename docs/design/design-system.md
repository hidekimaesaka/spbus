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

Fonte Atkinson Hyperlegible Next, distribuída com o aplicativo, com fallback sans-serif. Na configuração, oferecer Padrão, Grande e Extra grande. Tamanhos iniciais em rem equivalentes a 48 px (minutos), 32 (código), 24 (título), 22 (sugestão), 18 (endereço/ação), 16 (secundário). Entrelinhas 1,5 para texto corrido. Espaçamento base 8 px; margens 16 px no mobile e 24 px desktop. Controles de pelo menos 48 × 48 CSS px. As cenas de primeira configuração seguem a #82 e respeitam movimento reduzido.

Mobile: código e destino, resumo do ponto mais próximo do sentido (rótulo de cobertura monitorada no fallback), minutos, endereço/distância, horário, atualização e demais paradas. DEC-019 / #58 adota coluna única em mobile e desktop, com largura máxima de 44rem. Código e sentido compactos, ponto próximo e próxima chegada no topo; detalhes de localização expansíveis e demais pontos abaixo por rolagem. O DOM mantém a ordem lógica. Texto longo quebra linha sem truncamento de informação essencial. Lista de paradas com marcadores circulares e conexão vertical quando a sequência é conhecida; quando a ordem é desconhecida, os marcadores não são conectados. Ações com rótulo explícito, foco em alto contraste, indicador de estado textual. Consulte [revisão](design-review.md) e [acessibilidade](accessibility.md).

## Temas do MVP

Cobalto (padrão) usa fundo #F5F7FC, texto #17243A e ação #234BBB. Jardim usa #F3F8F4, #192D25 e #20654C. Ameixa usa #FAF6FA, #332237 e #774168. A pessoa pode alterar o tema e o tamanho depois.

## Redesign de transporte — issue #87

Interface mobile-first com hierarquia de sinalização de transporte, superfícies suaves, cantos arredondados e ícones de ônibus, ponto, itinerário e busca. A configuração tem indicador de progresso. A inicial destaca código e destino de cada favorita. O ponto mais próximo e a próxima chegada têm destaque no acompanhamento. GPS, estimativa e programação possuem indicadores textuais. Os temas Cobalto, Jardim e Ameixa, tamanhos ajustáveis e áreas de toque mínimas de 48 px permanecem disponíveis. A implementação visual substitui escolhas anteriores de tipografia e acabamento sem alterar as referências do Penpot.
