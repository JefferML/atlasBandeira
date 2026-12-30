-- Abrir uma partida gravava três linhas: a tabela, o índice da chave e o índice da idade. O plano grátis tem um
-- teto de gravações por dia, e uma pessoa só, abrindo partidas sem parar, gastava boa parte dele.
-- WITHOUT ROWID guarda a linha dentro do próprio índice da chave: uma gravação. A faxina, uma vez por dia, lê a tabela toda.
-- As partidas duram um dia, então não há o que copiar: quem estiver no meio de uma começa outra.
DROP TABLE partidas;
CREATE TABLE partidas (
  ficha_hash TEXT PRIMARY KEY,
  numero INTEGER NOT NULL,            -- pergunta atual, a partir de 1
  codigo TEXT NOT NULL,               -- resposta certa da pergunta atual
  opcoes TEXT NOT NULL,               -- as quatro alternativas, separadas por vírgula
  usadas TEXT NOT NULL,               -- bandeiras que já saíram nesta partida
  pontos INTEGER NOT NULL DEFAULT 0 CHECK (pontos >= 0),
  acertos INTEGER NOT NULL DEFAULT 0 CHECK (acertos >= 0),
  duracao INTEGER NOT NULL DEFAULT 0, -- soma dos tempos de resposta, em milissegundos
  servida_em INTEGER NOT NULL,        -- quando a pergunta atual saiu do servidor
  criada_em INTEGER NOT NULL,
  estado TEXT NOT NULL DEFAULT 'aberta' CHECK (estado IN ('aberta', 'encerrada', 'registrada'))
) STRICT, WITHOUT ROWID;
