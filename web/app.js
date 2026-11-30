"use strict";
/* Model Holder — 画面 */
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const fmtB = n => { n = +n || 0; const u = ["B", "KB", "MB", "GB", "TB"]; let i = 0; while (n >= 1024 && i < 4) { n /= 1024; i++; } return (i < 2 ? n.toFixed(0) : n.toFixed(n >= 100 ? 0 : 1)) + " " + u[i]; };
const fmtT = s => { s = Math.max(0, Math.round(s)); const [S, M, H] = window.MH_LANG === "en" ? ["s", "m ", "h "] : ["秒", "分", "時間"]; if (s < 60) return s + S; if (s < 3600) return Math.floor(s / 60) + M + (s % 60 ? (s % 60) + S : ""); return Math.floor(s / 3600) + H + Math.floor(s % 3600 / 60) + M.trim(); };
const sleep = ms => new Promise(r => setTimeout(r, ms));

const P = {
  home: "M3 11l9-7 9 7v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z",
  cube: "M12 2l9 5v10l-9 5-9-5V7z M3 7l9 5 9-5 M12 12v10",
  down: "M12 3v12 M7 10l5 5 5-5 M4 21h16",
  bolt: "M13 2L4 14h7l-1 8 9-12h-7z",
  gear: "M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6z M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z",
  menu: "M4 6h16 M4 12h16 M4 18h16", x: "M6 6l12 12 M18 6L6 18", check: "M5 12l5 5L20 7",
  globe: "M12 3a9 9 0 1 0 0 18a9 9 0 0 0 0-18M3 12h18M12 3c2.5 2.7 3.8 5.7 3.8 9s-1.3 6.3-3.8 9M12 3c-2.5 2.7-3.8 5.7-3.8 9s1.3 6.3 3.8 9",
  chart: "M4 20V10M10 20V4M16 20v-7M22 20H2",
  tag: "M3 12V4h8l9 9-8 8zM7.5 7.5h.01",
  chevron: "M9 6l6 6-6 6",
  image: "M4 5h16v14H4zM4 15l4-4 4 4 3-3 5 5M15 9h.01",
  chat: "M4 5h16v11H8l-4 4z",
  help: "M12 21a9 9 0 1 0 0-18a9 9 0 0 0 0 18M9.5 9.2a2.6 2.6 0 0 1 5 .9c0 1.7-2.5 2.2-2.5 3.9M12 17h.01",
  layers: "M12 3 2 8l10 5 10-5zM2 13l10 5 10-5M2 17.5l10 5 10-5",
  folder: "M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z",
  hdd: "M3 13h18 M5 5h14l2 8v6a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1v-6z M7 17h.01 M11 17h.01",
  search: "M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14z M21 21l-4.3-4.3",
  vault: "M4 4h16v16H4z M12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6z M12 9V7 M12 17v-2 M9 12H7 M17 12h-2",
  archive: "M3 4h18v4H3z M5 8v12h14V8 M10 12h4",
  undo: "M9 14L4 9l5-5 M4 9h11a5 5 0 0 1 0 10h-3",
  out: "M12 15V3 M7 8l5-5 5 5 M5 21h14",
  shield: "M12 2l8 4v6c0 5-3.5 8.5-8 10-4.5-1.5-8-5-8-10V6z M9 12l2 2 4-4",
  trash: "M3 6h18 M8 6V4h8v2 M19 6l-1 14H6L5 6",
  play: "M7 4l13 8-13 8z", pause: "M7 4h3v16H7z M14 4h3v16h-3z",
  copy: "M8 8h12v12H8z M4 16V4h12", plus: "M12 5v14 M5 12h14", chev: "M9 6l6 6-6 6",
  refresh: "M21 12a9 9 0 1 1-3-6.7L21 8 M21 3v5h-5",
  logout: "M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4 M16 17l5-5-5-5 M21 12H9",
  alert: "M12 9v4 M12 17h.01 M10.3 3.9L1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z",
  info: "M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20z M12 16v-4 M12 8h.01",
  key: "M15 7a4 4 0 1 1-3.9 5H3v3h3v3h3v-3h2.1A4 4 0 0 1 15 7z",
  file: "M14 3H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9z M14 3v6h6",
  up: "M12 19V5 M5 12l7-7 7 7", dn: "M12 5v14 M5 12l7 7 7-7", top: "M5 4h14 M12 20V9 M6 14l6-6 6 6", link: "M10 14a5 5 0 0 0 7 0l3-3a5 5 0 0 0-7-7l-1 1 M14 10a5 5 0 0 0-7 0l-3 3a5 5 0 0 0 7 7l1-1",
  edit: "M4 20h4L19 9l-4-4L4 16z", dots: "M5 12h.01 M12 12h.01 M19 12h.01", sort: "M7 4v16 M3 16l4 4 4-4 M17 20V4 M13 8l4-4 4 4", dot0: "", move: "M5 9l-3 3 3 3 M2 12h14 M13 5h6a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2h-6", clock: "M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20z M12 6v6l4 2",
};
const ic = (n, c = "") => `<svg class="ic ${c}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="${P[n] || ""}"/></svg>`;

const NAV = [
  { id: "home", label: "ホーム", ic: "home", sub: "保管の状況をひと目で" },
  { id: "models", label: "モデル", ic: "cube", sub: "保管・使う場所へ戻す・書き出し" },
  { id: "download", label: "ダウンロード", ic: "down", sub: "新しいモデルを直接保管庫へ" },
  { id: "map", label: "状態", ic: "layers", sub: "保存先ごとの中身・重なり・容量", side: true },
  { id: "jobs", label: "作業", ic: "bolt", sub: "途中で止まっても続きから再開できます" },
  { id: "settings", label: "設定", ic: "gear", sub: "保存場所・Ollama・パスワード" },
];

const S = { view: "home", d: null, sig: "", open: new Set(), logs: new Set(), q: "", filter: "all", entered: true,
  dl: { q: "", res: null, targets: null, ollama: false, temp: "" } };

/* ─── 通信 ─── */
async function api(path, body) {
  const opt = body === undefined ? {} : { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) };
  let r;
  const ac = new AbortController(), tm = setTimeout(() => ac.abort(), path.startsWith("state") ? 12000 : 120000);
  try { r = await fetch("/api/" + path, { ...opt, signal: ac.signal }); }
  catch { throw new Error("サーバーに接続できません（start.bat が動いているか確認）"); }
  finally { clearTimeout(tm); }
  let j = {};
  try { j = await r.json(); } catch {}
  if (r.status === 401 && path !== "auth") { authScreen(false); throw new Error(j.error || "ログインが必要です"); }
  if (!r.ok) throw new Error(j.error || "エラー（HTTP " + r.status + "）");
  return j;
}

/* ─── トースト・モーダル ─── */
/* 差分だけ書き換える（丸ごと作り直さないので、表示がチラつかない） */
const keyOf = n => n.nodeType === 1 ? n.getAttribute("data-key") : null;
function morph(el, html) {
  const t = document.createElement("template");
  t.innerHTML = html;
  trDom(t.content);   // 英語表示のときは、差し替える前に訳しておく（訳した文字を日本語に戻さない）
  patchKids(el, t.content);
}
function patchKids(a, b) {
  const keyed = new Map();
  a.childNodes.forEach(c => { const k = keyOf(c); if (k) keyed.set(k, c); });
  let cur = a.firstChild;
  for (const y of [...b.childNodes]) {
    const k = keyOf(y);
    let x = null;
    if (k) { x = keyed.get(k) || null; if (x) { keyed.delete(k); if (x !== cur) a.insertBefore(x, cur); } }
    else if (cur && !keyOf(cur) && cur.nodeType === y.nodeType && cur.nodeName === y.nodeName) x = cur;
    if (!x) { a.insertBefore(y.cloneNode(true), cur); continue; }
    cur = x.nextSibling;
    patchNode(x, y);
  }
  while (cur) { const n = cur.nextSibling; cur.remove(); cur = n; }
}
function patchNode(x, y) {
  if (x.nodeType !== 1) { if (x.nodeValue !== y.nodeValue) x.nodeValue = y.nodeValue; return; }
  for (const at of [...x.attributes]) if (!y.hasAttribute(at.name)) x.removeAttribute(at.name);
  for (const at of y.attributes) if (x.getAttribute(at.name) !== at.value) x.setAttribute(at.name, at.value);
  if (x === document.activeElement && /INPUT|TEXTAREA/.test(x.tagName)) return;
  if (x.tagName === "TEXTAREA" || x.tagName === "INPUT") return;
  patchKids(x, y);
}

function toast(msg, type = "ok", action) {
  const t = document.createElement("div");
  t.className = "toast " + type;
  t.innerHTML = ic(type === "ok" ? "check" : type === "bad" ? "alert" : "info") + `<span class="grow">${esc(msg)}</span>` +
    (action ? `<button class="btn sm ghost">${esc(action.label)}</button>` : "");
  if (action) t.querySelector("button").addEventListener("click", () => { action.run(); t.remove(); });
  $("#toasts").append(t);
  setTimeout(() => { t.classList.add("out"); setTimeout(() => t.remove(), 300); }, type === "bad" ? 6000 : action ? 5000 : 3200);
}
const fail = e => toast(e.message || String(e), "bad");

function modal({ title, body, foot = "", wide = false }) {
  const el = document.createElement("div");
  el.className = "mwrap";
  el.innerHTML = `<div class="mback" data-mclose></div><div class="mbox ${wide ? "wide" : ""}" role="dialog" aria-modal="true">
    <div class="mh"><h3>${title}</h3><button class="iconbtn" data-mclose aria-label="閉じる" data-tip="閉じる（何も実行しません）" data-tip-pos="end">${ic("x")}</button></div>
    <div class="mb">${body}</div>${foot ? `<div class="mf">${foot}</div>` : ""}</div>`;
  $("#modal-root").append(el);
  requestAnimationFrame(() => requestAnimationFrame(() => el.classList.add("in")));
  let closed = false;
  const m = {
    el, onclose: null,
    close() { if (closed) return; closed = true; el.classList.remove("in"); el.classList.add("out"); setTimeout(() => el.remove(), 260); document.removeEventListener("keydown", key); m.onclose && m.onclose(); },
  };
  const key = e => { if (e.key === "Escape" && el === $("#modal-root").lastElementChild) m.close(); };
  document.addEventListener("keydown", key);
  el.addEventListener("click", e => { if (e.target.closest("[data-mclose]")) m.close(); });
  return m;
}

function confirmBox({ title, text, ok = "実行", danger = false, check = "" }) {
  return new Promise(res => {
    const m = modal({
      title,
      body: `<div class="${danger ? "note bad" : "note"}">${ic(danger ? "alert" : "info")}<div>${text}</div></div>
        ${check ? `<button class="tgl" data-ck style="margin-top:14px;width:100%"><span class="box">${ic("check")}</span><span><span class="t">${check}</span></span></button>` : ""}`,
      foot: `<button class="btn ghost" data-mclose>やめる</button><button class="btn ${danger ? "danger" : "primary"}" data-ok ${check ? "disabled" : ""}>${ok}</button>`,
    });
    let done = false;
    m.onclose = () => { if (!done) res(false); };
    const ck = $("[data-ck]", m.el);
    ck && ck.addEventListener("click", () => { ck.classList.toggle("on"); $("[data-ok]", m.el).disabled = !ck.classList.contains("on"); });
    $("[data-ok]", m.el).addEventListener("click", () => { done = true; res(true); m.close(); });
  });
}

