// =====================================================================
//  telinhas · função "copiar-capa" (Supabase Edge Function)
//  As capas do Open Library demoram muito para abrir (às vezes 20 s).
//  Esta função baixa a capa uma vez, guarda no Storage do Supabase
//  (bucket público "capas") e troca o endereço da capa nas estantes.
//
//  Se o Open Library não responder em 20 s, tenta a capa do Google Livros
//  (pelo título e autora).
//
//  Uso: POST { "url": "https://covers.openlibrary.org/b/id/123-M.jpg", "titulo": "...", "autor": "..." }
//       -> { "url": "https://<projeto>.supabase.co/storage/v1/object/public/capas/ol-123-M.jpg" }
// =====================================================================
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.4";

const CORS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};
const responde = (corpo: unknown, status = 200) =>
  new Response(JSON.stringify(corpo), { status, headers: { ...CORS, "Content-Type": "application/json" } });

// baixa uma imagem com tempo máximo; devolve null se falhar
async function baixa(url: string, ms: number) {
  try {
    const r = await fetch(url, { redirect: "follow", signal: AbortSignal.timeout(ms) });
    const tipo = r.headers.get("content-type") || "";
    if (!r.ok || !tipo.startsWith("image/")) return null;
    const bytes = new Uint8Array(await r.arrayBuffer());
    return bytes.length > 1000 ? { bytes, tipo } : null;
  } catch { return null; }
}

// plano B: capa do Google Livros pelo título e autora
async function googleLivros(titulo?: string, autor?: string) {
  if (!titulo) return null;
  try {
    const q = `intitle:${titulo}` + (autor ? ` inauthor:${String(autor).split(",")[0]}` : "");
    const r = await fetch(`https://www.googleapis.com/books/v1/volumes?maxResults=5&q=${encodeURIComponent(q)}`, { signal: AbortSignal.timeout(8000) });
    if (!r.ok) return null;
    const d = await r.json();
    for (const v of d.items || []) {
      const links = (v.volumeInfo || {}).imageLinks || {};
      const u = (links.thumbnail || links.smallThumbnail || "").replace("http://", "https://").replace("&edge=curl", "").replace("zoom=1", "zoom=2");
      if (u) { const img = await baixa(u, 8000); if (img) return img; }
    }
  } catch { /* nada */ }
  return null;
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: CORS });
  try {
    const { url, titulo, autor } = await req.json();
    const m = /^https:\/\/covers\.openlibrary\.org\/b\/id\/(\d+)-([SML])\.jpg$/.exec(String(url || ""));
    if (!m) return responde({ erro: "Endereço de capa inválido." }, 400);
    const nome = `ol-${m[1]}-${m[2]}.jpg`;
    const sb = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
    const publica = sb.storage.from("capas").getPublicUrl(nome).data.publicUrl;

    const ja = await fetch(publica, { method: "HEAD" });
    if (!ja.ok) {
      const img = (await baixa(url, 20000)) || (await googleLivros(titulo, autor));
      if (!img) return responde({ erro: "Não consegui baixar a capa agora." }, 502);
      const up = await sb.storage.from("capas").upload(nome, img.bytes, { contentType: img.tipo, cacheControl: "31536000", upsert: true });
      if (up.error) return responde({ erro: up.error.message }, 500);
    }
    await sb.from("sugestoes").update({ capa_url: publica }).eq("capa_url", url);
    return responde({ url: publica });
  } catch (e) {
    return responde({ erro: String((e as Error).message || e) }, 500);
  }
});
