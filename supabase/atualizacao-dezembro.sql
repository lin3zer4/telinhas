-- =====================================================================
--  telinhas · atualização de dezembro/2026
--  Para o banco que JÁ EXISTE: Supabase > SQL Editor > New query,
--  cole tudo e clique em Run. Pode rodar mais de uma vez sem problema.
--  O que entra: a Stella, o banco de sugestões e o check-in do livro.
-- =====================================================================

-- 1) a Stella (a senha ela cria sozinha no site)
insert into membros (nome)
select 'stella' where not exists (select 1 from membros where lower(nome) = 'stella');

-- 2) banco de sugestões (livros e filmes)
create table if not exists sugestoes (
  id bigint generated always as identity primary key,
  tipo text not null check (tipo in ('livro','filme')),
  titulo text not null,
  titulo_original text default '',
  ano int,
  autor text default '',            -- autora/autor do livro ou direção do filme
  capa_url text default '',
  sinopse text default '',
  pais text default '',
  genero text default '',
  nota text default '',             -- "por que eu sugiro"
  fonte text not null default 'manual' check (fonte in ('openlibrary','tmdb','manual')),
  fonte_id text,
  sugerido_por uuid references membros on delete set null,
  criado_em timestamptz default now()
);
create unique index if not exists sugestoes_sem_repetir on sugestoes (tipo, fonte_id) where fonte_id is not null;

create table if not exists sugestoes_quero (
  sugestao_id bigint references sugestoes on delete cascade,
  membro_id uuid references membros on delete cascade,
  primary key (sugestao_id, membro_id)
);

-- 3) check-in do livro do mês
create table if not exists checkins (
  mes text not null,
  membro_id uuid references membros on delete cascade,
  vai boolean not null,
  atualizado_em timestamptz default now(),
  primary key (mes, membro_id)
);

-- segurança: todo mundo lê; cada uma mexe só no que é seu
alter table sugestoes enable row level security;
alter table sugestoes_quero enable row level security;
alter table checkins enable row level security;

drop policy if exists "ler sugestoes" on sugestoes;
drop policy if exists "ler quero" on sugestoes_quero;
drop policy if exists "ler checkins" on checkins;
drop policy if exists "membro sugere" on sugestoes;
drop policy if exists "minha sugestao edita" on sugestoes;
drop policy if exists "minha sugestao apaga" on sugestoes;
drop policy if exists "meu quero" on sugestoes_quero;
drop policy if exists "meu checkin" on checkins;

create policy "ler sugestoes" on sugestoes for select using (true);
create policy "ler quero" on sugestoes_quero for select using (true);
create policy "ler checkins" on checkins for select using (true);
create policy "membro sugere" on sugestoes for insert to authenticated with check (sugerido_por = eu());
create policy "minha sugestao edita" on sugestoes for update to authenticated using (sugerido_por = eu()) with check (sugerido_por = eu());
create policy "minha sugestao apaga" on sugestoes for delete to authenticated using (sugerido_por = eu());
create policy "meu quero" on sugestoes_quero for all to authenticated
  using (membro_id = eu()) with check (membro_id = eu());
create policy "meu checkin" on checkins for all to authenticated
  using (membro_id = eu()) with check (membro_id = eu());
