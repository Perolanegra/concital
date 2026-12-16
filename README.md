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
| [`docs/conci.md`](docs/conci.md) | O Conci, a entidade que conduz o app: quem é, onde aparece, os limites e o que toda tela precisa responder |
| [`docs/plano.md`](docs/plano.md) | Plano de design e implementação: visão do MVP, stack, modelo de dados, telas, como o concierge funciona, fases e decisões em aberto |
| [`docs/deploy-vps.md`](docs/deploy-vps.md) | Produção da API: preparar a VPS, ligar o deploy, backup e restauração |
| [`docs/catalogo/salvador-pratos.csv`](docs/catalogo/salvador-pratos.csv) | Catálogo semente: 18 pratos em 8 lugares (aba Pratos da planilha) |
| [`docs/design-system/`](docs/design-system/README.md) | Design system v3, Milho com dendê: voz, tokens, movimento e os componentes (bola do concierge, menu em losango, microfone, cards e relatos), com preview em HTML e o protótipo da tela inicial em `telas/tela-inicial.html` |

## Stack (do plano)

- **App:** Angular 21 + Ionic + Capacitor.
- **Backend:** Go, com Postgres e busca textual em português.
- **IA:** Claude API, chamada só pelo backend. O banco filtra os candidatos e a IA escolhe e explica.
- **Fora do MVP:** mapas, reservas, pagamentos, outras cidades e ranking público por estrelas.

## Estado

| Fase | Situação |
|---|---|
| 0. Conteúdo: chegar a ~30 pratos e testar com amigos | em andamento (18 pratos) |
| 1. Padrões e design system | padrões em `docs/arquitetura.md`; design system v3 aplicado no app (pendências de desenho em `docs/proximos-passos.md`) |
| 2. Fundação: repositório, app, backend Go, esquema Postgres e importação da planilha | app e API em Go (catálogo, login, relatos, RLS) prontos; falta ligar o deploy da API (`docs/deploy-vps.md`); ver `docs/proximos-passos.md` |
| 3. Catálogo navegável | em andamento: detalhe do prato, do lugar e painel de relatos prontos; faltam filtros do Explorar e salvar |
| 4. Concierge | não iniciada |
| 5. Comunidade | antecipada e em andamento: novo relato, nota e estrela prontos; faltam responder, moderação com tela e atualização de preço |

## Pontos de atenção (plano × design system × planilha)

- **Cores e fontes:** vale o design system v3, não as cores do plano: tema único e claro, **Milho com dendê** (fundo amarelo em degradê, texto café, vermelho do dendê como cor de ação), Google Sans 700 nos títulos, Quicksand nas falas do Conci, Julius Sans One dentro da bola, Montserrat no texto e Plus Jakarta Sans como acento.
- **Microfone:** no design system, falar é o jeito principal de usar o concierge. O plano fala em campo de conversa e não define voz. Falta decidir como a fala vira texto (no aparelho ou no servidor).
- **Relatos com estrelas e respostas:** o design system tem estrelas nos relatos e respostas citadas. O ranking público por estrelas, que o plano deixa para depois, é dos lugares, não dos relatos.
- **Planilha incompleta:** só veio a aba Pratos. O modelo de dados pede uma tabela Lugar (apelidos, bairro, endereço, pagamento, bom saber), que estaria na aba Lugares, mas ela não veio. O plano também lista bairros em branco e o endereço do Gilson's como pendentes.
