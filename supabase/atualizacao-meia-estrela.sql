-- meia estrela nas avaliações (0,5 a 5, de meia em meia)
alter table avaliacoes drop constraint if exists avaliacoes_estrelas_check;
alter table avaliacoes alter column estrelas type numeric(2,1) using estrelas::numeric(2,1);
alter table avaliacoes add constraint avaliacoes_estrelas_check check (estrelas between 0.5 and 5 and estrelas * 2 = floor(estrelas * 2));
