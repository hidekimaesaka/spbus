# Prévia de primeira abertura e finalização

Execute `npm ci` e `npm run dev:client`. Abra [/previa-animacoes.html](http://localhost:5173/previa-animacoes.html). Escolha Cobalto, Jardim ou Ameixa. Use **Rever cena** para repetir a chegada do ônibus, ou **Continuar** para ver a assinatura hidekimsk. O campo de nome e as ações ficam disponíveis desde o primeiro quadro.

Desmarque **Reproduzir movimento** para conferir a composição final estática. Com a preferência de movimento reduzido do sistema ativa, as duas cenas permanecem estáticas inclusive com a caixa marcada.

Na jornada da #83, renderize `SetupScene` com `scene="welcome"` ou `scene="finish"`. Passe `play={false}` para cenas já exibidas. O contêiner fornece as cores por `--scene-bg`, `--scene-text` e `--scene-action`. A jornada decide quando salvar e avançar, inclusive durante a animação. A prévia usa controles locais apenas para demonstração.

REQ-014/015 · AC-UI-01/03 · #82. Execute `npx playwright test scenes.spec.ts` para verificar navegação, movimento reduzido e ampliação de texto. A validação de retomada e reabertura pertence à jornada integrada.
