# Lista de tarefas

Itens ditados pelo Igor, para fazer localmente. Cada item diz o que muda e o que ainda precisa de decisão. O que já
foi feito e a ordem geral do projeto ficam em `proximos-passos.md`.

## 1. A lupa do menu abre a busca, não o Explorar

- [ ] **A lupa deixa de levar ao Explorar.** Ela passa a abrir uma tela de busca.
- [ ] **Ao abrir, a bola do concierge ocupa a parte de cima da tela e fala.** Ela é grande (300 px no protótipo, maior
  que a da tela inicial) e o texto fica dentro dela:
  - título: "Pesquise sobre experiências";
  - segunda linha: "Pratos, lugares, listas e relatos de quem foi".
- [ ] **O campo de busca fica abaixo da bola,** com o placeholder "Pesquise para encontrar no app".
- [ ] **Ao tocar no campo, a tela se transforma com uma transição animada:** a bola some por completo (sem ícone dela
  ao lado do campo), o campo sobe para o topo e a busca toma a tela inteira. Sair do campo vazio desfaz a transição.
- [ ] **A busca procura no app inteiro,** por trecho do texto (uma consulta `LIKE`): dá para pesquisar qualquer coisa.
- [ ] **Os resultados aparecem num dropdown de autocompletar,** abaixo do campo, enquanto a pessoa digita.
- [ ] **Cada resultado mostra três informações:**
  1. o nome, com o trecho pesquisado em destaque;
  2. o tipo e onde fica (ex.: "Prato · Piauí, Pituba", "Lugar", "Lista", "Relato · Lambreta, Dom Lambão");
  3. um metadado a mais sobre aquele resultado (ex.: "Carro-chefe" e o relato com mais estrelas, para um prato;
     "4 pratos · carro-chefe: Lambreta", para um lugar; quantos pratos, para uma lista; o autor, para um relato).
- [ ] **Cada resultado leva à tela dele.** Tipos diferentes de resultado abrem telas diferentes.
- [ ] **Começar pelo que já existe.** Como a busca cobre tudo, alguns destinos ainda não têm tela; dá para entregar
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
| Lista (ex.: Lambretas de Salvador) | uma tela da lista | não |
| Bairro | pratos do bairro | não |

**Em aberto**

- **O Explorar:** sai do menu. Continua existindo, acessível de outro lugar, ou a busca o substitui?
- **Onde a consulta roda:** no app, sobre o catálogo já carregado, ou na API. Na API, a mesma comparação sem acento e
  sem maiúscula do cadastro de lugares (`unaccent`, `pg_trgm`) serve aqui.
- **O teclado abre sozinho** ao chegar na tela?
- **Sem resultado:** o que a tela mostra.
- **Texto dentro da bola:** em branco sobre o degradê atual, o texto pequeno não chega a 4,5:1 (pendência conhecida
  da bola). A segunda linha da fala entra nessa conta.
