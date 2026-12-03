# 十六 CAD · dsh-shiliu-cad-preview

DeepSeek Harness の中で DWG / DXF 図面をそのまま開けます。解析と描画はページ内の
Rust/WebAssembly コア
[`shiliu-cad-core`](https://www.npmjs.com/package/shiliu-cad-core) で実行されるため、
図面のバイト列がアップロードされることはなく、CAD サーバーも不要です。

[English](README.md) · [简体中文](README.zh-CN.md) · [繁體中文](README.zh-TW.md) · 日本語 · [한국어](README.ko.md) · [Deutsch](README.de.md) · [Français](README.fr.md) · [العربية](README.ar.md)

<img src="https://raw.githubusercontent.com/jsnancy/dsh-shiliu-cad-preview/main/assets/screenshot-cad.png" alt="十六 CAD パネル（ダークテーマ）" width="900">

パネル、図面リスト、ビューアは 1 つのサイドバーパネルにまとまっています。上の画像は
ダークテーマで内蔵サンプル図面を開いた状態です。

<img src="https://raw.githubusercontent.com/jsnancy/dsh-shiliu-cad-preview/main/assets/screenshot-cad-light.png" alt="十六 CAD パネル（ライトテーマ）" width="900">

ライトテーマが切り替えるのは背景だけです。色は図面自身のレイヤ色から取得します。

## インストール

```sh
dsh plugin --profile desktop add dsh-shiliu-cad-preview
```

**Plugins**（プラグイン）から `dsh-shiliu-cad-preview` を検索してインストールすることも
できます。`shiliu-cad-core` は依存関係としてインストールされます（展開後約 10 MB：
3.6 MB の wasm バイナリ、6.2 MB の内蔵サンプル図面、約 180 KB のスクリプト）。

## 使い方

サイドバーで **十六 CAD**（Sixteen CAD）をクリックし、図面を選びます：

- 内蔵サンプル：`AC-02-D_t8.dwg`（3.43 M セグメント、1,902 個のテキスト、2,261 個の
  フィル）
- ローカルファイル：`$DSH_HOME/shiliu-cad/files/` 配下の `.dwg` / `.dxf`。パネルの
  **打开本地文件**（ローカルファイルを開く）を押すか、ビューアにファイルを
  ドロップしても開けます
- 最近：最後に開いた順に並んだ図面（最大 24 件）

操作：ホイールでカーソル位置を中心にズーム、ドラッグでパン、ダブルクリックで図面全体を
表示し、タッチ画面では 2 本指でピンチできます。`Alt`/`Option` を押しながら 2 回
クリックすると距離と方位角を測定でき、`Esc` で解除します。パネル下部で
**自动 / 浅色 / 深色**（自動 / ライト / ダーク）を切り替えられ、自動はシステムの外観に
従います。

## できること

- DWG（R2004 / R2010 コンテナ）と ASCII DXF：線分、円弧、ポリライン、フィル、テキスト、
  ブロック挿入、属性文字、寸法、線種（破線パターン）、線幅
- セグメントをクリックするとハイライトされます（Shift/Cmd で最大 64 セグメントまで
  追加）。`Esc` または空白部分のクリックで選択を解除します
- 色は図面自身のレイヤ色に従います。ダーク／ライトテーマが切り替えるのは背景だけです
- 大きな図面を開くときは module worker で解析し、メインスレッドはアップロードと描画
  だけを担当します
- チャンク化したシーン（`.cads` v3）とチャンク単位のカリング：パンやズームでページ
  全体をラスタライズし直すことはなく、操作していない間は再描画しません

## パフォーマンス（実図面、Apple M5 / Metal、1440×940）

| 図面 | セグメント | テキスト | フィル | フレーム | wasm ヒープのピーク |
| --- | --- | --- | --- | --- | --- |
| AC-02-D_t8.dwg（6.2 MB） | 3,431,058 | 1,902 | 2,261 | 9.6 ms | 98 MB |
| AC-02-ES_t8.dwg（1.3 MB） | 5,009,197 | 6,531 | 790 | 14.3 ms | 124 MB |

大きな図面のデコード（約 30 ms）は worker 内で行われるため、メインスレッドは GPU
アップロードだけを担い、図面を開いている間もパネルは操作できます。

## 制限

- DWG の対応範囲は R2004 / R2010 コンテナ系です。外部ラスタファイルを参照するイメージ
  エンティティと、ペーパー空間のレイアウトビューポートはまだ描画されません。
- DXF の SPLINE、3DFACE、外部参照、単独の ELLIPSE、SHX フォントはまだ未対応です。
  ハッチのフィルは 45° の解析的な塗りつぶしで描画します。

## ライセンス

MIT。コアコンポーネント `shiliu-cad-core` は Apache-2.0 です。
