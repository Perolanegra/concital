# Próximos passos (atualizado em 2026-12-15)

Padrões obrigatórios em `docs/arquitetura.md`: DDD lite, reatividade (RxJS + signals, NgRx quando
precisar), OOP com factories, tipagem forte, CSS em BEM, e API em Go no modelo do DepiRoll.

## Feito

- Documentação em `docs/`: plano, catálogo (CSV), design system v1, `README.md` e `CLAUDE.md`.
- Repositório privado: github.com/Perolanegra/concital. Commits no formato `(feat|chore|bugfix|hotfix): …`.
- **App** (`app/`): Angular 21, Ionic 9.1, Capacitor 9.2 e `@capacitor/haptics`.
  - **Tema:** os tokens vêm direto de `docs/design-system/tokens.css` (fonte única, por `@use`); as
    variáveis do Ionic apontam para eles em `src/theme/ionic.scss`. Há tema claro e escuro, seguindo o
    sistema (atributo `data-theme`).
  - **Componentes do design system:** PratoCard (o "Porque" e o bom saber só aparecem quando há),
    NavFlutuante e Microfone (com o pulso; tocar ainda só avisa que a voz vem depois).
  - **Telas:**
    - Concierge: título, os carros-chefes trocando a cada 5 s e o microfone;
    - Explorar: os 18 pratos;
    - Salvos e Perfil: só os textos de vazio.
  - **Contexto `catalog`** (`src/app/catalog/`, DDD lite):
    - `domain/`: entidades imutáveis com factories (`Dish.create`…) e a porta `CatalogRepository`, que
      devolve `Observable`;
    - `infrastructure/`: DTO, mapper e a semente;
    - `application/`: a `CatalogFacade`, com o estado em união discriminada e signals via `toSignal`;
    - `provideCatalog()`, registrado na rota das telas (fora do bundle inicial).
  - **Telas** em `src/app/features/`. O Concierge troca as sugestões com `interval()` em signal.
  - **CSS em BEM** (`cc-prato-card__dish`, `cc-nav__link[aria-current]`, `concierge-page__mic`).
  - **Catálogo semente:** `npm run seed` gera `public/catalogo/salvador.json` a partir do CSV. O que o CSV
    não tem fica `null`.
  - **Testes:** `npm test` (10, Vitest: domínio, mapper, facade e card) e `npm run test:scripts` (4, o
    conversor do CSV). Bundle inicial: 499 KB (orçamento 500 KB).
  - **Ionic 9:** importe cada componente da entrada dele (`@ionic/angular/ion-content`,
    `@ionic/angular/toast-controller`, `@ionic/angular/provide`…). O `@ionic/angular/standalone` não existe
    mais.

## Próximo

1. **Fase 3, catálogo navegável:**
   - detalhe do prato (relatos, preço, porção, lugar, listas; salvar e "fui");
   - detalhe do lugar;
   - filtros do Explorar por bairro, lista e tipo;
   - salvar com vibração (Haptics).
2. **Painel de relatos** (sheet do Ionic, componentes Relato e CampoResposta do design system).

## Bloqueios

- **Capacitor:** a CLI 9 exige Node 24 (o WSL está no 22). O `capacitor.config.ts` foi escrito à mão.
  `cap add android`/`ios` e `cap sync` esperam o Node 24 (`nvm install 24`).
- **Backend (Fase 2):** Go e Postgres não estão instalados, e o Docker existe mas o serviço não está
  rodando. Para destravar, uma destas:
  - ligar o Docker Desktop com a integração do WSL, e o Postgres roda num container;
  - ou instalar o Go e o Postgres no WSL (`sudo apt install golang postgresql`).

  Depois vêm o esquema (Lugar, Prato, Relato, Lista, Usuário, Interação), a importação do CSV e a API em
  Go, que substitui o JSON semente no `CatalogRepository`.
- **Microfone:** decidir como a fala vira texto (no aparelho ou no servidor).
