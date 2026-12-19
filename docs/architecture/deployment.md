# Deployment e operação

## Status

O responsável pelo produto autorizou Azure com custo incremental zero e sem excluir recursos existentes, e solicitou APK para validação com seu avô. O ambiente de piloto usa Azure App Service Linux F1, sem Always On ou SLA. A hospedagem persistente de produção originalmente desejada continua condicionada à autorização de um plano compatível. Não foram contratados recursos pagos.

## Avaliação de hospedagem (19/12/2026)

| Opção | Custo de referência | Consideração |
|---|---|---|
| Azure App Service F1 | US$ 0 | 60 minutos de CPU/dia, franquia e suspensão por quota, TLS padrão, adequado a piloto; sem Always On |
| Render Hobby, web service 0,5 CPU/512 MB | US$ 7/mês, antes de excedentes | Processo ativo continuamente, TLS gerenciado, health checks, rollback |
| Render Free | US$ 0 dentro da franquia | Dorme após 15 minutos de inatividade, partida pode demorar cerca de um minuto, inadequado para objetivo de resposta imediata em produção |
| Máquina existente com Docker | Custo marginal depende do ambiente | Exige HTTPS, disponibilidade e administração pelo responsável |
| Railway Hobby | Mínimo US$ 5/mês, consumo variável | Avaliar orçamento, região, limites e persistência |

