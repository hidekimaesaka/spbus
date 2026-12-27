# Plano proposto — Primeira abertura e favoritos do SP Bus

Plano aprovado para execução pelo responsável pelo produto. O objetivo é reduzir o tempo entre abrir o app e consultar o ônibus de uso habitual. Direção visual definida pelo responsável: minimalismo, baixo esforço cognitivo, informações diretas e sofisticação. Os temas aprovados são Cobalto (padrão), Jardim e Ameixa. A fonte inicialmente escolhida foi Roboto Mono, substituída por Atkinson Hyperlegible Next no redesign da #87. Na abertura, um ônibus chega ao ponto e revela o agradecimento. Na finalização, o logo hidekimsk aparece suavemente. Na inicial, a saudação pelo nome é discreta e as linhas e seus destinos recebem destaque.

| Ordem | Entrega | Critério para avançar |
| --- | --- | --- |
| 1 | Enxugar o trabalho ativo. Propor adiar a avaliação formal da #39 e a avaliação operacional extensa da #42. Revisar suas dependências, README, plano e rastreabilidade. As antigas #62–#67 e #77 já foram consolidadas na #80. | Roadmap identifica as etapas desta versão e as adiadas. Exclusões permanentes são decididas individualmente após revisar histórico e vínculos. |
| 2 | Aplicar as paletas da [prévia dos temas](design/previa-temas-mvp.html) e mostrar o efeito de Padrão, Grande e Extra grande sobre uma linha e seu destino. Aprovar esboços e eventual revisão das referências Penpot. | Dono do produto aprova uma composição de boas-vindas e uma de favoritos, incluindo a maior fonte. |
| 3A | Criar as duas animações na [issue #82](https://github.com/hidekimaesaka/spbus/issues/82). O modelo responsável pode preparar a prévia isolada enquanto a equipe trabalha no fluxo. | Cenas aprovadas com logo oficial, alternativa estática e integração que permite continuar imediatamente. |
| 3B | Implementar a jornada web. Boas-vindas com agradecimento pelos testes antecipados e nome ou apelido → tema e tamanho da fonte → adicionar linhas pela busca com escolha de sentido ou continuar sem favoritas → finalização com logo hidekimsk → Minhas linhas. | Configuração pode ser retomada. Nome, preferências, favoritas, progresso e cenas já exibidas ficam no aparelho. |
| 4 | Fazer de Minhas linhas a entrada recorrente. Mostrar código e destino e abrir as previsões com um toque. Oferecer pesquisa, adição e remoção de favoritas, estado vazio e ajuste posterior de aparência. | Ida e volta da mesma linha são distinguíveis. Preferências e favoritas continuam disponíveis ao reabrir. |
| 5 | Integrar e publicar a interface no piloto web servido pela WebView. Rodar o build e verificar a jornada essencial com dados de exemplo. | Primeira abertura, retomada, reabertura, fonte grande e movimento reduzido funcionam. A consulta existente continua acessível. |
| 6 | Reutilizar a [issue #49](https://github.com/hidekimaesaka/spbus/issues/49) para distribuição Android. Conferir no Play Console a situação da conta e da faixa de testes, preparar o pacote e a ficha da loja, cumprir exigências aplicáveis e acompanhar a revisão. | Testers recebem a versão no canal previsto. A publicação pública é registrada quando confirmada pela loja. |

## Primeira abertura e instalações existentes

O marco é a primeira apresentação da nova jornada naquela instalação, inclusive para quem já usa o APK e volta a carregar a aplicação publicada no Azure. Proposta de migração: aproveitar a chave existente de última linha como sugestão com o sentido correto e deixar o tester confirmar. Quem concluir passa a abrir a inicial de favoritas. Registrar a exibição de cada cena separadamente da conclusão do fluxo. Preservar esses registros entre versões. Com armazenamento indisponível, permitir continuar a consulta e manter o progresso da sessão.

## Organização da implementação

Na aprovação, atualizar [SPEC-006](specs/local-persistence.md) e REQ-011, que hoje preveem abertura direta da última linha, compatibilizar AC-06-01 e TC-06-01 e vincular os novos critérios à rastreabilidade. Reaproveitar SPEC-001 e SPEC-002 para pesquisa e sentido, e REQ-014/015 para responsividade e acessibilidade. A jornada principal controla o estado em src/client; a #82 entrega as cenas isoladas. A cena final usa o [SVG oficial preto](design/assets/hidekimsk-preto.svg) sobre os fundos claros dos três temas.

## Acompanhamento

A jornada foi implementada e publicada no piloto pela [issue #83](https://github.com/hidekimaesaka/spbus/issues/83). A criação das animações segue em paralelo na #82. As issues #39 e #42 continuam abertas e suas avaliações amplas ficam fora do caminho crítico desta etapa.
