# Segurança

Este arquivo é público de propósito: a proteção não depende de ninguém conhecer as regras. Aqui não há senha, chave nem endereço de servidor.

O atlas não tem login, e-mail nem pagamento. Mesmo assim há três coisas a proteger: a honestidade do ranking, o navegador de quem joga e o servidor.

## O ranking

A regra que sustenta o resto: **o navegador nunca diz quantos pontos fez**. Ele só manda qual alternativa escolheu. Sorteio, relógio, correção e placar ficam no servidor.

```mermaid
sequenceDiagram
  participant N as Navegador
  participant S as Servidor
  participant B as Banco
  N->>S: quero jogar
  S->>B: guarda a partida e a resposta certa
  S-->>N: ficha da partida + imagem + 4 nomes
  N->>S: pergunta 1, escolhi "br"
  S->>B: confere, soma e sorteia a próxima (uma vez só)
  S-->>N: certo, 10 pontos + próxima imagem
  Note over N,S: até o primeiro erro
  N->>S: ficha + apelido
  S->>B: a partida vale uma vez, com os pontos do banco
```

| Tentativa                                               | O que impede                                                                                                 |
| ------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------ |
| Mandar uma pontuação inventada                          | não existe campo de pontos em nenhum pedido                                                                  |
| Ler a resposta no código da página                      | a imagem vai dentro da mensagem, sem nome de arquivo nem código do país                                      |
| Mandar as quatro alternativas ao mesmo tempo            | a gravação só vale se a pergunta ainda for a mesma; as outras três são recusadas                             |
| Parar o relógio                                         | o tempo é contado no servidor: 15 segundos, com 3 de folga para a rede                                       |
| Reenviar a mesma partida, ou com outro apelido          | ela muda para "registrada" e não entra de novo                                                               |
| Prever o sorteio                                        | o sorteio usa o gerador seguro do sistema                                                                    |
| Pegar o apelido de alguém                               | o apelido fica preso a uma chave de 256 bits, guardada só no navegador do dono                               |
| Imitar um apelido                                       | acento, maiúscula e pontuação não contam, e letras de outros alfabetos não entram                            |
| Responder rápido demais                                 | ritmo que ninguém consegue manter encerra a partida ou fica fora do ranking                                  |
| Chamar o servidor a partir de outro site                | o pedido precisa vir da própria página                                                                       |
| Encher o servidor de pedidos                            | limite por visitante, por minuto, e tamanho máximo para cada pedido                                         |

**O que isso não impede.** As bandeiras são públicas. Um robô que compare a imagem com uma coleção de bandeiras e responda em ritmo de gente passa pela conferência. Uma pessoa com outra aba aberta também. Se acontecer, o próximo passo é o [Turnstile](https://developers.cloudflare.com/turnstile/), a verificação da Cloudflare contra robôs, na abertura da partida.

**Outros limites conhecidos**

- A contagem de pedidos da Cloudflare é [aproximada e separada por região](https://developers.cloudflare.com/workers/runtime-apis/bindings/rate-limit/). Serve contra abuso comum, não contra um ataque grande. Se o servidor cair, só o ranking para: o resto do site não depende dele.
- A bandeira do dia e os recordes ficam no navegador. Quem abrir as ferramentas do navegador consegue ver ou mudar os próprios. Por isso eles não entram no ranking.

## O navegador de quem joga

Todas as páginas saem com os cabeçalhos de [`public/_headers`](../public/_headers).

| Proteção                                       | Para que serve                                                                                                                        |
| ---------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------- |
| **CSP** (política de conteúdo)                 | o navegador só executa código do próprio site. Se um texto trouxer um `<script>`, ele não roda                                        |
| **Trusted Types**                              | só uma função do projeto pode transformar texto em desenho: `svg()`, em `src/base/dom.ts`. Todo o resto entra na página como texto    |
| `frame-ancestors 'none'`                       | ninguém coloca o site dentro de outra página para enganar o clique                                                                    |
| HSTS, `nosniff`, `Referrer-Policy: no-referrer` | conexão sempre cifrada, arquivo sempre lido como o que é, e nenhum site de fora sabe de onde você veio                                |

Nada vem de outro site: bandeiras, letras e código estão no projeto. Não há cookie nem rastreador.

## O que fica guardado

| Dado                                   | Onde            | Por quanto tempo                                                |
| -------------------------------------- | --------------- | --------------------------------------------------------------- |
| Apelido, pontos, acertos, tempo e data | banco do ranking | recorde geral: até a pessoa apagar. Semanas: as 8 últimas       |
| Resumo (hash) da chave do apelido      | banco do ranking | junto com o apelido                                             |
| Partida em andamento                   | banco do ranking | 1 dia                                                           |
| Endereço IP                            | não é gravado   | serve só para contar pedidos no minuto                          |
| Progresso, recordes, revisão e chave   | navegador       | até a pessoa limpar os dados                                    |

A chave nunca é gravada, só o resumo dela. Quem copiasse o banco não conseguiria se passar por ninguém. A Cloudflare, como toda hospedagem, vê o IP de quem acessa.

Quem joga apaga os próprios dados na tela Ranking, em "Apagar meu apelido e meus pontos".

## Dependências

- O site publicado leva só o código do projeto e duas letras. Os outros pacotes servem para montar e testar.
- `package-lock.json` fixa a versão e o resumo de cada pacote. Use `npm ci` para instalar exatamente o que foi testado.
- O GitHub Actions roda com permissão só de leitura e para se houver falha grave conhecida em algum pacote.

## Achou uma falha?

Avise em particular, pelo perfil de quem mantém o projeto, antes de abrir uma issue.
