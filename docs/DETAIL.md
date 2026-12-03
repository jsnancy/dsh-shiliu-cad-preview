# 十六 CAD

Open DWG / DXF drawings right in the DeepSeek Harness sidebar. Drawing bytes stay on your
machine: parsing, expansion and rendering all happen in the in-page Rust/WebAssembly core,
with nothing uploaded.

English · [简体中文](DETAIL.zh-CN.md) · [繁體中文](DETAIL.zh-TW.md) · [日本語](DETAIL.ja.md) · [한국어](DETAIL.ko.md) · [Deutsch](DETAIL.de.md) · [Français](DETAIL.fr.md) · [العربية](DETAIL.ar.md)

## Interface

Click **十六 CAD** in the sidebar to open the panel: the drawing list sits on the left, the
viewer on the right.

![The 十六 CAD panel, dark theme](https://raw.githubusercontent.com/jsnancy/dsh-shiliu-cad-preview/main/assets/screenshot-cad.png)

![The 十六 CAD panel, light theme](https://raw.githubusercontent.com/jsnancy/dsh-shiliu-cad-preview/main/assets/screenshot-cad-light.png)

The list has three groups: **图纸** (the built-in sample), **我的图纸** (local files under
`$DSH_HOME/shiliu-cad/files/`) and **最近** (by open time, at most 24 entries). The bottom
holds the appearance switch (auto / light / dark) and **打开本地文件**.

## What it does

- Opens DWG (R2004 / R2010 containers) and ASCII DXF, drawing lines, arcs, polylines, fills,
  text, block instances, attribute text and dimensions (dimension lines, arrows, labels)
- Colors come from the drawing's own layer colors; the dark/light theme only switches the
  background
- The wheel zooms around the cursor, dragging pans, double-click fits, two fingers pinch
- `Alt`/`Option` plus two clicks measures distance and bearing; `Esc` clears it
- Click a segment to highlight it (Shift/Cmd adds up to 64 segments); `Esc` or a click on empty
  space clears — the selection granularity is one segment
- Large drawings parse in a module worker while the page stays interactive, and nothing is
  redrawn while the view is still
- Paper-space layouts can be exported from the command line and then opened (see Limits)

## How to use it

1. Click **十六 CAD** in the sidebar.
2. Pick a drawing (the built-in sample or a local file) and the panel opens it in the same view
   page the plugin serves; you can also press **打开本地文件** or drop a `.dwg` / `.dxf` onto
   the viewer.

Drawings live in `$DSH_HOME/shiliu-cad/files/`; a single upload tops out at 300 MB.

## Performance (real drawings, Apple M5 / Metal, 1440×940)

| drawing | segments | texts | fills | frame | wasm heap peak |
| --- | --- | --- | --- | --- | --- |
| AC-02-D_t8.dwg | 3,431,058 | 1,902 | 2,261 | 9.6 ms | 98 MB |
| AC-02-ES_t8.dwg | 5,009,197 | 6,531 | 790 | 14.3 ms | 124 MB |

Decoding (about 30 ms) happens entirely in the worker and the main thread only carries the GPU
upload, so no long task above 54 ms runs while a drawing opens.

## Limits

- DWG support currently covers the R2004 / R2010 container families.
- Image entities that reference external raster files are not drawn yet; DXF SPLINE, 3DFACE,
  xrefs and SHX fonts are unsupported as well.
- The preview renders model space, with dimension lines, arrows and labels fully expanded;
  paper-space layouts can be exported with `dwg-rs <file> --tocads <out> --paper` and opened
  afterwards — the preview itself does not switch layouts.
- A single scene is bounded by the wasm32 address space; a 5 M-segment drawing has been tested
  and works.
