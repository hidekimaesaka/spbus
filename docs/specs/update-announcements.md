# SPEC-008 — Comunicados de atualização

**Comunicado ativo aprovado pelo responsável em 31/12/2026:** ID
`feedback-2026-12-31`, título “Atualização do SPBus” e mensagem “Agora você
pode avaliar as previsões de chegada. O feedback é opcional e é apagado após
30 dias. Consulte a política de privacidade para saber mais.” Nova mensagem
usa ID novo e requer revisão antes de ser habilitada.

REQ-011/013/014/015, DES-001/002, issue #93. A configuração local versionada
define um comunicado opcional com identificador, ativação, título e mensagem;
nenhuma requisição extra é necessária. Comunicação ausente, desativada ou
inválida não altera a inicialização.

Após a configuração inicial, ao entrar em Minhas linhas, apresentar o
comunicado habilitado que ainda não foi dispensado neste dispositivo. Não
apresentar durante a configuração inicial, pesquisa, consulta de linha ou
configurações. O botão “Entendi” dispensa o comunicado e registra o respectivo
ID localmente. Cada ID é independente; uma nova mensagem usa novo ID. Se o
armazenamento falhar, a aplicação continua utilizável, mas a garantia entre
reinícios não se aplica.

O diálogo deve ser rotulado, operável por teclado, manter foco enquanto aberto
e devolvê-lo ao fechar. Entrada discreta respeita movimento reduzido. Conteúdo é
texto, sem HTML arbitrário. Sem autenticação, dados de passageiro ou serviço novo.

| ID | Critério |
|---|---|
| AC-08-01 | Configuração válida e não vista abre após onboarding, sem outra interação simultânea. |
| AC-08-02 | “Entendi” persiste o ID e impede repetição após reinício; ID novo aparece. |
| AC-08-03 | Configuração ausente, desativada ou inválida não exibe diálogo nem bloqueia app. |
| AC-08-04 | Diálogo é rotulado, focável, fechável e respeita movimento reduzido. |

TC-08-01–04: testes de componente e navegação; reabertura e ausência de
armazenamento; verificação de teclado e acessibilidade. O texto desta release
foi aprovado pelo responsável e está habilitado em
`src/client/announcement-config.ts`.
