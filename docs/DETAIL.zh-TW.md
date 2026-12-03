# 十六 CAD

在 DeepSeek Harness 側欄直接開啟 DWG / DXF 圖面。圖面位元組只留在你的機器上：解析、
展開與算圖都在頁面內的 Rust/WebAssembly 核心中完成，不會有任何上傳。

[English](DETAIL.md) · [简体中文](DETAIL.zh-CN.md) · 繁體中文 · [日本語](DETAIL.ja.md) · [한국어](DETAIL.ko.md) · [Deutsch](DETAIL.de.md) · [Français](DETAIL.fr.md) · [العربية](DETAIL.ar.md)

## 介面

在側欄點 **十六 CAD** 開啟面板：左邊是圖面清單，右邊是檢視區。

![十六 CAD 面板，深色主題](https://raw.githubusercontent.com/jsnancy/dsh-shiliu-cad-preview/main/assets/screenshot-cad.png)

![十六 CAD 面板，淺色主題](https://raw.githubusercontent.com/jsnancy/dsh-shiliu-cad-preview/main/assets/screenshot-cad-light.png)

清單分為三組：**图纸**（圖面）是內建範例；**我的图纸**（我的圖面）是
`$DSH_HOME/shiliu-cad/files/` 下的本機檔案；**最近**則依開啟時間排序，最多 24 筆。
底部是外觀切換（自動 / 淺色 / 深色）與 **打开本地文件**（開啟本機檔案）。

## 功能

- 開啟 DWG（R2004 / R2010 容器）與 ASCII DXF，繪製線段、圓弧、聚合線、填充、文字、
  圖塊插入、屬性文字與尺寸標註（尺寸線、箭頭、標註文字）
- 顏色取自圖面本身的圖層色；深色/淺色主題只切換背景
- 滾輪以游標為中心縮放、拖曳可平移、雙擊可顯示全圖、雙指可縮放
- `Alt`/`Option` 加兩次點擊可量測距離與方位角；`Esc` 可清除
- 點一下線段即可選取並醒目提示（Shift/Cmd 最多可加選到 64 段）；`Esc` 或點空白處
  可清除選取——選取粒度為一個線段
- 大圖會在 module worker 中解析，頁面保持可互動；沒有操作時不會重繪
- 圖紙空間的配置可從命令列匯出後再開啟（見「限制」）

## 怎麼用

1. 在側欄點 **十六 CAD**。
2. 挑一張圖面（內建範例或本機檔案），面板會用此外掛提供的檢視頁開啟圖面；也可以
   按 **打开本地文件**（開啟本機檔案），或把 `.dwg` / `.dxf` 拖進檢視區。

圖面放在 `$DSH_HOME/shiliu-cad/files/`；單次上傳上限為 300 MB。

## 效能（真實圖面，Apple M5 / Metal，1440×940）

| 圖面 | 段 | 文字 | 填充 | 一幀 | wasm 堆積峰值 |
| --- | --- | --- | --- | --- | --- |
| AC-02-D_t8.dwg | 3,431,058 | 1,902 | 2,261 | 9.6 ms | 98 MB |
| AC-02-ES_t8.dwg | 5,009,197 | 6,531 | 790 | 14.3 ms | 124 MB |

解碼（約 30 ms）完全在 worker 中進行，主執行緒只負責 GPU 上傳，因此開啟圖面期間不會
有超過 54 ms 的長時間任務。

## 限制

- DWG 目前涵蓋 R2004 / R2010 容器系列。
- 參照外部光柵檔案的影像物件目前還不會繪製；DXF 的 SPLINE、3DFACE、外部參考與 SHX
  字型同樣尚未支援。
- 預覽算繪模型空間，尺寸標註的線、箭頭與文字都已完整展開；圖紙空間的配置可用
  `dwg-rs <file> --tocads <out> --paper` 匯出後再開啟，預覽本身不會切換配置。
- 單一場景受 wasm32 位址空間限制；5 M 段的圖面已實測可正常運作。
