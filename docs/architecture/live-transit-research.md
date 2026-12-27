# Pesquisa sobre previsões de ônibus em Google Maps, Moovit e SPTrans

Pesquisa realizada em 27/12/2026 para o spbus e a issue #58. Foram consultadas documentação primária, publicações técnicas e a ata municipal de 19/08/2026. Também foi inspecionado o arquivo oficial baixado em 27/12/2026, identificado pelo hash no snapshot versionado `data/sptrans-stops.json`. A pesquisa documental foi realizada por subagente e orienta a implementação da issue #58.

**A explicação mais sustentada é a combinação de fontes oficiais, modelos próprios e horários programados apresentados em uma experiência contínua.** Não foi encontrada comprovação pública de que Google ou Moovit tenham, em São Paulo, uma API privada com previsão confiável para todos os pontos. Tampouco foi encontrada uma medição que sustente cobertura ao vivo “quase sempre” para todas as linhas.

## O que os fornecedores documentam

O Google recebe dados das operadoras em GTFS estático e GTFS Realtime. O feed em tempo real complementa cadastro e programação com atualizações de viagens, posições e alertas. Isso permite aproveitar a capacidade de previsão da própria operadora, quando disponível. [Google Transit Partners](https://support.google.com/transitpartners/answer/2529130?hl=en), [Google Developers](https://developers.google.com/transit/gtfs-realtime)

Para localidades sem previsão oficial adequada, o Google publicou em 2019 um modelo que combina trânsito de automóveis, percursos, paradas e contexto geográfico/temporal. O treinamento usa trajetórias de ônibus fornecidas pelas operadoras e, adicionalmente, inferências anonimizadas de viagens. O modelo inclui efeitos de paradas, aceleração, conversões e faixas especiais, distinguindo a dinâmica do ônibus. A publicação demonstra capacidade técnica, mas não documenta o algoritmo exato ou a cobertura de cada linha paulistana em 2026. [Google Research, 27/06/2019](https://research.google/blog/predicting-bus-delays-with-machine-learning/)

O artigo BusTr, de 2020, descreve a previsão de atrasos e tempos de viagem a partir do trânsito nas vias, inclusive em sistemas sem rastreamento oficial em tempo real. Sua métrica experimental de melhora de 30% em MAPE é relativa ao baseline do estudo. Ela não comprova erro absoluto de poucos segundos nem precisão garantida em São Paulo. [BusTr, KDD 2020](https://arxiv.org/abs/2007.00882)

A equipe de tempo real do Moovit descreve duas entradas possíveis. Uma operadora pode entregar a ETA pronta, ou pode fornecer a posição geográfica do veículo, sobre a qual o Moovit calcula ETAs próprias para as próximas paradas. O relato distingue essas integrações e reconhece dificuldades de trânsito, eventos e qualidade de dados. [Entrevista técnica oficial do Moovit](https://updates.moovit.com/interview-with-real-time-team-leader/)

O produto TimePro exemplifica a segunda abordagem. A localização pode vir de um aplicativo instalado para o motorista, e o cálculo incorpora históricos de deslocamento e padrões de trânsito. Isso comprova que o fornecedor possui uma plataforma para produzir previsões próprias, mas não comprova implantação do TimePro na frota SPTrans. [Moovit TimePro](https://moovit.com/blog/timepro-real-time/)

A ajuda do Moovit também informa que combina GPS dos veículos com padrões históricos de trânsito e permite acompanhar a posição no mapa ou na sequência de paradas. A existência dessa camada explica tecnicamente como é possível oferecer ETA em um ponto que não veio pronto em uma API de previsão por parada. [Moovit, acompanhamento da linha](https://support.moovitapp.com/hc/en-us/articles/360022088519-Ver-5-36-Track-Your-Line-on-the-Map)

O crowdsourcing contribui para cadastro, qualidade e informações de uso. Uma publicação corporativa de 2017 descreve a combinação de dados públicos, dados anônimos de usuários e editores locais. Isso não estabelece que celulares de passageiros sejam o mecanismo predominante para confirmar a próxima chegada em São Paulo. [Moovit, Smart Transit Suite](https://moovit.com/blog/moovit-launches-urban-mobility-data-and-analytics-tools/)

## Por que a percepção de cobertura pode ser maior

Google Maps declara que algumas estações mostram partidas em tempo real e outras mostram a programação. Sua ajuda distingue atualizações ao vivo por cores e identifica em preto os horários sem atualização ao vivo. Uma partida exibida na tela pode continuar disponível mesmo quando falta confirmação recente do ônibus. [Ajuda do Google Maps](https://support.google.com/maps/answer/6142130?co=GENIE.Platform%3DAndroid&hl=en)

O Moovit faz distinção equivalente entre programação e previsão ao vivo. A programação pode vir da operadora, de fontes públicas e de colaboradores. A previsão em tempo real depende de dados GPS de fontes oficiais e pode variar em precisão. A existência de um horário, portanto, precisa ser interpretada junto com sua origem e atualização. [Moovit, horários estáticos e em tempo real](https://updates.moovit.com/real-time-and-static-schedules/)

Para o spbus, a implicação de produto é manter rótulos curtos, como “Ao vivo”, “Estimativa calculada” ou “Horário programado”, próximos do tempo em minutos. A legenda por cor pode complementar o texto. A escolha de sempre exibir algum número não deve transformar uma frequência planejada em confirmação de um veículo específico.

## Evidência específica de São Paulo

A SPTrans publica GTFS estático e a API Olho Vivo para monitoramento em tempo real. O guia da API documenta `/Posicao/Linha`, que retorna veículos de um sentido identificado por `codigoLinha`, com prefixo, latitude, longitude e `ta`, instante UTC da captura. `/Previsao/Linha` também inclui posição e captura dos veículos vinculados às previsões. A consulta de posições pode continuar útil onde a consulta de ETAs não oferece todos os pontos. Sua cobertura real precisa ser medida. [Área de desenvolvedores](https://www.sptrans.com.br/desenvolvedores/), [Guia Olho Vivo](https://www.sptrans.com.br/desenvolvedores/api-do-olho-vivo-guia-de-referencia/documentacao-api/)

A ata da Câmara Temática de Transporte Público de **19/08/2026** oferece três evidências relevantes. Na página impressa 4, a SPTrans afirma que Google, Moovit e outros aplicativos utilizam seus dados. Na página 15, um participante relata confusão entre partida programada e confirmada no Maps e descreve “ônibus fantasma”, incluindo suspeitas de retorno à garagem. Na página 25, a SPTrans informa que publicava GTFS estático e trabalhava para disponibilizar GTFS em tempo real. Esses últimos relatos são registros de reunião, não auditoria de precisão dos apps. A declaração de agosto também não demonstra o estado do projeto em dezembro. A pesquisa não localizou um endpoint público atual de GTFS-RT SPTrans com acesso e cobertura comprovados. [Ata oficial, 19/08/2026](https://prefeitura.sp.gov.br/documents/d/mobilidade/reuniao-da-camara-tematica-do-transporte-publico_19_08_2026-pdf)

Uma matéria de 2013 registra a integração do Moovit ao GPS da SPTrans e reproduz declaração da SPTrans sobre disponibilizar esses dados aos interessados. Serve como evidência histórica da integração, sem esclarecer arquitetura ou contratos atuais. [Mobile Time, 25/11/2013](https://www.mobiletime.com.br/noticias/25/11/2013/moovit-se-integra-ao-gps-dos-onibus-de-sao-paulo/)

## Oportunidades concretas encontradas no projeto

A implementação atual normaliza as ETAs e guarda `vehicleId` e `arrivalAt`, mas descarta as posições e o `ta` presentes em cada veículo do retorno de previsão. O projeto também ainda não usa `/Posicao/Linha`. São duas oportunidades técnicas a avaliar antes de buscar outro fornecedor. A documentação local `docs/architecture/integration-validation.md` já registra cobertura variável de `/Previsao/Linha`, inclusive catálogo vazio em alguns sentidos.

A inspeção do ZIP oficial disponível localmente confirmou `shapes.txt`, `trips.shape_id`, `stop_times.txt`, `frequencies.txt` e `calendar.txt`. Para a 175T-10, há uma viagem-modelo por sentido. O sentido Jabaquara tem 56 ocorrências de parada, duração de 124 minutos no modelo, 54 trechos com 132 segundos e um com 312 segundos. O sentido Santana tem 51 ocorrências, 111 minutos, 49 trechos com 130 segundos e um com 290 segundos. Os shapes associados têm 757 e 617 pontos, respectivamente.

Essa uniformidade é um sinal de que os tempos devem ser tratados como referência programada/modelada. O arquivo por si só não permite afirmar se foram produzidos por medição, interpolação ou outra regra interna da SPTrans. Os horários podem servir como baseline de duração relativa por segmento, depois de validação. Eles não comprovam trânsito atual. Uma simples troca automática do fallback aprovado de 60 segundos por esses tempos requer decisão de produto e verificação empírica.

`frequencies.txt` define intervalos por faixa horária e não contém `exact_times`. Pela especificação, a ausência desse campo representa serviço baseado em frequência, e os horários de `stop_times` servem para indicar deslocamentos relativos. Não se deve interpretar, por exemplo, o início de viagem-modelo às 16h como a única partida real do dia. `calendar.txt` da amostra contém serviço USD ativo todos os dias até 01/07/2027, outro aspecto a confrontar com a operação local. [Referência GTFS, frequencies e stop_times](https://gtfs.org/documentation/schedule/reference/)

O fallback de **1 minuto por trecho, com âncora válida por até 5 minutos**, já escolhido pelo responsável, funciona como uma regra provisória para cobrir lacunas de ETA. Na amostra da 175T, ele pode produzir tempos menores do que o baseline programado. Não é possível concluir o erro real sem observar chegadas. A hipótese deve entrar na validação quantitativa.

## Evolução recomendada

| Etapa | Entrega | Evidência necessária | Esforço relativo |
|---|---|---|---|
| 1 | Manter ETA oficial prioritária, fallback identificado e ponto próximo no topo | Testes de origem, idade da âncora e UX | Baixo, já em execução |
| 2 | Medir `/Posicao/Linha` nas mesmas linhas e horários da consulta de ETA | Quantidade de veículos, idade de `ta`, continuidade e correspondência de sentido | Baixo a médio |
| 3 | Preservar shapes e projetar posições no percurso | Geometria monotônica, direção, variantes, desvios, circulares e proximidade das paradas | Médio |
| 4 | ETA própria usando posição fresca + duração por trecho | Testes de calibração contra passagem observada e comparação com 60 s/trecho | Médio |
| 5 | Ajustar duração com histórico por trecho/faixa horária | Amostra suficiente e validação fora do período de treino | Médio a alto |
| 6 | Avaliar fornecedor comercial ou novo feed oficial | Cobertura demonstrada, contrato, orçamento e licença | Depende do fornecedor |

Para a etapa de posição, a proposta é usar `codigoLinha` do sentido selecionado, confrontar o percurso GTFS correspondente, projetar o veículo sobre o shape e comparar leituras sucessivas. Um ponto geograficamente próximo pode pertencer ao sentido oposto ou a uma volta anterior. O cálculo deve usar a progressão no itinerário e o instante `ta`, conservar ocorrências repetidas e rejeitar associação ambígua. A posição atual junto da geometria e de um modelo por trecho permite estimar pontos sem ETA oficial.

Para históricos, vale persistir estatísticas agregadas de deslocamento dos ônibus por trecho e faixa horária, acompanhadas de quantidade de amostras, dispersão e data de atualização. A primeira versão pode usar medianas, com fallback quando a amostra for pequena. Essa proposta não depende da localização dos usuários. O benefício deve ser demonstrado pela comparação com os baselines atuais, incluindo horários de pico e fim de operação.

A atualização do cadastro e a atualização de operação precisam de cadências próprias. A revisão bimestral sugerida pode manter um piso operacional para o catálogo, com atualização manual em alterações conhecidas. Para maior cobertura de mudanças, é razoável verificar periodicamente a versão/hash do feed, propor atualização quando houver mudança e preservar o snapshot anterior se a importação falhar. A data de vigência deve ser validada. As boas práticas GTFS recomendam disponibilizar alterações com antecedência, o que torna dois meses um intervalo potencialmente longo para capturar mudanças de itinerário. [GTFS Schedule Best Practices](https://gtfs.org/documentation/schedule/schedule-best-practices/)

Para dados operacionais, a recomendação GTFS-RT é atualizar o feed em até 30 segundos e manter posições e atualizações de viagem com idade até 90 segundos. São referências do padrão, não uma promessa de frequência do Olho Vivo. O spbus deve medir a idade real de `ta`, conservar a hora original da última evidência e evitar rejuvenescer dados apenas porque foram buscados novamente. [GTFS Realtime Best Practices](https://gtfs.org/documentation/realtime/realtime-best-practices/)

## APIs de terceiros e questões abertas

Moovit oferece APIs documentadas para chegadas de linha, de parada e feeds GTFS-RT. A documentação exige credenciais licenciadas e referência a um gerente de conta. Também impõe diretrizes de cache. Não foi encontrado preço público verificável ou garantia de cobertura para todos os pontos paulistanos. É uma opção para avaliação comercial, caso o responsável autorize essa frente. [Moovit Public Transit APIs](https://api-docs.moovit.com/api-docs/5.1/MoovitPublicTransitAPIs.html)

Google Routes API oferece itinerários de transporte e horários de chegada/partida. Isso não equivale a um feed de todos os veículos e todas as ETAs utilizadas pelo aplicativo Maps. É necessário testar o caso exato e validar custos/termos antes de adotar. A documentação de trânsito também não permite ao cliente controlar livremente a inclusão de trânsito como nos trajetos de automóvel. [Google Routes, transit route](https://developers.google.com/maps/documentation/routes/transit-route)

Continuam desconhecidos os feeds e acordos atualmente usados por cada app em São Paulo, a disponibilidade pública de eventuais novas integrações SMGO, a frequência real e completude de `/Posicao/Linha`, a qualidade dos tempos programados por linha e a precisão real do fallback de 60 segundos. A pesquisa documental não executou requisições autenticadas de posição nem medições de chegada em campo.

## Ensaio de viabilidade sugerido

Comparar, no mesmo instante, `/Previsao/Linha` e `/Posicao/Linha` em uma amostra de linhas com dois sentidos, circular, corredor e fora de corredor. Registrar somente dados operacionais necessários, sem token, cookies ou coordenadas de usuário. Contabilizar a presença de ETAs, a quantidade de veículos, a idade do GPS, mudanças de posição e a possibilidade de associar veículo, sentido e shape. Repetir em pico, entrepico e fim de operação, com cadência compatível com os limites do provedor.

Depois, coletar passagens observadas em um conjunto pequeno de paradas para comparar ETA oficial, 60 s por trecho, tempo relativo GTFS e posição mais modelo de trechos. Avaliar erro absoluto mediano, percentil 90, percentual de cobertura e casos em que a previsão desaparece ou promete um ônibus que não passa. Uma ETA oficial posterior pode ser usada como comparação auxiliar, mas não substitui a observação da chegada real. Esses resultados permitem escolher a evolução com base em benefício mensurado.

## Ensaio autenticado pontual — 27/12/2026

Após a pesquisa documental, a execução principal consultou `/Posicao/Linha` com as credenciais existentes. O sentido 623 da 175T retornou cinco veículos com coordenadas e captura de cinco a 34 segundos de idade. O sentido 33391 retornou dois veículos com captura de 25 a 44 segundos. Foram registrados apenas totais e idades agregadas, sem token, cookies ou posições de usuários. A amostra confirma disponibilidade nessa consulta e orienta o próximo ensaio por shape e progressão. Não mede cobertura contínua, erro de ETA ou presença em todas as linhas.
