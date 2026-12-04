-- =====================================================================
--  telinhas · banco de dados (Supabase)
--  Cole tudo no Supabase > SQL Editor > New query e clique em Run.
--  Quem tem o link pode LER. Só quem entrou na conta pode ESCREVER,
--  e cada uma só mexe nos próprios votos, presenças e capítulo.
-- =====================================================================

-- membros do clube (uma linha por amiga, ligada à conta dela)
create table if not exists membros (
  id uuid primary key default gen_random_uuid(),
  user_id uuid unique references auth.users on delete set null,
  nome text not null,
  mes_aniversario int check (mes_aniversario between 1 and 12),
  dia_aniversario int check (dia_aniversario between 1 and 31),
  icone text default ''
);

-- agenda: encontros, sessões e eventinhos
create table if not exists eventos (
  id bigint generated always as identity primary key,
  data date not null,
  titulo text not null,
  tipo text not null default 'encontro' check (tipo in ('livro','filme','encontro','evento')),
  descricao text default '',
  local text default '',
  criado_em timestamptz default now()
);

-- quem vai em cada evento
create table if not exists presencas (
  evento_id bigint references eventos on delete cascade,
  membro_id uuid references membros on delete cascade,
  status text not null check (status in ('vou','talvez','nao')),
  primary key (evento_id, membro_id)
);

-- filmes de cada mês (mes = '2026-11'): escolhas de aniversário e opções de votação
create table if not exists filmes (
  id bigint generated always as identity primary key,
  mes text not null,
  titulo text not null,
  titulo_br text default '',
  ano int,
  pais text default '',
  diretor text default '',
  poster_url text default '',
  streaming text default '',
  drive_url text default '',
  trailer_url text default '',
  nota text default '',
  sinopse text default '',
  genero text default '',
  fora_dos_eua boolean not null default false,
  tipo text not null default 'votacao' check (tipo in ('votacao','escolha')),
  criado_por uuid references membros on delete set null,
  criado_em timestamptz default now()
);

-- votos (um por pessoa por filme; o site deixa só um por mês)
create table if not exists votos (
  filme_id bigint references filmes on delete cascade,
  membro_id uuid references membros on delete cascade,
  primary key (filme_id, membro_id)
);

-- em que capítulo cada uma está
create table if not exists leitura (
  livro text not null,
  membro_id uuid references membros on delete cascade,
  capitulo int not null default 0,
  atualizado_em timestamptz default now(),
  primary key (livro, membro_id)
);

-- estrelas e review curta de cada uma (livro ou filme)
create table if not exists avaliacoes (
  tipo text not null check (tipo in ('livro','filme')),
  item text not null,               -- id do livro (ex.: 'redoma-de-vidro') ou id do filme
  membro_id uuid references membros on delete cascade,
  estrelas numeric(2,1) not null check (estrelas between 0.5 and 5 and estrelas * 2 = floor(estrelas * 2)),
  texto text default '',
  spoiler boolean not null default false,
  publica boolean not null default true,   -- false = review secreta, só a autora vê
  atualizado_em timestamptz default now(),
  primary key (tipo, item, membro_id)
);

-- estantes: os livros e filmes (DVDs) de cada uma, que podem virar indicação do mês
-- (os dados vêm do Open Library e do TMDB pela busca do site, ou são digitados à mão)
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
  fonte_id text,                    -- id no Open Library / TMDB (evita repetir a mesma sugestão)
  sugerido_por uuid references membros on delete set null,
  criado_em timestamptz default now()
);
create unique index if not exists estante_sem_repetir on sugestoes (sugerido_por, tipo, fonte_id) where fonte_id is not null;

-- "eu também quero!" nas sugestões
create table if not exists sugestoes_quero (
  sugestao_id bigint references sugestoes on delete cascade,
  membro_id uuid references membros on delete cascade,
  primary key (sugestao_id, membro_id)
);

-- check-in do livro do mês (mes = '2026-12'): vai participar da leitura ou não
create table if not exists checkins (
  mes text not null,
  membro_id uuid references membros on delete cascade,
  vai boolean not null,
  atualizado_em timestamptz default now(),
  primary key (mes, membro_id)
);

-- quem sou eu (membro ligado à conta logada)
create or replace function eu() returns uuid
language sql stable security definer set search_path = public as $$
  select id from membros where user_id = auth.uid()
$$;

-- ---------- segurança (RLS) ----------
alter table membros   enable row level security;
alter table eventos   enable row level security;
alter table presencas enable row level security;
alter table filmes    enable row level security;
alter table votos     enable row level security;
alter table leitura   enable row level security;
alter table avaliacoes enable row level security;
alter table sugestoes enable row level security;
alter table sugestoes_quero enable row level security;
alter table checkins  enable row level security;

