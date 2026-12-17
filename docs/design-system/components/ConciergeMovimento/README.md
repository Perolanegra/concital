# ConciergeMovimento

Como o Conci se move. A forma diz o que ele é naquele momento; o movimento, como ele se comporta. Para ver vivo:
`/lab/concierge` no app.

| Movimento | O que faz | Estado | Por quê |
| --- | --- | --- | --- |
| Deriva (`drift`) | flutua devagar, sem destino | Em repouso | está ali, à toa |
| Mola (`spring`) | vai de pronto a cada ponto novo, passa um pouco e volta | Ouvindo | reage a cada coisa que ouve |
| Espiral (`spiral`) | dá a volta, chega perto do centro e para do outro lado | Entendendo | rodeia a ideia até pegar |
| Cometa (`comet`) | varre o espaço num oito, com cauda | Procurando | passa por tudo, sem parar |
| Salto (`leap`) | junta energia e, de uma vez, está em outro lugar | Decidindo | concentra e escolhe |
| Saltitar (`hop`) | vai aos pulinhos, achatando ao cair | Respondendo | achou, e está contente |
| Estrela cadente (`shooting-star`) | cruza numa curva, com a cauda acesa | Respondendo | chega com a resposta |
| Rolar (`roll`) | de um lado para o outro, no chão | Em dúvida | não se decide por nenhum lado |
| Teleporte (`teleport`) | marca outro lugar, se desfaz e se refaz lá | Discordando | aponta outro caminho |
| Travessia (`crossing`) | a estrela cadente desce da direita para a esquerda, sobe, desce da esquerda para a direita e volta ao meio, em 1,1 s, com o rastro aceso por onde passou | nenhum: é da tela do novo relato, depois da primeira resposta | o relato começou |
| Folha (`leaf`) | cai balançando e sobe devagar | Não encontrei nada | desanima, e tenta de novo |

**Quem liga o movimento ao estado** é a tabela `STATES`, ao lado da forma. Todo movimento é de um estado, e um teste confere; a exceção é a
travessia, que a tela pede. Ela é para uma tela em pé, com ele pequeno: anda umas cinco bolas na altura.

**Até onde ele vai** (`reach`, de 0 a 1): nas telas é 0,09, que cabe na folga de 14% que já existe em volta da bola. Com 1,
anda uma bola e meia para cada lado, como no desenho original. O resto (esticar, achatar, as faíscas) não diminui.

**Não empurra nada:** o lugar dele na tela continua parado. Só `transform` e `opacity` mudam.

**De um movimento para o outro** não há salto: o novo começa de onde o anterior o deixou.

**No sol,** a superfície gira e rola com ele. As outras formas já têm a animação delas.

**Fora de vista ou com "reduzir movimento",** ele para.

**As luzes** (cauda, anéis, faíscas) usam `bola-halo`, `bola-aro` e `astro-luz`.

**Origem:** desenhos do Igor (`conci-motion-behaviors.html`), com a mesma física e os mesmos tempos. No código, cada um é
uma classe em `concierge-movimento/motions/`, que não sabe nada de tela.
