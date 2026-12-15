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
    - Explorar: os 18 pratos;
    - Salvos e Perfil: só os textos de vazio.
  - **Contexto `catalog`** (`src/app/catalog/`, DDD lite):
    - `domain/`: entidades imutáveis com factories (`Dish.create`…) e a porta `CatalogRepository`, que
      devolve `Observable`;
    - `infrastructure/`: DTO, mapper e a semente;
    - `application/`: a `CatalogFacade`, com o estado em união discriminada e signals via `toSignal`;
    - `provideCatalog()`, registrado na rota das telas (fora do bundle inicial).
  - **Telas** em `src/app/features/`. O Concierge troca as sugestões com `interval()` em signal.
  - **CSS em BEM** (`cc-prato-card__dish`, `cc-menu__item[aria-current]`, `concierge-page__mic`).
  - **Design system v3 aplicado** (Milho com dendê; referência em `docs/design-system/telas/tela-inicial.html`):
    - **títulos na Nunito 800** (`--font-display`): título da tela, nome do prato e a fala da bola. Montserrat no
      texto, Plus Jakarta Sans no acento. Só o peso 800 da Nunito é carregado: não use a família dos títulos em outro
      peso;
    - fundo em degradê parado no shell (`--screen-background`, em `src/theme/screen.scss`);
    - **MenuLosango:** o estado (fechado, em foco, aberto) é um fluxo do RxJS em signal. O "mais" ainda só avisa;
    - **BolaConcierge:** a frase e os dados do prato se alternam a cada 4,5 s, com `interval`. O fundo provisório mora
      só em `cc-bola__fundo`. Só existe o tamanho da tela inicial: os de 120 e 44 px esperam uma tela que os use;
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
  - **Testes:** `npm test` (10, Vitest: domínio, mapper, facade e card) e `npm run test:scripts` (4, o
    conversor do CSV). Bundle inicial: 499 KB (orçamento 500 KB).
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
  - testes: 7 (domínio, HTTP, e SQL + RLS contra Postgres real).
- **App lendo a API:** `npm run start:api` (com `go run ./cmd/devdb` e `go run ./cmd/api` no ar). O
  `HttpCatalogRepository` lê o endereço do ambiente (`environment.api.ts`: `api/v1/catalog`; padrão: o JSON
  semente), e o `ng serve` encaminha `/api` para `127.0.0.1:8080`. Sem resposta em 10 s, a tela mostra o
  erro. No WSL, conexão para porta fechada fica pendurada ~2 min em vez de ser recusada; o timeout do app
  cobre isso.

## Próximo

1. **Login:** JWT próprio + argon2id (modelo DepiRoll), preenchendo o `app.current_user` do RLS.
2. **Fase 3, catálogo navegável** (referência visual em `docs/design-system/telas/`):
   - ~~detalhe do prato~~ feito (rota `/prato/:id`, aberta pelo card do Concierge e do Explorar, sem o menu):
     Chip, RelatoDestaque e Endereço. Só aparece o que o catálogo tem: Fotos da galera, Combina com e a média de
     estrelas do prato esperam dados (fotos, pares e nota não existem no catálogo); salvar e "fui" esperam o login;
   - detalhe do lugar;
   - filtros do Explorar por bairro, lista e tipo;
   - salvar com vibração (Haptics).
3. ~~Painel de relatos~~ feito: sheet do Ionic aberto pelo RelatoDestaque, Relato e CampoResposta, ordenar por Mais
   estrelas / Recentes (`Dish.reportsBy`). Os relatos ganharam `createdAt` opcional (a semente não tem: "Recentes" põe
   os sem data no fim). Dar estrela e responder esperam o login e a comunidade (Fase 5): hoje, um aviso.

## Novo relato: a comunidade alimenta o catálogo (ideia de 2026-12-15)

Ainda não está no plano nem no código. É a ideia do Igor para o "mais" do menu, registrada para fazer localmente.

**A ideia**

- **O app é alimentado por quem foi.** A pessoa abre "Novo relato" e conta a experiência num lugar. Para um prato,
  ela informa o lugar, o prato, o preço do prato, como foi e uma nota em estrelas.
- **O relato fica ligado ao prato daquele lugar.** Outras pessoas podem dar estrela no relato.
- **O catálogo não precisa nascer de uma migração com todos os pratos.** O primeiro relato de um prato ou de um lugar
  cria o cadastro; os seguintes só se associam a ele.
