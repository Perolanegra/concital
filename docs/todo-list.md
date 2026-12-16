# Lista de tarefas

Itens ditados pelo Igor, para fazer localmente. Cada item diz o que muda e o que ainda precisa de decisão. O que já
foi feito e a ordem geral do projeto ficam em `proximos-passos.md`.

## 1. A lupa do menu abre a busca, não o Explorar

**Feito** em 2026-12-15 (PR #16).

- [x] **A lupa deixa de levar ao Explorar.** Ela passa a abrir uma tela de busca.
- [x] **Ao abrir, a bola do concierge ocupa a parte de cima da tela e fala.** Ela é grande (300 px no protótipo, maior
  que a da tela inicial) e o texto fica dentro dela:
  - título: "Pesquise sobre experiências";
  - segunda linha: "Pratos, lugares, listas e relatos de quem foi".
- [x] **O campo de busca fica abaixo da bola,** com o placeholder "Pesquise para encontrar no app".
- [x] **Ao tocar no campo, a tela se transforma com uma transição animada:** a bola some por completo (sem ícone dela
  ao lado do campo), o campo sobe para o topo e a busca toma a tela inteira. Sair do campo vazio desfaz a transição.
- [x] **A busca procura no app inteiro,** por trecho do texto (uma consulta `LIKE`): dá para pesquisar qualquer coisa.
- [x] **Os resultados aparecem num dropdown de autocompletar,** abaixo do campo, enquanto a pessoa digita.
- [x] **Cada resultado mostra três informações:**
  1. o nome, com o trecho pesquisado em destaque;
  2. o tipo e onde fica (ex.: "Prato · Piauí, Pituba", "Lugar", "Lista", "Relato · Lambreta, Dom Lambão");
  3. um metadado a mais sobre aquele resultado (ex.: "Carro-chefe" e o relato com mais estrelas, para um prato;
     "4 pratos · carro-chefe: Lambreta", para um lugar; quantos pratos, para uma lista; o autor, para um relato).
- [x] **Cada resultado leva à tela dele.** Tipos diferentes de resultado abrem telas diferentes.
- [x] **Começar pelo que já existe.** Como a busca cobre tudo, alguns destinos ainda não têm tela; dá para entregar
  bastante coisa com as telas de hoje.

| Ao abrir pela lupa | Digitando |
|---|---|
| ![A bola do concierge grande, com "Pesquise sobre experiências" dentro, e o campo de busca abaixo](todo/busca-ao-abrir.png) | ![O campo no topo com "lam" digitado e cinco resultados, cada um com três linhas](todo/busca-digitando.png) |

**Protótipo:** os quadros "Busca: ao abrir pela lupa" (toque no campo para ver a transição) e "Busca: digitando", no
canvas "Concital – Tela do concierge". Proposta do protótipo, não pedido: os chips "Para começar, tente", e cinco
resultados visíveis acima do teclado, com o resto rolando dentro da lista.

**Destinos que existem hoje**

| Resultado | Abre | Existe? |
|---|---|---|
| Prato | `/prato/:id` | sim |
| Lugar | `/lugar/:id` | sim |
| Relato | o painel de relatos do prato | sim, dentro do detalhe do prato |
| Lista (ex.: Lambretas de Salvador) | `/lista/:id` | sim |

O bairro não tem tela: ele fica no relato, e digitar um bairro na busca lista as experiências de lá.

**O que estava em aberto**

- **O Explorar** saiu do menu e abre pela busca, em "Ver todos os pratos e lugares".
- **A consulta roda no app,** sobre o catálogo já carregado.
- **O teclado não abre sozinho.**
- **Sem resultado,** a tela convida a contar como foi.
- **Texto dentro da bola:** continua em aberto. Em branco sobre o degradê atual, o texto pequeno não chega a 4,5:1
  (pendência conhecida da bola, em `proximos-passos.md`).
