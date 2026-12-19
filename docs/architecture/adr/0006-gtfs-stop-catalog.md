# ADR-0006 — Complemento cadastral GTFS
Status: Accepted (19/12/2026)

Contexto: o piloto apresentou endereço indisponível para todos os pontos da linha 175T-10. Olho Vivo retornou catálogo vazio nos sentidos 623 e 33391, mas 20 e 17 pontos nas previsões, respectivamente. A API de itinerários retornou HTTP 403. O responsável autorizou a resolução imediata em issue #47, observando a restrição de custo zero.

Alternativas: geocodificação reversa introduz requisições externas, quotas e endereços aproximados; API de itinerários estava inacessível; GTFS oficial oferece um cadastro estático com identificadores, descrição de localização e coordenadas. O download oficial HTTPS de 19/12/2026 devolveu stops.txt com 22.265 registros. A correspondência por ID e coordenadas foi comprovada para 37/37 pontos dos dois sentidos, distância máxima 0 m.

Decisão: manter Olho Vivo para previsões e seleção do conjunto de paradas monitoradas. Usar snapshot compacto dos campos stop_id, stop_name, stop_lat, stop_lon do GTFS oficial para preencher nome ausente e endereço/descrição de localização. Complementar apenas correspondência exata de ID com coordenadas válidas a até 50 m, excluindo duplicidades conflitantes. Dados cadastrais existentes do Olho Vivo têm precedência; não alterar coordenadas, horários, sentidos ou quantidade de paradas monitoradas, nem inferir logradouros a partir de coordenadas. Quando o nome e endereço são idênticos, exibir uma vez na lista.

O snapshot de 1,4 MB é versionado em data/sptrans-stops.json com hash de origem, data e URL. Atualização deliberada e gratuita: executar python3 scripts/update-stop-catalog.py, validar diff e amostra, publicar com CI. Pode usar --zip para reproduzir a importação de um arquivo oficial previamente baixado. Arquivo ausente ou inválido não impede consultas do Olho Vivo. Não há serviço adicional, chave extra nem requisições GTFS por usuário. A data do snapshot limita a atualidade cadastral; revalidar antes de atualizações.

Referência oficial: [área de desenvolvedores SPTrans](https://www.sptrans.com.br/desenvolvedores/) e [feed GTFS](https://www.sptrans.com.br/umbraco/Surface/PerfilDesenvolvedor/BaixarGTFS?memberName=sptrans).