- **Cada pessoa pode escrever o mesmo lugar de um jeito,** então o cadastro precisa de uma lógica para não duplicar.

**Proposta para não duplicar lugar nem prato** (combinada na conversa; a validação pode vir depois do básico)

- A pessoa não digita solto: enquanto escreve, o app sugere os lugares que já existem, com o bairro ao lado. Só cria
  um novo se nenhum servir. O mesmo vale para o prato, dentro do lugar escolhido.
- Na hora de criar um novo, o app mostra os parecidos e pergunta "é algum desses?" antes de seguir.
- A comparação ignora acento e maiúscula e aceita nomes parecidos ("Boteco do França" e "boteco franca"). No
  Postgres, `unaccent` e `pg_trgm` cobrem isso; o campo de apelidos do Lugar guarda as variações.
- Alguma duplicata vai passar: mais à frente, um jeito de juntar dois cadastros num só sem perder os relatos.

**Para fazer, nesta ordem**

1. **Decidir o que está em aberto** (abaixo) e atualizar o `docs/plano.md`.
2. **Desenhar a tela de novo relato** no tema novo (está em "Pendências de design").
3. **Login** (item 1 de "Próximo"): sem ele não há autor.
4. **Contexto `community`** no app e na API: criar relato com nota, texto e preço; criar lugar e prato a partir do
   relato quando não existirem; migração numerada para o que faltar no esquema.
5. **Sugestão enquanto digita:** um endpoint que devolve lugares parecidos (e pratos parecidos dentro de um lugar).
6. **Confirmação ao criar um cadastro novo,** com os parecidos.
7. **Dar estrela no relato** (hoje é só um aviso no painel de relatos).
8. **Juntar cadastros duplicados,** depois.

**Em aberto**

- **A ordem das fases.** O plano valida primeiro com o catálogo semeado pela equipe e deixa os relatos de todo mundo
  para a Fase 5. Esta ideia puxa a comunidade para antes: decidir se a Fase 5 sobe e se a semente de 18 pratos
  continua como ponto de partida.
- **Duas estrelas diferentes.** A nota que o autor dá ao prato e a estrela que os outros dão ao relato. Como cada
  uma aparece, e se a nota vira média do prato (o plano deixa o ranking público por estrelas para depois).
- **Relato só do lugar, sem prato?** Hoje a unidade é o par prato + lugar.
- **O preço informado** atualiza o preço do prato como: o mais recente, a faixa, a mediana?
- **Moderação.** Antes ou depois de publicar (já estava em aberto no plano), e se um lugar novo entra direto ou
  espera aprovação.
- **"Nada inventado" continua valendo:** o concierge só recomenda prato com relato real. A comunidade aumenta esse
  conjunto; não muda a regra.

## Pendências de design

- **Contraste do texto pequeno dentro da bola:** em branco sobre o degradê atual fica perto de 3:1; o mínimo é
  4,5:1. Resolver junto com o fundo definitivo.
- **Fundo definitivo da bola.**
- **Tela de novo relato:** o "mais" do menu ainda não leva a lugar nenhum. O que ela precisa ter está em "Novo relato: a
  comunidade alimenta o catálogo", acima.
- **Detalhe do prato e relatos** redesenhados na direção nova. O desenho antigo está em
  `docs/design-system/telas/`.
- **A bola nas outras telas:** os tamanhos de 120 px e 44 px são proposta, sem tela desenhada.
- **Telas que faltam:** microfone em ação, Explorar, Salvos, Perfil e onboarding.
- **Marca:** logo e símbolo, padrão das fotos dos pratos, e as fontes como arquivos em vez do Google Fonts.

## Bloqueios

- **Capacitor:** a CLI 9 exige Node 24 (o WSL está no 22). O `capacitor.config.ts` foi escrito à mão.
  `cap add android`/`ios` e `cap sync` esperam o Node 24 (`nvm install 24`).
- **PATH do Go:** o Go está em `~/.local/go`; acrescente `export PATH="$HOME/.local/go/bin:$PATH"` ao
  `~/.bashrc` (não pude editar o arquivo daqui).
- **Microfone:** decidir como a fala vira texto (no aparelho ou no servidor).