Referências oficiais: [Render pricing](https://render.com/pricing), [Free services](https://render.com/docs/free), [Railway billing](https://docs.railway.com/pricing/understanding-your-bill). Valores sujeitos a alteração, impostos e tráfego. O dimensionamento inicial é compatível com o smoke local (33 MiB de memória em container limitado a 512 MiB); isso não comprova capacidade para tráfego simultâneo real.

Decisão do responsável: Azure gratuito para o piloto. F1 foi criado na região East US; Brazil South está bloqueada por política da assinatura e Central US não tem quota F1. Nenhum recurso existente foi modificado ou excluído. Fontes adicionais: [preço Linux](https://azure.microsoft.com/en-us/pricing/details/app-service/linux/), [quotas](https://learn.microsoft.com/en-us/azure/app-service/web-sites-monitor).

## Build e execução

O Dockerfile usa Node 22, multi-stage, dependências de produção no runtime e usuário sem privilégios. O contexto exclui arquivos .env, Git e builds locais. O token é injetado exclusivamente em runtime; a imagem não precisa dele na compilação.

```bash
npm ci
npm run typecheck
npm run lint
npm run format:check
npm test
npx playwright install chromium
npm run test:e2e
npm run build

docker build -t spbus:release .
docker run --rm --env-file .env -p 127.0.0.1:3001:3001 spbus:release
```

O serviço atende HTTP internamente. Para publicação, o proxy do provedor deve terminar TLS e redirecionar HTTP para HTTPS. A geolocalização exige origem segura (HTTPS ou localhost). A aplicação define CSP, Permissions-Policy de geolocalização, nosniff e referrer-policy; respostas da API usam no-store. A configuração contém somente nomes de segredos.

### Azure App Service (piloto autorizado)

| Recurso | Valor |
|---|---|
| Resource group | spbus |
| App Service plan | spbus-f1, Linux, SKU F1/Free, East US |
| Web app | spbus-hidekimsk |
| Runtime | Node 22 LTS |
| Origem | https://spbus-hidekimsk.azurewebsites.net |
| Startup | node dist/server/server/index.js |
| TLS | HTTPS only, mínimo TLS 1.2 |
| FTP | Desabilitado |
| Always On | Desabilitado (F1) |

O serviço recebe o segredo SPTRANS_TOKEN via Application Settings e usa WEBSITE_RUN_FROM_PACKAGE=1, SCM_DO_BUILD_DURING_DEPLOYMENT=false e NODE_ENV=production. O pacote contém somente build client/server, package.json, lockfile e dependências de produção. Não contém .env, assinatura Android ou credenciais.

Para empacotar e publicar a partir de uma revisão aprovada:

```bash
scripts/package-azure.sh
az webapp deploy -g spbus -n spbus-hidekimsk --type zip --clean false --src-path dist/releases/spbus-<commit>.zip
```

O Azure monta o ZIP em leitura apenas. Guardar a versão anterior e seu checksum para recuperação; redeploy de pacote conhecido restaura a versão sem excluir recursos. Usar a origem HTTPS padrão sem domínio/certificado pago. O endpoint /health continua disponível para verificação manual, sem configurar serviços externos de monitoramento. Não habilitar Always On, Application Insights, planos pagos ou recursos com potencial de cobrança sem autorização específica.

Referências: [Run from package](https://learn.microsoft.com/en-us/azure/app-service/deploy-run-package), [ZIP deployment](https://learn.microsoft.com/en-us/azure/app-service/deploy-zip), [configuração App Service](https://learn.microsoft.com/azure/app-service/configure-common).

### Proteção e observabilidade

- Token e cookie de sessão nunca integram o build, logs ou contratos internos.
- Logs estruturados: http_response (rota modelada, código, duração), cache_access (nome e hit/miss/coalesced/fallback), upstream_success/upstream_error (operação, duração ou classe do erro), request_error (código e status). Sem URL completa, parâmetros de pesquisa, coordenadas, cabeçalhos ou erro bruto.
- /health responde localmente, sem chamadas à SPTrans.
- TRUST_PROXY é opcional e deve conter somente IPs ou CIDRs de proxies confiáveis comprovados. Sem configuração, o IP de conexão direta limita as chamadas conservadoramente. Validar IP de cliente com o provedor antes de escalar; não confiar em cabeçalhos arbitrários.
- SIGTERM/SIGINT fecham o servidor de forma graciosa.
- Acompanhar duração/erros upstream, cache hit/fallback, respostas 429, uso de memória e custos. Não deduzir quota SPTrans por teste agressivo.

## Release e rollback

1. Confirmar CI verde, aprovação de publicação e resultados de QA. Identificar o commit exato.
2. Criar a imagem com tag imutável associada ao commit e registrar a imagem/versão anterior.
3. Validar /health e jornada em ambiente de ensaio; publicar o commit aprovado somente após verificar configuração de segredo e TLS.
4. Verificar saúde, dados reais, latência, cache e consumo. Se falhar, interromper a promoção e restaurar a última imagem funcional. No Azure, publicar novamente o ZIP imutável anterior com az webapp deploy e validar /health e jornada; preservar recursos.
5. Registrar incidente e decisão na issue #42, com commit, status, resultado e versão retomada.

Não há migrações ou banco no MVP. Um restart perde sessão e cache, que serão recriados.

## Evidências de ensaio local — 19/12/2026

Docker usado localmente com limite de 0,5 CPU e 512 MiB. Runtime UID 1000. Medidas pontuais, sem teste de carga:

| Consulta real | HTTP | Tempo aproximado | Resultado |
|---|---:|---:|---|
| /health | 200 | 5 ms | status ok |
| / | 200 | 4 ms | HTML |
| /api/lines?query=175T | 200 | 139 ms | 2 sentidos |
| Repetição da busca | 200 | 1 ms | 2 sentidos, cache hit |
| /api/lines/623/stops | 200 | 24 ms | 0 paradas no catálogo |
| /api/lines/623/predictions | 200 | 31 ms | 20 paradas previstas, hr 02:51, stale false |

Memória observada 33,01 MiB / 512 MiB, CPU 0,04% na amostra. Logs continham eventos de cache, upstream e HTTP; verificação de ausência de token e cookie passou. O container de ensaio foi encerrado. Este ensaio local não equivale a uma validação de produção. Uma versão anterior funcional de produção ainda não existe, portanto rollback efetivo na hospedagem permanece a verificar no primeiro release subsequente.

## Evidências do piloto Azure — 19/12/2026

Deploy ZIP concluído no Azure a partir do commit `88ffa7713b24757a8537046c6277391fe283a725` (PR #46), deployment status ID `5e0bc0dc-4d89-48ab-9ee4-fab8ef4d1f39`. O estado do web app é Running/Normal, HTTPS only. HTTP redireciona 301 para HTTPS. O SKU após deploy foi confirmado novamente como F1/Free, capacidade 1; o grupo spbus possui apenas o plano e o app novo.

| Consulta HTTPS real | HTTP | Latência pontual | Resultado |
|---|---:|---:|---|
| /health | 200 | 382 ms | status ok |
| / | 200 | 380 ms | HTML |
| /api/lines?query=175T | 200 | 3.501 ms | 2 sentidos |
| Repetição da busca | 200 | 429 ms | 2 sentidos |
| /api/lines/623/stops | 200 | 600 ms | 0 paradas no catálogo |
| /api/lines/623/predictions | 200 | 613 ms | 20 paradas, hr 03:02 BRT, stale false |

Smoke no Chromium mobile emulado acessando a origem HTTPS real: busca 175T, seleção do destino Jabaquara, lista carregada, localização emulada no ponto e destaque “Ponto monitorado mais próximo”, distância menor que 10 m, sem overflow horizontal. Não houve previsão de veículo naquele horário; estado Sem previsão no momento apresentado. O APK assinado foi publicado na [release v0.1.0-pilot](https://github.com/hidekimaesaka/spbus/releases/tag/v0.1.0-pilot). A validação em telefone físico e com participante depende da sessão de teste do responsável.

## Checklist para #42

- [ ] Participantes idosos e leitor de tela real validados na issue #39 ou revisão explícita do escopo pelo responsável.
- [x] Endpoint Azure HTTPS público e release identificado, no SKU F1 aprovado.
- [x] Smoke da jornada e da API usando dados reais, viewport mobile emulado, testes desktop com fixtures.
- [x] Saúde, latência, frescor e cache amostrados e SKU F1 Free confirmado; falhas exercitadas localmente. Sem teste agressivo de quota.
- [x] Ensaio de recuperação das versões do piloto no Azure F1, com retorno à versão atual. A validação de produção permanece condicionada ao gate.

## Reteste operacional e recuperação do piloto — 19/12/2026

Revisão 60486ad (PR #48), deployment original 398265f5-b8de-463f-b462-b285e6079e0d; Azure Running, HTTPS only e plano F1 Free, capacidade 1. HTTP redirecionou 301 para HTTPS. Amostra da API:

| Consulta | HTTP | Latência | Resultado |
|---|---|---|---|
| /health | 200 | 488 ms | status ok |
| /api/lines?query=175T | 200 | 1.876 ms | 2 sentidos |
| Repetição | 200 | 121 ms | 2 sentidos |
| /api/lines/623/stops | 200 | 282 ms | catálogo Olho Vivo vazio |
| /api/lines/623/predictions | 200 | 422 ms | 20 paradas, 20 endereços, stale false |
| Repetição | 200 | 122 ms | mesmo horário de geração, stale false |

Azure Monitor retornou, nos três intervalos horários iniciados às 07:00–09:00 UTC, 39 requisições no total, 7,664 segundos de CPU e médias de memória entre 69,6 e 70,9 MiB. Amostra de baixo tráfego; os limites de taxa/timeout foram verificados via Vitest (TC-OPS-01/02), sem carga agressiva no piloto. O SKU gratuito foi confirmado; não foi realizada apuração de faturamento.

Os dois ZIPs locais (`88ffa77` e `60486ad`) passaram a verificação SHA-256. O rollback para `88ffa77` concluiu com deployment 73a15948-d61d-4bf7-9e85-8ac19e80c38e; health, busca e previsões responderam 200, 20 paradas sem endereços GTFS, confirmando a versão anterior. O retorno imediato a `60486ad` concluiu com deployment d607a003-5674-4956-9615-9910d9e0d7db ativo; health, busca e previsões voltaram a responder 200, com 20/20 endereços e stale false. O piloto foi restaurado com sucesso e nenhum recurso adicional foi contratado. #42 permanece dependente da validação #39 e da decisão de hospedagem persistente.
