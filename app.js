const OLD_REF = "https://avtomektep.kz/?ref=8wle.t9UOasc6O_Z09JKx";
let SET = {name:"Ансар", ref:"https://pocarlife-glitch.github.io/Scripts-PDD/"};
try { SET = Object.assign(SET, JSON.parse(localStorage.getItem("my-scripts-settings") || "{}")); } catch (e) {}
function applySet(t){
  return t.split(OLD_REF).join(SET.ref || "[ваша ссылка]").replace(/Жасұлан|Жасулан/g, SET.name || "[Ваше имя]");
}
function paintBrand(){
  const n = SET.name || "Ваше имя";
  document.getElementById("bn").textContent = n;
  document.getElementById("fa").textContent = n;
  document.title = "Скрипты · " + n;
}
const E = DATA.entries, byId = Object.fromEntries(E.map(e => [e.id, e]));
let lang = "ru";
try { lang = localStorage.getItem("my-scripts-lang") || "ru"; } catch (e) {}
const QUICK = ["привет","онлайн","оффлайн","цены","вождение","всё включено","тесты","сертификат","экзамен","дорого","подумаю","закрытие","договор","доступ","зум","bc1","мото","трактор"];

const norm = s => s.toLowerCase().replace(/ё/g,"е").replace(/офф/g,"оф").replace(/[«»"]/g,"").trim();
function textOf(e){ return applySet((lang === "kz" && e.kz) ? e.kz : e.ru); }
function score(e, q){
  if (!q) return 1;
  const hay = norm(e.title + " " + e.keys + " " + e.group);
  const words = norm(q).split(/\s+/).filter(Boolean);
  let s = 0;
  for (const w of words){ if (!hay.includes(w)) return 0; s += norm(e.title).includes(w) ? 3 : 1; }
  return s;
}
async function copy(text, btn){
  let ok = false;
  try { await navigator.clipboard.writeText(text); ok = true; } catch (err) {}
  if (!ok){
    const pre = btn.closest(".card").querySelector(".msg");
    const r = document.createRange(); r.selectNodeContents(pre);
    const sel = getSelection(); sel.removeAllRanges(); sel.addRange(r);
    try { ok = document.execCommand("copy"); } catch (err) {}
  }
  btn.textContent = ok ? "Скопировано ✓" : "Выделено — нажмите Копировать";
  btn.classList.toggle("done", ok);
  setTimeout(() => { btn.textContent = "Копировать"; btn.classList.remove("done"); }, 1800);
}
function card(e, hit){
  const el = document.createElement("article");
  el.className = "card" + (hit ? " hit" : "");
  const noKz = lang === "kz" && !e.kz;
  el.innerHTML = `<div class="card-head"><h3></h3></div><pre class="msg"></pre>
    <div class="row"><button class="btn">Копировать</button><button class="btn ghost more">Показать целиком</button>${noKz ? '<span class="hint">Только на русском</span>' : ""}</div>`;
  el.querySelector("h3").textContent = e.title;
  el.querySelector(".msg").textContent = textOf(e);
  el.querySelector(".btn").addEventListener("click", ev => copy(textOf(e), ev.currentTarget));
  const more = el.querySelector(".more");
  more.addEventListener("click", () => { el.classList.toggle("open"); more.textContent = el.classList.contains("open") ? "Свернуть" : "Показать целиком"; });
  return el;
}
function renderList(){
  const q = document.getElementById("q").value;
  const list = document.getElementById("list"); list.innerHTML = "";
  let items = E.map(e => [e, score(e, q)]).filter(x => x[1] > 0);
  if (q) items.sort((a, b) => b[1] - a[1]);
  if (!items.length){ list.innerHTML = '<p class="empty">Ничего не нашлось. Попробуйте другое слово: «цена», «онлайн», «экзамен».</p>'; return; }
  let last = null;
  items.forEach(([e], i) => {
    if (!q && e.group !== last){ const h = document.createElement("p"); h.className = "group-title"; h.textContent = e.group; list.appendChild(h); last = e.group; }
    list.appendChild(card(e, q && i === 0));
  });
  const n = document.createElement("p"); n.className = "note";
  n.textContent = "Цены и график на 23.10.2026. Перед отправкой сверяйте с рабочей группой: график Алматы, цену BC1, вождение 4+1 и стаж для DE.";
  list.appendChild(n);
}
function renderFlow(){
  const f = document.getElementById("flow"); f.innerHTML = "";
  DATA.flow.forEach((s, i) => {
    const st = document.createElement("section"); st.className = "step";
    st.innerHTML = `<h2><span class="flow-num">${i + 1}.</span></h2><p></p>`;
    st.querySelector("h2").append(s.step); st.querySelector("p").textContent = s.text;
    s.branches.forEach(b => {
      const d = document.createElement("details");
      const sm = document.createElement("summary"); sm.textContent = b.when; d.appendChild(sm);
      d.addEventListener("toggle", () => { if (d.open && d.children.length === 1) b.ids.forEach(id => d.appendChild(card(byId[id]))); });
      st.appendChild(d);
    });
    f.appendChild(st);
  });
}
function setLang(l){
  lang = l; try { localStorage.setItem("my-scripts-lang", l); } catch (e) {}
  document.getElementById("lang-ru").setAttribute("aria-pressed", l === "ru");
  document.getElementById("lang-kz").setAttribute("aria-pressed", l === "kz");
  renderList(); renderFlow();
}
function setTab(t){
  const flow = t === "flow";
  document.getElementById("tab-list").setAttribute("aria-pressed", !flow);
  document.getElementById("tab-flow").setAttribute("aria-pressed", flow);
  document.getElementById("list").hidden = flow; document.getElementById("flow").hidden = !flow;
  ["search-row","hint","chips"].forEach(id => document.getElementById(id).hidden = flow);
}
const chips = document.getElementById("chips");
QUICK.forEach(w => { const c = document.createElement("button"); c.className = "chip"; c.textContent = w;
  c.addEventListener("click", () => { document.getElementById("q").value = w; renderList(); }); chips.appendChild(c); });
const qi = document.getElementById("q");
qi.addEventListener("input", renderList);
qi.addEventListener("keydown", ev => { if (ev.key === "Enter"){ ev.preventDefault(); const b = document.querySelector("#list .card .btn"); if (b) b.click(); } });
document.getElementById("lang-ru").onclick = () => setLang("ru");
document.getElementById("lang-kz").onclick = () => setLang("kz");
document.getElementById("tab-list").onclick = () => setTab("list");
document.getElementById("tab-flow").onclick = () => setTab("flow");
document.getElementById("open-set").onclick = () => {
  const p = document.getElementById("set"); p.hidden = !p.hidden;
  document.getElementById("s-name").value = SET.name; document.getElementById("s-ref").value = SET.ref;
};
document.getElementById("s-save").onclick = () => {
  SET.name = document.getElementById("s-name").value.trim(); SET.ref = document.getElementById("s-ref").value.trim();
  try { localStorage.setItem("my-scripts-settings", JSON.stringify(SET)); } catch (e) {}
  document.getElementById("set").hidden = true; paintBrand(); renderList(); renderFlow();
};
paintBrand();
setLang(lang === "kz" ? "kz" : "ru");
