# Concital – Plano de design e implementação

Dec 14, 2026 · @Igor Silva

## Visão e escopo do MVP

O Concital é um concierge digital que indica o prato certo no lugar certo em Salvador, com base em relatos com contexto da comunidade. O MVP valida isso com um catálogo semeado pela equipe, como ponto de partida, que os relatos da comunidade fazem crescer.

- **O Conci é o centro**: o concierge é uma entidade que conhece o app inteiro e acompanha a pessoa em todas as telas. Quem ele é está em [conci.md](conci.md).
- **A unidade é o par prato + lugar**: "vai no Boteco do França e pede o arroz de polvo". A nota de estrela do lugar não é o centro.
- **O concierge escolhe, mas não prende**: sugere de 3 a 5 opções e explica o motivo de cada uma. A pessoa continua livre para explorar e filtrar.
- **Nada inventado**: o concierge só recomenda o que está no catálogo e tem relato real.

**Entra no MVP:** o catálogo de Salvador (começando pela planilha, hoje com 8 lugares e 18 pratos), a exploração por prato, lugar, bairro e lista, as telas de detalhe, o concierge conversacional, os favoritos e as listas curadas, como Subestimados e Lambretas de Salvador.

**Fica para depois:** reservas integradas, pagamentos, outras cidades e ranking público por estrelas.

## Stack técnica

O backend fica em Go com Postgres, como o time já usa, e a IA roda só no servidor. O app é Angular 21 + Capacitor, que o time já domina, com cuidado especial na fluidez das interações. Mapas ficam fora do MVP: o card mostra o endereço e o bairro.

| Camada | Escolha | Por quê |
| --- | --- | --- |
| App | Angular 21 + Ionic + Capacitor | O time já domina Angular, e um app de cards e listas roda bem no Capacitor. Para ficar fluido: animar só posição e transparência, transições entre telas, rolagem virtual em listas longas e vibração de toque (plugin Haptics). Testar cedo num Android simples. |
| Backend | Go | É a linguagem que o time já usa. Uma API simples sobre o banco. |
| Banco | Postgres, com busca textual em português | Filtra o catálogo por bairro, preço, lista e palavras dos relatos. O pgvector (busca por semelhança) fica para a fase da comunidade. |
| IA | Claude API, chamada só pelo backend em Go | Recebe os candidatos já filtrados do catálogo, escolhe e explica. A chave da API nunca vai para o app. |
| Login | E-mail e senha, com JWT próprio e argon2id | Sem depender de serviço externo. |
| Fotos | A definir | Falta um lugar para guardar as fotos dos pratos. |

## Modelo de dados

O prato é uma entidade própria, ligada a um lugar, e os relatos ficam pendurados no prato. As abas Pratos e Lugares da planilha viram direto as tabelas Prato e Lugar, e o texto de cada prato vira o primeiro relato dele.

| Entidade | Campos principais | Liga com |
| --- | --- | --- |
| Lugar | nome, apelidos (ex.: Bar do Ney), bairro, endereço, formas de pagamento, bom saber | tem vários Pratos |
| Prato | nome, carro-chefe (sim/não), preço aproximado, porção (ex.: serve dois), tags | pertence a um Lugar; tem vários Relatos |
| Relato | tipo da experiência, texto, bairro, ocasião, companhia, preço pago, nota de 1 a 5, data | de um Usuário sobre um Lugar e, quando houver, um Prato dele |
| Lista | nome, descrição (ex.: Subestimados, Lambretas de Salvador) | reúne vários Pratos |
| Usuário | respostas do quiz: orçamento, bairros, ocasiões, o que não come | tem Interações e Relatos |
| Interação | tipo: salvou, foi, gostou, não gostou; data | de um Usuário com um Prato |

As interações são o que deixa o concierge pessoal: ele aprende com o que cada pessoa salva, visita e avalia.

## Telas e fluxos

O app abre no concierge e mostra resultados como cards de prato + lugar, com o motivo da sugestão e o "bom saber" sempre à vista.

