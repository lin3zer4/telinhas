// =====================================================================
//  telinhas · função "buscar-filmes" (Supabase Edge Function)
//  O site pergunta aqui, e esta função pergunta ao TMDB.
//  Assim a chave do TMDB fica guardada no Supabase e nunca aparece no site.
//
//  Segredo necessário (Supabase > Edge Functions > Secrets):
//    TMDB_TOKEN = o "Token de Leitura da API" do TMDB (começa com eyJ...)
//                 ou a "Chave da API" curtinha (as duas funcionam)
//
//  Uso:  ?q=jogos      -> lista de filmes parecidos
//        ?id=12345     -> detalhes de um filme (direção, país, gênero, sinopse)
// =====================================================================

const CORS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
};
const IMG = "https://image.tmdb.org/t/p/w342";

function responde(corpo: unknown, status = 200) {
  return new Response(JSON.stringify(corpo), { status, headers: { ...CORS, "Content-Type": "application/json" } });
}

async function tmdb(caminho: string, params: Record<string, string>) {
  const chave = Deno.env.get("TMDB_TOKEN") || "";
  if (!chave) throw new Error("Falta o segredo TMDB_TOKEN no Supabase.");
  const url = new URL("https://api.themoviedb.org/3" + caminho);
  Object.entries(params).forEach(([k, v]) => url.searchParams.set(k, v));
  const headers: Record<string, string> = { accept: "application/json" };
  // token longo (v4) vai no cabeçalho; chave curta (v3) vai no endereço
  if (chave.startsWith("eyJ")) headers.Authorization = `Bearer ${chave}`;
  else url.searchParams.set("api_key", chave);
  const r = await fetch(url, { headers });
  if (!r.ok) throw new Error(`O TMDB respondeu ${r.status}. Confira a chave.`);
  return r.json();
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: CORS });
  try {
    const u = new URL(req.url);
    let q = u.searchParams.get("q") || "", id = u.searchParams.get("id") || "";
    if (req.method === "POST") {
      const b = await req.json().catch(() => ({}));
      q = b.q || q; id = String(b.id || id);
    }
    q = q.trim().slice(0, 100);

    if (id && /^\d+$/.test(id)) {
      const f = await tmdb(`/movie/${id}`, { language: "pt-BR", append_to_response: "credits" });
      const direcao = (f.credits?.crew || []).filter((c: any) => c.job === "Director").map((c: any) => c.name);
      return responde({
        id: String(f.id),
        titulo: f.title || "",
        titulo_original: f.original_title || "",
        ano: f.release_date ? Number(f.release_date.slice(0, 4)) : null,
        capa_url: f.poster_path ? IMG + f.poster_path : "",
        sinopse: f.overview || "",
        diretor: direcao.join(", "),
        paises: (f.production_countries || []).map((p: any) => p.iso_3166_1),
        genero: (f.genres || []).map((g: any) => String(g.name).toLowerCase()).join(", "),
      });
    }

    if (q.length < 2) return responde({ resultados: [] });
    const d = await tmdb("/search/movie", { query: q, language: "pt-BR", include_adult: "false", page: "1" });
    const resultados = (d.results || []).slice(0, 10).map((f: any) => ({
      id: String(f.id),
      titulo: f.title || "",
      titulo_original: f.original_title || "",
      ano: f.release_date ? Number(f.release_date.slice(0, 4)) : null,
      capa_url: f.poster_path ? IMG + f.poster_path : "",
    }));
    return responde({ resultados });
  } catch (e) {
    return responde({ erro: (e as Error).message }, 500);
  }
});
