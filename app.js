const OLD_REF = "https://avtomektep.kz/?ref=8wle.t9UOasc6O_Z09JKx";
let SET = {name:"", ref:""};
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

function textOf(e){ return applySet((lang === "kz" && e.kz) ? e.kz : e.ru); }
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
function card(e){
  const el = document.createElement("article");
  el.className = "card";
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
const G = names => e => names.includes(e.group);
const I = ids => e => ids.includes(e.id);
const ONLINE = ["promo25_online","online","online_steps","bc1_online","zoom","dist_only","where_what"];
const OFFLINE = ["promo25_offline","offline_alm","offline_shym","offline_how","offline_ast_full","offline_ridder","offline_partner","bc1_both"];
const CAT_A = ["cat_a","cat_a1","moto_a_moped","moto","moto_drive","b_a1"];
const CAT_B = ["cat_b","cat_be","b_b1","b_a1","e_cat","cat_bc1","bc1_online","bc1_both","t_profi","promo25_bc1"];
const CAT_C = ["cat_c","cat_c1","cat_ce","cat_c1e","ce_only","cede","e_cat","cat_bc1","bc1_online","bc1_both","t_profi","promo25_bc1"];
const CAT_D = ["cat_d","cat_d1","cat_d1e","cat_de","d1","cede","e_cat"];
const CAT_OTHER = ["tractor","instructor","adr"];
const MENU = [
  {name:"Онлайн", test: I(ONLINE)},
  {name:"Офлайн", test: I(OFFLINE)},
  {name:"Категории", test: G(["Категории","Доп. услуги"]), sub:[
    {name:"A · A1", test: I(CAT_A)},
    {name:"B · B1 · BE", test: I(CAT_B)},
    {name:"C · C1 · CE · C1E", test: I(CAT_C)},
    {name:"D · D1 · DE · D1E", test: I(CAT_D)},
    {name:"Другое", test: I(CAT_OTHER)}
  ]},
  {name:"Тарифы", test: G(["Тарифы"])},
  {name:"Начало и вопросы", test: G(["Начало","Вопросы"])},
  {name:"Возражения", test: G(["Возражения"])},
  {name:"Закрытие и дожим", test: G(["Закрытие","Дожим","Продажи"])},
  {name:"После оплаты", test: G(["После оплаты"])},
  {name:"Вождение", test: G(["Вождение"])},
  {name:"Avtomektep", test: G(["Avtomektep"])}
];
const GROUP_ORDER = [...new Set(E.map(e => e.group))];
let current = MENU[0].name, subCur = "Все";
try {
  const m = localStorage.getItem("my-scripts-menu"), s = localStorage.getItem("my-scripts-sub") || "Все";
  const top = MENU.find(x => x.name === m);
  if (top){ current = m; if (top.sub && top.sub.some(x => x.name === s)) subCur = s; }
} catch (e) {}
function activeTest(){
  const m = MENU.find(x => x.name === current);
  if (m.sub){ const s = m.sub.find(x => x.name === subCur); if (s) return s.test; }
  return m.test;
}
function pick(top, sub){
  current = top; subCur = sub;
  try { localStorage.setItem("my-scripts-menu", top); localStorage.setItem("my-scripts-sub", sub); } catch (e) {}
  renderCats(); renderList(); window.scrollTo({top: 0});
}
function catBtn(label, count, active, onclick){
  const b = document.createElement("button"); b.type = "button"; b.className = "cat";
  b.setAttribute("aria-pressed", active);
  const s = document.createElement("span"); s.textContent = label;
  const n = document.createElement("span"); n.className = "n"; n.textContent = count;
  b.append(s, n); b.addEventListener("click", onclick);
  return b;
}
function renderCats(){
  const nav = document.getElementById("cats"); nav.innerHTML = "";
  MENU.forEach(m => {
    nav.appendChild(catBtn(m.name, E.filter(m.test).length, m.name === current && subCur === "Все", () => pick(m.name, "Все")));
    if (m.sub){
      m.sub.forEach(s => nav.appendChild(catBtn("↳ " + s.name, E.filter(s.test).length, m.name === current && subCur === s.name, () => pick(m.name, s.name))));
    }
  });
}
function renderList(){
  const list = document.getElementById("list"); list.innerHTML = "";
  const items = E.filter(activeTest()).sort((a, b) => GROUP_ORDER.indexOf(a.group) - GROUP_ORDER.indexOf(b.group));
  let last = null;
  items.forEach(e => {
    if (e.group !== last){ const h = document.createElement("p"); h.className = "group-title"; h.textContent = e.group; list.appendChild(h); last = e.group; }
    list.appendChild(card(e));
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
  document.getElementById("cats").hidden = flow;
}
document.getElementById("lang-ru").onclick = () => setLang("ru");
document.getElementById("lang-kz").onclick = () => setLang("kz");
document.getElementById("tab-list").onclick = () => setTab("list");
document.getElementById("tab-flow").onclick = () => setTab("flow");
document.getElementById("open-set").onclick = () => {
  const p = document.getElementById("set"); p.hidden = !p.hidden; fitNav();
  document.getElementById("s-name").value = SET.name; document.getElementById("s-ref").value = SET.ref;
};
document.getElementById("s-save").onclick = () => {
  SET.name = document.getElementById("s-name").value.trim(); SET.ref = document.getElementById("s-ref").value.trim();
  try { localStorage.setItem("my-scripts-settings", JSON.stringify(SET)); } catch (e) {}
  document.getElementById("set").hidden = true; paintBrand(); renderList(); renderFlow(); fitNav();
};
function fitNav(){ document.documentElement.style.setProperty("--hh", document.querySelector("header").offsetHeight + "px"); }
addEventListener("resize", fitNav);
paintBrand();
renderCats();
fitNav();
setLang(lang === "kz" ? "kz" : "ru");
