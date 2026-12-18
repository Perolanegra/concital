# ConciergeMovimento

Como o Conci se move. A forma diz o que ele é naquele momento; o movimento, como ele se comporta. Para ver vivo:
`/lab/concierge` no app.

| Movimento (`Motion`) | O que faz | Onde se usa hoje |
| --- | --- | --- |
| Parado (`Still`) | volta ao meio e fica | todo o relato, menos o infinito |
| Deriva (`Drift`) | flutua devagar, sem destino | em repouso (`calmDrift`) |
| Mola (`Spring`) | vai de pronto a cada ponto novo, passa um pouco e volta | ouvindo, na busca |
| Espiral (`Spiral`) | dá a volta, chega perto do centro e para do outro lado | só no lab |
| Cometa (`Comet`) | varre o espaço num oito, com cauda | procurando (`cometSearch`) |
| Salto (`Leap`) | junta energia e, de uma vez, está em outro lugar | só no lab |
| Saltitar (`Hop`) | vai aos pulinhos, achatando ao cair | respondendo, no painel do ícone |
| Estrela cadente (`ShootingStar`) | cruza numa curva, com a cauda acesa | só no lab |
| Rolar (`Roll`) | de um lado para o outro, no chão | só no lab |
| Teleporte (`Teleport`) | marca outro lugar, se desfaz e se refaz lá | só no lab |
| Infinito (`Infinity`) | desenha um infinito em pé com a própria luz, numa curva só, pousa no meio e gira ali, soltando brilhos | no relato, depois da primeira resposta |
| Folha (`Leaf`) | cai balançando e sobe devagar | sem achar nada (`fallingLeaf`) |

**Nenhum movimento é de um estado:** quem chama escolhe, junto com a forma e o cenário. A física de cada um está na tabela
`MOTIONS`, pelo nome; um movimento novo não compila até ganhar a sua linha. O infinito é para uma tela em pé, com ele
pequeno: anda 2,2 bolas para cima e para baixo.

**Até onde ele vai** (`reach`, de 0 a 1): nas telas é 0,09, que cabe na folga de 14% que já existe em volta da bola. Com 1,
anda uma bola e meia para cada lado, como no desenho original. O resto (esticar, achatar, as faíscas) não diminui.

**Não empurra nada:** o lugar dele na tela continua parado. Só `transform` e `opacity` mudam.

**De um movimento para o outro** não há salto: o novo começa de onde o anterior o deixou.

**Um movimento que termina sozinho** (hoje, só o infinito) tem a duração em `FINITE_SECONDS`, no domínio, e avisa o fim
uma vez, pelo `(ended)`. É o que solta a trava `motion-end` do motor. Os outros nunca terminam e não avisam.

**No sol,** a superfície gira e rola com ele. As outras formas já têm a animação delas.

**Fora de vista ou com "reduzir movimento",** ele para.

**As luzes** (cauda, anéis, faíscas) usam `bola-halo`, `bola-aro` e `astro-luz`.

**Origem:** desenhos do Igor (`conci-motion-behaviors.html`), com a mesma física e os mesmos tempos. No código, cada um é
uma classe em `concierge-movimento/motions/`, que não sabe nada de tela.
