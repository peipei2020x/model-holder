#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
Model Holder — AI モデル（Ollama・GGUF・画像モデル）の保管・ダウンロード管理ツール
  起動: start.bat（または python server.py）
  ブラウザで http://<このPCのIP>:8765 を開く
外部ライブラリ不要（Python 標準機能のみ）
"""
from __future__ import annotations

import concurrent.futures
import hashlib
import ipaddress
import uuid
import hmac
import http.client
import json
import os
import re
import secrets
import shutil
import socket
import string
import subprocess
import sys
import threading
import time
import traceback
import unicodedata
import urllib.error
import urllib.parse
import urllib.request
from http import cookies
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path

VERSION = "1.12.6"
DEFAULT_PREFS = {"drive_letter": True}   # 細かい設定（増やすときはここに足す）
CHANGELOG = [
    ("1.12.6", "ポートの重複を防ぐ：同じ設定で2つ目を起動しない、Windows でほかのソフトが使っているポートに重ねて開かない。設定のポートが使用中のときは今回だけ別の番号で起動し、設定は勝手に書き換えない。start.bat の後ろに番号を付けてもポートを指定できる"),
    ("1.12.5", "安全性の追加修正：ログインを連打されても本人が入れるように、知らない名前のアドレスからの操作を断る（IP やこの PC の名前ならそのまま使える）、ログインの記録をハッシュで保存"),
    ("1.12.4", "安全性の点検と修正：配るファイルを決まったものだけに、送られてくるデータの大きさ・形式・送り元を確認、ログイン試行を1回ずつ、パスワード変更でほかの端末のログインを無効に、パスワードは6文字以上、置き場が同じ場所なら削除しない、管理ファイルの中身を検証"),
    ("1.12.3", "安全性の修正：Hugging Face のトークンを送る相手の判定を厳密に（huggingface.co に似た別のドメインや、暗号化されていない http の通信には送らない）"),
    ("1.12.2", "Ollama の起動し直しを最小限に：止めるのは Ollama 本体のプロセスだけ、まず普通に終了を頼んで残ったものだけ強制終了、Ollama を起動し直すのは利用者が押したときだけ（置き場の名前変更を自動で直したときも知らせるだけ。開くたびに確認を出さない）"),
    ("1.12.1", "英語表示の取りこぼし（一時保存先・Ollama の接続表示・進み具合・保管日）を修正、README に画面写真を追加"),
    ("1.12.0", "はじめに利用上の注意への同意画面を表示（日本語・英語。内容を変えたときはもう一度確認）"),
    ("1.11.1", "設定の言語切り替えを独立した欄に、「このツール」に公開ページ（リポジトリ・ライセンス・利用上の注意・設計方針・不具合の報告）へのリンクを追加。自動で直した知らせが再読み込みのたびに出ないように"),
    ("1.11.0", "途中のファイルの片付け：取りやめた作業の一時ファイル・書きかけを消す、完了時に残りを消す、「更新」でどの作業も使っていないものを片付ける。置く前に止まったダウンロードは取り直さずに使い回す"),
    ("1.10.2", "「使う場所（ソフト）」の説明に、それぞれのソフトが何をするものかを追記。start.bat が「コマンドの構文が誤っています」で止まる不具合を修正"),
    ("1.10.1", "英語表示の仕上げ：太字をはさんだ文を文ごと訳して語順を自然に、単数・複数、括弧の表記。AI への文章から不要な一文を削除"),
    ("1.10.0", "英語に対応（設定とログイン画面で切り替え。最初はブラウザの言語に合わせる）、設計方針と不具合報告の案内を追加"),
    ("1.9.0", "公開の準備：README・ライセンス・利用上の注意を追加。起動時に入っている Python を広く探すように"),
    ("1.8.4", "画像モデルの置き場の自動判定を改善（TAESD は VAE、アップスケーラーと embedding も見分ける）"),
    ("1.8.3", "流れ図：カーソルを合わせたモデルの経路（配布元から行き先まで）をまとめて光らせる"),
    ("1.8.2", "このツールから Ollama を起動したとき、黒い画面や Ollama の画面を出さず、タスクトレイに引っ込むように"),
    ("1.8.1", "古い置き場に消すものが無いとき（名前変更など）は「古い置き場を削除」を出さないように"),
    ("1.8.0", "Ollama の置き場の名前を変えても、起動時・「更新」で自動で見つけて Windows の設定と Ollama ごと直すように"),
    ("1.7.9", "Ollama の置き場が見つからないとき、設定画面から「新しい場所を選ぶ」「自動で探す」で直せるように"),
    ("1.7.8", "Ollama の置き場を手動で指定したとき、Ollama 本体の設定とずれていれば知らせて、ボタン1つで合わせられるように"),
    ("1.7.7", "Ollama の置き場の名前を変えた・移したときも、「更新」で見つけて Windows の設定ごと直せるように"),
    ("1.7.6", "Civitai のモデルの配布元確認を、公開情報（API）で行うように（ダウンロード用 URL の拒否で「確認できず」になっていた）"),
    ("1.7.5", "ポートを設定から変更（空き・ほかのソフト・別の Model Holder を確かめてから、止めずに切り替え）、状態タブを 100% 表示やスマホでも収まるように"),
    ("1.7.4", "流れ図：高さに上限をつけ、選んだモデルだけ太く表示・名前は下地つきで左側に。大きさ別は LLM と画像モデルを枠で分けて表示。下の切り替えボタンを画面に固定"),
    ("1.7.3", "「pytorch_lora_weights」「v6」のような区別できないファイル名に配布元の名前を付けて保存、AI への文章に持っているモデルの正式名を入れる"),
    ("1.7.2", "1つしか選べなかった所を見直し：取り外しの準備の避難先を複数に、AI への文章の「規制」を公式版・規制なし版の両方選べるように"),
    ("1.7.1", "AI への文章の「動かす環境」を複数選べるように（サーバーとノートなど、環境が複数ある人向け）"),
    ("1.7.0", "「使う場所」を登録式に：Ollama・LM Studio・ComfyUI・Forge・自由なフォルダーから、使うものだけオン"),
    ("1.6.7", "AI への文章に「動かす環境（CPU だけ／グラボ 4GB／8GB／12GB〜）」を追加、画像モデルの GGUF 圧縮版に対応"),
    ("1.6.6", "Civitai で見つからないときは別ドメインも自動で探す、AI への文章で同意不要の配布元と必要な部品（VAE など）も頼むように"),
    ("1.6.5", "Civitai の別ドメイン（civitai.red など）の URL にも対応"),
    ("1.6.4", "Civitai の API キーの説明に英語表記と Buzz の上限の設定を追記"),
    ("1.6.3", "Hugging Face トークン・Civitai の API キーに「作り方を見る」の説明を追加"),
    ("1.6.2", "切り替えても枠やボタンの位置が動かないように（状態タブ・ポップアップ）、大きさの選択肢にファイルの大きさと必要なメモリの目安を表示"),
    ("1.6.1", "「AI に聞くときの文章」に画像モデル用を追加（系統・大きさ・種類・消えそうなもの優先）、AI の答えに入った Civitai の URL をまとめて取り込み"),
    ("1.6.0", "名前を Model Holder に。画像モデル（Stable Diffusion 系）に対応：Civitai・Hugging Face の URL を貼るだけ、ComfyUI と同じフォルダー構成で保管"),
    ("1.5.3", "保存先の名前にドライブ名（N: など）を自動で添える、設定に「細かい設定」を追加"),
    ("1.5.2", "保存先のチェックは前回選んだ保管庫を引きつぐように（台数の設定は廃止）、切り替えボタンのデザイン刷新"),
    ("1.5.0", "状態タブ：配布元→モデル→保存先の流れ図、配布元の確認とリンク切れの復旧、大きさ別などのモード切替"),
    ("1.4.0", "保管庫フォルダの名前変更を自動で追う、新しくつないだ HDD の発見、「問題ない」ラベル、スマホ向け軽量表示"),
    ("1.3.0", "保管庫を何台でも、空きの多い保管庫を自動で選ぶ、「別で保管」の印、取り外しの準備"),
    ("1.2.0", "Ollama の置き場の移動と再起動（タスクトレイ常駐）、並び順、消えたモデルの取り直し、更新 zip の上書き対応"),
    ("1.1.0", "HDD のスリープを妨げない読み方、HDD／SSD の見分け、動きの設定、ダウンロードの続きから再開"),
    ("1.0.0", "最初の版：Ollama のモデルを HDD に保管・戻す・書き出す、ハッシュでの照合"),
]
APP_DIR = Path(__file__).resolve().parent
WEB_DIR = APP_DIR / "web"
DATA_DIR = APP_DIR / "data"
CONFIG_PATH = DATA_DIR / "config.json"
JOBS_PATH = DATA_DIR / "jobs.json"
SESS_PATH = DATA_DIR / "sessions.json"

CHUNK = 8 * 1024 * 1024
SAFETY_MARGIN = 2 * 1024 ** 3          # 空き容量に必ず残す余裕
SESSION_DAYS = 30
OLLAMA_HOST = "registry.ollama.ai"
MANIFEST_ACCEPT = "application/vnd.docker.distribution.manifest.v2+json"
UA = f"model-holder/{VERSION}"
REPO_URL = "https://github.com/peipei2020x/model-holder"
TERMS_VERSION = "1"   # 利用上の注意の版。内容を変えたら上げると、次に開いたときもう一度同意を求める   # 公開リポジトリ（設定の「このツール」にリンクを出す）
INSECURE_HOSTS = {h.strip() for h in os.environ.get("LLMVAULT_INSECURE_HOSTS", "").split(",") if h.strip()}
PART_RE = re.compile(r"^[A-Za-z0-9][A-Za-z0-9._\-]*$")
DIGEST_RE = re.compile(r"^sha256:[0-9a-f]{64}$")

DEFAULT_CONFIG = {
    "port": 8765,
    "ollama_dir": "",
    "ollama_api": "http://127.0.0.1:11434",
    "temp_dir": "",
    "hf_token": "",
    "civitai_token": "",
    "motion": "on",
    "skip": [],
    "sort": "name",
    "ai_prefs": {"chips": ["moe", "mid", "big", "both", "n5"], "note": ""},
    "vaults": [],
    "password_hash": "",
    "salt": "",
}

CFG: dict = {}
CFG_LOCK = threading.RLock()
DETECTED = ("", "")
SETUP_CODE = secrets.token_hex(3).upper()


class UserError(Exception):
    """利用者に見せるエラー"""


class Cancelled(Exception):
    pass


# ───────────────────────── 小道具 ─────────────────────────
def log(*a):
    print(time.strftime("[%H:%M:%S]"), *a, flush=True)


def now():
    return time.time()


def load_json(path, default):
    try:
        return json.loads(Path(path).read_text(encoding="utf-8"))
    except FileNotFoundError:
        return default
    except Exception:
        try:
            Path(path).replace(Path(f"{path}.broken-{int(now())}"))
        except OSError:
            pass
        return default


def atomic_write_bytes(path, data: bytes):
    path = Path(path)
    path.parent.mkdir(parents=True, exist_ok=True)
    tmp = path.with_name(path.name + ".tmp")
    with open(tmp, "wb") as f:
        f.write(data)
        f.flush()
        os.fsync(f.fileno())
    os.replace(tmp, path)


def save_json(path, obj):
    atomic_write_bytes(path, json.dumps(obj, ensure_ascii=False, indent=2).encode("utf-8"))


def save_config():
    with CFG_LOCK:
        save_json(CONFIG_PATH, CFG)


def fmt_bytes(n):
    n = float(n or 0)
    for u in ("B", "KB", "MB", "GB", "TB"):
        if n < 1024 or u == "TB":
            return f"{n:.0f} {u}" if u in ("B", "KB") else f"{n:.1f} {u}"
        n /= 1024


def existing_ancestor(p):
    p = Path(p)
    for q in (p, *p.parents):
        try:
            if q.exists():
                return q
        except OSError:
            pass
    return None


def disk_info(p):
    a = existing_ancestor(p)
    if not a:
        return None
    try:
        u = shutil.disk_usage(a)
        return {"total": u.total, "free": u.free, "used": u.used}
    except OSError:
        return None


def device_of(p):
    a = existing_ancestor(p)
    try:
        return os.stat(a).st_dev if a else None
    except OSError:
        return None


def safe_name(s):
    return re.sub(r'[\\/:*?"<>|\s]+', "_", s).strip("_.")[:150] or "model"


def safe_filename(s):
    s = urllib.parse.unquote(s).replace("\\", "/").rsplit("/", 1)[-1]
    s = re.sub(r'[:*?"<>|]+', "_", s).strip(". ")
    if not s:
        raise UserError("ファイル名が分かりません")
    return s[:200]


# ───────────────────────── モデル名 ─────────────────────────
def valid_key(key):
    parts = key.split("/")
    if len(parts) != 4:
        return False
    host_ok = PART_RE.match(parts[0]) or parts[0] in INSECURE_HOSTS
    return bool(host_ok) and all(PART_RE.match(p) for p in parts[1:])


def need_key(key):
    if not isinstance(key, str) or not valid_key(key):
        raise UserError("モデル名が正しくありません")
    return key


def display_name(key):
    try:
        host, ns, name, tag = key.split("/")
    except ValueError:
        return key
    if host == OLLAMA_HOST:
        return f"{name}:{tag}" if ns == "library" else f"{ns}/{name}:{tag}"
    return f"{host}/{ns}/{name}:{tag}"


def parse_model_ref(s):
    s = s.strip().strip("/")
    tag, explicit = "latest", False
    if ":" in s.rsplit("/", 1)[-1]:
        base, tag = s.rsplit(":", 1)
        explicit = True
    else:
        base = s
    parts = [p for p in base.split("/") if p]
    if len(parts) == 1:
        host, ns, name = OLLAMA_HOST, "library", parts[0]
    elif len(parts) == 2:
        if parts[0].lower() in ("hf.co", "huggingface.co"):
            raise UserError("Hugging Face は「hf.co/ユーザー名/リポジトリ名」の形で入力してください")
        host, ns, name = OLLAMA_HOST, parts[0], parts[1]
    elif len(parts) == 3:
        host, ns, name = parts[0].lower(), parts[1], parts[2]
    else:
        raise UserError("モデル名の形が分かりません（例：qwen3:14b）")
    if host in ("huggingface.co", "www.huggingface.co"):
        host = "hf.co"
    if host in ("ollama.com", "www.ollama.com"):
        host = OLLAMA_HOST
    if host == "hf.co" and not explicit:
        return {"kind": "hfrepo", "user": ns, "repo": name}
    key = f"{host}/{ns}/{name}/{tag}"
    if not valid_key(key):
        raise UserError("モデル名に使えない文字が含まれています")
    return {"kind": "model", "host": host, "ns": ns, "name": name, "tag": tag, "key": key}


def tidy(text):
    """全角・カギ括弧・「ollama」などを取り除いて整える"""
    s = unicodedata.normalize("NFKC", text or "").strip()
    s = s.strip("「」『』【】\"'`<> ")
    s = re.sub(r"(?i)^ollama\s+(?:run|pull)\s+", "", s)
    s = re.sub(r"(?i)^ollama\s+(?!/)", "", s)
    return s.strip()


SIZE_RE = re.compile(r"^\d+(?:\.\d+)?[bm]$", re.I)


def name_variants(s):
    """雑な書き方（qwen3 14b / Qwen3-14B / qwen 3 14b など）から候補を作る"""
    out = []

    def add(x):
        x = x.strip().strip("/")
        if x and x not in out:
            out.append(x)

    add(s)
    toks = s.split()
    if len(toks) > 1 and ":" not in s:
        i = next((k for k, t in enumerate(toks) if k > 0 and SIZE_RE.match(t)), None)
        if i:
            add("".join(toks[:i]) + ":" + toks[i])
            add("".join(toks[:i]) + ":" + "-".join(toks[i:]))
            add("-".join(toks[:i]) + ":" + toks[i])
        else:
            add("".join(toks))
            add("-".join(toks))
    m = re.match(r"^([^:\s]+?)[-_](\d+(?:\.\d+)?[bBmM](?:[-_][^\s]+)?)$", s)
    if ":" not in s and m:
        add(m.group(1) + ":" + m.group(2))
    for x in list(out):
        if ":" in x.rsplit("/", 1)[-1]:
            b, t = x.rsplit(":", 1)
            add(b.lower() + ":" + t)
            add(b.lower() + ":" + t.lower())
        else:
            add(x.lower())
    return [x for x in out if " " not in x][:8]


CIVITAI_HOSTS = {"civitai.com", "civitai.green", "civitai.red"}   # 全年齢版・成人向けを含む版など、Civitai の各ドメイン
CIVITAI_TEST = {h for h in os.environ.get("LLMVAULT_CIVITAI_TEST", "").split(",") if h}   # 試験用の偽 Civitai


def parse_input(text):
    s = tidy(text)
    if not s:
        raise UserError("モデル名かURLを入力してください")
    if re.match(r"(?i)^https?://", s):
        u = urllib.parse.urlparse(s)
        host = (u.hostname or "").lower()
        path = u.path.strip("/")
        if host in ("ollama.com", "www.ollama.com"):
            if path.startswith("library/"):
                path = path[len("library/"):]
            path = path.split("/tags")[0]
            return parse_model_ref(path)
        if host.replace("www.", "") in CIVITAI_HOSTS or host in CIVITAI_TEST:
            q = urllib.parse.parse_qs(u.query)
            m1 = re.match(r"models/(\d+)", path)
            m2 = re.match(r"api/download/models/(\d+)", path)
            vid = (q.get("modelVersionId") or [None])[0] or (m2.group(1) if m2 else None)
            if m1 or vid:
                return {"kind": "civitai", "model": m1.group(1) if m1 else None, "version": vid, "base": f"{u.scheme}://{u.netloc}"}
        if host in ("huggingface.co", "www.huggingface.co", "hf.co"):
            parts = path.split("/")
            if len(parts) >= 4 and parts[2] in ("resolve", "blob"):
                parts[2] = "resolve"
                return {"kind": "url", "url": "https://huggingface.co/" + "/".join(parts)}
            if len(parts) >= 2:
                return {"kind": "hfrepo", "user": parts[0], "repo": parts[1]}
        return {"kind": "url", "url": s}
    return parse_model_ref(s)


# ───────────────────────── 通信 ─────────────────────────
def http_open(url, headers=None, method="GET", timeout=60, auth=None, data=None):
    req = urllib.request.Request(url, method=method, data=data)
    req.add_header("User-Agent", UA)
    for k, v in (headers or {}).items():
        req.add_header(k, v)
    if auth:
        req.add_unredirected_header("Authorization", auth)   # 転送先には送らない
    return urllib.request.urlopen(req, timeout=timeout)


HF_HOSTS = {"huggingface.co", "hf.co"}


def host_in(host, domains):
    """host がそのドメイン自身か、その下のサブドメインか（evilhuggingface.co のような似た名前は通さない）"""
    return any(host == d or host.endswith("." + d) for d in domains)


def hf_auth(url):
    """Hugging Face と Civitai は、それぞれのトークンをそのサイトにだけ送る（転送先には送らない）"""
    u = urllib.parse.urlparse(url)
    host = (u.hostname or "").lower()
    if u.scheme != "https" and host not in CIVITAI_TEST:   # 暗号化されていない通信には、トークンを載せない
        return None
    tok = CFG.get("hf_token")
    if tok and host_in(host, HF_HOSTS):
        return f"Bearer {tok}"
    tok = CFG.get("civitai_token")
    if tok and host_in(host, CIVITAI_HOSTS):
        return f"Bearer {tok}"
    return None


def registry_base(host):
    return f"{'http' if host in INSECURE_HOSTS else 'https'}://{host}"


def blob_url(ref, digest):
    return f"{registry_base(ref['host'])}/v2/{ref['ns']}/{ref['name']}/blobs/{digest}"


_MAN_CACHE: dict = {}


def fetch_manifest(ref, use_cache=True):
    key = ref["key"]
    hit = _MAN_CACHE.get(key)
    if use_cache and hit and now() - hit[2] < 600:
        return hit[0], hit[1]
    url = f"{registry_base(ref['host'])}/v2/{ref['ns']}/{ref['name']}/manifests/{ref['tag']}"
    try:
        with http_open(url, {"Accept": MANIFEST_ACCEPT}, timeout=30, auth=hf_auth(url)) as r:
            raw = r.read()
    except urllib.error.HTTPError as e:
        if e.code == 404:
            raise UserError(f"見つかりません：{display_name(key)}（名前やタグを確認してください）")
        if e.code in (401, 403):
            raise UserError("アクセスできません。非公開・要同意のモデルかもしれません（Hugging Face なら設定でトークンを登録）")
        raise UserError(f"配布元のエラー（HTTP {e.code}）")
    except (urllib.error.URLError, OSError) as e:
        raise UserError(f"配布元に接続できません：{getattr(e, 'reason', e)}")
    try:
        m = json.loads(raw)
    except ValueError:
        raise UserError("配布元の応答を読めませんでした")
    if not isinstance(m, dict) or "layers" not in m:
        raise UserError("この配布元の形式には対応していません")
    for d, _ in manifest_blobs(m):
        if not DIGEST_RE.match(d):
            raise UserError("想定外のファイル形式が含まれています")
    _MAN_CACHE[key] = (raw, m, now())
    return raw, m


def manifest_blobs(m):
    out, seen = [], set()
    items = ([m["config"]] if m.get("config") else []) + list(m.get("layers") or [])
    for it in items:
        d, s = it.get("digest"), int(it.get("size") or 0)
        if d and d not in seen:
            seen.add(d)
            out.append((d, s))
    return out


def ollama_api_version():
    try:
        with http_open(CFG["ollama_api"].rstrip("/") + "/api/version", timeout=1.5) as r:
            return json.loads(r.read()).get("version") or "?"
    except Exception:
        return None


_API_CACHE = {"t": 0, "v": None}


def ollama_status():
    if now() - _API_CACHE["t"] > 30:
        _API_CACHE.update(t=now(), v=ollama_api_version())
    return _API_CACHE["v"]


# ───────────────────────── 保存場所 ─────────────────────────
class Store:
    """Ollama と同じ並び（manifests / blobs）のフォルダー"""

    def __init__(self, root):
        self.root = Path(root)
        self.man = self.root / "manifests"
        self.blobs = self.root / "blobs"

    def blob_path(self, d):
        if not DIGEST_RE.match(d or ""):      # HDD の管理ファイルが細工されていても、保管庫の外を指させない
            raise UserError("管理ファイルに想定外の内容があります")
        return self.blobs / d.replace(":", "-")

    def man_path(self, key):
        return self.man.joinpath(*key.split("/"))

    def has_blob(self, d, size):
        try:
            return self.blob_path(d).stat().st_size == size
        except OSError:
            return False

    def manifests(self):
        out = {}
        if not self.man.is_dir():
            return out

        def walk(p, parts):
            try:
                entries = list(os.scandir(p))
            except OSError:
                return
            for e in entries:
                try:
                    if len(parts) == 3:
                        if e.is_file() and not e.name.endswith((".tmp", ".partial")):
                            k = "/".join(parts + [e.name])
                            if not valid_key(k):
                                continue
                            try:
                                out[k] = json.loads(Path(e.path).read_bytes())
                            except Exception:
                                out[k] = None
                    elif e.is_dir():
                        walk(e.path, parts + [e.name])
                except OSError:
                    pass

        walk(self.man, [])
        return out

    def read_manifest_raw(self, key):
        return self.man_path(key).read_bytes()

    def write_manifest(self, key, raw):
        atomic_write_bytes(self.man_path(key), raw)

    def remove_manifest(self, key):
        p = self.man_path(key)
        p.unlink(missing_ok=True)
        q = p.parent
        while q != self.man and self.man in q.parents:
            try:
                q.rmdir()
            except OSError:
                break
            q = q.parent


def detect_ollama_dir():
    cands = []
    if os.name == "nt":
        try:
            import winreg
            for root, sub, label in (
                (winreg.HKEY_CURRENT_USER, "Environment", "ユーザー環境変数 OLLAMA_MODELS"),
                (winreg.HKEY_LOCAL_MACHINE, r"SYSTEM\CurrentControlSet\Control\Session Manager\Environment",
                 "システム環境変数 OLLAMA_MODELS"),
            ):
                try:
                    with winreg.OpenKey(root, sub) as k:
                        v, _ = winreg.QueryValueEx(k, "OLLAMA_MODELS")
                        if v:
                            cands.append((os.path.expandvars(v), label))
                except OSError:
                    pass
        except ImportError:
            pass
    if os.environ.get("OLLAMA_MODELS"):
        cands.append((os.environ["OLLAMA_MODELS"], "環境変数 OLLAMA_MODELS"))
    cands.append((str(Path.home() / ".ollama" / "models"), "既定の場所"))
    for p, label in cands:
        if Path(p, "manifests").is_dir() or Path(p, "blobs").is_dir():
            return p, label
    return cands[0]


def set_user_env(name, value):
    """Windows のユーザー環境変数を書き換え、ほかのアプリに知らせる"""
    if os.name != "nt":
        os.environ[name] = value
        return
    import ctypes
    import winreg
    with winreg.OpenKey(winreg.HKEY_CURRENT_USER, "Environment", 0, winreg.KEY_SET_VALUE) as k:
        winreg.SetValueEx(k, name, 0, winreg.REG_EXPAND_SZ, value)
    res = ctypes.c_ulong()
    ctypes.windll.user32.SendMessageTimeoutW(0xFFFF, 0x1A, 0, ctypes.c_wchar_p("Environment"), 2, 5000, ctypes.byref(res))


PS_OLLAMA = r"""
[Console]::OutputEncoding=[Text.Encoding]::UTF8
Get-CimInstance Win32_Process | Where-Object { $_.Name -match '^(ollama|ollama app|ollama_llama_server)\.exe$' } |
  Select-Object ProcessId,Name,ExecutablePath,CommandLine | ConvertTo-Json -Compress
