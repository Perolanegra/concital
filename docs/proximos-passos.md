# Próximos passos (atualizado em 2026-12-15)

Padrões obrigatórios em `docs/arquitetura.md`: DDD lite, reatividade (RxJS + signals, NgRx quando
precisar), OOP com factories, tipagem forte, CSS em BEM, e API em Go no modelo do DepiRoll.

## Feito

- Documentação em `docs/`: plano, catálogo (CSV), design system, `README.md` e `CLAUDE.md`.
- Repositório público: github.com/Perolanegra/concital. Fluxo de Git no `CLAUDE.md`: branch com prefixo, Conventional
  Commits, PR revisado, histórico linear. A CI (`.github/workflows/ci.yml`) usa o Nx: `nx affected -t vet test
  build` roda só o que o PR afetou, com o cache do Nx guardado entre execuções; não é preciso rodar o build antes de
  abrir o PR. Localmente: `npm install` na raiz e `npx nx test app`, `npx nx serve api`, `npm run affected`.
- **App** (`app/`): Angular 21, Ionic 9.1, Capacitor 9.2 e `@capacitor/haptics`.
  - **Tema:** os tokens vêm direto de `docs/design-system/tokens.css` (fonte única, por `@use`); as
    variáveis do Ionic apontam para eles em `src/theme/ionic.scss`. Tema único e claro.
  - **Componentes do design system:** PratoCard (o "Porque" e o bom saber só aparecem quando há),
    BolaConcierge, MenuLosango e Microfone (com o pulso; tocar ainda só avisa que a voz vem depois).
  - **Telas:**
    - Concierge: a bola com os carros-chefes, num ciclo de 9 s, os dados do prato e o microfone;
    - Busca (`/buscar`, a lupa do menu): ver "Busca", abaixo;
    - Explorar: os pratos e os lugares, aberto pela busca (saiu do menu);
    - Lista (`/lista/:id`): os pratos de uma lista curada;
    - Salvos: só o texto de vazio. Perfil: entrar e sair.
  - **Contexto `catalog`** (`src/app/catalog/`, DDD lite):
    - `domain/`: entidades imutáveis com factories (`Dish.create`…) e a porta `CatalogRepository`, que
      devolve `Observable`;
    - `infrastructure/`: DTO, mapper e a semente;
    - `application/`: a `CatalogFacade`, com o estado em união discriminada e signals via `toSignal`;
    - `provideCatalog()`, registrado na rota das telas (fora do bundle inicial).
  - **Telas** em `src/app/features/`. O Concierge troca as sugestões com `interval()` em signal.
  - **CSS em BEM** (`cc-prato-card__dish`, `cc-menu__item[aria-current]`, `concierge-page__mic`).
  - **Design system v3 aplicado** (Milho com dendê; referência em `docs/design-system/telas/tela-inicial.html`):
    - **títulos na Google Sans 700** (`--font-display`): título da tela e nome do prato. Quicksand 500 e 600
      (`--font-conci`) no que o Conci diz fora da bola e Julius Sans One (`--font-bola`) dentro dela. Montserrat no
      texto, Plus Jakarta Sans no acento. Só o peso 700 da Google Sans é carregado: não use a família dos títulos em outro
      peso;
    - fundo em degradê parado no shell (`--screen-background`, em `src/theme/screen.scss`);
    - **MenuLosango:** o estado (fechado, em foco, aberto) é um fluxo do RxJS em signal. O "mais" abre o novo relato;
    - **BolaConcierge:** a frase e os dados do prato se alternam a cada 4,5 s, com `interval`. O fundo, um sol, mora só na
      `BolaFundo`. Só existe o tamanho da tela inicial: os de 120 e 44 px esperam uma tela que os use;
    - o "Porque" não aparece até o concierge escolher de verdade (Fase 4). Bairro e bom saber, e com ele a linha curva
      de cima, aparecem quando o catálogo os tiver;
    - "reduzir movimento": a bola fica na frase e o menu abre e fecha sem giro (`shared/reduced-motion.ts`);
    - Explorar, Salvos, Perfil, detalhe e relatos estão no tema novo, com a estrutura antiga.
  - **Transição entre telas** (`layout/screen-motion.ts` e `screen-transition.ts`), por plataforma:
    - iOS: dissolve entre as áreas do menu; o detalhe desliza por cima, e arrastar da borda volta;
    - Android (Material 3): "fade through" entre as áreas e "shared axis" ao abrir e voltar do detalhe;
    - as telas são transparentes sobre o degradê do shell, então a que sai some antes de a outra aparecer. Uma tela
      que se empilha leva `data-screen="detail"` no host e fundo opaco (`--screen-background`);
    - com "reduzir movimento", o Ionic não anima nada (`app.config.ts`).
  - **Catálogo semente:** `npm run seed` gera `public/catalogo/salvador.json` a partir do CSV. O que o CSV
    não tem fica `null`.
  - **Testes:** `npm test` (48, Vitest: domínio, mapper, facades, sessão e telas) e `npm run test:scripts` (4, o
    conversor do CSV). Bundle inicial: 534 KB (o aviso do orçamento é em 520 KB).
  - **Ionic 9:** importe cada componente da entrada dele (`@ionic/angular/ion-content`,
    `@ionic/angular/toast-controller`, `@ionic/angular/provide`…). O `@ionic/angular/standalone` não existe
    mais.

