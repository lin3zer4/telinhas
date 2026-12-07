# telinhas · site do clube

## O que tem nesta pasta

| Arquivo | Para que serve |
|---|---|
| `index.html` | A página. Quase não precisa mexer. |
| `css/style.css` | Todo o visual: cores, fontes, pastas, fichas, bilhetes. |
| `js/config.js` | **O arquivo que você mais vai editar.** Livro do mês, regras, mensagens, imagens, calendário e as chaves do Supabase. |
| `js/data.js` | Conversa com o banco (Supabase). |
| `js/app.js` | Monta as páginas e os botões. |
| `fotos/` | TV, livros e pasta em PNG. Coloque aqui as suas imagens. |
| `supabase/schema.sql` | Cria o banco de dados do zero. |
| `supabase/atualizacao-dezembro.sql` | Atualiza um banco que já existe (Stella, sugestões e check-in). |
| `supabase/atualizacao-estantes.sql` | Depois do de dezembro: estantes de cada uma, indicação do mês e sorteio. |
| `supabase/functions/buscar-filmes/index.ts` | A função que busca filmes no TMDB sem mostrar a chave. |
| `netlify.toml` | Só era usado no Netlify. No GitHub Pages pode ficar ou ser apagado. |
| `.nojekyll` | Arquivo vazio para o GitHub Pages. No Mac ele fica escondido; se ficar de fora do upload, tudo bem. |

## Testar no VS Code

1. Abra esta pasta no VS Code (Arquivo > Abrir Pasta).
2. Instale a extensão **Live Server** e clique com o botão direito em `index.html` > **Open with Live Server**.
3. Sem o Supabase configurado, o site abre em **modo demonstração**: tudo funciona, mas nada fica salvo. Dá para testar a tela de perfis e criar senhas de mentira.

## Parte 1: criar o banco no Supabase (grátis)

1. Crie uma conta em supabase.com e clique em **New project**. Dê o nome `telinhas`, crie uma senha do banco (guarde) e escolha a região **South America (São Paulo)**.
2. No menu da esquerda, abra **SQL Editor > New query**. Cole todo o conteúdo de `supabase/schema.sql` e clique em **Run**.
3. Em **Authentication > Sign In / Providers > Email**, desligue **Confirm email** e salve. Assim cada amiga cria a própria senha direto no site, sem precisar de e-mail.
4. Pronto, os perfis (line, andy, Yas, Isa, Vi, Liv, carlinhos, duds e stella) e os filmes de novembro já foram criados pelo `schema.sql`.

**Já tinha o banco antes de dezembro/2026?** Não rode o `schema.sql` de novo. Abra **SQL Editor > New query**, cole todo o `supabase/atualizacao-dezembro.sql` e clique em **Run**. Ele coloca a Stella e cria as tabelas do banco de sugestões e do check-in. Pode rodar mais de uma vez sem estragar nada. Depois rode também o `supabase/atualizacao-estantes.sql`, do mesmo jeito.

5. Em **Project Settings > API**, copie a **Project URL** e a chave **anon public**. Cole as duas em `js/config.js`, no bloco `supabase`.

A chave `anon` pode ficar no site, porque o banco só deixa escrever quem entrou na conta, e cada uma só mexe nos próprios votos, presenças e capítulo.

## Perfis (tipo Netflix)

- Ao abrir o site aparece **"quem está aí?"**. Cada amiga toca no próprio perfil e, na primeira vez, cria a senha (mínimo 6 caracteres). Depois disso, o perfil pede essa senha.
- O site lembra quem entrou naquele celular ou computador. Para trocar de perfil ou de ícone, toque no seu nome no canto do menu. Dá para mandar uma foto (o site corta quadradinha e diminui antes de enviar; fica no Supabase Storage, pasta `avatares`) ou escolher um dos adesivos de `fotos/adesivos/`, listados em `js/config.js > perfis.icones`.
- Mande o link para todas logo, para cada uma criar a senha do próprio perfil. Enquanto um perfil não tiver senha, quem abrir o site pode criar a senha dele.
- **Esqueceu a senha?** No Supabase, em **Authentication > Users**, apague a conta `<código>@perfil.telinhas` daquela amiga. O perfil volta a pedir senha nova, e nada do que ela fez se perde.
- Por trás, o Supabase precisa de um e-mail, então o site inventa um por perfil (ninguém recebe nada). Se o Supabase reclamar que o e-mail é inválido, troque `perfis.dominioEmail` em `js/config.js` para outro, por exemplo `telinhas.github.io`.
- Para gente nova no clube: no **SQL Editor**, rode `insert into membros (nome, dia_aniversario, mes_aniversario) values ('nome', 1, 1);`. A cor do perfil fica em `js/config.js > perfis.cores`.

## Parte 2: colocar no ar no GitHub Pages (grátis)

