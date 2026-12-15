# Próximos passos (onde paramos em 2026-12-14)

## Feito

- Documentação em `docs/`: plano, catálogo (CSV), design system v1, `README.md` e `CLAUDE.md`.
- Repositório privado: github.com/Perolanegra/concital. Commits no formato `(feat|chore|bugfix|hotfix): …`.
- `app/`: Angular 21 gerado (com zone.js, SCSS, sem SSR, testes em Vitest), mais Ionic 9.1, Capacitor 9.2,
  `@capacitor/haptics` e `ionicons` instalados.
- `app/scripts/seed-catalog.mjs`: converte o CSV em `app/public/catalogo/salvador.json` (18 pratos,
  8 lugares, 2 listas). Os campos que a planilha não tem ficam `null`, por decisão (não inventar dados).

## Falta na fundação do app (próxima sessão)

1. `angular.json` e `styles.scss`: carregar `docs/design-system/tokens.css` como fonte única, mais os CSS do
   Ionic e o mapeamento das variáveis do Ionic para os tokens (tabela no README do design system).
2. `index.html`: `lang="pt-BR"`, título Concital e as fontes Plus Jakarta Sans (400–700) e Inter 600.
3. `app.config.ts`: `provideIonicAngular()`; shell com `ion-router-outlet` e o NavFlutuante (Concierge,
   Explorar, Salvos, Perfil, com os ícones do preview do design system).
4. Componentes do design system: PratoCard (com o motivo opcional, porque fora do concierge não há motivo)
   e Microfone.
5. Catálogo: interfaces (Place, Dish, Report, DishList), um repositório que lê o JSON semente (a troca pelo
   backend Go depois não mexe nas telas) e o script `npm run seed` no `package.json`.
6. Telas iniciais: Concierge (título, microfone e cards trocando a cada 5 s), Explorar (os 18 pratos),
   Salvos e Perfil vazios.
7. `npx cap init Concital com.concital.app --web-dir dist/app/browser`. As plataformas Android e iOS ficam
   para quando houver SDK ou build na nuvem.
8. Testes (Vitest), build e um screenshot das telas.

## Bloqueios do backend (Fase 2)

- **Go** não está instalado no WSL.
- **Postgres** não está instalado, e o Docker existe mas o serviço não está rodando.

Para destravar, uma destas: ligar o Docker Desktop com a integração do WSL (e o Postgres roda num
container), ou instalar o Go e o Postgres no WSL (`sudo apt install golang postgresql`, que pede senha).
Depois vêm o esquema do Postgres (Lugar, Prato, Relato, Lista, Usuário, Interação), a importação do CSV e a
API em Go.
