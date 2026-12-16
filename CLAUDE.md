# Concital: contexto do projeto

Concierge digital de Salvador que indica o prato certo no lugar certo, com base em relatos com contexto.
O plano completo está em `docs/plano.md`, e o design system em `docs/design-system/`. Leia os dois antes de
mudar telas, dados ou o concierge.

## Regras de produto

- **Tudo gira em torno do Conci** (obrigatório: `docs/conci.md`): o concierge é uma entidade, com nome, que conhece o app
  inteiro e está em todas as telas, com o corpo dele ou com um ícone que o representa. Ao criar ou mudar uma tela, defina
  como ele está nela e no que ajuda.
- **Prato antes do lugar,** em todo card e em toda frase.
- **Nada inventado:** o concierge só recomenda pratos que existem no banco e têm relato real. O banco filtra
  os candidatos; a IA só escolhe e explica entre eles; o backend descarta qualquer sugestão que não exista
  no banco.
- **O concierge explica cada escolha** numa frase que começa pelo motivo ("Porque cabe no orçamento").
- **O que pode estragar a ida** (pagamento, horário, fila) aparece no card, antes de a pessoa sair de casa.
- **Voz:** anfitrião que conhece a cidade. Frases curtas, segunda pessoa, detalhe concreto no lugar de
  adjetivo, sem "imperdível", sem exclamações em série, sem emoji.

## Arquitetura (obrigatório: `docs/arquitetura.md`)

- **DDD lite** nos dois lados: contextos (`catalog`, `concierge`, `community`, `identity`, `engagement`) com
  `domain` / `application` / `infrastructure` / interface. Domínio sem framework.
- **OOP:** entidades com regra e comportamento, encapsulamento, dependência por abstração (portas e
  interfaces), **factories** para criar objetos válidos (`Dish.create`, `NewDish`), mappers DTO → domínio.
- **Reatividade no app:**
  - portas devolvem `Observable`; telas leem signals (`toSignal`, `computed`, `rxResource`);
  - nada de `subscribe` que faz `set`, nem `setInterval` manual: use operadores RxJS e `interval`;
  - NgRx (SignalStore primeiro) só quando o estado compartilhado pedir.
- **Tipagem forte:** sem `any`, sem `as` para calar o compilador, retornos explícitos, uniões
  discriminadas para estados.
- **Ecossistema Angular, Ionic, CDK e RxJS primeiro** antes de escrever algo à mão.
- **CSS em BEM:**
  - `.cc-bloco__elemento--modificador` nos componentes do design system; o nome da tela nas telas;
  - estado por atributo ARIA quando existir;
  - uma classe por seletor, sem `id` e sem `!important`;
  - valores só dos tokens.
- **API em Go no modelo do DepiRoll:**
  - `api/` independente, SQL direto (`pgx`), migrações numeradas;
  - transação por requisição com `SET LOCAL` e RLS;
  - JWT próprio e argon2id;
  - testes contra Postgres real embutido.

## Regras técnicas

- **App:** Angular 21 + Ionic + Capacitor. **Backend:** Go + Postgres. **IA:** Claude API só no backend; a
  chave nunca vai para o app.
- **Design system é a fonte das cores, fontes e medidas:** use os tokens de `docs/design-system/tokens.css`
  como variáveis CSS com o mesmo nome (`--destaque`, `--surface`, `--radius-md`...). As variáveis do Ionic apontam
  para eles, num lugar só (tabela no README do design system). Nada de cor ou medida solta no código.
- **Movimento:** anime só `transform` e `opacity`; 160 ms para toque, 240–320 ms para entradas, curva
  `cubic-bezier(0.2, 0.8, 0.2, 1)`; respeite "reduzir movimento" (em código, `REDUCED_MOTION`).
  Exceções do design system: a abertura do menu em losango (uns 1,5 s) e a bola do concierge, que está sempre viva.
  Vibração leve (Haptics) só ao dar estrela e ao salvar.
- **Acessibilidade:** texto com contraste de pelo menos 4,5:1 (pendência conhecida: o texto pequeno dentro da bola,
  quando uma mancha clara do sol passa por trás); botões só de ícone têm `aria-label`.
- **Idiomas:**
  - **em inglês:** código e identificadores, nomes de branch, mensagens de commit, títulos e descrições de PR;
  - **em português (pt-BR):** comentários e doc blocks no código, a documentação em `docs/` e os textos do app.

## Fases

Siga a ordem do plano: conteúdo (Fase 0) e padrões (Fase 1) antes do código. Cada fase tem um critério
"para seguir"; não avance sem ele. O estado atual fica na tabela "Estado" do `README.md`: atualize-a ao
fim de cada fase.

## Fluxo de Git

- **A `main` só recebe código por pull request** revisado pelo Igor: sem push direto, sem force push, histórico
  linear (regras do GitHub "Main's security" e "Branch naming").
- **Branch por mudança, saindo da `main`,** com prefixo: `feat/`, `fix/`, `refactor/`, `style/`, `docs/`, `test/` ou
  `chore/` (outros nomes são recusados pelo GitHub), e o resto do nome em inglês, em kebab-case (ex.:
  `feat/dish-detail`).
- **Commits em Conventional Commits, em inglês:** `type(scope): description`, no imperativo, até 72 caracteres na
  primeira linha (ex.: `feat(catalog): open the dish detail from the card`). Título e descrição do PR também em
  inglês; o título segue o mesmo formato do commit.
- **Atualizar a branch por rebase** (`git fetch origin && git rebase origin/main`) e enviar com
  `git push --force-with-lease`, só na própria branch.
- **Merge:** rebase quando os commits estão limpos; squash quando há commits de ruído. Merge commit, nunca.
- **A CI roda em cada PR** pelo Nx (`nx affected -t vet test build`): só o que a mudança afetou, com cache. Não
  precisa rodar o build antes de abrir o PR.
- **Prévia no GitHub Pages:** cada PR que passa na CI ganha o link da versão buildada, comentado no próprio PR
  (`/concital/pr-preview/pr-<número>/`); o merge na `main` publica a versão oficial em `/concital/`.
- **Nx na raiz** (`npm install` na raiz, uma vez): projetos `app`, `api` e `design-system` (mudar os tokens afeta o
  app). Ex.: `npx nx test app`, `npx nx serve api`, `npm run affected`.
- **O Claude** abre o PR e nunca faz o merge.
