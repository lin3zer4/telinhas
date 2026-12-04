-- =====================================================================
--  telinhas · atualização "estantes e sorteio" (dezembro/2026)
--  Para o banco que JÁ EXISTE: Supabase > SQL Editor > New query,
--  cole tudo e clique em Run. Pode rodar mais de uma vez.
--  (Precisa ter rodado antes o atualizacao-dezembro.sql.)
-- =====================================================================

-- cada uma tem a própria estante: o mesmo livro pode estar em várias estantes
drop index if exists sugestoes_sem_repetir;
create unique index if not exists estante_sem_repetir on sugestoes (sugerido_por, tipo, fonte_id) where fonte_id is not null;

-- indicação do mês: cada uma escolhe 1 livro e 1 filme da própria estante para o sorteio
create table if not exists indicacoes (
  mes text not null,                                  -- '2027-01'
  tipo text not null check (tipo in ('livro','filme')),
  membro_id uuid references membros on delete cascade,
  sugestao_id bigint references sugestoes on delete cascade,  -- vazio = "não vou indicar"
  criado_em timestamptz default now(),
  primary key (mes, tipo, membro_id)
);

-- resultado do sorteio (um por mês e tipo)
create table if not exists sorteios (
  mes text not null,
  tipo text not null check (tipo in ('livro','filme')),
  sugestao_id bigint references sugestoes on delete set null,
  sorteado_por uuid references membros on delete set null,
  sorteado_em timestamptz default now(),
  primary key (mes, tipo)
);

alter table indicacoes enable row level security;
alter table sorteios enable row level security;

drop policy if exists "ler indicacoes" on indicacoes;
drop policy if exists "minha indicacao" on indicacoes;
drop policy if exists "ler sorteios" on sorteios;
drop policy if exists "membro sorteia" on sorteios;
drop policy if exists "quem sorteou desfaz" on sorteios;

create policy "ler indicacoes" on indicacoes for select using (true);
-- só dá para indicar um item da PRÓPRIA estante
create policy "minha indicacao" on indicacoes for all to authenticated
  using (membro_id = eu())
  with check (membro_id = eu() and (sugestao_id is null or exists (select 1 from sugestoes s where s.id = sugestao_id and s.sugerido_por = eu() and s.tipo = indicacoes.tipo)));
create policy "ler sorteios" on sorteios for select using (true);
-- o sorteado precisa ser uma das indicações daquele mês
create policy "membro sorteia" on sorteios for insert to authenticated
  with check (sorteado_por = eu() and exists (select 1 from indicacoes i where i.mes = sorteios.mes and i.tipo = sorteios.tipo and i.sugestao_id = sorteios.sugestao_id));
create policy "quem sorteou desfaz" on sorteios for delete to authenticated using (sorteado_por = eu());
