# Critérios de aceitação

Critérios funcionais canônicos estão nas seis specs e possuem IDs AC-SS-NN. Testes correspondentes utilizam TC-SS-NN.

| ID | Given | When | Then |
|---|---|---|---|
| AC-UI-01 | viewport 320 CSS px e texto 200% | consulta e resultado | conteúdo legível sem scroll horizontal |
| AC-UI-02 | teclado ou leitor de tela | pesquisar, selecionar e atualizar | foco visível, estado anunciado e operação completa |
| AC-UI-03 | teclado virtual aberto | digitar código | sugestões acessíveis por scroll e toque |
| AC-UI-04 | ponto próximo | renderizar mobile/desktop | minutos dominantes, contraste invertido e rótulo |
| AC-INT-01 | sessão expirada concorrente | consultar | uma reautenticação coalescida e recuperação limitada |
| AC-INT-02 | consultas idênticas simultâneas | cache ausente | uma consulta upstream por chave |
| AC-INT-03 | resposta inválida/timeout | consultar | erro normalizado sem token ou cookie |
| AC-OPS-01 | aplicação iniciada | health check | resposta local, sem chamada SPTrans |
| AC-OPS-02 | tráfego além do limite | consultar | 429 ou backoff controlado, logs sanitizados |