O site é só um monte de arquivos, então o GitHub Pages serve igualzinho ao Netlify. O banco continua no Supabase, e o endereço do Supabase em `js/config.js` **não muda**. O que muda é só o link do site.

1. Crie uma conta em github.com (se ainda não tiver).
2. Clique no **+** lá em cima > **New repository**. Dê o nome `telinhas`, deixe **Public** e clique em **Create repository**.
   (No plano grátis, o GitHub Pages só funciona com repositório público. Tudo bem: a chave que fica no site é a "anon", feita para ser pública. A chave do TMDB não fica nos arquivos, fica guardada no Supabase.)
3. Na página do repositório, clique em **uploading an existing file** (ou **Add file > Upload files**). Abra a pasta `telinhas-site` no computador, selecione **tudo que está dentro dela** (inclusive as pastas `css`, `js`, `fotos` e `supabase`) e arraste para a página. Clique em **Commit changes**.
   O arquivo `index.html` precisa ficar na "raiz" do repositório, e não dentro de outra pasta.
4. Vá em **Settings > Pages**. Em **Source**, escolha **Deploy from a branch**. Em **Branch**, escolha `main` e a pasta `/ (root)`. Clique em **Save**.
5. Espere 1 ou 2 minutos e recarregue a página. Aparece o link, do tipo `https://seu-usuario.github.io/telinhas/`. Esse é o novo endereço do site.
6. No Supabase, em **Authentication > URL Configuration**, troque o **Site URL** para esse link novo e salve.
7. Abra o link, entre no seu perfil e teste. Se estiver tudo certo, mande o link novo para as meninas. Elas entram com a mesma senha de sempre.
8. Quando ninguém mais usar o link antigo, dá para apagar o site no Netlify (**Site configuration > Delete this site**).

**Para atualizar depois:** se mudou CSS ou JS, troque também o `?v=...` no fim dos nomes dos arquivos no `index.html` (ex.: `?v=2026-12-04b` vira `?v=2027-01-10`). Assim o navegador das meninas pega a versão nova na hora, em vez de mostrar a antiga por uns minutos.

**Para atualizar depois:** no repositório, **Add file > Upload files**, arraste os arquivos que mudaram (com o mesmo nome) e clique em **Commit changes**. O site se atualiza em 1 ou 2 minutos. Se usar o VS Code com GitHub, é só fazer *commit + push*.

O site pede para o Google não listar as páginas (arquivo `robots.txt` e a etiqueta `noindex` no `index.html`). Então só entra quem tiver o link.

## Parte 3: ligar a busca de filmes (TMDB)

A busca de **livros** já funciona sozinha (usa o Open Library, que não pede chave). A de **filmes** usa o TMDB, que pede uma chave. Para ninguém ver a chave, ela fica guardada numa "função" do Supabase, e o site pergunta para essa função.

**a) Pegar a chave do TMDB (grátis)**
1. Crie uma conta em themoviedb.org.
2. Clique na sua foto > **Configurações** (Settings) > **API**. Peça uma chave do tipo **Developer**, para uso pessoal. Ele pede um nome e uma descrição do site; algo como "site do meu clube do filme" serve.
3. Na mesma página, copie o **Token de Leitura da API** (API Read Access Token), aquele código bem comprido que começa com `eyJ`.

**b) Criar a função no Supabase (sem instalar nada)**
1. No Supabase, abra **Edge Functions** no menu da esquerda e clique em **Deploy a new function > Via Editor**.
2. Dê o nome exato `buscar-filmes`.
3. Apague o código de exemplo, cole todo o conteúdo de `supabase/functions/buscar-filmes/index.ts` e clique em **Deploy function**.

**c) Guardar a chave**
1. Ainda em **Edge Functions**, abra **Secrets** (ou **Manage secrets**).
2. Crie um segredo com o nome `TMDB_TOKEN` e cole o token do TMDB no valor. Salve.

Pronto. No site, em **estantes**, na sua estante escolha **filme / DVD**, digite "jogos" e devem aparecer "Jogos Mortais", "Jogos Vorazes" e outros, com pôster.
Se aparecer "a busca de filmes ainda não está ligada": confira se o nome da função é `buscar-filmes` e o do segredo é `TMDB_TOKEN`. Se ainda assim não for, abra a função no Supabase, vá em **Details** e desligue **Verify JWT** (ou **Enforce JWT verification**).
Enquanto isso não estiver pronto, dá para sugerir filmes em "não achou? preencher à mão".

## Estantes e sorteio do mês