"""


def _ollama_procs():
    import base64
    try:
        r = subprocess.run(["powershell", "-NoProfile", "-NonInteractive", "-EncodedCommand",
                            base64.b64encode(PS_OLLAMA.encode("utf-16-le")).decode()], capture_output=True, timeout=30,
                           creationflags=getattr(subprocess, "CREATE_NO_WINDOW", 0))
        p = json.loads(r.stdout.decode("utf-8-sig", "replace").strip() or "[]")
        return p if isinstance(p, list) else [p]
    except Exception:
        return []


PS_STARTUP = r"""
[Console]::OutputEncoding=[Text.Encoding]::UTF8
$s=New-Object -ComObject WScript.Shell
Get-ChildItem "$env:APPDATA\Microsoft\Windows\Start Menu\Programs\Startup\*.lnk" -ErrorAction SilentlyContinue | ForEach-Object {
  $l=$s.CreateShortcut($_.FullName); [pscustomobject]@{T=[string]$l.TargetPath;A=[string]$l.Arguments} } |
  Where-Object { $_.T -like '*ollama*' } | ConvertTo-Json -Compress
"""


def _startup_cmd():
    """Windows 起動時に Ollama を立ち上げているショートカットと同じ起動のしかた（＝裏で常駐する形）"""
    import base64
    try:
        r = subprocess.run(["powershell", "-NoProfile", "-NonInteractive", "-EncodedCommand",
                            base64.b64encode(PS_STARTUP.encode("utf-16-le")).decode()], capture_output=True, timeout=20,
                           creationflags=getattr(subprocess, "CREATE_NO_WINDOW", 0))
        d = json.loads(r.stdout.decode("utf-8-sig", "replace").strip() or "[]")
        d = d[0] if isinstance(d, list) and d else d
        if d and d.get("T"):
            return f'"{d["T"]}" {d.get("A") or ""}'.strip()
    except Exception:
        pass
    return None


def _hide_windows(pids):
    """指定したプロセスの見えているウィンドウを隠す（タスクバーから消え、タスクトレイのアイコンだけ残る）"""
    if os.name != "nt" or not pids:
        return 0
    import ctypes
    from ctypes import wintypes
    u32, hidden = ctypes.windll.user32, [0]
    proto = ctypes.WINFUNCTYPE(wintypes.BOOL, wintypes.HWND, wintypes.LPARAM)

    def cb(hwnd, _):
        pid = wintypes.DWORD()
        u32.GetWindowThreadProcessId(hwnd, ctypes.byref(pid))
        if pid.value in pids and u32.IsWindowVisible(hwnd) and not u32.GetWindow(hwnd, 4):   # 4=GW_OWNER：持ち主のいない本体ウィンドウだけ
            u32.ShowWindow(hwnd, 0)       # SW_HIDE
            hidden[0] += 1
        return True
    u32.EnumWindows(proto(cb), 0)
    return hidden[0]


def _tuck_ollama(seconds=12):
    """起動直後に開く Ollama の画面を、しばらく見張って裏に引っ込める"""
    end = time.time() + seconds
    while time.time() < end:
        pids = {int(p.get("ProcessId") or 0) for p in _ollama_procs()}
        _hide_windows(pids)
        time.sleep(1.5)


def _launch_ollama(models_dir, procs_before=()):
    """Ollama を「裏で常駐（タスクトレイ）」の形で起動する。
    止める前と同じ起動のしかた → Windows 起動時と同じショートカット → 本体 → serve の順に試す"""
    nw = getattr(subprocess, "CREATE_NO_WINDOW", 0)
    env = dict(os.environ, OLLAMA_MODELS=models_dir)
    base = Path(os.environ.get("LOCALAPPDATA", "")) / "Programs" / "Ollama"
    gui = next((p for p in procs_before if "app" in (p.get("Name") or "").lower() and p.get("CommandLine")), None)
    srv = next((p for p in procs_before if p.get("ExecutablePath") and " serve" in (p.get("CommandLine") or "")), None)
    cand = []
    if gui:
        cand.append((gui["CommandLine"], False))
    st = _startup_cmd()
    if st:
        cand.append((st, False))
    if (base / "ollama app.exe").exists():
        cand.append((f'"{base / "ollama app.exe"}"', False))
    exe = (srv or {}).get("ExecutablePath") or (str(base / "ollama.exe") if (base / "ollama.exe").exists() else shutil.which("ollama"))
    if exe:
        cand.append((f'"{exe}" serve', True))
    seen = set()
    for cmd, is_srv in cand:
        if cmd in seen:
            continue
        seen.add(cmd)
        si = subprocess.STARTUPINFO()
        si.dwFlags |= 1              # STARTF_USESHOWWINDOW
        si.wShowWindow = 0           # ウィンドウを出さない（タスクトレイから開ける）
        try:
            # 見えないコンソールを持たせて起動 → 本体が中で動かす ollama serve も、黒い画面を出さない
            pr = subprocess.Popen(cmd, env=env, close_fds=True, startupinfo=si, creationflags=nw | 0x00000200)
        except OSError:
            continue
        for _ in range(40):
            time.sleep(0.5)
            if ollama_api_version():
                _API_CACHE["t"] = 0
                threading.Thread(target=_tuck_ollama, daemon=True).start()
                return True
            if pr.poll() is not None and not is_srv:   # すぐ終わった＝本体ではなかった
                break
    return False


def start_ollama():
    if os.name != "nt":
        return False, "Windows 以外では自動の起動に対応していません"
    if ollama_api_version():
        return True, "Ollama はもう動いています"
    if _launch_ollama(ollama_dir()[0], _ollama_procs()):
        return True, "Ollama を起動しました（裏で動いています。タスクトレイのアイコンから開けます）"
    return False, "Ollama を起動できませんでした。スタートメニューから起動してください"


AUTOFIX = {"msg": "", "id": "", "t": 0}


def notify_once(msg):
    """自動で直した・片付けたことを、画面に1回だけ知らせる（id で見分け、少したったら出さない）"""
    AUTOFIX.update(msg=msg, id=secrets.token_hex(4), t=now())


def relocate_state():
    """置き場の切り替えの状況。古い置き場に消すものが残っているときだけ「削除」を出す（名前変更なら古い場所はもう無い）"""
    rel = CFG.get("relocate")
    if not rel:
        return None
    old = Path(rel.get("old") or "")
    try:
        old_has = bool(rel.get("old")) and old.is_dir() and any(f.is_file() for f in (old / "manifests").rglob("*"))
    except OSError:
        old_has = False
    if rel.get("restarted") and not old_has:      # 切り替え済みで、古いほうに何も残っていない → もう終わり
        with CFG_LOCK:
            CFG.pop("relocate", None)
            save_config()
        return None
    return {**rel, "old_has": old_has}


def repath_ollama(pth, auto=False):
    """Ollama の置き場の名前を変えた・移したとき：このツールと Windows の設定（OLLAMA_MODELS）を新しい場所に直す"""
    global DETECTED
    pth = Path(pth)
    if not ((pth / "manifests").is_dir() or (pth / "blobs").is_dir()):
        raise UserError("そこは Ollama の置き場ではないようです（manifests と blobs のフォルダーがありません）")
    old = ollama_dir()[0]
    if same_or_inside(pth, old):
        raise UserError("今の置き場と同じフォルダーです")
    set_user_env("OLLAMA_MODELS", str(pth))
    with CFG_LOCK:
        CFG["ollama_dir"] = ""
        CFG["relocate"] = {"old": old, "new": str(pth), "restarted": False, "renamed": True, "at": time.strftime("%Y-%m-%d %H:%M")}
        save_config()
    DETECTED = (str(pth), "ユーザー環境変数 OLLAMA_MODELS")
    FOUND[:] = [f for f in FOUND if f.get("kind") != "ollama"]
    invalidate_inventory()
    if auto:
        # Ollama を起動し直すかは利用者が決める。ここでは設定を直して知らせるだけ（ホームと設定に「起動し直す」が出る）
        notify_once(f"Ollama の置き場の名前が変わっていたので、{pth} に直しました。Ollama を起動し直すと切り替わります")
        log(AUTOFIX["msg"])

def auto_find_ollama():
    """Ollama の置き場が消えていたら（名前変更・移動）、同じドライブの浅いところを探し、1か所だけ見つかれば自動で直す"""
    od = ollama_dir()[0] if CFG.get("ollama_on", True) else ""

    def has_models(d):
        try:
            return any(f.is_file() for f in (Path(d) / "manifests").rglob("*"))
        except OSError:
            return False
    # 場所が無い、または Ollama が作り直しただけの「空の置き場」になっているとき
    if not od or CFG.get("ollama_dir") or (Path(od).is_dir() and has_models(od)):
        return
    anchor = Path(od).anchor or "/"
    if not Path(anchor).is_dir():
        return                       # ドライブごと外れている → 何もしない
    vaults = {os.path.normcase(os.path.abspath(v["path"])) for v in CFG.get("vaults", [])}
    hits = []
    try:
        for d1 in [Path(e.path) for e in os.scandir(anchor) if e.is_dir() and not e.name.startswith((".", "$"))]:
            for d in [d1] + [Path(e.path) for e in os.scandir(d1) if e.is_dir() and not e.name.startswith((".", "$"))]:
                if (d / "manifests").is_dir() and (d / "blobs").is_dir() and has_models(d) \
                        and os.path.normcase(str(d)) != os.path.normcase(str(Path(od))) and not any(os.path.normcase(str(d)).startswith(v) for v in vaults):
                    hits.append(d)
    except OSError:
        pass
    if len(hits) == 1:
        try:
            repath_ollama(hits[0], auto=True)
        except Exception as e:
            log("Ollama の置き場の自動修正に失敗：", e)
    elif hits:
        for h in hits:
            FOUND.append({"path": str(h), "id": None, "label": "Ollama の置き場", "kind": "ollama"})


def stop_ollama(procs):
    """Ollama 本体だけを止める。まず普通に終わるよう頼み、残ったものだけ強制終了する（Ollama 以外のソフトには触らない）"""
    nw = getattr(subprocess, "CREATE_NO_WINDOW", 0)
    pids = [str(p["ProcessId"]) for p in procs if p.get("ProcessId")]
    for pid in pids:
        subprocess.run(["taskkill", "/PID", pid], capture_output=True, creationflags=nw)
    for _ in range(12):            # 最大6秒、自分で終わるのを待つ
        time.sleep(0.5)
        left = {str(p["ProcessId"]) for p in _ollama_procs()} & set(pids)
        if not left:
            return
    for pid in left:
        subprocess.run(["taskkill", "/PID", pid, "/F"], capture_output=True, creationflags=nw)
    time.sleep(1)


def restart_ollama(new_dir):
    """Ollama を止めて、新しい置き場の設定で起動し直す（利用者の確認を経てから呼ばれる）"""
    if os.name != "nt":
        return False, "Windows 以外では自動の再起動に対応していません"
    procs = _ollama_procs()
    stop_ollama(procs)
    if _launch_ollama(new_dir, procs):
        return True, "Ollama を起動し直しました（裏で動いています。タスクトレイのアイコンから開けます）"
    return False, "Ollama を自動で起動できませんでした。スタートメニューから Ollama を起動してください"


SHELF_PATH = DATA_DIR / "shelf.json"
SHELF: dict = {}   # 保管庫ごとの「最後に見た中身」。HDD を外しても、何が入っているか覚えておく


def shelf_view(loc_id, sc, keep):
    """
    つながっていれば中身を覚えておく。外れたときは、ふつうは「失われた」扱い（一覧から消え、消えたモデルに出る）。
    利用者が「別で保管している」印を付けた保管庫だけ、覚えている中身を「away（外してある）」として残す。
    """
    if sc["info"].get("online"):
        snap = {"models": {k: {"size": x["size"], "main": x["main"], "meta": x["meta"]} for k, x in sc["models"].items() if x["status"] == "ok"},
                "ggufs": {f: {"size": x["size"], "meta": x["meta"]} for f, x in sc["ggufs"].items()}}
        if SHELF.get(loc_id) != snap:
            SHELF[loc_id] = snap
            try:
                save_json(SHELF_PATH, SHELF)
            except OSError:
                pass
        return sc["models"], sc["ggufs"]
    snap = (SHELF.get(loc_id) if keep else None) or {}
    return ({k: dict(x, status="away") for k, x in snap.get("models", {}).items()},
            {f: dict(x) for f, x in snap.get("ggufs", {}).items()}, )


CATALOG_PATH = DATA_DIR / "catalog.json"
CATALOG: dict = {}


def update_catalog(models, ggufs, vault_ids=()):
    """一度でも見かけたモデルを覚えておく（壊れたり消えたりしても、入手元から取り直せるように）"""
    changed = False
    for e in models:
        c = CATALOG.get(e["key"])
        if c and not c.get("vaulted") and any(e["where"].get(v) == "ok" for v in vault_ids):
            c["vaulted"], changed = True, True     # 保管庫に入ったことがある（Ollama をオフにしても「消えた」に出す対象）
        if not c or c.get("size") != e["size"]:
            CATALOG[e["key"]] = {**(c or {}), "kind": "model", "name": e["name"], "size": e["size"], "main": e.get("main"),
                                 "seen": time.strftime("%Y-%m-%d")}
            changed = True
    for g in ggufs:
        k, meta = "gguf:" + g["file"], g.get("meta") or {}
        if k not in CATALOG or (meta.get("url") and CATALOG[k].get("url") != meta.get("url")):
            CATALOG[k] = {**CATALOG.get(k, {}), "kind": "gguf", "name": g["file"], "size": g["size"], "url": meta.get("url") or CATALOG.get(k, {}).get("url"),
                          "sha256": meta.get("sha256"), "seen": time.strftime("%Y-%m-%d")}
            changed = True
    if changed:
        try:
            save_json(CATALOG_PATH, CATALOG)
        except OSError:
            pass


def origin_state(k):
    """配布元にまだあるか（alive / gone / unknown）。結果は記録しておく（ネットだけ。HDD には触れない）"""
    r = _origin_state(k)
    if k in CATALOG:
        CATALOG[k]["origin"] = {"state": r["state"], "at": time.strftime("%Y-%m-%d %H:%M")}
        try:
            save_json(CATALOG_PATH, CATALOG)
        except OSError:
            pass
    return r


def file_origin(url):
    """
    ファイルの配布元がまだあるか。
    Civitai はダウンロード用の URL を直接たたくと「ログインが必要」などで断られることがあるので、
    公開されている情報（API）で「その版がまだあるか」を見る。ほかは HEAD、だめなら先頭 1 バイトだけ GET。
    """
    alive = {"state": "alive", "message": "配布元にあります（もう一度ダウンロードできます）"}
    u = urllib.parse.urlparse(url)
    m = re.search(r"/api/download/models/(\d+)", u.path)
    host = (u.hostname or "").replace("www.", "")
    if m and (host in CIVITAI_HOSTS or host in CIVITAI_TEST):
        bases = [f"{u.scheme}://{u.netloc}"] if host in CIVITAI_TEST else [f"https://{h}" for h in ("civitai.com", "civitai.red", "civitai.green")]
        codes = []
        for b in bases:
            api = f"{b}/api/v1/model-versions/{m.group(1)}"
            try:
                with http_open(api, timeout=20, auth=hf_auth(api)) as r:
                    v = json.loads(r.read() or b"{}")
                    if v.get("files"):
                        return alive
                    codes.append("files")
            except urllib.error.HTTPError as e:
                codes.append(e.code)
            except (urllib.error.URLError, OSError):
                codes.append("net")
        if all(c == 404 for c in codes):
            return {"state": "gone", "message": "Civitai から消されています"}
        return {"state": "unknown", "message": f"Civitai で確認できませんでした（{codes[0]}）"}
    last = None
    for method, hdr in (("HEAD", {}), ("GET", {"Range": "bytes=0-0"})):
        try:
            with http_open(url, hdr, method=method, timeout=20, auth=hf_auth(url)):
                return alive
        except urllib.error.HTTPError as e:
            last = e.code
            if e.code == 404:
                return {"state": "gone", "message": "配布元に見つかりません（HTTP 404）"}
        except (urllib.error.URLError, OSError):
            last = "net"
    if last in (401, 403):
        return {"state": "unknown", "message": "配布元にはありそうですが、ログインや同意が必要です（トークン・API キーを確認）"}
    return {"state": "unknown", "message": "配布元に接続できませんでした" if last == "net" else f"配布元で確認できませんでした（HTTP {last}）"}


def _origin_state(k):
    c = CATALOG.get(k) or {}
    if k.startswith("gguf:"):
        url = c.get("url")
        if not url:
            return {"state": "unknown", "message": "入手元の記録がありません"}
        return file_origin(url)
    need_key(k)
    try:
        ref = parse_input(c["alt"]) if c.get("alt") else ref_of_key(k)
        raw, m = fetch_manifest(ref, use_cache=False)
    except UserError as e:
        return {"state": "gone" if "見つかりません" in str(e) else "unknown", "message": str(e)}
    same = (c.get("main") and main_digest(m) == c.get("main"))
    return {"state": "alive", "same": bool(same), "size": sum(s for _, s in manifest_blobs(m)),
            "message": "配布元に同じものがあります" if same else "配布元にあります（中身が更新されている可能性があります）"}


ORIGIN_RUN = {"running": False, "done": 0, "total": 0}


def check_all_origins():
    """「配布元を確認」ボタン：記録にある全モデルの配布元をネットで確かめる（裏で動く。HDD には触れない）"""
    if ORIGIN_RUN["running"]:
        return
    keys = list(CATALOG)
    ORIGIN_RUN.update(running=True, done=0, total=len(keys))

    def one(k):
        try:
            origin_state(k)
        except Exception:
            pass
        ORIGIN_RUN["done"] += 1

    def go():
        try:
            with concurrent.futures.ThreadPoolExecutor(4) as ex:
                list(ex.map(one, keys))
        finally:
            ORIGIN_RUN["running"] = False
            _STALE["merge"] = True
    threading.Thread(target=go, daemon=True).start()


def set_alt_origin(k, text):
    """リンク切れのモデルに、新しい配布元を登録する（同じ中身か照合して知らせる）"""
    c = CATALOG.get(k)
    if not c:
        raise UserError("記録にないモデルです")
    text = tidy(text)
    if k.startswith("gguf:"):
        if not re.match(r"(?i)^https?://", text):
            raise UserError("GGUF は https:// から始まるダウンロード用のリンクを貼ってください")
        try:
            with http_open(text, method="HEAD", timeout=20, auth=hf_auth(text)):
                pass
        except (urllib.error.URLError, OSError) as e:
            raise UserError(f"そのリンクに接続できません：{getattr(e, 'reason', e)}")
        c["url"], c["origin"] = text, {"state": "alive", "at": time.strftime("%Y-%m-%d %H:%M")}
        save_json(CATALOG_PATH, CATALOG)
        return {"same": None, "message": "新しい入手元を登録しました"}
    res = resolve(text)
    if res.get("kind") != "model":
        raise UserError(res.get("error") or "Ollama 形式のモデル名・リンクを貼ってください")
    raw, m = fetch_manifest(parse_input(res["ref"]))
    same = bool(c.get("main")) and main_digest(m) == c.get("main")
    c["alt"], c["origin"] = res["ref"], {"state": "alive", "at": time.strftime("%Y-%m-%d %H:%M")}
    save_json(CATALOG_PATH, CATALOG)
    _STALE["merge"] = True
    return {"same": same, "ref": res["ref"],
            "message": "中身が同じことを確認して登録しました" if same else "登録しました（中身は元と違う版かもしれません）"}


def retire_plan(vid):
    """
    取り外しの準備：この保管庫の中身を「ほかにもある／取り直せる／ここだけかも」に分ける。
    HDD は最新の中身を見るために1回だけ読む。配布元の確認はネットだけ。
    """
    loc = loc_required(vid)
    ensure_online(loc)
    _SCANS.pop(vid, None)          # この HDD だけ読み直す（ほかの HDD は起こさない）
    inv = inventory()
    items = []
    for kind, rows, idk in (("model", inv["models"], "key"), ("gguf", inv["ggufs"], "file")):
        for e in rows:
            if e["where"].get(vid) != "ok":
                continue
            others = [l["label"] for l in inv["locations"] if l["kind"] == "vault" and l["id"] != vid and e["where"].get(l["id"]) in ("ok", "away")]
            items.append({"kind": kind, "id": e[idk], "name": e.get("name") or e[idk], "size": e["size"],
                          "inOllama": e["where"].get("ollama") == "ok", "others": others,
                          "ck": e[idk] if kind == "model" else "gguf:" + e[idk]})
    todo = [x for x in items if not x["others"]]
    with concurrent.futures.ThreadPoolExecutor(4) as ex:
        for x, r in zip(todo, ex.map(lambda x: origin_state(x["ck"]), todo)):
            x["origin"] = r["state"]
    return {"items": items}


FOUND: list = []      # 「更新」を押したときに見つけた、未登録の保管庫
_SKIP_DIRS = {"windows", "program files", "program files (x86)", "programdata", "users", "appdata", "recovery",
              "perflogs", "system volume information", "$recycle.bin", "node_modules", "msocache", "intel", "amd"}


def drive_roots():
    if os.environ.get("LLMVAULT_DISCOVER_ROOTS"):
        return [r for r in os.environ["LLMVAULT_DISCOVER_ROOTS"].split(os.pathsep) if r]
    if os.name != "nt":
        return []
    try:
        import ctypes
        k32 = ctypes.windll.kernel32
        mask = k32.GetLogicalDrives()
        return [f"{chr(65 + i)}:\\" for i in range(26) if mask >> i & 1 and k32.GetDriveTypeW(f"{chr(65 + i)}:\\") in (2, 3)]
    except Exception:
        return []


def discover_vaults():
    """
    「更新」ボタンを押したときだけ動く（自動・定期では動かない。放置中の HDD は起こさない）。
    各ドライブの浅いところ（直下と、その1つ下）だけ見て、保管庫の目印 vault.json を探す。
      ・登録済みの保管庫が見つからない（名前変更・移動された）→ 見つけた場所に自動で直す
      ・未登録の保管庫・モデル置き場 → 「見つかりました」として知らせる（勝手には登録しない）
    """
    regs = {v["id"]: v for v in CFG.get("vaults", [])}
    known = {os.path.normcase(os.path.abspath(v["path"])) for v in regs.values()}
    ignore = {os.path.normcase(p) for p in CFG.get("found_ignore", [])}
    found, moved, seen = [], [], set()
    inside = known | {os.path.normcase(os.path.abspath(ollama_dir()[0] or "/nonexistent"))}

    def look(d):
        vj = d / "vault.json"
        try:
            if vj.is_file():
                info = load_json(vj, {})
                return {"path": str(d), "id": info.get("id"), "label": info.get("label") or d.name, "kind": "vault"}
            if (d / "models" / "manifests").is_dir() and (d / "models" / "blobs").is_dir():
                return {"path": str(d), "id": None, "label": d.name, "kind": "store"}
        except OSError:
            pass
        return None

    def subdirs(p):
        try:
            return [Path(e.path) for e in os.scandir(p) if e.is_dir(follow_symlinks=False)
                    and not e.name.startswith((".", "$")) and e.name.lower() not in _SKIP_DIRS]
        except OSError:
            return []

    # Ollama の置き場が名前変更・移動で見つからないとき、同じドライブの浅いところを探す
    for root in drive_roots():
        for d1 in subdirs(root):
            for d in [d1] + subdirs(d1):
                hit = look(d)
                if not hit:
                    continue
                key = os.path.normcase(os.path.abspath(hit["path"]))
                if key in known or key in seen or any(key.startswith(k + os.sep) for k in inside):
                    continue          # 登録済み・重複・保管庫や Ollama の中にあるものは数えない
                seen.add(key)
                v = regs.get(hit["id"])
                if v and not Path(v["path"]).is_dir():
                    moved.append(f'{v["label"]}：{v["path"]} → {hit["path"]}')
                    v["path"] = hit["path"]
                    known.add(key)
                elif not v and key not in ignore:
                    found.append(hit)
    FOUND[:] = found
    auto_find_ollama()
    if moved:
        log("保管庫の場所を直しました：", " / ".join(moved))
    return moved


def forget_catalog(k):
    if CATALOG.pop(k, None) is not None:
        try:
            save_json(CATALOG_PATH, CATALOG)
        except OSError:
            pass


def ref_of_key(key):
    host, ns, name, tag = key.split("/")
    return {"kind": "model", "host": host, "ns": ns, "name": name, "tag": tag, "key": key}


def ollama_dir():
    if CFG.get("ollama_dir"):
        return CFG["ollama_dir"], "手動で指定"
    return DETECTED


# ─── 使う場所（アプリ）：モデルを実際に読み込むソフト。種類ごとに並べ方が違う ───
APP_TYPES = {
    "lmstudio": {"label": "LM Studio", "accepts": "gguf", "hint": "文章AIを画面で動かすソフト。LM Studio の models フォルダーを選ぶ"},
    "comfyui": {"label": "ComfyUI", "accepts": "image", "hint": "画像AIを動かす定番ソフト。ComfyUI の models フォルダーを選ぶ"},
    "forge": {"label": "Forge / A1111", "accepts": "image", "hint": "画像AIをかんたんな画面で動かすソフト。WebUI の models フォルダーを選ぶ"},
    "folder": {"label": "フォルダー（自由）", "accepts": "all", "hint": "上にないソフト用。種類ごとのフォルダーに分けて置く"},
}
FORGE_DIRS = {"checkpoints": "Stable-diffusion", "loras": "Lora", "vae": "VAE", "embeddings": "../embeddings",
              "controlnet": "ControlNet", "upscale_models": "ESRGAN", "diffusion_models": "Stable-diffusion", "other": "other"}


def app_accepts(loc, fid):
    if loc["kind"] != "app":
        return True
    a = APP_TYPES.get(loc.get("type"), {}).get("accepts")
    return a == "all" or (a == "image") == fid.startswith("image/")


def app_path(loc, fid):
    root, t = Path(loc["path"]), loc.get("type")
    if fid.startswith("image/"):
        _, cat, name = fid.split("/")
        sub = FORGE_DIRS.get(cat, cat) if t == "forge" else cat
        return root.parent / sub[3:] / name if sub.startswith("../") else root / sub / name
    if t == "lmstudio":   # LM Studio は「作者/モデル/ファイル」の並びで読み込む
        return root / "model-holder" / Path(fid).stem / fid
    return root / "gguf" / fid


def scan_app(loc, info):
    """アプリの置き場に、保管しているのと同じファイルがあるか（名前で見る）"""
    out, root, t = {}, Path(loc["path"]), loc.get("type")
    acc = APP_TYPES.get(t, {}).get("accepts")
    def add(fid, f):
        try:
            out[fid] = {"size": f.stat().st_size, "meta": None}
            info["size"] += out[fid]["size"]
        except OSError:
            pass
    if acc in ("image", "all"):
        for cat in IMG_CATS:
            d = app_path(loc, f"image/{cat}/x").parent
            if d.is_dir():
                for f in d.iterdir():
                    if f.is_file() and f.suffix.lower() in IMG_EXT + (".gguf",) and not f.name.endswith(".partial"):
                        add(f"image/{cat}/{f.name}", f)
    if acc in ("gguf", "all"):
        d = root / ("model-holder" if t == "lmstudio" else "gguf")
        if d.is_dir():
            for f in (d.glob("*/*.gguf") if t == "lmstudio" else d.glob("*.gguf")):
                add(f.name, f)
    return out


def get_locations():
    od, src = ollama_dir()
    locs = [{"id": "ollama", "kind": "ollama", "label": "Ollama", "path": od, "source": src, "store": Store(od)}] if CFG.get("ollama_on", True) else []
    for v in CFG.get("vaults", []):
        locs.append({"id": v["id"], "kind": "vault", "label": v["label"], "path": v["path"], "keep": bool(v.get("keep")),
                     "store": Store(Path(v["path"]) / "models")})
    for a in CFG.get("apps", []):
        if a.get("on", True) and a.get("type") in APP_TYPES:
            locs.append({"id": a["id"], "kind": "app", "type": a["type"], "label": a.get("label") or APP_TYPES[a["type"]]["label"],
                         "path": a["path"], "store": None})
    return locs


def loc_required(lid):
    for l in get_locations():
        if l["id"] == lid:
            return l
    raise UserError("保存場所が見つかりません（設定を確認してください）")


def ensure_online(loc):
    if loc["kind"] == "ollama":
        if not loc["path"]:
            raise UserError("Ollama のモデル置き場が分かりません（設定で指定してください）")
        Path(loc["path"]).mkdir(parents=True, exist_ok=True)
    elif not Path(loc["path"]).is_dir():
        raise UserError(f"{loc['label']} が見つかりません（ドライブが外れていませんか？）")


def sweep_scratch(dirs, ctx=None):
    """どの作業も使っていない途中のファイル（一時ファイル・*.partial）を片付ける。
    一時保存先はこのツール専用なので中身をすべて対象に、保管庫などでは *.partial だけを対象にする。
    古い版で始めた未完了の作業（記録が無い）があるときは、続きを壊さないよう何もしない"""
    if JOBS is None:
        return 0
    open_jobs = [j for j in JOBS.snapshot() if j["status"] != "done"]
    if any("scratch" not in j and j["status"] in ("paused", "error", "queued") and j["type"] in ("pull", "url")
           for j in open_jobs):
        return 0
    keep = {p for j in open_jobs for p in j.get("scratch", [])}
    freed = 0
    for d in dirs:
        d = Path(d)
        try:
            if not d.is_dir():
                continue
            tmp_area = d.name == ".llm-vault-tmp"
            for f in (d.iterdir() if tmp_area else d.rglob("*.partial")):
                if f.is_file() and str(f) not in keep and (tmp_area or f.name.endswith(".partial")):
                    if ctx and ctx.job.get("scratch") and str(f) in ctx.job["scratch"]:
                        continue
                    sz = f.stat().st_size
                    f.unlink()
                    freed += sz
            if tmp_area:
                try:
                    d.rmdir()
                except OSError:
                    pass
        except OSError:
            pass
    if freed:
        msg = f"使われていない途中のファイル（{fmt_bytes(freed)}）を片付けました"
        (ctx.log if ctx else log)(msg)
        if not ctx:
            notify_once(msg)
    return freed


def scratch_dirs():
    """途中のファイルが残りうる場所：一時保存先と、つながっている保存先の中のモデル置き場"""
    out = [temp_dir()]
    for l in get_locations():
        if not l.get("path") or not Path(l["path"]).is_dir():
            continue
        if l["kind"] in ("vault", "ollama") and l.get("store"):
            out.append(l["store"].blobs)
        if l["kind"] == "vault":
            out += [gguf_dir(l), Path(l["path"]) / "image"]
        elif l["kind"] == "app":
            out.append(Path(l["path"]))
    return out


def temp_dir(override=None):
    base = override or CFG.get("temp_dir")
    if not base:   # 既定は最初の保管庫。ここではドライブに触らない（画面の更新のたびに HDD を見に行かないため）
        vs = CFG.get("vaults", [])
        base = vs[0]["path"] if vs else ""
    if not base:
        base = str(DATA_DIR)
    return Path(base) / ".llm-vault-tmp"


def meta_path(loc, key):
    return Path(loc["path"]) / "meta" / (safe_name(key) + ".json")


def gguf_dir(loc):
    return Path(loc["path"]) / "gguf"


# ファイル型のモデル：GGUF は gguf\名前、画像モデルは image\種類\名前（ComfyUI と同じ並び）
IMG_CATS = {"checkpoints": "本体", "loras": "LoRA", "vae": "VAE", "embeddings": "埋め込み",
            "controlnet": "ControlNet", "upscale_models": "拡大", "diffusion_models": "本体（GGUF 圧縮版）", "other": "その他"}
IMG_HINT = re.compile(r"(?i)(flux|sdxl|sd3|sd-?1\.?5|stable[-_]?diffusion|illustrious|pony|unet|diffusion|turbo|lightning|hidream|chroma|qwen[-_]?image|z[-_]?image)")
IMG_EXT = (".safetensors", ".ckpt", ".pt", ".pth", ".bin", ".sft")


def safe_fid(s):
    s = (s or "").replace("\\", "/").strip("/")
    if s.startswith("image/"):
        parts = s.split("/")
        if len(parts) != 3 or parts[1] not in IMG_CATS:
            raise UserError("画像モデルの種類が正しくありません")
        return f"image/{parts[1]}/{safe_filename(parts[2])}"
    return safe_filename(s)


def fpath(loc, fid):
    if loc["kind"] == "app":
        return app_path(loc, fid)
    return Path(loc["path"]) / fid if "/" in fid else gguf_dir(loc) / fid


def save_file_meta(loc, fid, meta):
    if loc["kind"] == "vault":      # アプリの置き場には余計なファイルを作らない
        save_json(gguf_meta_path(loc, fid), meta)


def gguf_meta_path(loc, fname):
    return Path(loc["path"]) / "meta" / ((fname if "/" in fname else "gguf/" + fname) + ".json")


def write_meta(loc, key, extra):
    if loc["kind"] != "vault":
        return
    mp = meta_path(loc, key)
    m = load_json(mp, {}) if mp.exists() else {}
    stamp = time.strftime("%Y-%m-%d %H:%M")
    m.setdefault("saved_at", stamp)
    m.update({"key": key, "name": display_name(key), "updated_at": stamp}, **extra)
    save_json(mp, m)


def write_vault_index(loc):
    try:
        root = Path(loc["path"])
        if not root.is_dir():
            return
        st = loc["store"]
        L = ["Model Holder 保管庫 / vault", f"名前 / Name: {loc['label']}", f"更新 / Updated: {time.strftime('%Y-%m-%d %H:%M')}", "",
             "■ Ollama 形式のモデル（models フォルダー） / Ollama-format models (models folder)"]
        for k, m in sorted(st.manifests().items()):
            size = sum(s for _, s in manifest_blobs(m)) if m else 0
            L.append(f"  {display_name(k)}    {fmt_bytes(size)}")
        L += ["", "■ GGUF ファイル（gguf フォルダー） / GGUF files (gguf folder)"]
        gd = gguf_dir(loc)
        if gd.is_dir():
            for f in sorted(gd.iterdir()):
                if f.is_file() and not f.name.endswith((".partial", ".tmp")):
                    L.append(f"  {f.name}    {fmt_bytes(f.stat().st_size)}")
        L += ["", "■ 画像モデル（image フォルダー。ComfyUI の models と同じ並び） / Image models (image folder, ComfyUI layout)"]
        for cat in IMG_CATS:
            cd = Path(loc["path"]) / "image" / cat
            if cd.is_dir():
                for f in sorted(cd.iterdir()):
                    if f.is_file() and not f.name.endswith((".partial", ".tmp")):
                        L.append(f"  {cat}/{f.name}    {fmt_bytes(f.stat().st_size)}")
        L += ["", "■ Ollama で使うには",
              "  models フォルダーの中身（manifests と blobs）を、Ollama のモデル置き場へ",
              "  フォルダーごとコピーして統合すれば使えます。",
              "  （Model Holder の「Ollamaへ戻す」でも同じことができます）",
              "", "■ To use with Ollama",
              "  Copy the contents of the models folder (manifests and blobs) into Ollama's",
              "  model folder, merging the folders. (\"To Ollama\" in Model Holder does the same.)"]
        atomic_write_bytes(root / "一覧.txt", "\r\n".join(L).encode("utf-8-sig"))
    except OSError:
        pass


# ───────────────────────── 在庫の一覧 ─────────────────────────
_INV = {"t": 0, "data": None}
_INV_LOCK = threading.Lock()


_MEDIA = {"t": 0, "map": {}, "busy": False}


def seek_penalty(letter):
    """ドライブに「シーク待ち」があるか（あり＝HDD、なし＝SSD）。分からなければ None"""
    try:
        import ctypes
        from ctypes import wintypes
        k32 = ctypes.WinDLL("kernel32", use_last_error=True)
        k32.CreateFileW.restype = wintypes.HANDLE
        k32.CreateFileW.argtypes = [wintypes.LPCWSTR, wintypes.DWORD, wintypes.DWORD, ctypes.c_void_p,
                                    wintypes.DWORD, wintypes.DWORD, wintypes.HANDLE]
        h = k32.CreateFileW(f"\\\\.\\{letter}:", 0, 3, None, 3, 0, None)
        if not h or h == wintypes.HANDLE(-1).value:
            return None

        class Query(ctypes.Structure):
            _fields_ = [("PropertyId", ctypes.c_int), ("QueryType", ctypes.c_int), ("Extra", ctypes.c_ubyte * 4)]

        class Desc(ctypes.Structure):
            _fields_ = [("Version", wintypes.DWORD), ("Size", wintypes.DWORD), ("Incurs", ctypes.c_ubyte)]

        q, d, ret = Query(7, 0), Desc(), wintypes.DWORD()
        ok = k32.DeviceIoControl(h, 0x2D1400, ctypes.byref(q), ctypes.sizeof(q), ctypes.byref(d), ctypes.sizeof(d),
                                 ctypes.byref(ret), None)
        k32.CloseHandle(h)
        return bool(d.Incurs) if ok and d.Size >= 9 else None
    except Exception:
        return None


PS_DISKS = r"""
[Console]::OutputEncoding=[Text.Encoding]::UTF8
$ErrorActionPreference='SilentlyContinue'
$pd=@{}
Get-PhysicalDisk | ForEach-Object { $pd[[string]$_.DeviceId]=$_ }
Get-Partition | Where-Object DriveLetter | ForEach-Object {
  $d=$pd[[string]$_.DiskNumber]
  [pscustomobject]@{L=[string]$_.DriveLetter;M=[string]$d.MediaType;B=[string]$d.BusType;N=[string]$d.FriendlyName;R=[int64]$d.SpindleSpeed}
} | ConvertTo-Json -Compress
"""


def _probe_media():
    """各ドライブが HDD か SSD かを調べる（起動時と更新ボタンのときだけ・裏で）"""
    out = {}
    try:   # ① Windows のデフラグと同じ判定（シーク待ちの有無）。PowerShell が使えなくても動く
        import ctypes
        k32 = ctypes.windll.kernel32
        mask = k32.GetLogicalDrives()
        for i in range(26):
            if mask >> i & 1:
                letter = chr(65 + i)
                if k32.GetDriveTypeW(f"{letter}:\\") in (2, 3):      # 内蔵・外付けだけ（ネットワーク・DVDは見ない）
                    sp = seek_penalty(letter)
                    out[letter] = {"kind": ("hdd" if sp else "ssd") if sp is not None else "", "bus": "", "name": "", "rpm": 0}
    except Exception:
        pass
    try:   # ② 型番・接続方式・回転数（補足）
        import base64
        enc = base64.b64encode(PS_DISKS.encode("utf-16-le")).decode()
        r = subprocess.run(["powershell", "-NoProfile", "-NonInteractive", "-EncodedCommand", enc], capture_output=True,
                           timeout=40, creationflags=getattr(subprocess, "CREATE_NO_WINDOW", 0))
        data = json.loads(r.stdout.decode("utf-8-sig", "replace").strip() or "[]")
    except Exception as e:
        log("ドライブ情報の取得に失敗:", e)
        data = []
    for d in data if isinstance(data, list) else [data]:
        letter = (d.get("L") or "").upper()[:1]
        if not letter:
            continue
        e = out.setdefault(letter, {"kind": "", "bus": "", "name": "", "rpm": 0})
        m, rpm = (d.get("M") or "").upper(), int(d.get("R") or 0)
        e["bus"] = d.get("B") or ""
        e["name"] = re.sub(r"\s*(SCSI Disk Device|USB Device|ATA Device)$", "", (d.get("N") or "").strip())
        if not e["kind"]:
            e["kind"] = "ssd" if m == "SSD" or e["bus"] == "NVMe" else "hdd" if m == "HDD" or 0 < rpm < 100000 else ""
        if e["kind"] == "hdd" and 0 < rpm < 100000:
            e["rpm"] = rpm
    _MEDIA.update(map=out, t=now(), busy=False)
    _STALE["merge"] = True          # 表示だけ作り直す（ドライブは読みに行かない）
    log("ドライブの種類:", "  ".join(f"{k}:{(v['kind'] or '?').upper()}" for k, v in sorted(out.items())) or "取得できませんでした")


def media_of(path, refresh=False):
    if os.name != "nt" or not path:
        return None
    if (refresh or not _MEDIA["t"]) and not _MEDIA["busy"]:   # 起動時と「更新」ボタンのときだけ
        _MEDIA["busy"] = True
        threading.Thread(target=_probe_media, daemon=True).start()
    letter = Path(path).drive[:1].upper()
    m = dict(_MEDIA["map"].get(letter) or {"kind": "", "bus": "", "name": "", "rpm": 0})
    ov = (CFG.get("media_override") or {}).get(letter)
    m["letter"], m["auto"] = letter, m["kind"]
    if ov in ("hdd", "ssd"):          # USB スタンド経由などで判別できないときは、手動の指定を使う
        m["kind"], m["manual"] = ov, True
    return m


def scan_location(loc):
    """1か所ぶんの中身を調べる（ここだけがドライブを読みに行く）"""
    online = bool(loc["path"]) and Path(loc["path"]).is_dir()
    info = {k: loc[k] for k in ("id", "kind", "label", "path")}
    info["keep"], info["type"] = loc.get("keep", False), loc.get("type")
    info.update(online=online, disk=disk_info(loc["path"]) if loc["path"] else None, media=media_of(loc["path"]),
                source=loc.get("source"), models=0, size=0)
    models, ggufs = {}, {}
    if online and loc["kind"] == "app":
        return {"info": info, "models": models, "ggufs": scan_app(loc, info)}
    if online:
        st, seen = loc["store"], set()
        for key, m in st.manifests().items():
            bl = manifest_blobs(m) if m else []
            meta = None
            if loc["kind"] == "vault" and meta_path(loc, key).exists():
                meta = load_json(meta_path(loc, key), None)
            models[key] = {"status": "broken" if m is None else ("ok" if all(st.has_blob(d, s) for d, s in bl) else "partial"),
                           "size": sum(s for _, s in bl), "main": main_digest(m), "meta": meta}
            info["models"] += 1
            for d, s in bl:
                if d not in seen:
                    seen.add(d)
                    info["size"] += s
        if loc["kind"] == "vault" and gguf_dir(loc).is_dir():
            for f in sorted(gguf_dir(loc).iterdir()):
                if f.is_file() and not f.name.endswith((".partial", ".tmp")):
                    size = f.stat().st_size
                    ggufs[f.name] = {"size": size, "meta": load_json(gguf_meta_path(loc, f.name), None)}
                    info["size"] += size
        if loc["kind"] == "vault" and (Path(loc["path"]) / "image").is_dir():
            for cat in IMG_CATS:
                cd = Path(loc["path"]) / "image" / cat
                if not cd.is_dir():
                    continue
                for f in sorted(cd.iterdir()):
                    if f.is_file() and not f.name.endswith((".partial", ".tmp")):
                        fid, size = f"image/{cat}/{f.name}", f.stat().st_size
                        ggufs[fid] = {"size": size, "meta": load_json(gguf_meta_path(loc, fid), None)}
                        info["size"] += size
    return {"info": info, "models": models, "ggufs": ggufs}


_SCANS = {}            # 場所ごとの調べた結果（HDD はここから返して、起こさない）
_STALE = {"all": True}


def invalidate_inventory():
    _STALE["all"] = True


def inventory(force=False, look=False):
    """
    ドライブを読みに行くのは「起動時・作業の後・設定変更・更新ボタン」のときだけ。
    look=True（画面でホーム・モデルを開いたとき）は、SSD の場所だけ見直す（30秒以内なら省略）。
    時間おきに読みに行くことはしない。HDD は自動では一切読みに行かないので、スリープを妨げない。
    """
    with _INV_LOCK:
        stale = force or _STALE["all"]
        changed = stale
        locs_def = get_locations()
        for loc in locs_def:
            c = _SCANS.get(loc["id"])
            ssd = (media_of(loc["path"]) or {}).get("kind") == "ssd"
            if stale or not c or c["path"] != loc["path"] or c["label"] != loc["label"] or (look and ssd and now() - c["t"] > 30):
                _SCANS[loc["id"]] = {"t": now(), "path": loc["path"], "label": loc["label"], "data": scan_location(loc)}
                changed = True
        tmp = temp_dir()
        c = _SCANS.get("temp")
        if stale or not c or c["path"] != str(tmp):
            _SCANS["temp"] = {"t": now(), "path": str(tmp), "label": "", "data": {
                "id": "temp", "kind": "temp", "label": "一時保存先", "path": str(tmp.parent), "media": media_of(str(tmp)),
                "online": existing_ancestor(tmp) is not None, "disk": disk_info(tmp), "models": 0, "size": 0,
                "source": "手動で指定" if CFG.get("temp_dir") else "自動（最初の保管庫）"}}
            changed = True
        _STALE["all"] = False
        if not changed and not _STALE.pop("merge", False) and _INV["data"]:
            return _INV["data"]
        locs, models, ggufs = [], {}, {}
        for loc in locs_def:
            sc = _SCANS[loc["id"]]["data"]
            info = dict(sc["info"], label=loc["label"], keep=loc.get("keep", False))
            info["media"] = media_of(loc["path"]) or info.get("media")
            locs.append(info)
            sm, sg = shelf_view(loc["id"], sc, loc.get("keep")) if loc["kind"] == "vault" else (sc["models"], sc["ggufs"])
            for key, x in sm.items():
                e = models.setdefault(key, {"key": key, "name": display_name(key), "size": 0, "where": {}, "meta": None})
                e["size"] = e["size"] or x["size"]
                e["main"] = e.get("main") or x["main"]
                e["meta"] = e["meta"] or x["meta"]
                e["where"][loc["id"]] = x["status"]
            for fn, x in sg.items():
                g = ggufs.setdefault(fn, {"file": fn, "size": x["size"], "where": {}, "meta": None})
                g["where"][loc["id"]] = "ok" if info.get("online") else "away"
                g["meta"] = g["meta"] or x["meta"]
        groups = {}
        for e in models.values():
            if e.get("main"):
                groups.setdefault(e["main"], []).append(e["name"])
        for e in models.values():
            e["same"] = [n for n in groups.get(e.get("main"), []) if n != e["name"]]
        locs.append(dict(_SCANS["temp"]["data"], media=media_of(str(tmp)) or _SCANS["temp"]["data"].get("media")))
        update_catalog(models.values(), ggufs.values(), [l["id"] for l in locs if l["kind"] == "vault"])
        offline = [l["label"] for l in locs if l.get("kind") == "vault" and not l.get("online")]
        lost = [dict(v, key=k) for k, v in CATALOG.items()
                if (k not in models if v.get("kind") == "model" else k[5:] not in ggufs)
                and not (v.get("kind") == "model" and not CFG.get("ollama_on", True) and not v.get("vaulted"))]   # Ollama をオフにしただけで「消えた」にしない
        data = {"locations": locs,
                "models": sorted(models.values(), key=lambda x: x["name"].lower()),
                "ggufs": sorted(ggufs.values(), key=lambda x: x["file"].lower()),
                "lost": sorted(lost, key=lambda x: x["name"].lower()), "offline": offline}
        _INV.update(t=now(), data=data)
        return data


# ───────────────────────── 容量チェック ─────────────────────────
def plan_rows(items):
    """items: [(表示名, パス, 必要バイト)] → 同じドライブはまとめて判定"""
    groups = {}
    for label, path, need in items:
        dev = device_of(path)
        g = groups.setdefault(dev if dev is not None else f"?{path}", {"labels": [], "need": 0, "path": path})
        if label not in g["labels"]:
            g["labels"].append(label)
        g["need"] += need
    rows = []
    for g in groups.values():
        di = disk_info(g["path"])
        if not di:
            rows.append({"label": " ／ ".join(g["labels"]), "need": g["need"], "free": 0, "total": 0,
                         "ok": False, "note": "見つかりません"})
            continue
        ok = g["need"] == 0 or g["need"] <= di["free"] - SAFETY_MARGIN
        rows.append({"label": " ／ ".join(g["labels"]), "need": g["need"], "free": di["free"],
                     "total": di["total"], "ok": ok, "note": "" if ok else "空きが足りません"})
    return rows


def check_capacity(items):
    for r in plan_rows(items):
        if not r["ok"]:
            raise UserError(f"{r['label']} の空き容量が足りません（必要 {fmt_bytes(r['need'])}・空き {fmt_bytes(r['free'])}・"
                            f"予備に {fmt_bytes(SAFETY_MARGIN)} 残します）")


# ───────────────────────── 転送（再開・照合つき） ─────────────────────────
def _hash_file(path, h, ctx, upto):
    done = 0
    with open(path, "rb") as f:
        while done < upto:
            ctx.check()
            b = f.read(min(CHUNK, upto - done))
            if not b:
                break
            h.update(b)
            done += len(b)
            ctx.progress(len(b))
    return done


def copy_verified(src, dst, digest, size, ctx, label=""):
    """ハッシュで照合しながらコピー。途中のファイルがあれば続きから"""
    src, dst = Path(src), Path(dst)
    dst.parent.mkdir(parents=True, exist_ok=True)
    part = dst.with_name(dst.name + ".partial")
    ctx.scratch(part)
    h, done = hashlib.sha256(), 0
    if part.exists():
        psize = part.stat().st_size
        if 0 < psize <= size:
            ctx.phase(f"途中のファイルを確認中 {label}", False)
            done = _hash_file(part, h, ctx, psize)
        else:
            part.unlink()
    ctx.phase(f"コピー中 {label}", False)
    with open(src, "rb") as fs, open(part, "r+b" if part.exists() else "wb") as fd:
        fd.truncate(done)
        fd.seek(done)
        fs.seek(done)
        while True:
            ctx.check()
            b = fs.read(CHUNK)
            if not b:
                break
            fd.write(b)
            h.update(b)
            done += len(b)
            ctx.progress(len(b))
        fd.flush()
        os.fsync(fd.fileno())
    got = "sha256:" + h.hexdigest()
    if done != size or (digest and got != digest):
        part.unlink(missing_ok=True)
        raise UserError(f"照合に失敗しました {label}。コピー元のファイルが壊れている可能性があります")
    os.replace(part, dst)
    return got


def download_verified(url, dst, digest, size, ctx, label=""):
    """途切れても続きから取り直すダウンロード（最大8回再試行）"""
    dst = Path(dst)
    dst.parent.mkdir(parents=True, exist_ok=True)
    part = dst.with_name(dst.name + ".partial")
    ctx.scratch(part)
    h, done = hashlib.sha256(), 0
    # 前回ダウンロードし終えて、置く前に止まった一時ファイルがあれば、照合して使い回す（取り直さない）
    if dst.exists() and not part.exists() and (not size or dst.stat().st_size == size):
        ctx.phase(f"前回のダウンロードを確認中 {label}", False)
        hh = hashlib.sha256()
        _hash_file(dst, hh, ctx, dst.stat().st_size)
        got = "sha256:" + hh.hexdigest()
        if not digest or got == digest:
            ctx.log(f"前回ダウンロードしたファイルを使います {label}")
            return got
        ctx.progress(-dst.stat().st_size)
        dst.unlink(missing_ok=True)
    if part.exists():
        psize = part.stat().st_size
        if size and psize > size:
            part.unlink()
        elif psize:
            ctx.phase(f"途中のファイルを確認中 {label}", False)
            done = _hash_file(part, h, ctx, psize)
    attempt, err = 0, None
    while True:
        ctx.check()
        if size and done >= size:
            break
        headers = {"Range": f"bytes={done}-"} if done else {}
        try:
            with http_open(url, headers, timeout=60, auth=hf_auth(url)) as r:
                if done and r.status != 206:
                    ctx.log("配布元が途中再開に対応していないため、最初から取り直します")
                    ctx.progress(-done)
                    h, done = hashlib.sha256(), 0
                if not size:
                    cr = r.headers.get("Content-Range")
                    if cr and "/" in cr and cr.rsplit("/", 1)[1].isdigit():
                        size = int(cr.rsplit("/", 1)[1])
                    elif r.headers.get("Content-Length", "").isdigit() and not done:
                        size = int(r.headers["Content-Length"])
                    if size:
                        ctx.add_total(size - done)
                ctx.phase(f"ダウンロード中 {label}", False)
                with open(part, "r+b" if part.exists() else "wb") as fd:
                    fd.truncate(done)
                    fd.seek(done)
                    while True:
                        ctx.check()
                        b = r.read(1024 * 1024)
                        if not b:
                            break
                        fd.write(b)
                        h.update(b)
                        done += len(b)
                        ctx.progress(len(b))
                    fd.flush()
                    os.fsync(fd.fileno())
            if size and done < size:
                raise ConnectionError("接続が途中で切れました")
            break
        except Cancelled:
            raise
        except urllib.error.HTTPError as e:
            if e.code == 416 and size and done >= size:
                break
            if e.code in (401, 403, 404):
                raise UserError(f"ダウンロードできません（HTTP {e.code}）{label}")
            err = f"HTTP {e.code}"
        except (OSError, urllib.error.URLError, http.client.HTTPException, ConnectionError) as e:
            err = getattr(e, "reason", None) or e
        attempt += 1
        if attempt > 8:
            raise UserError(f"ダウンロードに失敗しました（{err}）。あとで「再開」すると続きから取り直します")
        wait = min(60, 2 ** attempt)
        ctx.log(f"通信エラー（{err}）。{wait}秒後に続きから再試行 {attempt}/8")
        try:  # 照合済みの位置まで戻す
            with open(part, "r+b") as fd:
                fd.truncate(done)
        except OSError:
            pass
        for _ in range(wait * 4):
            ctx.check()
            time.sleep(0.25)
    got = "sha256:" + h.hexdigest()
    if (size and done != size) or (digest and got != digest):
        part.unlink(missing_ok=True)
        raise UserError(f"照合に失敗しました {label}。もう一度「再開」してください")
    os.replace(part, dst)
    return got


def place_from_temp(tf, digest, size, targets_paths, ctx, label):
    """一時ファイルを各保存先へ。同じドライブの保存先には「移動」で一瞬で置く"""
    tdev = device_of(tf)
    same = [p for p in targets_paths if device_of(p) == tdev]
    last_same = same[-1] if same else None
    for p in targets_paths:
        if p is last_same:
            continue
        copy_verified(tf, p, digest, size, ctx, label)
    if last_same is not None:
        Path(last_same).parent.mkdir(parents=True, exist_ok=True)
        os.replace(tf, last_same)
    else:
        Path(tf).unlink(missing_ok=True)


def copies_after_download(targets_paths, tmp):
    tdev = device_of(tmp)
    return len(targets_paths) - (1 if any(device_of(p) == tdev for p in targets_paths) else 0)


# ───────────────────────── 削除 ─────────────────────────
def delete_model(ctx, loc, key):
    st = loc["store"]
    if not st.man_path(key).exists():
        return
    if loc["kind"] == "ollama":
        name = display_name(key)
        try:
            body = json.dumps({"model": name, "name": name}).encode()
            with http_open(CFG["ollama_api"].rstrip("/") + "/api/delete", {"Content-Type": "application/json"},
                           method="DELETE", timeout=60, data=body):
                pass
            if not st.man_path(key).exists():
                ctx.log("Ollama の機能で削除しました")
                return
        except Exception as e:
            ctx.log(f"Ollama 経由で削除できなかったため、直接削除します（{e}）")
    mans = st.manifests()
    if any(v is None for k, v in mans.items() if k != key):
        raise UserError("読めない管理ファイルがあるため、安全のため削除を中止しました")
    m = mans.get(key)
    blobs = manifest_blobs(m) if m else []
    refs = set()
    for k, v in mans.items():
        if k != key and v:
            refs.update(d for d, _ in manifest_blobs(v))
    st.remove_manifest(key)
    failed = 0
    for d, _ in blobs:
        if d in refs:
            continue
        try:
            st.blob_path(d).unlink(missing_ok=True)
        except OSError:
            failed += 1
    if failed:
        ctx.log(f"使用中などで消せなかったファイルが {failed} 個あります（Ollama を止めてから同じ削除をもう一度）")
    if loc["kind"] == "vault":
        meta_path(loc, key).unlink(missing_ok=True)
    ctx.log(f"{loc['label']} から削除しました")


# ───────────────────────── 作業（ジョブ） ─────────────────────────
class Ctx:
    def __init__(self, mgr, job, flag):
        self.mgr, self.job, self.flag = mgr, job, flag
        self._samples, self._last_save = [], 0

    def check(self):
        if self.flag.is_set():
            raise Cancelled()

    def scratch(self, path):
        """作業の途中で残りうるファイル（一時ファイル・書きかけ）を覚えておく。取りやめ・完了のときに片付ける"""
        p = str(path)
        sc = self.job.setdefault("scratch", [])
        if p not in sc:
            sc.append(p)

    def log(self, text):
        self.job["log"] = (self.job["log"] + [time.strftime("%H:%M:%S ") + text])[-80:]

    def phase(self, text, logit=True):
        self.job["phase"] = text
        if logit:
            self.log(text)

    def add_total(self, n):
        self.job["total"] += max(0, n)

    def progress(self, n):
        j = self.job
        j["done"] = max(0, j["done"] + n)
        t = now()
        self._samples.append((t, j["done"]))
        while len(self._samples) > 2 and t - self._samples[0][0] > 5:
            self._samples.pop(0)
        t0, d0 = self._samples[0]
        if t - t0 > 0.5:
            j["speed"] = max(0, (j["done"] - d0) / (t - t0))
        if t - self._last_save > 15:
            self._last_save = t
            self.mgr.save()


def lab(loc):
    return loc["label"]


def run_copy(ctx, p):
    key = need_key(p.get("key"))
    src = loc_required(p.get("src"))
    targets = [loc_required(t) for t in p.get("targets", []) if t != src["id"]]
    if not targets:
        raise UserError("保存先を選んでください")
    ensure_online(src)
    for t in targets:
        ensure_online(t)
    ctx.phase("確認中")
    sst = src["store"]
    try:
        raw = sst.read_manifest_raw(key)
    except FileNotFoundError:
        raise UserError(f"{src['label']} にこのモデルがありません")
    blobs = manifest_blobs(json.loads(raw))
    if not all(sst.has_blob(d, s) for d, s in blobs):
        raise UserError(f"{src['label']} のモデルが不完全です（別の場所から復元してください）")
    plan = [(t, [(d, s) for d, s in blobs if not t["store"].has_blob(d, s)]) for t in targets]
    check_capacity([(lab(t), t["path"], sum(s for _, s in need)) for t, need in plan])
    for _, need in plan:
        ctx.add_total(sum(s for _, s in need))
    for t, need in plan:
        for i, (d, s) in enumerate(need, 1):
            copy_verified(sst.blob_path(d), t["store"].blob_path(d), d, s, ctx, f"→ {lab(t)}（{i}/{len(need)}）")
        t["store"].write_manifest(key, raw)
        write_meta(t, key, {"copied_from": src["label"]} if src["kind"] == "vault" else {"archived_from": "Ollama"})
        ctx.log(f"{lab(t)} に保存しました")
    if p.get("mode") == "move":
        ctx.phase("保存先を最終確認中")
        for t in targets:
            if not (t["store"].man_path(key).exists() and all(t["store"].has_blob(d, s) for d, s in blobs)):
                raise UserError("最終確認に失敗したため、元は削除していません")
        delete_model(ctx, src, key)


def run_pull(ctx, p):
    ref = parse_model_ref(p.get("ref") or "")
    if ref["kind"] != "model":
        raise UserError("モデル名にタグが必要です")
    key = ref["key"]
    targets = [loc_required(t) for t in p.get("targets", [])]
    if not targets:
        raise UserError("保存先を選んでください")
    for t in targets:
        ensure_online(t)
    tmp = temp_dir(p.get("temp"))
    sweep_scratch([tmp], ctx)
    ctx.phase("配布元から情報を取得中")
    raw, m = fetch_manifest(ref, use_cache=False)
    blobs = manifest_blobs(m)
    work, cap, max_dl = [], [], 0
    sources = [l for l in get_locations() if l["path"] and Path(l["path"]).is_dir()]
    for d, s in blobs:
        need = [t for t in targets if not t["store"].has_blob(d, s)]
        if not need:
            continue
        local = next((l for l in sources if l["store"].has_blob(d, s)), None)
        paths = [t["store"].blob_path(d) for t in need]
        if local:
            work.append(("local", d, s, need, local))
            ctx.add_total(s * len(need))
        else:
            work.append(("dl", d, s, need, None))
            ctx.add_total(s + s * copies_after_download(paths, tmp))
            max_dl = max(max_dl, s)
        cap += [(lab(t), t["path"], s) for t in need]
    cap.append(("一時保存先", str(tmp), max_dl))
    check_capacity(cap)
    for i, (kind, d, s, need, local) in enumerate(work, 1):
        step = f"（{i}/{len(work)}）"
        if kind == "local":
            for t in need:
                copy_verified(local["store"].blob_path(d), t["store"].blob_path(d), d, s, ctx, f"{step} {lab(local)}→{lab(t)}")
        else:
            tf = tmp / d.replace(":", "-")
            ctx.scratch(tf)
            download_verified(blob_url(ref, d), tf, d, s, ctx, step)
            place_from_temp(tf, d, s, [t["store"].blob_path(d) for t in need], ctx, step)
    for t in targets:
        t["store"].write_manifest(key, raw)
        write_meta(t, key, {"origin": f"{registry_base(ref['host'])}/{ref['ns']}/{ref['name']}:{ref['tag']}",
                            "downloaded_at": time.strftime("%Y-%m-%d %H:%M")})
        ctx.log(f"{lab(t)} に保存しました")
    try:
        tmp.rmdir()
    except OSError:
        pass


def run_url(ctx, p):
    url, size = p.get("url"), int(p.get("size") or 0)
    area = p.get("area") or ""
    fname = safe_fid(f"{area}/{safe_filename(p.get('filename') or '')}" if area else (p.get("filename") or ""))
    want = (p.get("sha256") or "").lower().replace("sha256:", "")
    if not re.match(r"(?i)^https?://", url or ""):
        raise UserError("URL が正しくありません")
    targets = [loc_required(t) for t in p.get("targets", [])]
    targets = [t for t in targets if t["kind"] == "vault" or (t["kind"] == "app" and app_accepts(t, fname))]
    if not targets:
        raise UserError("保存先の保管庫を選んでください")
    for t in targets:
        ensure_online(t)
    tmp = temp_dir(p.get("temp"))
    sweep_scratch([tmp], ctx)
    todo = [t for t in targets if not (fpath(t, fname)).exists()]
    if not todo:
        ctx.log("すべての保存先に保存済みです")
        return
    paths = [fpath(t, fname) for t in todo]
    check_capacity([(lab(t), t["path"], size) for t in todo] + [("一時保存先", str(tmp), size)])
    ctx.add_total(size + size * copies_after_download(paths, tmp))
    tf = tmp / ("url-" + hashlib.sha1(url.encode()).hexdigest()[:8] + "-" + safe_name(fname.replace("/", "_")))
    ctx.scratch(tf)
    digest = download_verified(url, tf, None, 0 if p.get("approx") else size, ctx, fname.rsplit("/", 1)[-1])
    if want and digest != "sha256:" + want:
        Path(tf).unlink(missing_ok=True)
        raise UserError("ダウンロードしたファイルが配布元のハッシュと一致しません（壊れているか、差し替えられています）")
    if want:
        ctx.log("配布元が公開しているハッシュと一致しました")
    size = Path(tf).stat().st_size
    place_from_temp(tf, digest, size, paths, ctx, fname)
    for t in todo:
        save_file_meta(t, fname, {"file": fname, "sha256": digest, "size": size, "url": url,
                                             **{k: p[k] for k in ("page", "base", "title") if p.get(k)},
                                             "downloaded_at": time.strftime("%Y-%m-%d %H:%M")})
        ctx.log(f"{lab(t)} に保存しました")
    try:
        tmp.rmdir()
    except OSError:
        pass


def gguf_digest(loc, fname, ctx):
    meta = load_json(gguf_meta_path(loc, fname), {}) if loc["kind"] == "vault" else {}
    if meta.get("sha256"):
        return meta["sha256"], meta
    f = fpath(loc, fname)
    ctx.phase(f"ハッシュを計算中 {fname}")
    h = hashlib.sha256()
    ctx.add_total(f.stat().st_size)
    _hash_file(f, h, ctx, f.stat().st_size)
    meta.update(file=fname, sha256="sha256:" + h.hexdigest(), size=f.stat().st_size)
    save_file_meta(loc, fname, meta)
    return meta["sha256"], meta


def run_gguf_copy(ctx, p):
    fname = safe_fid(p.get("file") or "")
    src = loc_required(p.get("src"))
    targets = [loc_required(t) for t in p.get("targets", []) if t != src["id"]]
    targets = [t for t in targets if app_accepts(t, fname)]
    for t in [src] + targets:
        ensure_online(t)
    f = fpath(src, fname)
    if not f.is_file():
        raise UserError("コピー元にファイルがありません")
    size = f.stat().st_size
    digest, meta = gguf_digest(src, fname, ctx)
    todo = [t for t in targets if not (fpath(t, fname)).exists()]
    check_capacity([(lab(t), t["path"], size) for t in todo])
    ctx.add_total(size * len(todo))
    for t in todo:
        copy_verified(f, fpath(t, fname), digest, size, ctx, f"→ {lab(t)}")
        save_file_meta(t, fname, {**meta, "copied_from": src["label"]})
        ctx.log(f"{lab(t)} に保存しました")


def run_export(ctx, p):
    key = need_key(p.get("key"))
    src = loc_required(p.get("src"))
    ensure_online(src)
    dest = Path(p.get("dest") or "")
    if not str(dest):
        raise UserError("書き出し先を選んでください")
    base = dest / safe_name(display_name(key))
    st = Store(base / "models")
    raw = src["store"].read_manifest_raw(key)
    blobs = manifest_blobs(json.loads(raw))
    need = [(d, s) for d, s in blobs if not st.has_blob(d, s)]
    check_capacity([("書き出し先", str(dest), sum(s for _, s in need))])
    ctx.add_total(sum(s for _, s in need))
    for i, (d, s) in enumerate(need, 1):
        copy_verified(src["store"].blob_path(d), st.blob_path(d), d, s, ctx, f"（{i}/{len(need)}）")
    st.write_manifest(key, raw)
    atomic_write_bytes(base / "使い方.txt", "\r\n".join([
        f"モデル: {display_name(key)}", f"書き出し: {time.strftime('%Y-%m-%d %H:%M')}", "",
        "このフォルダーの models の中身（manifests と blobs）を、",
        "Ollama のモデル置き場（例: C:\\Users\\<名前>\\.ollama\\models）へ",
        "フォルダーごとコピーして統合すると、Ollama で使えます。",
        "", "Copy the contents of this folder's models (manifests and blobs) into Ollama's",
        "model folder (e.g. C:\\Users\\<name>\\.ollama\\models), merging the folders, to use it in Ollama.",
    ]).encode("utf-8-sig"))
    ctx.log(f"書き出しました：{base}")


def run_verify(ctx, p):
    loc = loc_required(p.get("loc"))
    ensure_online(loc)
    if p.get("file"):
        fname = safe_fid(p["file"])
        f = fpath(loc, fname)
        meta = load_json(gguf_meta_path(loc, fname), {})
        if not meta.get("sha256"):
            gguf_digest(loc, fname, ctx)
            ctx.log("基準のハッシュがなかったので、今回の値を記録しました")
            return
        h = hashlib.sha256()
        ctx.add_total(f.stat().st_size)
        ctx.phase(f"検証中 {fname}")
        _hash_file(f, h, ctx, f.stat().st_size)
        if "sha256:" + h.hexdigest() != meta["sha256"]:
            raise UserError("ファイルが壊れています。別の保管庫から複製し直してください")
        ctx.log("問題ありませんでした")
        return
    key = need_key(p.get("key"))
    st = loc["store"]
    blobs = manifest_blobs(json.loads(st.read_manifest_raw(key)))
    ctx.add_total(sum(s for d, s in blobs if st.blob_path(d).exists()))
    bad = []
    for i, (d, s) in enumerate(blobs, 1):
        ctx.phase(f"検証中（{i}/{len(blobs)}）", False)
        f = st.blob_path(d)
        if not f.exists() or f.stat().st_size != s:
            bad.append((d, s))
            continue
        h = hashlib.sha256()
        _hash_file(f, h, ctx, s)
        if "sha256:" + h.hexdigest() != d:
            bad.append((d, s))
    if not bad:
        ctx.log("問題ありませんでした")
        return
    ctx.log(f"壊れた・足りないファイルが {len(bad)} 個。ほかの場所から修復を試みます")
    others = [l for l in get_locations() if l["id"] != loc["id"] and l["path"] and Path(l["path"]).is_dir()]
    fixed = 0
    for d, s in bad:
        good = next((o for o in others if o["store"].has_blob(d, s)), None)
        if not good:
            continue
        st.blob_path(d).unlink(missing_ok=True)
        ctx.add_total(s)
        try:
            copy_verified(good["store"].blob_path(d), st.blob_path(d), d, s, ctx, f"修復 {lab(good)}→{lab(loc)}")
            fixed += 1
        except UserError as e:
            ctx.log(str(e))
    left = [(d, s) for d, s in bad if not st.has_blob(d, s)]
    if left:
        ctx.log(f"手元に正常なコピーがない {len(left)} 個を、配布元から取り直します")
        ref, tmp = ref_of_key(key), temp_dir()
        for d, s in left:
            st.blob_path(d).unlink(missing_ok=True)
            ctx.add_total(s * 2)
            try:
                tf = tmp / d.replace(":", "-")
                download_verified(blob_url(ref, d), tf, d, s, ctx, "（配布元から）")
                place_from_temp(tf, d, s, [st.blob_path(d)], ctx, "")
                fixed += 1
            except UserError as e:
                ctx.log(str(e))
    if fixed < len(bad):
        raise UserError(f"{len(bad) - fixed} 個のファイルを修復できませんでした（手元にも配布元にも正常なものがありません）")
    ctx.log(f"{fixed} 個を修復しました")


def run_delete(ctx, p):
    loc = loc_required(p.get("loc"))
    ensure_online(loc)
    if p.get("file"):
        fname = safe_fid(p["file"])
        (fpath(loc, fname)).unlink(missing_ok=True)
        gguf_meta_path(loc, fname).unlink(missing_ok=True)
        ctx.log(f"{lab(loc)} から削除しました")
        if not any(l["kind"] == "vault" and (fpath(l, fname)).exists() for l in get_locations()):
            forget_catalog("gguf:" + fname)
        return
    key = need_key(p.get("key"))
    delete_model(ctx, loc, key)
    if not any(l["path"] and l["store"].man_path(key).exists() for l in get_locations()):
        forget_catalog(key)   # 自分で全部消したものは「消えたモデル」に出さない


def run_relocate(ctx, p):
    """Ollama の置き場を新しい場所へ移す（コピー → 照合 → Windows の設定を書き換え）。元はまだ消さない"""
    src = loc_required("ollama")
    old, new = Path(src["path"]), Path(p.get("dest") or "")
    if not str(new) or new.resolve() == old.resolve():
        raise UserError("今と違うフォルダーを選んでください")
    if old.resolve() in new.resolve().parents:
        raise UserError("今の置き場の中には移せません")
    new.mkdir(parents=True, exist_ok=True)
    sst, nst = src["store"], Store(new)
    mans = sst.manifests()
    if any(v is None for v in mans.values()):
        raise UserError("読めない管理ファイルがあるため、中止しました")
    complete = {k: m for k, m in mans.items() if all(sst.has_blob(d, s) for d, s in manifest_blobs(m))}
    for k in set(mans) - set(complete):
        ctx.log(f"不完全なので移しません：{display_name(k)}")
    blobs = {d: s for m in complete.values() for d, s in manifest_blobs(m)}
    need = [(d, s) for d, s in blobs.items() if not nst.has_blob(d, s)]
    if device_of(old) == device_of(new):
        # 同じドライブ内なら、コピーせず「ハードリンク」で一瞬で並べる（容量も増えない）。
        # 元のファイルもそのまま残るので、Ollama を起動し直すまで古い置き場も使える
        ctx.phase("同じドライブなので、コピーせずに付け替えています")
        linked = []
        for d, s in need:
            try:
                nst.blobs.mkdir(parents=True, exist_ok=True)
                os.link(sst.blob_path(d), nst.blob_path(d))
                linked.append((d, s))
            except OSError:
                break
        need = [x for x in need if x not in linked]
        if linked:
            ctx.log(f"{len(linked)} 個はコピーせずに付け替えました（同じドライブ）")
    check_capacity([("新しい置き場", str(new), sum(s for _, s in need))])
    ctx.add_total(sum(s for _, s in need))
    for i, (d, s) in enumerate(need, 1):
        copy_verified(sst.blob_path(d), nst.blob_path(d), d, s, ctx, f"（{i}/{len(need)}）")
    for k in complete:
        nst.write_manifest(k, sst.read_manifest_raw(k))
    ctx.phase("Windows の設定を書き換え中")
    set_user_env("OLLAMA_MODELS", str(new))
    global DETECTED
    with CFG_LOCK:
        CFG["ollama_dir"] = ""
        CFG["relocate"] = {"old": str(old), "new": str(new), "restarted": False, "at": time.strftime("%Y-%m-%d %H:%M")}
        save_config()
    DETECTED = (str(new), "ユーザー環境変数 OLLAMA_MODELS")
    ctx.log(f"{len(complete)} 個のモデルを {new} へ用意しました。Ollama を起動し直すと切り替わります")


def same_or_inside(a, b):
    """a と b が同じフォルダーか、どちらかがもう一方の中にあるか（リンクや大文字小文字の違いも含めて見る）"""
    try:
        ra, rb = Path(a).resolve(), Path(b).resolve()
    except OSError:
        return True
    if ra == rb or ra in rb.parents or rb in ra.parents:
        return True
    try:
        for sub in ("", "manifests", "blobs"):
            if (ra / sub).exists() and (rb / sub).exists() and os.path.samefile(ra / sub, rb / sub):
                return True
    except OSError:
        return True
    return False


def run_purge_old(ctx, p):
    """移したあとの古い置き場を消す（新しい置き場に全部そろっているときだけ）"""
    rel = CFG.get("relocate") or {}
    old, new = Path(rel.get("old") or ""), Path(rel.get("new") or "")
    if not rel or not old.is_dir():
        raise UserError("消す古い置き場がありません")
    if not rel.get("restarted"):
        raise UserError("先に Ollama を起動し直して、新しい置き場に切り替えてください（Ollama がまだ古い置き場を使っています）")
    if same_or_inside(old, new):     # 同じ場所・入れ子なら、消すと今使っているモデルまで消えるので中止
        raise UserError("古い置き場と新しい置き場が同じ場所（または入れ子）のため、削除を中止しました")
    ost, nst = Store(old), Store(new)
    for k, m in ost.manifests().items():
        if not m or not nst.man_path(k).exists() or not all(nst.has_blob(d, s) for d, s in manifest_blobs(m)):
            raise UserError(f"新しい置き場にそろっていないモデルがあるため中止しました：{display_name(k)}")
    ctx.phase("古い置き場を削除中")
    for sub in ("manifests", "blobs"):
        shutil.rmtree(old / sub, ignore_errors=True)
    with CFG_LOCK:
        CFG.pop("relocate", None)
        save_config()
    ctx.log(f"{old} の中のモデルを削除しました")


RUNNERS = {"relocate": run_relocate, "purge_old": run_purge_old, "copy": run_copy, "pull": run_pull, "url": run_url, "gguf_copy": run_gguf_copy,
           "export": run_export, "verify": run_verify, "delete": run_delete}


class JobManager:
    def __init__(self):
        self.cv = threading.Condition(threading.RLock())
        self.jobs = load_json(JOBS_PATH, [])
        for j in self.jobs:
            if j.get("status") == "running":
                j["status"] = "paused"
                j["phase"] = "ツールが止まったため中断（「再開」で続きから）"
        self.flags = {}
        self.save()
        threading.Thread(target=self.worker, daemon=True).start()

    def save(self):
        with self.cv:
            snap = json.loads(json.dumps(self.jobs, ensure_ascii=False))
        try:
            save_json(JOBS_PATH, snap)
        except OSError:
            pass

    def snapshot(self):
        with self.cv:
            return json.loads(json.dumps(self.jobs, ensure_ascii=False))

    def find(self, jid):
        for j in self.jobs:
            if j["id"] == jid:
                return j
        raise UserError("作業が見つかりません")

    def add(self, jtype, params, title):
        j = {"id": secrets.token_hex(6), "type": jtype, "params": params, "title": title, "status": "queued",
             "created": now(), "started": None, "finished": None, "phase": "順番待ち", "done": 0, "total": 0,
             "speed": 0, "error": None, "log": [], "order": now()}
        with self.cv:
            self.jobs.insert(0, j)
            self.jobs = self.jobs[:200]
            self.save()
            self.cv.notify_all()
        return j

    def cancel(self, jid):
        with self.cv:
            j = self.find(jid)
            if j["status"] == "queued":
                j["status"], j["phase"] = "paused", "中断しました（「再開」で続きから）"
            elif j["status"] == "running" and jid in self.flags:
                self.flags[jid].set()
                j["phase"] = "中断しています…"
            self.save()

    def resume(self, jid):
        with self.cv:
            j = self.find(jid)
            if j["status"] in ("paused", "error"):
                j.update(status="queued", phase="順番待ち", error=None, order=now())
                self.save()
                self.cv.notify_all()

    def reorder(self, jid, how):
        """順番待ちの作業を、先に／後に／いちばん先に"""
        with self.cv:
            q = sorted((x for x in self.jobs if x["status"] == "queued"), key=lambda x: x.get("order", x["created"]))
            j = self.find(jid)
            if j not in q:
                raise UserError("順番待ちの作業だけ並べ替えられます")
            i = q.index(j)
            if how == "top" and i:
                j["order"] = q[0].get("order", q[0]["created"]) - 1
            elif how in ("up", "down"):
                k = i - 1 if how == "up" else i + 1
                if 0 <= k < len(q):
                    a, b = q[i], q[k]
                    oa, ob = a.get("order", a["created"]), b.get("order", b["created"])
                    a["order"], b["order"] = ob, oa
            self.save()

    def remove(self, jid):
        with self.cv:
            j = self.find(jid)
            if j["status"] == "running":
                raise UserError("実行中の作業は先に中断してください")
            self.jobs.remove(j)
            self.drop_scratch(j)   # 取りやめた作業の一時ファイル・書きかけを消す（保存済みのモデルには触らない）
            self.save()

    def drop_scratch(self, j):
        """その作業だけが使っていた途中のファイルを消す。ほかの未完了の作業が使うものは残す"""
        keep = {p for x in self.jobs if x is not j and x["status"] != "done" for p in x.get("scratch", [])}
        freed = 0
        for p in j.get("scratch", []):
            if p in keep:
                continue
            try:
                f = Path(p)
                if f.is_file():
                    freed += f.stat().st_size
                    f.unlink()
                    try:
                        f.parent.rmdir() if f.parent.name == ".llm-vault-tmp" else None
                    except OSError:
                        pass
            except OSError:
                pass
        j["scratch"] = []
        return freed

    def clear(self):
        with self.cv:
            self.jobs = [j for j in self.jobs if j["status"] not in ("done",)]
            self.save()

    def worker(self):
        while True:
            with self.cv:
                q = [x for x in self.jobs if x["status"] == "queued"]
                j = min(q, key=lambda x: x.get("order", x["created"])) if q else None   # 決めた順番の先頭から
                if not j:
                    self.cv.wait(timeout=5)
                    continue
                flag = threading.Event()
                self.flags[j["id"]] = flag
                j.update(status="running", started=now(), finished=None, error=None, done=0, total=0, speed=0,
                         phase="開始")
                self.save()
            ctx = Ctx(self, j, flag)
            log("作業開始:", j["title"])
            try:
                RUNNERS[j["type"]](ctx, j["params"])
                status, phase, err = "done", "完了", None
            except Cancelled:
                status, phase, err = "paused", "中断しました（「再開」で続きから）", None
            except UserError as e:
                status, phase, err = "error", "エラー", str(e)
            except Exception as e:
                traceback.print_exc()
                status, phase, err = "error", "エラー", f"{type(e).__name__}: {e}"
            with self.cv:
                j.update(status=status, phase=phase, error=err, finished=now(), speed=0)
                if status == "done":
                    j["done"] = j["total"] = max(j["done"], j["total"])
                    self.drop_scratch(j)   # 完了したら、残っている途中のファイルは不要
                if err:
                    ctx.log("エラー：" + err)
                self.flags.pop(j["id"], None)
                self.save()
            log("作業終了:", j["title"], "→", status, err or "")
            invalidate_inventory()
            p = j["params"]
            touched = {p.get("src"), p.get("loc"), *(p.get("targets") or [])}
            for l in get_locations():
                if l["kind"] == "vault" and l["id"] in touched:   # 関わった保管庫だけ書き直す
                    write_vault_index(l)


JOBS: JobManager | None = None


def job_title(jtype, p):
    def lbls(ids):
        out = []
        for i in ids:
            try:
                out.append(loc_required(i)["label"])
            except UserError:
                out.append("?")
        return "・".join(out)

    name = display_name(p.get("key", "")) if p.get("key") else p.get("file") or p.get("ref") or p.get("filename") or ""
    if p.get("ref") and not p.get("key"):
        try:
            name = display_name(parse_model_ref(p["ref"])["key"])   # 「registry.ollama.ai/library/…」を短く
        except (UserError, KeyError):
            pass
    if jtype == "copy":
        if p.get("targets") == ["ollama"]:
            return f"{name} を Ollama へ戻す"
        verb = "移動" if p.get("mode") == "move" else "保管"
        return f"{name} を {lbls(p.get('targets', []))} へ{verb}"
    if jtype == "pull":
        return f"{name} をダウンロード → {lbls(p.get('targets', []))}"
    if jtype == "url":
        return f"{name} をダウンロード → {lbls(p.get('targets', []))}"
    if jtype == "gguf_copy":
        return f"{name} を {lbls(p.get('targets', []))} へ複製"
    if jtype == "export":
        return f"{name} を書き出し"
    if jtype == "verify":
        return f"{name} を検証（{lbls([p.get('loc')])}）"
    if jtype == "delete":
        return f"{name} を削除（{lbls([p.get('loc')])}）"
    if jtype == "relocate":
        return f"Ollama の置き場を {p.get('dest')} へ移す"
    if jtype == "purge_old":
        return "古い Ollama の置き場を削除"
    return name


# ───────────────────────── 調べる（ダウンロード前） ─────────────────────────
QUANT_RE = re.compile(r"(?i)(?<![A-Za-z0-9])((?:I?Q[0-9](?:_[A-Z0-9]+)*)|BF16|F16|F32)(?![A-Za-z0-9])")
LAYER_NAMES = {"model": "本体", "projector": "画像処理", "template": "テンプレート", "params": "設定",
               "license": "ライセンス", "system": "システム指示", "adapter": "アダプター", "messages": "会話例"}


def extract_candidates(text):
    """AI の回答などを丸ごと貼っても、モデル名や URL だけを拾い出す"""
    text = text or ""
    # 自分が送った「今持っているモデル」の一覧まで一緒に貼られても、拾わない
    text = re.sub(r"■\s*(?:(?:今|もう)持っている(?:モデル|もの)|(?:Models|What) I already have).*?(?=\n\s*■|\n\s*\n\s*\S*それぞれ|\Z)", "", text, flags=re.S)
    raw = []
    trim = lambda x: x.strip().strip("`'\"").rstrip(".,;:)]）」』】、。").strip()
    for m in re.finditer(r"(?i)ollama\s+(?:run|pull)\s+([^\s`'\"]+)", text):
        raw.append(m.group(1))
    for m in re.finditer(r"https?://[^\s<>\"'`）」』】]+", text):
        raw.append(m.group(0))
    for m in re.finditer(r"(?i)(?<![\w/.])(?:hf\.co|huggingface\.co)/[\w.\-]+/[\w.\-]+(?::[\w.\-]+)?", text):
        raw.append(m.group(0))
    for m in re.finditer(r"(?<![\w/:.@-])([A-Za-z][\w.\-]*(?:/[\w.\-]+)?:[A-Za-z0-9][\w.\-]*)(?![\w/:])", text):
        if m.group(1).split(":")[0].lower() not in ("http", "https", "hf.co", "huggingface.co"):
            raw.append(m.group(1))
    out, seen = [], set()
    for r in raw:
        t = trim(r)
        try:
            p = parse_input(t)
        except UserError:
            continue
        norm = p.get("key") or p.get("url") or (f"civ:{p.get('model')}:{p.get('version')}" if p["kind"] == "civitai" else f"hf:{p.get('user')}/{p.get('repo')}")
        if norm in seen:
            continue
        seen.add(norm)
        label = display_name(p["key"]) if p["kind"] == "model" else (
            f"hf.co/{p['user']}/{p['repo']}" if p["kind"] == "hfrepo" else t)
        out.append({"text": t, "kind": p["kind"], "label": label})
    return out[:30]


def main_digest(m):
    """モデル本体（いちばん大きいファイル）の識別子。名前が違っても中身が同じか分かる"""
    layers = [l for l in (m or {}).get("layers") or [] if l.get("digest")]
    if not layers:
        return None
    body = [l for l in layers if (l.get("mediaType") or "").endswith(".model")] or layers
    return max(body, key=lambda l: int(l.get("size") or 0))["digest"]


def search_ollama(q):
    """見つからないときの「もしかして」候補（ollama.com の検索）"""
    try:
        with http_open("https://ollama.com/search?q=" + urllib.parse.quote(q), timeout=10) as r:
            html = r.read(600_000).decode("utf-8", "replace")
    except Exception:
        return []
    skip = {"search", "models", "blog", "download", "docs", "signin", "signup", "settings", "public", "api", "new",
            "pricing", "cloud", "turbo", "library", "about", "privacy", "terms", "account", "connect", "static"}
    out = []
    for m in re.finditer(r'href="/(library/)?([\w.\-]+(?:/[\w.\-]+)?)"', html):
        name = m.group(2)
        if not m.group(1) and ("/" not in name or name.split("/")[0] in skip):
            continue
        if m.group(1) and "/" in name:
            continue
        if name not in out:
            out.append(name)
    return out[:8]


def resolve(text):
    t = tidy(text)
    if re.match(r"(?i)^https?://", t) or t.lower().startswith(("hf.co/", "huggingface.co/")) and ":" not in t.rsplit("/", 1)[-1]:
        return resolve_parsed(parse_input(t))
    last = None
    for v in name_variants(t):
        try:
            r = parse_input(v)
        except UserError as e:
            last = e
            continue
        try:
            res = resolve_parsed(r)
        except UserError as e:
            last = e
            if "見つかりません" not in str(e):
                raise
            continue
        if res.get("name") and v != t:
            res["asked"] = t
        return res
    q = re.sub(r"[:/_\-]+", " ", t.split(":")[0].rsplit("/", 1)[-1]).strip() or t
    return {"kind": "notfound", "text": t, "error": str(last) if last else "見つかりませんでした",
            "suggest": search_ollama(q)}


def resolve_parsed(r):
    if r["kind"] == "model":
        raw, m = fetch_manifest(r)
        layers = []
        for it in m.get("layers", []):
            t = (it.get("mediaType") or "").rsplit(".", 1)[-1]
            layers.append({"type": LAYER_NAMES.get(t, t), "size": int(it.get("size") or 0)})
        inv = inventory(True)
        where = next((x["where"] for x in inv["models"] if x["key"] == r["key"]), {})
        md = main_digest(m)
        same = [x["name"] for x in inv["models"] if md and x.get("main") == md and x["key"] != r["key"]]
        return {"kind": "model", "ref": f"{r['host']}/{r['ns']}/{r['name']}:{r['tag']}", "key": r["key"],
                "name": display_name(r["key"]), "size": sum(s for _, s in manifest_blobs(m)),
                "layers": layers, "where": where, "same": same}
    if r["kind"] == "hfrepo":
        user, repo = r["user"], r["repo"]
        if not (PART_RE.match(user) and PART_RE.match(repo)):
            raise UserError("リポジトリ名が正しくありません")
        url = f"https://huggingface.co/api/models/{user}/{repo}/tree/main?recursive=true"
        try:
            with http_open(url, timeout=30, auth=hf_auth(url)) as resp:
                tree = json.loads(resp.read())
        except urllib.error.HTTPError as e:
            if e.code in (401, 403):
                raise UserError("非公開・要同意のリポジトリです（設定で Hugging Face のトークンを登録）")
            raise UserError(f"リポジトリが見つかりません（HTTP {e.code}）")
        except (urllib.error.URLError, OSError) as e:
            raise UserError(f"Hugging Face に接続できません：{getattr(e, 'reason', e)}")
        files = []
        for it in tree if isinstance(tree, list) else []:
            path = it.get("path", "")
            if it.get("type") != "file" or not path.lower().endswith(".gguf"):
                continue
            size = (it.get("lfs") or {}).get("size") or it.get("size") or 0
            q = QUANT_RE.search(path.rsplit("/", 1)[-1])
            split = bool(re.search(r"-\d{5}-of-\d{5}\.gguf$", path))
            files.append({"path": path, "size": size, "quant": q.group(1).upper() if q else "",
                          "split": split, "url": f"https://huggingface.co/{user}/{repo}/resolve/main/" +
                                                 urllib.parse.quote(path),
                          "ref": f"hf.co/{user}/{repo}:{q.group(1)}" if q and not split else ""})
        if not files:
            raise UserError("このリポジトリには GGUF ファイルがありません")
        files.sort(key=lambda f: f["size"])
        return {"kind": "hfrepo", "user": user, "repo": repo, "files": files}
    if r["kind"] == "civitai":
        return resolve_civitai(r)
    # 直リンク
    url = r["url"]
    size, fname = 0, ""
    for method, hdr in (("HEAD", {}), ("GET", {"Range": "bytes=0-0"})):
        try:
            with http_open(url, hdr, method=method, timeout=30, auth=hf_auth(url)) as resp:
                cr = resp.headers.get("Content-Range") or ""
                if cr and "/" in cr and cr.rsplit("/", 1)[1].isdigit():
                    size = int(cr.rsplit("/", 1)[1])
                elif method == "HEAD":
                    size = int(resp.headers.get("X-Linked-Size") or resp.headers.get("Content-Length") or 0)
                cd = resp.headers.get("Content-Disposition") or ""
                mm = re.search(r"filename\*?=(?:UTF-8'')?\"?([^\";]+)", cd)
                fname = mm.group(1) if mm else urllib.parse.urlparse(resp.geturl()).path
                if size:
                    break
        except urllib.error.HTTPError as e:
            if e.code in (401, 403):
                page = re.sub(r"/resolve/.*$", "", url) if "huggingface.co" in url else url
                raise UserError(f"このファイルは配布ページで「同意」が必要です。{page} を開いて同意し、設定に Hugging Face のトークンを登録してから貼り直してください（AI に「同意不要の再配布版」を探してもらうのも手です）")
            if e.code == 404:
                raise UserError("ファイルが見つかりません（URL を確認してください）")
        except (urllib.error.URLError, OSError) as e:
            raise UserError(f"接続できません：{getattr(e, 'reason', e)}")
    fname = safe_filename(fname or urllib.parse.urlparse(url).path)
    if "/resolve/" in url:
        fname = safe_filename(urllib.parse.urlparse(url).path)
        parts = urllib.parse.urlparse(url).path.strip("/").split("/")
        fname = nice_name(fname, parts[1] if len(parts) > 1 else "")     # 例：lcm-lora-sdv1-5.safetensors
    if fname.lower().endswith(".gguf"):   # GGUF は LLM が多いが、画像モデルの圧縮版もある（名前や配布元で見分ける）
        area = "image/diffusion_models" if IMG_HINT.search(fname + " " + url) else ""
    else:
        area = "image/" + guess_cat(fname, size) if fname.lower().endswith(IMG_EXT) else ""
    return {"kind": "url", "url": url, "filename": fname, "size": size, "area": area}


GENERIC_NAMES = re.compile(r"(?i)^(pytorch_lora_weights|diffusion_pytorch_model|model|lora|adapter_model|weights|v\d+(\.\d+)?|final|main)(\.fp16)?$")


def nice_name(fname, prefix):
    """「pytorch_lora_weights.safetensors」や「v6.safetensors」のような、ほかと区別できない名前に、配布元の名前を付け足す"""
    stem, ext = os.path.splitext(fname)
    if prefix and GENERIC_NAMES.match(stem):
        p = re.sub(r"[^\w.\-]+", "_", prefix).strip("_")[:80]
        return safe_filename(f"{p}_{stem}{ext}" if stem.lower().startswith("v") else f"{p}{ext}")
    return fname


def guess_cat(name, size=0, ctype=""):
    """ファイル名・大きさ・Civitai の種類から、ComfyUI のどのフォルダーに入れるか決める"""
    t, n = (ctype or "").lower(), name.lower()
    table = {"checkpoint": "checkpoints", "lora": "loras", "locon": "loras", "dora": "loras", "lycoris": "loras",
             "textualinversion": "embeddings", "vae": "vae", "controlnet": "controlnet", "upscaler": "upscale_models"}
    if t in table:
        return table[t]
    if ("vae" in n or "taesd" in n) and size < 1.2e9:
        return "vae"
    if re.search(r"(esrgan|upscal|swinir|(^|[^a-z0-9])[248]x[-_ ])", n) and size < 1e9:
        return "upscale_models"
    if re.search(r"(embedding|easynegative|negative|textual)", n) and size < 2e8:
        return "embeddings"
    if "lora" in n or (size and size < 1e9 and "control" not in n):
        return "loras"
    if "control" in n:
        return "controlnet"
    return "checkpoints"


def resolve_civitai(r):
    """Civitai のページの URL から、ファイル・種類・公開されているハッシュを読み取る"""
    h = (urllib.parse.urlparse(r["base"]).hostname or "").replace("www.", "")
    # 貼られたドメインで見つからなければ、ほかの Civitai のドメイン（成人向けを含む civitai.red など）も自動で探す
    bases = [r["base"]] if h in CIVITAI_TEST else list(dict.fromkeys([f"https://{h}" if h in CIVITAI_HOSTS else "https://civitai.com",
                                                                        "https://civitai.com", "https://civitai.red", "https://civitai.green"]))
    found = {}

    def get(path):
        last = None
        for b in bases:
            url = b + path
            try:
                with http_open(url, timeout=30, auth=hf_auth(url)) as resp:
                    found["base"] = b
                    return json.loads(resp.read())
            except urllib.error.HTTPError as e:
                last = UserError("ログインが必要なモデルです（設定で Civitai の API キーを登録してください）") if e.code in (401, 403) \
                    else UserError(f"Civitai に見つかりません（HTTP {e.code}。消されたか、URL が違うかもしれません）")
            except (urllib.error.URLError, OSError) as e:
                last = UserError(f"Civitai に接続できません：{getattr(e, 'reason', e)}")
        raise last
    if r.get("version"):
        v = get(f"/api/v1/model-versions/{int(r['version'])}")
        mtype, mname = (v.get("model") or {}).get("type", ""), (v.get("model") or {}).get("name", "")
        mid = v.get("modelId") or r.get("model")
    else:
        m = get(f"/api/v1/models/{int(r['model'])}")
        vs = m.get("modelVersions") or []
        if not vs:
            raise UserError("このモデルには公開されている版がありません")
        v, mtype, mname, mid = vs[0], m.get("type", ""), m.get("name", ""), m.get("id")
    files = [f for f in v.get("files") or [] if f.get("downloadUrl")]
    if not files:
        raise UserError("ダウンロードできるファイルがありません")
    f = next((f for f in files if f.get("primary")), files[0])
    size = int(round(float(f.get("sizeKB") or 0) * 1024))
    sha = ((f.get("hashes") or {}).get("SHA256") or "").lower()
    name = nice_name(safe_filename(f.get("name") or "model.safetensors"), mname)
    cat = guess_cat(name, size, mtype)
    return {"kind": "url", "source": "civitai", "url": f["downloadUrl"], "filename": name, "size": size, "approx": True,
            "sha256": sha, "area": "image/" + cat, "title": mname, "version": v.get("name"), "base": v.get("baseModel"),
            "ctype": mtype, "page": f"{found.get('base', 'https://civitai.com')}/models/{mid}?modelVersionId={v.get('id')}" if mid else "",
            "unsafe": (f.get("metadata") or {}).get("format") == "PickleTensor"}


def plan_for(data):
    a = data.get("action")
    if a == "copy":
        key = need_key(data.get("key"))
        src = loc_required(data.get("src"))
        targets = [loc_required(t) for t in data.get("targets", []) if t != src["id"]]
        blobs = manifest_blobs(json.loads(src["store"].read_manifest_raw(key)))
        items = [(lab(t), t["path"], sum(s for d, s in blobs if not t["store"].has_blob(d, s))) for t in targets]
    elif a == "pull":
        ref = parse_model_ref(data.get("ref") or "")
        raw, m = fetch_manifest(ref)
        targets = [loc_required(t) for t in data.get("targets", [])]
        tmp = temp_dir(data.get("temp"))
        sources = [l for l in get_locations() if l["path"] and Path(l["path"]).is_dir()]
        items, max_dl = [], 0
        for d, s in manifest_blobs(m):
            need = [t for t in targets if not t["store"].has_blob(d, s)]
            items += [(lab(t), t["path"], s) for t in need]
            if need and not any(l["store"].has_blob(d, s) for l in sources):
                max_dl = max(max_dl, s)
        items.append(("一時保存先", str(tmp), max_dl))
    elif a == "url":
        size = int(data.get("size") or 0)
        area = data.get("area") or ""
        fname = safe_fid(f"{area}/{safe_filename(data.get('filename') or 'x')}" if area else (data.get("filename") or "x"))
        targets = [loc_required(t) for t in data.get("targets", [])]
        items = [(lab(t), t["path"], 0 if (fpath(t, fname)).exists() else size) for t in targets]
        items.append(("一時保存先", str(temp_dir(data.get("temp"))), size))
    elif a == "export":
        key = need_key(data.get("key"))
        src = loc_required(data.get("src"))
        blobs = manifest_blobs(json.loads(src["store"].read_manifest_raw(key)))
        items = [("書き出し先", data.get("dest") or "", sum(s for _, s in blobs))]
    elif a == "relocate":
        src = loc_required("ollama")
        nst = Store(data.get("dest") or "")
        blobs = {d: s for m in src["store"].manifests().values() if m for d, s in manifest_blobs(m)}
        same = device_of(src["path"]) == device_of(data.get("dest") or "")
        items = [("新しい置き場", data.get("dest") or "", 0 if same else sum(s for d, s in blobs.items() if not nst.has_blob(d, s)))]
    elif a == "gguf_copy":
        src = loc_required(data.get("src"))
        fname = safe_fid(data.get("file") or "")
        size = (fpath(src, fname)).stat().st_size
        items = [(lab(t), t["path"], 0 if (fpath(t, fname)).exists() else size)
                 for t in (loc_required(x) for x in data.get("targets", []))]
    else:
        raise UserError("不明な操作です")
    rows = plan_rows(items)
    return {"rows": rows, "ok": all(r["ok"] for r in rows)}


# ───────────────────────── フォルダー選択 ─────────────────────────
def drive_entry(d):
    """ドライブ一覧の1行：名前（ボリュームラベル）・種類・空き"""
    e = {"name": d, "path": d, "disk": None, "label": "", "type": "", "media": None}
    try:
        import ctypes
        k32 = ctypes.windll.kernel32
        t = k32.GetDriveTypeW(d)
        e["type"] = {2: "removable", 3: "fixed", 4: "network", 5: "optical", 6: "ram"}.get(t, "")
        if t == 5:          # DVD は空だと待たされるので中を見ない
            return e
        buf = ctypes.create_unicode_buffer(261)
        if k32.GetVolumeInformationW(d, buf, 261, None, None, None, None, 0):
            e["label"] = buf.value
    except Exception:
        pass
    e["disk"] = disk_info(d)
    e["media"] = media_of(d)
    return e


def fs_list(path):
    if not path:
        if os.name == "nt":
            drives = os.listdrives() if hasattr(os, "listdrives") else \
                [f"{c}:\\" for c in string.ascii_uppercase if os.path.exists(f"{c}:\\")]
            return {"path": "", "parent": None, "dirs": [drive_entry(d) for d in drives]}
        path = "/"
    p = Path(path)
    if not p.is_dir():
        raise UserError("フォルダーが見つかりません")
    dirs = []
    try:
        for e in os.scandir(p):
            try:
                if e.is_dir() and not e.name.startswith(("$", ".")) and e.name not in ("System Volume Information",):
                    dirs.append({"name": e.name, "path": str(Path(e.path))})
            except OSError:
                pass
    except PermissionError:
        raise UserError("このフォルダーは開けません（権限がありません）")
    dirs.sort(key=lambda x: x["name"].lower())
    parent = str(p.parent) if p.parent != p else ""
    if os.name != "nt" and str(p) == "/":
        parent = None
    return {"path": str(p), "parent": parent, "dirs": dirs[:800], "disk": disk_info(p)}


# ───────────────────────── 認証 ─────────────────────────
SESSIONS = {}
FAILS = {}
LOGIN_LOCK = threading.Lock()
LOGIN_SLOTS = threading.BoundedSemaphore(4)
MIN_PASSWORD = 6


def hash_pw(pw, salt):
    return hashlib.pbkdf2_hmac("sha256", pw.encode(), bytes.fromhex(salt), 200_000).hex()


def set_password(pw):
    if len(pw) < MIN_PASSWORD:
        raise UserError(f"パスワードは {MIN_PASSWORD} 文字以上にしてください")
    with CFG_LOCK:
        CFG["salt"] = secrets.token_hex(16)
        CFG["password_hash"] = hash_pw(pw, CFG["salt"])
        save_config()


def check_password(pw):
    if not CFG.get("password_hash"):
        return False
    return hmac.compare_digest(hash_pw(pw, CFG["salt"]), CFG["password_hash"])


def sess_key(tok):
    """セッションはハッシュにして保存する（ファイルを読まれても、そのままでは使えない）"""
    return hashlib.sha256(tok.encode()).hexdigest()


def new_session():
    tok = secrets.token_urlsafe(32)
    SESSIONS[sess_key(tok)] = now() + SESSION_DAYS * 86400
    save_json(SESS_PATH, SESSIONS)
    return tok


# ───────────────────────── HTTP ─────────────────────────
WEB_FILES = {f.name for f in WEB_DIR.iterdir() if f.is_file() and re.fullmatch(r"[A-Za-z0-9_.-]+", f.name)} if WEB_DIR.is_dir() else set()
CTYPES = {".html": "text/html; charset=utf-8", ".js": "text/javascript; charset=utf-8",
          ".css": "text/css; charset=utf-8", ".svg": "image/svg+xml", ".png": "image/png", ".ico": "image/x-icon"}


class Handler(BaseHTTPRequestHandler):
    server_version = "LLMVault"
    protocol_version = "HTTP/1.1"
    timeout = 60          # 応答のない接続は切る（画面の更新が詰まらないように）

    def log_message(self, fmt, *args):
        pass

    def _send(self, code, body, ctype, headers=None):
        self.send_response(code)
        self.send_header("Content-Type", ctype)
        self.send_header("Content-Length", str(len(body)))
        self.send_header("Cache-Control", "no-store")
        self.send_header("X-Content-Type-Options", "nosniff")
        self.send_header("Referrer-Policy", "no-referrer")
        for k, v in (headers or {}).items():
            self.send_header(k, v)
        self.end_headers()
        if self.command != "HEAD":
            self.wfile.write(body)

    def json(self, obj, code=200, headers=None):
        self._send(code, json.dumps(obj, ensure_ascii=False).encode("utf-8"), "application/json; charset=utf-8", headers)

    def token(self):
        c = cookies.SimpleCookie(self.headers.get("Cookie") or "")
        tok = c["lv_session"].value if "lv_session" in c else None
        if tok and SESSIONS.get(sess_key(tok), 0) > now():
            return tok
        return None

    def cookie(self, tok, age=SESSION_DAYS * 86400):
        return {"Set-Cookie": f"lv_session={tok}; Path=/; HttpOnly; SameSite=Strict; Max-Age={age}"}

    def body(self):
        try:
            n = int(self.headers.get("Content-Length") or 0)
        except ValueError:
            n = -1
        if not 0 <= n <= 1_000_000:          # 負の値や大きすぎる値は読まずに切る（メモリを使い切らせない）
            self.close_connection = True
            raise UserError("データが大きすぎます")
        raw = self.rfile.read(n) if n else b""
        try:
            return json.loads(raw or b"{}")
        except ValueError:
            raise UserError("データを読めませんでした")

    def do_GET(self):
        u = urllib.parse.urlparse(self.path)
        if u.path.startswith("/api/"):
            return self.api("GET", u)
        # 配るのは web フォルダー直下の決まったファイルだけ。パスをファイルの場所として解釈しない
        # （\\server\share のような細工で、ログイン前に外の共有フォルダーへ接続させない）
        name = "index.html" if u.path in ("", "/") else u.path[1:]
        if name not in WEB_FILES:
            return self._send(404, b"not found", "text/plain")
        f = WEB_DIR / name
        self._send(200, f.read_bytes(), CTYPES.get(f.suffix, "application/octet-stream"))

    def do_HEAD(self):
        self.do_GET()

    def do_POST(self):
        self.api("POST", urllib.parse.urlparse(self.path))

    def login(self, route, data, ip):
        # 回数の確認と「1回分の予約」だけを短く鍵の中で行う。重い照合と待ち時間は鍵の外
        with LOGIN_LOCK:
            n, t0 = FAILS.get(ip, (0, 0))
            if n >= 8 and now() - t0 < 120:
                raise UserError("失敗が続いたため、2分ほど待ってください")
            FAILS[ip] = (n + 1, now())          # 先に失敗として数え、成功したら消す（同時に送ってもすり抜けない）
        if route == "setup":
            with CFG_LOCK:
                if CFG.get("password_hash"):
                    raise UserError("すでに設定済みです")
                if not hmac.compare_digest(str(data.get("code", "")).strip().upper(), SETUP_CODE):
                    raise UserError("確認コードが違います（サーバーの画面に表示されています）")
                if not data.get("agree"):
                    raise UserError("利用上の注意に同意してください")
                set_password(str(data.get("password", "")))
                CFG["terms"] = TERMS_VERSION
                save_config()
        elif not check_password(str(data.get("password", ""))):
            time.sleep(0.6)
            raise UserError("パスワードが違います")
        with LOGIN_LOCK:
            FAILS.pop(ip, None)
        return self.json({"ok": True}, headers=self.cookie(new_session()))

    def host_ok(self):
        """アドレスの名前を確かめる。IP で開く（スマホ・別の PC）、localhost、この PC の名前はそのまま使える。
        ほかの名前で開きたいときは data/config.json の allowed_hosts に足す（他人のドメインを家の中に向け直す攻撃を防ぐ）"""
        h = (self.headers.get("Host") or "").strip().lower()
        h = h[1:h.index("]")] if h.startswith("[") and "]" in h else h.rsplit(":", 1)[0] if h.count(":") == 1 else h
        if not h:
            return False
        try:
            ipaddress.ip_address(h)
            return True
        except ValueError:
            pass
        me = socket.gethostname().lower().split(".")[0]
        first, _, rest = h.partition(".")
        local_suffix = rest in ("", "local", "lan", "home", "home.arpa", "localdomain", "internal", "intranet", "fritz.box")
        return h == "localhost" or (first == me and local_suffix) or h in [x.lower() for x in CFG.get("allowed_hosts", [])]

    def api(self, method, u):
        try:
            if not self.host_ok():
                self.close_connection = True
                return self.json({"error": "このアドレスでは開けません（IP アドレスか、この PC の名前で開いてください）"}, 403)
            route = u.path[5:]
            q = urllib.parse.parse_qs(u.query)
            ip = self.client_address[0]
            if method == "POST":
                # ほかのページから操作を送らせない：画面からの送信（JSON・同じ場所から）だけを受け付ける
                ctype = (self.headers.get("Content-Type") or "").split(";")[0].strip().lower()
                origin = self.headers.get("Origin")
                host = self.headers.get("Host") or ""
                if ctype != "application/json" or (origin and urllib.parse.urlparse(origin).netloc != host):
                    self.close_connection = True
                    return self.json({"error": "この送り方は受け付けていません"}, 403)
                if route not in ("login", "setup") and not self.token():   # ログインが要る操作は、本文を読む前に確かめる
                    self.close_connection = True
                    return self.json({"error": "ログインが必要です", "auth": False}, 401)
            data = self.body() if method == "POST" else {}
            if route == "auth":
                return self.json({"setup": not CFG.get("password_hash"), "loggedIn": bool(self.token()), "repo": REPO_URL,
                                  "version": VERSION, "app": "Model Holder"})
            if route in ("login", "setup") and method == "POST":
                if not LOGIN_SLOTS.acquire(blocking=False):   # 同時に確かめるのは少しだけ（送り続けられても本人が入れるように）
                    raise UserError("混み合っています。少し待ってからもう一度")
                try:
                    return self.login(route, data, ip)
                finally:
                    LOGIN_SLOTS.release()
            tok = self.token()
            if not tok:
                return self.json({"error": "ログインが必要です", "auth": False}, 401)
            if route == "logout":
                SESSIONS.pop(sess_key(tok), None)
                save_json(SESS_PATH, SESSIONS)
                return self.json({"ok": True}, headers=self.cookie("x", 0))
            res = self.route(method, route, data, q)
            return self.json(res if res is not None else {"ok": True})
        except UserError as e:
            self.json({"error": str(e)}, 400)
        except (FileNotFoundError, PermissionError) as e:
            self.json({"error": f"ファイルを扱えませんでした：{e}"}, 400)
        except Exception as e:
            traceback.print_exc()
            self.json({"error": f"内部エラー：{type(e).__name__}: {e}"}, 500)

    def route(self, method, route, data, q):
        global DETECTED
        if method == "GET" and route == "state":
            inv = inventory(look=bool(q.get("look")))
            od, src = ollama_dir()
            return {**inv, "jobs": JOBS.snapshot(), "ollama": {"version": ollama_status(), "dir": od, "source": src,
                                                                "detected": DETECTED[0], "detected_source": DETECTED[1]},
                    "config": {"ollama_dir": CFG.get("ollama_dir", ""), "ollama_api": CFG.get("ollama_api"),
                               "temp_dir": CFG.get("temp_dir", ""), "temp_effective": str(temp_dir()),
                               "hf_token": bool(CFG.get("hf_token")), "civitai_token": bool(CFG.get("civitai_token")), "vaults": CFG.get("vaults", []), "motion": CFG.get("motion", "on"), "skip": CFG.get("skip", []), "sort": CFG.get("sort", "name"), "prefs": {**DEFAULT_PREFS, **(CFG.get("prefs") or {})}, "apps": CFG.get("apps", []), "ollama_on": CFG.get("ollama_on", True),
                               "app_types": {k: {"label": v["label"], "accepts": v["accepts"], "hint": v["hint"]} for k, v in APP_TYPES.items()}, "relocate": relocate_state(), "ai_prefs": CFG.get("ai_prefs") or DEFAULT_CONFIG["ai_prefs"],
                               "mem_gb": sys_mem_gb(),
                               "port": PORT["now"] or CFG.get("port"), "port_cfg": CFG.get("port"), "port_note": PORT["note"], "ips": local_ips(), "version": VERSION, "repo": REPO_URL, "terms_ok": CFG.get("terms") == TERMS_VERSION, "changelog": CHANGELOG},
                    "found": FOUND, "origin_run": ORIGIN_RUN, "autofix": {"msg": AUTOFIX["msg"], "id": AUTOFIX["id"]} if AUTOFIX["msg"] and now() - AUTOFIX["t"] < 120 else None,
                    "origins": {k: {"state": (c.get("origin") or {}).get("state", "none"), "at": (c.get("origin") or {}).get("at"),
                                    "alt": c.get("alt"), "url": c.get("url")} for k, c in CATALOG.items()}}
        if method == "GET" and route == "fs":
            return fs_list((q.get("path") or [""])[0])
        if method != "POST":
            raise UserError("不明な操作です")
        if route == "terms/agree":
            with CFG_LOCK:
                CFG["terms"] = TERMS_VERSION
                save_config()
            return {"ok": True}
        if route == "rescan":
            media_of("C:", refresh=True)
            DETECTED = detect_ollama_dir()
            _API_CACHE["t"] = 0
            with CFG_LOCK:
                moved = discover_vaults()
                if moved:
                    save_config()
            invalidate_inventory()
            sweep_scratch(scratch_dirs())   # 「更新」は利用者が押したときだけ＝ディスクを見てよい
            return {"moved": moved}
        if route == "ollama/repath":
            repath_ollama(Path((data.get("path") or "").strip()))
            return {"ok": True}
        if route == "ollama/restart":
            rel = CFG.get("relocate") or {}
            ok, msg = restart_ollama(rel.get("new") or ollama_dir()[0])
            if ok and rel:
                with CFG_LOCK:
                    CFG["relocate"]["restarted"] = True
                    save_config()
            invalidate_inventory()
            return {"ok": ok, "message": msg}
        if route == "ollama/start":
            ok, msg = start_ollama()
            return {"ok": ok, "message": msg}
        if route == "relocate/keep":
            with CFG_LOCK:
                if CFG.get("relocate"):
                    CFG["relocate"]["keep"] = bool(data.get("keep", True))
                    save_config()
            return None
        if route == "ollama/restarted":
            with CFG_LOCK:
                if CFG.get("relocate"):
                    CFG["relocate"]["restarted"] = True
                    save_config()
            return None
        if route == "origin/check":
            return origin_state(str(data.get("key") or ""))
        if route == "origin/checkall":
            check_all_origins()
            return None
        if route == "origin/alt":
            return set_alt_origin(str(data.get("key") or ""), str(data.get("text") or ""))
        if route == "port/check":
            port = int(data.get("port") or 0)
            if not 1024 <= port <= 65535:
                return {"state": "bad", "message": "1024〜65535 の数字にしてください"}
            st = port_state(port)
            msg = {"free": "空いています。使えます", "self": "今このツールが使っているポートです",
                   "holder": "別の Model Holder が使っています", "other": "ほかのソフトが使っています"}[st]
            return {"state": st, "message": msg, "suggest": suggest_port() if st in ("holder", "other") else None}
        if route == "port/set":
            port = int(data.get("port") or 0)
            if not 1024 <= port <= 65535:
                raise UserError("1024〜65535 の数字にしてください")
            st = port_state(port)
            if st == "self":           # 今動いている番号を、次からも使う番号として保存するだけ
                with CFG_LOCK:
                    CFG["port"] = port
                    save_config()
                PORT["note"] = ""
                return {"port": port, "saved": True}
            if st != "free":
                raise UserError("そのポートは使われています。空いているポートにしてください")
            threading.Timer(0.3, switch_port, args=(port,)).start()   # 返事を送ってから切り替える
            return {"port": port}
        if route == "retire/plan":
            return retire_plan(str(data.get("id") or ""))
        if route == "catalog/ack":
            k = str(data.get("key") or "")
            if k in CATALOG:
                CATALOG[k]["ok"] = bool(data.get("on"))
                save_json(CATALOG_PATH, CATALOG)
                _STALE["merge"] = True
            return None
        if route == "found/ignore":
            p = str(data.get("path") or "")
            with CFG_LOCK:
                CFG.setdefault("found_ignore", []).append(p)
                save_config()
            FOUND[:] = [f for f in FOUND if f["path"] != p]
            return None
        if route == "catalog/forget":
            forget_catalog(str(data.get("key") or ""))
            invalidate_inventory()
            return None
        if route == "extract":
            return {"items": extract_candidates(data.get("text", ""))}
        if route == "resolve":
            return resolve(data.get("text", ""))
        if route == "plan":
            return plan_for(data)
        if route == "jobs/create":
            jtype, params = data.get("type"), data.get("params") or {}
            if jtype not in RUNNERS:
                raise UserError("不明な作業です")
            if params.get("key"):
                need_key(params["key"])
            j = JOBS.add(jtype, params, job_title(jtype, params))
            return {"id": j["id"]}
        m = re.fullmatch(r"jobs/([0-9a-f]+)/(cancel|resume|remove|up|down|top)", route)
        if m:
            if m.group(2) in ("up", "down", "top"):
                JOBS.reorder(m.group(1), m.group(2))
            else:
                getattr(JOBS, m.group(2))(m.group(1))
            return None
        if route == "jobs/clear":
            JOBS.clear()
            return None
        with CFG_LOCK:
            if route == "config/ollama":
                CFG["ollama_dir"] = (data.get("ollama_dir") or "").strip()
                api = (data.get("ollama_api") or "").strip() or DEFAULT_CONFIG["ollama_api"]
                if not re.match(r"^https?://", api):
                    raise UserError("Ollama の URL は http:// から始めてください")
                CFG["ollama_api"] = api
            elif route == "config/temp":
                t = (data.get("temp_dir") or "").strip()
                if t and not existing_ancestor(t):
                    raise UserError("そのドライブが見つかりません")
                CFG["temp_dir"] = t
            elif route == "config/motion":
                if data.get("motion") not in ("on", "auto", "off"):
                    raise UserError("不明な設定です")
                CFG["motion"] = data["motion"]
            elif route == "config/media":
                letter = str(data.get("letter") or "").upper()[:1]
                if not letter.isalpha():
                    raise UserError("ドライブが分かりません")
                ov = dict(CFG.get("media_override") or {})
                if data.get("kind") in ("hdd", "ssd"):
                    ov[letter] = data["kind"]
                else:
                    ov.pop(letter, None)
                CFG["media_override"] = ov
                _STALE["merge"] = True
            elif route == "config/aiprefs":
                chips = [str(c)[:20] for c in (data.get("chips") or [])][:30]
                CFG["ai_prefs"] = {"chips": chips, "note": str(data.get("note") or "")[:4000]}
            elif route == "config/pref":
                k = str(data.get("key") or "")
                if k not in DEFAULT_PREFS:
                    raise UserError("不明な設定です")
                CFG.setdefault("prefs", {})[k] = bool(data.get("on"))
            elif route == "config/civitai":
                CFG["civitai_token"] = (data.get("token") or "").strip()
            elif route == "config/sort":
                if data.get("sort") not in ("name", "big", "small", "new", "old", "state"):
                    raise UserError("不明な並び順です")
                CFG["sort"] = data["sort"]
            elif route == "config/skip":
                key = need_key(data.get("key"))
                sk = [k for k in CFG.get("skip", []) if k != key]
                if data.get("on"):
                    sk.append(key)
                CFG["skip"] = sk
            elif route == "config/hf":
                CFG["hf_token"] = (data.get("token") or "").strip()
            elif route == "vaults/add":
                path = (data.get("path") or "").strip()
                if not path:
                    raise UserError("フォルダーを選んでください")
                p = Path(path)
                try:
                    p.mkdir(parents=True, exist_ok=True)
                except OSError as e:
                    raise UserError(f"フォルダーを作れませんでした：{e}")
                if any(Path(v["path"]).resolve() == p.resolve() for v in CFG["vaults"]):
                    raise UserError("すでに登録されています")
                info = load_json(p / "vault.json", {})
                vid = info.get("id") or "v" + secrets.token_hex(4)
                if any(v["id"] == vid for v in CFG["vaults"]):
                    vid = "v" + secrets.token_hex(4)
                label = (data.get("label") or "").strip() or info.get("label") or p.name or path
                save_json(p / "vault.json", {"id": vid, "label": label, "created": info.get("created") or now()})
                CFG["vaults"].append({"id": vid, "label": label, "path": str(p)})
                (p / "models").mkdir(exist_ok=True)
            elif route == "vaults/path":
                p = Path((data.get("path") or "").strip())
                if not p.is_dir():
                    raise UserError("フォルダーが見つかりません")
                for v in CFG["vaults"]:
                    if v["id"] == data.get("id"):
                        info = load_json(p / "vault.json", {})
                        if info.get("id") and info["id"] != v["id"]:
                            raise UserError(f"そこは別の保管庫（{info.get('label', '?')}）です")
                        v["path"] = str(p)
                        (p / "models").mkdir(exist_ok=True)
                        save_json(p / "vault.json", {**info, "id": v["id"], "label": v["label"]})
            elif route == "apps/add":
                t = data.get("type")
                if t not in APP_TYPES:
                    raise UserError("ソフトの種類を選んでください")
                pth = (data.get("path") or "").strip()
                if not pth or not Path(pth).is_dir():
                    raise UserError("フォルダーが見つかりません")
                CFG.setdefault("apps", []).append({"id": "a" + uuid.uuid4().hex[:8], "type": t, "path": pth,
                                                   "label": (data.get("label") or "").strip() or APP_TYPES[t]["label"], "on": True})
            elif route == "apps/remove":
                CFG["apps"] = [a for a in CFG.get("apps", []) if a["id"] != data.get("id")]
            elif route == "apps/toggle":
                if data.get("id") == "ollama":
                    CFG["ollama_on"] = bool(data.get("on"))
                for a in CFG.get("apps", []):
                    if a["id"] == data.get("id"):
                        a["on"] = bool(data.get("on"))
            elif route == "vaults/keep":
                for v in CFG["vaults"]:
                    if v["id"] == data.get("id"):
                        v["keep"] = bool(data.get("on"))
            elif route == "vaults/remove":
                CFG["vaults"] = [v for v in CFG["vaults"] if v["id"] != data.get("id")]
            elif route == "vaults/rename":
                label = (data.get("label") or "").strip()
                if not label:
                    raise UserError("名前を入力してください")
                for v in CFG["vaults"]:
                    if v["id"] == data.get("id"):
                        v["label"] = label
                        try:
                            vj = Path(v["path"]) / "vault.json"
                            save_json(vj, {**load_json(vj, {}), "id": v["id"], "label": label})
                        except OSError:
                            pass
            elif route == "vaults/move":
                ids = [v["id"] for v in CFG["vaults"]]
                i = ids.index(data.get("id"))
                j = max(0, min(len(ids) - 1, i + int(data.get("dir") or 0)))
                CFG["vaults"].insert(j, CFG["vaults"].pop(i))
            elif route == "password":
                if not check_password(str(data.get("old", ""))):
                    raise UserError("今のパスワードが違います")
                set_password(str(data.get("new", "")))
                SESSIONS.clear()          # 変えたら、ほかの端末（盗まれたものを含む）のログインはすべて無効にする
                save_json(SESS_PATH, SESSIONS)
                return {"ok": True, "relogin": True}
            else:
                raise UserError("不明な操作です")
            save_config()
        _API_CACHE["t"] = 0
        invalidate_inventory()
        return None


def sys_mem_gb():
    """この PC のメモリ（GB）。AI に「どの大きさまで動くか」を伝えるため"""
    try:
        if os.name == "nt":
            import ctypes

            class M(ctypes.Structure):
                _fields_ = [("len", ctypes.c_ulong), ("load", ctypes.c_ulong), ("total", ctypes.c_ulonglong),
                            ("avail", ctypes.c_ulonglong), ("a", ctypes.c_ulonglong), ("b", ctypes.c_ulonglong),
                            ("c", ctypes.c_ulonglong), ("d", ctypes.c_ulonglong), ("e", ctypes.c_ulonglong)]
            m = M()
            m.len = ctypes.sizeof(M)
            ctypes.windll.kernel32.GlobalMemoryStatusEx(ctypes.byref(m))
            return round(m.total / 1024 ** 3)
        return round(os.sysconf("SC_PAGE_SIZE") * os.sysconf("SC_PHYS_PAGES") / 1024 ** 3)
    except Exception:
        return 0


# ─── ポート：空いているか・だれが使っているかを確かめ、設定から切り替えられるように ───
class Server(ThreadingHTTPServer):
    allow_reuse_address = os.name != "nt"   # Windows では「使用中のポートに重ねて開く」を防ぐ
    daemon_threads = True

    def server_bind(self):
        # Windows は、ほかのソフトが 127.0.0.1 など特定のアドレスで使っているポートにも、
        # 0.0.0.0 で重ねて開けてしまう（どちらに届くかは相手しだい）。独占の指定で、重ねて開かない
        if os.name == "nt" and hasattr(socket, "SO_EXCLUSIVEADDRUSE"):
            self.socket.setsockopt(socket.SOL_SOCKET, socket.SO_EXCLUSIVEADDRUSE, 1)
        super().server_bind()


PORT = {"now": None, "note": ""}
SRV = {"srv": None}


def port_state(port):
    """free（空き）／self（このツール）／holder（別の Model Holder）／other（ほかのソフト）"""
    if port == PORT["now"]:
        return "self"
    try:
        with socket.create_connection(("127.0.0.1", port), timeout=0.4):
            pass
        try:
            with urllib.request.urlopen(f"http://127.0.0.1:{port}/api/auth", timeout=1) as r:
                if json.loads(r.read() or b"{}").get("app") == "Model Holder":
                    return "holder"
        except Exception:
            pass
        return "other"
    except OSError:
        pass
    try:
        t = Server(("0.0.0.0", port), BaseHTTPRequestHandler)
        t.server_close()
        return "free"
    except OSError:
        return "other"


def suggest_port(start=8765):
    for p in list(range(start, start + 20)) + list(range(8780, 8800)):
        if port_state(p) == "free":
            return p
    return None


_LOCK_FILE = None


def single_instance():
    """同じ data フォルダーで2つ目を起動させない（作業の記録や設定を取り合って壊さないように）。
    ファイルの鍵は、プロセスが終われば（強制終了でも）OS が自動で外す"""
    global _LOCK_FILE
    try:
        f = open(DATA_DIR / "instance.lock", "a+")
        if os.name == "nt":
            import msvcrt
            f.seek(0)
            msvcrt.locking(f.fileno(), msvcrt.LK_NBLCK, 1)
        else:
            import fcntl
            fcntl.flock(f.fileno(), fcntl.LOCK_EX | fcntl.LOCK_NB)
    except OSError:
        return False
    _LOCK_FILE = f
    return True


def switch_port(new):
    """新しいポートで受け付けを始めてから、古いほうを閉じる（ツールは止まらない）"""
    srv = Server(("0.0.0.0", new), Handler)     # 先に確保（受け付けは古いほうを閉じたあと、メインの流れで始まる）
    old = SRV["srv"]
    SRV["srv"], PORT["now"], PORT["note"] = srv, new, ""
    with CFG_LOCK:
        CFG["port"] = new
        save_config()
    if old:
        threading.Timer(1, old.shutdown).start()
    log(f"ポートを {new} に変えました")


def local_ips():
    ips = set()
    try:
        for info in socket.getaddrinfo(socket.gethostname(), None, socket.AF_INET):
            ips.add(info[4][0])
    except OSError:
        pass
    return sorted(i for i in ips if not i.startswith("127."))


def main():
    global CFG, DETECTED, JOBS, SESSIONS
    for st in (sys.stdout, sys.stderr):
        try:
            st.reconfigure(errors="replace")
        except Exception:
            pass
    DATA_DIR.mkdir(parents=True, exist_ok=True)
    if not single_instance():
        cfg = load_json(CONFIG_PATH, {})
        print("  Model Holder はすでに起動しています。同じ設定で2つ同時には動かせません。")
        print("  Model Holder is already running. Only one copy can use the same settings.")
        print(f"  ブラウザで開く / Open:  http://{(local_ips() or ['127.0.0.1'])[0]}:{cfg.get('port', 8765)}")
        sys.exit(1)
    CFG = {**DEFAULT_CONFIG, **load_json(CONFIG_PATH, {})}
    save_config()
    SESSIONS = {k: v for k, v in load_json(SESS_PATH, {}).items() if v > now() and re.fullmatch(r"[0-9a-f]{64}", k)}
    DETECTED = detect_ollama_dir()
    CATALOG.update(load_json(CATALOG_PATH, {}))
    threading.Thread(target=auto_find_ollama, daemon=True).start()   # 名前が変わっていたら起動時に自動で直す
    SHELF.update(load_json(SHELF_PATH, {}))
    JOBS = JobManager()
    want = int(os.environ.get("LLMVAULT_PORT") or CFG.get("port") or 8765)
    srv = None
    for port in [want] + [p for p in range(8780, 8800) if p != want]:
        if port != want and port_state(port) != "free":
            continue
        if port == want and port_state(port) in ("holder", "other"):
            continue
        try:
            srv = Server(("0.0.0.0", port), Handler)
            break
        except OSError:
            continue
    if srv is None:
        print(f"使えるポートが見つかりませんでした（{want}、8780〜8799）。data\\config.json の port を変えてください。")
        sys.exit(1)
    SRV["srv"], PORT["now"] = srv, port
    if port != want:
        # 設定は書き換えない（今回だけの逃げ先）。ずっと変えるかは利用者が決める
        PORT["note"] = f"設定のポート {want} はほかのソフトが使っていたため、今回は {port} で起動しました。ずっとこの番号にするなら「このポートを使う」を押してください"
        print(f"  ※ ポート {want} はほかのソフトが使用中のため、今回は {port} で起動しました。")
        print(f"     Port {want} is in use by another app, so {port} is used this time.")
        print(f"     ずっと変えるには：画面の 設定 → このツール → ポート、または start.bat {port} で起動")
        print(f"     To change it: Settings → About → Port in the browser, or run: start.bat {port}")
    srv.daemon_threads = True
    line = "─" * 52
    print(line)
    print(f"  Model Holder {VERSION}   起動しました（この画面は閉じないでください） / Started (keep this window open)")
    print(line)
    for ip in local_ips() or ["127.0.0.1"]:
        print(f"  ブラウザで開く / Open:  http://{ip}:{port}")
    print(f"  Ollama の置き場 / Ollama folder:  {ollama_dir()[0]}  （{ollama_dir()[1]}）")
    if not CFG.get("password_hash"):
        print()
        print(f"  ★ 初回設定の確認コード / Setup code:  {SETUP_CODE}")
        print("    ブラウザで開くと、このコードとパスワードの設定を求められます / The browser will ask for this code and a new password")
    print(line)
    print("  終了するには Ctrl + C / Press Ctrl + C to quit")
    try:
        while True:                       # ポートを切り替えても止まらないよう、受け付けは別スレッドで
            s_ = SRV["srv"]
            s_.serve_forever()
            s_.server_close()
            if SRV["srv"] is s_:
                break
    except KeyboardInterrupt:
        print("終了します（途中の作業は次回「再開」できます）")
        JOBS.save()


if __name__ == "__main__":
    main()
