-- Partidas em andamento. A ficha que o navegador recebe não fica aqui: só o resumo (hash) dela.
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
) STRICT;
CREATE INDEX partidas_por_idade ON partidas (criada_em);

-- Quem joga: um apelido e o hash da chave que prova que ele é seu.
CREATE TABLE jogadores (
  apelido_norm TEXT PRIMARY KEY,      -- sem acento, maiúscula ou pontuação: "João.B" e "joaob" são o mesmo
  apelido TEXT NOT NULL,
  chave_hash TEXT NOT NULL,
  criado_em INTEGER NOT NULL
) STRICT;

-- Melhor partida de cada pessoa em cada período: uma semana, como '2027-W01', ou 'geral'.
CREATE TABLE placar (
  periodo TEXT NOT NULL,
  apelido_norm TEXT NOT NULL REFERENCES jogadores (apelido_norm) ON DELETE CASCADE,
  pontos INTEGER NOT NULL CHECK (pontos > 0),
  acertos INTEGER NOT NULL CHECK (acertos > 0),
  duracao INTEGER NOT NULL,
  feito_em INTEGER NOT NULL,
  PRIMARY KEY (periodo, apelido_norm)
) STRICT;
CREATE INDEX placar_em_ordem ON placar (periodo, pontos DESC, duracao, feito_em);