-- todo mundo com o link pode ler
create policy "ler membros"   on membros   for select using (true);
create policy "ler eventos"   on eventos   for select using (true);
create policy "ler presencas" on presencas for select using (true);
create policy "ler filmes"    on filmes    for select using (true);
create policy "ler votos"     on votos     for select using (true);
create policy "ler leitura"   on leitura   for select using (true);
create policy "ler sugestoes" on sugestoes for select using (true);
create policy "ler quero"     on sugestoes_quero for select using (true);
create policy "ler checkins"  on checkins  for select using (true);
create policy "ler avaliacoes publicas" on avaliacoes for select using (publica); -- as secretas, só a autora (política "minha avaliacao")

-- perfis tipo Netflix: na primeira vez, a amiga escolhe o perfil e cria a senha.
-- Esta função liga a conta nova ao perfil, só se o perfil ainda não tiver dona.
create or replace function reivindicar_perfil(p_membro uuid) returns boolean
language plpgsql security definer set search_path = public as $$
begin
  if auth.uid() is null then return false; end if;
  if exists (select 1 from membros where user_id = auth.uid()) then
    return exists (select 1 from membros where id = p_membro and user_id = auth.uid());
  end if;
  update membros set user_id = auth.uid() where id = p_membro and user_id is null;
  return found;
end $$;
revoke execute on function eu() from public, anon;
revoke execute on function reivindicar_perfil(uuid) from public, anon;
grant execute on function eu() to authenticated;
grant execute on function reivindicar_perfil(uuid) to authenticated;

-- cada uma edita o próprio cadastro (mês de aniversário)
create policy "editar meu cadastro" on membros for update to authenticated
  using (user_id = auth.uid()) with check (user_id = auth.uid());

-- agenda e filmes: qualquer membro logado cria e apaga
create policy "membro cria evento"  on eventos for insert to authenticated with check (eu() is not null);
create policy "membro edita evento" on eventos for update to authenticated using (eu() is not null);
create policy "membro apaga evento" on eventos for delete to authenticated using (eu() is not null);
create policy "membro sugere filme" on filmes  for insert to authenticated with check (eu() is not null);
create policy "membro apaga filme"  on filmes  for delete to authenticated using (eu() is not null);
create policy "membro edita filme"  on filmes  for update to authenticated using (eu() is not null);

-- presença, voto e capítulo: só os próprios
create policy "minha presenca" on presencas for all to authenticated
  using (membro_id = eu()) with check (membro_id = eu());
create policy "meu voto" on votos for all to authenticated
  using (membro_id = eu()) with check (membro_id = eu());
create policy "minha leitura" on leitura for all to authenticated
  using (membro_id = eu()) with check (membro_id = eu());
create policy "minha avaliacao" on avaliacoes for all to authenticated
  using (membro_id = eu()) with check (membro_id = eu());

-- sugestões: qualquer membro sugere; só quem sugeriu edita ou apaga
create policy "membro sugere" on sugestoes for insert to authenticated with check (sugerido_por = eu());
create policy "minha sugestao edita" on sugestoes for update to authenticated using (sugerido_por = eu()) with check (sugerido_por = eu());
create policy "minha sugestao apaga" on sugestoes for delete to authenticated using (sugerido_por = eu());
-- "quero!" e check-in: só os próprios
create policy "meu quero" on sugestoes_quero for all to authenticated
  using (membro_id = eu()) with check (membro_id = eu());
create policy "meu checkin" on checkins for all to authenticated
  using (membro_id = eu()) with check (membro_id = eu());

-- fotos de perfil (Storage): cada uma só envia e troca a própria foto
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('avatares', 'avatares', true, 1048576, array['image/jpeg'])
on conflict (id) do nothing;
create policy "foto: ver a propria" on storage.objects for select to authenticated
  using (bucket_id = 'avatares' and name = public.eu()::text || '.jpg');
create policy "foto: envio da propria" on storage.objects for insert to authenticated
  with check (bucket_id = 'avatares' and name = public.eu()::text || '.jpg');
create policy "foto: troca da propria" on storage.objects for update to authenticated
  using (bucket_id = 'avatares' and name = public.eu()::text || '.jpg')
  with check (bucket_id = 'avatares' and name = public.eu()::text || '.jpg');
create policy "foto: apaga a propria" on storage.objects for delete to authenticated
  using (bucket_id = 'avatares' and name = public.eu()::text || '.jpg');

-- ---------- primeiros dados ----------
insert into eventos (data, titulo, tipo, descricao, local) values
  ('2026-12-05', 'Discussão: A Redoma de Vidro + filmes', 'encontro', '', 'a combinar');

