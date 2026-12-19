# Integrações

Fonte oficial: [Olho Vivo v2.1](https://www.sptrans.com.br/desenvolvedores/api-do-olho-vivo-guia-de-referencia/documentacao-api/). Base https://api.olhovivo.sptrans.com.br/v2.1.

| Endpoint | Parâmetros/dados |
|---|---|
| POST /Login/Autenticar | token; booleano |
| GET /Linha/Buscar | termosBusca; cl, lt, tl, sl, tp, ts, lc |
| GET /Linha/BuscarLinhaSentido | termosBusca, sentido |
| GET /Parada/Buscar | termosBusca |
| GET /Parada/BuscarParadasPorLinha | codigoLinha; cp, np, ed, py, px |
| GET /Parada/BuscarParadasPorCorredor | codigoCorredor |
| GET /Previsao/Linha | codigoLinha; hr, ps, cp, vs, p, t, ta |
| GET /Previsao | codigoParada, codigoLinha |
| GET /Previsao/Parada | codigoParada |
| GET /Posicao | frota |
| GET /Posicao/Linha | codigoLinha |
| GET /Posicao/Garagem | codigoEmpresa, codigoLinha opcional |

MVP usa autenticação, busca, paradas por linha e previsões por linha. Corredores, empresas, velocidade e posições são capacidades adicionais da documentação; posição GPS não equivale a ETA. Paradas documentadas limitadas a corredores; previsões podem faltar. Endereços e coordenadas podem faltar. Ordem não garantida documentalmente. hr é referência de geração e ta é captura da posição do veículo. Frequência/quota e sessão precisam de validação prática. GTFS e [API de itinerários](https://itinerariosapi.sptrans.com.br/) são candidatos posteriores. Nenhuma chave adicional necessária para o escopo aprovado.