| Tela | O que mostra | Ação principal |
| --- | --- | --- |
| Quiz de entrada | 4 ou 5 perguntas: orçamento, bairros, ocasião, o que não come | Montar o perfil inicial |
| Concierge (início) | Campo de conversa e atalhos, como "sexta com a galera, até R$ 60" | Pedir sugestões |
| Resultado | 3 a 5 cards de prato + lugar, cada um com o motivo da escolha | Abrir um card ou pedir outras opções |
| Busca | Um campo que procura em pratos, lugares, listas e relatos enquanto a pessoa digita | Abrir um resultado |
| Explorar | Pratos por bairro, por lista e por tipo | Navegar sem o concierge |
| Detalhe do prato | Relatos, preço, porção, lugar e outras listas em que aparece | Salvar, marcar "fui" |
| Detalhe do lugar | Carro-chefe em destaque, outros pratos e bom saber (ex.: só Pix e dinheiro) | Ver os pratos |
| Escrever relato | Lugar, prato (opcional), preço, nota e um texto curto | Publicar o relato |
| Perfil | Salvos, lugares onde foi e preferências | Ajustar o perfil |

Princípios de design: o prato vem antes do lugar em todo card; a linguagem é local e direta, como nos relatos da planilha; e o que pode estragar a ida, como "não aceita cartão", aparece antes de a pessoa sair de casa.

**Direção visual: elegante, mas próxima.** Um meio-termo entre o concierge de hotel e o boteco, com fluidez e uso intuitivo. Na prática: base neutra e quente, uma única cor de destaque (um azul puxado para o mar de Salvador), títulos com personalidade e texto simples, bastante respiro entre os elementos e cards com cantos arredondados. O concierge conversa como uma pessoa, e as sugestões entram como cards que deslizam, com animações suaves e vibração leve no toque.

Ponto de partida das cores, a validar no design system: azul-mar `#1F5F8B` como destaque, areia `#F6F1E9` no fundo e um quase-preto quente `#1C1A17` no texto. O azul sobre a areia passa no contraste mínimo para leitura.

## Como o concierge funciona

O banco faz a filtragem e o Claude faz a escolha: a IA nunca vê o catálogo inteiro nem cria lugares.

*Diagram: O concierge só escolhe entre pratos reais do catálogo (fluxo do concierge · 8 passos, 1 ciclo de aprendizado)*

O Claude recebe só uma lista curta de candidatos, com os relatos de cada um, e devolve os escolhidos com o motivo. O backend descarta qualquer sugestão que não exista no banco, e o retorno da pessoa alimenta o perfil usado no próximo pedido.

## Fases de implementação

O conteúdo vem antes do código: só se programa o app depois que a planilha provar que as pessoas usam as dicas.

1. **Fase 0 – Conteúdo.** Chegar a uns 30 pratos na planilha e testar com amigos pelo WhatsApp ou Instagram.
   - Para seguir: as pessoas vão aos lugares e voltam pedindo mais.
2. **Fase 1 – Padrões e design system.** Antes do código, definir os design tokens (cores, tipografia, espaçamento, raios), os componentes (o card de prato + lugar, o bom saber, as listas), a arquitetura e os padrões de implementação do app e do backend em Go.
   - Para seguir: o card principal desenhado e aprovado, e o padrão de interações (gestos, transições, toque) definido.
3. **Fase 2 – Fundação.** Repositório, app, backend em Go, o esquema do Postgres e a importação da planilha.
4. **Fase 3 – Catálogo navegável.** Explorar, detalhe do prato e do lugar, listas e salvar.
5. **Fase 4 – Concierge.** Quiz, conversa, recomendação com IA e o retorno de cada sugestão para o perfil.
   - Para seguir: as pessoas voltam ao app e marcam que foram aos lugares.
6. **Fase 5 – Comunidade.** Relatos de usuários, moderação e o perfil aprendendo com as interações.
   - Os relatos, as estrelas e o login subiram para antes da Fase 4 (decisão de 2026-12-15): a comunidade alimenta o catálogo que o concierge usa.

## Decisões em aberto

- [ ] Assinar a conta de desenvolvedor da Apple (US$ 99 por ano) quando começarem as telas, para testar no iPhone com build na nuvem, TestFlight e live reload.
- [x] Login no backend em Go: e-mail e senha, com JWT próprio e argon2id.
- [ ] Armazenamento de fotos no backend em Go.
- [x] Relatos de usuários: publicados na hora; a equipe esconde depois, se precisar.
- [ ] Atualização de preço: quem aprova o pedido e para que serve a moeda de quem colabora.
- [x] Hospedagem da API e do banco: por ora, na mesma VPS do DepiRoll, separados dele (`docs/deploy-vps.md`).
- [ ] Fotos dos pratos: quem tira e com que padrão.
- [ ] Nome Concital: conferir domínio, marca e lojas de apps.
- [ ] Monetização, depois do MVP: comissão por reserva ou destaque pago para estabelecimentos.
- [ ] Confirmar os dados da planilha: bairros em branco e o endereço do Gilson's.
