# Model Holder

**AI モデルを、HDD に安全に保管しておくためのツール**
*A home-server tool for keeping AI models safe on your HDDs.*

Ollama の LLM、GGUF ファイル、Stable Diffusion 系の画像モデルを、家の PC につないだ HDD にまとめて保管できます。スマホやほかの PC のブラウザから操作します。

公開中のモデルは、配布元が消したり、規制で入手できなくなったりすることがあります。Model Holder は「手に入るうちに、確かな形で手元に残す」ためのツールです。

> ⚠ ご利用の前に [利用上の注意（NOTICE.md）](NOTICE.md) を読んでください。**無保証・自己責任**でのご利用になります。

![Model Holder](docs/images/ja-05-status-hover.webp)

| ホーム | 作業 | スマホ |
|---|---|---|
| ![](docs/images/ja-01-home.webp) | ![](docs/images/ja-12-jobs.webp) | ![](docs/images/ja-mobile-01-home.webp) |

ほかの画面は [画面写真の一覧](docs/SCREENSHOTS.md) にあります。

**紹介動画（10秒）**

[![紹介動画を YouTube で見る](https://img.youtube.com/vi/XZrmyxnNvuQ/maxresdefault.jpg)](https://www.youtube.com/watch?v=XZrmyxnNvuQ)

---

## できること

- **保管**：Ollama にあるモデルを HDD の保管庫へコピーまたは移動します。保管庫は 1 台からでも、複数台への同時保存もできます。
- **直接ダウンロード**：Ollama・Hugging Face・Civitai の URL を貼るだけで、保管庫へ直接保存します。Civitai はモデルページの URL でも大丈夫です。
- **画像モデルの自動仕分け**：本体・LoRA・VAE などを判断して、ComfyUI の `models` と同じ並びで保存します。
- **壊れたファイルを残さない**：すべて SHA256 で照合してから確定します。途中で止まっても、続きから再開できます。
- **配布元の確認**：元の配布ページがまだあるかを確かめます。消えていたら、代わりの入手先を AI に探してもらうための文章も作ります。
- **見える化**：どのモデルがどこに何個あるかを、流れ図や容量別の図で見られます。
- **HDD にやさしい**：スリープ中の HDD を無駄に起こしません。新しい HDD やフォルダーを探すのは、画面で「更新」を押したときだけです。
- **ほかのソフトと連携**：LM Studio・ComfyUI・Forge のモデル置き場にも書き出せます。
- **日本語・英語**：設定やログイン画面で切り替えられます。最初はブラウザの言語に合わせます。

## 動かす環境

| | 必須 | 推奨・補足 |
|---|---|---|
| OS | Windows 10 / 11 | Mac・Linux でも動きますが、Ollama の置き場の自動修復と起動ボタン、ドライブの種類の判別などは Windows 専用です（未確認） |
| Python | 3.13 以上 | 追加のライブラリは不要です |
| CPU・メモリ | 何でも可 | ツール自体は軽く、メモリは数十MB ほどしか使いません。古い PC や省電力の PC でも動きます |
| 保管庫 | フォルダー 1 つ以上 | HDD 推奨。2 台あれば、1 回の操作で両方に保存できます |
| 一時保存先 | いちばん大きいモデルが入る空き | SSD にすると速くなります（指定しなければ最初の保管庫を使います） |
| ブラウザ | 最近の Chrome・Edge・Firefox・Safari | スマホからも使えます。同じ家のネットワークの中だけで使ってください |
| Ollama | **不要** | 使う場合だけ必要です。無くても、GGUF・画像モデルの保管や、Ollama 形式のモデルを HDD へ直接ダウンロードして保管することはできます。設定で Ollama をオフにすると、関係する表示が消えます |

## はじめかた

1. [Releases](../../releases) か緑の **Code → Download ZIP** から取ってきて、好きな場所に展開します。
2. `start.bat` をダブルクリックします。黒い画面は閉じないでください。
3. 黒い画面に出るアドレス（`http://<この PC の IP アドレス>:8765` など）を、同じ PC か、同じ家のネットワークにあるスマホ・PC のブラウザで開きます。8765 をほかのソフトが使っているときは、その回だけ空いている番号（8780〜8799）で起動し、黒い画面にその番号が出ます。ずっと変えたいときは、設定の「このツール」でポートを変えるか、`start.bat 8790` のように番号を付けて起動します。
4. 初回は、利用上の注意に同意してから、黒い画面に出る**確認コード**を入れて、パスワード（6 文字以上）を決めます。
5. 設定で保管庫（HDD のフォルダー）を登録すれば準備完了です。

Windows のファイアウォールの確認が出たら、「プライベート ネットワーク」だけを許可してください。

同じフォルダーの Model Holder を 2 つ同時に起動することはできません（「すでに起動しています」と表示されます）。

## 保管庫の中身

```
保管庫/
├─ models/   Ollama と同じ並び（中身を Ollama のモデル置き場へコピーすればそのまま使えます）
├─ gguf/     GGUF ファイル
├─ image/    画像モデル（checkpoints / loras / vae … ComfyUI と同じ並び）
├─ meta/     入手元や日付の記録
└─ 一覧.txt  中身の一覧（自動で更新）
```

保管庫はふつうのフォルダーなので、このツールが無くても中身を取り出せます。

## 設定とデータ

設定、パスワード（ハッシュ化済み）、API キーは `data/config.json` に保存されます。このフォルダーは `.gitignore` に入れてあり、公開されません。**他人に渡さないでください。**

## ライセンス

[MIT-Tenno License](LICENSE)（MIT ライセンスをもとにしたライセンス）。使用・改変・再配布は自由で、作者は一切の責任を負いません。改変したものを配るときは、ライセンスの第3条に従ってください。保存したモデルそれぞれのライセンスは、各モデルの配布元の条件に従ってください。

---

## English

**Model Holder** archives AI models (Ollama LLMs, GGUF files and Stable Diffusion-family image models) to HDDs attached to a home PC, operated from any browser on your LAN. Models can disappear from the internet. This tool keeps verified copies while you still can.

> ⚠ Please read [NOTICE.md](NOTICE.md) first. **No warranty; use at your own risk.**

![Model Holder](docs/images/en-05-status-hover.webp)

More in [Screenshots](docs/SCREENSHOTS.md).

**Intro video (10 s, Japanese captions with English subtitles)**: [Watch on YouTube](https://www.youtube.com/watch?v=XZrmyxnNvuQ)

**Features**
- Copy or move Ollama models to one or more HDD vaults, and download directly from Ollama, Hugging Face and Civitai URLs.
- Image models are sorted automatically in ComfyUI's `models` layout.
- Every file is SHA256-verified and interrupted downloads resume.
- Checks whether the original source still exists.
- Never wakes sleeping HDDs needlessly.
- Exports to LM Studio, ComfyUI and Forge.

**Requirements**
- Windows 10/11 and Python 3.13+ (no extra packages). macOS/Linux run, but some features (Ollama folder auto-fix and start button, drive type detection) are Windows-only and untested elsewhere.
- Any CPU; the tool itself uses only a few tens of MB of RAM.
- One or more vault folders (HDDs recommended), and temp space for the largest model (an SSD is faster).
- A recent browser, on your home network (phones work too).
- **Ollama is optional.** Without it you can still archive GGUF and image models, and download Ollama-format models straight to your HDDs. Turn Ollama off in Settings to hide its items.

**Quick start**
1. Download and extract.
2. Run `start.bat`.
3. Open the address shown in the console (e.g. `http://<PC IP>:8765`) in a browser. If 8765 is used by another app, a free port (8780–8799) is used for that run and shown there. To change it for good, set the port in Settings → About, or start with a number such as `start.bat 8790`.
4. On first launch, agree to the notice, enter the setup code shown in the console and choose a password (6+ characters).
5. Register a vault folder in Settings.

The UI is available in English and Japanese. It follows your browser language and can be switched in Settings or on the login screen.

**LAN only.** There is no HTTPS, so do not expose the tool to the internet.

**License**: [MIT-Tenno License](LICENSE), based on the MIT License. Free to use, modify and redistribute, with no warranty. When distributing derivative works, follow item 3 of the license. Each stored model remains under its own license.
