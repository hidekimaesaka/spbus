# Validação da integração (I01)

Status: ensaio autenticado concluído; duração efetiva da sessão, quota, cadência exata e virada de dia ao vivo permanecem sem comprovação. O token deve ser recebido pelo ambiente de execução como SPTRANS_TOKEN; jamais persistir o valor no Git, issues, fixtures ou logs.

Amostra planejada: linhas com dois sentidos, circular, código alfanumérico, corredor e fora de corredor. Validar autenticação true/false, cookies/expiração/reautenticação, campos e tipos reais, correspondência cp entre paradas e previsões, destino tp/ts, coordenadas e endereços, ausência/ordem, relógio hr/t/ta e virada de dia. Medir cadência efetiva com consultas espaçadas; confirmar limites publicados ou com fornecedor sem teste agressivo. Registrar fixtures sanitizadas, horário de observação, discrepâncias e impacto nas specs. Se ordenação não comprovada, usar lista alfabética e título Paradas monitoradas. Se cobertura parcial, manter indicação explícita.

## Ensaio autenticado — 19 de dezembro de 2026, 02:32–02:33 BRT

Executado via HTTPS com chamadas espaçadas e chave recebida em execução. O POST sem corpo retornou HTTP 200 com booleano true; chave propositalmente inválida retornou HTTP 200 false; consulta sem sessão retornou 401. Cookie de sessão `apiCredentials`, HttpOnly, host api.olhovivo.sptrans.com.br, caminho /, sem expiração persistente. A requisição POST também foi confirmada com fetch do Node 22 usando User-Agent explícito e corpo vazio. Duração efetiva e renovação temporal da sessão não confirmadas; a aplicação coordena reautenticação após 401/403, com uma nova tentativa de consulta.

| Linha/sentido (cl) | Paradas catálogo | Paradas previsões | IDs em comum |
|---|---:|---:|---:|
| 175T-10 (623) | 0 | 20 | 0 |
| 175T-10 (33391) | 0 | 17 | 0 |
| 8000-01 (2506) | 14 | 14 | 14 |
| 8000-01 (35274) | 13 | 13 | 13 |
| 7021-10 (1989) | 0 | 0 | 0 |
| 7021-10 (34757) | 1 | 1 | 1 |
| N101-11 (2282) | 10 | 11 | 10 |
| N101-11 (35050) | 10 | 10 | 10 |
| 5015-10 (1119/33887) | 0 | 0 | 0 |

Busca por código alfanumérico, número, código com hífen e linha circular funcionou (2002-10, cl 711, lc true). Observados sl 1/2 distintos, tp/ts constantes para os dois sentidos da linha. O campo tl numérico pode ser 1, que é formatado como 01. `cp` numérico; `p` de veículo pode ser string; `ed` só no catálogo, `np` pode estar vazio nas previsões; `py/px` disponíveis nas amostras. Ordenação do catálogo e das previsões diferiu, sem garantia de sequência: lista alfabética. Preservar união por cp e campos reais de previsões, usando “Parada <id>” se nome ausente.

N102 retornou uma previsão com hr 02:33, t 02:38 e ta 05:33 UTC, consistente com America/Sao_Paulo. A diferença é cinco minutos. Muitas respostas apresentaram vs vazio, esperado no horário do ensaio. hr mudou de 02:32 para 02:33; a resolução é de minutos, a frequência exata de publicação e quota não foram confirmadas. Não houve teste agressivo de carga. A virada de dia é coberta por fixtures/teste determinístico; ainda não observada ao vivo. Limites iniciais conservadores do ADR-0003 mantidos e revisáveis conforme observabilidade real.

Conclusão: cobertura variável e incompleta, associação por cp comprovada, campos de parada nas previsões precisam ser preservados. Contrato interno passa a incluir nome e coordenadas conhecidos em cada item de predictions. A API não fornece evidência de linha removida a partir de uma resposta vazia; só descartar seleção mediante confirmação explícita. Não houve captura de valores de cookie, token ou dados privados em arquivos versionados.
