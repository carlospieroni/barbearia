-- Cria as tabelas do site. Rode com: npm run banco
-- Pode rodar mais de uma vez: o que já existe não é apagado.

-- Necessário para a regra "sem_choque", logo abaixo.
CREATE EXTENSION IF NOT EXISTS btree_gist;

CREATE TABLE IF NOT EXISTS reservas (
  codigo uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  barbeiro_id text NOT NULL,
  servico_id text NOT NULL,

  -- Copiados no momento da reserva: mudar o serviço depois não altera isto.
  servico_nome text NOT NULL,
  preco_centavos integer NOT NULL CHECK (preco_centavos >= 0),

  inicio timestamptz NOT NULL,
  fim timestamptz NOT NULL,
  cliente_nome text NOT NULL,
  cliente_telefone text NOT NULL,
  criada_em timestamptz NOT NULL DEFAULT now(),
  cancelada_em timestamptz, -- vazio = reserva ativa

  CHECK (fim > inicio),

  -- O banco recusa duas reservas ativas do mesmo barbeiro que se choquem,
  -- mesmo que dois clientes confirmem no mesmo instante.
  -- '[)' permite que uma comece exatamente quando a outra termina.
  CONSTRAINT sem_choque EXCLUDE USING gist (
    barbeiro_id WITH =,
    tstzrange(inicio, fim, '[)') WITH &&
  ) WHERE (cancelada_em IS NULL)
);

-- Por que o cliente cancelou. É opcional. Fica separado da criação da tabela
-- para chegar também aos bancos que já tinham reservas.
ALTER TABLE reservas ADD COLUMN IF NOT EXISTS motivo_cancelamento text NOT NULL DEFAULT '';

-- Corte da galeria que o cliente escolheu. Vazio = não escolheu nenhum.
ALTER TABLE reservas ADD COLUMN IF NOT EXISTS corte_nome text NOT NULL DEFAULT '';

-- Períodos em que um barbeiro não atende: folga, feriado, férias, consulta.
-- Cada linha vale para um barbeiro em um dia. Férias viram várias linhas com
-- o mesmo "grupo", para poder remover todas de uma vez.
CREATE TABLE IF NOT EXISTS bloqueios (
  codigo uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  grupo uuid NOT NULL,
  barbeiro_id text NOT NULL,
  inicio timestamptz NOT NULL,
  fim timestamptz NOT NULL,
  motivo text NOT NULL DEFAULT '',
  CHECK (fim > inicio)
);

CREATE INDEX IF NOT EXISTS bloqueios_por_inicio ON bloqueios (inicio);

-- Serviços e barbeiros. O dono edita em /painel/cadastro.
-- Nada é apagado: com ativo = false, some do site e o histórico continua.
CREATE TABLE IF NOT EXISTS servicos (
  id text PRIMARY KEY DEFAULT gen_random_uuid()::text,
  nome text NOT NULL,
  preco_centavos integer NOT NULL CHECK (preco_centavos >= 0),
  duracao_min integer NOT NULL CHECK (duracao_min > 0),
  ativo boolean NOT NULL DEFAULT true,
  criado_em timestamptz NOT NULL DEFAULT clock_timestamp() -- define a ordem na lista
);

CREATE TABLE IF NOT EXISTS barbeiros (
  id text PRIMARY KEY DEFAULT gen_random_uuid()::text,
  nome text NOT NULL,
  email text NOT NULL,
  cor text NOT NULL,
  dias integer[] NOT NULL, -- 0 = domingo ... 6 = sábado
  -- Horas em texto, como "09:00". Almoço vazio = não para.
  chega text NOT NULL,
  sai text NOT NULL,
  almoco_inicio text,
  almoco_fim text,
  ativo boolean NOT NULL DEFAULT true,
  criado_em timestamptz NOT NULL DEFAULT clock_timestamp()
);

-- Contas dos clientes. A senha é guardada só como resumo (lib/senha.js).
CREATE TABLE IF NOT EXISTS clientes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  nome text NOT NULL,
  telefone text NOT NULL,
  email text NOT NULL UNIQUE CHECK (email = lower(email)),
  senha text NOT NULL,
  termos_versao text NOT NULL, -- qual texto o cliente aceitou
  termos_aceitos_em timestamptz NOT NULL DEFAULT now(),
  criado_em timestamptz NOT NULL DEFAULT now()
);

-- Vazio = reservou sem conta, ou apagou a conta depois.
ALTER TABLE reservas ADD COLUMN IF NOT EXISTS cliente_id uuid
  REFERENCES clientes (id) ON DELETE SET NULL;
CREATE INDEX IF NOT EXISTS reservas_por_cliente ON reservas (cliente_id);

-- Vazio = o cliente ainda não abriu o link de confirmação.
ALTER TABLE clientes ADD COLUMN IF NOT EXISTS email_confirmado_em timestamptz;

-- Conta as reservas futuras de cada telefone (lib/reservas.js).
CREATE INDEX IF NOT EXISTS reservas_por_telefone ON reservas (cliente_telefone)
  WHERE cancelada_em IS NULL;

-- Tentativas de entrar, criar conta e reservar (lib/limite.js).
CREATE TABLE IF NOT EXISTS tentativas (
  chave text PRIMARY KEY, -- resumo do IP ou do e-mail, não o valor
  total integer NOT NULL,
  vence_em timestamptz NOT NULL
);

-- E-mails que ainda não saíram (lib/avisos.js). A linha é apagada quando o
-- Resend aceita o e-mail.
CREATE TABLE IF NOT EXISTS avisos_pendentes (
  reserva uuid NOT NULL REFERENCES reservas (codigo) ON DELETE CASCADE,
  quem text NOT NULL CHECK (quem IN ('barbeiro', 'cliente')),
  falhou boolean NOT NULL DEFAULT false,
  tentado_em timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (reserva, quem)
);
