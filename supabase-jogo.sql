-- ============================================================
-- SACRAMENTO — banco de dados inicial (Supabase)
-- Contas (perfis) e personagens, com RLS básico.
--
-- Como usar: Supabase > seu projeto > SQL Editor > New query,
-- cole este arquivo inteiro e clique em Run.
-- Pode rodar de novo sem medo: ele não apaga dados existentes.
--
-- NENHUMA chave secreta aqui. Este arquivo só cria tabelas e
-- regras de segurança. Login/senha ficam na tabela interna
-- auth.users do Supabase, que a gente não mexe.
-- ============================================================

-- ------------------------------------------------------------
-- 1) PERFIS (uma linha por conta de jogador)
--    id = o mesmo id da conta no auth.users
-- ------------------------------------------------------------
create table if not exists public.perfis (
  id          uuid primary key references auth.users (id) on delete cascade,
  apelido     text,
  criado_em   timestamptz not null default now(),
  atualizado_em timestamptz not null default now()
);

comment on table public.perfis is 'Perfil publico de cada conta de jogador do Sacramento.';

-- ------------------------------------------------------------
-- 2) PERSONAGENS (vários por conta)
--    atributos / posicao / inventario em jsonb para o jogo
--    poder crescer sem precisar mudar a tabela toda hora.
-- ------------------------------------------------------------
create table if not exists public.personagens (
  id            uuid primary key default gen_random_uuid(),
  conta_id      uuid not null references auth.users (id) on delete cascade,
  nome          text not null,
  raca          text,
  profissao     text,
  aparencia     jsonb not null default '{}'::jsonb,  -- altura, fisionomia, cores etc.
  nivel         integer not null default 1 check (nivel >= 1),
  experiencia   bigint not null default 0 check (experiencia >= 0),
  atributos     jsonb not null default '{}'::jsonb,  -- forca, agilidade, vitalidade...
  posicao       jsonb not null default '{}'::jsonb,  -- mapa/zona, x, y, andar da masmorra
  inventario    jsonb not null default '[]'::jsonb,  -- itens, equipamentos, moedas
  criado_em     timestamptz not null default now(),
  atualizado_em timestamptz not null default now(),
  unique (nome)
);

comment on table public.personagens is 'Personagens dos jogadores. nome e unico no servidor inteiro.';

create index if not exists personagens_conta_id_idx
  on public.personagens (conta_id);

-- ------------------------------------------------------------
-- 3) atualizado_em automatico a cada alteracao
-- ------------------------------------------------------------
create or replace function public.tocar_atualizado_em()
returns trigger
language plpgsql
as $$
begin
  new.atualizado_em = now();
  return new;
end;
$$;

drop trigger if exists perfis_tocar_atualizado_em on public.perfis;
create trigger perfis_tocar_atualizado_em
  before update on public.perfis
  for each row execute function public.tocar_atualizado_em();

drop trigger if exists personagens_tocar_atualizado_em on public.personagens;
create trigger personagens_tocar_atualizado_em
  before update on public.personagens
  for each row execute function public.tocar_atualizado_em();

-- ------------------------------------------------------------
-- 4) SEGURANCA (RLS): cada jogador so ve e mexe no que e dele
-- ------------------------------------------------------------
alter table public.perfis enable row level security;
alter table public.personagens enable row level security;

-- Permissoes basicas para usuarios logados (o RLS abaixo filtra as linhas)
grant select, insert, update, delete on public.perfis to authenticated;
grant select, insert, update, delete on public.personagens to authenticated;

-- PERFIS: ver, criar e editar apenas o proprio perfil
drop policy if exists "perfil: ver o proprio" on public.perfis;
create policy "perfil: ver o proprio"
  on public.perfis for select
  to authenticated
  using (auth.uid() = id);

drop policy if exists "perfil: criar o proprio" on public.perfis;
create policy "perfil: criar o proprio"
  on public.perfis for insert
  to authenticated
  with check (auth.uid() = id);

drop policy if exists "perfil: editar o proprio" on public.perfis;
create policy "perfil: editar o proprio"
  on public.perfis for update
  to authenticated
  using (auth.uid() = id)
  with check (auth.uid() = id);

-- PERSONAGENS: ver, criar, editar e apagar apenas os proprios
drop policy if exists "personagem: ver os proprios" on public.personagens;
create policy "personagem: ver os proprios"
  on public.personagens for select
  to authenticated
  using (auth.uid() = conta_id);

drop policy if exists "personagem: criar os proprios" on public.personagens;
create policy "personagem: criar os proprios"
  on public.personagens for insert
  to authenticated
  with check (auth.uid() = conta_id);

drop policy if exists "personagem: editar os proprios" on public.personagens;
create policy "personagem: editar os proprios"
  on public.personagens for update
  to authenticated
  using (auth.uid() = conta_id)
  with check (auth.uid() = conta_id);

drop policy if exists "personagem: apagar os proprios" on public.personagens;
create policy "personagem: apagar os proprios"
  on public.personagens for delete
  to authenticated
  using (auth.uid() = conta_id);

-- ------------------------------------------------------------
-- Fim. Proximos passos (depois, com o jogo online):
-- - tela de login/cadastro no site usando o Supabase Auth
-- - salvar/carregar personagem ao entrar e sair do jogo
-- - tabelas futuras possiveis: itens do mundo, guildas,
--   ranking, marcas das criaturas deus
-- ============================================================
