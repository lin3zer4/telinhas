// =====================================================================
//  telinhas · configuração
//  Tudo que muda de mês para mês fica aqui. O resto do código lê daqui.
// =====================================================================

window.TELINHAS = {

  // --- Backend (Supabase) -------------------------------------------
  // Cole aqui os dados do seu projeto (Supabase > Project Settings > API).
  // Enquanto estiver vazio, o site roda em "modo demonstração":
  // dá para clicar em tudo, mas nada fica salvo.
  supabase: {
    url: "https://cpnffkdstwtyulaoxdqh.supabase.co",
    anonKey: "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImNwbmZma2RzdHd0eXVsYW94ZHFoIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTI2Mzk3MzUsImV4cCI6MjEwODIxNTczNX0.A7a2qWRznQsQUda_Ry1_vqEc-Ud449AhYUGRLryPGQg", // chave "anon public" (pode ficar no site)
  },

  // --- Perfis (tipo Netflix) ------------------------------------------
  // Cada amiga escolhe o próprio perfil e, na primeira vez, cria a senha.
  // Por trás, o Supabase precisa de um e-mail: o site inventa um por perfil
  // (ninguém recebe nada nele). Só mude se o Supabase reclamar do e-mail.
  perfis: {
    dominioEmail: "perfil.telinhas",
    // cor de cada perfil (nome em minúsculo). Quem não estiver aqui ganha uma da lista "outras".
    cores: { line: "#C8323C", andy: "#E9A93B", yas: "#E07BA8", isa: "#7B5EA7", vi: "#1F4E5F", liv: "#8F9258", carlinhos: "#D9733B", duds: "#3E8E7E", stella: "#3557A8", bia: "#9C3D54" },
    // artigo antes do nome ("escolha do carlinhos"). Quem não estiver aqui usa "da".
    artigos: { carlinhos: "do" },
    // ícones que cada uma pode escolher para o perfil (adesivos de fotos/adesivos/)
    icones: ["morango", "golfinho", "estrela-jeans", "pinguim", "cervo", "peixe", "olhos", "lampada", "goodapple", "book-it", "cool", "arco-iris", "estrela-papel", "montanha", "cabine", "fichas-10", "palheta", "livro-flores", "someone-special"],
    outras: ["#C8323C", "#1F4E5F", "#E9A93B", "#E07BA8", "#8F9258", "#7B5EA7"],
  },

  // --- Tema de Natal (só nesta branch "natal") -------------------------
  // Para voltar ao visual de sempre, apague este bloco inteiro (ou troque tema: { ... } por tema: null).
  // As imagens de Natal ficam em fotos/natal/. Enquanto um PNG não existir lá,
  // o site mostra a imagem de sempre no lugar, então dá para ir colocando aos poucos.
  tema: {
    nome: "natal",
    lema: "telas, linhas e boas festas!",
    rodape: "boas festas! · telinhas · clube de livro e filme",
    fundo: "fotos/natal/fundo-xadrez.jpg",     // fundo xadrez no lugar do papel kraft
    guirlanda: "fotos/natal/guirlanda.png",    // guirlanda pendurada no topo
    gorro: true,                               // gorro no "t" do telinhas
    gorroImg: "fotos/natal/gorro.png",
    arvore: "fotos/natal/arvore.png",          // árvore no meio, entre os doces e os presentes
    luzes: false,  // varal de luzinhas desenhado (desligado porque a guirlanda já faz esse papel)
    neve: true,    // neve caindo devagar (some para quem pede menos animação no celular)
    // adesivos natalinos de cada pasta (até 5 por pasta, posição automática)
    selos: {
        programacao: ["fotos/natal/selo-treno.png","fotos/natal/selo-caixa-correio.png","fotos/natal/selo-coelhos.png"],
        filmes: ["fotos/natal/selo-cavalinho.png","fotos/natal/selo-christmas-island.png"],
        livros: ["fotos/natal/selo-arvore-1963.png","fotos/natal/selo-arvore-8c.png"],
      },
    // dá para trocar também as imagens grandes da capa (tv, livros, pasta):
    imagens: { tv: "fotos/natal/biscoitos.png", livros: "fotos/natal/presentes-vermelhos.png" },
  },

  // --- Imagens da capa ----------------------------------------------
  // Arquivos na pasta fotos/. Troque o nome para usar outra imagem.
  imagens: {
    fundo: "",                 // vazio = papel kraft feito em código
    tv: "fotos/tv.png",
    livros: "fotos/livros.png",
    pasta: "fotos/pasta.png",
  },

  // Selos de cada pasta: PNGs que entram no lugar dos selos desenhados,
  // cada um com posição (l = esquerda, t = topo, w = largura, em %) e giro r em graus.
  // Também aceita só o caminho do arquivo, e aí a posição é automática (até 5).
  // Deixe a lista vazia [] para voltar aos selos desenhados.
  selos: {
    programacao: [
      { src: "fotos/adesivos/estrela-jeans.png", l: 0, t: 1, w: 34, r: -8 },
      { src: "fotos/adesivos/lampada.png", l: 36, t: 0, w: 20, r: 6 },
      { src: "fotos/adesivos/goodapple.png", l: 58, t: 4, w: 36, r: 8 },
      { src: "fotos/adesivos/golfinho.png", l: 2, t: 27, w: 42, r: -4 },
      { src: "fotos/adesivos/olhos.png", l: 48, t: 25, w: 40, r: -6 },
      { src: "fotos/adesivos/morango.png", l: 30, t: 58, w: 36, r: 7 },
    ],
    filmes: [
      { src: "fotos/adesivos/cool.png", l: 0, t: 3, w: 42, r: -6 },
      { src: "fotos/adesivos/fichas-10.png", l: 44, t: 1, w: 28, r: 8 },
      { src: "fotos/adesivos/cabine.png", l: 78, t: 3, w: 15, r: 4 },
      { src: "fotos/adesivos/arco-iris.png", l: 2, t: 24, w: 40, r: -3 },
      { src: "fotos/adesivos/estrela-papel.png", l: 42, t: 30, w: 34, r: 10 },
      { src: "fotos/adesivos/cervo.png", l: 30, t: 62, w: 46, r: -5 },
    ],
    livros: [
      { src: "fotos/adesivos/book-it.png", l: 22, t: 1, w: 38, r: -6 },
      { src: "fotos/adesivos/someone-special.png", l: 6, t: 31, w: 60, r: -3 },
      { src: "fotos/adesivos/peixe.png", l: 72, t: 30, w: 13, r: 12 },
      { src: "fotos/adesivos/montanha.png", l: 2, t: 52, w: 32, r: -4 },
      { src: "fotos/adesivos/pinguim.png", l: 46, t: 54, w: 24, r: 5 },
    ],
  },

  // --- Livro do mês -------------------------------------------------
  livro: {
    id: "redoma-de-vidro",
    titulo: "A Redoma de Vidro",
    autora: "Sylvia Plath",
    capa: "fotos/capa-redoma-de-vidro.jpg",
    contracapa: "fotos/contracapa-redoma-de-vidro.jpg",
    drive_url: "https://drive.google.com/file/d/1LwMoonKnvnixHgu_4NYS5XLOnpMunaYV/view?usp=drive_link", // o livro em pdf/epub no Drive // aparece quando alguém toca na capa
    inicio: "2026-11-01",
    fim: "2026-11-30",
    capitulos: 20,
    // metas da semana (aparecem com coração no calendário). O fim da leitura entra sozinho.
    metas: { "2026-11-07": "cap. 5", "2026-11-14": "cap. 10", "2026-11-21": "cap. 15" },
    citacao: "Não teria feito a menor diferença se ela tivesse me dado uma passagem para a Europa ou um cruzeiro ao redor do mundo, porque onde quer que eu estivesse, fosse o convés de um navio, um café parisiense ou Bangcoc, estaria sempre sob a mesma redoma de vidro, sendo lentamente cozida em meu próprio ar viciado.",
    sinopse: "Talentosa e promissora, Esther Greenwood sai do subúrbio de Boston para trabalhar em uma prestigiosa revista de moda em Nova York. No momento de transição para uma vida cheia de responsabilidades e novos desafios, Esther entra em colapso. Em A redoma de vidro, livro publicado semanas antes de seu suicídio, Sylvia Plath apresenta mais do que um relato sobre a depressão; é também um retrato do amadurecimento, da descoberta sexual e do papel da mulher na sociedade.",
    ficha: [
      ["Original", "The Bell Jar"],
      ["Autora", "Sylvia Plath (1932–1963), poeta dos Estados Unidos"],
      ["Publicação", "1963, no Reino Unido, sob o pseudônimo Victoria Lucas. Nos EUA, só em 1971."],
      ["Gênero", "Romance semi-autobiográfico"],
      ["Tamanho", "20 capítulos, cerca de 5 por semana"],
    ],
    // (as perguntas não aparecem mais no site; ficam aqui como ideia para a discussão)
    perguntas: [
      "Em uma frase, do que esse livro fala para você?",
      "Que imagem, cena ou frase ficou com você depois de fechar o livro?",
      "O título fala de uma redoma de vidro. O que essa imagem quis dizer para você durante a leitura?",
      "Com qual personagem você mais se identificou, ou menos? Por quê?",
      "O que o livro mostra sobre ser uma mulher jovem nos anos 1950? O que mudou e o que continua igual?",
      "O tom tem muita ironia e humor. Isso deixou a leitura mais leve ou mais pesada?",
      "Saber que a história tem muito da vida da Sylvia Plath muda o jeito como você lê?",
      "Nota de 0 a 5 e um emoji que resuma o livro.",
    ],
    cuidado: "O livro trata de depressão, internação psiquiátrica e tentativa de suicídio. Se a leitura pesar, tudo bem pausar ou conversar com as amigas. No Brasil, o CVV atende de graça, 24 horas, pelo telefone 188 ou pelo chat em cvv.org.br.",
  },

  // --- Histórico (wrapped) -------------------------------------------
  // Cada mês que acabou entra aqui. Ele sai da Programação e vira uma página
  // no wrapped (#wrapped), com livro, filmes, encontro, estrelas e reviews.
  // Na virada do mês, copie os dados do livro que acabou para cá antes de
  // trocar o "livro" lá em cima. "encontro" é a data da discussão do mês.
  historico: [
    {
      mes: "2026-11",
      encontro: "2026-12-05",
      livro: { id: "redoma-de-vidro", titulo: "A Redoma de Vidro", autora: "Sylvia Plath", capa: "fotos/capa-redoma-de-vidro.jpg", capitulos: 20 },
      citacao: "Não teria feito a menor diferença se ela tivesse me dado uma passagem para a Europa ou um cruzeiro ao redor do mundo, porque onde quer que eu estivesse, fosse o convés de um navio, um café parisiense ou Bangcoc, estaria sempre sob a mesma redoma de vidro, sendo lentamente cozida em meu próprio ar viciado.",
    },
  ],

  // --- Próximos livros (aparecem nas setinhas da pasta Livros) -----
  // Copie o modelo, troque os dados e tire as barras do começo:
  // { mes: "2026-12", titulo: "", autora: "", capa: "fotos/capa-x.jpg", drive_url: "", sinopse: "", inicio: "2026-12-01", fim: "2026-12-31" },
  // O livro sorteado já entra sozinho na página Livros. Aqui dá para completar
  // o que o sorteio não traz (capítulos, link do drive, sinopse, metas...).
  // O "id" precisa continuar o mesmo depois, porque guarda capítulos e estrelas.
  proximosLivros: [
    {
      mes: "2026-12", id: "vox",
      capa: "fotos/capa-vox.jpg", contracapa: "fotos/contracapa-vox.jpg",
      drive_url: "https://drive.google.com/file/d/1WLjX1h56FQDd4VaRkO0fKpMr_mcfLaFU/view?usp=drive_link",
      ficha: [
        ["Original", "Vox"],
        ["Autora", "Christina Dalcher, linguista dos Estados Unidos"],
        ["Edição", "Arqueiro, 2018 (ISBN 978-85-8041-889-7)"],
        ["Gênero", "Distopia"],
        ["Tamanho", "80 capítulos, cerca de 9 por semana até 30 de janeiro"],
        ["Como chegou", "sorteio do mês, indicação da vi"],
      ],
      sinopse: "Nos Estados Unidos, um novo governo decide que as mulheres só podem falar cem palavras por dia, contadas por um bracelete no pulso que dá choque a cada palavra a mais. A linguista Jean McClellan, que antes estudava a fala e o cérebro, agora vive calada em casa enquanto vê a filha crescer quase sem palavras. Quando o governo precisa da ajuda dela, Jean vê uma chance de virar o jogo.",
      capitulos: 80,
      // metas da semana (coração no calendário): cerca de 9 capítulos por semana
      fim: "2027-01-30", // dá para ler até o encontro
      metas: { "2026-12-07": "cap. 9", "2026-12-14": "cap. 18", "2026-12-21": "cap. 27", "2026-12-28": "cap. 36", "2027-01-04": "cap. 45", "2027-01-11": "cap. 54", "2027-01-18": "cap. 63", "2027-01-25": "cap. 72" },
    },
  ],

  // --- Calendário ---------------------------------------------------
  calendario: {
    // O calendário já marca sozinho: início e dias de leitura, metas, fim,
    // encontros, sessões de filme e eventinhos. Aqui dá para pôr anotações extras
    // por data, ex.: "2026-11-15": { evento: "piquenique" }
    // ou um dia colorido com foto: "2026-11-15": { tipo: "inicio", nota: "fotinha", foto: "fotos/nos.jpg" }
    marcas: {},
  },

  // --- Estantes (livros e DVDs de cada uma) ---------------------------
  // Livros vêm do Open Library (não precisa de chave).
  // Filmes vêm do TMDB por uma função do Supabase chamada "buscar-filmes",
  // que guarda a chave do TMDB em segredo (veja o LEIA-ME, Parte 3).
  busca: {
    funcaoFilmes: "buscar-filmes",
  },

  // --- Filmes -------------------------------------------------------
  filmesMes: "2026-11",        // mês que a pasta Filmes abre primeiro
  filmesMesNome: "novembro",
  // lugar reservado na pasta Filmes enquanto um filme do sorteio não chega
  // (ex.: alguém trocou a indicação). Some sozinho quando o filme entrar.
  filmesAguardando: { "2026-12": ["indicação do carlinhos"] },

  // --- Regras -------------------------------------------------------
  regras: [
    ["Aniversariante escolhe o filme.", "No mês de aniversário, cada aniversariante escolhe um filme."],
    ["Uma aniversariante só, um filme vai para votação.", "Se no mês só tiver uma aniversariante, ela escolhe um e o outro filme é decidido por votação."],
    ["Pelo menos um filme não-estadunidense.", "Entre as opções de toda votação precisa ter ao menos um filme de origem fora dos Estados Unidos."],
    ["Se 4 pessoas já leram ou assistiram, melhor não indicar.", "Vale para livro e filme. Antes de indicar, confira se a maioria ainda não conhece."],
  ],
  combinados: [
    "Pode ir ao encontro sem ter terminado.",
    "No encontro, spoiler liberado. No grupo, avise antes.",
    "Livros de até ~350 páginas, para caber em um mês.",
  ],

  // --- Dados de exemplo (só no modo demonstração) -------------------
  demo: {
    membros: [
      { id: "m1", nome: "line", dia_aniversario: 12, mes_aniversario: 11 },
      { id: "m2", nome: "andy", dia_aniversario: 26, mes_aniversario: 11 },
      { id: "m3", nome: "Yas", dia_aniversario: 11, mes_aniversario: 4 },
      { id: "m4", nome: "Isa", dia_aniversario: 19, mes_aniversario: 4 },
      { id: "m5", nome: "Vi", dia_aniversario: 15, mes_aniversario: 5 },
      { id: "m6", nome: "Liv", dia_aniversario: 25, mes_aniversario: 1 },
      { id: "m7", nome: "carlinhos", dia_aniversario: null, mes_aniversario: null },
      { id: "m8", nome: "duds", dia_aniversario: 10, mes_aniversario: 4 },
      { id: "m9", nome: "stella", dia_aniversario: null, mes_aniversario: null },
      { id: "m10", nome: "bia", dia_aniversario: null, mes_aniversario: null },
    ],
    sugestoes: [
      { id: 60, tipo: "livro", titulo: "Vox", titulo_original: "", autor: "Christina Dalcher", ano: 2018, capa_url: "https://covers.openlibrary.org/b/id/10187413-M.jpg", nota: "", fonte: "manual", fonte_id: null, sugerido_por: "m5", criado_em: "2026-11-25T12:00:00Z" },
      { id: 61, tipo: "filme", titulo: "Os Rejeitados", titulo_original: "The Holdovers", autor: "Alexander Payne", ano: 2023, pais: "EUA", genero: "drama, comédia", capa_url: "", sinopse: "", nota: "", fonte: "manual", fonte_id: null, sugerido_por: "m6", criado_em: "2026-11-25T12:00:00Z" },
      { id: 50, tipo: "livro", titulo: "A Hora da Estrela", titulo_original: "", autor: "Clarice Lispector", ano: 1977, capa_url: "", nota: "curtinho e perfeito pra um mês corrido", fonte: "manual", fonte_id: null, sugerido_por: "m3", criado_em: "2026-11-20T12:00:00Z" },
      { id: 52, tipo: "livro", titulo: "Mulherzinhas", titulo_original: "Little Women", autor: "Louisa May Alcott", ano: 1868, capa_url: "", nota: "", fonte: "manual", fonte_id: null, sugerido_por: "m1", criado_em: "2026-11-21T12:00:00Z" },
      { id: 51, tipo: "filme", titulo: "Retrato de uma Jovem em Chamas", titulo_original: "Portrait de la jeune fille en feu", autor: "Céline Sciamma", ano: 2019, pais: "França", capa_url: "", nota: "", fonte: "manual", fonte_id: null, sugerido_por: "m1", criado_em: "2026-11-22T12:00:00Z" },
    ],
    presencas: [
      { evento_id: 2, membro_id: "m1", status: "vou" }, { evento_id: 2, membro_id: "m2", status: "vou" }, { evento_id: 2, membro_id: "m3", status: "vou" },
      { evento_id: 2, membro_id: "m4", status: "vou" }, { evento_id: 2, membro_id: "m6", status: "vou" }, { evento_id: 2, membro_id: "m8", status: "vou" },
    ],
    leitura: ["m1", "m2", "m3", "m4", "m5", "m6", "m8", "m9"].map(id => ({ livro: "redoma-de-vidro", membro_id: id, capitulo: 21 })),
    avaliacoes: [
      { tipo: "livro", item: "redoma-de-vidro", membro_id: "m1", estrelas: 4, texto: "", publica: true },
      { tipo: "livro", item: "redoma-de-vidro", membro_id: "m2", estrelas: 2.5, texto: "pesado, mas a escrita é linda", publica: true },
      { tipo: "livro", item: "redoma-de-vidro", membro_id: "m3", estrelas: 3, texto: "a figueira não sai da cabeça", publica: true },
      { tipo: "filme", item: "1", membro_id: "m1", estrelas: 5, texto: "", publica: true },
      { tipo: "filme", item: "1", membro_id: "m3", estrelas: 4.5, texto: "", publica: true },
      { tipo: "filme", item: "2", membro_id: "m2", estrelas: 5, texto: "a trilha sonora carregou o filme", publica: true },
      { tipo: "filme", item: "2", membro_id: "m4", estrelas: 4, texto: "", publica: true },
    ],
    indicacoes: [
      { mes: "2026-12", tipo: "livro", membro_id: "m5", sugestao_id: 60 },
      { mes: "2026-12", tipo: "filme", membro_id: "m6", sugestao_id: 61 },
    ],
    sorteios: [
      { mes: "2026-12", tipo: "livro", sugestao_id: 60, sorteado_por: "m1" },
      { mes: "2026-12", tipo: "filme", sugestao_id: 61, sorteado_por: "m1" },
    ],
    eventos: [
      { id: 3, data: "2027-01-30", titulo: "Discussão: Vox + filmes", tipo: "encontro", descricao: "", local: "a combinar" },
      { id: 2, data: "2026-12-05", titulo: "Discussão: A Redoma de Vidro + filmes", tipo: "encontro", descricao: "", local: "a combinar" },
    ],
    filmes: [
      { id: 1, mes: "2026-11", titulo: "Les Parapluies de Cherbourg", titulo_br: "Os Guarda-Chuvas do Amor", ano: 1964, pais: "França", diretor: "Jacques Demy", genero: "musical, romance", nota: "musical todo cantado, em tons pastel", sinopse: "Em Cherbourg, no fim dos anos 1950, Geneviève ajuda a mãe na loja de guarda-chuvas da família e vive um amor de juventude com Guy, um mecânico. Quando ele é convocado para servir na Guerra da Argélia, a distância e as escolhas de cada um colocam esse amor à prova. Todos os diálogos são cantados, ao som de Michel Legrand.", poster_url: "fotos/posters/parapluies-de-cherbourg.jpg", streaming: "Globoplay", drive_url: "https://drive.google.com/file/d/1PjAqUJScG819i4DKPMrdcWoGVCtQGTg0/view?usp=drive_link", trailer_url: "https://www.youtube.com/watch?v=a8PJwGXCpjk", fora_dos_eua: true, tipo: "escolha", criado_por: "m2" },
      { id: 2, mes: "2026-11", titulo: "Waves", titulo_br: "As Ondas", ano: 2019, pais: "EUA", diretor: "Trey Edward Shults", genero: "drama", nota: "drama de família com trilha de Frank Ocean", sinopse: "Na Flórida, Tyler é um atleta do ensino médio pressionado pelo pai a ser sempre o melhor. Entre treinos, uma lesão escondida e o namoro com Alexis, a pressão vai crescendo até mudar a vida da família inteira. Um retrato intenso sobre amor, culpa e perdão, contado com cores fortes e trilha de Frank Ocean e Tame Impala.", poster_url: "fotos/posters/waves.jpg", streaming: "", drive_url: "https://drive.google.com/file/d/1p-wrwjQP3wl9Ti48QQvypOF4nYJ2okK_/view?usp=drive_link", trailer_url: "https://www.youtube.com/watch?v=vmmlyOZ9Dfg", fora_dos_eua: false, tipo: "escolha", criado_por: "m1" },
    ],
  },
};
