// =====================================================================
//  telinhas · função "copiar-capa" (Supabase Edge Function)
//  As capas do Open Library demoram muito para abrir (às vezes 20 s).
//  Esta função baixa a capa uma vez, guarda no Storage do Supabase
//  (bucket público "capas") e troca o endereço da capa nas estantes.
//
//  Uso: POST { "url": "https://covers.openlibrary.org/b/id/123-M.jpg" }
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

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: CORS });
  try {
    const { url } = await req.json();
    const m = /^https:\/\/covers\.openlibrary\.org\/b\/id\/(\d+)-([SML])\.jpg$/.exec(String(url || ""));
    if (!m) return responde({ erro: "Endereço de capa inválido." }, 400);
    const nome = `ol-${m[1]}-${m[2]}.jpg`;
    const sb = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
    const publica = sb.storage.from("capas").getPublicUrl(nome).data.publicUrl;

    const ja = await fetch(publica, { method: "HEAD" });
    if (!ja.ok) {
      const r = await fetch(url, { redirect: "follow" });
      if (!r.ok) return responde({ erro: "Open Library não respondeu." }, 502);
      const tipo = r.headers.get("content-type") || "image/jpeg";
      if (!tipo.startsWith("image/")) return responde({ erro: "Não é imagem." }, 502);
      const bytes = new Uint8Array(await r.arrayBuffer());
      if (bytes.length < 200) return responde({ erro: "Capa vazia." }, 502);
      const up = await sb.storage.from("capas").upload(nome, bytes, { contentType: tipo, cacheControl: "31536000", upsert: true });
      if (up.error) return responde({ erro: up.error.message }, 500);
    }
    await sb.from("sugestoes").update({ capa_url: publica }).eq("capa_url", url);
    return responde({ url: publica });
  } catch (e) {
    return responde({ erro: String((e as Error).message || e) }, 500);
  }
});