- No menu, toque em **estantes**. Cada uma tem a própria estante, com uma prateleira de **livros** e outra de **DVDs** (filmes).
- **Colocar na estante:** na sua estante, escolha livros ou filmes no botão do canto e toque em **+ adicionar**. Comece a digitar ("jogos"): aparecem as opções com capa, ano e autora ou direção. Toque no **+**, escreva (se quiser) por que você gosta dele, e toque em **Colocar na estante**. Não achou? Toque em "escrever à mão".
- **Livros ou filmes:** o botão no canto da estante troca entre a prateleira de livros e a de DVDs. Os livros e os DVDs ficam enfileirados de capa, com setinhas de página quando passam de 6 (3 no celular). A lupa procura pelo título ou autora naquela estante. Toque num item para ver a capa grande, a sinopse e os botões.
- **Olhar a estante das amigas:** toque no nome dela. Gostou de algo? Toque no coração.
- **Indicar para o sorteio:** na sua estante, toque em **☆ indicar** embaixo de 1 livro e de 1 filme. Essa é a sua indicação para o mês que aparece no topo (dá para trocar até o sorteio acontecer).
- **Sortear:** no topo da página ficam as indicações do mês e quem ainda falta indicar. Quando todas tiverem indicado, qualquer uma toca em **🎲 sortear**. O resultado fica salvo e todas veem. Quem sorteou pode desfazer, se precisar.
- O mês do sorteio começa no primeiro mês que ainda não tem livro definido em `js/config.js`. As setinhas trocam o mês.
- Depois do sorteio, coloque o livro sorteado em `js/config.js > proximosLivros` (ou no bloco `livro`), como sempre.

## Check-in do livro do mês

- Na pasta **Livros**, cada uma toca em **📖 vou ler** ou **esse eu pulo**. Todo mundo vê quem vai ler, quem vai pular e quem ainda não respondeu. Dá para mudar quando quiser (tocar de novo tira o check-in).
- Quem pulou o mês sai dos marcadores de capítulo daquele livro.
- Nas setinhas da pasta Livros dá para ir para o mês seguinte e já fazer o check-in do próximo livro, mesmo antes de ele estar escolhido.
- Na **Programação**, o convite do livro mostra quem fez check-in.

## Trocar imagens

- **Fundo, TV, livros e pasta:** salve a imagem em `fotos/` e troque o nome em `js/config.js > imagens`. Se deixar `fundo: ""`, o papel kraft é feito em código.
- **Adesivos das pastas:** ficam em `fotos/adesivos/` e são escolhidos em `js/config.js > selos` (até 5 por pasta, na ordem). Para trocar, salve o PNG em `fotos/adesivos/` e troque o nome na lista.
- **Pôsteres dos filmes:** salve em `fotos/posters/` e, na pasta Filmes, abra "pôster e links" embaixo do filme e escreva `fotos/posters/nome.jpg`. Ali também vão o link do Google Drive e o do trailer.
- **Capa do livro:** salve em `fotos/` e preencha `livro.capa`.
- **Próximos livros:** em `js/config.js > proximosLivros`, adicione o livro do mês seguinte (tem um modelo lá). Ele aparece nas setinhas da pasta Livros.
- **Calendário:** ele se monta sozinho com o livro (início, metas, fim) e os eventos. Para uma anotação extra, use `calendario.marcas` com a data, ex.: `"2026-11-15": { evento: "piquenique" }`.

## Todo mês

0. Quando o mês acabar, copie o livro dele para `historico` em `js/config.js` (id, título, autora, capa, capítulos, a data do encontro e a citação). Ele sai da Programação e vira um wrapped na página `#wrapped`.
1. Em `js/config.js`, troque o bloco `livro` (título, autora, datas, perguntas) com as metas da semana. O calendário se atualiza sozinho.
2. Troque `filmesMes` e `filmesMesNome` para abrir uma nova votação.
3. Eventos, filmes, votos, presenças, capítulos e aniversários são feitos pelo próprio site e ficam salvos no Supabase.

## Tema de Natal (branch `natal`)

O visual de sempre fica na branch `main`. O de Natal fica na branch `natal`, que é uma cópia com o tema ligado. O banco é o mesmo, então estantes, votos e check-ins aparecem igual nas duas.

**Imagens de Natal:** ficam em `fotos/natal/` (na branch `natal`): o fundo xadrez, a guirlanda do topo, o gorro do logo e os adesivos das pastas. Quem vai em qual pasta está em `js/config.js > tema.selos` (até 5 por pasta). Para trocar um, suba o PNG novo em `fotos/natal/` e troque o nome na lista. Se um arquivo faltar, o site mostra a imagem de sempre no lugar.

**Ligar o Natal no site:** em **Settings > Pages**, troque a branch de `main` para `natal` e clique em **Save**. Em 1 ou 2 minutos o link de sempre mostra o tema de Natal.
**Voltar ao normal em janeiro:** mesma coisa, troque de volta para `main`.

Mudou algo no site normal (`main`) durante dezembro? Peça para levar a mudança também para a `natal`.
### Não vou indicar
No sorteio, cada uma pode tocar em "não vou indicar livro/filme este mês". Ela sai da lista de "faltam indicar" e aparece em "não vão indicar". Para isso funcionar, o banco precisa da atualização `supabase/atualizacao-nao-indicar.sql`.
