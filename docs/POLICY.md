# 設計方針 / Design Principles

Model Holder を作り、直すときに守る約束です。新しい機能や変更の提案は、これに合うかどうかで判断します。
*The rules this project follows. Proposals are judged against them. (English below.)*

## 目的
公開されている AI モデルが消えたり手に入らなくなったりする前に、**確かな形で手元に残す**ことです。
モデルを動かすツールではなく、**保管するツール**です。

## 1. 機器を長持ちさせる
- **HDD はスリープさせて使う前提**です。見ているだけ、置いておくだけで HDD を起こしません。
- ディスクを探したり調べ直したりするのは、利用者が「更新」を押したときと、作業中だけです。
- 同じ情報は覚えておき、何度も読みに行きません。

## 2. データを守る
- 書きかけのファイルは本物の名前にしません（`.partial`）。照合（SHA256）が済んでから確定します。
- 「移動」は、保存先の確認が済んでから元を消します。
- 外した HDD の中身は「手元に無い」として扱います。保管庫を別に保管しているときなどは、利用者が「問題ない」と印を付けます。
- 消すのは、必ず利用者が選んだときだけです。ツールが勝手に消すことはありません。
- 保管庫はふつうのフォルダーです。このツールが無くなっても中身を取り出せます。

## 3. 利用者の手間を減らす
- ツールが自分で直せることは、自分で直します（例：フォルダー名が変わったら探し直す）。
- 前回の選択を引き継ぎますが、確認を省略するために使うのではありません。
- 一人のための特別な作りにせず、**誰の環境でも同じように動く**ように作ります。

## 4. 分かりやすく
- 専門用語は避けるか、その場で説明します（「？」ボタン）。
- 「多い・少ない」のような主観の判定は出しません。容量などの事実だけを示します。
- 文字付きのボタンを並べすぎません。アイコンと配置で分かるようにします。
- 操作で画面の大きさが変わって、ボタンの位置がずれないようにします。
- PC でもスマホでも使えるようにし、遅いスマホ向けの軽量表示も用意します。

## 5. 勝手なことをしない
- ブラウザを勝手に開きません。
- このツールから起動した Ollama は、裏で動かして画面に居座らせません。
- Ollama などほかのソフトに関わるのは最小限です。止める・起動し直すのは、利用者がボタンを押して確認したときだけです。
- 同じ設定で 2 つ同時には動きません。ほかのソフトが使っているポートにも重ねて開きません。
- API キーは、その持ち主のサイト（Hugging Face・Civitai）にだけ、暗号化された通信（https）で送ります。似た名前のサイトや転送先には送りません。

## 6. 単純に保つ
- 複雑な仕組みはバグのもとです。同じ結果が得られるなら単純なほうを選びます。
- 追加のライブラリを使わず、Python の標準機能だけで動かします。
- RAID のような、ほかの専門ソフトの仕事はやりません。

## 範囲外（やらないこと）
- モデルを動かすこと（推論）。
- 複数の HDD をまとめて速くする仕組み（RAID）。
- インターネットへの公開（家のネットワーク専用です）。

---

## English

**Goal:** Keep verified copies of public AI models before they disappear. This is a *storage* tool, not a runtime.

1. **Hardware longevity.** HDDs are assumed to sleep. Viewing the UI never wakes them. Disks are scanned only on an explicit refresh or during a job.
2. **Data safety.** Files stay `.partial` until SHA256 is verified. A move deletes the source only after the copy is verified. Unplugged vaults count as "not at hand" unless the user marks them OK. Nothing is deleted without the user's choice. Vaults are plain folders, readable without this tool.
3. **Less work for the user.** Fix automatically what can be fixed (e.g. renamed folders). Remember previous choices without skipping confirmations. Build for everyone's setup, never one person's.
4. **Clarity.** Plain words with inline help. Facts instead of subjective judgments. Few text buttons. No layout jumps. Works on PC and phone, with a lite mode for slow phones.
5. **No surprises.** Never open browsers on its own. Ollama started by the tool runs in the background. Other software (including Ollama) is touched only minimally: it is stopped or restarted only when you press the button and confirm. Only one copy runs per settings folder, and ports used by other apps are never shared. API keys go only to their own site over https, never to look-alike domains or redirect targets.
6. **Keep it simple.** Prefer the simpler design. Use the Python standard library only. Leave RAID and other specialist jobs to other software.

**Out of scope:** running models, RAID, internet exposure.
