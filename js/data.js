// =====================================================================
//  telinhas · dados
//  Fala com o Supabase. Sem Supabase configurado, usa dados de exemplo
//  em memória (modo demonstração).
// =====================================================================

(function () {
  const C = window.TELINHAS;
  const temSupabase = !!(C.supabase.url && C.supabase.anonKey && window.supabase);
  const sb = temSupabase ? window.supabase.createClient(C.supabase.url, C.supabase.anonKey) : null;

  // memória do modo demonstração
  const mem = {
    membros: structuredClone(C.demo.membros),
    eventos: structuredClone(C.demo.eventos),
    presencas: [],
    filmes: structuredClone(C.demo.filmes),
    votos: [],
    leitura: [],
    avaliacoes: [],
    sugestoes: structuredClone(C.demo.sugestoes || []),
    quero: [],
    checkins: [],
    indicacoes: [],
    sorteios: [],
    eu: null,
    senhas: {}, // modo demonstração: perfil -> senha
    proxId: 100,
  };

  const ok = (r) => { if (r.error) throw new Error(r.error.message); return r.data; };
  // nomes sempre em minúsculo no site (no banco ficam como foram cadastrados)
  const min = m => m ? { ...m, nome: String(m.nome || "").toLowerCase() } : m;
  let euCache = null;

  const DB = {
    demo: !temSupabase,

    // ---------- conta ----------
    async sessao() {
      if (!sb) return { membro: min(mem.membros.find(m => m.id === mem.eu)) || null };
      const { data } = await sb.auth.getSession();
      if (!data.session) { euCache = null; return { membro: null }; }
      if (!euCache) {
        const r = await sb.from("membros").select("*").eq("user_id", data.session.user.id).maybeSingle();
        euCache = min(ok(r));
      }
      return { membro: euCache, email: data.session.user.email };
    },
    // perfis: a lista mostra quem já criou senha
    async perfis() {
      if (!sb) return mem.membros.map(m => ({ ...min(m), icone: m.icone || "", tem_senha: !!mem.senhas[m.id] }));
      const lista = ok(await sb.from("membros").select("id,nome,icone,user_id").order("nome"));
      return lista.map(m => ({ id: m.id, nome: m.nome.toLowerCase(), icone: m.icone || "", tem_senha: !!m.user_id })).sort((a, b) => a.nome.localeCompare(b.nome, "pt-BR"));
    },
    emailDoPerfil(id) { return `${String(id).toLowerCase()}@${(C.perfis && C.perfis.dominioEmail) || "perfil.telinhas"}`; },
    async entrarPerfil(id, senha) {
      if (!sb) {
        if (mem.senhas[id] !== senha) throw new Error("Senha errada. Tenta de novo?");
        mem.eu = id; return;
      }
      const r = await sb.auth.signInWithPassword({ email: this.emailDoPerfil(id), password: senha });
      if (r.error) throw new Error(/invalid/i.test(r.error.message) ? "Senha errada. Tenta de novo?" : r.error.message);
      euCache = null;
    },
    async criarSenha(id, senha) {
      if (!sb) {
        if (mem.senhas[id]) throw new Error("Esse perfil já tem senha.");
        mem.senhas[id] = senha; mem.eu = id; return;
      }
      const email = this.emailDoPerfil(id);
      let r = await sb.auth.signUp({ email, password: senha });
      if (r.error && /already|registered/i.test(r.error.message)) r = await sb.auth.signInWithPassword({ email, password: senha });
      if (r.error) throw new Error(r.error.message);
      if (!r.data.session) throw new Error("O Supabase pediu confirmação por e-mail. Desligue \"Confirm email\" (veja o LEIA-ME).");
      const ok2 = await sb.rpc("reivindicar_perfil", { p_membro: id });
      if (ok2.error) throw new Error(ok2.error.message);
      if (!ok2.data) { await sb.auth.signOut(); throw new Error("Esse perfil já tem dona. Escolha o seu."); }
      euCache = null;
    },
    async sair() { if (!sb) { mem.eu = null; return; } await sb.auth.signOut(); euCache = null; },

    // ---------- membros / aniversários ----------
    async membros() {
      if (!sb) return mem.membros.map(min);
      return ok(await sb.from("membros").select("id,nome,icone,mes_aniversario,dia_aniversario").order("nome")).map(min);
    },
    // foto de perfil: o site já manda reduzida (quadrada, 320px, jpg)
    async minhaFoto(blob) {
      const { membro } = await this.sessao();
      if (!membro) throw new Error("Entre no seu perfil para mandar a foto.");
      if (!sb) { mem.membros.find(m => m.id === membro.id).icone = URL.createObjectURL(blob); return; }
      const nome = `${membro.id}.jpg`;
      ok(await sb.storage.from("avatares").upload(nome, blob, { upsert: true, contentType: "image/jpeg", cacheControl: "3600" }));
      const url = sb.storage.from("avatares").getPublicUrl(nome).data.publicUrl + "?v=" + Date.now();
      ok(await sb.from("membros").update({ icone: url }).eq("id", membro.id));
      euCache = null;
    },
    async meuIcone(icone) {
      const { membro } = await this.sessao();
      if (!membro) throw new Error("Entre no seu perfil para escolher o ícone.");
      if (!sb) { mem.membros.find(m => m.id === membro.id).icone = icone; return; }
      ok(await sb.from("membros").update({ icone }).eq("id", membro.id));
      euCache = null;
    },
    async meuMes(mes, dia) {
      const { membro } = await this.sessao();
      if (!membro) throw new Error("Entre na sua conta para mudar o mês.");
      if (!sb) { Object.assign(mem.membros.find(m => m.id === membro.id), { mes_aniversario: mes, dia_aniversario: dia }); return; }
      ok(await sb.from("membros").update({ mes_aniversario: mes, dia_aniversario: dia }).eq("id", membro.id));
      euCache = null;
    },

    // ---------- eventos / presença ----------
    async eventos() {
      if (!sb) return [...mem.eventos].sort((a, b) => a.data.localeCompare(b.data));
      return ok(await sb.from("eventos").select("*").order("data"));
    },
    async novoEvento(ev) {
      if (!sb) { mem.eventos.push({ ...ev, id: mem.proxId++ }); return; }
      ok(await sb.from("eventos").insert(ev));
    },
    async apagarEvento(id) {
      if (!sb) { mem.eventos = mem.eventos.filter(e => e.id !== id); return; }
      ok(await sb.from("eventos").delete().eq("id", id));
    },
    async presencas() {
      if (!sb) return mem.presencas;
      return ok(await sb.from("presencas").select("*"));
    },
    async presenca(evento_id, status) {
      const { membro } = await this.sessao();
      if (!membro) throw new Error("Entre na sua conta para confirmar presença.");
      if (!sb) {
        mem.presencas = mem.presencas.filter(p => !(p.evento_id === evento_id && p.membro_id === membro.id));
        if (status) mem.presencas.push({ evento_id, membro_id: membro.id, status });
        return;
      }
      if (!status) ok(await sb.from("presencas").delete().match({ evento_id, membro_id: membro.id }));
      else ok(await sb.from("presencas").upsert({ evento_id, membro_id: membro.id, status }));
    },

    // ---------- filmes / votos ----------
    async filmes(mes) {
      if (!sb) return mem.filmes.filter(f => f.mes === mes);
      return ok(await sb.from("filmes").select("*").eq("mes", mes).order("id"));
    },
    async novoFilme(f) {
      const { membro } = await this.sessao();
      if (!membro) throw new Error("Entre na sua conta para sugerir um filme.");
      if (!sb) { mem.filmes.push({ ...f, id: mem.proxId++, criado_por: membro.id }); return; }
      ok(await sb.from("filmes").insert({ ...f, criado_por: membro.id }));
    },
    async editarFilme(id, campos) {
      const { membro } = await this.sessao();
      if (!membro) throw new Error("Entre na sua conta para editar o filme.");
      if (!sb) { Object.assign(mem.filmes.find(f => f.id === id) || {}, campos); return; }
      ok(await sb.from("filmes").update(campos).eq("id", id));
    },
    async apagarFilme(id) {
      if (!sb) { mem.filmes = mem.filmes.filter(f => f.id !== id); mem.votos = mem.votos.filter(v => v.filme_id !== id); return; }
      ok(await sb.from("filmes").delete().eq("id", id));
    },
    async votos(ids) {
      if (!sb) return mem.votos.filter(v => ids.includes(v.filme_id));
      if (!ids.length) return [];
      return ok(await sb.from("votos").select("*").in("filme_id", ids));
    },
    // Um voto por pessoa na votação do mês: votar num filme tira o voto dos outros.
    async votar(filme_id, idsDoMes) {
      const { membro } = await this.sessao();
      if (!membro) throw new Error("Entre na sua conta para votar.");
      const atual = (await this.votos(idsDoMes)).find(v => v.membro_id === membro.id);
      if (!sb) {
        mem.votos = mem.votos.filter(v => !(v.membro_id === membro.id && idsDoMes.includes(v.filme_id)));
        if (!atual || atual.filme_id !== filme_id) mem.votos.push({ filme_id, membro_id: membro.id });
        return;
      }
      if (atual) ok(await sb.from("votos").delete().match({ filme_id: atual.filme_id, membro_id: membro.id }));
      if (!atual || atual.filme_id !== filme_id) ok(await sb.from("votos").insert({ filme_id, membro_id: membro.id }));
    },

    // ---------- leitura ----------
    async leitura(livro) {
      if (!sb) return mem.leitura.filter(l => l.livro === livro);
      return ok(await sb.from("leitura").select("*").eq("livro", livro));
    },
    async meuCapitulo(livro, capitulo) {
      const { membro } = await this.sessao();
      if (!membro) throw new Error("Entre na sua conta para marcar seu capítulo.");
      if (!sb) {
        mem.leitura = mem.leitura.filter(l => !(l.livro === livro && l.membro_id === membro.id));
        mem.leitura.push({ livro, membro_id: membro.id, capitulo });
        return;
      }
      ok(await sb.from("leitura").upsert({ livro, membro_id: membro.id, capitulo, atualizado_em: new Date().toISOString() }));
    },

    // ---------- avaliações (estrelas + review curta) ----------
    async avaliacoes(tipo, itens) {
      itens = itens.map(String);
      // as secretas só voltam para a própria autora (no Supabase quem garante isso é o RLS)
      if (!sb) return mem.avaliacoes.filter(a => a.tipo === tipo && itens.includes(a.item) && (a.publica !== false || a.membro_id === mem.eu));
      if (!itens.length) return [];
      return ok(await sb.from("avaliacoes").select("*").eq("tipo", tipo).in("item", itens).order("atualizado_em"));
    },
    async avaliar(tipo, item, estrelas, texto, spoiler, publica = true) {
      const { membro } = await this.sessao();
      if (!membro) throw new Error("Entre na sua conta para avaliar.");
      item = String(item);
      const linha = { tipo, item, membro_id: membro.id, estrelas, texto, spoiler, publica, atualizado_em: new Date().toISOString() };
      if (!sb) {
        mem.avaliacoes = mem.avaliacoes.filter(a => !(a.tipo === tipo && a.item === item && a.membro_id === membro.id));
        mem.avaliacoes.push(linha);
        return;
      }
      ok(await sb.from("avaliacoes").upsert(linha));
    },

    // ---------- busca em bancos de dados de verdade ----------
    // Livros: Open Library (grátis, sem chave). Prefere a edição em português quando existe.
    async buscarLivros(q, sinal) {
      const url = "https://openlibrary.org/search.json?" + new URLSearchParams({
        q, lang: "pt", limit: "10",
        fields: "key,title,author_name,first_publish_year,cover_i,editions,editions.title,editions.cover_i,editions.language",
      });
      const r = await fetch(url, { signal: sinal });
      if (!r.ok) throw new Error("A busca de livros não respondeu. Tente de novo daqui a pouco.");
      const d = await r.json();
      return (d.docs || []).map(x => {
        const ed = ((x.editions || {}).docs || [])[0] || {};
        const pt = (ed.language || []).includes("por");
        const titulo = pt && ed.title ? ed.title : x.title;
        const capa = ed.cover_i || x.cover_i;
        return {
          id: String(x.key || "").replace("/works/", ""),
          titulo, titulo_original: titulo !== x.title ? x.title : "",
          autor: (x.author_name || []).slice(0, 2).join(", "),
          ano: x.first_publish_year || null,
          capa_url: capa ? `https://covers.openlibrary.org/b/id/${capa}-M.jpg` : "",
        };
      });
    },
    // Filmes: TMDB, por uma função do Supabase que guarda a chave (veja o LEIA-ME).
    async buscarFilmes(q) {
      if (!sb) throw new Error("A busca de filmes liga quando o Supabase estiver conectado. Dá para preencher à mão.");
      const r = await sb.functions.invoke((C.busca && C.busca.funcaoFilmes) || "buscar-filmes", { body: { q } });
      if (r.error || (r.data && r.data.erro)) throw new Error("A busca de filmes ainda não está ligada (veja a função buscar-filmes no LEIA-ME). Dá para preencher à mão.");
      return r.data.resultados || [];
    },
    async detalhesFilme(id) {
      if (!sb) return null;
      const r = await sb.functions.invoke((C.busca && C.busca.funcaoFilmes) || "buscar-filmes", { body: { id } });
      if (r.error || (r.data && r.data.erro)) return null;
      return r.data;
    },

    // ---------- banco de sugestões ----------
    async sugestoes() {
      if (!sb) return [...mem.sugestoes].sort((a, b) => String(b.criado_em).localeCompare(String(a.criado_em)));
      return ok(await sb.from("sugestoes").select("*").order("criado_em", { ascending: false }));
    },
    async sugerir(s) {
      const { membro } = await this.sessao();
      if (!membro) throw new Error("Entre no seu perfil para sugerir.");
      if (!sb) {
        if (s.fonte_id && mem.sugestoes.some(x => x.sugerido_por === membro.id && x.tipo === s.tipo && x.fonte_id === s.fonte_id)) throw new Error("Esse já está na sua estante! ♡");
        mem.sugestoes.push({ ...s, id: mem.proxId++, sugerido_por: membro.id, criado_em: new Date().toISOString() }); return;
      }
      const r = await sb.from("sugestoes").insert({ ...s, sugerido_por: membro.id });
      if (r.error && /duplicate|unique/i.test(r.error.message)) throw new Error("Esse já está na sua estante! ♡");
      ok(r);
      // capas do Open Library demoram: guarda uma cópia no Supabase (em segundo plano)
      if (/^https:\/\/covers\.openlibrary\.org\//.test(s.capa_url || "")) sb.functions.invoke("copiar-capa", { body: { url: s.capa_url, titulo: s.titulo_original || s.titulo, autor: s.autor } }).catch(() => {});
    },
    async apagarSugestao(id) {
      if (!sb) { mem.sugestoes = mem.sugestoes.filter(x => x.id !== id); mem.quero = mem.quero.filter(q => q.sugestao_id !== id); mem.indicacoes = mem.indicacoes.filter(q => q.sugestao_id !== id); return; }
      ok(await sb.from("sugestoes").delete().eq("id", id));
    },
    async quero() {
      if (!sb) return mem.quero;
      return ok(await sb.from("sugestoes_quero").select("*"));
    },
    async alternarQuero(sugestao_id) {
      const { membro } = await this.sessao();
      if (!membro) throw new Error("Entre no seu perfil para marcar.");
      const ja = (await this.quero()).some(q => q.sugestao_id === sugestao_id && q.membro_id === membro.id);
      if (!sb) {
        if (ja) mem.quero = mem.quero.filter(q => !(q.sugestao_id === sugestao_id && q.membro_id === membro.id));
        else mem.quero.push({ sugestao_id, membro_id: membro.id });
        return !ja;
      }
      if (ja) ok(await sb.from("sugestoes_quero").delete().match({ sugestao_id, membro_id: membro.id }));
      else ok(await sb.from("sugestoes_quero").insert({ sugestao_id, membro_id: membro.id }));
      return !ja;
    },

    // ---------- indicação do mês e sorteio ----------
    async indicacoes(mes) {
      if (!sb) return mem.indicacoes.filter(i => i.mes === mes);
      return ok(await sb.from("indicacoes").select("*").eq("mes", mes));
    },
    // sugestao_id = null tira a indicação; "pular" = não vou indicar este mês
    async indicar(mes, tipo, sugestao_id) {
      const pular = sugestao_id === "pular";
      const { membro } = await this.sessao();
      if (!membro) throw new Error("Entre no seu perfil para indicar.");
      const sorteio = (await this.sorteios(mes)).find(x => x.tipo === tipo);
      if (sorteio) throw new Error("O sorteio deste mês já aconteceu.");
      if (!sb) {
        mem.indicacoes = mem.indicacoes.filter(i => !(i.mes === mes && i.tipo === tipo && i.membro_id === membro.id));
        if (sugestao_id) mem.indicacoes.push({ mes, tipo, membro_id: membro.id, sugestao_id: pular ? null : sugestao_id });
        return;
      }
      if (pular) ok(await sb.from("indicacoes").upsert({ mes, tipo, membro_id: membro.id, sugestao_id: null }));
      else if (!sugestao_id) ok(await sb.from("indicacoes").delete().match({ mes, tipo, membro_id: membro.id }));
      else ok(await sb.from("indicacoes").upsert({ mes, tipo, membro_id: membro.id, sugestao_id }));
    },
    async sorteios(mes) {
      if (!sb) return mem.sorteios.filter(x => x.mes === mes);
      return ok(await sb.from("sorteios").select("*").eq("mes", mes));
    },
    // sorteia entre as indicações do mês; devolve o id sorteado
    async sortear(mes, tipo) {
      const { membro } = await this.sessao();
      if (!membro) throw new Error("Entre no seu perfil para sortear.");
      const ops = (await this.indicacoes(mes)).filter(i => i.tipo === tipo && i.sugestao_id);
      if (!ops.length) throw new Error("Ninguém indicou nada ainda.");
      const buf = new Uint32Array(1); crypto.getRandomValues(buf);
      const sugestao_id = ops[buf[0] % ops.length].sugestao_id;
      if (!sb) {
        if (mem.sorteios.some(x => x.mes === mes && x.tipo === tipo)) throw new Error("Alguém já sorteou!");
        mem.sorteios.push({ mes, tipo, sugestao_id, sorteado_por: membro.id, sorteado_em: new Date().toISOString() });
        return sugestao_id;
      }
      const r = await sb.from("sorteios").insert({ mes, tipo, sugestao_id, sorteado_por: membro.id });
      if (r.error && /duplicate|unique/i.test(r.error.message)) throw new Error("Alguém já sorteou! Recarregue a página.");
      ok(r);
      return sugestao_id;
    },
    async desfazerSorteio(mes, tipo) {
      const { membro } = await this.sessao();
      if (!sb) { mem.sorteios = mem.sorteios.filter(x => !(x.mes === mes && x.tipo === tipo && x.sorteado_por === membro.id)); return; }
      ok(await sb.from("sorteios").delete().match({ mes, tipo, sorteado_por: membro.id }));
    },

    // ---------- check-in do livro do mês ----------
    async checkins(mes) {
      if (!sb) return mem.checkins.filter(c => c.mes === mes);
      return ok(await sb.from("checkins").select("*").eq("mes", mes));
    },
    async meuCheckin(mes, vai) {
      const { membro } = await this.sessao();
      if (!membro) throw new Error("Entre no seu perfil para fazer o check-in.");
      if (!sb) {
        mem.checkins = mem.checkins.filter(c => !(c.mes === mes && c.membro_id === membro.id));
        if (vai !== null) mem.checkins.push({ mes, membro_id: membro.id, vai });
        return;
      }
      if (vai === null) ok(await sb.from("checkins").delete().match({ mes, membro_id: membro.id }));
      else ok(await sb.from("checkins").upsert({ mes, membro_id: membro.id, vai, atualizado_em: new Date().toISOString() }));
    },
  };

  window.DB = DB;
})();
