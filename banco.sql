-- ═══════════════════════════════════════════════════════════════
--  Minha Evolução — estrutura do banco (Supabase)
--
--  Cole este arquivo inteiro no SQL Editor do Supabase e clique RUN.
--  Cada usuário só enxerga as próprias evoluções.
-- ═══════════════════════════════════════════════════════════════

create table if not exists evolucoes (
  id             text primary key,
  usuario_id     uuid not null default auth.uid() references auth.users(id) on delete cascade,
  data           date not null,
  paciente       text not null default '',
  qpd            text not null default '',   -- Queixa principal e duração
  hda            text not null default '',   -- História da doença atual
  alergia        text not null default '',
  medicamentos   text not null default '',   -- Medicamentos em uso
  hpp            text not null default '',   -- História patológica pregressa
  hist_familiar  text not null default '',   -- Histórico familiar
  exame_acv      text not null default '',
  exame_ar       text not null default '',
  exame_abd      text not null default '',
  exame_ext      text not null default '',
  hd             text not null default '',   -- Hipótese diagnóstica
  conduta        text not null default '',
  prescricao     jsonb not null default '[]'::jsonb,   -- lista de medicamentos [{nome,concentracao,posologia}]
  do_plaud       boolean not null default false,   -- veio de uma transcrição do Plaud Note
  desenho        text,                               -- anotação à mão (Apple Pencil), PNG em base64
  removido       boolean not null default false,
  atualizado_em  timestamptz not null default now()
);

create index if not exists idx_evolucoes_sync on evolucoes (usuario_id, atualizado_em);

-- ── Notas de estudo: espaço livre (texto, fotos, escrita à mão) ──
create table if not exists notas_estudo (
  id             text primary key,
  usuario_id     uuid not null default auth.uid() references auth.users(id) on delete cascade,
  data           date not null,
  titulo         text not null default '',
  texto          text not null default '',
  imagens        jsonb not null default '[]'::jsonb,   -- fotos coladas/anexadas, em base64
  desenho        text,                                   -- escrita à mão (Apple Pencil), PNG em base64
  removido       boolean not null default false,
  atualizado_em  timestamptz not null default now()
);

create index if not exists idx_notas_estudo_sync on notas_estudo (usuario_id, atualizado_em);

-- ═══════════════════════════════════════════════════════════════
--  SEGURANÇA
--  Sem isto, qualquer pessoa com o endereço leria seus dados.
-- ═══════════════════════════════════════════════════════════════

alter table evolucoes enable row level security;
alter table notas_estudo enable row level security;

drop policy if exists evolucoes_tudo on evolucoes;
create policy evolucoes_tudo on evolucoes
  for all
  using (usuario_id = auth.uid())
  with check (usuario_id = auth.uid());

drop policy if exists notas_estudo_tudo on notas_estudo;
create policy notas_estudo_tudo on notas_estudo
  for all
  using (usuario_id = auth.uid())
  with check (usuario_id = auth.uid());

-- Sem isto, o Postgres nem deixa tentar a operação (antes mesmo de checar a
-- política acima). Quem decide o que cada usuário vê continua sendo a RLS.
grant usage on schema public to anon, authenticated;
grant select, insert, update, delete on evolucoes     to anon, authenticated;
grant select, insert, update, delete on notas_estudo   to anon, authenticated;

-- ═══════════════════════════════════════════════════════════════
--  Carimbo automático de atualização, para o sync incremental.
-- ═══════════════════════════════════════════════════════════════
create or replace function marcar_atualizacao()
returns trigger
language plpgsql
as $$
begin
  new.atualizado_em = now();
  return new;
end $$;

drop trigger if exists trg_evolucoes_atualiza on evolucoes;
create trigger trg_evolucoes_atualiza before insert or update on evolucoes
  for each row execute function marcar_atualizacao();

drop trigger if exists trg_notas_estudo_atualiza on notas_estudo;
create trigger trg_notas_estudo_atualiza before insert or update on notas_estudo
  for each row execute function marcar_atualizacao();
