# Concital

Concierge digital de Salvador: indica **o prato certo no lugar certo**, com base em relatos de quem foi.
A unidade é o par prato + lugar ("vai no Boteco do França e pede o arroz de polvo"), não a nota do lugar.
O concierge sugere de 3 a 5 opções, explica cada uma e só recomenda o que está no catálogo, com relato real.

**Versão publicada:** [perolanegra.github.io/concital](https://perolanegra.github.io/concital/), atualizada a cada merge
na `main`. Cada PR ganha a própria prévia em `perolanegra.github.io/concital/pr-preview/pr-<número>/`, com o link
comentado no PR.

## Onde está cada coisa

| Caminho | O que é |
|---|---|
| [`docs/plano.md`](docs/plano.md) | Plano de design e implementação: visão do MVP, stack, modelo de dados, telas, como o concierge funciona, fases e decisões em aberto |
| [`docs/catalogo/salvador-pratos.csv`](docs/catalogo/salvador-pratos.csv) | Catálogo semente: 18 pratos em 8 lugares (aba Pratos da planilha) |
| [`docs/design-system/`](docs/design-system/README.md) | Design system: voz, tokens (cores claro/escuro, tipografia, espaço, raios, sombra), movimento e os componentes PratoCard, NavFlutuante, Microfone, Relato e CampoResposta, com preview em HTML |
| [`docs/design-system-v3/`](docs/design-system-v3/README.md) | A direção visual nova, ainda não aplicada no app: tema Milho com dendê, a bola do concierge, o menu em losango e o microfone novo, com o protótipo da tela inicial em `telas/tela-inicial.html` |

## Stack (do plano)

- **App:** Angular 21 + Ionic + Capacitor.
- **Backend:** Go, com Postgres e busca textual em português.
- **IA:** Claude API, chamada só pelo backend. O banco filtra os candidatos e a IA escolhe e explica.
- **Fora do MVP:** mapas, reservas, pagamentos, outras cidades e ranking público por estrelas.

## Estado

| Fase | Situação |
|---|---|
| 0. Conteúdo: chegar a ~30 pratos e testar com amigos | em andamento (18 pratos) |
| 1. Padrões e design system | design system v1 importado; faltam os padrões de código do app e do backend. O v3 (direção visual nova) está desenhado em `docs/design-system-v3/` e ainda não foi aplicado: ver `docs/proximos-passos.md` |
| 2. Fundação: repositório, app, backend Go, esquema Postgres e importação da planilha | app (tema, componentes, telas, catálogo) e API em Go (catálogo, migrações, RLS) prontos; falta o app ler a API e o login; ver `docs/proximos-passos.md` |
| 3. Catálogo navegável | em andamento: detalhe do prato e painel de relatos prontos; faltam detalhe do lugar, filtros do Explorar e salvar |
| 4 e 5. Concierge e comunidade | não iniciadas |

## Pontos de atenção (plano × design system × planilha)

- **Cores e fontes:** o design system v2 (dezembro de 2026) fechou em **Azulejo à noite**: tema padrão escuro, azul profundo (`--surface` `#10285E`) com fundo em degradê, dendê (`--destaque` `#F6B23C`) como cor de ação, Montserrat como fonte principal e Plus Jakarta Sans como acento. O tema claro ainda está em ajuste. Vale o do design system, não as cores do plano. Telas de referência em `docs/design-system/telas/`. **Isso vai mudar:** o v3 troca o tema por Milho com dendê (claro e quente), com a bola do concierge e o menu em losango; está em `docs/design-system-v3/` e ainda não foi aplicado no app.
- **Microfone:** no design system, falar é o jeito principal de usar o concierge. O plano fala em campo de conversa e não define voz. Falta decidir como a fala vira texto (no aparelho ou no servidor).
- **Relatos com estrelas e respostas:** o design system tem estrelas nos relatos e respostas citadas. O ranking público por estrelas, que o plano deixa para depois, é dos lugares, não dos relatos.
- **Planilha incompleta:** só veio a aba Pratos. O modelo de dados pede uma tabela Lugar (apelidos, bairro, endereço, pagamento, bom saber), que estaria na aba Lugares, mas ela não veio. O plano também lista bairros em branco e o endereço do Gilson's como pendentes.
