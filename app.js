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
const GROUPS = [...new Set(E.map(e => e.group))];
let group = GROUPS[0];
try { const g = localStorage.getItem("my-scripts-group"); if (GROUPS.includes(g)) group = g; } catch (e) {}
function renderCats(){
  const nav = document.getElementById("cats"); nav.innerHTML = "";
  GROUPS.forEach(g => {
    const b = document.createElement("button"); b.type = "button"; b.className = "cat";
    b.setAttribute("aria-pressed", g === group);
    const s = document.createElement("span"); s.textContent = g;
    const n = document.createElement("span"); n.className = "n"; n.textContent = E.filter(e => e.group === g).length;
    b.append(s, n);
    b.addEventListener("click", () => {
      group = g; try { localStorage.setItem("my-scripts-group", g); } catch (e) {}
      renderCats(); renderList(); window.scrollTo({top: 0});
    });
    nav.appendChild(b);
  });
}
function renderList(){
  const list = document.getElementById("list"); list.innerHTML = "";
  const h = document.createElement("p"); h.className = "group-title"; h.textContent = group; list.appendChild(h);
  E.filter(e => e.group === group).forEach(e => list.appendChild(card(e)));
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