-- =====================================================================
--  As meninas do clube. Os perfis já nascem aqui; a senha cada uma cria
--  sozinha no site, na primeira vez que escolher o próprio perfil.
-- =====================================================================
insert into membros (nome, dia_aniversario, mes_aniversario)
select * from (values ('line', 12, 11), ('andy', 26, 11), ('Yas', 11, 4), ('Isa', 19, 4), ('Vi', 15, 5), ('Liv', 25, 1), ('carlinhos', null::int, null::int), ('duds', 10, 4), ('stella', null::int, null::int)) v(nome, dia, mes)
where not exists (select 1 from membros);

-- Filmes de novembro (escolhas de aniversário da andy e da line)
insert into filmes (mes, titulo, titulo_br, ano, pais, diretor, genero, nota, sinopse, poster_url, streaming, drive_url, trailer_url, fora_dos_eua, tipo, criado_por)
select v.mes, v.titulo, v.titulo_br, v.ano, v.pais, v.diretor, v.genero, v.nota, v.sinopse, v.poster_url, v.streaming, v.drive_url, v.trailer_url, v.fora_dos_eua, v.tipo, (select id from membros where nome = v.dona) from (values
  ('2026-11', 'Les Parapluies de Cherbourg', 'Os Guarda-Chuvas do Amor', 1964, 'França', 'Jacques Demy', 'musical, romance', 'musical todo cantado, em tons pastel', 'Em Cherbourg, no fim dos anos 1950, Geneviève ajuda a mãe na loja de guarda-chuvas da família e vive um amor de juventude com Guy, um mecânico. Quando ele é convocado para servir na Guerra da Argélia, a distância e as escolhas de cada um colocam esse amor à prova. Todos os diálogos são cantados, ao som de Michel Legrand.', 'fotos/posters/parapluies-de-cherbourg.jpg', 'Globoplay', 'https://drive.google.com/file/d/1PjAqUJScG819i4DKPMrdcWoGVCtQGTg0/view?usp=drive_link', 'https://www.youtube.com/watch?v=a8PJwGXCpjk', true, 'escolha', 'andy'),
  ('2026-11', 'Waves', 'As Ondas', 2019, 'EUA', 'Trey Edward Shults', 'drama', 'drama de família com trilha de Frank Ocean', 'Na Flórida, Tyler é um atleta do ensino médio pressionado pelo pai a ser sempre o melhor. Entre treinos, uma lesão escondida e o namoro com Alexis, a pressão vai crescendo até mudar a vida da família inteira. Um retrato intenso sobre amor, culpa e perdão, contado com cores fortes e trilha de Frank Ocean e Tame Impala.', 'fotos/posters/waves.jpg', '', 'https://drive.google.com/file/d/1p-wrwjQP3wl9Ti48QQvypOF4nYJ2okK_/view?usp=drive_link', 'https://www.youtube.com/watch?v=vmmlyOZ9Dfg', false, 'escolha', 'line')
) v(mes, titulo, titulo_br, ano, pais, diretor, genero, nota, sinopse, poster_url, streaming, drive_url, trailer_url, fora_dos_eua, tipo, dona)
where not exists (select 1 from filmes where mes = '2026-11');
--
-- Se você já tinha rodado o schema antes, rode também:
-- alter table filmes add column if not exists titulo_br text default '';
-- alter table filmes add column if not exists streaming text default '';
-- alter table filmes add column if not exists drive_url text default '';
-- alter table filmes add column if not exists trailer_url text default '';
-- alter table filmes add column if not exists nota text default '';
-- alter table filmes add column if not exists sinopse text default '';
-- alter table filmes add column if not exists genero text default '';
-- alter table membros add column if not exists icone text default '';
-- alter table avaliacoes add column if not exists publica boolean not null default true;
-- alter policy "ler avaliacoes" on avaliacoes using (publica);
-- insert into membros (nome) select 'carlinhos' where not exists (select 1 from membros where lower(nome) = 'carlinhos');
-- create policy "membro edita filme" on filmes for update to authenticated using (eu() is not null);
-- (avaliações) se você já tinha rodado o schema antes, rode também o bloco
-- "create table if not exists avaliacoes" lá de cima e estas três linhas:
-- alter table avaliacoes enable row level security;
-- create policy "ler avaliacoes" on avaliacoes for select using (true);
-- create policy "minha avaliacao" on avaliacoes for all to authenticated using (membro_id = eu()) with check (membro_id = eu());
--
-- Dezembro/2026 (Stella, banco de sugestões e check-in): se o banco já existia,
-- rode o arquivo supabase/atualizacao-dezembro.sql em vez deste.
--
-- Estantes e sorteio: se o banco já existia, rode também supabase/atualizacao-estantes.sql.
-- (Num banco novo, rode o schema.sql e depois o atualizacao-estantes.sql.)
