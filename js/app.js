// =====================================================================
//  telinhas · app
//  Monta as páginas (#inicio, #programacao, #filmes, #livros, #regras,
//  #aniversarios) a partir do config.js e dos dados do Supabase.
// =====================================================================

(function () {
  const C = window.TELINHAS, DB = window.DB;
  const $ = (s, el = document) => el.querySelector(s);
  const app = $("#app");
  const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const MESES = ["janeiro","fevereiro","março","abril","maio","junho","julho","agosto","setembro","outubro","novembro","dezembro"];
  const MES3 = MESES.map(m => m.slice(0, 3));
  const SEMANA = ["domingo","segunda","terça","quarta","quinta","sexta","sábado"];
  const hoje = new Date(); hoje.setHours(0, 0, 0, 0);
  const DIA = 864e5;
  const data = s => { const [a, m, d] = s.split("-").map(Number); return new Date(a, m - 1, d); };

  let EU = null; // membro logado (ou o escolhido no modo demonstração)

  // ---------- avisos ----------
  let tt;
  function aviso(msg) {
    const t = $("#toast"); t.textContent = msg; t.classList.add("on");
    clearTimeout(tt); tt = setTimeout(() => t.classList.remove("on"), 2600);
  }
  async function tenta(fn, ok) {
    try { await fn(); if (ok) aviso(DB.demo ? ok + " (modo demonstração)" : ok); await mostrar(); }
    catch (e) { aviso(e.message || "Não deu certo. Tente de novo."); }
  }

  // ---------- desenhos ----------
  const SVG = {
    cal: `<svg viewBox="0 0 40 36"><rect x="3" y="5" width="34" height="28" rx="2" fill="none" stroke="#F7EBDD" stroke-width="2.4"/><path d="M3 12h34M14 12v21M26 12v21M3 22h34" stroke="#F7EBDD" stroke-width="1.6"/><circle cx="31.5" cy="27.5" r="3" fill="#E9A93B"/></svg>`,
    xicara: `<svg viewBox="0 0 40 36"><path d="M7 12h22v9a9 9 0 0 1-9 9h-4a9 9 0 0 1-9-9z" fill="#F7EBDD"/><path d="M29 15h3a4 4 0 0 1 0 8h-3" fill="none" stroke="#F7EBDD" stroke-width="2.4"/><path d="M14 4c-2 3 2 4 0 7M20 3c-2 3 2 4 0 7" stroke="#F7EBDD" stroke-width="1.8" fill="none" stroke-linecap="round"/></svg>`,
    coracao: `<svg viewBox="0 0 40 36"><path d="M20 32C9 24 4 18 4.5 11.5 5 7 8.5 4 12.5 4.3c3.2.3 5.6 2.4 7.5 5.4 1.9-3 4.4-5.1 7.6-5.4 4.1-.3 7.8 2.9 8 7.4.4 6.3-5 12.3-15.6 20.3z" fill="#F7EBDD"/></svg>`,
    ingresso: `<svg viewBox="0 0 40 36"><path d="M4 9h32v6a3 3 0 0 0 0 6v6H4v-6a3 3 0 0 0 0-6z" fill="#F7EBDD"/><path d="M26 10v16" stroke="#C8323C" stroke-width="1.6" stroke-dasharray="2 2"/><path d="M9 16h12M9 20h9" stroke="#C8323C" stroke-width="2"/></svg>`,
    tv: `<svg viewBox="0 0 40 36"><path d="M15 9 10 3M25 9l5-6" stroke="#1F4E5F" stroke-width="2.2" stroke-linecap="round"/><rect x="4" y="9" width="32" height="23" rx="5" fill="#C8323C"/><rect x="8" y="13" width="20" height="15" rx="3" fill="#F6EBD9"/><circle cx="32" cy="16" r="1.8" fill="#F6EBD9"/><circle cx="32" cy="22" r="1.8" fill="#F6EBD9"/></svg>`,
    pipoca: `<svg viewBox="0 0 40 36"><circle cx="13" cy="10" r="5" fill="#F7EBDD"/><circle cx="20" cy="7" r="5.5" fill="#F7EBDD"/><circle cx="27" cy="10" r="5" fill="#F7EBDD"/><path d="M8 12h24l-3 21H11z" fill="#F7EBDD"/><path d="M15 12l1 21M20 12v21M25 12l-1 21" stroke="#C8323C" stroke-width="2.6"/></svg>`,
    rolo: `<svg viewBox="0 0 40 36"><rect x="4" y="6" width="32" height="24" rx="2" fill="#F7EBDD"/><g fill="#2a2622"><rect x="7" y="8" width="3" height="3"/><rect x="13" y="8" width="3" height="3"/><rect x="19" y="8" width="3" height="3"/><rect x="25" y="8" width="3" height="3"/><rect x="31" y="8" width="3" height="3"/><rect x="7" y="25" width="3" height="3"/><rect x="13" y="25" width="3" height="3"/><rect x="19" y="25" width="3" height="3"/><rect x="25" y="25" width="3" height="3"/><rect x="31" y="25" width="3" height="3"/><rect x="7" y="13" width="12" height="10"/><rect x="21" y="13" width="12" height="10"/></g></svg>`,
    claquete: `<svg viewBox="0 0 40 36"><rect x="5" y="15" width="30" height="17" rx="1.5" fill="#F7EBDD"/><path d="M5 9l29-6 1.4 6.5-29 6z" fill="#F7EBDD"/><path d="M11 7.8l3.5 5.6M18 6.3l3.5 5.6M25 4.8l3.5 5.6" stroke="#8F9258" stroke-width="2.4"/></svg>`,
    redoma: `<svg viewBox="0 0 200 200"><ellipse cx="100" cy="182" rx="78" ry="9" fill="#E9A93B"/><path d="M38 178 V102 A62 62 0 0 1 162 102 V178" fill="rgba(246,235,217,.12)" stroke="#F6EBD9" stroke-width="8"/><circle cx="100" cy="34" r="10" fill="none" stroke="#F6EBD9" stroke-width="8"/><path d="M100 176 V132" stroke="#B9BC7E" stroke-width="7" stroke-linecap="round"/><circle cx="100" cy="122" r="15" fill="#C8323C"/></svg>`,
    livro: `<svg viewBox="0 0 40 36"><path d="M20 30 Q12 26 4 28 V8 Q12 6 20 11 Z" fill="#F7EBDD"/><path d="M20 30 Q28 26 36 28 V8 Q28 6 20 11 Z" fill="#FBE3EC"/><path d="M8 13q5-1 9 1M8 18q5-1 9 1M23 14q5-2 9-1M23 19q5-2 9-1" stroke="#E07BA8" stroke-width="1.3" fill="none"/></svg>`,
    figo: `<svg viewBox="0 0 40 36"><path d="M21 7c6 1 10 7 10 14a11 11 0 0 1-22 0c0-7 5-13 12-14z" fill="#F7EBDD"/><path d="M20 7c-1-3 1-5 4-5" stroke="#F7EBDD" stroke-width="2.4" fill="none" stroke-linecap="round"/><path d="M24 4c4-2 8 0 9 3-4 1-7 0-9-3z" fill="#E9CF9E"/></svg>`,
    estrela: `<svg viewBox="0 0 60 60" aria-hidden="true"><g stroke="#FBF4EA" stroke-width="6" stroke-linecap="round"><path d="M30 6 L31 54"/><path d="M8 18 L52 41"/><path d="M9 43 L51 17"/><path d="M5 30 L55 29"/></g></svg>`,
    voto: `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20.5C5.5 15.5 2.5 12 2.8 8.2 3 5.6 5.2 3.8 7.6 4c1.9.2 3.3 1.4 4.4 3.2 1.1-1.8 2.6-3 4.5-3.2 2.4-.2 4.6 1.7 4.7 4.3.2 3.7-3 7.2-9.2 12.2z" fill="currentColor"/></svg>`,
    bolo: `<svg class="bolo" viewBox="0 0 40 40" aria-hidden="true"><rect x="7" y="20" width="26" height="14" rx="3" fill="#E07BA8"/><path d="M7 25q4 3 6.5 0t6.5 0 6.5 0 6.5 0" stroke="#FBF6EC" stroke-width="2.2" fill="none"/><rect x="18.5" y="11" width="3" height="9" rx="1.5" fill="#1F4E5F"/><path d="M20 4c2 3 2 5 0 6-2-1-2-3 0-6z" fill="#E9A93B"/></svg>`,
  };
  const CAL_ARTES = {
    livro: `<svg viewBox="0 0 100 80" aria-hidden="true"><path d="M50 70 Q30 60 8 64 V18 Q30 12 50 24 Z" fill="rgba(251,244,234,.35)"/><path d="M50 70 Q70 60 92 64 V18 Q70 12 50 24 Z" fill="rgba(251,244,234,.55)"/></svg>`,
    conversa: `<svg viewBox="0 0 100 80" aria-hidden="true"><path d="M8 14 h50 a8 8 0 0 1 8 8 v20 a8 8 0 0 1 -8 8 h-30 l-12 10 v-10 h-8 a8 8 0 0 1 -8 -8 v-20 a8 8 0 0 1 8 -8z" fill="rgba(31,78,95,.45)"/><path d="M44 34 h40 a8 8 0 0 1 8 8 v16 a8 8 0 0 1 -8 8 h-4 v10 l-12 -10 h-24 a8 8 0 0 1 -8 -8 v-16 a8 8 0 0 1 8 -8z" fill="rgba(200,50,60,.55)"/></svg>`,
  };
  // ilustrações dos convites (programação)
  const ICONES = {
    livro: `<svg viewBox="0 0 100 84" aria-hidden="true">
      <path d="M6 70 C22 65 40 66 50 74 C60 66 78 65 94 70 V75 C78 70 60 71 50 79 C40 71 22 70 6 75 Z" fill="rgba(0,0,0,.22)"/>
      <path d="M50 20 C39 11 22 10 8 14 V69 C22 65 39 66 50 74 Z" fill="#FBF6EC"/>
      <path d="M50 20 C61 11 78 10 92 14 V69 C78 65 61 66 50 74 Z" fill="#EFE2CB"/>
      <g fill="none" stroke="#1F4E5F" stroke-width="2" stroke-linecap="round" opacity=".35">
        <path d="M16 27 C25 24 35 24 43 28"/><path d="M16 36 C25 33 35 33 43 37"/><path d="M16 45 C25 42 35 42 43 46"/><path d="M16 54 C25 51 33 51 39 54"/>
        <path d="M57 28 C65 24 75 24 84 27"/><path d="M57 37 C65 33 75 33 84 36"/><path d="M57 46 C65 42 75 42 84 45"/>
      </g>
      <path d="M50 20 V74" stroke="#1F4E5F" stroke-width="1.6" opacity=".45"/>
      <path d="M72 11 V44 L77 39 L82 44 V12" fill="#C8323C"/>
    </svg>`,
    filme: `<svg viewBox="0 0 100 84" aria-hidden="true">
      <rect x="14" y="38" width="72" height="38" rx="3" fill="#FBF6EC"/>
      <rect x="14" y="38" width="72" height="10" fill="#2A211C"/>
      <g fill="#FBF6EC"><path d="M22 38h9l-6 10h-9z"/><path d="M40 38h9l-6 10h-9z"/><path d="M58 38h9l-6 10h-9z"/><path d="M76 38h10v1l-5 9h-11z"/></g>
      <g transform="rotate(-14 14 34)"><rect x="14" y="24" width="72" height="10" rx="1.5" fill="#2A211C"/><g fill="#FBF6EC"><path d="M22 24h9l-6 10h-9z"/><path d="M40 24h9l-6 10h-9z"/><path d="M58 24h9l-6 10h-9z"/><path d="M76 24h9l-6 10h-9z"/></g></g>
      <circle cx="15" cy="36" r="3" fill="#E9A93B"/>
      <g stroke="#2A211C" stroke-width="2" stroke-linecap="round" opacity=".3"><path d="M22 58h22"/><path d="M52 58h26"/><path d="M22 67h34"/></g>
    </svg>`,
  };
  const CORACAO = `<svg class="doodle heart" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20.5C5.5 15.5 2.5 12 2.8 8.2 3 5.6 5.2 3.8 7.6 4c1.9.2 3.3 1.4 4.4 3.2 1.1-1.8 2.6-3 4.5-3.2 2.4-.2 4.6 1.7 4.7 4.3.2 3.7-3 7.2-9.2 12.2z" fill="none" stroke="#E07BA8" stroke-width="2" stroke-linecap="round"/></svg>`;
  const ANEL = `<svg class="doodle ring" viewBox="0 0 48 30" aria-hidden="true"><path d="M6 17 C4 8 20 3 33 5 C44 7 46 16 38 22 C30 28 12 28 6 21 C3 17 7 12 13 10" fill="none" stroke="#3557A8" stroke-width="2.4" stroke-linecap="round"/></svg>`;

  // ---------- capa ----------
  const PASTAS = [
    { id: "programacao", nome: "Programação", aba: "agenda", fita: 0, selos: [
      { bg: "#1F4E5F", art: "cal", t: "novembro", v: "28" }, { bg: "#C8323C", art: "ingresso", t: "admit one", v: "1" },
      { bg: "#E9A93B", art: "xicara", t: "encontro", v: "café" }, { bg: "#E07BA8", art: "coracao", t: "meta", v: "5" } ] },
    { id: "filmes", nome: "Filmes", aba: "filmes", fita: 1, selos: [
      { bg: "#E9A93B", art: "tv", t: "sessão", v: "20¢" }, { bg: "#C8323C", art: "pipoca", t: "pipoca", v: "2" },
      { bg: "#2a2622", art: "rolo", t: "35 mm", v: "dez" }, { bg: "#8F9258", art: "claquete", t: "ação", v: "1" } ] },
    { id: "livros", nome: "Livros", aba: "livros", fita: 2, selos: [
      { bg: "#1F4E5F", art: "redoma", t: "plath", v: "1963" }, { bg: "#E07BA8", art: "livro", t: "cap. 1", v: "20" },
      { bg: "#8F9258", art: "figo", t: "figueira", v: "nov" }, { bg: "#C8323C", art: "coracao", t: "lido", v: "♡" } ] },
  ];
  const SLOTS = [
    { l: 4, t: 6, w: 44, h: 30, r: -6 }, { l: 53, t: 4, w: 36, h: 31, r: 7 },
    { l: 8, t: 45, w: 40, h: 33, r: -4 }, { l: 55, t: 52, w: 32, h: 29, r: 9 },
  ];
  // posições dos adesivos PNG, conforme quantos a pasta tem (até 5)
  const COLAGEM = {
    1: [{ l: 10, t: 14, w: 70, h: 60, r: -4 }],
    2: [{ l: 2, t: 6, w: 54, h: 42, r: -7 }, { l: 30, t: 44, w: 58, h: 46, r: 5 }],
    3: [{ l: 0, t: 4, w: 50, h: 38, r: -8 }, { l: 44, t: 14, w: 48, h: 26, r: 7 }, { l: 12, t: 42, w: 64, h: 50, r: -3 }],
    4: [{ l: 0, t: 4, w: 48, h: 34, r: -7 }, { l: 46, t: 8, w: 44, h: 30, r: 6 }, { l: 4, t: 44, w: 44, h: 40, r: 4 }, { l: 44, t: 50, w: 46, h: 38, r: -5 }],
    5: [{ l: 0, t: 3, w: 46, h: 29, r: -7 }, { l: 50, t: 1, w: 42, h: 27, r: 6 }, { l: 26, t: 32, w: 44, h: 29, r: 3 }, { l: 0, t: 62, w: 44, h: 30, r: -4 }, { l: 50, t: 60, w: 42, h: 31, r: 8 }],
  };

  function selosHTML(p) {
    const pngs = (T && T.selos && T.selos[p.id]) || C.selos[p.id] || [];
    const pos = s => `left:${s.l}%;top:${s.t}%;width:${s.w}%;height:${s.h}%;--r:rotate(${s.r}deg)`;
    if (pngs.length) {
      // cada adesivo pode ser só o arquivo (posição automática, até 5) ou { src, l, t, w, r } com posição própria
      const lay = COLAGEM[Math.min(pngs.length, 5)];
      return pngs.map((x, i) => {
        const st = typeof x === "string" ? (lay[i] ? pos(lay[i]) : "") : `left:${x.l}%;top:${x.t}%;width:${x.w}%;--r:rotate(${x.r || 0}deg)`;
        return st ? `<img class="png" style="${st};z-index:${i + 1}" ${adesivoT(typeof x === "string" ? x : x.src)} alt="">` : "";
      }).join("");
    }
    let h = SLOTS.map((s, i) => {
      const x = p.selos[i];
      return `<div class="selo" style="${pos(s)}"><span class="perf"></span><span class="arte" style="background:${x.bg}"><span class="t">${x.t}</span>${SVG[x.art]}<span class="v">${x.v}</span></span></div>`;
    }).join("");
    if (!pngs.length) { const f = SLOTS[p.fita]; h += `<span class="fita" style="left:${f.l + f.w / 2 - 11}%;top:${f.t - 3}%;--r:rotate(${f.r - 4}deg)"></span>`; }
    return h;
  }

  // ---------- tema (natal etc.) ----------
  // Troca imagens e adesivos sem perder as originais: se o PNG novo não existir, volta para o de sempre.
  const T = C.tema || null;
  const imgT = (orig) => {
    const novo = T && T.imagens && Object.entries(T.imagens).find(([k]) => C.imagens[k] === orig);
    return novo ? `src="${esc(novo[1])}" data-orig="${esc(orig)}"` : `src="${esc(orig)}"`;
  };
  const adesivoT = (orig) => {
    const nome = String(orig).split("/").pop(), novo = T && T.trocaAdesivos && T.trocaAdesivos[nome];
    return novo ? `src="${esc(novo)}" data-orig="${esc(orig)}"` : `src="${esc(orig)}"`;
  };
  document.addEventListener("error", e => {
    const i = e.target;
    if (i && i.tagName === "IMG" && i.dataset.orig && !i.dataset.voltou) { i.dataset.voltou = "1"; i.src = i.dataset.orig; }
  }, true);
  // pisca-pisca em volta das fotos na tela "quem está aí?"
  const CORES_LUZ = [["#E0444E", "rgba(224,68,78,.6)"], ["#E2B13C", "rgba(226,177,60,.65)"], ["#5FB58F", "rgba(95,181,143,.6)"], ["#F6EBDD", "rgba(246,235,221,.7)"]];
  // pontos em volta do quadrado de cantos arredondados (raio 22%, igual à foto), bem juntinhos
  const POS_LUZ = (() => {
    const r = 22, o = 1.2, R = r + o, lado = 100 - 2 * r, arco = Math.PI * R / 2, total = 4 * lado + 4 * arco, n = 48, p = [];
    for (let i = 0; i < n; i++) {
      let d = (i / n) * total, x, y;
      const seg = [[lado, t => [r + t, -o]], [arco, t => { const a = -Math.PI / 2 + t / R; return [100 - r + R * Math.cos(a), r + R * Math.sin(a)]; }],
        [lado, t => [100 + o, r + t]], [arco, t => { const a = t / R; return [100 - r + R * Math.cos(a), 100 - r + R * Math.sin(a)]; }],
        [lado, t => [100 - r - t, 100 + o]], [arco, t => { const a = Math.PI / 2 + t / R; return [r + R * Math.cos(a), 100 - r + R * Math.sin(a)]; }],
        [lado, t => [-o, 100 - r - t]], [arco, t => { const a = Math.PI + t / R; return [r + R * Math.cos(a), r + R * Math.sin(a)]; }]];
      for (const [len, f] of seg) { if (d <= len) { [x, y] = f(d); break; } d -= len; }
      p.push([+x.toFixed(2), +y.toFixed(2)]);
    }
    return p;
  })();
  function luzesNosPerfis(raiz) {
    raiz.querySelectorAll(".perfil > .av").forEach(av => {
      const w = document.createElement("span"); w.className = "av-luzes";
      av.replaceWith(w); w.appendChild(av);
      w.insertAdjacentHTML("beforeend", POS_LUZ.map(([x, y], i) => { const [c, g] = CORES_LUZ[i % 4]; return `<i style="--x:${x}%;--y:${y}%;--c:${c};--g:${g};--d:${(-(i % 4) * 0.45).toFixed(2)}s"></i>`; }).join(""));
    });
  }
  if (T) {
    document.body.classList.add("tema-" + T.nome);
    if (T.piscaPerfis !== false) { const P0 = document.getElementById("perfis"); if (P0) new MutationObserver(() => luzesNosPerfis(P0)).observe(P0, { childList: true }); }
    if (T.fundo) document.body.style.setProperty("--fundo-tema", `url("${new URL(T.fundo, location.href).href.replace(/"/g, "")}")`);
    if (T.guirlanda) document.body.insertAdjacentHTML("afterbegin", `<img class="guirlanda" src="${esc(T.guirlanda)}" alt="" aria-hidden="true">`);
    if (T.luzes) document.body.insertAdjacentHTML("afterbegin", `<div class="luzinhas" aria-hidden="true">${Array.from({ length: 24 }, (_, i) => `<i style="--i:${i}"></i>`).join("")}</div>`);
    if (T.neve && !matchMedia("(prefers-reduced-motion: reduce)").matches)
      document.body.insertAdjacentHTML("beforeend", `<div class="neve" aria-hidden="true">${Array.from({ length: 36 }, () => `<i style="left:${(Math.random() * 100).toFixed(1)}%;--t:${(8 + Math.random() * 10).toFixed(1)}s;--d:-${(Math.random() * 18).toFixed(1)}s;--s:${(3 + Math.random() * 5).toFixed(1)}px;--x:${(Math.random() * 60 - 30).toFixed(0)}px"></i>`).join("")}</div>`);
  }
  const GORRO = `<svg class="gorro" viewBox="0 0 64 56" aria-hidden="true"><path d="M8 44C10 24 22 8 40 6c10-1 16 6 17 16-6-4-12-3-15 2 0 8 2 14 2 20z" fill="#C8323C"/><path d="M40 6c6 2 10 8 10 15" stroke="#a8262f" stroke-width="3" fill="none" stroke-linecap="round" opacity=".6"/><rect x="2" y="40" width="48" height="12" rx="6" fill="#FBF6EC"/><circle cx="57" cy="24" r="6" fill="#FBF6EC"/></svg>`;

  function capa() {
    const I = C.imagens;
    const pastas = PASTAS.map(p => `
      <a class="pasta" href="#${p.id}">
        <div class="corpo${I.pasta ? "" : " desenhada"}">
          ${I.pasta ? `<img ${imgT(I.pasta)} alt="">` : ""}
          <div class="selos">${selosHTML(p)}</div>
          <span class="etiqueta">${p.aba}</span>
        </div>
        <h2>${p.nome}</h2>
      </a>`).join("");
    return `
      <div class="casa">
        <div class="tv" aria-hidden="true"><img ${imgT(I.tv)} alt=""></div>
        ${T && T.arvore ? `<div class="arvore-tema" aria-hidden="true"><img src="${esc(T.arvore)}" alt=""></div>` : ""}
        <div class="livros" aria-hidden="true">
          <img ${imgT(I.livros)} alt="">
        </div>
        <div class="marca">
          <h1 class="nome">${T && T.gorro ? `t<span class="t-gorro">e${T.gorroImg ? `<img class="gorro" src="${esc(T.gorroImg)}" alt="">` : GORRO}</span>linhas` : "telinhas"}</h1>
          <p class="lema">${esc((T && T.lema) || "telas e linhas!")}</p>
        </div>
        <div class="pastas">${pastas}</div>
        <p class="rodape">${esc((T && T.rodape) || "telinhas · clube de livro e filme · desde 2026")}</p>
      </div>`;
  }

  // ---------- cabeçalho das páginas ----------
  const cab = (t, s) => `<header class="cab"><h1>${t}</h1>${s ? `<p>${s}</p>` : ""}</header>`;
  const volta = `<header class="cab so-volta"></header>`;
  // "da andy" / "do carlinhos": o artigo vem de config.perfis.artigos (padrão "da")
  const daDe = nome => `${((C.perfis && C.perfis.artigos) || {})[String(nome).toLowerCase()] || "da"} ${esc(nome)}`;
  const rot = (eyebrow, titulo, texto) => `<div class="rot"><small>${eyebrow}</small><h2>${titulo}</h2>${texto ? `<p>${texto}</p>` : ""}</div>`;

  // ---------- programação ----------
  // ---------- calendário (dá para trocar de mês) ----------
  const iso = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  const curto = t => t.length > 16 ? t.slice(0, 15) + "…" : t;
  let calVer = null, calEventos = [];

  function marcasDoCalendario() {
    const L = C.livro, M = {};
    const add = (k, o) => { M[k] = Object.assign(M[k] || {}, o); };
    for (let d = data(L.inicio); d <= data(L.fim); d = new Date(d.getFullYear(), d.getMonth(), d.getDate() + 1)) add(iso(d), { lendo: true });
    add(L.inicio, { tipo: "inicio", nota: "início" });
    Object.entries(L.metas || {}).forEach(([k, n]) => add(k, { meta: n }));
    add(L.fim, { meta: L.capitulos ? `fim! cap. ${L.capitulos}` : "fim da leitura" });
    calEventos.forEach(e => {
      if (e.tipo === "encontro") add(e.data, { tipo: "encontro", nota: "discussão" });
      else if (e.tipo === "filme") add(e.data, { tipo: "filme", nota: "sessão" });
      else add(e.data, { evento: curto(e.titulo) });
    });
    Object.entries(C.calendario.marcas || {}).forEach(([k, o]) => add(k, o));
    return M;
  }

  function calMiolo() {
    const { ano, mes } = calVer, M = marcasDoCalendario();
    const primeiro = new Date(ano, mes, 1).getDay(), total = new Date(ano, mes + 1, 0).getDate();
    const tem = new Set();
    let h = ["DOM","SEG","TER","QUA","QUI","SEX","SÁB"].map(d => `<div class="dow">${d}</div>`).join("");
    for (let i = 0; i < primeiro; i++) h += `<div class="d vazio"></div>`;
    for (let d = 1; d <= total; d++) {
      const dt = new Date(ano, mes, d), m = M[iso(dt)] || {}, ehHoje = +dt === +hoje;
      ["tipo", "lendo", "meta", "evento"].forEach(k => m[k] && tem.add(k === "tipo" ? m.tipo : k));
      if (ehHoje) tem.add("hoje");
      const arte = m.tipo === "inicio" ? ICONES.livro : m.tipo === "encontro" ? CAL_ARTES.conversa : m.tipo === "filme" ? SVG.claquete : "";
      const cls = ["d", m.tipo ? "duo t-" + m.tipo : "", m.lendo ? "lendo" : "", m.evento && !m.tipo ? "evento" : ""].join(" ");
      const bg = m.tipo ? (m.foto ? `<div class="bg"><img src="${esc(m.foto)}" alt=""></div>` : `<span class="ic-mini">${arte}</span>`) : "";
      const nota = m.nota || m.meta || m.evento || "";
      h += `<div class="${cls}">${bg}${m.meta && !m.tipo ? CORACAO : ""}${ehHoje ? ANEL : ""}<span class="n">${d}</span>${nota ? `<span class="mini">${esc(nota)}</span>` : ""}</div>`;
    }
    for (let i = 0; i < (7 - (primeiro + total) % 7) % 7; i++) h += `<div class="d vazio"></div>`;
    const LEG = [
      ["inicio", `<i class="sw sw-inicio"></i>início da leitura`],
      ["lendo", `<i class="sw sw-lendo"></i>dias de leitura`],
      ["meta", `${CORACAO}meta da semana`],
      ["encontro", `<i class="sw sw-encontro"></i>discussão`],
      ["filme", `<i class="sw sw-filme"></i>sessão de filme`],
      ["evento", `<i class="sw sw-evento"></i>eventinho`],
      ["hoje", `${ANEL}hoje`],
    ].filter(([k]) => tem.has(k));
    const livroNoMes = [...tem].some(k => k === "lendo" || k === "inicio");
    return `
      <div class="mes">
        <button class="seta" type="button" data-cal="-1" aria-label="Mês anterior">‹</button>
        <div class="titulo-mes"><h3>${MESES[mes].toUpperCase()}</h3><span class="ano">${ano}</span></div>
        <button class="seta" type="button" data-cal="1" aria-label="Próximo mês">›</button>
        ${livroNoMes ? `<span class="lendo-tit">${esc(C.livro.titulo.toLowerCase())} ♡</span>` : ""}
      </div>
      <div class="cal">${h}</div>
      ${LEG.length ? `<div class="legenda">${LEG.map(([, x]) => `<span>${x}</span>`).join("")}</div>` : `<p class="legenda vazia">nada marcado neste mês ainda.</p>`}`;
  }

  function calendario(eventos) {
    calEventos = eventos;
    if (!calVer) { const ini = data(C.livro.inicio), base = hoje < ini ? ini : hoje; calVer = { ano: base.getFullYear(), mes: base.getMonth() }; }
    return `<div class="papel calpapel" id="cal">${calMiolo()}</div>`;
  }

  // ---------- os dois grandes momentos: início da leitura e encontro ----------
  const porExtenso = d => `${d.getDate()} de ${MESES[d.getMonth()]}`;
  const faltaTxt = d => { const n = Math.round((d - hoje) / DIA); return n > 1 ? `faltam ${n} dias` : n === 1 ? "é amanhã!" : n === 0 ? "é hoje!" : ""; };
  function encontroDoLivro(eventos) { return eventos.find(e => e.tipo === "encontro" && data(e.data) >= data(C.livro.inicio) && !(C.historico || []).some(h => h.encontro === e.data)); }

  function destaques(eventos, presencas, membros, filmesMes = [], cks = []) {
    const L = C.livro, ini = data(L.inicio), fim = data(L.fim), enc = encontroDoLivro(eventos);
    const nomeDe = id => (membros.find(m => m.id === id) || {}).nome || "";
    let estado = faltaTxt(ini);
    if (!estado) estado = hoje <= fim ? `dia ${Math.round((hoje - ini) / DIA) + 1} de ${Math.round((fim - ini) / DIA) + 1}` : "concluído ✓";
    // o mês acabou de vez quando a leitura terminou e o encontro já passou
    const encFeito = enc && data(enc.data) < hoje, livroFeito = hoje > fim;
    const porSemana = Math.ceil(L.capitulos / Math.max(1, Math.round((fim - ini) / DIA / 7)));
    let encHTML;
    if (enc) {
      const d = data(enc.data), ps = presencas.filter(p => p.evento_id === enc.id), meu = EU && ps.find(p => p.membro_id === EU.id);
      const nome = id => (membros.find(m => m.id === id) || {}).nome || "alguém";
      const ROT = { vou: "vou", talvez: "talvez", nao: "não vou" };
      encHTML = `
        <div class="arte">${CAL_ARTES.conversa}<span class="dd">${d.getDate()}</span><span class="mm">${MES3[d.getMonth()]}</span></div>
        <div class="txt">
          <div class="topo-convite"><span class="tags"><span class="tag discussao">discussão</span></span>${d < hoje ? `<span class="selinho">concluído ✓</span>` : faltaTxt(d) ? `<span class="selinho">${faltaTxt(d)}</span>` : ""}</div>
          <small>${d < hoje ? "encontro que rolou" : "encontro do clube"}</small>
          <h3>${porExtenso(d)}</h3>
          <p class="ds">${SEMANA[d.getDay()]}${enc.local ? ` · ${esc(enc.local)}` : ""}</p>
          <p class="pauta-tit">na pauta</p>
          <ul class="pauta">
            <li><span class="ic">${ICONES.livro}</span><span><b>${esc(L.titulo)}</b><em>${esc(L.autora)}</em></span></li>
            ${filmesMes.map(f => `<li><span class="ic">${ICONES.filme}</span><span><b>${esc(f.titulo)}</b><em>${f.nota === SORTEADO && nomeDe(f.criado_por) ? "sorteado · indicação " + daDe(nomeDe(f.criado_por)) : f.criado_por && nomeDe(f.criado_por) ? "a escolha " + daDe(nomeDe(f.criado_por)) : "filme do mês"}</em></span></li>`).join("")}
          </ul>
          ${enc.descricao ? `<p class="obs">${esc(enc.descricao)}</p>` : ""}
          <div class="quem">${ps.length ? ps.map(p => `<span class="${p.status}">${esc(nome(p.membro_id))}</span>`).join("") : `<span>${d < hoje ? "ninguém marcou presença" : "ninguém confirmou ainda"}</span>`}</div>
          ${d < hoje ? "" : `<div class="rsvp" role="group" aria-label="Sua presença">${["vou","talvez","nao"].map(s => `<button class="btn mini" type="button" data-rsvp="${enc.id}" data-status="${s}" aria-pressed="${!!meu && meu.status === s}">${ROT[s]}</button>`).join("")}</div>`}
        </div>
`;
    } else {
      encHTML = `<div class="arte">${CAL_ARTES.conversa}</div><div class="txt"><small>encontro do clube</small><h3>data a definir</h3><p class="muted">Crie um evento do tipo "encontro" aqui embaixo.</p></div>`;
    }
    return `
      <div class="destaques">
        <article class="papel convite c-inicio${livroFeito ? " feito" : ""}">
          <div class="arte">${ICONES.livro}<span class="dd">${ini.getDate()}</span><span class="mm">${MES3[ini.getMonth()]}</span></div>
          <div class="txt">
            <div class="topo-convite"><span class="tags"><span class="tag livro">livro</span></span><span class="selinho">${estado}</span></div>
            <small>começa a leitura</small>
            <h3>${porExtenso(ini)}</h3>
            <p class="ds">${SEMANA[ini.getDay()]} · até ${porExtenso(fim)}</p>
            <p class="livro-tit"><b>${esc(L.titulo)}</b>, ${esc(L.autora)}</p>
            <p class="muted">${L.capitulos ? `${L.capitulos} capítulos, cerca de ${porSemana} por semana.` : "leitura do mês inteiro."}</p>
            ${L.inicio.slice(0, 7) < CHECKIN_DESDE ? "" : `<div class="quem">${cks.some(c => c.vai) ? cks.filter(c => c.vai).map(c => `<span class="vou">${esc(nomeDe(c.membro_id))}</span>`).join("") : `<span>ninguém fez check-in ainda</span>`}</div>
            ${livroFeito ? "" : `<a class="lnk-ck" href="#livros">fazer meu check-in →</a>`}`}
          </div>
        </article>
        <article class="papel convite c-encontro${encFeito ? " feito" : ""}">${encHTML}</article>
        ${filmesMes.length ? `
        <article class="papel convite c-filmes${encFeito ? " feito" : ""}">
          <div class="arte">${ICONES.filme}<span class="dd">${filmesMes.length}</span><span class="mm">filmes</span></div>
          <div class="txt">
            <div class="topo-convite"><span class="tags"><span class="tag filme">filme</span></span><span class="selinho">${encFeito ? "concluído ✓" : "data a definir"}</span></div>
            <small>filmes de ${esc(C.filmesMesNome)}</small>
            <div class="metades">${filmesMes.map(f => `
              <div class="metade">
                <span class="quem-esc">${f.nota === SORTEADO ? (nomeDe(f.criado_por) ? "indicação " + daDe(nomeDe(f.criado_por)) : "sorteado") : f.tipo === "escolha" && nomeDe(f.criado_por) ? "escolha " + daDe(nomeDe(f.criado_por)) : "votação"}</span>
                <b>${esc(f.titulo_br || f.titulo)}</b>
                <span class="ficha-f">${esc([f.ano, f.pais].filter(Boolean).join(" · "))}</span>
                ${f.nota && f.nota !== SORTEADO ? `<span class="nota-f">${esc(f.nota)}</span>` : ""}
              </div>`).join("")}
            </div>
          </div>
        </article>` : ""}
      </div>`;
  }

  function fichas(eventos, presencas, membros, soProximos) {
    if (!eventos.length) return soProximos ? `<p class="vazio-msg">Nada marcado daqui para frente. O que já rolou está nos envelopes aqui em cima.</p>` : `<p class="vazio-msg">Nenhum evento ainda. Crie o primeiro aqui embaixo.</p>`;
    const nome = id => (membros.find(m => m.id === id) || {}).nome || "alguém";
    const ROT = { vou: "vou", talvez: "talvez", nao: "não vou" };
    return `<div class="fichas">${eventos.map(e => {
      const d = data(e.data), ps = presencas.filter(p => p.evento_id === e.id), meu = EU && ps.find(p => p.membro_id === EU.id);
      const passou = d < hoje;
      return `
        <article class="papel ficha${passou ? " feito" : ""}">
          <div class="folhinha"><span class="m">${MES3[d.getMonth()]}</span><span class="dd">${d.getDate()}</span><span class="ds">${SEMANA[d.getDay()]}</span></div>
          <div class="corpo">
            <span class="tags"><span class="tag ${esc(e.tipo)}">${esc(e.tipo)}</span>${passou ? `<span class="tag concluido">concluído ✓</span>` : ""}</span>
            <h3>${esc(e.titulo)}</h3>
            ${e.descricao ? `<p class="muted">${esc(e.descricao)}</p>` : ""}
            ${e.local ? `<p class="muted com-ic">${IC.local}${esc(e.local)}</p>` : ""}
            <div class="linha">
              <div class="quem">${ps.length ? ps.map(p => `<span class="${p.status}">${esc(nome(p.membro_id))}</span>`).join("") : `<span>${passou ? "ninguém marcou presença" : "ninguém confirmou ainda"}</span>`}</div>
              ${passou ? "" : `<div class="rsvp" role="group" aria-label="Sua presença">${["vou","talvez","nao"].map(s => `<button class="btn mini" type="button" data-rsvp="${e.id}" data-status="${s}" aria-pressed="${meu && meu.status === s}">${ROT[s]}</button>`).join("")}</div>`}
            </div>
            ${EU ? `<button class="apagar" type="button" data-apagar-evento="${e.id}">apagar evento</button>` : ""}
          </div>
        </article>`;
    }).join("")}</div>`;
  }

  const formEvento = () => `
    <details class="papel form">
      <summary>Novo evento</summary>
      <form id="form-evento">
        <div class="campos">
          <label class="campo">data<input type="date" name="data" required></label>
          <label class="campo">tipo<select name="tipo"><option value="encontro">encontro</option><option value="filme">filme</option><option value="livro">livro</option><option value="evento">eventinho</option></select></label>
          <label class="campo largo">título<input name="titulo" required placeholder="ex.: Piquenique de leitura"></label>
          <label class="campo">local<input name="local" placeholder="casa da line, café..."></label>
          <label class="campo">detalhes<input name="descricao" placeholder="o que levar, horário..."></label>
        </div>
        <button class="btn cheio" type="submit" style="align-self:flex-start">Salvar evento</button>
      </form>
    </details>`;

  async function programacao() {
    const [eventos, presencas, membros, filmesMes, cks] = await Promise.all([DB.eventos(), DB.presencas(), DB.membros(), filmesDoMes(C.filmesMes), DB.checkins(C.livro.inicio.slice(0, 7))]);
    // o que já passou vai para o wrapped; aqui ficam só os próximos
    const ativos = eventos.filter(e => data(e.data) >= hoje);
    const mesAtual = C.livro.inicio.slice(0, 7);
    const topo = mesConcluido(mesAtual) ? fimDeMes(mesAtual, ativos) : destaques(eventos, presencas, membros, filmesMes, cks);
    const H = historico();
    const cartas = await Promise.all(H.map(W => cartaDoMes(W, H)));
    const envelopes = H.length ? `<section class="bloco">${rot("guardado com carinho", "Os meses que passaram", "Toque no envelope para abrir.")}
        <div class="envelopes">${H.map((W, i) => envelopeHTML(W, cartas[i])).join("")}</div></section>` : "";
    return `
      ${cab("Programação", "")}
      ${mesConcluido(mesAtual) ? "" : `<div class="mes-agora"><small>agora</small><b>${MESES[Number(mesAtual.slice(5)) - 1]}</b></div>`}
      <section class="bloco colado">${topo}</section>
      ${envelopes}
      <section class="bloco">${calendario(eventos)}</section>
      <section class="bloco">${rot("confirmados", "Agenda", "Confirme presença em cada um. Todo mundo vê quem vai.")}${fichas(ativos, presencas, membros, true)}${formEvento()}</section>`;
  }

  // envelope de um mês concluído: fechado com selo; abre e mostra a carta (o wrapped do mês)
  const envAbertos = new Set();
  function envelopeHTML(W, carta) {
    const [a, m] = W.mes.split("-").map(Number), aberto = envAbertos.has(W.mes);
    return `
      <div class="envelope${aberto ? " aberto" : ""}" data-env="${W.mes}">
        <button class="env" type="button" data-envelope="${W.mes}" aria-expanded="${aberto}" aria-label="${aberto ? "Fechar" : "Abrir"} o envelope de ${MESES[m - 1]}">
          <span class="env-fundo"></span>
          <span class="env-papel"><small>telinhas</small><b>${MESES[m - 1]}</b></span>
          <span class="env-bolso"></span>
          <span class="env-aba"></span>
          <span class="env-selo" aria-hidden="true">T</span>
          <span class="env-sobre"><span class="env-para">para: as telinhas</span><span class="env-mes">${MESES[m - 1]}<small>${a}</small></span></span>
          <span class="env-carimbo">concluído ✓</span>
          <span class="env-dica">${aberto ? "fechar" : "abrir"}</span>
        </button>
        <div class="env-carta wrap"${aberto ? "" : " hidden"}>${carta}</div>
      </div>`;
  }

  // quando o mês acaba: um convite para o wrapped e o próximo mês "a definir"
  function fimDeMes(chave, ativos) {
    const [a, m] = chave.split("-").map(Number), prox = new Date(a, m, 1);
    const enc = ativos.find(e => e.tipo === "encontro");
    return `
      <div class="destaques">
        <a class="papel convite c-wrap" href="#programacao" data-abre-env="${chave}">
          <div class="arte"><span class="dd">✓</span><span class="mm">${MES3[m - 1]}</span></div>
          <div class="txt">
            <div class="topo-convite"><span class="tags"><span class="tag concluido">concluído ✓</span></span></div>
            <small>${MESES[m - 1]} acabou</small>
            <h3>o wrapped de ${MESES[m - 1]}</h3>
            <p class="muted">Livro, filmes, encontro, estrelas e reviews do mês, tudo num lugar só.</p>
            <span class="lnk-ck">abrir o envelope ↓</span>
          </div>
        </a>
        <article class="papel convite c-prox">
          <div class="arte">${ICONES.livro}<span class="mm">${MES3[prox.getMonth()]}</span></div>
          <div class="txt">
            <div class="topo-convite"><span class="tags"><span class="tag livro">livro</span><span class="tag filme">filmes</span></span><span class="selinho">a definir</span></div>
            <small>próximo mês</small>
            <h3>${MESES[prox.getMonth()]}</h3>
            <p class="muted">${enc ? `Próximo encontro: ${porExtenso(data(enc.data))}.` : "O livro e os filmes saem do sorteio."}</p>
            <a class="lnk-ck" href="#sorteio">ir para o sorteio →</a>
          </div>
        </article>
      </div>`;
  }

  // ---------- filmes (dá para trocar de mês) ----------
  let filmesVer = null; // "AAAA-MM"
  const chaveMes = (a, m) => `${a}-${String(m).padStart(2, "0")}`;

  async function filmes() {
    if (!filmesVer) filmesVer = C.filmesMes;
    const [ano, mes] = filmesVer.split("-").map(Number);
    const lista = await filmesDoMes(filmesVer);
    const ids = lista.map(f => f.id);
    const [votos, membros, avs] = await Promise.all([DB.votos(ids), DB.membros(), DB.avaliacoes("filme", ids)]);
    const nome = id => (membros.find(m => m.id === id) || {}).nome || "";
    const avDe = id => avs.filter(a => a.item === String(id));
    const conta = id => votos.filter(v => v.filme_id === id).length;
    const max = Math.max(0, ...ids.map(conta));
    const meuVoto = EU && (votos.find(v => v.membro_id === EU.id) || {}).filme_id;
    const cores = [["#C8323C","#FBF4EA"],["#1F4E5F","#E9A93B"],["#E9A93B","#1F4E5F"],["#FBF4EA","#C8323C"],["#E07BA8","#2A211C"]];
    const anivs = membros.filter(x => x.mes_aniversario === mes).sort((a, b) => (a.dia_aniversario || 0) - (b.dia_aniversario || 0));
    const listaNomes = ns => ns.length > 1 ? ns.slice(0, -1).join(", ") + " e " + ns[ns.length - 1] : ns.join("");
    const escolhas = lista.filter(f => f.tipo === "escolha");
    const votacao = lista.filter(f => f.tipo !== "escolha");
    const temVotacao = anivs.length < 2;
    const regra = anivs.length >= 2 ? `mês de ${listaNomes(anivs.map(x => esc(x.nome)))}: cada aniversariante escolhe um filme`
      : anivs.length === 1 ? `mês ${daDe(anivs[0].nome)}: escolhe um filme e o outro vai para votação`
      : "sem aniversariante: os filmes vão para votação";
    const btnLink = (url, txt, cls) => url ? `<a class="lnk ${cls}" href="${esc(url)}" target="_blank" rel="noopener">${txt}</a>` : "";
    const card = (f, i) => {
      const [bg, fg] = cores[i % cores.length], n = conta(f.id);
      const quem = votos.filter(v => v.filme_id === f.id).map(v => nome(v.membro_id)).filter(Boolean);
      const dono = f.nota === SORTEADO ? "sorteado" + (nome(f.criado_por) ? " · indicação " + daDe(nome(f.criado_por)) : "") : f.tipo === "escolha" && nome(f.criado_por) ? "escolha " + daDe(nome(f.criado_por)) : f.tipo === "escolha" ? "escolha" : "votação";
      const capa = f.poster_url
        ? `<img src="${esc(f.poster_url)}" alt="Pôster de ${esc(f.titulo)}" loading="lazy">`
        : `<div class="ph" style="background:${bg};color:${fg}"><span class="k">${dono}</span><span class="t">${esc(f.titulo)}</span><span class="k">${esc([f.ano, f.pais].filter(Boolean).join(" · "))}</span></div>`;
      return `
        <div class="poster${meuVoto === f.id ? " meu" : ""}">
          <div class="p"${f.poster_url ? ` data-zoom="${esc(f.poster_url)}" role="button" tabindex="0" aria-label="Ver pôster maior"` : ""}>${capa}${max > 0 && n === max && f.tipo !== "escolha" ? `<span class="fitinha">liderando</span>` : ""}</div>
          <div class="tagrow">${f.tipo === "escolha" ? `<span class="esc">${dono}</span>` : `<span>votação</span>`}</div>
          <div class="meta"><b>${esc(f.titulo_br || f.titulo)}</b>${esc([f.ano, f.pais].filter(Boolean).join(" · "))}${quem.length ? `<br>votos: ${esc(quem.join(", "))}` : ""}</div>
          ${avDe(f.id).length ? `<span class="media-mini">${estrelasHTML(avDe(f.id).reduce((t, a) => t + Number(a.estrelas), 0) / avDe(f.id).length)}</span>` : ""}
          ${f.tipo === "escolha" ? "" : `<div class="acoes"><button class="voto" type="button" data-votar="${f.id}" aria-pressed="${meuVoto === f.id}">${SVG.voto}${n} ${n === 1 ? "voto" : "votos"}</button></div>`}
        </div>`;
    };
    // ficha de cada filme: sinopse, dados e onde ver, tudo num lugar só
    const ficha = (f, i) => {
      const [bg, fg] = cores[i % cores.length];
      const dono = f.nota === SORTEADO ? "sorteado" + (nome(f.criado_por) ? " · indicação " + daDe(nome(f.criado_por)) : "") : f.tipo === "escolha" && nome(f.criado_por) ? "escolha " + daDe(nome(f.criado_por)) : f.tipo === "escolha" ? "escolha" : "opção da votação";
      const dados = [["gênero", f.genero], ["direção", f.diretor], ["ano", f.ano], ["país", f.pais]].filter(([, v]) => v);
      return `
        <article class="papel ficha-filme">
          <div class="ff-poster"${f.poster_url ? ` data-zoom="${esc(f.poster_url)}" role="button" tabindex="0" aria-label="Ver pôster maior"` : ""}>${f.poster_url ? `<img src="${esc(f.poster_url)}" alt="" loading="lazy">` : `<div class="ph" style="background:${bg};color:${fg}">${esc(f.titulo)}</div>`}</div>
          <div class="ff-info">
            <div class="ff-tags"><span class="tag filme">${dono}</span>${f.fora_dos_eua ? `<span class="tag fora">fora dos EUA</span>` : ""}</div>
            <h3>${esc(f.titulo_br || f.titulo)}</h3>
            ${f.titulo_br && f.titulo_br !== f.titulo ? `<p class="ff-orig">${esc(f.titulo)}</p>` : ""}
            ${dados.length ? `<dl class="ff-dados">${dados.map(([k, v]) => `<div><dt>${k}</dt><dd>${esc(String(v))}</dd></div>`).join("")}</dl>` : ""}
            ${f.sinopse ? `<p class="ff-sin">${esc(f.sinopse)}</p>` : `<p class="ff-sin muted">Sem sinopse ainda.</p>`}
            ${f.streaming || f.drive_url || f.trailer_url ? `<div class="ff-onde">
              <span class="ff-onde-t">onde ver</span>
              ${f.streaming ? `<span class="stream">${esc(f.streaming)}</span>` : ""}
              ${btnLink(f.drive_url, `${IC.play}assistir no drive`, "drive")}${btnLink(f.trailer_url, "trailer", "trailer")}
            </div>` : ""}
            ${EU ? `<details class="edita-f"><summary>editar sinopse, pôster e links</summary>
              <form class="form-edita-filme" data-id="${f.id}">
                <label>gênero<input name="genero" value="${esc(f.genero || "")}" placeholder="ex.: drama, comédia"></label>
                <label class="largo">sinopse<textarea name="sinopse" rows="3" placeholder="sem spoiler, por favor">${esc(f.sinopse || "")}</textarea></label>
                <label>pôster<input name="poster_url" value="${esc(f.poster_url || "")}" placeholder="fotos/posters/nome.jpg ou https://..."></label>
                <label>streaming<input name="streaming" value="${esc(f.streaming || "")}" placeholder="ex.: Globoplay, MUBI, Netflix"></label>
                <label>link do drive<input name="drive_url" type="url" value="${esc(f.drive_url || "")}" placeholder="https://drive.google.com/..."></label>
                <label>trailer<input name="trailer_url" type="url" value="${esc(f.trailer_url || "")}" placeholder="https://youtube.com/..."></label>
                <button class="btn mini cheio" type="submit">Salvar</button>
              </form></details>` : ""}
          </div>
        </article>`;
    };
    const vago = (k, t, i) => { const [bg, fg] = cores[i % cores.length]; return `<div class="poster vago"><div class="p"><div class="ph" style="background:${bg};color:${fg}"><span class="k">${k}</span><span class="q">?</span><span class="k">a definir</span></div></div><div class="meta"><b>${t}</b>ainda não escolhido</div></div>`; };
    // a partir de dezembro/2026 os filmes saem do sorteio: sem votação, só os sorteados e o que falta
    const doSorteio = filmesVer >= SORTEIO_DESDE;
    let cards = doSorteio ? lista.map(card) : escolhas.map(card);
    // lugares que ainda faltam (config.filmesAguardando diz de quem é cada um)
    const aguardando = ((C.filmesAguardando || {})[filmesVer] || []).slice(0, Math.max(0, 2 - lista.length));
    if (doSorteio) for (let k = lista.length; k < 2; k++) { const t = aguardando[k - lista.length] || (k ? "segundo filme" : "filme do sorteio"); cards.push(vago(t, t, cards.length)); }
    // cada aniversariante do mês tem o seu lugar (abril tem três)
    if (!doSorteio) 
    anivs.filter(a => !escolhas.some(f => f.criado_por === a.id))
      .forEach(a => cards.push(vago("escolha " + daDe(a.nome), "escolha " + daDe(a.nome), cards.length)));
    if (temVotacao && !doSorteio) {
      cards = cards.concat(votacao.map((f, i) => card(f, escolhas.length + i)));
      for (let k = votacao.length; k < 3; k++) cards.push(vago("opção " + (k + 1), "espaço livre", cards.length));
    }
    const temFora = votacao.some(f => f.fora_dos_eua);
    const aviso = doSorteio ? `<a class="aviso" href="#sorteio">os filmes do mês saem do sorteio →</a>` : !temVotacao ? `<div class="aviso">sem votação neste mês</div>`
      : `<div class="aviso${votacao.length && !temFora ? " falta" : ""}">${votacao.length && !temFora ? "falta pelo menos 1 filme de fora dos EUA na votação" : "pelo menos 1 filme de fora dos EUA"} · cada pessoa tem 1 voto</div>`;
    return `
      ${cab("Filmes", "pipoca pronta?")}
      <section class="bloco colado">
        <div class="mural">
          <div class="ttl">${SVG.estrela}<h2>filmes</h2>${SVG.estrela}</div>
          <div class="mes-nav">
            <button class="seta" type="button" data-mes-filme="-1" aria-label="Mês anterior">‹</button>
            <div class="sub">${MESES[mes - 1]} <small>${ano}</small></div>
            <button class="seta" type="button" data-mes-filme="1" aria-label="Próximo mês">›</button>
          </div>
          <p class="regra-mes">${doSorteio ? "filmes sorteados entre as indicações das estantes" : regra}</p>
          <div class="posters">${cards.join("")}</div>
          ${aviso}
          <a class="lnk-sug" href="#estantes">ideias nas estantes →</a>
        </div>
      </section>
      ${lista.length ? `<section class="bloco">${rot("sinopse e onde ver", "Sobre os filmes", "")}
        <div class="fichas-filmes">${lista.map(ficha).join("")}</div>
      </section>` : ""}
      ${lista.length ? `<section class="bloco">${rot("depois de ver", "Estrelas e reviews", "Dê de meia a 5 estrelas para cada filme e escreva uma review curtinha.")}
        <div class="av-grade">${lista.map(f => avaliacoesHTML("filme", f.id, f.titulo_br || f.titulo, avDe(f.id), membros)).join("")}</div>
      </section>` : ""}
`;
  }

  // ---------- avaliações (estrelas + review curta) ----------
  const ESTRELA = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.8l2.8 5.9 6.4.8-4.7 4.4 1.2 6.4L12 17.2l-5.7 3.1 1.2-6.4L2.8 9.5l6.4-.8z"/></svg>`;
  // aceita meia estrela: arredonda para o 0,5 mais perto
  const notaTxt = n => String(n).replace(".", ",");
  const estrelasHTML = n => { const r = Math.round(n * 2) / 2; return `<span class="estrelas" aria-label="${notaTxt(r)} de 5 estrelas">${[1,2,3,4,5].map(i => i <= r ? `<i class="on">${ESTRELA}</i>` : i - 0.5 === r ? `<i class="meia">${ESTRELA}<span>${ESTRELA}</span></i>` : `<i>${ESTRELA}</i>`).join("")}</span>`; };
  function avaliacoesHTML(tipo, item, titulo, lista, membros) {
    const nome = id => (membros.find(m => m.id === id) || {}).nome || "alguém";
    const minha = EU && lista.find(a => a.membro_id === EU.id);
    // a média e a lista mostram só as públicas; a secreta aparece só para quem escreveu, com cadeado
    const publicas = lista.filter(a => a.publica !== false);
    const media = publicas.length ? publicas.reduce((t, a) => t + Number(a.estrelas), 0) / publicas.length : 0;
    const visiveis = lista.filter(a => a.publica !== false || (EU && a.membro_id === EU.id));
    const uid = `${tipo}-${String(item).replace(/[^a-z0-9]/gi, "")}`;
    return `
      <div class="papel avaliacoes">
        <div class="av-topo">
          <div><small>${tipo === "livro" ? "o livro" : "o filme"}</small><h3>${esc(titulo)}</h3></div>
          <div class="media">${publicas.length ? `${estrelasHTML(media)}<b>${media.toFixed(1).replace(".", ",")}</b><span>${publicas.length} ${publicas.length === 1 ? "avaliação" : "avaliações"}</span>` : `<span>ninguém avaliou ainda</span>`}</div>
        </div>
        ${visiveis.length ? `<ul class="reviews">${visiveis.map(a => `
          <li${a.publica === false ? ` class="secreta"` : ""}>
            <div class="rv-topo"><b>${esc(nome(a.membro_id))}</b>${estrelasHTML(a.estrelas)}${a.publica === false ? `<span class="cadeado">${IC.cadeado}só você vê</span>` : ""}</div>
            ${a.texto ? (a.spoiler ? `<button class="spoiler" type="button" data-spoiler>tem spoiler · toque para ler</button><p class="rv-txt escondido">${esc(a.texto)}</p>` : `<p class="rv-txt">${esc(a.texto)}</p>`) : ""}
          </li>`).join("")}</ul>` : ""}
        <form class="form-avaliar" data-tipo="${tipo}" data-item="${esc(String(item))}">
          <b>${EU ? (minha ? "Mudar a minha avaliação" : "Minha avaliação") : "Entre para avaliar"}</b>
          <div class="escolher-estrelas" role="radiogroup" aria-label="estrelas">
            ${[5,4.5,4,3.5,3,2.5,2,1.5,1,0.5].map(i => { const id = `${uid}-${String(i).replace(".", "m")}`; return `<input type="radio" id="${id}" name="estrelas" value="${i}"${minha && Number(minha.estrelas) === i ? " checked" : ""} ${EU ? "" : "disabled"}><label for="${id}" class="${i % 1 ? "e-esq" : "e-dir"}" title="${notaTxt(i)} ${i <= 1 ? "estrela" : "estrelas"}">${ESTRELA}</label>`; }).join("")}
          </div>
          <textarea name="texto" maxlength="280" rows="2" placeholder="uma review curtinha (opcional)" ${EU ? "" : "disabled"}>${minha ? esc(minha.texto || "") : ""}</textarea>
          <div class="linha-av">
            <label class="check"><input type="checkbox" name="spoiler"${minha && minha.spoiler ? " checked" : ""} ${EU ? "" : "disabled"}> tem spoiler</label>
            <div class="segmento mini-seg" role="radiogroup" aria-label="quem vê">
              <label><input type="radio" name="vis" value="publica"${!minha || minha.publica !== false ? " checked" : ""} ${EU ? "" : "disabled"}><span>todo mundo vê</span></label>
              <label><input type="radio" name="vis" value="secreta"${minha && minha.publica === false ? " checked" : ""} ${EU ? "" : "disabled"}><span>${IC.cadeado}só eu</span></label>
            </div>
            <button class="btn cheio mini" type="submit" ${EU ? "" : "disabled"}>Salvar</button>
          </div>
        </form>
      </div>`;
  }

  // ---------- livros (dá para ver os próximos meses) ----------
  let livroVer = null; // "AAAA-MM"
  const navLivro = (a, m, primeiro) => `
    <div class="mes-nav-livro">
      <button class="seta" type="button" data-mes-livro="-1" aria-label="Mês anterior"${primeiro ? " disabled" : ""}>‹</button>
      <span class="sub">${MESES[m - 1]} <small>${a}</small></span>
      <button class="seta" type="button" data-mes-livro="1" aria-label="Próximo mês">›</button>
    </div>`;

  // o livro de cada mês: o atual, o que estava no config antes do sorteio, ou o do histórico
  const primeiroMesLivro = () => [C.livro, C.livroOriginal, ...(C.historico || []).map(h => ({ inicio: h.mes + "-01" }))].filter(Boolean).map(l => l.inicio.slice(0, 7)).sort()[0];
  function livroDe(chave) {
    if (C.livro.inicio.slice(0, 7) === chave) return C.livro;
    if (C.livroOriginal && C.livroOriginal.inicio.slice(0, 7) === chave) return C.livroOriginal;
    const h = (C.historico || []).find(x => x.mes === chave);
    if (!h || !h.livro) return null;
    const [a, m] = chave.split("-").map(Number);
    return { ficha: [], sinopse: "", metas: {}, citacao: h.citacao || "", inicio: chave + "-01", fim: iso(new Date(a, m, 0)), ...h.livro };
  }

  async function outroLivro(chave, a, m) {
    const P = (C.proximosLivros || []).find(x => x.mes === chave);
    const [cks, membros] = await Promise.all([DB.checkins(chave), DB.membros()]);
    const ck = chave < CHECKIN_DESDE ? "" : `<section class="bloco">${rot("check-in", "Quem vai ler", "Já dá para avisar se você vai participar da leitura deste mês.")}${checkinHTML(chave, P && P.titulo, cks, membros)}</section>`;
    if (!P || !P.titulo) return `
      ${cab("Livros", "o livro do mês")}
      <section class="bloco colado">${navLivro(a, m)}
        <div class="papel livro-card vazio-livro">
          <div class="capa"><div class="art"><span class="au">telinhas</span><span class="q">?</span><span class="ti">livro de ${MESES[m - 1]}</span></div></div>
          <div class="info"><span class="t">a definir</span><span class="a">o livro de ${MESES[m - 1]} ainda não foi escolhido</span>
            <p>Quando vocês escolherem, ele aparece aqui com capa, sinopse e datas. Ideias nas <a href="#estantes">estantes</a>.</p></div>
        </div>
      </section>${ck}`;
    return `
      ${cab("Livros", "o livro do mês")}
      <section class="bloco colado">${navLivro(a, m)}
        <div class="papel livro-card">
          <div class="capa">${P.capa ? `<img src="${esc(P.capa)}" alt="Capa de ${esc(P.titulo)}">` : `<div class="art"><span class="au">${esc(P.autora || "")}</span><span class="ti">${esc(P.titulo)}</span></div>`}</div>
          <div class="info"><span class="t">${esc(P.titulo)}</span><span class="a">${esc(P.autora || "")}</span>
            ${P.sinopse ? `<p>${esc(P.sinopse)}</p>` : ""}
            ${P.drive_url ? `<div class="ff-onde livro-onde"><span class="ff-onde-t">onde ler</span><a class="lnk drive" href="${esc(P.drive_url)}" target="_blank" rel="noopener">${IC.livro}ler no drive</a></div>` : ""}
            ${P.inicio ? `<div class="contagem"><b>${data(P.inicio).getDate()}/${data(P.inicio).getMonth() + 1}</b><span>começa a leitura${P.fim ? `, até ${data(P.fim).getDate()}/${data(P.fim).getMonth() + 1}` : ""}.</span></div>` : ""}
          </div>
        </div>
      </section>${ck}`;
  }

  async function livros() {
    if (!livroVer) livroVer = C.livro.inicio.slice(0, 7);
    const [va, vm] = livroVer.split("-").map(Number);
    const L = livroDe(livroVer);
    if (!L) return await outroLivro(livroVer, va, vm);
    const ini = data(L.inicio), fim = data(L.fim), chaveAtual = livroVer;
    const [leit, membros, avs, cks] = await Promise.all([DB.leitura(L.id), DB.membros(), DB.avaliacoes("livro", [L.id]), DB.checkins(chaveAtual)]);
    const leitoras = membros.filter(m => !cks.some(c => c.membro_id === m.id && !c.vai)); // quem disse "esse eu pulo" sai dos marcadores
    let num, txt;
    if (hoje < ini) { num = Math.round((ini - hoje) / DIA); txt = (num === 1 ? "dia" : "dias") + " para começar. Dá tempo de comprar ou pegar emprestado."; }
    else if (hoje <= fim) { num = Math.round((fim - hoje) / DIA); txt = (num === 1 ? "dia" : "dias") + " de leitura pela frente."; }
    else { num = "fim"; txt = "A leitura acabou. Bora pro encontro!"; }
    const capa = L.capa ? `<img ${capaSrc(L.capa)} alt="Capa de ${esc(L.titulo)}">` : `
      <div class="art"><span class="au">${esc(L.autora)}</span>
        <svg viewBox="0 0 200 200" aria-hidden="true"><ellipse cx="100" cy="182" rx="78" ry="9" fill="#E9A93B"/><path d="M38 178 V102 A62 62 0 0 1 162 102 V178" fill="rgba(246,235,217,.08)" stroke="#F6EBD9" stroke-width="5"/><circle cx="100" cy="34" r="9" fill="none" stroke="#F6EBD9" stroke-width="5"/><path d="M60 104 A42 42 0 0 1 84 66" fill="none" stroke="#F6EBD9" stroke-width="4" stroke-linecap="round" opacity=".55"/><path d="M100 176 V132" stroke="#8F9258" stroke-width="5" stroke-linecap="round"/><path d="M100 150 Q80 140 76 122 Q96 126 100 150 Z" fill="#8F9258"/><circle cx="100" cy="122" r="12" fill="#C8323C"/></svg>
        <span class="ti">${esc(L.titulo)}</span></div><span class="flag">capa ilustrativa</span>`;
    // meta da semana: 5 capítulos a cada 7 dias desde o início
    const metaCap = hoje < ini ? 0 : Math.min(L.capitulos, Math.ceil(((hoje - ini) / DIA + 1) / 7) * Math.ceil(L.capitulos / 4));
    const meu = EU ? (leit.find(l => l.membro_id === EU.id) || { capitulo: 0 }).capitulo : 0;
    // pista: o livro de ponta a ponta, com a foto de cada uma no capítulo onde está
    const pistaHTML = () => {
      const N = L.capitulos || 1;
      // capítulo N + 1 = "terminei a leitura" (mostra um check em vez do último capítulo)
      const ps = leitoras.map(m => { const c = Math.min(N + 1, (leit.find(l => l.membro_id === m.id) || { capitulo: 0 }).capitulo || 0); return { m, c, fim: c > N, x: Math.min(c, N) }; });
      const andando = ps.filter(p => p.c > 0).sort((a, b) => a.c - b.c);
      // fotos perto demais umas das outras sobem um andar (no celular a pista é estreita)
      const vao = N * 0.12, andares = [];
      const pinos = andando.map(p => {
        let k = andares.findIndex(ult => p.x - ult >= vao);
        if (k < 0) k = andares.length;
        andares[k] = p.x;
        const eu = EU && p.m.id === EU.id;
        return `<span class="pino${eu ? " eu" : ""}${p.fim ? " fim" : ""}" style="--x:${(p.x / N * 100).toFixed(2)}%;--k:${k}" title="${esc(p.m.nome)}: ${p.fim ? "terminou" : "capítulo " + p.c}">${avatar(p.m.nome, "pino-av", p.m.icone)}${p.fim ? `<span class="pino-ok">${IC.check}</span>` : ""}</span>`;
      }).join("");
      const altura = Math.max(0, andares.length - 1);
      const passo = N <= 12 ? 1 : N <= 30 ? 5 : 10;
      const marcas = [1, ...Array.from({ length: Math.floor(N / passo) }, (_, i) => (i + 1) * passo)].filter((v, i, a) => v <= N && a.indexOf(v) === i);
      const lista = [...ps].sort((a, b) => b.c - a.c || a.m.nome.localeCompare(b.m.nome, "pt-BR"));
      const terminaram = ps.filter(p => p.fim).length;
      return `
        <div class="pista" style="--alt:${altura}" role="img" aria-label="${esc(lista.map(p => `${p.m.nome}: ${p.fim ? "terminou" : p.c ? "capítulo " + p.c : "não começou"}`).join("; "))}">
          <div class="pista-linha">
            <span class="pista-feito" style="--x:${(metaCap / N * 100).toFixed(2)}%"></span>
            ${marcas.map(v => `<i class="pista-tick" style="--x:${(v / N * 100).toFixed(2)}%"><b>${v}</b></i>`).join("")}
            ${metaCap ? `<span class="pista-meta" style="--x:${(metaCap / N * 100).toFixed(2)}%"><b>meta</b></span>` : ""}
            <span class="pista-fim">${IC.livro}</span>
          </div>
          ${pinos}
        </div>
        ${terminaram ? `<p class="pista-resumo">${terminaram === ps.length ? "todo mundo terminou! ♡" : `${terminaram} de ${ps.length} já terminaram`}</p>` : ""}
        <ul class="pista-lista">${lista.map(p => `<li class="${p.c ? "" : "zero"}${EU && p.m.id === EU.id ? " eu" : ""}${p.fim ? " fim" : ""}">${avatar(p.m.nome, "mini", p.m.icone)}<span class="pl-nome">${esc(p.m.nome.toLowerCase())}</span><span class="pl-cap">${p.fim ? `${IC.check}terminou` : p.c ? "cap. " + p.c : "não começou"}</span><i class="pl-barra" style="--p:${(p.x / N * 100).toFixed(1)}%"></i></li>`).join("")}</ul>`;
    };
    return `
      ${cab("Livros", "o livro do mês")}
      <section class="bloco colado">${navLivro(va, vm, livroVer <= primeiroMesLivro())}
        ${livroVer < C.livro.inicio.slice(0, 7) ? `<p class="livro-passado">livro de ${MESES[vm - 1]} · leitura concluída ✓</p>` : ""}
        <div class="papel livro-card">
          ${L.capa && L.contracapa ? `<div class="vira-wrap"><button class="livro-vira" type="button" data-virar aria-label="Virar o livro"><span class="face frente"><img src="${esc(L.capa)}" alt="Capa de ${esc(L.titulo)}"></span><span class="face verso"><img src="${esc(L.contracapa)}" alt="Contracapa de ${esc(L.titulo)}"></span></button><span class="dica">toque para virar</span></div>` : `<div class="capa">${capa}</div>`}
          <div class="info">
            <span class="t">${esc(L.titulo)}</span><span class="a">${esc(L.autora)}</span>
            ${L.citacao ? `<blockquote class="citacao">“${esc(L.citacao)}”</blockquote>` : ""}
            ${L.sinopse ? `<p>${esc(L.sinopse)}</p>` : ""}
            ${L.drive_url ? `<div class="ff-onde livro-onde"><span class="ff-onde-t">onde ler</span><a class="lnk drive" href="${esc(L.drive_url)}" target="_blank" rel="noopener">${IC.livro}ler no drive</a></div>` : ""}
            <dl class="dados">${(L.ficha || []).map(([k, v]) => `<dt>${esc(k)}</dt><dd>${esc(v)}</dd>`).join("")}</dl>
            <div class="contagem"><b>${num}</b><span>${txt}</span></div>
          </div>
        </div>
      </section>
      ${chaveAtual < CHECKIN_DESDE ? "" : `<section class="bloco">${rot("check-in", "Quem vai ler", "Todo mês cada uma diz se vai participar da leitura. Dá para mudar quando quiser.")}${checkinHTML(chaveAtual, L.titulo, cks, membros)}</section>`}
      ${!L.capitulos ? `<section class="bloco">${rot("marcadores", "Onde cada um está", "Os marcadores aparecem quando o número de capítulos estiver no site.")}</section>` : `<section class="bloco">${rot("marcadores", "Onde cada um está", metaCap ? `A meta de hoje é chegar no capítulo ${metaCap}.` : "Quando a leitura começar, marque aqui o seu capítulo.")}
        <div class="papel marcadores">
          ${pistaHTML()}
          ${EU && meu > L.capitulos ? `
          <div class="meu-cap terminei">
            <span class="terminei-ok">${IC.check}</span><b>Você terminou a leitura!</b>
            <button class="sort-lnk" type="button" data-cap-fim="${L.capitulos}">desfazer</button>
          </div>` : `
          <form class="meu-cap" id="form-cap">
            <label for="cap-range"><b>${EU ? "Estou no capítulo" : "Entre para marcar seu capítulo"}</b></label>
            <input id="cap-range" type="range" min="0" max="${L.capitulos}" value="${Math.min(meu, L.capitulos)}" ${EU ? "" : "disabled"}>
            <output id="cap-out" for="cap-range">${Math.min(meu, L.capitulos)}</output>
            <button class="btn cheio mini" type="submit" ${EU ? "" : "disabled"}>Salvar</button>
            ${EU ? `<button class="btn mini terminei-btn" type="button" data-cap-fim="${L.capitulos + 1}">${IC.check}terminei a leitura</button>` : ""}
          </form>`}
        </div>
      </section>`}
      <section class="bloco">${rot("depois de ler", "Estrelas e reviews", "Dê de meia a 5 estrelas e escreva uma review curtinha. Se contar alguma parte importante, marque \"tem spoiler\".")}
        ${avaliacoesHTML("livro", L.id, L.titulo, avs, membros)}
      </section>`;
  }


  // ícones vetoriais (traço, herdam a cor do texto)
  const ic = (d, extra = "") => `<svg class="ic" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"${extra}>${d}</svg>`;
  const IC = {
    livro: ic(`<path d="M12 6.5C10 5 7 4.5 3.5 5v13c3.5-.5 6.5 0 8.5 1.5 2-1.5 5-2 8.5-1.5V5C17 4.5 14 5 12 6.5z"/><path d="M12 6.5v13"/>`),
    filme: ic(`<rect x="3.5" y="5" width="17" height="14" rx="1.5"/><path d="M7.5 5v14M16.5 5v14M3.5 9.5h4M3.5 14.5h4M16.5 9.5h4M16.5 14.5h4"/>`),
    busca: ic(`<circle cx="10.5" cy="10.5" r="6"/><path d="M15 15l5 5"/>`),
    mais: ic(`<path d="M12 5v14M5 12h14"/>`),
    fechar: ic(`<path d="M6 6l12 12M18 6L6 18"/>`),
    lapis: ic(`<path d="M15.5 4.5l4 4L8 20H4v-4z"/><path d="M13.5 6.5l4 4"/>`),
    dado: ic(`<rect x="4" y="4" width="16" height="16" rx="3.5"/><circle cx="8.5" cy="8.5" r="1.1" fill="currentColor"/><circle cx="15.5" cy="15.5" r="1.1" fill="currentColor"/><circle cx="12" cy="12" r="1.1" fill="currentColor"/><circle cx="15.5" cy="8.5" r="1.1" fill="currentColor"/><circle cx="8.5" cy="15.5" r="1.1" fill="currentColor"/>`),
    estrela: ic(`<path d="M12 3.8l2.5 5.2 5.7.7-4.2 3.9 1.1 5.6L12 16.4l-5.1 2.8 1.1-5.6-4.2-3.9 5.7-.7z"/>`),
    estrelaCheia: ic(`<path d="M12 3.8l2.5 5.2 5.7.7-4.2 3.9 1.1 5.6L12 16.4l-5.1 2.8 1.1-5.6-4.2-3.9 5.7-.7z" fill="currentColor"/>`),
    check: ic(`<path d="M5 12.5l4.5 4.5L19 7.5"/>`),
    pular: ic(`<path d="M5 12h12M13 7l5 5-5 5"/>`),
    local: ic(`<path d="M12 21s-6.5-6.2-6.5-11a6.5 6.5 0 0 1 13 0c0 4.8-6.5 11-6.5 11z"/><circle cx="12" cy="10" r="2.3"/>`),
    cadeado: ic(`<rect x="5" y="10.5" width="14" height="10" rx="2"/><path d="M8 10.5V8a4 4 0 0 1 8 0v2.5"/>`),
    camera: ic(`<path d="M4 8h3l1.5-2.5h7L17 8h3v11H4z"/><circle cx="12" cy="13.2" r="3.4"/>`),
    play: ic(`<path d="M8 5.5v13l10.5-6.5z" fill="currentColor"/>`),
  };

  // ---------- check-in do livro do mês ----------
  const CHECKIN_DESDE = "2026-12"; // meses antes deste não mostram "quem vai ler"
  // Cada uma diz se vai participar da leitura daquele mês. Todo mundo vê.
  function checkinHTML(mes, titulo, lista, membros) {
    const [a, m] = mes.split("-").map(Number);
    const meu = EU && lista.find(c => c.membro_id === EU.id);
    const vao = membros.filter(x => lista.some(c => c.membro_id === x.id && c.vai));
    const pulam = membros.filter(x => lista.some(c => c.membro_id === x.id && !c.vai));
    const faltam = membros.filter(x => !lista.some(c => c.membro_id === x.id));
    const chips = (ms, cls) => ms.map(x => `<span class="${cls}">${esc(x.nome)}</span>`).join("");
    return `
      <div class="papel checkin">
        <div class="ck-topo">
          <span class="tag livro">check-in de ${MESES[m - 1]}</span>
          <span class="ck-conta"><b>${vao.length}</b> ${vao.length === 1 ? "vai ler" : "vão ler"}</span>
        </div>
        <h3>${EU ? `${esc(EU.nome)}, você vai ler ${titulo ? `<em>${esc(titulo)}</em>` : "o livro de " + MESES[m - 1]} com a gente?` : `Quem vai ler ${titulo ? `<em>${esc(titulo)}</em>` : "o livro de " + MESES[m - 1]}?`}</h3>
        <div class="rsvp ck-botoes" role="group" aria-label="Seu check-in">
          <button class="btn" type="button" data-checkin="${mes}" data-vai="1" aria-pressed="${!!meu && meu.vai}">${IC.check}vou ler</button>
          <button class="btn" type="button" data-checkin="${mes}" data-vai="0" aria-pressed="${!!meu && !meu.vai}">${IC.pular}esse eu pulo</button>
        </div>
        ${EU ? "" : `<p class="muted ck-dica">Entre no seu perfil para fazer o seu check-in.</p>`}
        <div class="ck-listas">
          ${vao.length ? `<div><small>lendo</small><div class="quem">${chips(vao, "vou")}</div></div>` : ""}
          ${pulam.length ? `<div><small>pulando este mês</small><div class="quem">${chips(pulam, "nao")}</div></div>` : ""}
          ${faltam.length ? `<div><small>ainda não responderam</small><div class="quem">${chips(faltam, "")}</div></div>` : ""}
        </div>
      </div>`;
  }

  // ---------- banco de sugestões (livros e filmes) ----------
  let sugTipo = "livro";
  let sugResultados = [], sugEscolha = null, sugManual = false, sugTimer = null, sugAbort = null;
  const nomePais = cod => { if (cod === "US") return "EUA"; try { return new Intl.DisplayNames(["pt-BR"], { type: "region" }).of(cod); } catch (_) { return cod; } };
  const CORES_SUG = [["#1F4E5F","#E9A93B"],["#C8323C","#FBF4EA"],["#E9A93B","#1F4E5F"],["#8F9258","#FBF4EA"],["#E07BA8","#2A211C"]];

  // capa do Open Library direto do archive.org (o covers.openlibrary.org às vezes leva 20 s); se falhar, volta para o original
  const capaSrc = u => {
    const m = /^https:\/\/covers\.openlibrary\.org\/b\/id\/(\d+)-([SML])\.jpg$/.exec(String(u || ""));
    if (!m) return `src="${esc(u)}"`;
    const id = Number(m[1]), t = m[2];
    let rapida;
    if (id >= 8000000) { const p = String(id).padStart(10, "0"); rapida = `https://archive.org/download/${t.toLowerCase()}_covers_${p.slice(0, 4)}/${t.toLowerCase()}_covers_${p.slice(0, 4)}_${p.slice(4, 6)}.zip/${p}-${t}.jpg`; }
    else { const g = Math.floor(id / 10000); rapida = `https://archive.org/download/olcovers${g}/olcovers${g}-${t}.zip/${id}-${t}.jpg`; }
    return `src="${esc(rapida)}" data-alt="${esc(u)}"`;
  };
  document.addEventListener("error", e => { const i = e.target; if (i && i.tagName === "IMG" && i.dataset.alt && !i.dataset.trocou) { i.dataset.trocou = "1"; i.src = i.dataset.alt; } }, true);

  function capaSug(s, i, cls = "") {
    const [bg, fg] = CORES_SUG[i % CORES_SUG.length];
    return s.capa_url
      ? `<img class="${cls}" ${capaSrc(s.capa_url)} alt="" loading="lazy" style="background:${bg}">`
      : `<div class="ph ${cls}" style="background:${bg};color:${fg}"><span>${esc(s.titulo)}</span></div>`;
  }

  function escolhaHTML() {
    const t = sugTipo, s = sugEscolha || {};
    if (!sugEscolha && !sugManual) return "";
    const quem = t === "livro" ? "autora / autor" : "direção";
    return `
      <form class="sug-form" id="form-sugestao">
        ${sugEscolha ? `<div class="sug-prev">${capaSug(s, 0, "mini")}<div><b>${esc(s.titulo)}</b>${s.titulo_original ? `<span class="muted">${esc(s.titulo_original)}</span>` : ""}<span class="muted" id="sug-detalhe">${esc([s.autor, s.ano, s.pais].filter(Boolean).join(" · "))}</span></div></div>`
          : `<div class="campos">
              <label class="campo">título<input name="titulo" required></label>
              <label class="campo">${quem}<input name="autor"></label>
              <label class="campo">ano<input name="ano" type="number" min="1000" max="2100"></label>
              ${t === "filme" ? `<label class="campo">país<input name="pais" placeholder="ex.: França"></label>` : `<label class="campo">capa (link, opcional)<input name="capa_url" placeholder="https://..."></label>`}
            </div>`}
        <label class="campo largo">por que você sugere? (opcional)<textarea name="nota" rows="2" maxlength="280" placeholder="ex.: curtinho, perfeito pra dezembro"></textarea></label>
        <div class="linha-av">
          <button class="btn cheio" type="submit">Colocar na estante</button>
          <button class="btn mini" type="button" data-sug-cancelar>cancelar</button>
        </div>
      </form>`;
  }

  function resultadosHTML(msg) {
    if (msg) return `<p class="sug-msg">${esc(msg)}</p>`;
    if (!sugResultados.length) return "";
    return `<ul class="sug-res" role="listbox">${sugResultados.map((r, i) => `
      <li><button type="button" data-sug-pick="${i}" role="option">
        ${capaSug(r, i, "mini")}
        <span class="sr-txt"><b>${esc(r.titulo)}</b>${r.titulo_original ? `<em>${esc(r.titulo_original)}</em>` : ""}<span>${esc([r.autor, r.ano].filter(Boolean).join(" · "))}</span></span>
        <span class="sr-mais">${IC.mais}</span>
      </button></li>`).join("")}</ul>`;
  }

  async function buscarSug(q) {
    const caixa = $("#sug-resultados"); if (!caixa) return;
    if (sugAbort) sugAbort.abort();
    if (q.trim().length < 2) { sugResultados = []; caixa.innerHTML = ""; return; }
    caixa.innerHTML = `<p class="sug-msg">procurando…</p>`;
    const ctl = sugAbort = new AbortController();
    try {
      const r = sugTipo === "livro" ? await DB.buscarLivros(q, ctl.signal) : await DB.buscarFilmes(q);
      if (ctl.signal.aborted) return;
      sugResultados = r;
      caixa.innerHTML = r.length ? resultadosHTML() : resultadosHTML("Nada encontrado. Tente outro nome ou preencha à mão.");
    } catch (e) {
      if (e.name === "AbortError") return;
      sugResultados = [];
      caixa.innerHTML = resultadosHTML(e.message || "A busca não respondeu.");
    }
  }

  async function escolherSug(i) {
    const r = sugResultados[i]; if (!r) return;
    sugEscolha = { ...r }; sugManual = false;
    $("#sug-escolha").innerHTML = escolhaHTML();
    $("#sug-resultados").innerHTML = "";
    const campo = $("#busca-sug"); if (campo) campo.value = "";
    const nota = $("#form-sugestao textarea"); if (nota) nota.focus();
    if (sugTipo === "filme") {
      const det = $("#sug-detalhe"); if (det) det.textContent = "buscando direção e país…";
      const d = await DB.detalhesFilme(r.id);
      if (!sugEscolha || sugEscolha.id !== r.id) return;
      if (d) Object.assign(sugEscolha, { autor: d.diretor || "", sinopse: d.sinopse || "", genero: d.genero || "", pais: (d.paises || []).map(nomePais).join(", ") });
      const det2 = $("#sug-detalhe"); if (det2) det2.textContent = [sugEscolha.autor, sugEscolha.ano, sugEscolha.pais].filter(Boolean).join(" · ");
    }
  }

  // mês do sorteio: o primeiro mês (a partir de agora) que ainda não tem livro definido
  const mesHoje = () => chaveMes(hoje.getFullYear(), hoje.getMonth() + 1);
  function mesSorteioPadrao() {
    let d = new Date(hoje.getFullYear(), hoje.getMonth(), 1);
    for (let k = 0; k < 12; k++, d = new Date(d.getFullYear(), d.getMonth() + 1, 1)) {
      const key = chaveMes(d.getFullYear(), d.getMonth() + 1);
      const temLivro = C.livro.inicio.slice(0, 7) === key || (C.proximosLivros || []).some(x => x.mes === key && x.titulo);
      if (!temLivro) return key;
    }
    return mesHoje();
  }
  let sortMes = null, estDona = null, estDonaDe = null, estAberto = null, estPag = 0, estBusca = "", rePrateleira = null, estTimer = null, estAdd = false;
  const nomeMes = key => MESES[Number(key.split("-")[1]) - 1];

  // a lombada ganha a cor média da capa (quando o site da capa deixa ler a imagem)
  const corCache = new Map();
  function corDaCapa(url) {
    if (corCache.has(url)) return corCache.get(url);
    const p = new Promise(ok => {
      const img = new Image(); img.crossOrigin = "anonymous";
      img.onload = () => {
        try {
          const c = document.createElement("canvas"); c.width = 12; c.height = 18;
          const g = c.getContext("2d"); g.drawImage(img, 0, 0, 12, 18);
          const d = g.getImageData(0, 0, 12, 18).data; let r = 0, gg = 0, b = 0, n = 0;
          for (let i = 0; i < d.length; i += 4) { r += d[i]; gg += d[i + 1]; b += d[i + 2]; n++; }
          r = Math.round(r / n); gg = Math.round(gg / n); b = Math.round(b / n);
          const lum = (0.299 * r + 0.587 * gg + 0.114 * b) / 255;
          ok({ bg: `rgb(${r},${gg},${b})`, fg: lum > 0.6 ? "#2A211C" : "#FBF4EA" });
        } catch (_) { ok(null); }
      };
      img.onerror = () => ok(null);
      img.src = url;
    });
    corCache.set(url, p); return p;
  }
  function pintarLombadas() {
    app.querySelectorAll(".lombada[data-cor]").forEach(async l => {
      const c = await corDaCapa(l.dataset.cor);
      if (c) { l.style.setProperty("--bg", c.bg); l.style.setProperty("--fg", c.fg); }
    });
  }

  async function sortearAnimado(tipo, btn) {
    const col = btn.closest(".sort-col"), roleta = col.querySelector(".sort-roleta");
    const titulos = [...col.querySelectorAll("[data-op-tit]")].map(li => li.dataset.opTit);
    btn.disabled = true;
    let k = 0; const giro = setInterval(() => { roleta.textContent = titulos[k++ % titulos.length]; }, 90);
    try {
      const id = await DB.sortear(sortMes, tipo);
      mesPronto = false; // o livro/filme sorteado já passa a valer nas outras páginas
      await new Promise(r => setTimeout(r, 1400));
      clearInterval(giro);
      const x = (await DB.sugestoes()).find(s => s.id === id);
      await mostrar();
      aviso(`Sorteado: ${x ? x.titulo : ""}!`);
    } catch (e) { clearInterval(giro); roleta.textContent = ""; btn.disabled = false; aviso(e.message); }
  }

  async function estantes(modo) {
    const soSorteio = modo === "sorteio";
    if (!sortMes) sortMes = mesSorteioPadrao();
    const [todas, quero, membros, inds, sorts] = await Promise.all([DB.sugestoes(), DB.quero(), DB.membros(), DB.indicacoes(sortMes), DB.sorteios(sortMes)]);
    const nome = id => (membros.find(m => m.id === id) || {}).nome || "";
    const item = id => todas.find(x => x.id === id);
    if (EU && estDonaDe !== EU.id) { estDona = EU.id; estDonaDe = EU.id; } // trocou de perfil: abre a própria estante
    if (!estDona || !membros.some(m => m.id === estDona)) estDona = EU ? EU.id : (membros[0] || {}).id;
    const minha = EU && estDona === EU.id;
    const [sa, sm] = sortMes.split("-").map(Number);
    const mesNome = nomeMes(sortMes);

    // ---- sorteio do mês ----
    const coluna = (tipo) => {
      const ops = inds.filter(i => i.tipo === tipo && item(i.sugestao_id));
      const res = sorts.find(x => x.tipo === tipo);
      const titulo = tipo === "livro" ? `${IC.livro}livro` : `${IC.filme}filme`;
      if (res && item(res.sugestao_id)) {
        const x = item(res.sugestao_id), dona = (inds.find(i => i.sugestao_id === x.id) || {}).membro_id || x.sugerido_por;
        return `
          <div class="sort-col sorteado">
            <small>${titulo}</small>
            <div class="sort-res">${capaSug(x, 0)}<span class="carimbo-sort">sorteado!</span></div>
            <b class="sug-tit">${esc(x.titulo)}</b>
            <span class="sug-dados">${esc([x.autor, x.ano].filter(Boolean).join(" · "))}</span>
            ${nome(dona) ? `<span class="sug-quem">indicação ${daDe(nome(dona))}</span>` : ""}
            ${res.sorteado_por && nome(res.sorteado_por) ? `<span class="sug-fans">quem sorteou: ${esc(nome(res.sorteado_por))}</span>` : ""}
            ${EU && res.sorteado_por === EU.id ? `<button class="apagar" type="button" data-desfazer-sorteio="${tipo}">desfazer sorteio</button>` : ""}
          </div>`;
      }
      const doTipo = inds.filter(i => i.tipo === tipo);
      const pularam = doTipo.filter(i => !i.sugestao_id).map(i => nome(i.membro_id)).filter(Boolean);
      const faltam = membros.filter(m => !doTipo.some(i => i.membro_id === m.id)).map(m => m.nome);
      const minhaInd = EU && doTipo.find(i => i.membro_id === EU.id);
      const euPulei = minhaInd && !minhaInd.sugestao_id;
      const btnPular = !EU ? "" : euPulei
        ? `<p class="sort-pulei">você não vai indicar ${tipo} este mês · <button class="sort-lnk" type="button" data-pular="${tipo}" data-desfaz="1">mudei de ideia</button></p>`
        : !minhaInd ? `<button class="sort-lnk sort-pular" type="button" data-pular="${tipo}">não vou indicar ${tipo} este mês</button>` : "";
      return `
        <div class="sort-col" data-col="${tipo}">
          <small>${titulo}</small>
          ${ops.length ? `<ul class="sort-ops">${ops.map((i, k) => { const x = item(i.sugestao_id); return `<li data-op-tit="${esc(x.titulo)}">${capaSug(x, k, "mini")}<span><b>${esc(x.titulo)}</b><em>indicação ${daDe(nome(i.membro_id))}</em></span></li>`; }).join("")}</ul>`
            : `<p class="sug-msg">ninguém indicou ainda</p>`}
          <div class="sort-roleta" aria-live="polite"></div>
          ${faltam.length ? `<p class="sort-faltam">faltam indicar: ${esc(faltam.join(", "))}</p>` : ""}
          ${pularam.length ? `<p class="sort-faltam">não vão indicar: ${esc(pularam.join(", "))}</p>` : ""}
          ${btnPular}
          <button class="btn cheio" type="button" data-sortear="${tipo}" ${EU && ops.length ? "" : "disabled"}>${IC.dado}sortear o ${tipo}</button>
        </div>`;
    };

    // ---- a estante escolhida ----
    const dele = todas.filter(x => x.sugerido_por === estDona);
    const fans = id => quero.filter(q => q.sugestao_id === id);
    const indDe = (tipo) => (inds.find(i => i.membro_id === estDona && i.tipo === tipo) || {}).sugestao_id;
    // lombadas: cada item vira uma lombada na prateleira; tocar puxa o item e mostra a capa
    const hashT = t => { let h = 0; for (const c of String(t)) h = (h * 31 + c.charCodeAt(0)) >>> 0; return h; };
    const prateleira = (tipo) => {
      const semAcento = t => String(t || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
      const q = semAcento(estBusca).trim();
      const todosDoTipo = dele.filter(x => x.tipo === tipo);
      const itens = q ? todosDoTipo.filter(x => semAcento([x.titulo, x.titulo_original, x.autor].join(" ")).includes(q)) : todosDoTipo;
      const ind = indDe(tipo), jaSorteou = sorts.some(x => x.tipo === tipo);
      const ehL = tipo === "livro", livroOuDvd = ehL ? "livros" : "DVDs";
      if (q && !itens.length) return `
        <div class="prateleira vazia" id="prateleira">
          <div class="prat-itens"><p class="prat-vazia">nada com "${esc(estBusca)}" nesta estante</p></div>
          <div class="tabua" aria-hidden="true"></div>
        </div>`;
      if (!itens.length) return `
        <div class="prateleira vazia" id="prateleira">
          <div class="prat-itens"><p class="prat-vazia">${minha ? `sua prateleira de ${livroOuDvd} está vazia. Toque em adicionar para colocar o primeiro ♡` : `nenhum ${ehL ? "livro" : "DVD"} aqui ainda`}</p></div>
          <div class="tabua" aria-hidden="true"></div>
        </div>`;
      // capas enfileiradas, com paginação (livros e DVDs de frente)
      const porPag = window.innerWidth < 560 ? 3 : 6, paginas = Math.ceil(itens.length / porPag);
      estPag = Math.min(estPag, paginas - 1);
      const daPagina = itens.slice(estPag * porPag, estPag * porPag + porPag);
      const lombadas = daPagina.map(x => {
        const h = hashT(x.titulo), [bg, fg] = CORES_SUG[h % CORES_SUG.length], indicado = ind === x.id;
        return `<button class="lombada l-capa${indicado ? " indicado" : ""}${estAberto === x.id ? " aberta" : ""}" type="button" data-lombada="${x.id}" style="--bg:${bg};--fg:${fg}" aria-label="${esc(x.titulo)}" aria-expanded="${estAberto === x.id}">
          <span class="e-capa"><span class="e-ph">${esc(x.titulo)}</span>${x.capa_url ? `<img class="fade" ${capaSrc(x.capa_url)} alt="" loading="lazy">` : ""}</span>
          ${indicado ? `<span class="l-estrela">${IC.estrelaCheia}</span>` : ""}
        </button>`;
      }).join("");
      const pag = paginas > 1 ? `<div class="est-pag">
          <button class="seta" type="button" data-est-pag="-1" aria-label="Página anterior"${estPag === 0 ? " disabled" : ""}>‹</button>
          <span>${estPag + 1} de ${paginas}</span>
          <button class="seta" type="button" data-est-pag="1" aria-label="Próxima página"${estPag >= paginas - 1 ? " disabled" : ""}>›</button>
        </div>` : "";
      const fichas = itens.map((x, k) => {
        const fs = fans(x.id), euQuero = EU && fs.some(q => q.membro_id === EU.id), indicado = ind === x.id;
        return `
          <div class="est-ficha" data-ficha="${x.id}"${estAberto === x.id ? "" : " hidden"}>
            <div class="est-capa">${capaSug(x, hashT(x.titulo))}${indicado ? `<span class="fitinha">indicação de ${mesNome}</span>` : ""}</div>
            <div class="est-info">
              <b class="sug-tit">${esc(x.titulo)}</b>
              ${x.titulo_original && x.titulo_original !== x.titulo ? `<span class="sug-orig">${esc(x.titulo_original)}</span>` : ""}
              <span class="sug-dados">${esc([x.autor, x.ano, x.pais].filter(Boolean).join(" · "))}</span>
              ${x.nota ? `<span class="est-nota">“${esc(x.nota)}”</span>` : ""}
              ${x.sinopse ? `<details class="sug-sin"><summary>sinopse</summary><p>${esc(x.sinopse)}</p></details>` : ""}
              <div class="est-acoes">
                ${minha ? `<button class="btn mini" type="button" data-indicar="${x.id}" data-tipo="${tipo}" aria-pressed="${indicado}" ${jaSorteou ? "disabled" : ""}>${indicado ? `${IC.estrelaCheia}indicado` : `${IC.estrela}indicar para ${mesNome}`}</button>`
                  : `<button class="voto" type="button" data-quero="${x.id}" aria-pressed="${!!euQuero}">${SVG.voto}${ehL ? "quero ler" : "quero ver"}${fs.length ? ` · ${fs.length}` : ""}</button>`}
                ${minha ? `<button class="apagar" type="button" data-apagar-sug="${x.id}">tirar da estante</button>` : ""}
              </div>
              ${fs.length ? `<span class="sug-fans">${minha ? "querem: " : ""}${esc(fs.map(q => nome(q.membro_id)).filter(Boolean).join(", "))}</span>` : ""}
            </div>
            <button class="est-fechar" type="button" data-lombada="${x.id}" aria-label="Guardar de volta">${IC.fechar}</button>
          </div>`;
      }).join("");
      return `
        <div class="prateleira" id="prateleira">
          <div class="prat-itens">${lombadas}</div>
          <div class="tabua" aria-hidden="true"></div>
          ${pag}
          <p class="prat-dica">toque ${ehL ? "num livro" : "num DVD"} para ver mais</p>
          ${fichas}
        </div>`;
    };
    rePrateleira = () => prateleira(sugTipo);
    const ehLivro = sugTipo === "livro";
    const addPainel = minha && estAdd ? `
      <div class="est-add-painel">
        <div class="add-topo"><b class="add-tit">${ehLivro ? "adicionar um livro" : "adicionar um filme"}</b><button class="add-x" type="button" data-est-add aria-label="Fechar">${IC.fechar}</button></div>
        <label class="add-busca" for="busca-sug">${IC.busca}
          <input id="busca-sug" type="search" autocomplete="off" placeholder="${ehLivro ? "procure pelo nome ou autora (ex.: jogos vorazes)" : "procure pelo nome do filme (ex.: amélie)"}">
        </label>
        <div id="sug-resultados"></div>
        <div id="sug-escolha">${escolhaHTML()}</div>
        ${!sugEscolha && !sugManual ? `<button class="add-manual" type="button" data-sug-manual>${IC.lapis}não achou? escrever à mão</button>` : ""}
      </div>` : "";
    const ordem = [...membros].sort((a, b) => (EU && a.id === EU.id ? -1 : EU && b.id === EU.id ? 1 : 0));
    const sorteioHTML = `
        <div class="papel sorteio">
          <div class="mes-nav-livro sort-nav">
            <button class="seta" type="button" data-mes-sorteio="-1" aria-label="Mês anterior">‹</button>
            <span class="sub">sorteio de ${mesNome} <small>${sa}</small></span>
            <button class="seta" type="button" data-mes-sorteio="1" aria-label="Próximo mês">›</button>
          </div>
          <p class="sort-explica">Cada uma escolhe <b>1 livro</b> e <b>1 filme</b> da própria estante para concorrer. Quem não quiser participar toca em "não vou indicar". Quando todas tiverem respondido, alguém toca em sortear.</p>
          <div class="sort-cols">${coluna("livro")}${coluna("filme")}</div>
        </div>`;
    if (soSorteio) return `
      ${cab("Sorteio", "o livro e o filme do mês, na sorte")}
      <section class="bloco colado">${sorteioHTML}
        <a class="lnk-sug" href="#estantes">indicar pela minha estante →</a>
      </section>`;
    return `
      ${cab("Estantes", "a estante de cada uma")}
      <section class="bloco colado">
        <div class="donas" role="tablist">${ordem.map(m => `<button class="dona${m.id === estDona ? " on" : ""}" type="button" data-dona="${esc(m.id)}" role="tab" aria-selected="${m.id === estDona}">${avatar(m.nome, "dona-av", m.icone)}<span>${EU && m.id === EU.id ? "eu" : esc(m.nome)}</span></button>`).join("")}</div>
        <div class="estante">
          <div class="est-topo">
            <h3 class="est-tit">${minha ? "minha estante" : `estante ${daDe(nome(estDona))}`}</h3>
            ${minha ? `<button class="btn cheio est-add${estAdd ? " on" : ""}" type="button" data-est-add aria-expanded="${estAdd}">${IC.mais}adicionar</button>` : ""}
            <div class="switch" role="radiogroup" aria-label="Livros ou filmes">
              <label><input type="radio" name="sug-tipo" value="livro"${ehLivro ? " checked" : ""}><span>${IC.livro}livros <small>${dele.filter(x => x.tipo === "livro").length}</small></span></label>
              <label><input type="radio" name="sug-tipo" value="filme"${ehLivro ? "" : " checked"}><span>${IC.filme}filmes <small>${dele.filter(x => x.tipo === "filme").length}</small></span></label>
              <i class="switch-bola" aria-hidden="true"></i>
            </div>
          </div>
          ${addPainel}
          <label class="est-busca">${IC.busca}<input id="busca-estante" type="search" autocomplete="off" placeholder="procurar ${ehLivro ? "livro" : "filme"} nesta estante" value="${esc(estBusca)}" aria-label="Procurar nesta estante"></label>
          ${prateleira(sugTipo)}
          ${ehLivro ? "" : `<p class="sug-fonte est-credito">dados do TMDB · este site usa a API do TMDB, mas não tem aval nem certificação do TMDB</p>`}
        </div>
        ${!EU ? `<p class="vazio-msg">Entre no seu perfil para montar a sua estante.</p>` : ""}
        <a class="lnk-sug" href="#sorteio">ver o sorteio de ${mesNome} →</a>
      </section>`;
  }

  // ---------- regras ----------
  function regras() {
    return `
      ${volta}
      <section class="bloco">
        <div class="papel manifesto">
          <span class="grampo" aria-hidden="true"></span>
          <h3>MANIFESTO DO TELINHAS</h3>
          <ol>${C.regras.map(([t, d]) => `<li><div><b>${esc(t)}</b><span>${esc(d)}</span></div></li>`).join("")}</ol>
          <div class="casos" aria-label="Como fica cada caso">
            <div><b>Duas aniversariantes no mês</b><span class="chips"><span class="c-esc">escolha 1</span><span class="c-esc">escolha 2</span></span></div>
            <div><b>Uma aniversariante no mês</b><span class="chips"><span class="c-esc">escolha dela</span><span class="c-vot">votação</span></span></div>
            <div><b>Toda votação</b><span class="muted">pelo menos 1 opção de fora dos EUA</span></div>
          </div>
        </div>
      </section>`;
  }

  // ---------- aniversários ----------
  async function aniversarios() {
    const membros = await DB.membros();
    const DIAS_SEMANA = ["domingo", "segunda-feira", "terça-feira", "quarta-feira", "quinta-feira", "sexta-feira", "sábado"];
    const CORES = ["petroleo", "cereja", "mostarda", "oliva", "rosa"];
    // próxima vez que o aniversário acontece (este ano ou o que vem)
    const proximo = m => {
      let d = new Date(hoje.getFullYear(), m.mes_aniversario - 1, m.dia_aniversario || 1);
      if (d < hoje) d = new Date(hoje.getFullYear() + 1, m.mes_aniversario - 1, m.dia_aniversario || 1);
      return d;
    };
    const lista = membros.filter(m => m.mes_aniversario)
      .map(m => ({ m, d: proximo(m) })).sort((a, b) => a.d - b.d);
    const porMes = {};
    lista.forEach(x => { porMes[x.m.mes_aniversario] = (porMes[x.m.mes_aniversario] || 0) + 1; });
    const linhas = lista.map(({ m, d }, i) => {
      const falta = Math.round((d - hoje) / DIA);
      const conta = falta === 0 ? `<b>hoje!</b>` : `<b>${falta}</b><span>${falta === 1 ? "dia" : "dias"}</span>`;
      const filme = porMes[m.mes_aniversario] >= 2 ? "escolhe um dos filmes do mês" : "escolhe um filme, o outro vai pra votação";
      return `
      <li class="ingresso c-${CORES[m.mes_aniversario % CORES.length]}${i === 0 ? " prox" : ""}">
        <div class="canhoto"><span class="dd">${d.getDate()}</span><span class="mm">${MES3[d.getMonth()]}</span></div>
        <div class="miolo">
          <span class="nm">${esc(m.nome)}</span>
          <span class="ds">${DIAS_SEMANA[d.getDay()]} · ${d.getFullYear()}</span>
          <span class="fl">${filme}</span>
        </div>
        <div class="falta">${conta}</div>
        ${i === 0 ? `<span class="carimbo-prox">a próxima!</span>` : ""}
      </li>`;
    }).join("");
    return `
      ${volta}
      <section class="bloco">
        <ol class="lista-aniv">${linhas}</ol>
        <form class="papel meu-mes" id="form-mes">
          <b>${EU ? `Meu aniversário (${esc(EU.nome)})` : "Entre para marcar o seu aniversário"}</b>
          <span class="dia-mes">
            <select id="dia-sel" aria-label="dia" ${EU ? "" : "disabled"}><option value="">dia</option>${Array.from({ length: 31 }, (_, i) => `<option${EU && EU.dia_aniversario === i + 1 ? " selected" : ""}>${i + 1}</option>`).join("")}</select>
            <select id="mes-sel" aria-label="mês" ${EU ? "" : "disabled"}><option value="">mês</option>${MESES.map((m, i) => `<option value="${i + 1}"${EU && EU.mes_aniversario === i + 1 ? " selected" : ""}>${m}</option>`).join("")}</select>
          </span>
          <button class="btn cheio mini" type="submit" ${EU ? "" : "disabled"}>Salvar</button>
        </form>
      </section>`;
  }

  // capas que vêm de fora (Open Library pode demorar): mostra o título colorido até a imagem chegar
  document.addEventListener("load", e => { const i = e.target; if (i && i.classList && i.classList.contains("fade")) i.classList.add("ok"); }, true);

  // ---------- arrastar para o lado ----------
  // prateleira: arrastar troca de página; fileira das donas: arrastar com o mouse rola (no celular o dedo já rola)
  let arrasto = null, engoleClique = false;
  app.addEventListener("pointerdown", e => {
    const prat = e.target.closest("#prateleira"), donas = e.target.closest(".donas");
    if (!prat && !donas) return;
    arrasto = { x: e.clientX, y: e.clientY, prat, donas, scroll: donas ? donas.scrollLeft : 0, tipo: e.pointerType };
  });
  window.addEventListener("pointermove", e => {
    if (!arrasto || !arrasto.donas || arrasto.tipo !== "mouse") return;
    const dx = e.clientX - arrasto.x;
    if (Math.abs(dx) > 4) { arrasto.donas.scrollLeft = arrasto.scroll - dx; arrasto.movido = true; }
  });
  window.addEventListener("pointerup", e => {
    if (!arrasto) return;
    const a = arrasto; arrasto = null;
    const dx = e.clientX - a.x, dy = e.clientY - a.y;
    if (a.donas && a.movido) engoleClique = true;
    if (a.prat && Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.5) {
      const b = a.prat.querySelector(`[data-est-pag="${dx < 0 ? 1 : -1}"]`);
      engoleClique = true;
      if (b && !b.disabled) b.click();
    }
    if (engoleClique) setTimeout(() => { engoleClique = false; }, 60);
  });
  window.addEventListener("pointercancel", () => { arrasto = null; });
  // depois de arrastar, o toque não conta como clique (não abre livro nem troca de dona sem querer)
  app.addEventListener("click", e => { if (engoleClique && e.isTrusted) { engoleClique = false; e.stopPropagation(); e.preventDefault(); } }, true);

  // ---------- wrapped: o que já rolou, mês a mês ----------
  // Cada mês concluído fica em config.historico. Os números vêm do Supabase.
  const historico = () => (C.historico || []).slice().sort((a, b) => b.mes.localeCompare(a.mes));
  const mesConcluido = chave => (C.historico || []).some(h => h.mes === chave);
  let wrapVer = null;
  const media = l => l.length ? l.reduce((t, a) => t + Number(a.estrelas), 0) / l.length : 0;
  const nota1 = n => n.toFixed(1).replace(".", ",");

  async function wrapped() {
    const H = historico();
    if (!H.length) return `${cab("Wrapped", "o que já rolou")}<p class="vazio-msg">Ainda não tem nenhum mês concluído.</p>`;
    if (!wrapVer || !H.some(h => h.mes === wrapVer)) wrapVer = H[0].mes;
    const W = H.find(h => h.mes === wrapVer);
    return `
      ${cab("Wrapped", "o que já rolou no telinhas")}
      ${H.length > 1 ? `<nav class="w-meses" aria-label="Meses concluídos">${H.map(h => { const [a2, m2] = h.mes.split("-").map(Number); return `<button class="pilula" type="button" data-wrap="${h.mes}" aria-pressed="${h.mes === W.mes}">${MESES[m2 - 1]} ${a2}</button>`; }).join("")}</nav>` : ""}
      <section class="bloco colado wrap">${await cartaDoMes(W, H)}</section>`;
  }

  // o que aconteceu num mês concluído (vai no wrapped e dentro do envelope da Programação)
  async function cartaDoMes(W, H) {
    const L = W.livro || {};
    const [ano, mes] = W.mes.split("-").map(Number), nomeMes = MESES[mes - 1];
    const [membros, fs, eventos, presencas, leit] = await Promise.all([DB.membros(), DB.filmes(W.mes), DB.eventos(), DB.presencas(), L.id ? DB.leitura(L.id) : []]);
    const [avL, avF] = await Promise.all([L.id ? DB.avaliacoes("livro", [L.id]) : [], DB.avaliacoes("filme", fs.map(f => f.id))]);
    const M = id => membros.find(x => x.id === id) || { nome: "alguém" };
    const pub = l => l.filter(a => a.publica !== false);
    // eventos do mês (e o encontro de discussão, que pode cair no mês seguinte)
    const doMes = e => e.data === W.encontro || (e.data.slice(0, 7) === W.mes && !H.some(h => h !== W && h.encontro === e.data));
    const evs = eventos.filter(doMes).filter(e => data(e.data) < hoje);
    const enc = evs.find(e => e.tipo === "encontro");
    const foram = enc ? presencas.filter(p => p.evento_id === enc.id && p.status === "vou").map(p => M(p.membro_id)) : [];
    const terminaram = L.capitulos ? leit.filter(l => l.capitulo >= L.capitulos).map(l => M(l.membro_id)) : [];
    const avLp = pub(avL), avFp = pub(avF);
    const notaF = f => pub(avF.filter(a => a.item === String(f.id)));
    const fav = fs.slice().sort((a, b) => media(notaF(b)) - media(notaF(a)))[0];
    const todas = [...avLp.map(a => ({ ...a, sobre: L.titulo })), ...avFp.map(a => ({ ...a, sobre: (fs.find(f => String(f.id) === a.item) || {}).titulo_br || "" }))];
    const reviews = todas.filter(a => (a.texto || "").trim());
    const chips = l => l.length ? `<div class="w-gente">${l.map(x => `<span class="w-p">${avatar(x.nome, "w-av", x.icone)}<b>${esc(x.nome)}</b></span>`).join("")}</div>` : "";
    const capa = L.capa ? `<img ${capaSrc(L.capa)} alt="Capa de ${esc(L.titulo)}">` : `<div class="w-capa-ph">${esc(L.titulo || "")}</div>`;
    const numeros = [
      [L.titulo ? 1 : 0, "livro"], [L.capitulos || 0, "capítulos"], [fs.length, fs.length === 1 ? "filme" : "filmes"],
      [evs.length, evs.length === 1 ? "encontro" : "encontros"], [todas.length, "avaliações"], [reviews.length, reviews.length === 1 ? "review" : "reviews"],
    ].filter(([n]) => n);
    return `
        <article class="w-card w-abre">
          <small>telinhas wrapped</small>
          <h2>${nomeMes}<span>${ano}</span></h2>
          <p>um mês de ${L.titulo ? "leitura, " : ""}filmes e conversa. ✓ concluído</p>
        </article>

        ${L.titulo ? `<article class="w-card w-livro">
          <div class="w-capa">${capa}</div>
          <div class="w-info">
            <small>o livro do mês</small>
            <h3>${esc(L.titulo)}</h3>
            <p class="w-sub">${esc(L.autora || "")}</p>
            ${avLp.length ? `<div class="w-nota"><b>${nota1(media(avLp))}</b>${estrelasHTML(media(avLp))}<span>${avLp.length} ${avLp.length === 1 ? "avaliação" : "avaliações"}</span></div>` : ""}
            ${terminaram.length ? `<p class="w-tit-p">${terminaram.length} ${terminaram.length === 1 ? "terminou" : "terminaram"} a leitura</p>${chips(terminaram)}` : ""}
          </div>
        </article>` : ""}

        ${fs.length ? `<article class="w-card w-filmes">
          <small>na tela</small>
          <h3>${fs.length === 1 ? "o filme do mês" : `os ${fs.length} filmes do mês`}</h3>
          <div class="w-posters">${fs.map(f => { const n = notaF(f); return `
            <figure${fav && fav.id === f.id && n.length && fs.length > 1 ? ` class="fav"` : ""}>
              ${f.poster_url ? `<img src="${esc(f.poster_url)}" alt="Pôster de ${esc(f.titulo_br || f.titulo)}" loading="lazy">` : `<div class="w-capa-ph">${esc(f.titulo_br || f.titulo)}</div>`}
              ${fav && fav.id === f.id && n.length && fs.length > 1 ? `<span class="w-fita">favorito do mês</span>` : ""}
              <figcaption><b>${esc(f.titulo_br || f.titulo)}</b>${f.tipo === "escolha" && f.criado_por ? `<span>escolha ${daDe(M(f.criado_por).nome)}</span>` : ""}
                ${n.length ? `<span class="w-nota mini"><b>${nota1(media(n))}</b>${estrelasHTML(media(n))}</span>` : ""}</figcaption>
            </figure>`; }).join("")}</div>
        </article>` : ""}

        ${enc ? `<article class="w-card w-enc">
          <small>o encontro</small>
          <h3>${porExtenso(data(enc.data))}</h3>
          <p class="w-sub">${SEMANA[data(enc.data).getDay()]}${enc.local && enc.local !== "a combinar" ? ` · ${esc(enc.local)}` : ""}</p>
          ${foram.length ? `<p class="w-grande">${foram.length}<span>${foram.length === 1 ? "foi" : "foram"}</span></p>${chips(foram)}` : ""}
        </article>` : ""}

        <article class="w-card w-num">
          <small>em números</small>
          <div class="w-numeros">${numeros.map(([n, t]) => `<div><b>${n}</b><span>${t}</span></div>`).join("")}</div>
        </article>

        ${reviews.length ? `<article class="w-card w-rev">
          <small>vocês disseram</small>
          <div class="w-quotes">${reviews.map(a => `
            <blockquote>
              ${a.spoiler ? `<details><summary>tem spoiler · tocar para ler</summary><p>“${esc(a.texto)}”</p></details>` : `<p>“${esc(a.texto)}”</p>`}
              <footer>${avatar(M(a.membro_id).nome, "w-av", M(a.membro_id).icone)}<span><b>${esc(M(a.membro_id).nome)}</b> sobre ${esc(a.sobre)}</span>${estrelasHTML(Number(a.estrelas))}</footer>
            </blockquote>`).join("")}</div>
        </article>` : ""}

        ${W.citacao ? `<article class="w-card w-cit"><small>a frase do mês</small><p>“${esc(W.citacao)}”</p>${L.autora ? `<span>${esc(L.autora)}</span>` : ""}</article>` : ""}`;
  }

  // ---------- o mês que está valendo ----------
  // Quando o mês do config.livro já está no histórico, o livro do mês seguinte vem do sorteio
  // (com o que tiver em config.proximosLivros por cima) e os filmes passam para o mês seguinte.
  let mesPronto = false;
  const slug = t => String(t || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
  async function prepararMes() {
    if (mesPronto) return;
    mesPronto = true;
    const atual = (C.livroOriginal || C.livro).inicio.slice(0, 7);
    if (!mesConcluido(atual)) return;
    const [a, m] = atual.split("-").map(Number), d = new Date(a, m, 1), prox = chaveMes(d.getFullYear(), d.getMonth() + 1);
    C.filmesMes = prox; C.filmesMesNome = MESES[d.getMonth()];
    const extra = (C.proximosLivros || []).find(x => x.mes === prox) || {};
    let x = null;
    try {
      const [sorts, sugs] = await Promise.all([DB.sorteios(prox), DB.sugestoes()]);
      const res = sorts.find(r => r.tipo === "livro");
      x = res && sugs.find(s => s.id === res.sugestao_id);
    } catch (_) { /* sem sorteio, segue com o que tiver no config */ }
    if (!x && !extra.titulo) return;
    const fimMes = new Date(d.getFullYear(), d.getMonth() + 1, 0);
    const base = x ? {
      id: slug(x.titulo), titulo: x.titulo, autora: x.autor || "", capa: x.capa_url || "", sinopse: x.sinopse || "",
      ficha: [["Original", x.titulo_original], ["Autoria", x.autor], ["Publicação", x.ano], ["Como chegou", "sorteio do mês"]].filter(([, v]) => v),
    } : {};
    if (!C.livroOriginal) C.livroOriginal = C.livro;
    C.livro = { contracapa: "", drive_url: "", capitulos: 0, metas: {}, citacao: "", perguntas: [], cuidado: "", inicio: iso(d), fim: iso(fimMes), ...base, ...extra };
  }

  // filmes do mês: o que foi sorteado entra sozinho na pasta Filmes (salvo no Supabase na primeira visita de alguém logado)
  const SORTEADO = "sorteado";
  const SORTEIO_DESDE = "2026-12"; // meses a partir deste: livro e filmes vêm do sorteio
  async function filmesDoMes(mes) {
    const lista = await DB.filmes(mes);
    if (!EU) return lista;
    try {
      const [sorts, sugs, inds] = await Promise.all([DB.sorteios(mes), DB.sugestoes(), DB.indicacoes(mes)]);
      const novos = sorts.filter(r => r.tipo === "filme").map(r => sugs.find(s => s.id === r.sugestao_id)).filter(Boolean)
        .filter(x => !lista.some(f => [f.titulo, f.titulo_br].includes(x.titulo) || (x.titulo_original && f.titulo === x.titulo_original)));
      if (!novos.length) return lista;
      for (const x of novos) {
        const dona = (inds.find(i => i.sugestao_id === x.id) || {}).membro_id || x.sugerido_por;
        await DB.novoFilme({ mes, titulo: x.titulo_original || x.titulo, titulo_br: x.titulo, ano: x.ano || null, pais: x.pais || "", diretor: x.autor || "",
          poster_url: x.capa_url || "", sinopse: x.sinopse || "", genero: x.genero || "", tipo: "escolha", nota: SORTEADO, fora_dos_eua: !!x.pais && x.pais !== "EUA", criado_por: dona });
      }
      return await DB.filmes(mes);
    } catch (_) { return lista; }
  }

  // ---------- roteador ----------
  const VIEWS = { inicio: capa, programacao, filmes, livros, estantes: () => estantes(), sugestoes: () => estantes(), sorteio: () => estantes("sorteio"), regras, aniversarios, wrapped };
  async function mostrar() {
    const id = location.hash.slice(1);
    const view = VIEWS[id] ? id : "inicio";
    const s = await DB.sessao(); EU = s.membro || null;
    await prepararMes();
    atualizarConta(s);
    // a fileira das donas (estantes) guarda onde estava rolada quando a página é redesenhada
    const donasAntes = $(".donas"), donasX = donasAntes ? donasAntes.scrollLeft : null;
    try { app.innerHTML = await VIEWS[view](); }
    catch (e) { app.innerHTML = `<div class="pagina">${cab("Ops", "")}<p class="vazio-msg">Não consegui carregar os dados: ${esc(e.message)}</p></div>`; }
    if (view !== "inicio") app.innerHTML = `<div class="pagina">${app.innerHTML}</div>`;
    const donas = $(".donas");
    if (donas && donasX !== null) donas.scrollLeft = donasX;
    pintarLombadas();
    document.querySelectorAll(".menu-lista a").forEach(a => a.setAttribute("aria-current", a.getAttribute("href") === "#" + view ? "page" : "false"));
    document.title = view === "inicio" ? "Telinhas" : "Telinhas · " + ({ programacao: "Programação", filmes: "Filmes", livros: "Livros", regras: "Regras", aniversarios: "Aniversários", estantes: "Estantes", sugestoes: "Estantes", sorteio: "Sorteio", wrapped: "Wrapped" })[view];
  }
  // ---------- menu do topo ----------
  const menuBtn = $("#menu-btn"), menuLista = $("#menu-lista");
  const menu = abrir => { menuLista.hidden = !abrir; menuBtn.setAttribute("aria-expanded", abrir); };
  menuBtn.addEventListener("click", e => { e.stopPropagation(); menu(menuLista.hidden); if (!menuLista.hidden) { const a = menuLista.querySelector('[aria-current="page"]') || menuLista.querySelector("a"); a.focus(); } });
  menuLista.addEventListener("click", e => { if (e.target.closest("a")) menu(false); });
  document.addEventListener("click", e => { if (!menuLista.hidden && !e.target.closest(".menu-wrap")) menu(false); });
  document.addEventListener("keydown", e => { if (e.key === "Escape" && !menuLista.hidden) { menu(false); menuBtn.focus(); } });
  window.addEventListener("hashchange", () => menu(false));
  window.addEventListener("hashchange", () => { mostrar().then(() => window.scrollTo(0, 0)); });

  // ---------- conta ----------
  // cor fixa de cada perfil (pelo nome, para não mudar quando entra gente nova)
  const corDe = nome => { const k = String(nome).toLowerCase(), fixas = (C.perfis && C.perfis.cores) || {}; if (fixas[k]) return fixas[k]; const cs = (C.perfis && C.perfis.outras) || ["#C8323C"]; let h = 0; for (const c of String(nome).toLowerCase()) h = (h * 31 + c.charCodeAt(0)) >>> 0; return cs[h % cs.length]; };
  const ehFoto = ic => /^(https:|blob:)/.test(String(ic));
  const iconeSrc = ic => ehFoto(ic) ? esc(ic) : `fotos/adesivos/${String(ic).replace(/[^a-z0-9-]/gi, "")}.png`;
  const avatar = (nome, cls = "", icone = "") => `<span class="av ${cls}${icone ? (ehFoto(icone) ? " com-foto" : " com-icone") : ""}" style="--c:${corDe(nome)}" aria-hidden="true">${icone ? `<img src="${iconeSrc(icone)}" alt="">` : esc(String(nome).trim().charAt(0).toLowerCase())}</span>`;

  function atualizarConta(s) {
    const b = $("#conta");
    b.innerHTML = s.membro ? `${avatar(s.membro.nome, "mini", s.membro.icone)}<span>${esc(s.membro.nome.toLowerCase())}</span>` : "entrar";
    b.setAttribute("aria-label", s.membro ? `Perfil de ${s.membro.nome}. Trocar de perfil` : "Entrar no seu perfil");
  }
  $("#conta").addEventListener("click", () => abrirPerfis());

  // ---------- perfis: "quem está lendo?" ----------
  const P = $("#perfis");
  let perfilAberto = null;
  function fecharPerfis() { P.hidden = true; document.body.classList.remove("sem-rolar"); perfilAberto = null; }
  async function abrirPerfis(id = null) {
    perfilAberto = id;
    const lista = await DB.perfis();
    const p = id && lista.find(x => x.id === id);
    const meu = p && EU && EU.id === p.id;
    P.innerHTML = meu ? `
      <div class="perfis-caixa">
        <button class="perfis-x" type="button" data-perfis="fechar" aria-label="Fechar">${IC.fechar}</button>
        ${avatar(p.nome, "grande", p.icone)}
        <h2>oi, ${esc(p.nome.toLowerCase())}!</h2>
        <label class="btn mandar-foto"><span class="mf-txt">${IC.camera}mandar uma foto</span><input type="file" accept="image/*" id="foto-perfil" hidden></label>
        <p class="perfis-sub">ou escolha um adesivo</p>
        <div class="icones" role="radiogroup" aria-label="Ícone do perfil">
          <button class="icone${p.icone ? "" : " on"}" type="button" data-icone="" aria-label="Só a inicial" style="--c:${corDe(p.nome)}"><span>${esc(p.nome.charAt(0).toLowerCase())}</span></button>
          ${((C.perfis && C.perfis.icones) || []).map(ic => `<button class="icone${p.icone === ic ? " on" : ""}" type="button" data-icone="${esc(ic)}" aria-label="${esc(ic.replace(/-/g, " "))}" style="--c:${corDe(p.nome)}"><img src="${iconeSrc(ic)}" alt="" loading="lazy"></button>`).join("")}
        </div>
        <button class="btn cheio" type="button" data-perfis="fechar">Pronto</button>
        <button class="perfis-link" type="button" data-perfis="lista">← outros perfis</button>
      </div>` : p ? `
      <div class="perfis-caixa">
        <button class="perfis-x" type="button" data-perfis="fechar" aria-label="Fechar">${IC.fechar}</button>
        ${avatar(p.nome, "grande", p.icone)}
        <h2>oi, ${esc(p.nome.toLowerCase())}!</h2>
        <form class="perfis-form" id="form-perfil" data-id="${esc(p.id)}" data-novo="${p.tem_senha ? "" : "1"}">
          ${p.tem_senha ? `
            <label class="campo">sua senha<input name="senha" type="password" autocomplete="current-password" required></label>
            <button class="btn cheio" type="submit">Entrar</button>` : `
            <p class="perfis-dica">Primeira vez por aqui? Crie uma senha só sua, com pelo menos 6 letras ou números.</p>
            <label class="campo">nova senha<input name="senha" type="password" minlength="6" autocomplete="new-password" required></label>
            <label class="campo">repita a senha<input name="senha2" type="password" minlength="6" autocomplete="new-password" required></label>
            <button class="btn cheio" type="submit">Criar senha e entrar</button>`}
          <p class="erro" id="perfil-erro" hidden></p>
        </form>
        <button class="perfis-link" type="button" data-perfis="lista">← outros perfis</button>
      </div>` : `
      <div class="perfis-caixa">
        <button class="perfis-x" type="button" data-perfis="fechar" aria-label="Fechar">${IC.fechar}</button>
        <h2 class="perfis-tit">quem está aí?</h2>
        <div class="perfis-grade">${lista.map(m => `
          <button class="perfil${EU && EU.id === m.id ? " atual" : ""}" type="button" data-perfil="${esc(m.id)}">
            ${avatar(m.nome, "", m.icone)}<b>${esc(m.nome.toLowerCase())}</b><small>${EU && EU.id === m.id ? "trocar ícone" : m.tem_senha ? "" : "criar senha"}</small>
          </button>`).join("")}
        </div>
        ${EU ? `<button class="perfis-link" type="button" data-perfis="sair">sair do perfil</button>`
             : `<button class="perfis-link" type="button" data-perfis="espiar">só quero dar uma olhada</button>`}
      </div>`;
    P.hidden = false; document.body.classList.add("sem-rolar");
    const foco = P.querySelector("input") || P.querySelector(".perfil");
    if (foco) foco.focus();
  }
  P.addEventListener("click", async e => {
    if (e.target === P) return fecharPerfis();
    const b = e.target.closest("button"); if (!b) return;
    if (b.dataset.perfil) return abrirPerfis(b.dataset.perfil);
    if ("icone" in b.dataset) {
      try { await DB.meuIcone(b.dataset.icone); } catch (err) { return aviso(err.message); }
      await mostrar(); return abrirPerfis(EU && EU.id);
    }
    const acao = b.dataset.perfis;
    if (acao === "lista") abrirPerfis();
    else if (acao === "fechar" || acao === "espiar") { try { sessionStorage.setItem("telinhas-espiar", "1"); } catch (_) {} fecharPerfis(); }
    else if (acao === "sair") { await DB.sair(); fecharPerfis(); aviso("Você saiu do perfil."); mostrar(); }
  });
  P.addEventListener("submit", async e => {
    e.preventDefault();
    const f = e.target, erro = $("#perfil-erro"), d = Object.fromEntries(new FormData(f));
    const mostraErro = m => { erro.textContent = m; erro.hidden = false; };
    if (f.dataset.novo && d.senha !== d.senha2) return mostraErro("As duas senhas não estão iguais.");
    const btn = f.querySelector("button[type=submit]"); btn.disabled = true;
    try {
      const novo = !!f.dataset.novo;
      if (novo) await DB.criarSenha(f.dataset.id, d.senha);
      else await DB.entrarPerfil(f.dataset.id, d.senha);
      fecharPerfis(); await mostrar();
      if (novo && EU) abrirPerfis(EU.id);
      else aviso(`Oi, ${EU ? EU.nome.toLowerCase() : ""}! ♡`);
    } catch (err) { mostraErro(err.message); btn.disabled = false; }
  });
  // foto: corta no meio, deixa quadrada e pequena antes de mandar
  function reduzirFoto(arquivo, lado = 320) {
    return new Promise((ok, falha) => {
      const img = new Image(), url = URL.createObjectURL(arquivo);
      img.onload = () => {
        const s = Math.min(img.naturalWidth, img.naturalHeight), c = document.createElement("canvas");
        c.width = c.height = lado;
        c.getContext("2d").drawImage(img, (img.naturalWidth - s) / 2, (img.naturalHeight - s) / 2, s, s, 0, 0, lado, lado);
        URL.revokeObjectURL(url);
        c.toBlob(b => b ? ok(b) : falha(new Error("Não consegui ler essa foto.")), "image/jpeg", 0.85);
      };
      img.onerror = () => { URL.revokeObjectURL(url); falha(new Error("Esse arquivo não parece uma foto. Tenta outra?")); };
      img.src = url;
    });
  }
  P.addEventListener("change", async e => {
    if (e.target.id !== "foto-perfil" || !e.target.files[0]) return;
    const rot = e.target.closest("label"); rot.classList.add("enviando"); rot.querySelector(".mf-txt").textContent = "enviando…";
    try { await DB.minhaFoto(await reduzirFoto(e.target.files[0])); await mostrar(); abrirPerfis(EU && EU.id); aviso("Foto nova! ♡"); }
    catch (err) { aviso(err.message); rot.classList.remove("enviando"); rot.querySelector(".mf-txt").innerHTML = `${IC.camera}mandar uma foto`; }
  });
  document.addEventListener("keydown", e => { if (e.key === "Escape" && !P.hidden) { try { sessionStorage.setItem("telinhas-espiar", "1"); } catch (_) {} fecharPerfis(); } });

  // ---------- modo demonstração ----------
  if (DB.demo) $("#demo").hidden = false;

  // ---------- pôster grande (toque para abrir, toque fora ou ✕ para fechar) ----------
  function abrirPoster(src) {
    const z = document.createElement("div");
    z.className = "zoom";
    z.setAttribute("role", "dialog");
    z.setAttribute("aria-label", "Pôster");
    z.innerHTML = `<img src="${esc(src)}" alt=""><button class="fechar" type="button" aria-label="Fechar">${IC.fechar}</button>`;
    const fechar = () => { z.classList.remove("aberto"); setTimeout(() => z.remove(), 200); document.removeEventListener("keydown", esc_); };
    const esc_ = e => { if (e.key === "Escape") fechar(); };
    z.addEventListener("click", e => { if (e.target.tagName !== "IMG") fechar(); });
    document.addEventListener("keydown", esc_);
    document.body.appendChild(z);
    requestAnimationFrame(() => z.classList.add("aberto"));
    z.querySelector(".fechar").focus();
  }
  app.addEventListener("click", e => { const z = e.target.closest("[data-zoom]"); if (z) abrirPoster(z.dataset.zoom); });
  // convite "abrir o envelope": abre e rola até ele
  app.addEventListener("click", e => {
    const a = e.target.closest("[data-abre-env]"); if (!a) return;
    e.preventDefault();
    const env = $(`.envelope[data-env="${a.dataset.abreEnv}"]`); if (!env) return;
    if (!env.classList.contains("aberto")) env.querySelector("[data-envelope]").click();
    env.scrollIntoView({ behavior: "smooth", block: "start" });
  });
  app.addEventListener("keydown", e => { const z = e.target.closest("[data-zoom]"); if (z && (e.key === "Enter" || e.key === " ")) { e.preventDefault(); abrirPoster(z.dataset.zoom); } });

  // ---------- ações nas páginas ----------
  app.addEventListener("click", e => {
    const t = e.target.closest("button"); if (!t) return;
    if (t.hasAttribute("data-virar")) { t.classList.toggle("virado"); return; }
    if (t.dataset.checkin) {
      const atual = t.getAttribute("aria-pressed") === "true", vai = t.dataset.vai === "1";
      if (!EU) return aviso("Entre no seu perfil para fazer o check-in.");
      return tenta(() => DB.meuCheckin(t.dataset.checkin, atual ? null : vai), atual ? "Check-in retirado." : vai ? "Boa leitura! ♡" : "Tudo bem, fica pro próximo ♡");
    }
    if (t.dataset.quero) return tenta(() => DB.alternarQuero(Number(t.dataset.quero)), "");
    if (t.dataset.apagarSug) {
      if (t.dataset.confirma) return tenta(() => DB.apagarSugestao(Number(t.dataset.apagarSug)), "Sugestão apagada.");
      t.dataset.confirma = "1"; t.textContent = "toque de novo para apagar"; return;
    }
    if (t.dataset.lombada) {
      const id = Number(t.dataset.lombada), abrir = estAberto !== id;
      estAberto = abrir ? id : null;
      app.querySelectorAll("[data-ficha]").forEach(f => { f.hidden = !(abrir && Number(f.dataset.ficha) === id); });
      app.querySelectorAll(".lombada").forEach(l => { const on = abrir && Number(l.dataset.lombada) === id; l.classList.toggle("aberta", on); l.setAttribute("aria-expanded", on); });
      return;
    }
    if (t.dataset.dona) { estAdd = false; estDona = t.dataset.dona; sugEscolha = null; sugManual = false; estAberto = null; estPag = 0; estBusca = ""; return mostrar(); }
    if (t.hasAttribute("data-est-add")) { estAdd = !estAdd; sugEscolha = null; sugManual = false; sugResultados = []; return mostrar().then(() => { const c = $("#busca-sug"); if (c) c.focus(); }); }
    if (t.dataset.estPag) { estPag = Math.max(0, estPag + Number(t.dataset.estPag)); estAberto = null; return mostrar(); }
    if (t.dataset.mesSorteio) {
      const [a, m] = sortMes.split("-").map(Number), n = new Date(a, m - 1 + Number(t.dataset.mesSorteio), 1);
      sortMes = chaveMes(n.getFullYear(), n.getMonth() + 1); return mostrar();
    }
    if (t.dataset.indicar) {
      const atual = t.getAttribute("aria-pressed") === "true";
      return tenta(() => DB.indicar(sortMes, t.dataset.tipo, atual ? null : Number(t.dataset.indicar)), atual ? "Indicação retirada." : `Indicado para ${nomeMes(sortMes)}!`);
    }
    if (t.dataset.pular) {
      const desfaz = !!t.dataset.desfaz;
      return tenta(() => DB.indicar(sortMes, t.dataset.pular, desfaz ? null : "pular"), desfaz ? "Pronto, você pode indicar de novo." : `Tudo bem, sem ${t.dataset.pular} seu em ${nomeMes(sortMes)}.`);
    }
    if (t.dataset.capFim) {
      const n = Number(t.dataset.capFim);
      return tenta(() => DB.meuCapitulo(C.livro.id, n), n > C.livro.capitulos ? "Leitura terminada! ♡" : "Pronto, voltou para o último capítulo.");
    }
    if (t.dataset.sortear) return sortearAnimado(t.dataset.sortear, t);
    if (t.dataset.desfazerSorteio) {
      if (t.dataset.confirma) return tenta(() => DB.desfazerSorteio(sortMes, t.dataset.desfazerSorteio), "Sorteio desfeito.");
      t.dataset.confirma = "1"; t.textContent = "toque de novo para desfazer"; return;
    }
    if (t.dataset.sugPick) return escolherSug(Number(t.dataset.sugPick));
    if (t.hasAttribute("data-sug-manual")) { sugManual = true; sugEscolha = null; $("#sug-escolha").innerHTML = escolhaHTML(); t.remove(); const c = $("#form-sugestao input"); if (c) c.focus(); return; }
    if (t.hasAttribute("data-sug-cancelar")) { sugManual = false; sugEscolha = null; estAdd = false; return mostrar(); }
    if (t.hasAttribute("data-spoiler")) { t.nextElementSibling.classList.remove("escondido"); t.remove(); return; }
    if (t.dataset.rsvp) {
      const atual = t.getAttribute("aria-pressed") === "true";
      tenta(() => DB.presenca(Number(t.dataset.rsvp), atual ? null : t.dataset.status), atual ? "Presença retirada." : "Presença marcada.");
    } else if (t.dataset.votar) {
      const ids = [...app.querySelectorAll("[data-votar]")].map(b => Number(b.dataset.votar));
      tenta(() => DB.votar(Number(t.dataset.votar), ids), t.getAttribute("aria-pressed") === "true" ? "Voto retirado." : "Voto registrado.");
    } else if (t.dataset.apagarEvento) {
      if (t.dataset.confirma) tenta(() => DB.apagarEvento(Number(t.dataset.apagarEvento)), "Evento apagado.");
      else { t.dataset.confirma = "1"; t.textContent = "toque de novo para apagar"; }
    } else if (t.dataset.apagarFilme) {
      if (t.dataset.confirma) tenta(() => DB.apagarFilme(Number(t.dataset.apagarFilme)), "Filme tirado do mural.");
      else { t.dataset.confirma = "1"; t.textContent = "confirmar"; }
    } else if (t.dataset.mesLivro) {
      const [a, m] = (livroVer || C.livro.inicio.slice(0, 7)).split("-").map(Number);
      const n = new Date(a, m - 1 + Number(t.dataset.mesLivro), 1);
      const k = chaveMes(n.getFullYear(), n.getMonth() + 1);
      if (k < primeiroMesLivro()) return;
      livroVer = k;
      mostrar();
    } else if (t.dataset.mesFilme) {
      const [a, m] = (filmesVer || C.filmesMes).split("-").map(Number);
      const n = new Date(a, m - 1 + Number(t.dataset.mesFilme), 1);
      filmesVer = chaveMes(n.getFullYear(), n.getMonth() + 1);
      mostrar();
    } else if (t.dataset.envelope) {
      const k = t.dataset.envelope, env = t.closest(".envelope"), abrir = !envAbertos.has(k);
      abrir ? envAbertos.add(k) : envAbertos.delete(k);
      env.classList.toggle("aberto", abrir);
      t.setAttribute("aria-expanded", abrir);
      t.querySelector(".env-dica").textContent = abrir ? "fechar" : "abrir";
      env.querySelector(".env-carta").hidden = !abrir;
    } else if (t.dataset.wrap) {
      wrapVer = t.dataset.wrap;
      mostrar();
    } else if (t.dataset.cal) {
      const n = new Date(calVer.ano, calVer.mes + Number(t.dataset.cal), 1);
      calVer = { ano: n.getFullYear(), mes: n.getMonth() };
      $("#cal").innerHTML = calMiolo();
    }
  });
  app.addEventListener("change", e => {
    if (e.target.name === "sug-tipo") { sugTipo = e.target.value; sugResultados = []; sugEscolha = null; sugManual = false; estAberto = null; estPag = 0; estBusca = ""; return mostrar(); }
  });
  app.addEventListener("input", e => {
    if (e.target.id === "cap-range") $("#cap-out").textContent = e.target.value;
    if (e.target.id === "busca-estante") {
      clearTimeout(estTimer); const v = e.target.value;
      estTimer = setTimeout(() => { estBusca = v; estPag = 0; estAberto = null; const p = $("#prateleira"); if (p && rePrateleira) { p.outerHTML = rePrateleira(); pintarLombadas(); } }, 200);
    }
    if (e.target.id === "busca-sug") { clearTimeout(sugTimer); const q = e.target.value; sugTimer = setTimeout(() => buscarSug(q), 350); }
  });

  app.addEventListener("submit", e => {
    e.preventDefault();
    const f = e.target, d = Object.fromEntries(new FormData(f));
    if (f.id === "form-evento") {
      if (!EU) return aviso("Entre na sua conta para criar eventos.");
      tenta(() => DB.novoEvento({ data: d.data, tipo: d.tipo, titulo: d.titulo.trim(), local: d.local.trim(), descricao: d.descricao.trim() }), "Evento salvo.");
    } else if (f.classList.contains("form-edita-filme")) {
      tenta(() => DB.editarFilme(Number(f.dataset.id), { genero: d.genero.trim(), sinopse: d.sinopse.trim(), poster_url: d.poster_url.trim(), streaming: d.streaming.trim(), drive_url: d.drive_url.trim(), trailer_url: d.trailer_url.trim() }), "Filme atualizado.");
    } else if (f.classList.contains("form-avaliar")) {
      const n = Number((f.querySelector("input[name=estrelas]:checked") || {}).value || 0);
      if (!n) return aviso("Escolha de meia a 5 estrelas.");
      tenta(() => DB.avaliar(f.dataset.tipo, f.dataset.item, n, (d.texto || "").trim(), !!d.spoiler, d.vis !== "secreta"), d.vis === "secreta" ? "Review secreta salva" : "Avaliação salva ♡");
    } else if (f.id === "form-sugestao") {
      const base = sugEscolha
        ? { titulo: sugEscolha.titulo, titulo_original: sugEscolha.titulo_original || "", autor: sugEscolha.autor || "", ano: sugEscolha.ano || null, capa_url: sugEscolha.capa_url || "", sinopse: sugEscolha.sinopse || "", pais: sugEscolha.pais || "", genero: sugEscolha.genero || "", fonte: sugTipo === "livro" ? "openlibrary" : "tmdb", fonte_id: sugEscolha.id || null }
        : { titulo: (d.titulo || "").trim(), autor: (d.autor || "").trim(), ano: d.ano ? Number(d.ano) : null, pais: (d.pais || "").trim(), capa_url: (d.capa_url || "").trim(), fonte: "manual", fonte_id: null };
      if (!base.titulo) return aviso("Escreva o título.");
      tenta(async () => { await DB.sugerir({ tipo: sugTipo, ...base, nota: (d.nota || "").trim() }); sugEscolha = null; sugManual = false; estAdd = false; }, "Na estante! ♡");
    } else if (f.id === "form-cap") {
      tenta(() => DB.meuCapitulo(C.livro.id, Number($("#cap-range").value)), "Capítulo salvo.");
    } else if (f.id === "form-mes") {
      const d = $("#dia-sel").value, mm = $("#mes-sel").value; if (!d || !mm) return aviso("Escolha o dia e o mês.");
      tenta(() => DB.meuMes(Number(mm), Number(d)), "Aniversário salvo.");
    }
  });

  if (C.imagens.fundo) document.body.style.setProperty("--fundo-img", `url("${C.imagens.fundo.replace(/"/g, "")}")`);
  mostrar().then(() => {
    let espiou = false; try { espiou = sessionStorage.getItem("telinhas-espiar") === "1"; } catch (_) {}
    if (!EU && !espiou) abrirPerfis();
  });
})();
