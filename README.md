# Calculadora custo por uso

A calculadora da aula **"Custo por uso"**: o aluno escolhe dois produtos que já comprou, **um caro que ele usa muito** e **um barato que ele quase não usa** (os dois do slide da aula), e descobre quanto custa cada **hora de uso** de cada um. A conta é feita sozinha, enquanto o aluno digita, e no fim a calculadora compara os dois: quase sempre, **o mais caro sai mais barato por hora**.

- **A calculadora** (`index.html`): a abertura, os 2 produtos (cada um com o **I**, o **II** e o **III** do protótipo e o custo por hora embaixo) e a comparação. Veja [A calculadora](#a-calculadora).
- **O login** é o mesmo do Milionário em 3 passos, da Teoria das caixas, do Fluxo de Caixa e das Escolhas da Vanessa e da Karine, com o mesmo banco (Supabase): quem já tem conta lá entra aqui com o mesmo e-mail e a mesma senha (ou com o Google). O que o aluno escreve fica guardado na conta dele. Veja [O login e o banco](#o-login-e-o-banco).

Não tem build nem instalação: é uma página `.html` + alguns arquivos `.js` e `.css` estáticos, na identidade visual da Financial Experts (a mesma do Milionário em 3 passos). Para rodar, basta publicar a pasta no GitHub Pages (ou abrir o `index.html` no navegador, com internet, por causa do login). Ela foi feita primeiro para o celular: os alunos entram pelo QR code do slide.

---

## A calculadora

1. **A abertura.** O título ("Quanto custa cada hora de uso?"), o que fazer em 3 linhas (Produto 1: caro e muito usado; Produto 2: barato e quase não usado; preencher o I, o II e o III).

2. **Os 2 produtos.** Um cartão por produto, lado a lado no computador (com o **×** do slide entre eles) e um embaixo do outro no celular. O Produto 1 é azul; o Produto 2, âmbar. Cada cartão tem:

   | Campo | O que o aluno escreve |
   | --- | --- |
   | Que produto é esse? *(opcional)* | o nome ("Fone de ouvido"), que aparece na comparação |
   | **I** Quanto você pagou | o preço, em reais |
   | **II** Quanto tempo você usa | as horas, **por dia** (o padrão, como no protótipo), **por semana** ou **por mês** |
   | **III** Por quantos anos vai usar | os anos (aceita vírgula: meio ano é 0,5) |

   Embaixo, em verde (o que a calculadora calcula), o **custo por hora de uso** e a conta por extenso, pra o aluno ver de onde o número saiu: "R$ 150,00 ÷ 2.190 horas de uso · 3 horas por dia × 365 dias × 2 anos". Enquanto falta alguma coisa, a caixa diz o quê ("Falta preencher II e III"). O cartão mostra quantos dos 3 campos já foram preenchidos e, com a conta feita, "Calculado".

   - **Por dia, por semana ou por mês.** Pra o produto quase sem uso, "1 hora por semana" é mais fácil de pensar que "0,14 hora por dia". Na conta, um ano tem 365 dias, 52 semanas ou 12 meses.
   - **As ajudas.** Com vírgula, as horas e os anos ganham a tradução embaixo: "0,5" hora vira "= 30 min por dia" e "1,5" ano, "= 1 ano e 6 meses".
   - **Os erros.** Zero (no preço, nas horas ou nos anos) não dá pra dividir: a mensagem aparece quando o aluno sai do campo (enquanto ele escreve "0,5", o "0" ainda não é erro). Também não passam mais de 24 horas por dia, 168 por semana ou 744 por mês, nem mais de 100 anos.
   - **Os números.** No preço, os pontos de milhar aparecem sozinhos ("1500" vira "1.500") e, ao sair do campo, o número se completa ("1.500,00"). As horas e os anos aceitam só algarismos e uma vírgula. O teclado do celular é o numérico, e o "Próximo" dele leva pro campo seguinte (do I ao III, e do Produto 1 pro Produto 2).
   - Um custo por hora muito pequeno não vira "R$ 0,00": aparecem as casas que precisa ("R$ 0,0037").

3. **A comparação ("Qual sai mais barato?").** Enquanto um dos produtos não tem a conta feita, ela diz o que falta em cada um. Com os dois:

   - **O veredito**, numa faixa escura: o título e a frase, com os nomes que o aluno escreveu. Os casos ("caro" e "barato" são pelo preço que o aluno escreveu, não pelo número do cartão):

     | Quando | O título |
     | --- | --- |
     | o produto que custou mais sai mais barato por hora (a lição da aula) | **O mais caro saiu mais barato** — "Por hora de uso, o Produto 2 (Garrafinha) custa 30 vezes mais que o Produto 1 (Fone de ouvido), que custou R$ 125,00 a mais na compra." |
     | o que custou menos também sai mais barato por hora | **O mais barato também saiu mais barato** |
     | os dois custaram o mesmo | **Mesmo preço, uso diferente** |
     | os dois saem pelo mesmo custo por hora | **Empate no custo por hora** |

     A diferença aparece em "vezes" quando é de 2 vezes ou mais, e em % abaixo disso ("45% a mais").
   - **A legenda**, com o nome de cada produto e o selo **Mais barato por hora** no que ganhou.
   - **A conta em barras**, do jeito da fórmula: **Quanto custou** ÷ **Horas de uso** = **Custo por hora de uso**. Cada gráfico tem as duas barras na cor de cada produto, com o valor na ponta. Dá pra ver a inversão: a barra do Produto 1 é a maior no preço e nas horas, e a menor no custo por hora.
   - **A lição**, embaixo ("O preço da etiqueta não conta tudo: quanto mais você usa um produto, menos custa cada hora de uso.").

Ao lado do título "Os seus dois produtos", um aviso mostra onde está guardado: **Salvo na sua conta**, **Salvando…** ou **Salvo só neste navegador** (com o motivo ao parar o mouse em cima).

**Apagar e começar de novo** apaga os dois produtos (na conta e no navegador). Pergunta antes.

### Acessibilidade

- As cores dos produtos (azul `#2A6FD6` e âmbar `#C2850E`; no escuro, `#3A7FE4` e `#C08A1E`) foram testadas pra daltonismo e contraste (azul × violeta não passava). Além da cor, cada barra tem o nome do produto escrito do lado.
- Os textos passam de 4,5:1 de contraste nos dois temas, e a borda dos campos passa de 3:1.
- Cada campo tem o rótulo completo pra quem usa leitor de tela ("Campo II: Quanto tempo você usa, em horas, produto 1"), o erro fica ligado ao campo e o custo por hora é anunciado quando muda.
- O "por dia / por semana / por mês" são botões de rádio de verdade: funcionam com as setas do teclado, e a área de toque tem 44 px de altura.
- Quem pede menos movimento no sistema operacional não vê animação nenhuma.

---

## O login e o banco

A página abre numa tela de **Entrar / Criar conta**, a mesma do Milionário em 3 passos, e com o **mesmo banco**: o projeto Supabase `xorqsuqjmvkyzgagdxfz`, em [`frontend/js/config.js`](frontend/js/config.js). A calculadora só aparece depois que o aluno entra. No alto, ficam o nome dele e o botão **Sair**.

- **Criar conta** pede o nome completo, o e-mail e uma senha de pelo menos 6 caracteres. O nome vai pros dados do login e pra tabela `profiles` (a mesma dos outros sistemas).
- **Continuar com o Google** entra com a conta do Google, sem senha (o `google-auth.js` é a mesma cópia dos outros sistemas).
- **Esqueceu a senha?** manda um link pro e-mail, que volta pra esta página.

A tela de entrar tem dois lados. Num fica a **capa**, que é só deste sistema: o nome, um título, uma frase, dois celulares com telas de verdade e uma figura. No outro, o **cartão de entrar**, igual em todos os sistemas. O visual é o `frontend/css/login.css`, uma **cópia idêntica em todos**: o que mudar num, copie pros outros. Os textos ficam nos `data-*` do `<section id="view-auth">`, no `index.html`, e as imagens, em `frontend/img/login/`: `custo-…` (`-1` é o celular da frente, `-2` o de trás, cada um no claro e no escuro, e `-figura`). Os celulares são fotos das telas: se uma delas mudar muito, troque o arquivo por uma foto nova, com o mesmo nome e o mesmo tamanho.

No topo da página fica o botão **Acessar outros sistemas**, que leva para a página com todos os sistemas da Financial Experts (https://financialexperts.github.io/Todos-os-Sistemas/). Na tela estreita ele encurta para "Outros sistemas" e, depois de entrar, fica só o ícone. O visual dele é o `frontend/css/outros-sistemas.css`, também uma cópia idêntica em todos.

### Onde fica guardado

Na tabela **`worksheets`**, a mesma do Milionário em 3 passos (já criada): uma linha por aluno e por folha, separadas pela coluna `sheet`. Aqui, `sheet` é **`custo-por-uso`**.

| Coluna | O que guarda |
| --- | --- |
| `user_id` | o aluno (a conta do login); com `sheet`, é a chave da linha |
| `sheet` | `custo-por-uso` |
| `player_name` | o nome que o aluno cadastrou no login (pra achar no painel) |
| `data` | o que o aluno escreveu: `{ "id do campo": "texto" }` (os ids estão no `backend/js/produtos.js`: `p1_nome`, `p1_preco`, `p1_horas`, `p1_periodo`, `p1_anos` e os mesmos com `p2_`). O período só aparece quando não é "por dia" (`"semana"` ou `"mes"`) |
| `updated_at` | quando mudou pela última vez |

Cada aluno só lê, grava e apaga a própria linha (RLS). Sem acesso à tabela (ou sem internet), a calculadora funciona igual: fica guardada só naquele navegador, e o aviso no alto diz **Salvo só neste navegador**. Ao abrir, vale a versão mais nova (a do banco ou a do navegador), e a cada mudança ela vai pro banco um instante depois que o aluno para de digitar. O custo por hora e a comparação não ficam guardados: saem de novo do que o aluno escreveu.

Pra os links do e-mail (trocar a senha, confirmar a conta) e o **Continuar com o Google** voltarem pra este sistema, o endereço dele tem que estar em **Authentication → URL Configuration → Redirect URLs**, no painel do Supabase (no GitHub Pages, algo como `https://financialexperts.github.io/<nome-do-repositório>/**`).

---

## Estrutura de arquivos

```
index.html                      a calculadora: a abertura, os 2 produtos e a comparação
frontend/
  css/styles.css                o visual da Financial Experts (o mesmo do Milionário em 3 passos):
                                cores, cartões, botões, ícones animados e o login
  css/custo.css                 o visual que é só desta página: os cartões, os campos, o
                                por dia / semana / mês, o resultado e a comparação
  img/                          logos e favicon
  css/login.css                 a tela de entrar (a mesma em todos os sistemas)
  css/outros-sistemas.css       o botão Acessar outros sistemas (o mesmo em todos)
  img/login/                    as imagens da capa da tela de entrar
  img/link-*.jpg                a imagem da prévia do link (WhatsApp)
  js/config.js                  o projeto Supabase do login (o mesmo dos outros sistemas)
  js/supabaseClient.js          liga o cliente do Supabase (cópia idêntica)
  js/auth.js                    a tela de entrar / criar conta / esqueci a senha
  js/google-auth.js             o botão "Continuar com o Google" (cópia idêntica)
  js/session.js                 o login: qual tela aparece, quem entrou, o botão de sair
  js/ui.js                      tema claro/escuro, o brilho do vidro e as animações dos ícones
  js/format.js                  formatação do dinheiro, do custo por hora, das horas e dos anos
  js/icons.js                   os desenhos dos ícones
  js/parse.js                   lê o número que o aluno digitou ("4.000,00", "0,5")
  js/mask.js                    a máscara do preço: os pontos de milhar enquanto o aluno digita
  js/sheet.js                   o estado: o que o aluno escreveu e o guardar no navegador
  js/sync.js                    o guardar no banco (tabela worksheets)
  js/calc-view.js               os cartões, os campos, as contas na tela e a comparação
  js/calc-app.js                liga tudo: abrir e apagar
backend/
  js/produtos.js                os 2 produtos, os campos (I, II, III), os períodos e a conta
                                do custo por hora
```

Os arquivos em `backend/js/` não tocam no DOM: são os dados e a conta. O `sheet.js`, o `sync.js`, o `parse.js`, o `mask.js` e o `format.js` também não.

---

## Onde mexer para mudar cada coisa

| Para mudar… | Edite |
| --- | --- |
| Os títulos e os textos dos 2 produtos | `LIST`, em `backend/js/produtos.js` |
| Os rótulos dos campos (I, II, III e o nome) | `camposDe()`, em `backend/js/produtos.js` (o `id` não deve mudar: o que os alunos escreveram nele se perde) |
| Por dia / por semana / por mês (os dias, as semanas e os meses de um ano, o máximo de horas) | `PERIODOS`, em `backend/js/produtos.js` |
| O máximo de anos (100) | `ANOS_MAX`, em `backend/js/produtos.js` |
| A conta do custo por hora e as mensagens de erro | `conta()`, em `backend/js/produtos.js` |
| O veredito e a lição da comparação | `veredito()`, no `frontend/js/calc-view.js` |
| As cores dos 2 produtos | `--p1` e `--p2`, no começo do `frontend/css/custo.css` (teste o par pra daltonismo antes de trocar) |
| Os textos fixos (o título, o que fazer, o rodapé) | o `index.html` |
| O aviso de onde está guardado | `STATUS`, no `frontend/js/calc-view.js` |
| A tabela e o nome da folha no banco | `TABLE` e `SHEET`, no `frontend/js/sync.js` |
| **Login:** o projeto Supabase | `frontend/js/config.js` |
| Os textos da capa da tela de entrar | `data-tag`, `data-title` e `data-text`, no `<section id="view-auth">` do `index.html` |

---

## O que fica guardado

- **Os 2 produtos**, no banco (tabela `worksheets`) e no navegador, na chave `custo-por-uso:` + o id da conta. Num computador compartilhado, cada aluno vê só os dele.
- **O tema** claro ou escuro, na chave `tema` (a mesma dos outros sistemas). Quem nunca trocou o tema vê o claro.
- **A sessão do login**, guardada pelo próprio Supabase.