- **API** (`api/`, Go 1.27, ver `api/README.md`):
  - contexto `catalog` em camadas (domínio com factories, caso de uso, repositório pgx, `httpapi`);
  - migrações `0001_catalog` (lugares, pratos, relatos, listas, busca em português) e `0002_people`
    (usuários e interações);
  - RLS com `SET LOCAL app.current_user` numa transação por requisição;
  - `GET /api/v1/catalog` no mesmo formato da semente;
  - `cmd/devdb`: Postgres 18 embutido, sem Docker;
  - contextos `identity` (conta e sessão) e `community` (relatos e estrelas), migrações `0003` e `0004`;
  - testes de domínio, HTTP, e SQL + RLS contra Postgres real, com os fluxos de conta e relato inteiros.
- **App lendo a API:** `npm run start:api` (com `go run ./cmd/devdb` e `go run ./cmd/api` no ar). O
  `HttpCatalogRepository` lê o endereço do ambiente (`environment.api.ts`: `api/v1/catalog`; padrão: o JSON
  semente), e o `ng serve` encaminha `/api` para `127.0.0.1:8080`. Sem resposta em 10 s, a tela mostra o
  erro. No WSL, conexão para porta fechada fica pendurada ~2 min em vez de ser recusada; o timeout do app
  cobre isso.

## Próximo

1. ~~Login~~ feito: JWT próprio + argon2id, preenchendo o `app.current_user` do RLS.
2. **Fase 3, catálogo navegável** (referência visual em `docs/design-system/telas/`):
   - ~~detalhe do prato~~ feito (rota `/prato/:id`, aberta pelo card do Concierge e do Explorar, sem o menu):
     Chip, RelatoDestaque e Endereço. Só aparece o que o catálogo tem: Fotos da galera e Combina com esperam dados;
     salvar e "fui" esperam o contexto `engagement`;
   - ~~detalhe do lugar~~ feito, simples (rota `/lugar/:id`): bom saber, pratos e relatos só do lugar;
   - filtros do Explorar por bairro, lista e tipo;
   - salvar com vibração (Haptics).
3. ~~Painel de relatos~~ feito: sheet do Ionic aberto pelo RelatoDestaque, Relato e CampoResposta, ordenar por Mais
   estrelas / Recentes (`Dish.reportsBy`). Os relatos ganharam `createdAt` opcional (a semente não tem: "Recentes" põe
   os sem data no fim). Dar estrela funciona com login; responder ainda é um aviso.

## Novo relato: a comunidade alimenta o catálogo (feito em 2026-12-15, no app e na API)

Quem foi conta como foi, pelo "mais" do menu, e o catálogo cresce com isso. O primeiro relato de um prato ou de um lugar
cria o cadastro; os seguintes só se associam a ele. **Publicar exige a API no ar:** o site publicado e as prévias leem
só a semente, então mostram a tela com o botão desligado (`apiUrl: null` em `environment.ts`).

**Decisões do Igor**

- **Moderação:** o relato sai na hora, e o lugar novo também. A equipe esconde depois (`hidden_at`; o SQL está em
  `api/README.md`).
- **Duas estrelas:** a *nota* é de 1 a 5, de quem escreveu. O card que abre os relatos mostra a média (soma das notas ÷
  pessoas); o painel mostra a média e quantas pessoas deram nota. A *estrela* é o apoio dos outros a um relato, uma por
  pessoa. Relato da semente não tem nota e não entra na média.
- **Preço:** vale o do relato original. Os seguintes guardam o que a pessoa pagou, mas não mudam o preço do prato.
- **Uma pergunta por vez,** feita pelo concierge (padrão ConciergeFala do design system), na mesma rota: onde foi, o bairro (dá para pular), o tipo da experiência, como foi e a nota. Ao
  finalizar, a bola confirma e a pessoa volta para a tela de onde veio.
- **Tipo da experiência:** gastronômica, serviço ou personalizada (`reports.kind`, migração `0006`). A gastronômica pede
  o prato e, se a pessoa quiser, o valor. As outras são relatos do lugar, sem prato, e aparecem em `/lugar/:id`.
- **Ordem das fases:** a comunidade subiu para antes do concierge; a semente de 18 pratos continua como ponto de partida.

**Como funciona**

- **Telas:** `/relato` (exige login), `/entrar` (entrar ou criar conta, volta para onde a pessoa ia) e `/lugar/:id`.
- **Contextos no app:** `identity` (sessão guardada no aparelho; o interceptor leva o token e renova uma vez quando ele
  vence) e `community` (publicar e dar estrela; depois a `CatalogFacade` lê o catálogo de novo).
- **Para não duplicar:** enquanto a pessoa escreve, o app sugere os lugares que já existem e os pratos do lugar
  escolhido, a partir do catálogo carregado. Ao criar um novo, a API compara sem acento e por semelhança (`unaccent`,
  `pg_trgm` e os apelidos) e a tela pergunta "É algum destes lugares?".

