# 十六 CAD · dsh-shiliu-cad-preview

在 DeepSeek Harness 裡直接開啟 DWG / DXF 圖面。解析與算圖都在頁面內，由 Rust/WebAssembly
核心 [`shiliu-cad-core`](https://www.npmjs.com/package/shiliu-cad-core) 執行——圖面位元組
不會上傳，也不需要任何 CAD 伺服器。

[English](README.md) · [简体中文](README.zh-CN.md) · 繁體中文 · [日本語](README.ja.md) · [한국어](README.ko.md) · [Deutsch](README.de.md) · [Français](README.fr.md) · [العربية](README.ar.md)

<img src="https://raw.githubusercontent.com/jsnancy/dsh-shiliu-cad-preview/main/assets/screenshot-cad.png" alt="十六 CAD 面板，深色主題" width="900">

面板、圖面清單與檢視區其實是同一個側欄面板；上圖是深色主題下開啟內建範例圖面的樣子。

<img src="https://raw.githubusercontent.com/jsnancy/dsh-shiliu-cad-preview/main/assets/screenshot-cad-light.png" alt="十六 CAD 面板，淺色主題" width="900">

淺色主題只切換背景，顏色仍取自圖面本身的圖層。

## 安裝

```sh
dsh plugin --profile desktop add dsh-shiliu-cad-preview
```

也可以在 **Plugins**（外掛）裡搜尋 `dsh-shiliu-cad-preview` 安裝。`shiliu-cad-core` 會
作為相依套件一併安裝（解開後約 10 MB：3.6 MB 的 wasm 二進位檔、6.2 MB 的內建範例
圖面，以及約 180 KB 的指令碼）。

## 使用

在側欄點 **十六 CAD**，再挑一張圖面：

- 內建範例：`AC-02-D_t8.dwg`（3.43 M 段、1,902 處文字、2,261 處填充）
- 本機檔案：`$DSH_HOME/shiliu-cad/files/` 下的 `.dwg` / `.dxf`；也可以在面板裡按
  **打开本地文件**（開啟本機檔案），或把檔案拖進檢視區
- 最近：依最後開啟時間排序的圖面（最多 24 筆）

操作：滾輪以游標為中心縮放、拖曳可平移、雙擊可顯示全圖，觸控螢幕可用雙指縮放；
`Alt`/`Option` 加兩次點擊可量測距離與方位角，`Esc` 可清除。面板底部可在
**自动 / 浅色 / 深色**（自動 / 淺色 / 深色）之間切換；自動會跟隨系統外觀。

## 功能

- 讀取 DWG（R2004 / R2010 容器）與 ASCII DXF：線段、圓弧、聚合線、填充、文字、圖塊插入、
  屬性文字、尺寸標註、線型（虛線樣式）與線寬
- 點一下線段即可選取並醒目提示（Shift/Cmd 最多可加選到 64 段）；`Esc` 或點空白處
  可清除選取
- 顏色取自圖面本身的圖層色；深色/淺色主題只切換背景
- 開啟大圖時，解析在 module worker 中進行，主執行緒只負責上傳與算圖
- 分塊場景（`.cads` v3）搭配逐塊剔除：平移與縮放不會整頁重繪，沒有操作時也不會
  重繪

## 效能（真實圖面，Apple M5 / Metal，1440×940）

| 圖面 | 段 | 文字 | 填充 | 一幀 | wasm 堆積峰值 |
| --- | --- | --- | --- | --- | --- |
| AC-02-D_t8.dwg（6.2 MB） | 3,431,058 | 1,902 | 2,261 | 9.6 ms | 98 MB |
| AC-02-ES_t8.dwg（1.3 MB） | 5,009,197 | 6,531 | 790 | 14.3 ms | 124 MB |

解碼大圖（約 30 ms）在 worker 中進行，主執行緒只承擔 GPU 上傳，因此圖面開啟期間
面板仍可互動。

## 限制

- DWG 的支援涵蓋 R2004 / R2010 容器系列；參照外部光柵檔案的影像物件，以及圖紙空間的
  配置視埠，目前還不會繪製。
- DXF 的 SPLINE、3DFACE、外部參考、獨立 ELLIPSE 與 SHX 字型目前尚未支援；填充圖案
  以 45° 解析式繪製。

## 授權

MIT。核心元件 `shiliu-cad-core` 為 Apache-2.0。
