# 十六 CAD · dsh-shiliu-cad-preview

Open DWG / DXF drawings inside DeepSeek Harness. Parsing and rendering run in the page, in
the Rust/WebAssembly core
[`shiliu-cad-core`](https://www.npmjs.com/package/shiliu-cad-core) — drawing bytes are never
uploaded and no CAD server is involved.

English · [简体中文](README.zh-CN.md) · [繁體中文](README.zh-TW.md) · [日本語](README.ja.md) · [한국어](README.ko.md) · [Deutsch](README.de.md) · [Français](README.fr.md) · [العربية](README.ar.md)

<img src="https://raw.githubusercontent.com/jsnancy/dsh-shiliu-cad-preview/main/assets/screenshot-cad.png" alt="The 十六 CAD panel in the dark theme" width="900">

The panel, the drawing list and the viewer share one sidebar panel; the shot above shows the
built-in sample drawing in the dark theme.

<img src="https://raw.githubusercontent.com/jsnancy/dsh-shiliu-cad-preview/main/assets/screenshot-cad-light.png" alt="The 十六 CAD panel in the light theme" width="900">

The light theme only flips the background — colors still come from the drawing's own layers.

## Install

```sh
dsh plugin --profile desktop add dsh-shiliu-cad-preview
```

You can also search for `dsh-shiliu-cad-preview` under **Plugins**. `shiliu-cad-core` is
installed as a dependency (about 10 MB unpacked: a 3.6 MB wasm binary, the 6.2 MB built-in
sample drawing, and roughly 180 KB of scripts).

## Usage

Click **十六 CAD** in the sidebar and pick a drawing:

- Built-in sample: `AC-02-D_t8.dwg` (3.43 M segments, 1,902 texts, 2,261 fills)
- Local files: `.dwg` / `.dxf` under `$DSH_HOME/shiliu-cad/files/`; you can also press
  **打开本地文件** in the panel or drop a file onto the viewer
- Recent: drawings sorted by last open time (at most 24 entries)

Interaction: the wheel zooms around the cursor, dragging pans, double-click fits the drawing,
two fingers pinch on touch screens; `Alt`/`Option` plus two clicks measures distance and bearing,
`Esc` clears. The bottom of the panel switches between **自动 / 浅色 / 深色**
(auto / light / dark); auto follows the system appearance.

## What it does

- DWG (R2004 / R2010 containers) and ASCII DXF: lines, arcs, polylines, fills, text, block
  instances, attribute text, dimensions, linetypes (dash patterns) and line weights
- Click a segment to highlight it (Shift/Cmd adds up to 64 segments); `Esc` or a click on empty
  space clears the selection
- Colors come from the drawing's own layer colors; the dark/light theme only switches the
  background
- Opening a large drawing parses in a module worker, while the main thread only uploads and
  renders
- Chunked scene (`.cads` v3) with per-chunk culling: pan and zoom never re-rasterize the page,
  and nothing is redrawn while the view is still

## Performance (real drawings, Apple M5 / Metal, 1440×940)

| drawing | segments | texts | fills | frame | wasm heap peak |
| --- | --- | --- | --- | --- | --- |
| AC-02-D_t8.dwg (6.2 MB) | 3,431,058 | 1,902 | 2,261 | 9.6 ms | 98 MB |
| AC-02-ES_t8.dwg (1.3 MB) | 5,009,197 | 6,531 | 790 | 14.3 ms | 124 MB |

Decoding a large drawing (about 30 ms) happens in the worker; the main thread only carries the
GPU upload, so the panel stays interactive while a drawing opens.

## Limits

- DWG support covers the R2004 / R2010 container families; image entities that reference
  external raster files, and paper-space layout viewports, are not drawn yet.
- DXF SPLINE, 3DFACE, xrefs, standalone ELLIPSE and SHX fonts are not supported yet; hatch
  fills are drawn analytically at 45°.

## License

MIT. The core component `shiliu-cad-core` is Apache-2.0.
