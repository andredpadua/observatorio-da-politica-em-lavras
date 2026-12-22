/* Visual de rede social: monta o cabeçalho, a coluna da direita e o topo dos cartões por cima do index.html.
   Só reorganiza o que a página já mostra; dados, curtidas, comentários e compartilhar continuam nos arquivos deles. */
(() => {
 const previa = document.currentScript.dataset.previa !== undefined;
 const $ = id => document.getElementById(id);
 const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
 const novo = (t, id, h) => { const e = document.createElement(t); if (id) e.id = id; e.innerHTML = h; return e; };
 const D = {
  hoje: "M3 11 12 3.5 21 11M5.5 9.5V20h13V9.5M10 20v-6h4v6",
  apuracao: "M6 3.5h8.5L19 8v12.5H6ZM14 3.5V8.5h5M9 12.5h7M9 16h7",
  camara: "M3 9.5 12 4l9 5.5ZM5.5 10v7.5M10 10v7.5M14 10v7.5M18.5 10v7.5M3 20.5h18",
  vereadores: "M9 4.5a3.5 3.5 0 1 1 0 7 3.5 3.5 0 0 1 0-7ZM2.5 20c0-3.8 2.8-6 6.5-6s6.5 2.2 6.5 6M16 5a3.2 3.2 0 0 1 0 6.2M18 14.5c2.2.8 3.5 2.7 3.5 5.5",
  prefeitura: "M4 20.5V8l8-4.5L20 8v12.5M2.5 20.5h19M8 11h2M14 11h2M8 15h2M14 15h2M11 20.5v-3h2v3",
  dinheiro: "M3 6.5h18v11H3ZM12 9.5a2.5 2.5 0 1 1 0 5 2.5 2.5 0 0 1 0-5ZM6 9.5v0M18 14.5v0",
  demandas: "M4 10v4.5h3.5L16 19V5.5L7.5 10ZM19 9.5a4 4 0 0 1 0 5.5M8 14.5 9.5 20",
  agenda: "M4 6h16v14.5H4ZM4 10.5h16M8.5 3.5V8M15.5 3.5V8",
  tempo: "M7 18.5a4 4 0 0 1-.3-8A5.5 5.5 0 0 1 17.3 10 4.3 4.3 0 0 1 17 18.5Z",
  comentarios: "M4 4.5h16V16H11l-5 4v-4H4Z",
  instalar: "M7 3h10v18H7ZM11 18h2",
  obras: "M4 20.5 9.5 8h5L20 20.5M8 12h8M6.2 16h11.6M12 3v2",
  busca: "M10.5 4a6.5 6.5 0 1 1 0 13 6.5 6.5 0 0 1 0-13ZM15.5 15.5 21 21"
 };
 const ic = k => `<svg class="rs-ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${D[k] || D.busca}"/></svg>`;

 /* ---------- cabeçalho ---------- */
 const ATALHOS = [["hoje", "Início"], ["camara", "Câmara"], ["prefeitura", "Prefeitura"], ["agenda", "Agenda"], ["comentarios", "Comentar"]];
 const topo = novo("header", "rs-topo", `<a class="rs-marca" href="#hoje"><img src="icon-192.png" alt="" width="44" height="44"><b>Observatório da Política em Lavras</b></a>
  <button type="button" id="rs-busca" aria-label="Pesquisar no site">${ic("busca")}<span>Pesquisar</span></button>
  <nav class="rs-atalhos" aria-label="Atalhos">${ATALHOS.map(([k, n]) => `<a href="#${k}" data-k="${k}">${ic(k)}<span>${n}</span></a>`).join("")}</nav>`);
 document.body.prepend(topo);
 topo.querySelector(".rs-marca").after($("menu-btn"));
 $("rs-busca").addEventListener("click", () => { location.hash = "#lupa"; setTimeout(() => document.querySelector("#lp-form input")?.focus(), 60); });
 for (const a of document.querySelectorAll("#menu a")) a.querySelector("svg")?.remove(), a.insertAdjacentHTML("afterbegin", ic(a.hash.slice(1)));
 const marca = () => { const k = document.querySelector("#menu [aria-current=page]")?.hash.slice(1); for (const a of topo.querySelectorAll("[data-k]")) a.dataset.k === k ? a.setAttribute("aria-current", "page") : a.removeAttribute("aria-current"); };
 addEventListener("hashchange", marca); marca();

 if (previa) {
  const p = novo("p", "rs-previa", `<b>Prévia do visual novo.</b> <a href="./">Ver o visual atual</a>`), l = p.querySelector("a");
  const liga = () => { l.href = "./" + location.hash; }; addEventListener("hashchange", liga); liga();
  document.querySelector(".canal").before(p);
 }

 /* ---------- capa e caixa de comentário na página inicial ---------- */
 const heroi = document.querySelector("#hoje > .hero");
 heroi.before(novo("div", "rs-capa", `<div class="rs-foto"></div><div class="rs-nome"><img src="icon-192.png" alt="" width="120" height="120"><div><b>Observatório da Política em Lavras</b><span>por @andredpadua</span></div></div>`));
 const caixa = novo("div", "rs-escreva", `<img src="icon-192.png" alt="" width="52" height="52"><a href="#comentarios">O que você quer dizer sobre Lavras?</a>`);
 heroi.after(caixa);
 caixa.querySelector("a").addEventListener("click", () => setTimeout(() => { const t = $("cg-n"); t?.scrollIntoView({block: "center"}); t?.focus({preventScroll: true}); }, 60));

 /* ---------- coluna da direita ---------- */
 const agora = new Date(); agora.setHours(0, 0, 0, 0);
 const data = s => { const [y, m, d] = String(s).split("-").map(Number); return new Date(y, (m || 12) - 1, d || 28); };
 const datas = LAVRAS.agenda.filter(x => data(x.data) >= agora).sort((x, y) => data(x.data) - data(y.data)).slice(0, 3);
 const gente = typeof PERFIS === "undefined" ? [] : PERFIS.perfis.filter(p => p.ativo);
 const lado = novo("aside", "rs-lado", `<section class="rs-canal"></section>
  ${datas.length ? `<section><h2>Próximas datas</h2>${datas.map(x => `<a class="rs-data" href="#agenda"><b>${esc(x.rotulo)}</b><span>${esc(x.evento)}</span></a>`).join("")}</section>` : ""}
  ${gente.length ? `<section><h2>Vereadores</h2>${gente.map(p => `<a class="rs-gente" href="#vereadores/ver-${p.id}">${p.foto ? `<img src="${esc(p.foto)}" alt="" loading="lazy" width="48" height="48">` : `<i></i>`}<span><b>${esc(p.nome)}</b>${esc(p.partido)}</span></a>`).join("")}</section>` : ""}`);
 lado.setAttribute("aria-label", "Agenda e vereadores");
 lado.firstElementChild.append(...[...document.querySelector(".canal .wrap").children].map(x => x.cloneNode(true)));
 $("sobre").before(lado);

 /* ---------- topo de cada cartão: símbolo do assunto, tema e data ---------- */
 const TEMAS = [[/c[âa]mara|veto|projeto|lei/i, "camara", "#6a3fb5"], [/prefeitura/i, "prefeitura", "#1f5fae"], [/dinheiro|compra/i, "dinheiro", "#2c7a4b"], [/obra|servi/i, "obras", "#b4540a"], [/demanda|cobra/i, "demandas", "#b3324b"], [/fiscaliza/i, "apuracao", "#0f7078"], [/secretaria/i, "prefeitura", "#1f5fae"]];
 const PADRAO = {demandas: ["demandas", "#b3324b"], prefeitura: ["prefeitura", "#1f5fae"]};
 function cartoes() {
  for (const e of document.querySelectorAll(".div article:not(.perfil), .div .items > div")) {
   if (e.querySelector(":scope > .rs-cab")) continue;
   const partes = [...e.querySelectorAll(":scope > .selo, :scope > .tag, :scope > .when")]; if (!partes.length) continue;
   const tema = e.querySelector(":scope > .tag")?.textContent || "", t = TEMAS.find(x => x[0].test(tema)), [k, cor] = t ? t.slice(1) : PADRAO[e.closest(".div").id] || ["hoje", "#1f5fae"];
   const c = novo("div", "", `<span class="rs-av" style="--c:${cor}">${ic(k)}</span><div></div>`); c.className = "rs-cab";
   if (e.closest(".rank")) partes.push(...e.querySelectorAll(":scope > .src"));
   c.lastElementChild.append(...partes); e.prepend(c);
  }
  /* ordem dos botões: curtir, comentar, compartilhar */
  for (const g of document.querySelectorAll(".cc-acoes")) { const m = g.querySelector(".cm-bt"), s = g.querySelector(".cc-bt:not(.cm-bt):not(.ct-bt)"); if (m && s && s.nextElementSibling === m) g.insertBefore(m, s); }
 }
 let fila; new MutationObserver(() => { clearTimeout(fila); fila = setTimeout(cartoes, 30); }).observe(document.body, {childList: true, subtree: true});
 cartoes();
})();
