# ADR-0006 — Complemento cadastral GTFS
Status: Accepted (19/12/2026)

Contexto: o piloto apresentou endereço indisponível para todos os pontos da linha 175T-10. Olho Vivo retornou catálogo vazio nos sentidos 623 e 33391, mas 20 e 17 pontos nas previsões, respectivamente. A API de itinerários retornou HTTP 403. O responsável autorizou a resolução imediata em issue #47, observando a restrição de custo zero.

Alternativas: geocodificação reversa introduz requisições externas, quotas e endereços aproximados; API de itinerários estava inacessível; GTFS oficial oferece um cadastro estático com identificadores, descrição de localização e coordenadas. O download oficial HTTPS de 19/12/2026 devolveu stops.txt com 22.265 registros. A correspondência por ID e coordenadas foi comprovada para 37/37 pontos dos dois sentidos, distância máxima 0 m.

Decisão: manter Olho Vivo para previsões e seleção do conjunto de paradas monitoradas. Usar snapshot compacto dos campos stop_id, stop_name, stop_lat, stop_lon do GTFS oficial para preencher nome ausente e endereço/descrição de localização. Complementar apenas correspondência exata de ID com coordenadas válidas a até 50 m, excluindo duplicidades conflitantes. Dados cadastrais existentes do Olho Vivo têm precedência; não alterar coordenadas, horários, sentidos ou quantidade de paradas monitoradas, nem inferir logradouros a partir de coordenadas. Quando o nome e endereço são idênticos, exibir uma vez na lista.

O snapshot de 1,4 MB é versionado em data/sptrans-stops.json com hash de origem, data e URL. Atualização deliberada e gratuita: executar python3 scripts/update-stop-catalog.py, validar diff e amostra, publicar com CI. Pode usar --zip para reproduzir a importação de um arquivo oficial previamente baixado. Arquivo ausente ou inválido não impede consultas do Olho Vivo. Não há serviço adicional, chave extra nem requisições GTFS por usuário. A data do snapshot limita a atualidade cadastral; revalidar antes de atualizações.

Referência oficial: [área de desenvolvedores SPTrans](https://www.sptrans.com.br/desenvolvedores/) e [feed GTFS](https://www.sptrans.com.br/umbraco/Surface/PerfilDesenvolvedor/BaixarGTFS?memberName=sptrans).

## DEC-015 — Cobertura de paradas físicas (#28)

Em 19/12/2026 o responsável confirmou que o destaque deve identificar a parada física mais próxima que atende à linha e ao sentido escolhidos, mesmo sem previsão. A amostra 175T-10 Jabaquara tinha 57 paradas GTFS e 20 Olho Vivo; Santana tinha 51 e 17, respectivamente. Todos os IDs monitorados da amostra pertencem ao cadastro do sentido. Esta decisão amplia o conjunto de candidatos anteriormente limitado na DEC-014.

O snapshot inclui as associações de trips.txt e stop_times.txt, agrupadas por código, sentido GTFS e destino. O servidor identifica o conjunto pelo código exato e destino normalizado (caixa, acentos e pontuação), exclui correspondências ambíguas ou incompletas e preserva a alternativa monitorada com aviso explícito. Previsões permanecem exclusivamente Olho Vivo; uma parada cadastrada sem ETA continua elegível. A união com previsões usa o ID da parada. Cada solicitação voluntária de localização solicita uma posição atual (maximumAge 0), mantida somente em memória no navegador.

### Linhas circulares (#28)

A 2030-10 apresentou uma única viagem GTFS com 42 ocorrências de parada, 41 IDs únicos e retorno à primeira parada; routes.txt identifica Lauzane Paulista e Metrô Santana como extremos. Olho Vivo oferece ambos os destinos como opções circulares, mas catálogo e previsões vazios. O importador identifica um itinerário fechado quando existe um único grupo de código/sentido/destino e todas as viagens do grupo terminam no mesmo ID em que começam. Quando o destino GTFS coincide com um dos dois extremos de routes.txt, a outra denominação é associada ao mesmo itinerário completo. A interface informa explicitamente o itinerário circular completo. Não se infere uma segunda direção em trajetos não fechados. A seleção de ETA continua vinculada ao identificador Olho Vivo selecionado.
