-- "não vou indicar este mês": a indicação pode ficar sem livro/filme (sugestao_id vazio)
alter table indicacoes alter column sugestao_id drop not null;

drop policy if exists "minha indicacao" on indicacoes;
create policy "minha indicacao" on indicacoes for all to authenticated
  using (membro_id = eu())
  with check (membro_id = eu() and (sugestao_id is null or exists (select 1 from sugestoes s where s.id = sugestao_id and s.sugerido_por = eu() and s.tipo = indicacoes.tipo)));
