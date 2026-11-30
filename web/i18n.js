/* 画面の言語切り替え。
   画面は日本語で組み立て、英語のときだけ、表示された文字を辞書（lang-en.js）で置き換える。
   辞書のキーの {} は差し込み（数値・名前など）。差し込まれた部分も辞書にあれば訳す。
   辞書に無い文は日本語のまま出る（壊れない）。 */
(() => {
  const pick = () => { try { const v = localStorage.getItem("lv-lang"); if (v === "ja" || v === "en") return v; } catch { } return /^ja\b/i.test(navigator.language || "") ? "ja" : "en"; };
  const LANG = window.MH_LANG = pick();
  document.documentElement.lang = LANG;
  window.setLang = l => { try { localStorage.setItem("lv-lang", l); } catch { } location.reload(); };
  const id = s => s;
  window.tr = window.trText = id; window.trDom = () => { };
  if (LANG !== "en" || !window.MH_EN) return;

  const JP = /[぀-ヿ一-鿿！-～]/;
  const DICT = new Map(Object.entries(window.MH_EN));
  // {} を含むキーは「決まった文字の並び」として先頭から順に探す（正規表現は長い文で固まるので使わない）
  const PATS = [...DICT.keys()].filter(k => k.includes("{}") && k.replace(/\{\}/g, "").trim())
    .map(k => ({ k, p: k.split("{}"), n: k.replace(/\{\}/g, "").length })).sort((a, b) => b.n - a.n);
  const match = (s, p, rev) => {
    if (p.length === 1) return s === p[0] ? [] : null;
    const last = p[p.length - 1];
    if (!s.startsWith(p[0]) || !s.endsWith(last) || s.length < p[0].length + last.length) return null;
    const end = s.length - last.length, out = [];
    let pos = p[0].length;
    for (let i = 1; i < p.length - 1; i++) {
      // rev のときは、残りの決まった文字が収まる範囲で、いちばん右を探す（入れ子の括弧向け）
      const lim = end - p.slice(i + 1, -1).reduce((a, x) => a + x.length, 0) - p[i].length;
      const j = !p[i] ? pos : rev ? s.lastIndexOf(p[i], lim) : s.indexOf(p[i], pos);
      if (rev && j < pos) return null;
      if (j < 0 || j > end) return null;
      out.push(s.slice(pos, j)); pos = j + p[i].length;
    }
    if (pos > end) return null;
    out.push(s.slice(pos, end));
    return out;
  };
  // 太字などをはさんだ文は、文ごと訳す（英語は語順が違うため）。{b} は太字などの要素、{} は差し込みの文字。
  // 訳では {b0}{b1}… と {0}{1}… で並べ替えられる
  const SENT = Object.entries(window.MH_EN_SENT || {}).map(([k, v]) => ({ p: k.replace(/\{b\}/g, "\u0001").split("{}"), v }));
  const SINL = new Set(["B", "STRONG", "EM", "CODE", "A", "SPAN"]);
  function sentence(el) {
    if (!SENT.length || el.dataset.trs) return;
    const kids = [...el.childNodes], inl = [], lead = [], tail = [];
    let sig = "";
    for (const c of kids) {
      if (c.nodeType === 3) sig += c.nodeValue;
      else if (c.nodeType === 1 && SINL.has(c.tagName) && !c.classList.contains("dot") && !c.classList.contains("lab")) { inl.push(c); sig += "\u0001"; }
      else if (c.nodeType === 1 && !sig.trim() && !inl.length) lead.push(c);
      else if (c.nodeType === 1) tail.push(c);
    }
    sig = sig.trim();
    if (!inl.length || !JP.test(sig.replace(/\u0001/g, ""))) return;
    for (const { p, v } of SENT) {
      const m = match(sig, p);
      if (!m) continue;
      const out = [...lead], used = new Set();
      for (const part of v.split(/(\{b?\d\})/)) {
        const t = part.match(/^\{(b?)(\d)\}$/);
        if (!t) { if (part) out.push(document.createTextNode(part)); continue; }
        if (t[1]) { const e = inl[+t[2]]; if (e && !used.has(e)) { used.add(e); out.push(e); } }
        else out.push(document.createTextNode(tr((m[+t[2]] || "").replace(/\u0001/g, ""))));
      }
      inl.forEach(e => used.has(e) || out.push(e));
      el.replaceChildren(...out, ...tail);
      el.dataset.trs = "1";
      return;
    }
  }
  const cache = new Map();

  function tr(s) {
    if (!s || !JP.test(s)) return s;
    let r = cache.get(s);
    if (r !== undefined) return r;
    const m0 = s.match(/^(\s*)([\s\S]*?)(\s*)$/), core = m0[2];
    r = DICT.get(core);
    if (r === undefined) {
      // 当てはまる型をすべて試し、日本語がいちばん残らない訳を選ぶ（同じなら決まった文字が多い型）
      const jp = x => (x.match(/[\u3001-\u303f\u3040-\u30ff\u4e00-\u9fff\uff01-\uff5e]/g) || []).length;
      let best = Infinity;
      for (const p of PATS) {
        for (const rev of p.p.length > 2 ? [false, true] : [false]) {
          const m = match(core, p.p, rev);
          if (!m) continue;
          let i = 0;
          const w = DICT.get(p.k).replace(/\{\}/g, () => tr(m[i++] || "")), c = jp(w);
          if (c < best) { best = c; r = w; }
        }
        if (best === 0) break;
      }
      // 「、」で並べた一覧は1つずつ（「、」を含む項目もあるので、長くつなげて辞書にあるものを優先）
      if ((r === undefined || best > 0) && core.includes("、")) {
        const ps = core.split("、"), out = [];
        for (let i = 0; i < ps.length;) {
          let j = ps.length;
          for (; j > i + 1; j--) if (DICT.has(ps.slice(i, j).join("、"))) break;
          out.push(tr(ps.slice(i, j).join("、"))); i = j;
        }
        const w = out.join(", ");
        if (r === undefined || jp(w) < best) r = w;
      }
    }
    if (r === undefined) {
      // 前後の数字・時刻（「生きている 2」「22:35:51 確認中」など）を外して訳す
      const n = core.match(/^([\d:.,/%\s]*\d[\d:.,/%]*\s+)?([\s\S]*?\S)(\s+[\d.,/%]+(?:\s*[KMGT]?B)?)?$/);
      if (n && (n[1] || n[3])) { const h = tr(n[2]); if (h !== n[2]) r = (n[1] || "") + h + (n[3] || ""); }
    }
    if (r !== undefined) r = r.replace(/\b1 (model|item|place|file|group|copy)s\b/g, "1 $1");   // 1 models → 1 model
    r = r === undefined ? s : m0[1] + r + m0[3];
    if (cache.size > 5000) cache.clear();
    cache.set(s, r);
    return r;
  }
  // 複数行の文章（AI に送る文など）は、丸ごと → 1行ずつの順で訳す
  const trText = s => { if (!s || !JP.test(s)) return s; if (!s.includes("\n") || DICT.has(s.trim())) return tr(s); return s.split("\n").map(tr).join("\n"); };
  window.tr = tr; window.trText = trText; window.trDom = n => walk(n);

  const ATTRS = ["title", "placeholder", "aria-label", "data-tip"];
  const SKIP = new Set(["SCRIPT", "STYLE", "TEXTAREA", "INPUT"]), INL = new Set(["B", "STRONG", "EM", "A", "CODE"]);
  function walk(root) {
    if (root.nodeType === 3) { const v = root.nodeValue, w = trText(v); if (w !== v) root.nodeValue = w; return; }
    if (root.nodeType === 11) { const ps = new Set(); root.querySelectorAll("b,strong,em,code,a,span").forEach(e => e.parentElement && ps.add(e.parentElement)); ps.forEach(p => p.nodeType === 1 && sentence(p)); [...root.childNodes].forEach(walk); return; }
    if (root.nodeType !== 1 || SKIP.has(root.tagName)) return;
    if (SENT.length) { const ps = new Set(); root.querySelectorAll("b,strong,em,code,a,span").forEach(e => e.parentElement && ps.add(e.parentElement)); ps.forEach(sentence); }
    fixAttrs(root);
    const tw = document.createTreeWalker(root, NodeFilter.SHOW_TEXT | NodeFilter.SHOW_ELEMENT, {
      acceptNode: n => n.nodeType === 1 && SKIP.has(n.tagName) ? (fixAttrs(n), NodeFilter.FILTER_REJECT) : NodeFilter.FILTER_ACCEPT });
    for (let n = tw.nextNode(); n; n = tw.nextNode()) {
      if (n.nodeType === 1) { fixAttrs(n); continue; }
      const v = n.nodeValue;
      let w = trText(v);
      if (w !== v) {
        // 日本語は語の間に空白が無いので、太字などと隣り合う所に空白を足す（as a wholeinto → as a whole into）
        const el = x => x && x.nodeType === 1 && INL.has(x.tagName);
        if (el(n.previousSibling) && /^[\w"(]/.test(w)) w = " " + w;
        if (el(n.nextSibling) && /[\w,.)"]$/.test(w)) w = w + " ";
        n.nodeValue = w;
      }
    }
  }
  function fixAttrs(el) {
    for (const a of ATTRS) { const v = el.getAttribute(a); if (v && JP.test(v)) { const w = trText(v); if (w !== v) el.setAttribute(a, w); } }
  }
  const mo = new MutationObserver(list => {
    for (const m of list) {
      if (m.type === "characterData") walk(m.target);
      else if (m.type === "attributes") fixAttrs(m.target);
      else m.addedNodes.forEach(walk);
    }
  });
  const start = () => { walk(document.body); mo.observe(document.body, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ATTRS }); document.title = tr(document.title); };
  document.body ? start() : document.addEventListener("DOMContentLoaded", start);
})();