/* ─── フォルダー選択 ─── */
function pickDir(start = "", title = "フォルダーを選ぶ") {
  return new Promise(res => {
    const m = modal({
      title, wide: true,
      body: `<div class="crumb" id="pc"></div><div class="dirs" id="pd"><div class="skel" style="height:40px"></div><div class="skel" style="height:40px"></div></div>
        <div class="fld" style="margin:14px 0 0"><span>この中に新しいフォルダーを作る（任意・決定時に作成）</span><input class="inp" id="pn" placeholder="例：LLM-Vault"></div>`,
      foot: `<span class="mut grow ell mono" id="pp" style="font-size:12px"></span><button class="btn ghost" data-mclose>やめる</button><button class="btn primary" id="pok" disabled>${ic("check")}ここに決定</button>`,
    });
    let cur = "", done = false;
    m.onclose = () => { if (!done) res(null); };
    const sep = p => (p.includes("\\") || /^[A-Za-z]:/.test(p)) ? "\\" : "/";
    async function load(p) {
      try {
        const r = await api("fs?path=" + encodeURIComponent(p || ""));
        cur = r.path;
        $("#pp", m.el).textContent = cur || "ドライブを選んでください";
        $("#pok", m.el).disabled = !cur;
        const parts = [];
        if (cur) {
          const s = sep(cur); let acc = "";
          cur.split(s).filter(Boolean).forEach((x, i) => { acc = i === 0 ? (s === "\\" ? x + "\\" : "/" + x) : (acc.endsWith(s) ? acc : acc + s) + x; parts.push([x, acc]); });
        }
        $("#pc", m.el).innerHTML = `<button data-p="">${ic("hdd")}</button>` + parts.map(([n, p]) => `<span class="mut2">›</span><button data-p="${esc(p)}">${esc(n)}</button>`).join("");
        $("#pd", m.el).innerHTML = (r.parent !== null && r.parent !== undefined && cur ? `<button class="diri" data-p="${esc(r.parent)}">${ic("up")}<span>ひとつ上へ</span></button>` : "") +
          (r.dirs.length ? r.dirs.map((d, i) => cur ? `<button class="diri" style="--i:${Math.min(i, 12)}" data-p="${esc(d.path)}">${ic("folder")}<span class="grow ell">${esc(d.name)}</span></button>` : driveRow(d, i)).join("")
            : `<div class="mut" style="padding:14px">フォルダーはありません（ここに決定できます）</div>`);
        $("#pd", m.el).classList.add("stag");
      } catch (e) { fail(e); }
    }
    m.el.addEventListener("click", e => { const b = e.target.closest("[data-p]"); if (b) load(b.dataset.p); });
    $("#pok", m.el).addEventListener("click", () => {
      const n = $("#pn", m.el).value.trim().replace(/[\\/:*?"<>|]/g, "");
      done = true; res(n ? cur + (cur.endsWith(sep(cur)) ? "" : sep(cur)) + n : cur); m.close();
    });
    load(start);
  });
}

/* ドライブ選びの1行：小さな機器の絵・名前・種類・使用率 */
function driveRow(d, i) {
  const k = d.media?.kind || "", t = d.type;
  const pct = d.disk ? (d.disk.total - d.disk.free) / d.disk.total : 0;
  const kind = t === "network" ? "ネットワーク" : t === "optical" ? "DVD・BD" : k ? [k.toUpperCase(), d.media.rpm ? d.media.rpm + "rpm" : "", d.media.bus].filter(Boolean).join("・") : t === "removable" ? "リムーバブル" : "";
  const art = t === "optical" ? `<span class="mini opt"></span>` : t === "network" ? `<span class="mini net">${ic("link")}</span>` : `<span class="mini ${k || "unk"}"></span>`;
  return `<button class="drow" style="--i:${Math.min(i, 14)}" data-p="${esc(d.path)}" ${t === "optical" ? "disabled" : ""}>${art}
    <span class="grow" style="min-width:0"><span class="row" style="gap:8px"><b>${esc(d.name.replace(/\\$/, ""))}</b><span class="ell">${esc(d.label || "")}</span></span>
      <span class="mlab">${esc(kind)}${d.media?.name ? `<span class="mut2"> ${esc(d.media.name)}</span>` : ""}</span></span>
    ${d.disk ? `<span class="dcap"><span class="mut">空き <b>${fmtB(d.disk.free)}</b> ／ ${fmtB(d.disk.total)}</span><span class="ubar ${pct > .9 ? "warn" : ""}"><i style="width:${(pct * 100).toFixed(1)}%"></i></span></span>` : ""}</button>`;
}

/* ─── 小さな部品 ─── */
const ring = (pct, warn) => { const r = 34, c = 2 * Math.PI * r; return `<svg class="ring ${warn ? "warn" : ""}" viewBox="0 0 80 80"><circle class="rt" cx="40" cy="40" r="${r}"/><circle class="rv" cx="40" cy="40" r="${r}" stroke-dasharray="${c}" stroke-dashoffset="${c}" style="--o:${c * (1 - Math.min(1, pct))}"/></svg>`; };
/* 保存先の名前にドライブ名を添える（例：better → better (N:)）。名前にもう書いてあれば付けない */
function withDrive(d) {
  const on = (d.config.prefs || {}).drive_letter !== false;
  d.locations.forEach(l => {
    l.name0 = l.label;
    const m = on && /^([A-Za-z]):[\\/]/.exec(l.path || "");
    if (m && !new RegExp(`(^|[^A-Za-z])${m[1]}(:|\\)|$)`, "i").test(l.label)) l.label = `${l.label} (${m[1].toUpperCase()}:)`;
  });
  return d;
}
/* 「作り方を見る」の説明。迷いやすい設定はここに足していく */
const HELP = {
  port: { t: "ポートとは", lead: "このツールを開くアドレスの最後の番号です（例：http://192.168.0.10:<b>8765</b>）。同じ PC で同じ番号は1つのソフトしか使えません。",
    steps: ["番号を入れて「確かめる」を押す。空いていれば「使えます」、ほかのソフトや別の Model Holder が使っていれば、そう表示して空いている番号を出します",
      "「このポートにする」を押すと、ツールを止めずに新しい番号に切り替わり、画面も自動で新しいアドレスに移ります",
      "スマホなどのブックマークは、新しい番号に直してください",
      "起動したときに設定の番号がふさがっていたら、自動で空いている番号を使い、この欄にそう表示します"],
    note: "ふつうは 8765 のままで大丈夫です。1024〜65535 の範囲で選べます。" },
  apps: { t: "使う場所（ソフト）とは", lead: "保管庫は「しまっておく場所」、使う場所は「実際に読み込むソフト」です。使うソフトだけ登録してオンにしてください。",
    steps: ["<b>Ollama</b>：文章を作るAI（LLM）を自分の PC で動かすソフト。裏で動いて、ほかのソフトから呼び出して使う、いちばん広く使われているものです。オフにすると、Ollama 関係の表示やボタンがすべて消えます",
      "<b>LM Studio</b>：文章を作るAI（LLM）を、チャット画面で操作しながら動かせるソフト。モデルは GGUF という1ファイルの形式で読みます。LM Studio の設定にある models フォルダーを選びます（中に model-holder というフォルダーを作って入れます）",
      "<b>ComfyUI</b>：画像を作るAI（Stable Diffusion など）を動かす定番のソフト。処理の部品を線でつないで手順を組みます。ComfyUI の <b>models</b> フォルダーを選びます（checkpoints・loras などに自動で振り分け）",
      "<b>Forge / A1111</b>：画像を作るAI を、入力欄とボタンのかんたんな画面（WebUI）で動かすソフト。AUTOMATIC1111 と、それを軽く速くした Forge があります。WebUI の <b>models</b> フォルダーを選びます（Stable-diffusion・Lora などに自動で振り分け）",
      "<b>フォルダー（自由）</b>：上にないソフト用。種類ごとのフォルダーに分けて置きます"],
    note: "保管庫からソフトへは、照合しながらコピーします。ソフトのフォルダーの中身を消すことはありません。" },
  civitai: { t: "Civitai の API キーの作り方", lead: "無料です。ログインが必要なモデルを落とすときだけ使います。",
    steps: ["Civitai にログインし、右上の自分のアイコン → <b>Settings（設定）</b>を開く",
      "下のほうの <b>API Keys</b> にある <b>「Add API key」</b>（API キーを作成）を押す",
      "<b>名称（Name）</b>：なんでも OK（例：Model Holder）",
      "<b>権限プリセット（Permission preset）</b>：<b>「読み取り専用（Read Only）」</b>を選ぶ。ダウンロードするだけなので、これで足ります（フルアクセスは不要で、もし漏れたときに危ないので避けます）",
      "<b>Buzz spend limit</b>（Buzz を使える上限）：<b>オンにして 0（できるだけ小さく）</b>にする。このツールは Buzz を使わないので、万一キーが漏れてもポイントを使われないようにするための保険です",
      "<b>Save（保存）</b>を押すと長い文字列が表示されるので、コピーしてこの欄に貼り、<b>保存</b>を押す（その画面を閉じると二度と表示されないので、先にコピー）"],
    note: "もし「読み取り専用」でログインが必要なモデルが落とせなかったら、キーを作り直すときに一段上の権限を選んでください。キーはパスワードと同じ扱いです。人に見せないでください。" },
  hf: { t: "Hugging Face トークンの作り方", lead: "無料です。同意が必要なモデルや非公開のモデルを取るときだけ使います。",
    steps: ["Hugging Face にログインし、右上の自分のアイコン → <b>Settings</b> → <b>Access Tokens</b> を開く",
      "<b>「Create new token」</b>を押す",
      "<b>Token type</b> は <b>「Read」</b>（読み取り）を選ぶ。名前はなんでも OK",
      "表示された <b>hf_</b> から始まる文字列をコピーしてこの欄に貼り、<b>保存</b>を押す"],
    note: "同意が必要なモデル（Llama など）は、先にそのモデルのページで「同意する」を押しておく必要があります。" },
};
const PREFS = [["drive_letter", "保存先の名前にドライブ名を付ける", "例：better → better (N:)。名前にもう書いてあれば付けません"]];
/* 使う場所（ソフト）：オンにしたものだけ並ぶ。fid（ファイル）を受け付けるかどうか */
const apps = () => S.d.locations.filter(l => l.kind === "app");
const appOk = (l, fid) => { const a = (S.d.config.app_types[l.type] || {}).accepts; return a === "all" || (a === "image") === String(fid).startsWith("image/"); };
const appTiles = (fids, act) => apps().filter(l => l.online && fids.some(f => appOk(l, f))).map(l =>
  tglHTML(`data-act="${act}" data-id="${l.id}"`, S.dl.targets.has(l.id), `${esc(l.label)} にも入れる`, "すぐ使いたいとき", diskBar(l))).join("");
const vaults = () => S.d.locations.filter(l => l.kind === "vault");
const locById = id => S.d.locations.find(l => l.id === id);
/* 保存先の最初のチェック：前回選んだ保管庫を引きつぐ（この端末で覚える）。初めてなら空きが一番多い1台 */
const lastPick = () => { try { return JSON.parse(localStorage.getItem("lv-targets") || "[]"); } catch { return []; } };
function autoPick(have, size = 0) {
  const fits = v => v.online && !have.has(v.id) && v.disk && v.disk.free - size > 2 * 1024 ** 3;
  const last = lastPick().filter(id => vaults().some(v => v.id === id && fits(v)));
  if (last.length) return last;
  if ([...have].some(id => vaults().some(v => v.id === id))) return [];   // もうどこかに保管済み
  return vaults().filter(fits).sort((a, b) => b.disk.free - a.disk.free).slice(0, 1).map(v => v.id);
}
const haveSet = where => new Set(Object.entries(where || {}).filter(([k, v]) => k !== "ollama" && (v === "ok" || v === "away")).map(([k]) => k));
function vaultSum(where) {
  const vs = vaults(); if (!vs.length) return "";
  const has = v => where[v.id] === "ok" || where[v.id] === "away";
  const n = vs.filter(has).length;
  const st = v => where[v.id] === "ok" ? "あり" : where[v.id] === "away" ? "あり（外してある）" : where[v.id] ? "不完全" : (v.online ? "なし" : "外してある");
  return `<span class="lab vsum ${n ? "ok" : ""}" title="${esc(vs.map(v => `${v.label}：${st(v)}`).join("\n"))}">${vs.map(v => `<i class="vd ${has(v) ? where[v.id] : where[v.id] ? "warn" : ""}"></i>`).join("")}保管 ${n}台</span>`;
}
const isSkip = m => (S.d.config.skip || []).includes(m.key);
const needSave = m => m.where.ollama === "ok" && !vcount(m) && !isSkip(m);
const vcount = m => Object.entries(m.where).filter(([k, v]) => k !== "ollama" && (v === "ok" || v === "away")).length;
const active = () => S.d.jobs.filter(j => j.status === "running" || j.status === "queued");
const busyKeys = () => new Set(active().map(j => j.params.key || j.params.file).filter(Boolean));
const busyState = k => { const j = active().filter(j => (j.params.key || j.params.file) === k); return j.some(x => x.status === "running") ? "run" : j.length ? "wait" : ""; };
function splitName(key) {
  const [host, ns, name, tag] = key.split("/");
  const nsl = host === "registry.ollama.ai" ? (ns === "library" ? "" : ns) : host + "/" + ns;
  return { nsl, name, tag };
}
function statusLab(st, label) {
  if (st === "ok") return `<span class="lab ok" title="${esc(label)}：保存されています"><i class="dot"></i>${esc(label)}</span>`;
  if (st === "partial") return `<span class="lab warn" title="${esc(label)}：ファイルが足りません。「修復」で直せます"><i class="dot"></i>${esc(label)}：不完全</span>`;
  if (st === "away") return `<span class="lab away" title="${esc(label)}：外してあります（最後に見たときは保存されていました）"><i class="dot"></i>${esc(label)}：外してある</span>`;
  if (st === "broken") return `<span class="lab bad" title="${esc(label)}：管理ファイルが読めません"><i class="dot"></i>${esc(label)}：読めない</span>`;
  return `<span class="lab" style="opacity:.55" title="${esc(label)}：ありません"><i class="dot"></i>${esc(label)}</span>`;
}
function countUp(root) {
  $$("[data-count]", root).forEach(el => {
    const to = +el.dataset.count, bytes = el.dataset.fmt === "b", t0 = performance.now(), dur = 1100;
    el.textContent = bytes ? fmtB(0) : 0;
    const step = t => { const k = Math.min(1, (t - t0) / dur), v = to * (1 - Math.pow(1 - k, 4)); el.textContent = bytes ? fmtB(v) : Math.round(v); if (k < 1) requestAnimationFrame(step); };
    requestAnimationFrame(step);
  });
}
function planHTML(r) {
  if (!r) return `<div class="skel" style="height:44px"></div>`;
  if (!r.rows.length) return `<div class="mut">追加で使う容量はありません</div>`;
  return `<div class="plan">${r.rows.map(x => {
    const used = x.total ? (x.total - x.free) / x.total : 0, need = x.total ? x.need / x.total : 0;
    return `<div class="prow ${x.ok ? "" : "ng"}"><div class="top2"><span>${esc(x.label)}</span><span><b>${x.need ? "+" + fmtB(x.need) : "追加なし"}</b><span class="mut"> ／ 空き ${fmtB(x.free)}</span></span></div>
      <div class="bar ${x.ok ? "" : "warn"}"><b style="width:${used * 100}%"></b><i style="left:${used * 100}%;width:${Math.min(need, 1 - used) * 100}%"></i></div>
      ${x.ok ? "" : `<div class="hint" style="color:var(--bad)">${esc(x.note || "空きが足りません")}（予備に2GB残します）</div>`}</div>`;
  }).join("")}</div>`;
}
function tglHTML(attrs, on, title, desc, extra = "", dis = false, radio = false) {
  return `<button class="tgl ${on ? "on" : ""} ${dis ? "dis" : ""} ${radio ? "rad" : ""}" ${attrs}><span class="box">${ic("check")}</span><span class="grow"><span class="t">${title}</span>${desc ? `<div class="d">${desc}</div>` : ""}${extra}</span></button>`;
}
const diskBar = l => l.disk ? `<div class="bar"><i style="width:${(l.disk.total - l.disk.free) / l.disk.total * 100}%"></i></div><div class="d">空き ${fmtB(l.disk.free)} ／ ${fmtB(l.disk.total)}</div>` : `<div class="d" style="color:var(--bad)">見つかりません</div>`;

function linksHTML(key, searchOnly = false) {
  const [host, ns, name, tag] = key.split("/"), L = [];
  if (!searchOnly && host === "registry.ollama.ai") L.push(["ollama.com", `https://ollama.com/${ns === "library" ? "library" : ns}/${name}${tag && tag !== "latest" ? ":" + tag : ""}`]);
  if (!searchOnly && host === "hf.co") L.push(["Hugging Face", `https://huggingface.co/${ns}/${name}`]);
  if (searchOnly) L.push(["ollama.com で検索", `https://ollama.com/search?q=${encodeURIComponent(name)}`]);
  L.push(["Hugging Face で検索", `https://huggingface.co/models?search=${encodeURIComponent(name)}`]);
  L.push(["Web で検索", `https://www.google.com/search?q=${encodeURIComponent(name + (tag && tag !== "latest" ? " " + tag : "") + " LLM")}`]);
  return `<div class="links"><span>${ic("search")}調べる</span>${L.map(([t, u]) => `<a class="btn sm ghost" href="${esc(u)}" target="_blank" rel="noopener noreferrer">${esc(t)}</a>`).join("")}</div>`;
}

/* 保存場所の絵：HDD は円盤が回り（作業中は速く・ヘッドが動く）、SSD はチップが光る。外周は使用率 */
const activeLocs = () => {
  const s = new Set();
  S.d.jobs.filter(j => j.status === "running").forEach(j => {
    const p = j.params; [p.src, p.loc, ...(p.targets || [])].forEach(x => x && s.add(x));
    if (j.type === "pull" || j.type === "url") s.add("temp");
  });
  return s;
};
function diskArt(l, pct) {
  const k = l.media?.kind || "", on = activeLocs().has(l.id) ? "on" : "";
  const inner = k === "hdd" ? `<div class="plat"></div><i class="arm"></i>`
    : k === "ssd" ? `<div class="lbl"><b></b><b></b><b></b></div><i class="led"></i>`
    : `<div class="unk"><b>?</b></div>`;
  const tip = (k ? k.toUpperCase() + (l.media?.manual ? "（手動）" : "") : "種類が分かりません") + "・クリックで種類を設定";
  return `<div class="dev ${k || "unknown"} ${on}" ${l.media?.letter ? `data-act="media" data-l="${l.media.letter}" role="button"` : ""} title="${tip}">
    <div class="body">${inner}</div><div class="ubar ${pct > .9 ? "warn" : ""}"><i style="width:${(pct * 100).toFixed(1)}%"></i></div></div>`;
}
function mediaLab(l) {
  const m = l.media;
  if (!m || !m.kind) return "";
  const t = [m.kind.toUpperCase(), m.rpm ? m.rpm + "rpm" : "", m.bus].filter(Boolean).join("・");
  return `<div class="mlab" title="${esc(m.name)}">${esc(t)}<span class="mut2"> ${esc(m.name)}</span></div>`;
}

/* ⋯ メニュー：よく使わない操作はここにしまって、画面をすっきりさせる */
function menuHTML(items, tip = "そのほかの操作") {
  const it = items.filter(Boolean);
  if (!it.length) return "";
  return `<div class="menu"><button class="iconbtn sm" data-act="menu" aria-label="${tip}" data-tip="${tip}" data-tip-pos="end">${ic("dots")}</button><div class="mpop">${it.join("")}</div></div>`;
}
const mi = (act, icon, label, attrs = "", danger = false) => `<button class="mitem ${danger ? "danger" : ""}" data-act="${act}" ${attrs}>${ic(icon)}<span>${label}</span></button>`;
function linkItems(key) {
  const [host, ns, name, tag] = key.split("/"), L = [];
  if (host === "registry.ollama.ai") L.push(["ollama.com で見る", `https://ollama.com/${ns === "library" ? "library" : ns}/${name}${tag && tag !== "latest" ? ":" + tag : ""}`]);
  if (host === "hf.co") L.push(["Hugging Face で見る", `https://huggingface.co/${ns}/${name}`]);
  L.push(["Hugging Face で検索", `https://huggingface.co/models?search=${encodeURIComponent(name)}`]);
  L.push(["Web で検索", `https://www.google.com/search?q=${encodeURIComponent(name + (tag && tag !== "latest" ? " " + tag : "") + " LLM")}`]);
  return L.map(([t, u]) => `<a class="mitem" href="${esc(u)}" target="_blank" rel="noopener noreferrer">${ic("link")}<span>${t}</span></a>`);
}

let TERMS_AGREED = false;
/* ─── 利用上の注意への同意（最初の1回。内容を変えたら版を上げて、もう一度聞く） ─── */
const TERMS = [
  ["保証はありません", "このソフトは「そのまま」の状態で提供します。データの消失や機器の故障などの損害について、作者は責任を負いません。大切なデータは別にもバックアップしてください。"],
  ["自己責任で使ってください", "使うかどうか、どう使うかは利用者の判断です。作者は修正や問い合わせへの対応を約束しません。"],
  ["モデルのライセンスを守ってください", "保存したモデルの使い方（商用利用・再配布など）は、それぞれのモデルのライセンスに従います。"],
  ["配布サイトの規約と法律を守ってください", "Hugging Face・Civitai などの規約と、お住まいの地域の法律に従ってください。違法なものや、他人の権利を侵すものには使わないでください。"],
  ["家のネットワーク専用です", "通信は暗号化していません。インターネットに直接公開しないでください。"],
  ["非公式のソフトです", "Ollama・Hugging Face・Civitai などとは関係のない、個人のソフトです。"]];
function termsScreen(repo, onAgree) {
  $("#modal-root").innerHTML = "";
  $("#root").innerHTML = `<div class="auth"><div class="acard glass terms">
    <div class="trow"><div class="logo">${ic("shield")}</div><div class="seg langsel" role="group" aria-label="Language">${[["ja", "日本語"], ["en", "English"]].map(([k, l]) => `<button class="${window.MH_LANG === k ? "on" : ""}" data-act="lang" data-l="${k}" lang="${k}">${l}</button>`).join("")}</div></div>
    <h2>はじめに：利用上の注意</h2>
    <p class="mut">Model Holder を使う前に、次の内容を確認して同意してください。</p>
    <ol class="tlist">${TERMS.map(([h, t], i) => `<li style="--i:${i}"><b>${h}</b><p>${t}</p></li>`).join("")}</ol>
    ${repo ? `<div class="links">${[["/blob/main/NOTICE.md", "shield", "利用上の注意（全文）"], ["/blob/main/LICENSE", "file", "ライセンス（全文）"]].map(([p, i, t]) => `<a href="${esc(repo + p)}" target="_blank" rel="noopener noreferrer">${ic(i)}${t}</a>`).join("")}</div>` : ""}
    <label class="tchk"><input type="checkbox" id="tok"><span>上の内容を読み、同意します</span></label>
    <div class="row" style="gap:10px;justify-content:flex-end"><button class="btn ghost" id="tno">同意しない</button><button class="btn primary" id="tyes" disabled>${ic("check")}同意して進む</button></div>
  </div></div>`;
  $("#root .langsel").addEventListener("click", e => { const b = e.target.closest("[data-l]"); if (b) setLang(b.dataset.l); });
  const ok = $("#tok"), yes = $("#tyes");
  ok.addEventListener("change", () => { yes.disabled = !ok.checked; });
  yes.addEventListener("click", () => { yes.disabled = true; onAgree(); });
  $("#tno").addEventListener("click", () => {
    $(".acard.terms").innerHTML = `<div class="logo">${ic("shield")}</div><h2>同意しない場合は使えません</h2><p class="mut">このタブを閉じてください。気が変わったら、ページを再読み込みすると、もう一度この画面が出ます。</p>`;
  });
}

/* ─── 認証 ─── */
function authScreen(setup) {
  $("#modal-root").innerHTML = "";
  $("#root").innerHTML = `<div class="auth"><div class="acard glass">
    <div class="logo">${ic("archive")}</div>
    <div class="kin">${[..."Model Holder"].map((c, i) => `<span style="--i:${i}">${c === " " ? "&nbsp;" : c}</span>`).join("")}</div>
    <p class="mut">${setup ? "はじめに：サーバーの画面に出ている確認コードと、新しいパスワードを入力してください" : "パスワードを入力してください"}</p>
    <form id="af">${setup ? `<label class="fld"><span>確認コード（6文字）</span><input class="inp mono" name="code" autocomplete="off" required></label>` : ""}
    <label class="fld"><span>${setup ? "新しいパスワード（6文字以上）" : "パスワード"}</span><input class="inp" name="pw" type="password" required ${setup ? 'minlength="6"' : ""} autocomplete="${setup ? "new-password" : "current-password"}"></label>
    <button class="btn primary big">${setup ? "設定してはじめる" : "ログイン"}</button></form>
    <div class="seg langsel" role="group" aria-label="Language">${[["ja", "日本語"], ["en", "English"]].map(([k, l]) => `<button class="${window.MH_LANG === k ? "on" : ""}" data-act="lang" data-l="${k}" lang="${k}">${l}</button>`).join("")}</div></div></div>`;
  $("#root .langsel").addEventListener("click", e => { const b = e.target.closest("[data-l]"); if (b) setLang(b.dataset.l); });
  const f = $("#af");
  setTimeout(() => f.querySelector("input").focus(), 400);
  f.addEventListener("submit", async e => {
    e.preventDefault();
    const b = f.querySelector("button"); b.disabled = true;
    try { await api(setup ? "setup" : "login", { code: f.code?.value, password: f.pw.value, agree: setup ? TERMS_AGREED : undefined }); start(); }
    catch (er) { fail(er); b.disabled = false; f.pw.select(); }
  });
}

/* ─── 外枠 ─── */
function shell() {
  const navs = bottom => NAV.filter(n => !(bottom && n.side)).map(n => `<button class="navi" data-go="${n.id}">${ic(n.ic)}<span>${n.label}</span><em class="nbadge" data-badge="${n.id}"></em></button>`).join("");
  $("#root").innerHTML = `<div class="app">
    <aside class="side glass">
      <div class="brand"><span class="logo">${ic("archive")}</span><b>Model Holder<small>AI MODEL KEEPER</small></b></div>
      <nav class="snav"><i class="nind"></i>${navs()}</nav>
      <div class="side-foot"><div class="oll" id="oll"></div><button class="btn ghost sm" data-act="logout">${ic("logout")}ログアウト</button></div>
    </aside>
    <header class="top">
      <button class="iconbtn hamb" data-act="drawer" aria-label="メニュー" data-tip="メニューを開く" data-tip-pos="below">${ic("menu")}</button>
      <div class="ttl"><h2 id="vt"></h2><p class="mut" id="vs"></p></div>
      <div class="top-r"><button class="jobpill" id="jp" data-go="jobs" data-tip="実行中の作業を見る" data-tip-pos="below"></button><button class="iconbtn" data-act="refresh" id="rf" aria-label="最新の状態に更新" data-tip="最新の状態に更新（ドライブも調べ直す）" data-tip-pos="below-end">${ic("refresh")}</button></div>
    </header>
    <main class="main" id="main"><div class="ptr" id="ptr">${ic("refresh")}</div><div id="view"></div></main>
    <nav class="bnav glass">${navs(true)}</nav>
    <div class="drawer" id="drawer"><div class="db" data-act="drawer"></div><div class="dp">
      <div class="brand"><span class="logo">${ic("archive")}</span><b>Model Holder<small>AI MODEL KEEPER</small></b></div>
      ${navs()}<div style="margin-top:auto" class="oll" id="oll2"></div>
      <button class="btn ghost" data-act="logout">${ic("logout")}ログアウト</button></div></div>
  </div>`;
  pullToRefresh();
}

function go(id, anim = true) {
  const oi = NAV.findIndex(n => n.id === S.view), ni = NAV.findIndex(n => n.id === id);
  S.view = id; S.entered = true; S.sig = "";
  $("#drawer")?.classList.remove("open");
  $$(".navi").forEach(b => b.classList.toggle("on", b.dataset.go === id));
  const ind = $(".nind"); if (ind) ind.style.transform = `translateY(${ni * 50}px)`;
  const n = NAV[ni];
  $("#vt").innerHTML = [...tr(n.label)].map((c, i) => `<span class="w" style="--i:${i}">${esc(c)}</span>`).join("");
  $("#vs").textContent = n.sub;
  history.replaceState(null, "", "#" + id);
  BG.pan(ni);
  const dir = anim ? (ni > oi ? "r" : ni < oi ? "l" : "z") : "";
  // 前の画面は、ぼかしながら逆方向へ流して消す（新しい画面と重ねて切り替える）
  const old = $("#view .vw"), main = $("#main");
  if (old && dir) {
    const ghost = old.cloneNode(true);
    ghost.classList.remove("enter-r", "enter-l", "enter-z");
    ghost.classList.add("ghost", "leave-" + dir);
    ghost.style.top = (16 - main.scrollTop) + "px";
    $("#view").append(ghost);
    setTimeout(() => ghost.remove(), 520);
  }
  render(dir);
  main.scrollTop = 0;
  if (id === "home" || id === "models") refresh(false, true);   // 見に来たときだけ SSD を見直す
}

/* ─── データ更新 ─── */
let pollTimer = null, polling = false;
async function refresh(force = false, look = false) {
  if (polling) return; polling = true;
  try {
    if (force) { $("#rf")?.classList.add("spin"); const r = await api("rescan", {}); (r?.moved || []).forEach(t => toast(`保管庫の場所を直しました（${t}）`, "ok")); }
    S.d = withDrive(await api(look ? "state?look=1" : "state"));
    // 自動で直した知らせは、この端末で1回だけ出す（再読み込みしても繰り返さない）
    const af = S.d.autofix;
    if (af && af.id) { let seen = ""; try { seen = localStorage.getItem("lv-autofix") || ""; } catch { }
      if (seen !== af.id) { try { localStorage.setItem("lv-autofix", af.id); } catch { } toast(af.msg, "ok"); } }
    lastOk = S.at = performance.now();
    chrome();
    render("");
  } catch (e) { if (force) fail(e); }
  finally { polling = false; $("#rf")?.classList.remove("spin"); }
}
/* 自動更新：1回の応答が詰まっても、次の更新は必ず続ける（バーが止まったままにならない） */
let lastOk = Date.now();
function schedule() {
  clearTimeout(pollTimer);
  const busy = S.d && (active().length || S.d.origin_run?.running);
  pollTimer = setTimeout(async () => {
    try { if (!document.hidden) { if (polling && Date.now() - lastOk > 15000) polling = false; await refresh(); } }
    finally { schedule(); }
  }, busy ? 1000 : 8000);
}
function chrome() {
  const rel = S.d.config.relocate;
  // 聞くのは、この画面で利用者が「置き場を移す」を始めて、それが終わったときの1回だけ（開くたびには出さない）
  if (S.wantRestart && rel && !rel.restarted && !S.d.jobs.some(j => j.type === "relocate" && (j.status === "running" || j.status === "queued"))) { S.wantRestart = false; setTimeout(askRestart, 400); }
  const d = S.d, act = active(), run = act.find(j => j.status === "running");
  const bj = $('[data-badge="jobs"]') && $$('[data-badge="jobs"]');
  bj.forEach(b => { b.textContent = act.length; b.classList.toggle("show", act.length > 0); });
  const un = d.models.filter(needSave).length;
  $$('[data-badge="models"]').forEach(b => { b.textContent = un; b.classList.toggle("show", un > 0 && vaults().length > 0); b.title = "未保管のモデル"; });
  // 設定のランプ：古い置き場が残っている・Ollama の起動し直し待ち（お知らせだけ。「このままにする」で消える）
  const rl = d.config.relocate, lamp = rl && !rl.keep;
  $$('[data-badge="settings"]').forEach(b => { b.textContent = ""; b.classList.toggle("show", !!lamp); b.classList.add("lamp");
    b.title = lamp ? (rl.restarted ? "古い Ollama の置き場が残っています" : "Ollama の起動し直し待ちです") : ""; });
  const jp = $("#jp");
  if (run) {
    const pct = run.total ? liveDone(run) / run.total : 0, c = 2 * Math.PI * 10;
    jp.classList.add("show");
    morph(jp, `<svg viewBox="0 0 26 26"><circle class="t" cx="13" cy="13" r="10"/><circle class="v" cx="13" cy="13" r="10" stroke-dasharray="${c}" stroke-dashoffset="${c * (1 - pct)}"/></svg><span>${Math.floor(pct * 100)}%・${run.speed ? fmtB(run.speed) + "/s" : "準備中"}</span>`);
  } else jp.classList.remove("show");
  const v = d.ollama.version;
  const oh = `<i class="dot ${v ? "ok" : "bad"}"></i><span class="grow ell">${v ? "Ollama 接続中 v" + esc(v) : "Ollama 未接続"}</span>${v ? "" : `<button class="btn sm ghost" data-act="ostart" title="Ollama を裏で起動します（タスクトレイに常駐）">${ic("play")}起動</button>`}`;
  const oo = d.config.ollama_on !== false;
  morph($("#oll"), oo ? oh : ""); morph($("#oll2"), oo ? oh : "");
  $$("#oll, #oll2").forEach(e => e.style.display = oo ? "" : "none");
}

/* 進み具合をなめらかに：1秒ごとの値のあいだを、速度から毎フレーム補って動かす */
const shown = {};
function liveDone(j) {
  if (j.status !== "running" || !j.total) return j.done;
  const est = Math.min(j.total, j.done + (j.speed || 0) * Math.min(3, (performance.now() - (S.at || 0)) / 1000));
  const p = shown[j.id];
  const v = p && p.base === j.done ? Math.max(p.v, est) : (p && est < p.v && p.v - est < (j.speed || 0) * 2 ? p.v : est);
  shown[j.id] = { v, base: j.done };
  return v;
}
let tickT = 0;
function tick(t) {
  requestAnimationFrame(tick);
  if (!S.d || document.hidden) return;
  const run = S.d.jobs.filter(j => j.status === "running");
  if (!run.length) return;
  const text = t - tickT > 120;
  if (text) tickT = t;
  for (const j of run) {
    const d = liveDone(j), pct = j.total ? Math.min(100, d / j.total * 100) : 0;
    $$(`[data-job="${j.id}"]`).forEach(el => {
      const bar = $(".bar>i", el); if (bar) bar.style.width = pct + "%";
      if (text) { const n = $(".jn", el); if (n) n.textContent = jobNums(j, d); }
    });
    if (text) {
      const jp = $("#jp"), c = 2 * Math.PI * 10;
      const v = jp && $(".v", jp), s = jp && $("span", jp);
      if (v) v.setAttribute("stroke-dashoffset", c * (1 - pct / 100));
      if (s) s.textContent = `${Math.floor(pct)}%・${j.speed ? fmtB(j.speed) + "/s" : "準備中"}`;
    }
  }
}
requestAnimationFrame(tick);

/* ─── 描画 ─── */
const SIG = {
  home: d => JSON.stringify([d.found, (d.lost || []).map(x => [x.key, x.ok]), d.config.skip, [...activeLocs()], d.locations.map(l => l.media), d.models, d.ggufs, d.locations.map(l => [l.id, l.label, l.online, l.disk && Math.round(l.disk.free / 1e9)]), d.jobs.slice(0, 4).map(j => [j.id, j.status])]),
  models: d => JSON.stringify([S.kindF, d.config.sort, d.config.skip, d.lost, d.offline, d.models, d.ggufs, d.locations.map(l => [l.id, l.label, l.online]), active().map(j => [j.params.key || j.params.file, j.status])]),
  download: d => JSON.stringify(d.locations.map(l => [l.id, l.label, l.online])),
  map: d => JSON.stringify([S.mapMode, S.mapSel, S.mapPick, d.origin_run, d.origins, d.lost, d.locations, d.models.map(m => [m.key, m.size, m.where]), d.ggufs.map(g => [g.file, g.size, g.where])]),
  jobs: d => JSON.stringify(d.jobs.map(j => [j.id, j.status, j.error, j.log.length > 0, j.order])),
  settings: d => JSON.stringify([d.config, d.ollama, d.locations.map(l => [l.id, l.online, l.models])]),
};
function render(dir) {
  if (!S.d) return;
  const v = $("#view"), sig = SIG[S.view](S.d);
  if (!dir && sig === S.sig) { if (S.view === "jobs") patchJobs(); return; }
  S.sig = sig;
  if (dir || !v.firstElementChild) {
    const g = $(".vw.ghost", v);
    v.innerHTML = `<div class="vw ${dir ? "enter-" + dir : ""}">${V[S.view](S.d)}</div>`;
    if (g) v.append(g);
    if (S.entered) { countUp(v); S.entered = false; }
    AFTER[S.view] && AFTER[S.view](true);
  } else {
    if (S.view === "download") return;            // 入力中の画面は作り直さない
    morph(v.firstElementChild, V[S.view](S.d));
    AFTER[S.view] && AFTER[S.view](false);
  }
}

/* 保管マップ：Ollama と各保管庫を円にして、重なり（両方にある）ごとの数と容量を見せる。4か所以上は組み合わせの一覧に */
function vennHTML(d) {
  const sets = d.locations.filter(l => l.kind === "ollama" || (l.kind === "vault" && (l.online || l.keep)));
  const items = [...d.models.map(m => ({ n: m.name, s: m.size, w: m.where })), ...d.ggufs.map(g => ({ n: g.file, s: g.size, w: g.where }))];
  const R = {};
  for (const it of items) {
    const ids = sets.filter(l => it.w[l.id] === "ok" || it.w[l.id] === "away").map(l => l.id);
    if (!ids.length) continue;
    const k = ids.join("+"), r = R[k] || (R[k] = { ids, n: 0, s: 0, names: [] });
    r.n++; r.s += it.s; r.names.push(it.n);
  }
  if (!items.length || !sets.length) return "";
  const tip = r => esc(r.names.slice(0, 12).join("\n") + (r.names.length > 12 ? `\n…ほか ${r.names.length - 12} 個` : ""));
  const name = ids => ids.map(id => esc(sets.find(l => l.id === id).label)).join(" ＋ ");
  {   // UpSet 図：列＝保存先、行＝「どこに入っているか」の組み合わせ。保存先がいくつでも同じ形で描ける
    const rows = Object.values(R).sort((a, b) => b.s - a.s), mx = Math.max(...rows.map(r => r.s), 1);
    const cols = `grid-template-columns:repeat(${sets.length},26px) minmax(80px,1fr) auto`;
    const head = `<div class="uprow uphead" style="${cols}">${sets.map(l => `<span class="upn" title="${esc(l.label)}"><b>${esc(l.label)}</b></span>`).join("")}<span></span><span></span></div>`;
    return `<div class="upset">${head}${rows.map((r, i) => {
      const on = sets.map(l => r.ids.includes(l.id)), f = on.indexOf(true), e = on.lastIndexOf(true);
      return `<div class="uprow" style="${cols};--i:${i}" title="${esc(name(r.ids))}\n${tip(r)}">
        ${on.map((v, c) => `<span class="upc ${v ? "on" : ""} ${c > f && c <= e ? "ln" : ""}"><i></i></span>`).join("")}
        <div class="cbar"><i style="width:${Math.max(3, r.s / mx * 100)}%"></i></div><span class="upv"><b>${r.n}個</b> <span class="mut">${fmtB(r.s)}</span></span></div>`;
    }).join("")}</div>`;
  }
}

const V = {}, AFTER = {};

V.home = d => {
  const vs = vaults(), inO = d.models.filter(m => m.where.ollama === "ok");
  const unsaved = inO.filter(needSave), full = vs.filter(v => v.online && v.disk && v.disk.free < Math.max(v.disk.total * 0.05, 20 * 1024 ** 3));
  const saved = d.models.filter(m => vcount(m) > 0);
  let h = "";
  if (!vs.length) h += `<div class="card cta stag" style="margin-top:6px"><div class="big">${ic("vault")}</div><div class="grow"><b style="font-size:16px">まず「保管庫」を登録しましょう</b><p class="mut">HDD の中のフォルダーを保管庫にします。2台登録すると、1回の操作で両方へ保存できます。</p></div><button class="btn primary" data-go="settings">${ic("plus")}登録する</button></div>`;
  h += `<div class="grid g4 stag" style="margin-top:14px">
    <div class="card stat hl" style="--i:0"><div class="k">${ic("cube")}Ollama にあるモデル</div><div class="n" data-count="${inO.length}">${inO.length}</div></div>
    <div class="card stat" style="--i:1"><div class="k">${ic("vault")}保管済み</div><div class="n" data-count="${saved.length}">${saved.length}</div></div>
    <div class="card stat ${unsaved.length ? "wn" : ""}" style="--i:2"><div class="k">${ic("alert")}未保管（Ollamaのみ）</div><div class="n" data-count="${unsaved.length}">${unsaved.length}</div></div>
    <div class="card stat" style="--i:3"><div class="k">${ic("file")}ファイル（GGUF・画像）</div><div class="n" data-count="${d.ggufs.length}">${d.ggufs.length}</div></div></div>`;
  h += `<div class="sec"><h3>保存場所</h3><span class="line"></span><button class="btn sm ghost" data-go="settings">${ic("gear")}管理</button></div>
    <div class="grid g3 stag">${d.locations.map((l, i) => {
      const pct = l.disk ? (l.disk.total - l.disk.free) / l.disk.total : 0;
      return `<div class="card hov locc ${l.online ? "" : "off"}" data-key="loc:${l.id}" style="--i:${i}">${diskArt(l, pct)}
        <div class="grow" style="min-width:0"><h4>${ic(l.kind === "ollama" ? "cube" : l.kind === "temp" ? "clock" : "hdd")}${esc(l.label)}</h4>
        <div class="p mono">${esc(l.path || "未設定")}</div>${mediaLab(l)}
        <div class="meta">${l.online ? `<span>使用率 <b>${Math.round(pct * 100)}%</b></span><span>空き <b>${l.disk ? fmtB(l.disk.free) : "?"}</b></span>${l.kind !== "temp" ? `<span>モデル <b>${l.models}</b></span><span>使用 <b>${fmtB(l.size)}</b></span>` : ""}` : `<span style="color:var(--bad)">見つかりません（ドライブ未接続？）</span>`}</div></div></div>`;
    }).join("")}</div>`;
  const lostN = (d.lost || []).filter(x => !x.ok).length, found = d.found || [];
  if (vs.length && (unsaved.length || full.length || lostN || found.length)) {
    h += `<div class="sec"><h3>やっておくと安心</h3><span class="line"></span></div><div class="card"><div class="alist">
      ${unsaved.map(m => `<div class="aitem"><span class="lab warn"><i class="dot"></i>未保管</span><b class="grow ell">${esc(m.name)}</b><span class="mut">${fmtB(m.size)}</span><button class="btn sm primary" data-act="archive" data-k="${esc(m.key)}" data-src="ollama">${ic("archive")}保管</button><button class="iconbtn sm" data-act="skip" data-k="${esc(m.key)}" data-on="1" data-tip="保管しない（この一覧に出さない）" data-tip-pos="end">${ic("x")}</button></div>`).join("")}
      ${found.filter(f => f.kind === "ollama").map(f => `<div class="aitem"><span class="lab warn"><i class="dot"></i>Ollama の置き場</span><b class="grow ell">名前が変わった（移った）置き場が見つかりました<span class="mut mono" style="font-weight:400;margin-left:6px">${esc(f.path)}</span></b><button class="btn sm primary" data-act="ofix" data-p="${esc(f.path)}">${ic("check")}ここに直す</button></div>`).join("")}
      ${found.filter(f => f.kind !== "ollama").map(f => `<div class="aitem"><span class="lab ok"><i class="dot"></i>見つかりました</span><b class="grow ell" title="${esc(f.path)}">${f.kind === "vault" ? "保管庫" : "モデル置き場"}「${esc(f.label)}」<span class="mut mono" style="font-weight:400;margin-left:6px">${esc(f.path)}</span></b><button class="btn sm primary" data-act="fadd" data-p="${esc(f.path)}" data-l="${esc(f.label)}">${ic("plus")}登録</button><button class="iconbtn sm" data-act="fign" data-p="${esc(f.path)}" data-tip="今後は知らせない" data-tip-pos="end">${ic("x")}</button></div>`).join("")}
      ${lostN ? `<div class="aitem"><span class="lab warn"><i class="dot"></i>手元に無い</span><b class="grow ell">消えたモデルが ${lostN} 個あります（記録した入手元から取り直せます）</b><button class="btn sm" data-act="filter" data-f="lost" data-go2="models">${ic("down")}見る</button></div>` : ""}
      ${full.map(v => `<div class="aitem"><span class="lab warn"><i class="dot"></i>空き残りわずか</span><b class="grow ell">${esc(v.label)}</b><span class="mut">空き ${fmtB(v.disk.free)} ／ ${fmtB(v.disk.total)}</span></div>`).join("")}
    </div></div>`;
  }
  if (d.jobs.length) h += `<div class="sec"><h3>最近の作業</h3><span class="line"></span><button class="btn sm ghost" data-go="jobs">すべて見る</button></div><div class="mlist stag">${d.jobs.slice(0, 3).map(jobHTML).join("")}</div>`;
  return h;
};

V.models = d => {
  const vs = vaults(), busy = busyKeys(), q = S.q.toLowerCase();
  const F = { lost: () => false, dup: m => m.same?.length > 0, all: () => true, unsaved: needSave, skip: isSkip, saved: m => vcount(m) > 0, notin: m => m.where.ollama !== "ok" };
  const SO = { name: ["名前順", (a, b) => a.name.localeCompare(b.name)], big: ["大きい順", (a, b) => b.size - a.size], small: ["小さい順", (a, b) => a.size - b.size],
    new: ["保管が新しい順", (a, b) => (b.meta?.saved_at || "").localeCompare(a.meta?.saved_at || "")], old: ["保管が古い順", (a, b) => (a.meta?.saved_at || "~").localeCompare(b.meta?.saved_at || "~")],
    state: ["保管が足りない順", (a, b) => vcount(a) - vcount(b) || a.name.localeCompare(b.name)] };
  const so = SO[d.config.sort] ? d.config.sort : "name";
  const list = (S.kindF === "img" ? [] : d.models).filter(m => (!q || m.name.toLowerCase().includes(q)) && F[S.filter](m)).sort(SO[so][1]);
  const kf = S.kindF || "all";
  const gl = d.ggufs.filter(g => (!q || g.file.toLowerCase().includes(q)) && (kf === "all" || (kf === "img") === !!fCat(g.file)));
  const chips = [["all", "すべて"], ["unsaved", "未保管"], ["saved", "保管済み"], ...(locById("ollama") ? [["notin", "Ollamaに無い"]] : []), ["dup", "中身が同じ"], ["skip", "保管しない"], ...(d.lost?.length ? [["lost", "手元に無い"]] : [])];
  let h = `<div class="toolbar"><div class="sbox">${ic("search")}<input class="inp" id="mq" placeholder="モデル名で絞り込み" value="${esc(S.q)}"></div>
    <div class="seg">${[["all", "すべて", "cube"], ["llm", "LLM", "chat"], ["img", "画像", "image"]].map(([k, l, i]) => `<button class="${(S.kindF || "all") === k ? "on" : ""}" data-act="kindf" data-k="${k}">${ic(i)}${l}</button>`).join("")}</div>
    <div class="row wrap">${chips.map(([k, l]) => `<button class="chip ${S.filter === k ? "on" : ""}" data-act="filter" data-f="${k}">${l}</button>`).join("")}
    <div class="menu sortm"><button class="chip" data-act="menu">${ic("sort")}${SO[so][0]}</button><div class="mpop">${Object.entries(SO).map(([k, [l]]) => `<button class="mitem" data-act="sort" data-s="${k}">${ic(k === so ? "check" : "dot0")}<span>${l}</span></button>`).join("")}</div></div></div></div>`;
  if (!list.length && !gl.length && !(d.lost || []).length) return h + `<div class="empty"><div class="orb">${ic("cube")}</div><b>表示するモデルがありません</b><span>絞り込みを変えるか、ダウンロードから追加してください</span></div>`;
  const locs = [locById("ollama"), ...vs].filter(Boolean);
  h += `<div class="mlist stag">` + list.map((m, i) => {
    const n = splitName(m.key), open = S.open.has(m.key), isBusy = busy.has(m.key);
    const inO = m.where.ollama === "ok", missingVault = vs.filter(v => v.online && m.where[v.id] !== "ok");
    const srcV = vs.find(v => m.where[v.id] === "ok");
    let quick = "";
    if (isSkip(m)) quick = `<span class="lab" title="「保管しない」にしたモデルです">保管しない</span>`;
    else if (inO && !vcount(m) && missingVault.length && vs.length) quick = `<button class="btn sm primary qbtn" data-act="archive" data-k="${esc(m.key)}" data-src="ollama">${ic("archive")}保管</button>`;
    else if (!inO && srcV) quick = `<button class="btn sm qbtn" data-act="restore" data-k="${esc(m.key)}" data-src="${srcV.id}">${ic("undo")}Ollamaへ</button>`;
    const rows = locs.map(l => {
      const st = m.where[l.id], k = esc(m.key);
      let main = "", more = [];
      if (st === "ok" || st === "partial") {
        if (l.kind === "vault" && st === "ok" && !inO) main = `<button class="btn sm" data-act="restore" data-k="${k}" data-src="${l.id}" title="Ollama へコピーして、すぐ使える状態にします">${ic("undo")}Ollamaへ</button>`;
        if (st === "partial") main = `<button class="btn sm" data-act="verify" data-k="${k}" data-loc="${l.id}" title="足りないファイルを、ほかの場所か配布元から取り直します">${ic("shield")}修復</button>`;
        if (st === "ok") more.push(mi("verify", "shield", "検証（壊れていないか確かめる）", `data-k="${k}" data-loc="${l.id}"`));
        if (st === "ok" && l.kind === "vault") more.push(mi("export", "out", "書き出し（持ち出し用フォルダー）", `data-k="${k}" data-src="${l.id}"`));
        more.push(mi("delete", "trash", "ここから削除", `data-k="${k}" data-loc="${l.id}"`, true));
      } else if (l.kind === "ollama" && srcV) main = `<button class="btn sm" data-act="restore" data-k="${k}" data-src="${srcV.id}" title="保管庫からコピーして、すぐ使える状態にします">${ic("plus")}ここにも入れる</button>`;
      else if (l.kind === "vault" && l.online && (inO || srcV)) main = `<button class="btn sm" data-act="archive" data-k="${k}" data-src="${inO ? "ollama" : srcV.id}" data-only="${l.id}">${ic("plus")}ここにも保存</button>`;
      return `<div class="lrow"><span class="nm">${ic(l.kind === "ollama" ? "cube" : "hdd")}${esc(l.label)}</span>${st ? statusLab(st, st === "ok" ? "あり" : "") : `<span class="mut" style="font-size:12px">${l.online ? "なし" : "未接続"}</span>`}<div class="acts">${main}${menuHTML(more)}</div></div>`;
    }).join("");
    const meta = m.meta ? `<div class="hint">${ic("clock")} 保管日 ${esc(m.meta.saved_at || "")}${m.meta.origin ? "・入手元 " + esc(m.meta.origin) : ""}</div>` : "";
    return `<article class="mcard ${open ? "open" : ""}" data-key="m:${esc(m.key)}" style="--i:${Math.min(i, 14)}">
      <div class="mhead" data-act="toggle" data-k="${esc(m.key)}">
        <div class="mname"><b>${esc(n.name)}</b><span class="tag">${esc(n.tag)}</span>${n.nsl ? `<span class="tag ns">${esc(n.nsl)}</span>` : ""}${m.same?.length ? `<span class="lab" title="${esc(m.same.join("、"))}">中身が同じ ×${m.same.length + 1}</span>` : ""}${isBusy ? (busyState(m.key) === "run" ? `<span class="lab run"><i class="dot"></i>作業中</span>` : `<span class="lab"><i class="dot"></i>順番待ち ${qOrder().findIndex(x => (x.params.key || x.params.file) === m.key) + 1}</span>`) : ""}</div>
        <div class="mbad">${quick}${statusLab(m.where.ollama, "Ollama")}${vaultSum(m.where)}</div>
        <div class="msize">${fmtB(m.size)}</div><span class="chev">${ic("chev")}</span></div>
      <div class="mbody"><div><div class="in">${rows}${meta}${m.same?.length ? `<div class="hint">${ic("copy")} 中身が同じモデル：${m.same.map(esc).join("、")}（本体を共有しているので、容量は1つ分です）</div>` : ""}<div class="row" style="justify-content:flex-end;gap:6px">${menuHTML([
          ...linkItems(m.key),
          mi("skip", isSkip(m) ? "undo" : "x", isSkip(m) ? "保管の対象に戻す" : "保管しない（知らせに出さない）", `data-k="${esc(m.key)}" data-on="${isSkip(m) ? "" : "1"}"`),
          vcount(m) ? mi("delvaults", "trash", "保管庫から全部削除", `data-k="${esc(m.key)}"`, true) : "",
        ], "調べる・そのほか")}</div></div></div></div></article>`;
  }).join("") + `</div>`;
  const lost = (d.lost || []).filter(x => (!q || x.name.toLowerCase().includes(q)) && (kf === "all" || (kf === "img") === (x.kind === "gguf" && x.key.startsWith("gguf:image/"))));
  if (lost.length && (S.filter === "all" || S.filter === "lost")) {
    h += `<div class="sec"><h3>手元に無いモデル</h3><span class="line"></span></div>
      ${d.offline?.length ? `<div class="note warn" style="margin-bottom:10px">${ic("alert")}<div>${d.offline.map(esc).join("・")} が見つかりません。つなぎ直すと戻るかもしれません。</div></div>` : ""}
      <div class="mlist stag">` + lost.map((x, i) => `<article class="mcard ${x.ok ? "acked" : ""}" data-key="lost:${esc(x.key)}" style="--i:${Math.min(i, 14)}"><div class="mhead" style="cursor:default">
        <div class="mname">${x.kind === "gguf" ? ic("file") : ""}<b>${esc(x.name)}</b>${x.ok ? `<span class="lab" title="問題ないとしてあります（アラートに出しません）">${ic("check")}問題ない</span>` : `<span class="lab warn"><i class="dot"></i>手元に無い</span>`}</div>
        <div class="mbad"><button class="btn sm" data-act="redl" data-k="${esc(x.key)}" title="記録している入手元から、もう一度ダウンロードします">${ic("down")}もう一度ダウンロード</button>
          ${menuHTML([mi("origin", "search", "配布元にまだあるか確かめる", `data-k="${esc(x.key)}"`), mi("ack", "check", x.ok ? "「問題ない」を外す" : "問題ない（アラートに出さない）", `data-k="${esc(x.key)}" data-on="${x.ok ? "" : "1"}"`), mi("forget", "x", "記録ごと消す（この一覧からも消える）", `data-k="${esc(x.key)}"`, true)])}</div>
        <div class="msize">${fmtB(x.size)}</div><span></span></div></article>`).join("") + `</div>`;
  }
  const fileSec = (title, list) => !list.length ? "" : `<div class="sec"><h3>${title}</h3><span class="line"></span></div><div class="mlist stag">` + list.map((g, i) => {
      const rows = [...vs, ...apps().filter(l => appOk(l, g.file))].map(l => {
        const st = g.where[l.id];
        let acts = st ? menuHTML([mi("verify", "shield", "検証（壊れていないか確かめる）", `data-f="${esc(g.file)}" data-loc="${l.id}"`), mi("delete", "trash", "ここから削除", `data-f="${esc(g.file)}" data-loc="${l.id}"`, true)])
          : (l.online ? `<button class="btn sm" data-act="ggufcopy" data-f="${esc(g.file)}" data-src="${Object.keys(g.where).find(id => locById(id)?.kind === "vault" && locById(id).online && g.where[id] === "ok") || Object.keys(g.where)[0]}" data-to="${l.id}">${ic("plus")}${l.kind === "app" ? `${esc(l.label)}へ` : "ここにも保存"}</button>` : "");
        return `<div class="lrow"><span class="nm">${ic(l.kind === "app" ? "play" : "hdd")}${esc(l.label)}</span>${st ? statusLab("ok", "あり") : `<span class="mut" style="font-size:12px">${l.online ? "なし" : "未接続"}</span>`}<div class="acts">${acts}</div></div>`;
      }).join("");
      const k = "gguf:" + g.file, open = S.open.has(k);
      return `<article class="mcard ${open ? "open" : ""}" data-key="${esc(k)}" style="--i:${Math.min(i, 14)}"><div class="mhead" data-act="toggle" data-k="${esc(k)}">
        <div class="mname">${ic(fCat(g.file) ? "image" : "file")}<b>${esc(fBase(g.file))}</b>${fCat(g.file) ? `<span class="tag ns">${esc(IMGC[fCat(g.file)])}</span>${g.meta?.base ? `<span class="tag ns">${esc(g.meta.base)}</span>` : ""}` : ""}</div><div class="mbad">${vaultSum(g.where)}</div>
        <div class="msize">${fmtB(g.size)}</div><span class="chev">${ic("chev")}</span></div>
        <div class="mbody"><div><div class="in">${rows}${g.meta && (g.meta.page || g.meta.url) ? `<div class="hint mono ell">${ic("link")} ${esc(g.meta.page || g.meta.url)}</div>` : ""}</div></div></div></article>`;
    }).join("") + `</div>`;
  if (kf !== "img") h += fileSec("GGUF ファイル", gl.filter(g => !fCat(g.file)));
  if (kf !== "llm") h += fileSec("画像モデル", gl.filter(g => fCat(g.file)));
  return h;
};
AFTER.models = fresh => {
  const q = $("#mq");
  if (!fresh) return;
  q && q.addEventListener("input", () => { S.q = q.value; S.sig = ""; render(""); });
};

V.download = d => {
  const ex = ["qwen3:14b", "gemma3:12b", "huihui_ai/qwen3-abliterated:14b", "hf.co/unsloth/Qwen3-14B-GGUF", "https://ollama.com/library/llama3.2", "https://civitai.com/models/…"];
  return `<section class="card dlhero glass"><div class="row wrap" style="position:relative;z-index:1"><h3 class="grad-t grow">モデルを探して保管</h3><button class="btn sm ghost" data-act="aiprompt">${ic("copy")}AI に聞くときの文章</button></div>
    <p class="mut">名前の書き方はおおざっぱで大丈夫。AI の回答を丸ごと貼れば、モデル名だけを拾います。Ollama のドライブは使わず、保管庫へ直接保存します。</p>
    <form class="dlform" id="dlf"><div class="sbox">${ic("search")}<textarea class="inp" id="dlq" rows="1" placeholder="モデル名・URL・AI の回答を、そのまま貼り付け（qwen3 14b のような書き方でも大丈夫）" autocomplete="off">${esc(S.dl.q)}</textarea></div>
    <button class="btn primary">${ic("search")}調べる</button></form>
    <div class="ex"><span class="mut2" style="font-size:12px;align-self:center">例</span>${ex.map(e => `<button class="chip" data-act="dlex" data-v="${esc(e)}">${esc(e)}</button>`).join("")}</div></section>
    <div class="res" id="dlres">${dlResHTML()}</div>`;
};
function dlResHTML() {
  const r = S.dl.res;
  if (!r) return "";
  if (r === "loading") return `<div class="card"><div class="skel" style="height:26px;width:40%"></div><div class="skel" style="height:14px;width:70%;margin-top:12px"></div><div class="skel" style="height:90px;margin-top:18px"></div></div>`;
  if (r.kind === "multi") return multiHTML(r);
  if (r.kind === "notfound") return `<div class="card stag"><div class="note warn">${ic("alert")}<div>「${esc(r.text)}」は見つかりませんでした。名前の書き方が少し違うのかもしれません。</div></div>
    ${r.suggest.length ? `<div class="sec"><h3>もしかして</h3><span class="line"></span></div><div class="ex">${r.suggest.map(x => `<button class="chip" data-act="dlpick" data-v="${esc(x)}">${esc(x)}</button>`).join("")}</div><div class="hint">選ぶと、標準のサイズで調べます。サイズ違いは「名前:14b」のように付け足してください。</div>` : ""}
    <div style="margin-top:14px">${linksHTML("registry.ollama.ai/library/" + r.text.replace(/[\s:\/]+/g, "-") + "/latest", true)}</div></div>`;
  if (r.error) return `<div class="note bad">${ic("alert")}<div>${esc(r.error)}</div></div>`;
  if (r.kind === "hfrepo") {
    return `<div class="card stag"><div class="rhead"><div><div class="mut" style="font-size:12px">Hugging Face</div><b style="font-size:18px">${esc(r.user)}/${esc(r.repo)}</b></div><div class="sz"><span class="mut">GGUF</span> <b>${r.files.length}</b><span class="mut"> 個</span></div></div>
      <div class="note" style="margin:14px 0">${ic("info")}<div><b>Ollama形式</b>：保管後「Ollamaへ戻す」でそのまま使えます。<br><b>ファイルのまま</b>：GGUF を1ファイルで保存します（他のアプリでも使えます）。</div></div>
      <div class="flist">${r.files.map(f => `<div class="fitem">${f.quant ? `<span class="tag">${esc(f.quant)}</span>` : ""}<span class="grow ell mono" title="${esc(f.path)}">${esc(f.path)}</span><span class="mut">${fmtB(f.size)}</span>
        ${f.ref ? `<button class="btn sm primary" data-act="dlpick" data-v="${esc(f.ref)}">Ollama形式</button>` : ""}<button class="btn sm" data-act="dlpick" data-v="${esc(f.url)}">ファイルのまま</button></div>`).join("")}</div></div>`;
  }
  const vs = vaults().filter(v => v.online);
  if (S.dl.targets === null) { const h = haveSet(r.where); S.dl.targets = new Set([...h].filter(id => vs.some(v => v.id === id)).concat(autoPick(h, r.size || 0))); }
  const isModel = r.kind === "model";
  const already = isModel ? Object.entries(r.where || {}).filter(([, s]) => s === "ok" || s === "away").map(([k]) => locById(k)?.label).filter(Boolean) : [];
  const t = S.dl.targets;
  const isImg = !isModel && (r.area || "").startsWith("image/");
  return `<div class="card stag"><div class="rhead"><div class="grow" style="min-width:0"><div class="mut" style="font-size:12px">${isModel ? "Ollama 形式のモデル" : r.source === "civitai" ? "Civitai の画像モデル" : isImg ? "画像モデルのファイル" : "ファイル"}</div>
      <b style="font-size:19px;word-break:break-all">${esc(isModel ? r.name : r.title || r.filename)}</b>
      ${r.source === "civitai" ? `<div class="layers">${[r.version, r.base, r.ctype].filter(Boolean).map(t => `<span class="tag ns">${esc(t)}</span>`).join("")}<span class="tag ns mono">${esc(r.filename)}</span></div>` : ""}
      ${isModel ? `<div class="layers">${r.layers.map(l => `<span class="tag ns">${esc(l.type)} ${fmtB(l.size)}</span>`).join("")}</div>` : `<div class="hint mono ell">${esc(r.url)}</div>`}
      ${r.asked ? `<div class="hint">「${esc(r.asked)}」を <b>${esc(r.name)}</b> として見つけました</div>` : ""}
      ${already.length ? `<div style="margin-top:10px">${already.map(a => `<span class="lab ok"><i class="dot"></i>保存済み：${esc(a)}</span>`).join(" ")}</div>` : ""}</div>
      <div class="sz"><div class="mut" style="font-size:12px">サイズ</div><b>${r.size ? fmtB(r.size) : "不明"}</b></div></div>
    ${isModel && r.same?.length ? `<div class="note" style="margin-top:14px">${ic("info")}<div>名前は違いますが、中身が同じモデルがすでにあります：<b>${r.same.map(esc).join("、")}</b>。保存しても、本体は共有されるので容量はほとんど増えません。</div></div>` : ""}
    ${isModel ? `<div style="margin-top:12px">${linksHTML(r.key)}</div>` : ""}
    ${r.sha256 ? `<div class="hint" style="margin-top:10px">${ic("shield")} 配布元が公開しているハッシュで、ダウンロード後に照合します</div>` : ""}
    ${r.unsafe ? `<div class="note warn" style="margin-top:12px">${ic("alert")}<div>このファイルは古い形式（.ckpt／Pickle）です。開くだけでプログラムが動く可能性がある形式なので、信頼できる作者のものだけにしてください。</div></div>` : ""}
    ${!isModel && r.filename ? `<div class="sec"><h3>入れる場所${isImg ? "（ComfyUI と同じ並び）" : ""}</h3><span class="line"></span></div>
      <div class="row wrap" style="gap:6px">${/\.gguf$/i.test(r.filename) ? `<button class="chip ${!r.area ? "on" : ""}" data-act="dlarea" data-a="">LLM（GGUF）</button>` : ""}${Object.entries(IMGC).map(([k, l]) => `<button class="chip ${r.area === "image/" + k ? "on" : ""}" data-act="dlarea" data-a="image/${k}">${esc(l)}</button>`).join("")}</div>
      <div class="hint">自動で判断しました。違っていたら選び直してください。</div>` : ""}
    <div class="sec"><h3>保存先</h3><span class="line"></span></div>
    ${vs.length ? `<div class="pick">${vs.map(v => tglHTML(`data-act="dlt" data-id="${v.id}"`, t.has(v.id), esc(v.label), "", diskBar(v))).join("")}
      ${isModel && locById("ollama") ? tglHTML(`data-act="dlo"`, S.dl.ollama, "Ollama にも入れる", "すぐ使いたいとき", locById("ollama")?.disk ? diskBar(locById("ollama")) : "") : ""}
      ${!isModel ? appTiles([r.area ? `${r.area}/${r.filename}` : r.filename], "dlt") : ""}</div>`
      : `<div class="note warn">${ic("alert")}<div>保管庫がありません。<a href="#settings" data-go="settings">設定</a>で登録してください。</div></div>`}
    <div class="sec"><h3>一時保存先</h3><span class="line"></span></div>
    <div class="row wrap"><span class="mono grow ell" style="font-size:12.5px">${esc(S.dl.temp || S.d.config.temp_effective)}</span><button class="btn sm" data-act="dltemp">${ic("folder")}変える</button>${S.dl.temp ? `<button class="btn sm ghost" data-act="dltempreset">既定に戻す</button>` : ""}</div>
    <div class="hint">ダウンロード中のファイルを置く場所です。保存先と同じドライブなら、コピーせず一瞬で移します。</div>
    <div class="sec"><h3>容量チェック</h3><span class="line"></span></div><div id="dlplan">${planHTML(null)}</div>
    <div class="row" style="justify-content:flex-end;margin-top:18px"><button class="btn primary big" id="dlgo" data-act="dlstart" disabled>${ic("down")}ダウンロードして保管</button></div></div>`;
}
AFTER.download = () => {
  const f = $("#dlf");
  const q = $("#dlq");
  const grow = () => { q.style.height = "auto"; q.style.height = Math.min(q.scrollHeight + 2, 220) + "px"; };
  f && f.addEventListener("submit", e => { e.preventDefault(); dlSubmit(q.value); });
  q?.addEventListener("input", e => { S.dl.q = e.target.value; grow(); });
  q?.addEventListener("keydown", e => { if (e.key === "Enter" && !e.shiftKey && !e.isComposing) { e.preventDefault(); dlSubmit(q.value); } });
  q?.addEventListener("paste", () => setTimeout(() => { grow(); if (/\s/.test(q.value.trim())) dlSubmit(q.value); }, 0));
  q && grow();
  dlPlan();
};
const urlParams = (r, targets) => ({ url: r.url, filename: r.filename, size: r.size, area: r.area || "", sha256: r.sha256 || "", approx: !!r.approx,
  page: r.page || "", base: r.base || "", title: r.title || "", targets, temp: S.dl.temp });
async function dlSubmit(text) {
  text = (text || "").trim();
  if (!text) return;
  if (!/\s/.test(text)) return dlResolve(text);
  S.dl.q = text; S.dl.res = "loading"; morph($("#dlres"), dlResHTML());
  try {
    const r = await api("extract", { text });
    if (!r.items.length && !/\n/.test(text) && text.length < 80) return dlResolve(text, true);
    if (!r.items.length) { S.dl.res = { error: "モデル名や URL が見つかりませんでした。AI に「ollama pull 名前」の形で書いてもらうと確実です" }; morph($("#dlres"), dlResHTML()); return; }
    if (r.items.length === 1) return dlResolve(r.items[0].text, true);
    S.dl.targets = null; S.dl.ollama = false;
    S.dl.res = { kind: "multi", items: r.items.map(x => ({ ...x, sel: x.kind !== "hfrepo", info: x.kind === "hfrepo" ? { repo: true } : null })) };
    morph($("#dlres"), dlResHTML());
    const multi = S.dl.res, todo = multi.items.filter(x => !x.info);
    const worker = async () => { while (todo.length) { const it = todo.shift(); try { it.info = await api("resolve", { text: it.text }); if (Object.entries(it.info.where || {}).some(([k, v]) => k !== "ollama" && (v === "ok" || v === "away"))) it.sel = false; } catch (e) { it.info = { error: e.message }; it.sel = false; } if (S.dl.res === multi) morph($("#dlres"), dlResHTML()); } };
    await Promise.all([worker(), worker(), worker()]);
  } catch (e) { S.dl.res = { error: e.message }; morph($("#dlres"), dlResHTML()); }
}
function multiHTML(r) {
  const vs = vaults().filter(v => v.online);
  const sel = r.items.filter(x => x.sel && x.info && !x.info.error && !x.info.repo);
  if (S.dl.targets === null) S.dl.targets = new Set(autoPick(new Set(), sel.reduce((a, x) => a + (x.info.size || 0), 0)));
  const total = sel.reduce((a, x) => a + (x.info.size || 0), 0);
  const rows = r.items.map((x, i) => {
    const inf = x.info;
    let right = `<span class="skel" style="width:70px;height:16px;display:inline-block"></span>`;
    if (inf?.kind === "notfound") { inf.error = "見つかりません"; x.sel = false; }
    if (inf?.error) right = `<span class="lab bad" title="${esc(inf.error)}"><i class="dot"></i>見つかりません</span>`;
    else if (inf?.repo) right = `<button class="btn sm" data-act="dlpick" data-v="${esc(x.text)}">量子化を選ぶ</button>`;
    else if (inf) right = `${Object.values(inf.where || {}).includes("ok") ? `<span class="lab ok"><i class="dot"></i>保存済みあり</span>` : inf.same?.length ? `<span class="lab" title="${esc(inf.same.join("、"))}">中身が同じものあり</span>` : ""}<span class="mut">${inf.size ? fmtB(inf.size) : "サイズ不明"}</span>`;
    const can = inf && !inf.error && !inf.repo;
    return `<div class="fitem ${can ? "" : "dim"}"><button class="tgl mini ${x.sel ? "on" : ""} ${can ? "" : "dis"}" data-act="mtog" data-i="${i}"><span class="box">${ic("check")}</span></button>
      <span class="tag ns">${x.kind === "civitai" ? "Civitai" : x.kind === "url" ? "ファイル" : x.kind === "hfrepo" ? "HFリポジトリ" : "Ollama"}</span><b class="grow ell" title="${esc(x.text)}">${esc(inf?.title || ((x.kind === "url" || x.kind === "civitai") && inf?.filename ? inf.filename : x.label))}</b>${right}</div>`;
  }).join("");
  const warn = vs.filter(v => S.dl.targets.has(v.id) && v.disk && total > v.disk.free - 2 * 1024 ** 3);
  return `<div class="card stag"><div class="rhead"><div><div class="mut" style="font-size:12px">貼り付けから見つかったもの</div><b style="font-size:19px">${r.items.length} 個</b></div>
      <div class="sz"><div class="mut" style="font-size:12px">選択中 ${sel.length} 個の合計</div><b>${fmtB(total)}</b></div></div>
    <div class="flist" style="margin-top:14px">${rows}</div>
    <div class="sec"><h3>保存先</h3><span class="line"></span></div>
    ${vs.length ? `<div class="pick">${vs.map(v => tglHTML(`data-act="mdt" data-id="${v.id}"`, S.dl.targets.has(v.id), esc(v.label), "", diskBar(v))).join("")}
      ${locById("ollama") && sel.some(x => x.info.kind === "model") ? tglHTML(`data-act="mdo"`, S.dl.ollama, "Ollama にも入れる", "すぐ使いたいとき", locById("ollama")?.disk ? diskBar(locById("ollama")) : "") : ""}
      ${appTiles(sel.filter(x => x.info.kind !== "model").map(x => x.info.area ? `${x.info.area}/${x.info.filename}` : x.info.filename), "mdt")}</div>` : `<div class="note warn">${ic("alert")}<div>保管庫がありません。設定で登録してください。</div></div>`}
    ${warn.length ? `<div class="note warn" style="margin-top:12px">${ic("alert")}<div>${warn.map(v => esc(v.label)).join("・")} の空きが足りないかもしれません（保存済みの分は差し引かれます。足りない作業は開始前に止まります）</div></div>` : ""}
    <div class="row" style="justify-content:flex-end;margin-top:18px"><button class="btn primary big" data-act="mstart" ${sel.length && S.dl.targets.size ? "" : "disabled"}>${ic("down")}選んだ ${sel.length} 個をダウンロードして保管</button></div></div>`;
}
async function dlResolve(text, keepQ = false) {
  if (!keepQ) S.dl.q = text;
  S.dl.res = "loading"; S.dl.targets = null; S.dl.ollama = false;
  morph($("#dlres"), dlResHTML());
  try { S.dl.res = await api("resolve", { text }); }
  catch (e) { S.dl.res = { error: e.message }; }
  morph($("#dlres"), dlResHTML()); dlPlan();
}
function dlTargets() { const t = [...(S.dl.targets || [])]; if (S.dl.ollama && S.dl.res?.kind === "model") t.push("ollama"); return t; }
let planSeq = 0;
async function dlPlan() {
  const r = S.dl.res, box = $("#dlplan");
  if (!box || !r || !r.kind || r.kind === "hfrepo") return;
  const seq = ++planSeq, targets = dlTargets();
  $("#dlgo").disabled = true;
  if (!targets.length) { box.innerHTML = `<div class="mut">保存先を選んでください</div>`; return; }
  box.innerHTML = planHTML(null);
  try {
    const p = await api("plan", r.kind === "model" ? { action: "pull", ref: r.ref, targets, temp: S.dl.temp } : { action: "url", size: r.size, filename: r.filename, area: r.area || "", targets, temp: S.dl.temp });
    if (seq !== planSeq) return;
    box.innerHTML = planHTML(p); $("#dlgo").disabled = !p.ok;
  } catch (e) { box.innerHTML = `<div class="note bad">${ic("alert")}<div>${esc(e.message)}</div></div>`; }
}

const qOrder = () => S.d.jobs.filter(x => x.status === "queued").sort((a, b) => (a.order ?? a.created) - (b.order ?? b.created));
function jobHTML(j) {
  const pct = j.total ? Math.min(100, liveDone(j) / j.total * 100) : (j.status === "done" ? 100 : 0);
  let L = { running: ["run", "実行中"], queued: ["", "順番待ち"], paused: ["warn", "中断"], error: ["bad", "エラー"], done: ["ok", "完了"] }[j.status] || ["", j.status];
  const q = j.status === "queued" ? qOrder() : [], qi = q.findIndex(x => x.id === j.id);
  if (qi >= 0) L[1] = qi === 0 ? "次に実行" : `順番待ち ${qi + 1}`;
  const ord = qi >= 0 && q.length > 1 ? `<button class="iconbtn sm" data-act="jmove" data-how="top" data-id="${j.id}" data-tip="いちばん先に" ${qi ? "" : "disabled"}>${ic("top")}</button><button class="iconbtn sm" data-act="jmove" data-how="up" data-id="${j.id}" data-tip="1つ先に" ${qi ? "" : "disabled"}>${ic("up")}</button><button class="iconbtn sm" data-act="jmove" data-how="down" data-id="${j.id}" data-tip="1つ後に" data-tip-pos="end" ${qi < q.length - 1 ? "" : "disabled"}>${ic("dn")}</button>` : "";
  const acts = (j.status === "running" || j.status === "queued") ? ord + `<button class="btn sm" data-act="jcancel" data-id="${j.id}" title="一時停止します。「再開」で続きから進みます">${ic("pause")}中断</button>`
    : `${j.status === "paused" || j.status === "error" ? `<button class="btn sm primary" data-act="jresume" data-id="${j.id}">${ic("play")}再開</button>` : ""}<button class="iconbtn sm" data-act="jremove" data-id="${j.id}" aria-label="一覧から消す" data-tip-pos="end" data-tip="${j.status === "done" ? "一覧から消す（保存したモデルは残ります）" : "取りやめて一覧から消す（途中のファイルは片付けます。保存済みのモデルは残ります）"}">${ic("x")}</button>`;
  return `<article class="job st-${j.status}" data-job="${j.id}" data-key="j:${j.id}"><div class="jh"><span class="lab ${L[0]}"><i class="dot"></i>${L[1]}</span><b>${esc(j.title)}</b><div class="acts">${acts}</div></div>
    <div class="bar ${j.status === "running" ? "live" : ""}"><i style="width:${pct}%"></i></div>
    <div class="jm"><span class="jp ell">${esc(j.phase || "")}</span><span class="jn">${jobNums(j)}</span></div>
    ${j.error ? `<div class="note bad err">${ic("alert")}<div>${esc(j.error)}</div></div>` : ""}
    ${j.log.length ? `<details ${S.logs.has(j.id) ? "open" : ""} data-log="${j.id}"><summary>ログ（${j.log.length}）</summary><pre>${esc(j.log.join("\n"))}</pre></details>` : ""}</article>`;
}
function jobNums(j, done = j.done) {
  if (!j.total) return j.status === "done" ? "完了" : "";
  let s = `${fmtB(done)} / ${fmtB(j.total)}`;
  if (j.status === "running" && j.speed > 0) s += `・${fmtB(j.speed)}/s・残り約${fmtT((j.total - done) / j.speed)}`;
  return s;
}
/* 状態：インターネット（配布元）→ モデル → 保存先 の流れ図。線の色で「取り直せるか」「何か所にあるか」が分かる */
/* モデルの大きさの「枠」：名前の 27b・8x7b などから。読めなければファイルの大きさから目安を出す */
function sizeClass(name, bytes) {
  const s = (name || "").toLowerCase(), m = s.match(/(?:^|[^a-z0-9.])(\d+x)?(\d+(?:\.\d+)?)b(?![a-z])/);
  if (m) return (m[1] || "") + m[2].replace(/\.0$/, "") + "B";
  const g = bytes / 1024 ** 3;
  return g < 2.5 ? "〜3B級" : g < 6 ? "7B級" : g < 10 ? "14B級" : g < 22 ? "30B級" : g < 45 ? "70B級" : "超大型";
}
const clsNum = c => { const m = c.match(/(\d+)x(\d+(?:\.\d+)?)|(\d+(?:\.\d+)?)/); return m ? (m[1] ? m[1] * m[2] : +m[3]) : 999; };
/* ファイル型のモデル（GGUF・画像）の見せ方 */
const IMGC = { checkpoints: "本体", diffusion_models: "本体（GGUF 圧縮版）", loras: "LoRA", vae: "VAE", embeddings: "埋め込み", controlnet: "ControlNet", upscale_models: "拡大", other: "その他" };
const fBase = fid => fid.split("/").pop();
const fCat = fid => fid.startsWith("image/") ? fid.split("/")[1] : "";
const fKind = fid => fid.startsWith("image/") ? `画像・${IMGC[fCat(fid)] || ""}` : "GGUF";
const OST = { alive: ["生きている", "#5eead4"], gone: ["リンク切れ", "#f87171"], unknown: ["確認できず", "#fbbf24"], none: ["未確認", "#64748b"] };
const CPC = n => n >= 3 ? "#5eead4" : n === 2 ? "#a5b4fc" : n === 1 ? "#fb923c" : "#f87171";
function flowData(d) {
  const locs = d.locations.filter(l => l.kind === "ollama" || l.kind === "app" || (l.kind === "vault" && (l.online || l.keep)));
  const O = d.origins || {};
  const it = [
    ...d.models.map(m => ({ k: m.key, name: m.name, s: m.size, w: m.where, kind: "model" })),
    ...d.ggufs.map(g => ({ k: "gguf:" + g.file, name: fBase(g.file), s: g.size, w: g.where, kind: "gguf", img: fCat(g.file), url: (g.meta || {}).url || "", base: (g.meta || {}).base || "", title: (g.meta || {}).title || "" })),
    ...(d.lost || []).map(x => ({ k: x.key, name: fBase(x.name), s: x.size, w: {}, kind: x.kind, lost: true, img: x.kind === "gguf" ? fCat(x.key.slice(5)) : "", url: x.url || "" })),
  ].map(x => ({ ...x, cls: x.img ? `画像・${IMGC[x.img]}` : sizeClass(x.name, x.s), o: (O[x.k] || {}).state || "none", at: (O[x.k] || {}).at, alt: (O[x.k] || {}).alt,
    at2: locs.filter(l => x.w[l.id] === "ok" || x.w[l.id] === "away").map(l => l.id) }));
  const rank = { alive: 0, none: 1, unknown: 2, gone: 3 };   // 上から「安心」→「危ない」の順。線が交差しにくい
  it.sort((a, b) => rank[a.o] - rank[b.o] || b.at2.length - a.at2.length || b.s - a.s);
  return { locs, it };
}
/* 高さは上限つき（モデルが増えても下のボタンまで画面に収まる）。選んだものだけ太く、ほかは細くして全体に収める */
const sankeyH = n => Math.min(400, Math.max(260, n * 28 + 40));
function sankeySVG(d) {
  const { locs, it } = flowData(d), sel = S.mapSel || S.mapPick || null;
  if (!it.length) return "";
  // スマホは縦長の配置にして、全体を1画面で見せる（文字は大きめ）
  const nar = innerWidth <= 700, n = it.length, H = nar ? 1100 : sankeyH(n), W = 1000;
  const x0 = nar ? 215 : 150, x1 = nar ? 505 : 470, x2 = nar ? 745 : 820, top = nar ? 44 : 26, bot = H - 8;
  const isOn = x => S.mapSel ? S.mapSel === x.k : pickOn(x);
  const gap = Math.min(6, Math.max(1.5, 120 / n));
  const w = it.map(x => sel && isOn(x) ? 4 : 1), unit = (bot - top - (n - 1) * gap) / w.reduce((a, b) => a + b, 0);
  const row = w.map(v => Math.min(v * unit, 30)), y = []; let acc = top;
  row.forEach((h, i) => { y.push(acc); acc += h + gap; });
  const shift = (bot - (acc - gap)) / 2; y.forEach((v, i) => y[i] = v + Math.max(0, shift));
  // 左（配布元）：線の太さの合計で高さを決め、枠に収まるよう縮める
  const groups = ["alive", "none", "unknown", "gone"].map(st => ({ st, items: it.map((x, i) => i).filter(i => it[i].o === st) })).filter(g => g.items.length);
  const lsum = row.reduce((a, b) => a + b, 0), lk = Math.min(1, (bot - top - (groups.length - 1) * 14) / lsum);
  let gy = top; const gpos = {};
  groups.forEach(g => { const h = g.items.reduce((a, i) => a + row[i] * lk, 0); gpos[g.st] = { y: gy, h, used: 0 }; gy += h + 14; });
  // 右（保存先）：入ってくる線の太さの合計
  const tgtOf = x => x.at2.length ? x.at2 : ["_none"];
  const ends = [...locs.map(l => ({ id: l.id, label: l.label, off: !l.online, c: it.filter(x => x.at2.includes(l.id)).length })), { id: "_none", label: "どこにも無い", c: it.filter(x => !x.at2.length).length, red: true }].filter(e => e.c);
  const rin = {}; it.forEach((x, i) => tgtOf(x).forEach(id => rin[id] = (rin[id] || 0) + row[i] * .7));
  const rsum = Object.values(rin).reduce((a, b) => a + b, 0), rk = Math.min(1.6, (bot - top - (ends.length - 1) * 14) / rsum);
  let ry = top; const rpos = {};
  ends.forEach(e => { const h = rin[e.id] * rk; rpos[e.id] = { y: ry, h, used: 0 }; ry += h + 14; });
  const band = (xa, ya, ha, xb, yb, hb) => { const c = (xa + xb) / 2; return `M${xa} ${ya}C${c} ${ya} ${c} ${yb} ${xb} ${yb}L${xb} ${yb + hb}C${c} ${yb + hb} ${c} ${ya + ha} ${xa} ${ya + ha}Z`; };
  let L = "", M = "", R = "", T = "";
  it.forEach((x, i) => {
    const on = isOn(x), cls = sel ? (on ? "on" : "off") : "", h = row[i];
    const g = gpos[x.o], lh = h * lk, gy0 = g.y + g.used; g.used += lh;
    L += `<path class="lk ${cls}" d="${band(x0 + 14, gy0, lh, x1, y[i], h)}" fill="${OST[x.o][1]}" data-act="msel" data-k="${esc(x.k)}"/>`;
    const c = CPC(x.at2.length);
    tgtOf(x).forEach(id => { const r = rpos[id], th = h * .7 * rk, ty = r.y + r.used; r.used += th;
      R += `<path class="lk ${cls}" d="${band(x1 + 6, y[i] + h * .15, h * .7, x2, ty, th)}" fill="${c}" data-act="msel" data-k="${esc(x.k)}"/>`; });
    M += `<g class="mn ${cls}" data-act="msel" data-k="${esc(x.k)}"><title>${esc(x.name)}</title><rect x="${x1}" y="${y[i]}" width="6" height="${h}" rx="2" fill="${x.lost ? "#f87171" : "#e8ecf4"}"/></g>`;
    // 名前は線と重ならないよう、真ん中の柱の左に、下地つきで出す
    if (on && S.mapSel) { const t = `${x.name}${x.at2.length > 1 ? ` ×${x.at2.length}` : ""}`, tw = Math.min(nar ? 280 : 300, t.length * (nar ? 12 : 6.6) + 18), cy = y[i] + h / 2;
      T += `<g class="sk-tag"><rect x="${x1 - 10 - tw}" y="${cy - (nar ? 18 : 11)}" width="${tw}" height="${nar ? 36 : 22}" rx="${nar ? 18 : 11}"/><text x="${x1 - 19}" y="${cy + 4}" text-anchor="end">${esc(t)}</text></g>`; }
  });
  const lnodes = groups.map(({ st, items }) => { const g = gpos[st]; return `<rect x="${x0}" y="${g.y}" width="14" height="${Math.max(4, g.h)}" rx="4" fill="${OST[st][1]}"/><text x="${x0 - 10}" y="${g.y + g.h / 2 + 4}" class="sk-l" text-anchor="end">${OST[st][0]} ${items.length}</text>`; }).join("");
  const rnodes = ends.map(e => `<rect x="${x2}" y="${rpos[e.id].y}" width="14" height="${Math.max(4, rpos[e.id].h)}" rx="4" ${e.red ? `fill="none" stroke="#f87171" stroke-dasharray="4 3"` : `fill="#e8ecf4" fill-opacity=".85"`}/><text x="${x2 + 24}" y="${rpos[e.id].y + rpos[e.id].h / 2 + 4}" class="sk-l ${e.red ? "red" : ""}">${esc(e.label)}${e.off ? "（外してある）" : ""} ${e.c}</text>`).join("");
  return `<svg class="sk ${sel ? "sel" : ""}" viewBox="0 0 ${W} ${H}" role="img" aria-label="配布元・モデル・保存先の流れ">
    <text x="${x0 + 7}" y="${nar ? 24 : 14}" class="sk-h" text-anchor="middle">配布元</text><text x="${x1 + 3}" y="${nar ? 24 : 14}" class="sk-h" text-anchor="middle">モデル ${n}</text><text x="${x2 + 7}" y="${nar ? 24 : 14}" class="sk-h" text-anchor="middle">保存先</text>
    <g class="lks">${L}${R}</g>${M}${lnodes}${rnodes}${T}</svg>`;
}
function flowDetail(d) {
  const { locs, it } = flowData(d), x = it.find(y => y.k === S.mapSel);
  if (!x) return `<div class="hint" style="text-align:center;margin:10px 0 0">線やモデルを押すと、そのモデルの経路と詳しい状態が出ます</div>`;
  const src = x.alt || (x.k.startsWith("gguf:") ? (d.origins[x.k] || {}).url || "（記録なし）" : x.k.replace(/\/([^/]+)$/, ":$1"));
  const bad = x.o === "gone" || x.o === "unknown";
  return `<div class="card fdet" data-key="fd:${esc(x.k)}">
    <div class="row wrap" style="gap:10px;align-items:center"><b style="font-size:16px">${esc(x.name)}</b><span class="tag ns">${fmtB(x.s)}</span>
      <span class="lab" style="color:${OST[x.o][1]}"><i class="dot" style="background:${OST[x.o][1]}"></i>配布元：${OST[x.o][0]}${x.at ? `（${esc(x.at)}）` : ""}</span>
      <span class="grow"></span><button class="iconbtn sm" data-act="ocheck1" data-k="${esc(x.k)}" data-tip="この配布元を確かめる">${ic("refresh")}</button><button class="iconbtn sm" data-act="msel" data-k="" data-tip="閉じる" data-tip-pos="end">${ic("x")}</button></div>
    <div class="hint mono ell" style="margin:6px 0 10px">${x.alt ? "新しい入手元：" : "入手元："}${esc(src)}</div>
    <div class="row wrap" style="gap:6px">${locs.map(l => statusLab(x.w[l.id], l.label)).join("")}${x.lost ? `<span class="lab warn"><i class="dot"></i>どこにも無い</span><button class="btn sm" data-act="redl" data-k="${esc(x.k)}">${ic("down")}取り直す</button>` : ""}</div>
    ${bad ? `<div class="note warn" style="margin-top:12px">${ic("alert")}<div>配布元のリンクが${x.o === "gone" ? "切れています" : "確認できません"}。ネットから取り直せないかもしれません。同じモデルの別の配布先が見つかれば、ここに貼って登録できます。
      <div class="row" style="gap:8px;margin-top:10px"><input id="altin" class="inp grow" placeholder="新しいリンクやモデル名を貼る"><button class="btn sm primary" data-act="oalt" data-k="${esc(x.k)}">${ic("check")}照合して登録</button><button class="iconbtn sm" data-act="oask" data-k="${esc(x.k)}" data-tip="AI に探してもらう文をコピー" data-tip-pos="end">${ic("copy")}</button></div></div></div>` : ""}
  </div>`;
}
/* いろんな見え方：同じモデルたちを別の切り口で数える。押すと流れ図でそのグループだけ光る */
const DIMS = [
  { id: "cls", t: "大きさ別", get: x => x.cls, sort: (a, b) => clsNum(a) - clsNum(b) },
  { id: "cp", t: "何か所にあるか", get: x => x.at2.length >= 3 ? "3か所以上" : x.at2.length ? `${x.at2.length}か所` : "どこにも無い",
    col: v => v === "3か所以上" ? "#5eead4" : v === "2か所" ? "#a5b4fc" : v === "1か所" ? "#fb923c" : "#f87171", sort: (a, b) => (r => r(a) - r(b))(v => ["3か所以上", "2か所", "1か所", "どこにも無い"].indexOf(v)) },
  { id: "src", t: "入手元", get: x => /civitai/.test(x.url) ? "Civitai" : x.kind === "gguf" && /huggingface|hf\.co/.test(x.url) ? "Hugging Face" : x.kind === "gguf" ? "その他のファイル" : x.k.startsWith("hf.co/") ? "Hugging Face" : x.k.split("/")[1] === "library" ? "Ollama 公式" : "個人の公開" },
  { id: "kind", t: "種類", get: x => x.img ? "画像モデル" : x.kind === "gguf" ? "LLM（GGUF）" : "LLM（Ollama）" },
  { id: "fam", t: "系統", get: x => x.img ? "画像:" + imgBase(x) : llmFam(x) },
];
/* 系統：LLM は名前の頭（qwen・gemma など）、画像モデルは「元になっているモデル」（SD1.5・SDXL・Pony など）で分ける */
const llmFam = x => (((x.k.startsWith("gguf:") ? x.name : x.k.split("/")[2] || x.name).toLowerCase().match(/^[a-z]+/) || ["その他"])[0]);
function imgBase(x) {
  const t = `${x.base} ${x.title} ${x.name}`.toLowerCase();
  if (/pony/.test(t)) return "Pony";
  if (/illustrious|noob/.test(t)) return "Illustrious";
  if (/flux/.test(t)) return "FLUX";
  if (/sd ?3|sd3/.test(t)) return "SD3";
  if (/sdxl|xl\b|_xl|-xl/.test(t)) return "SDXL";
  if (/sd ?1\.?5|sdv1|sd15|v1-5|1\.5/.test(t)) return "SD1.5";
  if (x.img === "checkpoints") return x.s < 3e9 ? "SD1.5" : x.s < 8e9 ? "SDXL" : "大型（FLUX など）";
  return "不明";
}
const pickOn = x => { if (!S.mapPick) return false; const [id, v] = S.mapPick.split("|"); const D = DIMS.find(z => z.id === id); return D && D.get(x) === v; };
function viewsHTML(d, only) {
  const it = flowData(d).it;
  if (!it.length) return "";
  const card = (D, i) => {
    const G = {}; it.forEach(x => { const v = D.get(x); G[v] = (G[v] || 0) + 1; });
    const ks = Object.keys(G).sort(D.sort || ((a, b) => G[b] - G[a])), mx = Math.max(...Object.values(G)), n = it.length;
    const act = v => `data-act="mpick" data-p="${esc(D.id + "|" + v)}"`, on = v => S.mapPick === D.id + "|" + v ? "on" : "";
    let body;
    if (D.id === "cls") {   // LLM（パラメータ数）と画像（種類）は単位が違うので、枠を分けて並べる。幅は本数に合わせて配分
      const col = (v, mx, lab) => `<button class="vb-col ${on(v)}" ${act(v)}><b>${G[v]}</b><span class="vb-bar"><i style="height:${G[v] / mx * 100}%"></i></span><em>${esc(lab)}</em><small class="vb-sub">1個 約${fmtB(it.filter(x => D.get(x) === v).reduce((a, x) => a + x.s, 0) / G[v])}</small></button>`;
      const secs = [["LLM（パラメータ数）", ks.filter(v => !v.startsWith("画像"))], ["画像モデル（種類）", ks.filter(v => v.startsWith("画像"))]].filter(([, l]) => l.length);
      body = `<div class="vb-secs">${secs.map(([t, l]) => { const mx = Math.max(...l.map(v => G[v])); return `<div class="vb-sec" style="flex:${l.length} 1 0"><div class="vb-st">${t}</div><div class="vb-cols">${l.map(v => col(v, mx, v.replace(/^画像・/, ""))).join("")}</div></div>`; }).join("")}</div>`;
    }
    else if (D.id === "cp") { let a0 = 0; const R = 15.9;
      body = `<div class="vb-ring"><svg viewBox="0 0 42 42">${ks.map(v => { const f = G[v] / n * 100, seg = `<circle cx="21" cy="21" r="${R}" fill="none" stroke="${D.col(v)}" stroke-width="${on(v) ? 6 : 4.5}" stroke-dasharray="${Math.max(0, f - .8)} ${100 - f + .8}" stroke-dashoffset="${-a0}" transform="rotate(-90 21 21)" ${act(v)} style="cursor:pointer"/>`; a0 += f; return seg; }).join("")}
        <text x="21" y="22.5" text-anchor="middle" class="vb-rn">${n}</text><text x="21" y="27.5" text-anchor="middle" class="vb-rs">モデル</text></svg>
        <div class="vb-leg">${ks.map(v => `<button class="${on(v)}" ${act(v)}><i style="background:${D.col(v)}"></i>${esc(v)}<b>${G[v]}</b></button>`).join("")}</div></div>`; }
    else if (D.id === "src") body = `<div class="vb-rows">${ks.map(v => `<button class="vb-row ${on(v)}" ${act(v)}><span>${esc(v)}</span><span class="vb-h"><i style="width:${G[v] / mx * 100}%"></i></span><b>${G[v]}</b></button>`).join("")}</div>`;
    else if (D.id === "fam") {
      const secs = [["LLM（系統）", ks.filter(v => !v.startsWith("画像:"))], ["画像モデル（元になっているモデル）", ks.filter(v => v.startsWith("画像:"))]].filter(([, l]) => l.length);
      body = `<div class="vb-secs">${secs.map(([t, l]) => { const mx = Math.max(...l.map(v => G[v])); l.sort((a, b) => G[b] - G[a]);
        return `<div class="vb-sec" style="flex:1 1 0"><div class="vb-st">${t}</div><div class="vb-rows" style="max-width:none">${l.map(v => `<button class="vb-row ${on(v)}" ${act(v)}><span>${esc(v.replace(/^画像:/, ""))}</span><span class="vb-h"><i style="width:${G[v] / mx * 100}%"></i></span><b>${G[v]}</b></button>`).join("")}</div></div>`; }).join("")}</div>`;
    }
    else body = `<div class="vb-chips">${ks.map(v => `<button class="vb-chip ${on(v)}" ${act(v)} style="font-size:${12 + G[v] / mx * 10}px">${esc(v)}<b>${G[v]}</b></button>`).join("")}</div>`;
    return `<div class="vbig vb-${D.id}">${body}</div>`;
  };
  if (only) return card(DIMS.find(z => z.id === only), 0);
  return `<div class="sec"><h3>いろんな見え方</h3><span class="line"></span><span class="mut" style="font-size:12px">押すと流れ図でそのグループだけ光ります</span></div>
    <div class="vbento stag">${DIMS.map(card).join("")}</div>`;
}
/* 上の大きな枠 ＋ 下のモード切替。押すと枠の中身が入れ替わる */
const MODES = [{ id: "flow", t: "流れ", ic: "layers", sub: "配布元→保存先" }, ...DIMS.map(D => ({ id: D.id, t: D.t, ic: { cls: "chart", cp: "shield", src: "globe", fam: "tag", kind: "file" }[D.id], dim: D }))];
function modeFrame(d, sk) {
  const it = flowData(d).it, mode = S.mapMode || "flow";
  const sub = M => M.sub || `${new Set(it.map(M.dim.get)).size} グループ`;
  // どのモードでも枠の大きさを「流れ」と同じにする（切り替えても下のボタンが動かない）
  const inner = mode === "flow" ? sk : viewsHTML(d, mode);
  const foot = mode === "flow" ? `<div class="sklg"><span><i style="background:#5eead4"></i>3か所以上</span><span><i style="background:#a5b4fc"></i>2か所</span><span><i style="background:#fb923c"></i>1か所だけ</span><span><i style="background:#f87171"></i>リンク切れ・どこにも無い</span></div>`
    : `<div class="sklg">押すと「流れ」でそのグループだけ光らせます</div>`;
  return `<div class="card skcard"><div class="mframe" data-key="mf:${mode}" style="aspect-ratio:1000/${sankeyH(it.length)}">${inner}</div>${foot}</div>
    <div class="mdock-wrap"><nav class="mdock" role="tablist" aria-label="見え方を切り替える"><i class="mind"></i>${MODES.map((M, i) => `<button class="mtab ${M.id === mode ? "on" : ""}" role="tab" aria-selected="${M.id === mode}" style="--i:${i}" data-act="mmode" data-m="${M.id}">${ic(M.ic || "layers")}<b>${esc(M.t)}</b></button>`).join("")}</nav></div>
    ${mode === "flow" ? flowDetail(d) : ""}`;
}
V.map = d => {
  const locs = d.locations.filter(l => l.kind === "ollama" || l.kind === "vault" || l.kind === "app");
  const items = [...d.models.map(m => ({ s: m.size, w: m.where })), ...d.ggufs.map(g => ({ s: g.size, w: g.where }))];
  const cap = locs.map((l, i) => {
    const t = l.disk?.total || 0, used = l.disk ? t - l.disk.free : 0, mine = items.filter(x => x.w[l.id] === "ok" || x.w[l.id] === "away").reduce((a, x) => a + x.s, 0);
    const pc = v => t ? Math.min(100, v / t * 100) : 0;
    return `<div class="caprow" style="--i:${i}"><div class="capn"><b class="ell">${esc(l.label)}</b><span class="mut">${l.online ? (t ? `空き ${fmtB(l.disk.free)}` : "") : "外してある"}</span></div>
      <div class="capbar" title="モデル ${fmtB(mine)}・ほか ${fmtB(Math.max(0, used - mine))}・空き ${fmtB(l.disk?.free || 0)}"><i class="cm" style="width:${pc(mine)}%"></i><i class="co" style="width:${pc(Math.max(0, used - mine))}%"></i></div>
      <span class="mono capv">${t ? `${fmtB(used)} / ${fmtB(t)}` : "—"}</span></div>`;
  }).join("");
  const R = d.origin_run || {}, sk = sankeySVG(d);
  const lastAt = Object.values(d.origins || {}).map(o => o.at).filter(Boolean).sort().pop();
  return `<div class="sec"><h3>${esc((MODES.find(M => M.id === (S.mapMode || "flow")) || MODES[0]).t)}</h3><span class="line"></span>
      <span class="mut" style="font-size:12px">${R.running ? `配布元を確認中… ${R.done}/${R.total}` : lastAt ? `配布元の確認：${esc(lastAt)}` : "配布元はまだ確認していません"}</span>
      <button class="iconbtn sm ${R.running ? "spin" : ""}" data-act="ocheck" data-tip="配布元をまとめて確かめる（ネットだけ。HDD は読みません）" data-tip-pos="end">${ic("globe")}</button></div>
    ${sk ? modeFrame(d, sk) : `<div class="empty">${ic("layers")}<p>まだモデルがありません</p></div>`}
    <div class="sec"><h3>容量</h3><span class="line"></span><span class="lg"><i class="cm"></i>モデル<i class="co"></i>ほかのファイル<i></i>空き</span></div>
    <div class="card stag">${cap}</div>`;
};

V.jobs = d => {
  if (!d.jobs.length) return `<div class="empty"><div class="orb">${ic("bolt")}</div><b>作業はまだありません</b><span>保管やダウンロードを始めると、ここに進み具合が出ます</span></div>`;
  return `<div class="row" style="justify-content:flex-end;margin:4px 0 12px"><button class="btn sm ghost" data-act="jclear" title="完了した作業の記録だけを消します。保存したモデルや、実行中・中断中の作業はそのままです">${ic("check")}完了した作業を一覧から消す</button></div>
    <div class="note" style="margin-bottom:14px">${ic("info")}<div>中断・停電・通信切れでも、書きかけのファイルは残ります。「再開」で続きから進み、最後に必ず照合します。</div></div>
    <div class="mlist stag">${[...d.jobs.filter(x => x.status === "running"), ...qOrder(), ...d.jobs.filter(x => x.status !== "running" && x.status !== "queued")].map((j, i) => jobHTML(j).replace('class="job', `style="--i:${Math.min(i, 10)}" class="job`)).join("")}</div>`;
};
function patchJobs() {
  S.d.jobs.forEach(j => {
    const el = $(`[data-job="${j.id}"]`); if (!el) return;
    const d = liveDone(j), pct = j.total ? Math.min(100, d / j.total * 100) : (j.status === "done" ? 100 : 0);
    $(".bar>i", el).style.width = pct + "%";
    $(".jp", el).textContent = j.phase || "";
    $(".jn", el).textContent = jobNums(j, d);
    const pre = $("pre", el); if (pre) pre.textContent = j.log.join("\n");
  });
}
/* モード切替：光る下地を選んだボタンへすべらせる（ボタンが増えても横にスクロールして並ぶ） */
AFTER.map = () => {
  // カーソルを合わせたモデルの「配布元 → モデル → 行き先」を、まとめて光らせる
  const card = $(".skcard");
  if (card && !card._h) {
    card._h = 1;
    const set = k => { const svg = $("svg.sk", card); if (!svg) return;
      $$(".hl", svg).forEach(e => e.classList.remove("hl"));
      svg.classList.toggle("hov", !!k);
      if (k) $$(`[data-k="${CSS.escape(k)}"]`, svg).forEach(e => e.classList.add("hl")); };
    card.addEventListener("mouseover", e => { const t = e.target.closest("svg.sk [data-k]"); set(t ? t.dataset.k : ""); });
    card.addEventListener("mouseleave", () => set(""));
  }
  const dock = $(".mdock"), on = dock && $(".mtab.on", dock), ind = dock && $(".mind", dock);
  if (!on || !ind) return;
  ind.style.cssText = `transform:translateX(${on.offsetLeft}px);width:${on.offsetWidth}px`;
  const l = on.offsetLeft - dock.scrollLeft, r = l + on.offsetWidth;
  if (l < 0 || r > dock.clientWidth) dock.scrollTo({ left: on.offsetLeft - 24, behavior: "smooth" });
  if (!dock._k) { dock._k = 1; dock.addEventListener("keydown", e => { if (!/Arrow(Left|Right)/.test(e.key)) return;
    const bs = $$(".mtab", dock), i = bs.findIndex(b => b.classList.contains("on")), n = bs[(i + (e.key === "ArrowRight" ? 1 : bs.length - 1)) % bs.length];
    n.click(); setTimeout(() => $(".mtab.on")?.focus(), 30); }); }
};
AFTER.jobs = () => $$("details[data-log]").forEach(d => { if (d._b) return; d._b = 1; d.addEventListener("toggle", () => d.open ? S.logs.add(d.dataset.log) : S.logs.delete(d.dataset.log)); });

V.settings = d => {
  const c = d.config, o = d.ollama;
  const vs = vaults();
  return `<div class="set stag">
  <div class="card" style="--i:0"><h4>${ic("hdd")}保管庫</h4><p>モデルをしまう HDD のフォルダーです。何台でも登録でき、保管のときは前回選んだ保管庫にチェックが入ります（2台選べば RAID なしの二重化）。</p>
    <div class="vlist">${vs.length ? vs.map((v, i) => `<div class="vitem"><span class="lab ${v.online ? "ok" : "bad"}"><i class="dot"></i>${v.online ? "接続中" : "未接続"}</span>
      <div class="grow" style="min-width:180px"><div class="nm">${esc(v.label)}${v.keep ? ` <span class="lab away" style="margin-left:6px" title="外しても中身を一覧に残します"><i class="dot"></i>別で保管</span>` : ""}</div><div class="mut mono ell" style="font-size:12px">${esc(v.path)}</div>${mediaLab(v)}</div>
      <span class="mut" style="font-size:12px">${v.models}モデル・空き ${v.disk ? fmtB(v.disk.free) : "?"}</span>
      ${menuHTML([i ? mi("vup", "up", "上へ（上の保管庫が一時保存先の既定）", `data-id="${v.id}"`) : "", mi("vrename", "edit", "名前を変える", `data-id="${v.id}"`),
        v.online ? mi("vretire", "out", "取り外しの準備（買い替え・不調のとき）", `data-id="${v.id}"`) : "",
        !v.online ? mi("vpath", "folder", "場所を指定し直す（名前を変えた・移したとき）", `data-id="${v.id}"`) : "",
        mi("vkeep", "archive", v.keep ? "「別で保管」をやめる（外したら失われた扱い）" : "別で保管している（外しても一覧に残す）", `data-id="${v.id}" data-on="${v.keep ? "" : "1"}"`),
        mi("vremove", "x", "登録解除（ファイルは消えません）", `data-id="${v.id}"`, true)])}</div>`).join("")
      : `<div class="mut">まだありません</div>`}</div>
    <div class="row wrap"><input class="inp grow" id="vpath" placeholder="例：D:\\ModelHolder" style="min-width:220px"><input class="inp" id="vlabel" placeholder="名前（例：HDD1）" style="width:180px">
      <button class="btn" data-act="vbrowse">${ic("folder")}選ぶ</button><button class="btn primary" data-act="vadd">${ic("plus")}追加</button></div>
    <div class="hint">登録解除しても、HDD のファイルは消えません。同じフォルダーを追加し直せば元に戻ります。</div>
</div>

  <div class="card" style="--i:1"><h4>${ic("cube")}Ollama</h4><p>モデル置き場は自動で調べています。違うときだけ手動で指定してください。</p>
    <dl class="dl" style="margin-bottom:14px"><dt>使用中</dt><dd class="mono" style="word-break:break-all">${esc(o.dir)} <span class="tag ns">${esc(o.source)}</span></dd>
      <dt>自動検出</dt><dd class="mono" style="word-break:break-all">${esc(o.detected)} <span class="mut">（${esc(o.detected_source)}）</span></dd>
      ${o.dir && locById("ollama") && !locById("ollama").online ? `<dt></dt><dd><div class="note bad" style="margin:4px 0 0">${ic("alert")}<div><b class="mono">${esc(o.dir)}</b> が見つかりません。フォルダーの名前を変えた・移した場合は、新しい場所を選んでください。Ollama 本体の設定（OLLAMA_MODELS）もまとめて直します。
        <div class="row wrap" style="gap:8px;margin-top:8px"><button class="btn sm primary" data-act="opick">${ic("folder")}新しい場所を選ぶ</button><button class="btn sm" data-act="ofind">${ic("search")}自動で探す</button></div></div></div></dd>` : ""}
      ${o.source === "手動で指定" && o.dir && o.dir !== o.detected ? `<dt></dt><dd><div class="note warn" style="margin:4px 0 0">${ic("alert")}<div>このツールは <b class="mono">${esc(o.dir)}</b> を見ていますが、<b>Ollama 本体はまだ <span class="mono">${esc(o.detected || "（未設定）")}</span> を見ています</b>（Windows の設定 OLLAMA_MODELS が古いまま）。このままだと Ollama からモデルが見えません。
        <div style="margin-top:8px"><button class="btn sm primary" data-act="ofix" data-p="${esc(o.dir)}">${ic("check")}Ollama の設定も合わせる</button></div></div></div></dd>` : ""}
      <dt>Ollama 本体</dt><dd>${o.version ? `<span class="lab ok"><i class="dot"></i>接続中 v${esc(o.version)}</span>` : `<span class="lab bad"><i class="dot"></i>未接続（保管・戻すは動きます）</span>`}</dd></dl>
    <div class="row wrap"><button class="btn" data-act="relocate" title="モデルを別のドライブへ移し、Ollama の設定も切り替えます">${ic("move")}置き場を移す</button><button class="btn ghost" data-act="refresh">${ic("refresh")}調べ直す</button></div>
    <details class="aiprev" style="margin-top:14px" ${c.ollama_dir || c.ollama_api !== "http://127.0.0.1:11434" ? "open" : ""}><summary>手動で指定する（ふつうは不要）</summary><div style="margin-top:12px">
      <div class="fld"><span>モデル置き場（空欄＝自動）</span><div class="row"><input class="inp grow" id="odir" value="${esc(c.ollama_dir)}" placeholder="自動"><button class="btn" data-act="obrowse">${ic("folder")}選ぶ</button></div></div>
      <div class="fld"><span>Ollama の URL</span><input class="inp" id="oapi" value="${esc(c.ollama_api)}"></div>
      <button class="btn primary" data-act="osave">${ic("check")}保存</button></div></details>
    ${c.relocate ? `<div class="note ${c.relocate.restarted ? "" : "warn"}" style="margin-top:14px">${ic(c.relocate.restarted ? "check" : "alert")}<div class="grow">
      ${c.relocate.restarted ? `新しい置き場に切り替わりました。古い置き場（<span class="mono">${esc(c.relocate.old)}</span>）は、まだ残っています。` : c.relocate.renamed ? `置き場を新しい名前（<span class="mono">${esc(c.relocate.new)}</span>）に直しました。Ollama を起動し直すと切り替わります。` : `新しい置き場へのコピーは済んでいます。Ollama を起動し直すと切り替わります。`}
      <div class="row wrap" style="gap:6px;margin-top:10px">${c.relocate.restarted && c.relocate.old_has ? `<button class="btn sm danger" data-act="purgeOld">${ic("trash")}古い置き場を削除</button>${c.relocate.keep ? "" : `<button class="btn sm ghost" data-act="keepOld" title="古い置き場を残したまま、設定のランプを消します">このままにする</button>`}` : `<button class="btn sm primary" data-act="restartOllama">${ic("refresh")}Ollama を起動し直す</button><button class="btn sm ghost" data-act="restartedManual" title="自分で Ollama を終了して起動し直した場合">起動し直した</button>`}</div></div></div>` : ""}
    </div>

  <div class="card" style="--i:2"><h4>${ic("clock")}一時保存先</h4><p>ダウンロード中のファイルを置く場所。空欄なら最初の保管庫を使います（Ollama のドライブは使いません）。</p>
    <div class="row"><input class="inp grow" id="tdir" value="${esc(c.temp_dir)}" placeholder="${esc(c.temp_effective)}"><button class="btn" data-act="tbrowse">${ic("folder")}選ぶ</button><button class="btn primary" data-act="tsave">${ic("check")}保存</button></div></div>

  <div class="card" style="--i:3"><h4>${ic("bolt")}動きの演出</h4><p>Windows で「アニメーション効果」を切っていても、「オン」なら動きます。</p>
    <div class="pick">${[["on", "オン", "画面の切り替え・背景・ディスクが動く"], ["auto", "Windows に合わせる", "Windows の設定どおり"], ["off", "オフ", "動きを止めて軽くする"]].map(([k, t, d]) =>
      tglHTML(`data-act="motion" data-m="${k}"`, (c.motion || "on") === k, t, d, "", false, true)).join("")}</div>
    <div class="sec" style="margin:16px 0 8px"><h3>この端末の表示</h3><span class="line"></span></div>
    <div class="pick">${[["auto", "自動", `スマホ・低スペックは軽量に（今：${isLite() ? "軽量" : "フル"}）`], ["off", "フル", "すりガラス・オーロラも全部動かす"], ["on", "軽量", "重い効果を止めてサクサクに"]].map(([k, t, dd]) =>
      tglHTML(`data-act="lite" data-m="${k}"`, liteMode() === k, t, dd, "", false, true)).join("")}</div></div>

  <div class="card" style="--i:3"><h4>${ic("key")}Hugging Face トークン<button class="iconbtn sm hbtn" data-act="help" data-h="hf" data-tip="作り方を見る">${ic("help")}</button></h4><p>同意が必要・非公開のモデルを取るときだけ必要です。${c.hf_token ? `<span class="lab ok"><i class="dot"></i>設定済み</span>` : ""}</p>
    <div class="row"><input class="inp grow" id="hft" type="password" placeholder="hf_…（空欄で保存すると削除）" autocomplete="off"><button class="btn primary" data-act="hfsave">${ic("check")}保存</button></div></div>
  <div class="card" style="--i:3"><h4>${ic("key")}Civitai の API キー<button class="iconbtn sm hbtn" data-act="help" data-h="civitai" data-tip="作り方を見る">${ic("help")}</button></h4><p>Civitai でログインが必要な画像モデルを取るときだけ必要です（Civitai の設定 → API Keys で作れます）。${c.civitai_token ? `<span class="lab ok"><i class="dot"></i>設定済み</span>` : ""}</p>
    <div class="row"><input class="inp grow" id="cvt" type="password" placeholder="API キー（空欄で保存すると削除）" autocomplete="off"><button class="btn primary" data-act="civsave">${ic("check")}保存</button></div></div>

  <div class="card" style="--i:4"><h4>${ic("shield")}パスワード変更</h4><p>スマホなど他の端末から開くときに使います。</p>
    <div class="row wrap"><input class="inp" id="pw0" type="password" placeholder="今のパスワード" style="flex:1;min-width:160px"><input class="inp" id="pw1" type="password" placeholder="新しいパスワード（6文字以上）" style="flex:1;min-width:160px"><button class="btn primary" data-act="pwsave">変更</button></div></div>

  <div class="card" style="--i:4"><h4>${ic("play")}使う場所（ソフト）<button class="iconbtn sm hbtn" data-act="help" data-h="apps" data-tip="説明を見る">${ic("help")}</button></h4>
    <p>モデルを実際に読み込むソフトです。使うものだけオンにすると、ダウンロードやモデル一覧に「〇〇にも入れる」「〇〇へ」が出ます。</p>
    <div class="prefs">
      <button class="pref" role="switch" aria-checked="${c.ollama_on !== false}" data-act="apptog" data-id="ollama" data-on="${c.ollama_on !== false ? "" : "1"}"><span><b>Ollama</b><small>LLM（Ollama 形式）。置き場は下の「Ollama」欄で設定</small></span><i class="sw ${c.ollama_on !== false ? "on" : ""}"></i></button>
      ${(c.apps || []).map(a => `<div class="pref"><span><b>${esc(a.label)}</b><small class="mono">${esc((c.app_types[a.type] || {}).label || a.type)}・${esc(a.path)}</small></span>
        <button class="iconbtn sm" data-act="appdel" data-id="${a.id}" data-tip="登録を外す（ファイルは消えません）">${ic("x")}</button>
        <i class="sw ${a.on !== false ? "on" : ""}" role="switch" data-act="apptog" data-id="${a.id}" data-on="${a.on !== false ? "" : "1"}" style="cursor:pointer"></i></div>`).join("")}
    </div>
    <div class="row wrap" style="gap:6px;margin-top:12px">${Object.entries(c.app_types).map(([k, t]) => `<button class="chip" data-act="appadd" data-t="${k}" data-tip="${esc(t.hint)}">${ic("plus")}${esc(t.label)}</button>`).join("")}</div></div>
  <div class="card" style="--i:5"><h4>${ic("gear")}細かい設定</h4><p>見た目や表示の細かいオン・オフです。</p>
    <div class="prefs">${PREFS.map(([k, t, dd]) => { const on = (c.prefs || {})[k] !== false;
      return `<button class="pref" role="switch" aria-checked="${on}" data-act="pref" data-k="${k}" data-on="${on ? "" : "1"}"><span><b>${esc(t)}</b><small>${esc(dd)}</small></span><i class="sw ${on ? "on" : ""}"></i></button>`; }).join("")}</div></div>
  <div class="card" style="--i:5"><h4>${ic("globe")}言語 / Language</h4><p>画面の言語です。この端末（ブラウザ）だけに効きます。</p>
    <div class="seg langsel" role="group" aria-label="Language">${[["ja", "日本語"], ["en", "English"]].map(([k, l]) => `<button class="${window.MH_LANG === k ? "on" : ""}" data-act="lang" data-l="${k}" lang="${k}">${l}</button>`).join("")}</div></div>
  <div class="card" style="--i:6"><h4>${ic("info")}このツール</h4>
    <dl class="dl"><dt>バージョン</dt><dd>${esc(c.version)}</dd><dt>開くアドレス</dt><dd class="mono">${(c.ips.length ? c.ips : ["127.0.0.1"]).map(ip => `http://${esc(ip)}:${c.port}`).join("<br>")}</dd>
    <dt>ポート</dt><dd><div class="row wrap" style="gap:8px;align-items:center"><input class="inp mono" id="pt" type="number" min="1024" max="65535" value="${c.port}" style="width:110px">
      <button class="btn sm" data-act="ptchk">${ic("search")}確かめる</button><button class="btn sm primary" data-act="ptset">${ic("check")}このポートにする</button>
      <button class="iconbtn sm" data-act="help" data-h="port" data-tip="ポートとは">${ic("help")}</button></div>
      <div class="hint" id="ptmsg" style="margin:6px 0 0">${c.port_note ? esc(c.port_note) : "番号を変えて「確かめる」を押すと、空いているか調べます"}</div></dd>
    <dt>公開ページ</dt><dd><div class="links">${c.repo ? [["", "link", "リポジトリ（GitHub）"], ["/blob/main/LICENSE", "file", "ライセンス"], ["/blob/main/NOTICE.md", "shield", "利用上の注意"], ["/blob/main/docs/POLICY.md", "info", "設計方針"], ["/issues", "alert", "不具合の報告・要望"]]
      .map(([p, i, t]) => `<a href="${esc(c.repo + p)}" target="_blank" rel="noopener noreferrer">${ic(i)}${t}</a>`).join("") : ""}</div></dd></dl>
    <details class="chlog"><summary>${ic("chevron")}更新履歴</summary><ol>${(c.changelog || []).map(([v, t], i) => `<li style="--i:${i}"><b class="mono">${esc(v)}</b><span>${esc(t)}</span></li>`).join("")}</ol></details></div></div>`;
};

/* ─── 操作 ─── */
/* 開始ボタンの手応え：押す → 開始中… → ✓ 開始しました */
async function startJobs(btn, list, msg, after) {
  const html = btn ? btn.innerHTML : "";
  if (btn) { btn.disabled = true; btn.classList.add("busy"); btn.innerHTML = `<span class="spin"></span>開始中…`; }
  let n = 0;
  for (const [type, params] of list) {
    try { await api("jobs/create", { type, params }); n++; } catch (e) { fail(e); }
  }
  const tg = list.flatMap(([, p]) => p.targets || []).filter(id => vaults().some(v => v.id === id));
  if (n && tg.length) try { localStorage.setItem("lv-targets", JSON.stringify([...new Set(tg)])); } catch { }
  if (!n) { if (btn) { btn.disabled = false; btn.classList.remove("busy"); btn.innerHTML = html; } return false; }
  if (btn) { btn.classList.remove("busy"); btn.classList.add("ok"); btn.innerHTML = `${ic("check")}開始しました`; }
  toast(msg, "ok", S.view !== "jobs" ? { label: "作業を見る", run: () => go("jobs") } : null);
  refresh();
  if (after) setTimeout(after, 750);
  return true;
}
const job = (type, params, msg, btn, after) => startJobs(btn, [[type, params]], msg || "作業を始めました", after);

/* 取り外しの準備：この保管庫にしか無いものを、ほかへ避難させる */
async function retireModal(vid) {
  const v = locById(vid);
  const m = modal({ title: `取り外しの準備 — ${esc(v.label)}`, wide: true,
    body: `<div id="rt"><div class="skel" style="height:56px;margin-bottom:10px"></div><div class="skel" style="height:56px;margin-bottom:10px"></div><div class="mut" style="font-size:12px">中身と配布元を確かめています…（HDD はこの1回だけ読みます）</div></div>`,
    foot: `<button class="btn ghost" data-mclose>やめる</button><button class="btn primary" id="rgo2" disabled>${ic("copy")}避難を始める</button>` });
  let items;
  try { items = (await api("retire/plan", { id: vid })).items; } catch (e) { fail(e); m.close(); return; }
  const rare = items.filter(x => !x.others.length && x.origin !== "alive");
  const alive = items.filter(x => !x.others.length && x.origin === "alive");
  const safe = items.filter(x => x.others.length);
  const pick = new Set(rare.map(x => x.ck));
  const dests = [...vaults().filter(l => l.online && l.id !== vid), locById("ollama")].filter(Boolean);
  const dest = new Set([(dests.filter(l => l.kind === "vault").sort((a, b) => (b.disk?.free || 0) - (a.disk?.free || 0))[0] || dests[0])?.id].filter(Boolean));
  const row = x => tglHTML(`data-ck="${esc(x.ck)}"`, pick.has(x.ck), esc(x.name),
    [x.origin === "unknown" ? "配布元を確認できませんでした" : x.origin === "gone" ? "配布元に見つかりません" : "", x.inOllama ? "Ollama にもあります" : "", x.kind === "gguf" ? "GGUF ファイル" : ""].filter(Boolean).join("・"),
    `<div class="d mono">${fmtB(x.size)}</div>`);
  const draw = () => {
    const tot = items.filter(x => pick.has(x.ck)).reduce((a, x) => a + x.size, 0), ds = [...dest].map(locById).filter(Boolean);
    const over = ds.some(d => d.disk && tot > d.disk.free - 2 * 1024 ** 3), gg = dest.has("ollama") && items.some(x => pick.has(x.ck) && x.kind === "gguf");
    $("#rt", m.el).innerHTML = (items.length ? "" : `<div class="note">${ic("check")}<div>この保管庫にはモデルがありません。そのまま外して大丈夫です。</div></div>`) +
      (rare.length ? `<div class="sec"><h3>ここにしか無いかもしれないもの</h3><span class="line"></span></div>
        <div class="note warn">${ic("alert")}<div>配布元のリンクが切れている（または確認できない）ため、ネットから取り直せないかもしれません。手元にあるのがこれだけの可能性があります。残すなら、ほかの場所へ避難させてください。要らなければチェックを外せば、このHDDと一緒に手放せます。</div></div>
        <div class="pick">${rare.map(row).join("")}</div>` : "") +
      (alive.length ? `<div class="sec"><h3>配布元から取り直せるもの</h3><span class="line"></span></div>
        <div class="hint" style="margin:0 0 8px">外したあとも「消えたモデル」からもう一度ダウンロードできます。配布元の中身が変わるのが心配なら、避難もできます。</div>
        <div class="pick">${alive.map(row).join("")}</div>` : "") +
      (safe.length ? `<div class="sec"><h3>ほかの保管庫にもあるもの</h3><span class="line"></span></div>
        <div class="hint" style="margin:0">${safe.length} 個（${esc([...new Set(safe.flatMap(x => x.others))].join("・"))} にあります）。何もしなくて大丈夫です。</div>` : "") +
      (pick.size ? `<div class="sec"><h3>避難先（いくつでも）</h3><span class="line"></span></div><div class="pick">${dests.map(l => tglHTML(`data-d="${l.id}"`, dest.has(l.id), esc(l.label), l.kind === "ollama" ? "すぐ使える置き場" : "", diskBar(l))).join("")}</div>
        ${over ? `<div class="note warn" style="margin-top:10px">${ic("alert")}<div>避難先の空きが足りません（必要 ${fmtB(tot)}）。別の避難先を選ぶか、チェックを減らしてください。</div></div>` : ""}
        ${gg ? `<div class="note" style="margin-top:10px">${ic("info")}<div>GGUF ファイルは保管庫にだけ避難できます。Ollama には、GGUF は入れずに飛ばします。</div></div>` : ""}` : "") +
      (items.length ? `<div class="hint" style="margin-top:14px">避難しなかったものは、外したあと「消えたモデル」に出ます。要らなければそこで記録ごと消せます。</div>` : "");
    const b = $("#rgo2", m.el); b.disabled = !pick.size || !dest.size || over;
    b.innerHTML = `${ic("copy")}${pick.size ? `${pick.size} 個を避難` : "避難を始める"}`;
  };
  draw();
  $("#rt", m.el).addEventListener("click", e => {
    const t = e.target.closest("[data-ck]"), d = e.target.closest("[data-d]");
    if (t) pick.has(t.dataset.ck) ? pick.delete(t.dataset.ck) : pick.add(t.dataset.ck);
    else if (d) dest.has(d.dataset.d) ? dest.delete(d.dataset.d) : dest.add(d.dataset.d); else return;
    draw();
  });
  $("#rgo2", m.el).addEventListener("click", e => {
    const D = [...dest], list = items.filter(x => pick.has(x.ck)).map(x => x.kind === "model"
      ? ["copy", { key: x.id, src: vid, targets: D, mode: "copy" }] : ["gguf_copy", { file: x.id, src: vid, targets: D.filter(id => id !== "ollama") }])
      .filter(([, p]) => p.targets.length);
    startJobs(e.currentTarget, list, `${list.length} 個の避難を始めました`, () => m.close());
  });
}

async function archiveModal(key, src, only) {
  const m0 = S.d.models.find(x => x.key === key); if (!m0) return;
  const vs = vaults().filter(v => v.id !== src);
  const saved = vs.filter(v => m0.where[v.id] === "ok").map(v => v.id);
  const sel = new Set(only ? [only] : autoPick(haveSet(m0.where), m0.size));   // 目標の台数まで、空きの多い順に
  if (!only) saved.forEach(id => sel.add(id));
  let mode = "copy";
  const fromO = src === "ollama", srcL = locById(src);
  const m = modal({
    title: fromO ? "保管する" : "ほかの保管庫へ", wide: true,
    body: `<div class="row wrap" style="gap:8px"><b style="font-size:16px">${esc(m0.name)}</b><span class="tag ns">${fmtB(m0.size)}</span><span class="mut">（${esc(srcL.label)} から）</span></div>
      <div class="sec"><h3>保存先</h3><span class="line"></span></div><div class="pick" id="at"></div>
      <div class="sec"><h3>方法</h3><span class="line"></span></div><div class="pick" id="am"></div><div id="amw"></div>
      <div class="sec"><h3>容量チェック</h3><span class="line"></span></div><div id="ap"></div>`,
    foot: `<button class="btn ghost" data-mclose>やめる</button><button class="btn primary" id="ago" disabled>${ic("archive")}開始</button>`,
  });
  const draw = () => {
    $("#at", m.el).innerHTML = vs.map(v => {
      const has = m0.where[v.id] === "ok" || m0.where[v.id] === "away", tight = v.online && v.disk && v.disk.free - m0.size < 2 * 1024 ** 3;
      return tglHTML(`data-v="${v.id}"`, has || sel.has(v.id), esc(v.label), has ? (v.online ? "保存済み" : "保存済み（外してある）") : !v.online ? "外してある" : tight ? "空きが足りません" : "", v.online ? diskBar(v) : "", has || !v.online);
    }).join("") || `<div class="note warn">${ic("alert")}<div>保存先の保管庫がありません</div></div>`;
    $("#am", m.el).innerHTML = tglHTML(`data-m="copy"`, mode === "copy", "コピー（元も残す）", `${esc(srcL.label)} にも残します。おすすめ`, "", false, true) +
      tglHTML(`data-m="move"`, mode === "move", "移動（保管後に元から削除）", `保存先の照合が済んでから ${esc(srcL.label)} から消します`, "", false, true);
    $("#amw", m.el).innerHTML = mode === "move" ? `<div class="note warn" style="margin-top:10px">${ic("alert")}<div>${fromO ? "Ollama からは消えるので、使うときは「Ollamaへ戻す」が必要です。使用中のモデルは消せないことがあります。" : "この保管庫からは消えます。"}</div></div>` : "";
  };
  let seq = 0;
  const plan = async () => {
    const s = ++seq; $("#ago", m.el).disabled = true;
    if (!sel.size) { $("#ap", m.el).innerHTML = `<div class="mut">保存先を選んでください</div>`; return; }
    $("#ap", m.el).innerHTML = planHTML(null);
    try { const p = await api("plan", { action: "copy", key, src, targets: [...sel] }); if (s !== seq) return; $("#ap", m.el).innerHTML = planHTML(p); $("#ago", m.el).disabled = !p.ok; }
    catch (e) { $("#ap", m.el).innerHTML = `<div class="note bad">${ic("alert")}<div>${esc(e.message)}</div></div>`; }
  };
  m.el.addEventListener("click", e => {
    const v = e.target.closest("[data-v]"), md = e.target.closest("[data-m]");
    if (v) { sel.has(v.dataset.v) ? sel.delete(v.dataset.v) : sel.add(v.dataset.v); draw(); plan(); }
    if (md) { mode = md.dataset.m; draw(); }
  });
  $("#ago", m.el).addEventListener("click", async () => {
    if (mode === "move" && !await confirmBox({ title: "移動の確認", text: `保存が確認できたら <b>${esc(srcL.label)}</b> から <b>${esc(m0.name)}</b> を削除します。`, ok: "移動する", danger: true, check: "元から削除されることを理解しました" })) return;
    job("copy", { key, src, targets: [...sel], mode }, `${m0.name} の${mode === "move" ? "移動" : "保管"}を始めました`, $("#ago", m.el), () => m.close());
  });
  draw(); plan();
}

/* もう一度ダウンロード（手元から消えたモデルを、記録している入手元から） */
async function redownloadModal(key) {
  const x = (S.d.lost || []).find(y => y.key === key); if (!x) return;
  const vs = vaults().filter(v => v.online);
  const sel = new Set(autoPick(new Set(), x.size || 0));
  const isG = x.kind === "gguf", fid = isG ? key.slice(5) : "", area = fid.includes("/") ? fid.split("/").slice(0, 2).join("/") : "";
  if (isG && !x.url) return toast("入手元の記録がないので、取り直せません", "bad");
  const m = modal({ title: "もう一度ダウンロード", wide: true,
    body: `<div class="row wrap" style="gap:8px"><b style="font-size:16px">${esc(fBase(x.name))}</b><span class="tag ns">${fmtB(x.size)}</span></div>
      <div class="hint mono ell">${esc(isG ? x.url : key.replace(/\/([^/]+)$/, ":$1"))}</div>
      <div class="sec"><h3>保存先</h3><span class="line"></span></div><div class="pick" id="rt"></div>
      <div class="sec"><h3>容量チェック</h3><span class="line"></span></div><div id="rp">${planHTML(null)}</div>`,
    foot: `<button class="btn ghost" data-mclose>やめる</button><button class="btn primary" id="rgo" disabled>${ic("down")}ダウンロード</button>` });
  const ref = isG ? "" : x.alt || (() => { const [h, n, nm, t] = key.split("/"); return `${h}/${n}/${nm}:${t}`; })();
  const draw = () => { $("#rt", m.el).innerHTML = vs.map(v => tglHTML(`data-v="${v.id}"`, sel.has(v.id), esc(v.label), "", diskBar(v))).join(""); };
  let seq = 0;
  const plan = async () => {
    const s = ++seq; $("#rgo", m.el).disabled = true;
    if (!sel.size) { $("#rp", m.el).innerHTML = `<div class="mut">保存先を選んでください</div>`; return; }
    try {
      const p = await api("plan", isG ? { action: "url", size: x.size, filename: fBase(fid), area, targets: [...sel] } : { action: "pull", ref, targets: [...sel] });
      if (s !== seq) return; $("#rp", m.el).innerHTML = planHTML(p); $("#rgo", m.el).disabled = !p.ok;
    } catch (e) { $("#rp", m.el).innerHTML = `<div class="note bad">${ic("alert")}<div>${esc(e.message)}</div></div>`; }
  };
  m.el.addEventListener("click", e => { const v = e.target.closest("[data-v]"); if (v) { sel.has(v.dataset.v) ? sel.delete(v.dataset.v) : sel.add(v.dataset.v); draw(); plan(); } });
  $("#rgo", m.el).addEventListener("click", () => job(isG ? "url" : "pull", isG ? { url: x.url, filename: fBase(fid), area, size: x.size, approx: /civitai/.test(x.url), targets: [...sel] } : { ref, targets: [...sel] }, `${x.name} をもう一度ダウンロードします`, $("#rgo", m.el), () => m.close()));
  draw(); plan();
}

/* Ollama の置き場を移す */
async function relocateModal() {
  const dest = await pickDir("", "Ollama の新しい置き場を選ぶ");
  if (!dest) return;
  const o = S.d.ollama;
  const m = modal({ title: "Ollama の置き場を移す", wide: true,
    body: `<div class="dl" style="margin-bottom:8px"><dt>今</dt><dd class="mono">${esc(o.dir)}</dd><dt>新しく</dt><dd class="mono">${esc(dest)}</dd></div>
      <div class="note" style="margin:8px 0 4px">${ic("info")}<div>モデルを照合しながらコピーし、Windows の設定（OLLAMA_MODELS）を書き換えます。<b>今の置き場は消しません</b>（あとで確認してから消せます）。最後に Ollama の再起動の確認が出ます。</div></div>
      <div class="sec"><h3>容量チェック</h3><span class="line"></span></div><div id="lp">${planHTML(null)}</div>`,
    foot: `<button class="btn ghost" data-mclose>やめる</button><button class="btn primary" id="lgo" disabled>${ic("move")}移す</button>` });
  try { const p = await api("plan", { action: "relocate", dest }); $("#lp", m.el).innerHTML = planHTML(p); $("#lgo", m.el).disabled = !p.ok; }
  catch (e) { $("#lp", m.el).innerHTML = `<div class="note bad">${ic("alert")}<div>${esc(e.message)}</div></div>`; }
  $("#lgo", m.el).addEventListener("click", () => (S.wantRestart = true) && job("relocate", { dest }, "Ollama のモデルを新しい置き場へコピーしています", $("#lgo", m.el), () => m.close()));
}

/* 移したあと：Ollama を起動し直してよいか、ひと言聞く */
async function askRestart() {
  const r = S.d.config.relocate; if (!r) return;
  const ok = await confirmBox({ title: "Ollama を起動し直しますか？", ok: "今すぐ起動し直す",
    text: `新しい置き場（<b>${esc(r.new)}</b>）に切り替えるため、Ollama を一度止めて起動し直します。<br>使っている途中の会話や作業は止まります。「やめる」を選んだ場合は、次に Ollama を起動したときに切り替わります。` });
  if (!ok) return;
  toast("Ollama を起動し直しています…", "info");
  try { const x = await api("ollama/restart", {}); toast(x.message, x.ok ? "ok" : "bad"); refresh(true); } catch (e) { fail(e); }
}

async function restoreModal(key, src) {
  const m0 = S.d.models.find(x => x.key === key);
  const m = modal({
    title: "Ollama へ戻す",
    body: `<p><b>${esc(m0.name)}</b>（${fmtB(m0.size)}）を <b>${esc(locById(src).label)}</b> から Ollama のモデル置き場へコピーします。</p>
      <div class="hint mono">${esc(S.d.ollama.dir)}</div><div class="sec"><h3>容量チェック</h3><span class="line"></span></div><div id="rp">${planHTML(null)}</div>`,
    foot: `<button class="btn ghost" data-mclose>やめる</button><button class="btn primary" id="rgo" disabled>${ic("undo")}戻す</button>`,
  });
  try { const p = await api("plan", { action: "copy", key, src, targets: ["ollama"] }); $("#rp", m.el).innerHTML = planHTML(p); $("#rgo", m.el).disabled = !p.ok; }
  catch (e) { $("#rp", m.el).innerHTML = `<div class="note bad">${ic("alert")}<div>${esc(e.message)}</div></div>`; }
  $("#rgo", m.el).addEventListener("click", () => job("copy", { key, src, targets: ["ollama"], mode: "copy" }, `${m0.name} を Ollama へ戻しています`, $("#rgo", m.el), () => m.close()));
}

async function exportModal(key, src) {
  const dest = await pickDir("", "書き出し先を選ぶ（単体フォルダーを作ります）");
  if (!dest) return;
  const m0 = S.d.models.find(x => x.key === key);
  const m = modal({
    title: "書き出し",
    body: `<p><b>${esc(m0.name)}</b> を、このモデルだけのフォルダーとして書き出します。中の models をコピペすれば Ollama で使えます。</p>
      <div class="hint mono">${esc(dest)}</div><div class="sec"><h3>容量チェック</h3><span class="line"></span></div><div id="ep">${planHTML(null)}</div>`,
    foot: `<button class="btn ghost" data-mclose>やめる</button><button class="btn primary" id="ego" disabled>${ic("out")}書き出す</button>`,
  });
  try { const p = await api("plan", { action: "export", key, src, dest }); $("#ep", m.el).innerHTML = planHTML(p); $("#ego", m.el).disabled = !p.ok; }
  catch (e) { $("#ep", m.el).innerHTML = `<div class="note bad">${ic("alert")}<div>${esc(e.message)}</div></div>`; }
  $("#ego", m.el).addEventListener("click", () => job("export", { key, src, dest }, `${m0.name} の書き出しを始めました`, $("#ego", m.el), () => m.close()));
}

const ACT = {
  toggle: el => { const k = el.dataset.k, card = el.closest(".mcard"); S.open.has(k) ? S.open.delete(k) : S.open.add(k); card.classList.toggle("open"); },
  filter: el => { S.filter = el.dataset.f; S.sig = ""; if (el.dataset.go2) go(el.dataset.go2); else render(""); },
  archive: el => archiveModal(el.dataset.k, el.dataset.src, el.dataset.only),
  restore: el => restoreModal(el.dataset.k, el.dataset.src),
  export: el => exportModal(el.dataset.k, el.dataset.src),
  verify: async el => {
    const name = el.dataset.k ? S.d.models.find(x => x.key === el.dataset.k)?.name : el.dataset.f;
    if (await confirmBox({ title: "検証", text: `<b>${esc(name)}</b>（${esc(locById(el.dataset.loc).label)}）を全部読み直して、壊れていないか確かめます。壊れていたら、ほかの場所の正常なコピーで自動修復します。`, ok: "検証する" }))
      job("verify", el.dataset.k ? { key: el.dataset.k, loc: el.dataset.loc } : { file: el.dataset.f, loc: el.dataset.loc }, `${name} の検証を始めました`);
  },
  delete: async el => {
    const k = el.dataset.k, l = locById(el.dataset.loc);
    const m0 = k && S.d.models.find(x => x.key === k);
    const name = m0 ? m0.name : el.dataset.f;
    const others = m0 ? Object.entries(m0.where).filter(([id, s]) => id !== l.id && (s === "ok" || s === "away")).length : Object.keys(S.d.ggufs.find(g => g.file === el.dataset.f)?.where || {}).filter(id => id !== l.id).length;
    const warn = others ? `ほかに ${others} か所に保存されています。` : `<b>ほかに保存されている場所がありません。消すと元に戻せません。</b>`;
    if (await confirmBox({ title: "削除の確認", text: `<b>${esc(l.label)}</b> から <b>${esc(name)}</b> を削除します。${warn}`, ok: "削除する", danger: true, check: others ? "" : "元に戻せないことを理解しました" }))
      job("delete", k ? { key: k, loc: l.id } : { file: el.dataset.f, loc: l.id }, `${name} を削除しています`);
  },
  sort: el => api("config/sort", { sort: el.dataset.s }).then(() => { S.d.config.sort = el.dataset.s; S.sig = ""; render(""); }).catch(fail),
  menu: el => {
    const m = el.closest(".menu"), was = m.classList.contains("open");
    $$(".menu.open").forEach(x => x.classList.remove("open"));
    if (!was) { m.classList.add("open"); const r = m.querySelector(".mpop").getBoundingClientRect(); m.classList.toggle("up", r.bottom > innerHeight - 10); }
  },
  redl: el => redownloadModal(el.dataset.k),
  origin: async el => {
    toast("配布元を確かめています…", "info");
    try { const r = await api("origin/check", { key: el.dataset.k }); toast(r.message, r.state === "alive" ? "ok" : "bad"); } catch (e) { fail(e); }
  },
  msel: el => { S.mapSel = S.mapSel === el.dataset.k || !el.dataset.k ? null : el.dataset.k; S.mapPick = null; S.sig = ""; render(); },
  mmode: el => { S.mapMode = el.dataset.m; S.sig = ""; render(); },
  mpick: el => { S.mapPick = S.mapPick === el.dataset.p ? null : el.dataset.p; S.mapSel = null; S.mapMode = "flow"; S.sig = ""; render();
    if (S.mapPick) document.querySelector(".skcard")?.scrollIntoView({ behavior: "smooth", block: "center" }); },
  ocheck: () => api("origin/checkall", {}).then(() => { toast("配布元を確認しています（ネットだけ）", "info"); refresh(); }).catch(fail),
  ocheck1: el => api("origin/check", { key: el.dataset.k }).then(r => { toast(r.message, r.state === "alive" ? "ok" : "bad"); S.sig = ""; refresh(); }).catch(fail),
  oalt: el => { const t = $("#altin")?.value.trim(); if (!t) return toast("リンクかモデル名を貼ってください", "bad");
    el.disabled = true; api("origin/alt", { key: el.dataset.k, text: t }).then(r => { toast(r.message, r.same === false ? "info" : "ok"); S.sig = ""; refresh(); }).catch(fail).finally(() => el.disabled = false); },
  oask: el => { const x = flowData(S.d).it.find(y => y.k === el.dataset.k); if (!x) return;
    const src = x.k.startsWith("gguf:") ? (S.d.origins[x.k] || {}).url || "不明" : x.k.replace(/\/([^/]+)$/, ":$1");
    const txt = `Ollama 用の LLM モデル「${x.name}」（約 ${fmtB(x.s)}）の配布元リンクが切れてしまいました。元の入手元は ${src} です。
同じモデル（できれば同じ中身・同じ量子化）を今も配布している場所を探して、Ollama で使えるモデル名（例：ユーザー名/モデル名:タグ）か、Hugging Face の GGUF ファイルの直接リンクを教えてください。候補が複数あれば、信頼できそうな順に1行ずつ並べてください。`;
    navigator.clipboard?.writeText(trText(txt)).then(() => toast("AI に聞く文をコピーしました。答えのリンクをここに貼ってください", "ok"), () => toast("コピーできませんでした", "bad")); },
  redl: el => redownloadModal(el.dataset.k),
  ack: el => api("catalog/ack", { key: el.dataset.k, on: !!el.dataset.on }).then(() => { toast(el.dataset.on ? "問題ないとしました" : "アラートに戻しました"); S.sig = ""; refresh(); }).catch(fail),
  opick: async () => { const p = await pickDir("", "Ollama の置き場（manifests と blobs があるフォルダー）を選ぶ"); if (p) ACT.ofix({ dataset: { p } }); },
  ofind: async () => { toast("同じドライブの中を探しています…", "info"); await refresh(true); const f = (S.d.found || []).find(x => x.kind === "ollama");
    if (f) { if (await confirmBox({ title: "見つかりました", text: `<span class="mono">${esc(f.path)}</span> を Ollama の置き場にしますか？`, ok: "ここに直す" })) ACT.ofix({ dataset: { p: f.path } }); }
    else toast("見つかりませんでした。「新しい場所を選ぶ」で選んでください", "bad"); },
  ofix: el => api("ollama/repath", { path: el.dataset.p }).then(() => { toast("Ollama の置き場を直しました", "ok"); S.sig = ""; refresh(true).then(() => askRestart()); }).catch(fail),
  fadd: el => api("vaults/add", { path: el.dataset.p, label: el.dataset.l }).then(() => { toast("保管庫に登録しました", "ok"); S.sig = ""; refresh(true); }).catch(fail),
  fign: el => api("found/ignore", { path: el.dataset.p }).then(() => { S.sig = ""; refresh(); }).catch(fail),
  vpath: async el => { const p = await pickDir("", "保管庫の今の場所を選ぶ"); if (p) api("vaults/path", { id: el.dataset.id, path: p }).then(() => { toast("場所を直しました", "ok"); S.sig = ""; refresh(true); }).catch(fail); },
  forget: el => api("catalog/forget", { key: el.dataset.k }).then(() => { toast("一覧から消しました"); S.sig = ""; refresh(); }).catch(fail),
  relocate: () => relocateModal(),
  restartOllama: el => askRestart(),
  ostart: async el => { el.disabled = true; toast("Ollama を起動しています…", "info"); try { const r = await api("ollama/start", {}); toast(r.message, r.ok ? "ok" : "bad"); await refresh(true); } catch (e) { fail(e); } },
  restartedManual: () => api("ollama/restarted", {}).then(() => { toast("切り替え済みにしました"); refresh(true); }).catch(fail),
  keepOld: () => api("relocate/keep", { keep: true }).then(() => { toast("古い置き場はそのまま残します"); refresh(); }).catch(fail),
  purgeOld: async () => {
    const r = S.d.config.relocate;
    if (await confirmBox({ title: "古い置き場を削除", danger: true, ok: "削除する", text: `<b>${esc(r.old)}</b> の中のモデル（manifests と blobs）を削除します。新しい置き場に全部そろっていることを確かめてから消します。`, check: "古い置き場のモデルが消えることを理解しました" }))
      job("purge_old", {}, "古い置き場を削除しています");
  },
  skip: el => api("config/skip", { key: el.dataset.k, on: !!el.dataset.on }).then(() => {
    toast(el.dataset.on ? "「保管しない」にしました（モデル一覧の「保管しない」で戻せます）" : "保管の対象に戻しました"); S.sig = ""; refresh();
  }).catch(fail),
  delvaults: async el => {
    const m0 = S.d.models.find(x => x.key === el.dataset.k);
    const locs = vaults().filter(v => m0.where[v.id]);
    const inO = m0.where.ollama === "ok";
    if (!await confirmBox({ title: "保管庫から削除", danger: true, ok: "削除する",
      text: `<b>${esc(m0.name)}</b> を ${locs.map(l => `<b>${esc(l.label)}</b>`).join("・")} から削除します。${inO ? "Ollama にあるものは残ります。" : "<b>Ollama にも無いので、手元から完全になくなります。</b>"}`,
      check: inO ? "" : "手元からなくなることを理解しました" })) return;
    startJobs(null, locs.map(l => ["delete", { key: m0.key, loc: l.id }]), `${m0.name} を保管庫から削除しています`);
  },
  ggufcopy: el => job("gguf_copy", { file: el.dataset.f, src: el.dataset.src, targets: [el.dataset.to] }, `${el.dataset.f} の複製を始めました`, el),
  dlex: el => { $("#dlq").value = el.dataset.v; dlResolve(el.dataset.v); },
  dlpick: el => { dlResolve(el.dataset.v, true); },
  mtog: el => { const it = S.dl.res.items[+el.dataset.i]; it.sel = !it.sel; morph($("#dlres"), dlResHTML()); },
  mdt: el => { const t = S.dl.targets; t.has(el.dataset.id) ? t.delete(el.dataset.id) : t.add(el.dataset.id); morph($("#dlres"), dlResHTML()); },
  mdo: () => { S.dl.ollama = !S.dl.ollama; morph($("#dlres"), dlResHTML()); },
  mstart: el => {
    const vt = [...S.dl.targets];
    const list = S.dl.res.items.filter(x => x.sel && x.info && !x.info.error && !x.info.repo).map(({ info: i }) => i.kind === "model"
      ? ["pull", { ref: i.ref, targets: (S.dl.ollama ? [...vt, "ollama"] : vt).filter(id => locById(id)?.kind !== "app"), temp: S.dl.temp }]
      : ["url", urlParams(i, vt)]);
    startJobs(el, list, `${list.length} 個のダウンロードを順番に始めます`);
  },
  aiprompt: () => {
    // ほしい条件をチップで選ぶ → 持っているモデル・空き・メモリは自動で入る → コピーして AI へ
    const AIQ = [
      ["用途", false, [["ja", "日本語が得意"], ["code", "コーディング"], ["vision", "画像も読める"], ["reason", "よく考える（推論）"], ["long", "長い資料を読む"], ["chat", "会話・文章づくり"]]],
      ["大きさ", false, [["small", "軽い（低スペックでも動く）"], ["mid", "このサーバーで動く"], ["big", "大きくても可（保管用）"]]],
      ["タイプ", false, [["moe", "MoE を優先"]]],
      ["規制", false, [["official", "公式版"], ["uncensored", "規制なし版"]]],
      ["数", true, [["n3", "3つ"], ["n5", "5つくらい"], ["n10", "たくさん"]]],
      ["説明", true, [["easy", "やさしく"], ["normal", "ふつう"], ["detail", "くわしく"]]],
    ];
    // 画像モデル用の条件（「画像」に切り替えたとき）
    const AIQI = [
      ["系統", false, [["anime", "アニメ・イラスト"], ["photo", "実写・写真風"], ["art", "絵画・その他の画風"]]],
      ["大きさ", false, [["sd15", "軽い（SD1.5 系）"], ["sdxl", "標準（SDXL 系）"], ["flux", "高品質（FLUX など大型）"]]],
      ["種類", false, [["ckpt", "本体"], ["lora", "LoRA（画風・効果）"], ["vae", "VAE など部品"]]],
      ["優先", false, [["rare", "消えそうなもの・配布元が不安定なもの"], ["popular", "定番・人気"], ["base", "元になる基本モデル"]]],
      ["動かす環境", false, [["keep", "保管だけ（動かさない）"], ["cpu", "CPU だけ"], ["g4", "グラボ 4GB くらい"], ["g8", "グラボ 8GB くらい"], ["g12", "グラボ 12GB 以上"]]],
      ["数", true, [["n3", "3つ"], ["n5", "5つくらい"], ["n10", "たくさん"]]],
      ["説明", true, [["easy", "やさしく"], ["normal", "ふつう"], ["detail", "くわしく"]]],
    ];
    const TI = { anime: "アニメ・イラスト調", photo: "実写・写真風", art: "絵画やその他の画風", sd15: "軽い SD1.5 系（約2GB・GPU のメモリ 4GB〜）",
      sdxl: "標準の SDXL 系（Illustrious・Pony なども含む。約7GB・GPU のメモリ 8GB〜）", flux: "高品質な大型モデル（FLUX など。12GB〜・GPU のメモリ 12GB〜）",
      ckpt: "本体（チェックポイント）", lora: "LoRA（画風や効果を足す小さいファイル）", vae: "VAE など、本体と組み合わせる部品",
      rare: "配布が止まったり消されたりしそうなもの（個人の作者のもの、古いけれど重要なもの など）", popular: "定番で評価の高いもの", base: "派生モデルの元になる基本モデル",
      keep: "今は GPU が弱いので動かさず、将来のために保管するのが目的",
      cpu: "グラボなし・CPU だけで動かす（遅くてもよいが、できるだけ軽く速いもの）",
      g4: "グラボのメモリ 4GB くらい（古めの AMD など）で動かす。足りない分は PC 本体のメモリに逃がせる",
      g8: "グラボのメモリ 8GB くらいで動かす", g12: "グラボのメモリ 12GB 以上で動かす", n3: "3つくらい", n5: "5つくらい", n10: "10前後" };
    const mem = S.d.config.mem_gb || 0;
    const P = S.d.config.ai_prefs || { chips: [], note: "" };
    const sel = new Set(P.chips);
    if (sel.delete("both")) { sel.add("official"); sel.add("uncensored"); }   // 昔の「両方」は 2つ選んだ状態に
    let img = sel.has("m:img");
    if (!["easy", "normal", "detail"].some(k => sel.has(k))) sel.add("easy");
    const owned = S.d.models.filter(m => vcount(m) > 0 || m.where.ollama === "ok");
    const vs = vaults().filter(v => v.online && v.disk);
    const T = {
      ja: "日本語が得意", code: "コーディング（プログラムを書く）", vision: "画像も読める（スクショを見せて質問できる）", reason: "よく考えて答える（推論）",
      long: "長い文章や資料を読み込める", chat: "会話や文章づくり",
      small: "メモリが少ない PC（8〜16GB）でも動く軽さ", mid: mem ? `このサーバーで動く大きさ（メモリ ${mem}GB。モデルのファイルはだいたい ${Math.floor(mem * .6)}GB まで）` : "今の PC で動く大きさ",
      big: "今は動かせなくても、保管用に大きいものも可", moe: "MoE（中身は大きいが一部だけ動かして速いタイプ）を優先",
      official: "公式版（安全のための規制あり）", uncensored: "規制を外した版（abliterated など）", both: "同じモデルの公式版と規制なし版を両方",
      n3: "3つくらい", n5: "5つくらい", n10: "10前後",
    };
    const buildImg = note => {
      const pick = g => g[2].filter(([k]) => sel.has(k)).map(([k]) => TI[k]);
      const L = ["画像生成AI（Stable Diffusion 系）のモデルを集めています。条件に合うものを提案してください。", "", "■ ほしいモデル"];
      AIQI.slice(0, 5).forEach(g => { const v = pick(g); if (v.length) L.push(`・${g[0]}：${v.join("、")}`); });
      const ENVX = { cpu: "・CPU だけで動かすので、1〜4 ステップで描ける高速版（SD-Turbo、SDXL-Turbo、LCM、Lightning など）や軽い SD1.5 系を優先し、CPU 向けの軽い形式（GGUF の圧縮版や OpenVINO 版など）があればそれを選んでください",
        g4: "・グラボのメモリが 4GB なので、SD1.5 系か、SDXL なら圧縮版（GGUF の Q4・Q8 など）を優先してください。速く描くための LoRA（LCM・Lightning など）もあれば入れてください",
        g8: "・グラボのメモリ 8GB に収まる範囲で（SDXL 系はそのまま、FLUX なら圧縮版）", g12: "・グラボのメモリ 12GB 以上なので、FLUX など大型も可" };
      Object.keys(ENVX).forEach(k => sel.has(k) && L.push(ENVX[k]));
      if (["cpu", "g4", "g8", "g12"].filter(k => sel.has(k)).length > 1) L.push("・動かす環境が複数あるので、どの環境向けの候補かが分かるように分けて（または混ぜて）挙げてください");
      const n = pick(AIQI[5]); if (n.length) L.push(`・数：${n[0]}`);
      if (note.trim()) L.push(...note.trim().split("\n").map(x => x.startsWith("・") ? x : "・" + x));
      const have = S.d.ggufs.filter(g => fCat(g.file));
      L.push("", "■ もう持っているもの（これとは違うものを）", ...(have.length ? have.slice(0, 60).map(g => `・${g.meta?.title ? `${g.meta.title}（ファイル名 ${fBase(g.file)}）` : fBase(g.file)}（${IMGC[fCat(g.file)]}・${g.meta?.base ? g.meta.base + "・" : ""}${fmtB(g.size)}）`) : ["・まだありません"]));
      if (vs.length) L.push("", "■ 保管庫の空き：" + vs.map(v => `${v.label} ${fmtB(v.disk.free)}`).join("、"));
      const ex = { easy: ["・私はあまり詳しくありません。専門用語はできるだけ使わず、使うときは一言で説明してください", "・おすすめ順に並べ、最初に「迷ったらこれ」を1つ挙げてください",
          "・候補ごとに「どんな絵が得意か」「なぜおすすめか」を1〜2行で、ファイルの大きさと、元になっているモデル（SDXL など）を添えてください"],
        normal: ["・候補ごとに、画風・元のモデル・ファイルの大きさ・必要な GPU のメモリの目安を短く"],
        detail: ["・候補ごとに、作者・画風・元のモデル・ファイルの大きさ・必要な GPU のメモリ・ライセンス（商用可か）・使うときの注意点をくわしく"] }[["easy", "normal", "detail"].find(k => sel.has(k)) || "easy"];
      L.push("", "■ 答え方", ...ex,
        "・実在の人物そっくりの絵を作るための LoRA などは含めないでください",
        "・使うときに別の部品（VAE など）が必要なモデルは、その部品の URL も一緒に入れてください",
        "・候補ごとに、動かすのに必要な環境の目安を「CPU だけで可／グラボ 4GB／8GB／12GB〜」のどれかで添えてください",
        "・ログインや「同意」なしでダウンロードできる配布元を優先してください（公式が同意制なら、同じ中身の再配布版で構いません）",
        "・Civitai の URL は https://civitai.com/models/番号 の形で",
        "・ダウンロードと保存は専用のツールがやるので、保存先や導入方法の説明は要りません",
        "・実在するものだけにしてください。分からないものは書かないでください",
        "・最後に、ツールにそのまま貼れるよう、次のどちらかの形の URL だけを1行ずつまとめて出してください",
        "https://civitai.com/models/番号",
        "https://huggingface.co/ユーザー名/リポジトリ名/resolve/main/ファイル名.safetensors",
        "（GGUF の圧縮版も、同じ Hugging Face の resolve/main/〜.gguf の形で OK です。ファイル名が分かりにくくても、ツール側で区別できる名前にします）");
      return L.join("\n");
    };
    const build = note => {
      if (img) return buildImg(note);
      const pick = g => g[2].filter(([k]) => sel.has(k)).map(([k]) => T[k]);
      const L = ["ローカルLLM（Ollama）用のモデルを集めています。条件に合うものを提案してください。", "", "■ ほしいモデル"];
      AIQ.slice(0, 4).forEach(g => { const v = g[0] === "規制" && sel.has("official") && sel.has("uncensored") ? [T.both] : pick(g); if (v.length) L.push(`・${g[0]}：${v.join("、")}`); });
      const n = pick(AIQ[4]); if (n.length) L.push(`・数：${n[0]}`);
      if (note.trim()) L.push(...note.trim().split("\n").map(x => x.startsWith("・") ? x : "・" + x));
      L.push("", "■ もう持っているモデル（これとは違うものを）", ...(owned.length ? owned.slice(0, 60).map(m => `・${m.name}（${fmtB(m.size)}）`) : ["・まだありません"]));
      if (vs.length) L.push("", "■ 保管庫の空き：" + vs.map(v => `${v.label} ${fmtB(v.disk.free)}`).join("、"));
      const EX = {
        easy: ["・私はあまり詳しくありません。専門用語はできるだけ使わず、使うときは一言で説明してください",
          "・おすすめ順に並べ、最初に「迷ったらこれ」を1つ挙げてください",
          "・候補ごとに「何が得意か」「なぜおすすめか」を1〜2行で、ファイルの大きさと、このサーバーで動くか（動く／重い／保管用）を添えてください"],
        normal: ["・候補ごとに、特徴・ファイルの大きさ・MoE かどうか・動かすのに必要なメモリの目安を短く"],
        detail: ["・候補ごとに、開発元・特徴・ファイルの大きさ・MoE かどうか（全体と動く部分の大きさ）・必要なメモリ・量子化の選び方・注意点をくわしく"],
      };
      const ex = EX[["easy", "normal", "detail"].find(k => sel.has(k)) || "easy"];
      L.push("", "■ 答え方", ...ex,
        "・ダウンロードと保存は専用のツールがやるので、保存先やコマンドの使い方の説明は要りません",
        "・モデル名とタグは、ollama.com や Hugging Face に実在するものにしてください",
        "・最後に、ツールにそのまま貼れるよう、次の形の行だけをまとめて出してください",
        "ollama pull モデル名:タグ",
        "（Hugging Face のモデルなら  ollama pull hf.co/ユーザー名/リポジトリ名:量子化名）");
      return L.join("\n");
    };
    if (!["keep", "cpu", "g4", "g8", "g12"].some(k => sel.has(k))) sel.add("keep");
    // 大きさの目安を、ふだんの言葉と数字で添える
    const SUB = { small: "ファイル 〜5GB。メモリ 8〜16GB のふつうの PC でも動く", mid: mem ? `ファイル 〜${Math.floor(mem * .6)}GB。このサーバー（メモリ ${mem}GB）で動く上限` : "今の PC で動く上限",
      big: "数十GB〜。今は動かせなくても保管しておく", cpu: "とても遅い。高速版（1〜4 ステップ）向き", g4: "SD1.5 や SDXL の圧縮版", g8: "SDXL がそのまま動く", g12: "FLUX など大型も", sd15: "1本 約2GB。グラボのメモリ 4GB〜", sdxl: "1本 約7GB。グラボ 8GB〜（今の主流）", flux: "1本 12〜24GB。グラボ 12GB〜" };
    const HINT = { 大きさ: () => img ? "グラボのメモリ＝絵を作る部品（GPU）のメモリ。ふつうのゲーミング PC で 8〜12GB、事務用の PC やグラボの無い PC はほぼ 0 です。保管だけなら大きくても問題ありません"
      : `メモリ＝PC 本体のメモリ（RAM）。ファイルの大きさの 1.2 倍くらいのメモリがあると動きます${mem ? `。このサーバーは ${mem}GB` : ""}` };
    const chipsHTML = () => `<div class="seg" style="margin-bottom:14px">${[["llm", "LLM（文章）", "chat"], ["img", "画像モデル", "image"]].map(([k, l, i]) => `<button class="${(img ? "img" : "llm") === k ? "on" : ""}" data-mode="${k}">${ic(i)}${l}</button>`).join("")}</div>` + (img ? AIQI : AIQ).map(([g, one, items]) => `<div class="aiq"><span>${g}</span><div class="row wrap" style="gap:6px">${items.map(([k, t]) => `<button class="chip ${SUB[k] ? "chip2" : ""} ${sel.has(k) ? "on" : ""}" data-q="${k}" data-g="${g}">${t}${SUB[k] ? `<small>${esc(SUB[k])}</small>` : ""}</button>`).join("")}${HINT[g] ? `<div class="hint" style="flex-basis:100%;margin:2px 0 0">${esc(HINT[g]())}</div>` : ""}</div></div>`).join("");
    const m = modal({ title: "AI に聞くときの文章", wide: true,
      body: `<p class="mut" style="margin-bottom:14px">ほしい条件を選んでコピー → AI に送る → 返ってきた答えを<b>丸ごと</b>ダウンロード欄に貼るだけです。</p>
        <div id="aiq">${chipsHTML()}</div>
        <div class="fld" style="margin:14px 0 8px"><span>ほかに伝えたいこと（なくてもOK）</span><textarea class="inp" id="ain" style="height:64px;padding:10px 14px;resize:vertical;line-height:1.7" placeholder="例：ふだんは 30B 級の MoE を使っている">${esc(P.note || "")}</textarea></div>
        <details class="aiprev"><summary>送る文章を見る</summary><textarea class="inp" id="aip" readonly style="height:220px;margin-top:8px;padding:10px 14px;resize:vertical;line-height:1.7;color:var(--mut)"></textarea></details>`,
      foot: `<button class="btn ghost" data-mclose>閉じる</button><button class="btn primary" id="aic">${ic("copy")}コピー</button>` });
    const ain = $("#ain", m.el), aip = $("#aip", m.el);
    const upd = () => { aip.value = trText(build(ain.value)); };
    m.el.addEventListener("click", e => {
      const md = e.target.closest("[data-mode]");
      if (md) { img = md.dataset.mode === "img"; img ? sel.add("m:img") : sel.delete("m:img"); morph($("#aiq", m.el), chipsHTML()); upd(); return; }
      const c = e.target.closest("[data-q]"); if (!c) return;
      const g = (img ? AIQI : AIQ).find(x => x[0] === c.dataset.g);
      if (g[1]) g[2].forEach(([k]) => k !== c.dataset.q && sel.delete(k));
      sel.has(c.dataset.q) ? sel.delete(c.dataset.q) : sel.add(c.dataset.q);
      morph($("#aiq", m.el), chipsHTML()); upd();
    });
    ain.addEventListener("input", upd); upd();
    $("#aic", m.el).addEventListener("click", async () => {
      const prefs = { chips: [...sel], note: ain.value };
      api("config/aiprefs", prefs).then(() => (S.d.config.ai_prefs = prefs)).catch(() => {});
      try { await navigator.clipboard.writeText(aip.value); } catch { const d = $("details", m.el); d.open = true; aip.select(); document.execCommand("copy"); }
      toast("コピーしました。AI に貼って送り、答えをダウンロード欄に貼ってください"); m.close();
    });
  },
  dlt: el => { const t = S.dl.targets; t.has(el.dataset.id) ? t.delete(el.dataset.id) : t.add(el.dataset.id); el.classList.toggle("on"); dlPlan(); },
  dlo: el => { S.dl.ollama = !S.dl.ollama; el.classList.toggle("on"); dlPlan(); },
  dltemp: async () => { const p = await pickDir("", "一時保存先を選ぶ"); if (p) { S.dl.temp = p; morph($("#dlres"), dlResHTML()); dlPlan(); } },
  dltempreset: () => { S.dl.temp = ""; morph($("#dlres"), dlResHTML()); dlPlan(); },
  dlstart: el => {
    const r = S.dl.res, targets = dlTargets();
    if (r.kind === "model") job("pull", { ref: r.ref, targets, temp: S.dl.temp }, `${r.name} のダウンロードを始めました`, el);
    else job("url", urlParams(r, targets), `${r.title || r.filename} のダウンロードを始めました`, el);
  },
  jmove: el => api(`jobs/${el.dataset.id}/${el.dataset.how}`, {}).then(() => refresh()).catch(fail),
  jcancel: el => api(`jobs/${el.dataset.id}/cancel`, {}).then(() => refresh()).catch(fail),
  jresume: el => api(`jobs/${el.dataset.id}/resume`, {}).then(() => { toast("続きから再開します"); refresh(); }).catch(fail),
  jremove: el => api(`jobs/${el.dataset.id}/remove`, {}).then(() => refresh()).catch(fail),
  jclear: () => api("jobs/clear", {}).then(() => refresh()).catch(fail),
  vbrowse: async () => { const p = await pickDir("", "保管庫にするフォルダーを選ぶ"); if (p) $("#vpath").value = p; },
  vadd: async () => {
    try { await api("vaults/add", { path: $("#vpath").value, label: $("#vlabel").value }); toast("保管庫を追加しました"); S.sig = ""; await refresh(); }
    catch (e) { fail(e); }
  },
  vkeep: el => api("vaults/keep", { id: el.dataset.id, on: !!el.dataset.on }).then(() => { toast(el.dataset.on ? "外しても一覧に残すようにしました" : "外したら失われた扱いにします"); S.sig = ""; refresh(); }).catch(fail),
  vretire: el => retireModal(el.dataset.id),
  vremove: async el => { if (await confirmBox({ title: "登録解除", text: "この保管庫を一覧から外します。HDD のファイルは消えません。", ok: "登録解除" })) api("vaults/remove", { id: el.dataset.id }).then(() => refresh()).catch(fail); },
  vrename: el => {
    const v = locById(el.dataset.id);
    const m = modal({ title: "名前を変える", body: `<input class="inp" id="rn" value="${esc(v.name0 || v.label)}">`, foot: `<button class="btn ghost" data-mclose>やめる</button><button class="btn primary" id="rok">保存</button>` });
    setTimeout(() => $("#rn", m.el).select(), 300);
    $("#rok", m.el).addEventListener("click", () => api("vaults/rename", { id: v.id, label: $("#rn", m.el).value }).then(() => { m.close(); refresh(); }).catch(fail));
  },
  vup: el => api("vaults/move", { id: el.dataset.id, dir: -1 }).then(() => refresh()).catch(fail),
  obrowse: async () => { const p = await pickDir("", "Ollama のモデル置き場を選ぶ"); if (p) $("#odir").value = p; },
  osave: () => api("config/ollama", { ollama_dir: $("#odir").value, ollama_api: $("#oapi").value }).then(() => { toast("保存しました"); refresh(true); }).catch(fail),
  tbrowse: async () => { const p = await pickDir("", "一時保存先を選ぶ"); if (p) $("#tdir").value = p; },
  tsave: () => api("config/temp", { temp_dir: $("#tdir").value }).then(() => { toast("保存しました"); refresh(); }).catch(fail),
  hfsave: () => api("config/hf", { token: $("#hft").value }).then(() => { toast("保存しました"); $("#hft").value = ""; refresh(); }).catch(fail),
  pwsave: () => api("password", { old: $("#pw0").value, new: $("#pw1").value }).then(() => { toast("パスワードを変更しました。新しいパスワードでログインし直してください"); authScreen(false); }).catch(fail),
  refresh: () => refresh(true),
  media: el => {
    const L = el.dataset.l, cur = S.d.locations.find(x => x.media?.letter === L)?.media || {};
    const now = cur.manual ? cur.kind : "auto";
    const m = modal({ title: `${esc(L)}: ドライブの種類`, body: `<p class="mut" style="margin-bottom:12px">USB のスタンド経由だと、Windows が種類を教えてくれないことがあります。そのときは手動で決めてください。表示が変わるだけで、ドライブには触りません。</p>
      <div class="pick">${[["auto", "自動", cur.auto ? "判別結果：" + cur.auto.toUpperCase() : "判別できませんでした"], ["hdd", "HDD", "円盤が回る絵"], ["ssd", "SSD", "ランプが点く絵"]].map(([k, t, d]) => tglHTML(`data-k="${k}"`, now === k, t, d, "", false, true)).join("")}</div>` });
    m.el.addEventListener("click", e => { const b = e.target.closest("[data-k]"); if (b) api("config/media", { letter: L, kind: b.dataset.k }).then(() => { m.close(); toast(`${L}: を${b.dataset.k === "auto" ? "自動判別" : b.dataset.k.toUpperCase()}にしました`); refresh(); }).catch(fail); });
  },
  help: el => { const h = HELP[el.dataset.h]; if (!h) return;
    modal({ title: h.t, wide: true, body: `${h.lead ? `<p class="mut" style="margin-bottom:14px">${h.lead}</p>` : ""}<ol class="hsteps">${h.steps.map((s, i) => `<li style="--i:${i}"><b>${i + 1}</b><div>${s}</div></li>`).join("")}</ol>${h.note ? `<div class="note" style="margin-top:14px">${ic("info")}<div>${h.note}</div></div>` : ""}`,
      foot: `<button class="btn primary" data-mclose>わかった</button>` }); },
  ptchk: async () => { const v = +$("#pt").value, box = $("#ptmsg");
    try { const r = await api("port/check", { port: v }); box.innerHTML = `<span class="lab ${r.state === "free" || r.state === "self" ? "ok" : "warn"}"><i class="dot"></i>${esc(r.message)}</span>${r.suggest ? ` 空いている番号：<button class="chip" data-act="ptuse" data-p="${r.suggest}">${r.suggest}</button>` : ""}`; } catch (e) { fail(e); } },
  ptuse: el => { $("#pt").value = el.dataset.p; ACT.ptchk(); },
  ptset: async el => { const v = +$("#pt").value, c = S.d.config; if (v === c.port && v === c.port_cfg) return toast("今のポートと同じです");
    try { const r = await api("port/set", { port: v }); if (r.saved) { toast(`次からもポート ${v} を使います`, "ok"); refresh(true); return; }
      toast(`ポートを ${v} に変えました。新しいアドレスへ移ります…`, "ok");
      setTimeout(() => { const u = new URL(location.href); u.port = v; location.href = u.toString(); }, 2000); } catch (e) { fail(e); } },
  apptog: el => api("apps/toggle", { id: el.dataset.id, on: !!el.dataset.on }).then(() => { S.sig = ""; refresh(); }).catch(fail),
  appdel: async el => { if (await confirmBox({ title: "登録を外しますか？", text: "そのソフトのフォルダーの中身はそのまま残ります。", ok: "外す" })) api("apps/remove", { id: el.dataset.id }).then(() => { S.sig = ""; refresh(); }).catch(fail); },
  appadd: async el => { const t = S.d.config.app_types[el.dataset.t]; const p = await pickDir("", `${t.label} のフォルダーを選ぶ`);
    if (p) api("apps/add", { type: el.dataset.t, path: p }).then(() => { toast(`${t.label} を登録しました`, "ok"); S.sig = ""; refresh(true); }).catch(fail); },
  kindf: el => { S.kindF = el.dataset.k; S.sig = ""; render(""); },
  civsave: () => api("config/civitai", { token: $("#cvt").value }).then(() => { toast("保存しました"); $("#cvt").value = ""; refresh(); }).catch(fail),
  dlarea: el => { S.dl.res.area = el.dataset.a || ""; morph($("#dlres"), dlResHTML()); dlPlan(); },
  pref: el => api("config/pref", { key: el.dataset.k, on: !!el.dataset.on }).then(() => { S.sig = ""; refresh(); }).catch(fail),
  lang: el => setLang(el.dataset.l),
  lite: el => { try { localStorage.setItem("lv-lite", el.dataset.m); } catch { } location.reload(); },
  motion: el => api("config/motion", { motion: el.dataset.m }).then(() => { location.reload(); }).catch(fail),
  drawer: () => $("#drawer").classList.toggle("open"),
  logout: () => api("logout", {}).then(() => authScreen(false)).catch(fail),
};

document.addEventListener("click", e => {
  if (!e.target.closest(".menu")) $$(".menu.open").forEach(x => x.classList.remove("open"));
  else if (e.target.closest(".mitem")) setTimeout(() => $$(".menu.open").forEach(x => x.classList.remove("open")), 0);
  const b = e.target.closest(".btn");
  if (b) { const r = b.getBoundingClientRect(), s = document.createElement("span"), d = Math.max(r.width, r.height); s.className = "rip"; s.style.cssText = `width:${d}px;height:${d}px;left:${e.clientX - r.left - d / 2}px;top:${e.clientY - r.top - d / 2}px`; b.append(s); setTimeout(() => s.remove(), 600); }
  if (e.target.closest("#modal-root")) return;
  const g = e.target.closest("[data-go]");
  if (g) { e.preventDefault(); go(g.dataset.go); return; }
  const a = e.target.closest("[data-act]");
  if (a && ACT[a.dataset.act]) { if (a.closest(".mhead") && e.target.closest(".btn") && a.dataset.act === "toggle") return; e.preventDefault(); ACT[a.dataset.act](a); }
});
document.addEventListener("visibilitychange", () => { if (!document.hidden && S.d) refresh(); });

/* ─── 引っ張って更新（スマホ） ─── */
function pullToRefresh() {
  const main = $("#main"), ptr = $("#ptr");
  let y0 = null, dy = 0;
  main.addEventListener("touchstart", e => { y0 = main.scrollTop <= 0 && !$("#modal-root").children.length ? e.touches[0].clientY : null; dy = 0; }, { passive: true });
  main.addEventListener("touchmove", e => {
    if (y0 === null) return;
    dy = Math.max(0, e.touches[0].clientY - y0);
    const k = Math.min(1, dy / 90);
    ptr.style.transform = `translateY(${Math.min(dy * .6, 80)}px) rotate(${k * 300}deg)`;
    ptr.style.opacity = k;
  }, { passive: true });
  main.addEventListener("touchend", async () => {
    if (y0 === null) return;
    const hit = dy > 90; y0 = null;
    if (hit) { ptr.style.transform = "translateY(60px)"; ptr.classList.add("iconbtn", "spin"); await refresh(true); ptr.classList.remove("iconbtn", "spin"); toast("最新にしました"); }
    ptr.style.transform = ""; ptr.style.opacity = 0;
  });
}

/* ─── 背景：オーロラ ＋ ゆっくり漂う星（マウスと画面切り替えで、少しだけ視点が動く） ─── */
const BG = (() => {
  const root = document.querySelector(".bg"), cv = root?.querySelector("canvas");
  let still = true;
  const cam = { mx: 0, my: 0, x: 0, y: 0, pan: 0, panT: 0 };
  const COL = ["94,234,212", "129,140,248", "199,210,254"];
  let ctx, W = 0, H = 0, P = [], last = 0;
  function size() {
    W = cv.width = innerWidth; H = cv.height = innerHeight; ctx = cv.getContext("2d");
    P = Array.from({ length: Math.round(Math.min(120, W * H / 12000)) }, () => ({
      x: Math.random() * W, y: Math.random() * H, z: .2 + Math.random() * .8, r: .4 + Math.random() * 1.1,
      tw: Math.random() * 6.28, c: COL[Math.random() < .5 ? 0 : Math.random() < .6 ? 1 : 2] }));
  }
  function draw() {
    ctx.clearRect(0, 0, W, H);
    for (const p of P) {
      p.y -= .05 * p.z; p.tw += .03;
      if (p.y < -4) { p.y = H + 4; p.x = Math.random() * W; }
      const x = ((p.x - (cam.x * 26 + cam.pan * 70) * p.z) % W + W) % W, y = p.y - cam.y * 16 * p.z;
      ctx.fillStyle = `rgba(${p.c},${(.25 + .3 * Math.sin(p.tw)) * p.z + .1})`;
      ctx.beginPath(); ctx.arc(x, y, p.r * p.z + .2, 0, 6.29); ctx.fill();
    }
  }
  function frame(t) {
    requestAnimationFrame(frame);
    if (document.hidden || t - last < 40) return;
    last = t;
    cam.x += (cam.mx - cam.x) * .04; cam.y += (cam.my - cam.y) * .04; cam.pan += (cam.panT - cam.pan) * .035;
    root.style.setProperty("--px", (cam.x * -16 - cam.pan * 40).toFixed(1) + "px");
    root.style.setProperty("--py", (cam.y * -10).toFixed(1) + "px");
    draw();
  }
  let started = false;
  function init(reduce) {
    still = reduce;
    if (!cv || started) { if (cv && still) draw(); return; }
    started = true;
    size(); addEventListener("resize", () => { size(); still && draw(); });
    addEventListener("pointermove", e => { cam.mx = e.clientX / innerWidth - .5; cam.my = e.clientY / innerHeight - .5; }, { passive: true });
    if (still) draw(); else requestAnimationFrame(frame);
  }
  return { init, pan(i) { cam.panT = (i - 2) * .3; } };
})();

/* 動きの演出：Windows で「アニメーション効果」を切っていても、ここで「オン」にすれば動く */
/* 表示の軽さはこの端末ごとに覚える（スマホは軽く、PC はそのまま） */
const liteMode = () => { try { return localStorage.getItem("lv-lite") || "auto"; } catch { return "auto"; } };
const isLite = () => { const m = liteMode(); return m === "on" || (m === "auto" && (matchMedia("(pointer: coarse)").matches || (navigator.deviceMemory || 8) <= 4)); };
function applyMotion(mode) {
  const reduce = mode === "off" || (mode === "auto" && matchMedia("(prefers-reduced-motion: reduce)").matches), lite = isLite();
  document.documentElement.classList.toggle("reduce", reduce);
  document.documentElement.classList.toggle("lite", lite);
  BG.init(reduce || lite);   // 軽量では星を1回描くだけ（動かさない）
}

/* ─── 起動 ─── */
async function start() {
  shell();
  try { S.d = withDrive(await api("state?look=1")); } catch (e) { fail(e); return; }
  if (!S.d.config.terms_ok) return termsScreen(S.d.config.repo, () => api("terms/agree", {}).then(start).catch(fail));
  applyMotion(S.d.config.motion || "on");
  chrome();
  const h = location.hash.slice(1);
  go(NAV.some(n => n.id === h) ? h : "home", true);
  schedule();
}
(async () => {
  try {
    const a = await api("auth");
    // はじめて設定するときは、パスワードを決める前に同意してもらう（同意は設定と一緒に記録）
    if (a.setup) termsScreen(a.repo, () => { TERMS_AGREED = true; authScreen(true); });
    else a.loggedIn ? start() : authScreen(false);
  }
  catch (e) { $("#root").innerHTML = `<div class="auth"><div class="note bad">${ic("alert")}<div>${esc(e.message)}</div></div></div>`; }
})();
