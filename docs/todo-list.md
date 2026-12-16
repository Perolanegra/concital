# Lista de tarefas

Itens ditados pelo Igor, para fazer localmente. Cada item diz o que muda e o que ainda precisa de decisão. O que já
foi feito e a ordem geral do projeto ficam em `proximos-passos.md`.

## 1. A lupa do menu abre a busca, não o Explorar

- [ ] **A lupa deixa de levar ao Explorar.** Ela passa a abrir uma tela de busca.
- [ ] **A tela tem a bola do concierge** e, logo abaixo, o campo de busca.
  - Fala junto da bola: "Pesquise sobre experiências" (texto a fechar).
  - Placeholder do campo: "Pesquise para encontrar no app" (texto a fechar).
- [ ] **A busca procura no app inteiro,** por trecho do texto (uma consulta `LIKE`): dá para pesquisar qualquer coisa.
- [ ] **Os resultados aparecem num dropdown de autocompletar,** abaixo do campo, enquanto a pessoa digita.
- [ ] **Cada resultado leva à tela dele.** Tipos diferentes de resultado abrem telas diferentes.
- [ ] **Começar pelo que já existe.** Como a busca cobre tudo, alguns destinos ainda não têm tela; dá para entregar
  bastante coisa com as telas de hoje.

**Protótipo:** os quadros "Busca: ao abrir pela lupa" e "Busca: digitando", no canvas "Concital – Tela do concierge".
Nele a bola fica média (120 px) ao abrir e pequena (44 px) ao lado do campo quando a pessoa digita, para a lista caber
acima do teclado. Os chips "Para começar, tente" são proposta do protótipo, não pedido.

**Destinos que existem hoje**

| Resultado | Abre | Existe? |
|---|---|---|
| Prato | `/prato/:id` | sim |
| Lugar | `/lugar/:id` | sim |
| Relato | o painel de relatos do prato | sim, dentro do detalhe do prato |
| Lista (ex.: Lambretas de Salvador) | uma tela da lista | não |
| Bairro | pratos do bairro | não |

**Em aberto**

- **O Explorar:** sai do menu. Continua existindo, acessível de outro lugar, ou a busca o substitui?
- **Onde a consulta roda:** no app, sobre o catálogo já carregado, ou na API. Na API, a mesma comparação sem acento e
  sem maiúscula do cadastro de lugares (`unaccent`, `pg_trgm`) serve aqui.
- **O teclado abre sozinho** ao chegar na tela?
- **Sem resultado:** o que a tela mostra.