**Para depois**

- **Ligar o deploy da API** (pronto e desligado): o passo a passo está em `docs/deploy-vps.md`. Fica na VPS do DepiRoll,
  em `concital.sacpp.site`, até o Concital ter servidor e domínio próprios.
- **Atualização de preço:** um pedido no relato original; se for aprovado, muda o preço e a pessoa ganha uma moeda. Falta
  definir quem aprova e para que serve a moeda.
- **Experiência personalizada:** definir o que ela pergunta além do texto. O tipo fica gravado, mas ainda não aparece
  nos relatos nem na busca.
- **Responder a um relato:** hoje é um aviso no painel.
- **Juntar cadastros duplicados** sem perder os relatos, e uma tela de moderação no lugar do SQL.
- **Conta:** confirmar o e-mail e recuperar a senha.

## Estados do concierge (o corpo dele, feito em 2026-12-16)

O concierge é uma entidade: o corpo muda com o que ele está fazendo (`shared/ui/concierge-presenca/`, descrito em
`docs/design-system/components/ConciergePresenca/`). **Para ver todos:** `/lab/concierge`, uma tela de testes sem link no
app, com cada estado e quatro conversas inteiras.

- **Já vive nas telas:** na espera do catálogo, na busca, no novo relato e no painel do ícone, com um estado só para o app
  inteiro (`ConciergeFacade`; as chaves estão em `conci.md`). Com sugestão na tela, a inicial segue com a bola de sempre.
- **Na Fase 4,** a API avisa em que passo está (entendeu o pedido, buscou no banco, escolheu, discordou, não achou), e esse
  fluxo entra por `ConciergeFacade.follow`. Nada de estado por relógio.
- **O ícone do Conci** (linhas de voz) está nas telas de visualização: prato, lugar, lista, Explorar, Salvos, Perfil e
  Entrar. Ao tocar, ele diz o que sabe da tela e leva aos caminhos dali (`features/conci/`). Conversar fica para a Fase 4.
- **Estado novo:** uma chave em `concierge/domain/concierge-state.ts` e a aparência em `state-look.ts`. **Forma nova:** um componente em `formas/` e um caso no template.

## Busca (feita em 2026-12-15, a partir de `docs/todo-list.md`)

A bola convida; ao tocar no campo ela some, o campo sobe para o topo e a busca toma a tela, com os resultados a cada
letra. Procura em pratos, lugares, listas e relatos, por trecho, sem acento nem maiúscula e com as palavras em qualquer
ordem ("lambreta piaui").

**O bairro é do relato** (decisão do Igor): não há tela de bairro. Quem conta como foi diz em que bairro foi, e digitar
um bairro na busca lista as experiências de lá, depois os pratos e os lugares. O relato que não diz o bairro usa o do
lugar. No banco, `reports.neighborhood` (migração `0005`).

Escolhas feitas para o que estava em aberto, fáceis de mudar:

- **Roda no app,** sobre o catálogo já carregado (`catalog/domain/search.ts`): responde na hora e funciona sem a API.
  Quando o catálogo não couber mais numa resposta só, passa para a API.
- **O Explorar saiu do menu** e abre pela busca, em "Ver todos os pratos e lugares".
- **O teclado não abre sozinho,** para a bola aparecer primeiro.
- **Sem resultado,** a tela convida a contar como foi.
- **"Para começar, tente"** mostra só nomes de prato e bairros que se repetem no catálogo.
- **O botão de buscar do teclado** abre o primeiro resultado, que aparece marcado.

Falta: o contraste da segunda linha dentro da bola (a pendência da bola).

## Pendências de design

- **Contraste do texto pequeno dentro da bola:** com o sol (fundo definitivo) e a sombra mais forte, fica perto de 6:1
  na maior parte, e cai para uns 4:1 quando uma mancha clara passa por trás.
- **Novo relato, Entrar e detalhe do lugar:** feitos com os tokens e componentes do tema, sem desenho próprio no design
  system. Validar o visual.
- **Detalhe do prato e relatos** redesenhados na direção nova. O desenho antigo está em
  `docs/design-system/telas/`.
- **A bola nas outras telas:** os tamanhos de 120 px e 44 px são proposta, sem tela desenhada.
- **Telas que faltam:** microfone em ação, Salvos, Perfil e onboarding.
- **Marca:** logo e símbolo, padrão das fotos dos pratos, e as fontes como arquivos em vez do Google Fonts.

## Bloqueios

- **Capacitor:** a CLI 9 exige Node 24 (o WSL está no 22). O `capacitor.config.ts` foi escrito à mão.
  `cap add android`/`ios` e `cap sync` esperam o Node 24 (`nvm install 24`).
- **PATH do Go:** o Go está em `~/.local/go`; acrescente `export PATH="$HOME/.local/go/bin:$PATH"` ao
  `~/.bashrc` (não pude editar o arquivo daqui).
- **Microfone:** decidir como a fala vira texto (no aparelho ou no servidor).
