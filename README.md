# 十六 CAD · dsh-shiliu-cad-preview

在 DeepSeek Harness 里直接查看、预览与编辑 CAD 图纸。  
View, preview and edit CAD drawings right inside DeepSeek Harness.

[中文](#中文) · [English](#english)

## 中文

十六 CAD 只做**集成**：DWG 解析、光栅化渲染、缩放平移、拾取高亮、删除撤销、
主题切换、PNG 导出这些能力全部在核心组件 [`shiliu-cad-core`](https://www.npmjs.com/package/shiliu-cad-core)
里（用 [NSGo](https://github.com/nsgo-dev/nsgo) 编译成 WebAssembly）。核心组件升级后，
本插件跟随升级即可获得新能力，插件本身不需要改渲染逻辑。

![CAD 视图](assets/screenshot-cad.png)

### 安装

插件市场里搜 **十六 CAD**，或直接用命令行：

```sh
dsh plugin --profile desktop add dsh-shiliu-cad-preview
```

（把 `desktop` 换成宿主实际使用的 profile 名。）

`shiliu-cad-core` 会作为依赖自动装上（约 51 MB，含 wasm 构建产物）。插件按以下
顺序找它的 `dist`：插件自身依赖树 → 源码仓库的 `../packages/shiliu-cad-core` →
`$DSH_HOME/profiles/*/node_modules/`。

用 `link:` 方式开发时 pnpm 不会替插件装依赖，需要在同一个 profile 里也 link 一下
核心包，否则面板会报「CAD 组件加载失败」：

```bash
pnpm add shiliu-cad-core@link:/path/to/shiliu-cad-core
```

### 使用

点侧栏的 **十六 CAD** 打开主面板，界面参照歸藏设计（Swiss / IKB 风）：左侧菜单，
右侧内容。

左侧菜单：

- **图纸**：内置示例图纸，随组件一起发布。
- **我的图纸**：`$DSH_HOME/shiliu-cad/files/` 下的 `.dwg` / `.dxf`，以及你从本机
  选入的图纸。
- **最近**：最近打开过的 24 个图纸，跨会话保留。
- 底部「打开本地文件」可以从本机选图纸，也可以直接把文件拖进右侧视图。

右侧是 CAD 视图：滚轮缩放、拖动平移、单击选中线段、工具栏删除/撤销、导出当前
视图为 PNG。图纸字节只在本机解析，不会上传到任何服务。

底部三档 **自动 / 浅色 / 深色** 控制外观：自动跟随系统，手动选择会记住，并同时
作用到面板与 CAD 画布（组件启动时读取宿主传入的外观）。

### 配置

| 字段 | 说明 |
| --- | --- |
| `config.distDir` | 覆盖核心组件 dist 目录。默认从 `shiliu-cad-core` 包自动定位，也可用环境变量 `SHILIU_CAD_DIST`。 |

### 路由

插件通过 DSH 的 `webServer` 暴露这些路由，全部挂在 `/shiliu-cad/` 下：

| 路由 | 说明 |
| --- | --- |
| `GET /shiliu-cad/icon.png` | 侧栏手绘风图标 |
| `GET /shiliu-cad/dist/<file>` | 转发 `shiliu-cad-core` 的构建产物（wasm / loader / 样式），逐文件注册 |
| `GET /shiliu-cad/api/files` | 图纸清单（内置 + 用户目录），返回 `{ ok, coreReady, files }` |
| `GET /shiliu-cad/api/history` | 最近打开，返回 `{ ok, items }` |
| `POST /shiliu-cad/api/upload?name=` | 上传图纸，请求体是原始字节，落盘到用户目录 |
| `POST /shiliu-cad/api/open` | 记录一次打开（`{ src, name, size }`） |
| `GET /shiliu-cad/file?src=user:<name>` | 用户图纸的原始字节 |
| `GET /shiliu-cad/view?src=<id>&theme=<dark\|light>` | iframe 承载页：把字节交给组件再挂载 |

`src` 取 `builtin:<序号>` 或 `user:<文件名>`。上传上限 300 MB，只接受 `.dwg` / `.dxf`。

### 平台

当前只提供 Web 端（DSH 的 Web GUI）。核心组件的 NSGo 工程本身可编译到 macOS /
Windows / Linux / iOS / Android / 小程序，桌面与移动端封装在后续版本接入。

### 市场收录

插件已提交到 [awesome-dsh-plugin](https://github.com/awesome-dsh-plugin/awesome-dsh-plugin/pull/19327)，
合并后 `dsh-plugin-catalog` 索引会收录，插件市场与 Discover 页即可搜到。

### 许可

MIT。

## English

**十六 CAD (Sixteen CAD)** is a thin integration layer. DWG parsing, rasterization,
zoom/pan, segment picking, delete/undo, theme switching and PNG export all live in
[`shiliu-cad-core`](https://www.npmjs.com/package/shiliu-cad-core), a WebAssembly
build compiled with [NSGo](https://github.com/nsgo-dev/nsgo). Upgrading the core is
enough to gain new rendering abilities — the plugin never re-implements them.

### Install

```sh
dsh plugin --profile desktop add dsh-shiliu-cad-preview
```

`shiliu-cad-core` ships as a regular dependency (~51 MB with the wasm build). The
plugin looks for its `dist` in this order: the plugin's own dependency tree →
`../packages/shiliu-cad-core` in the source repo → `$DSH_HOME/profiles/*/node_modules/`.

With a `link:` install pnpm does not install the plugin's dependencies, so link the
core into the same profile as well — otherwise the panel reports
"CAD component failed to load":

```bash
pnpm add shiliu-cad-core@link:/path/to/shiliu-cad-core
```

### Use

Open **十六 CAD** from the sidebar. The panel follows the Guizang (Swiss / IKB)
style: a menu on the left, the drawing on the right.

Left menu:

- **Drawings** — built-in samples that ship with the core.
- **Mine** — `.dwg` / `.dxf` under `$DSH_HOME/shiliu-cad/files/`, plus anything you
  pick from this machine.
- **Recent** — the last 24 opened drawings, kept across sessions.
- **Open local file** at the bottom, or drop a file straight onto the view.

On the right: wheel to zoom, drag to pan, click to pick a segment, delete/undo from
the toolbar, export the current view as PNG. Drawing bytes are parsed on this machine
and never uploaded.

The **Auto / Light / Dark** switch at the bottom controls the appearance: Auto follows
the system, a manual choice is remembered, and both the panel and the CAD canvas use
the same scheme (the core reads it from the host page on startup).

### Configuration

| Key | Description |
| --- | --- |
| `config.distDir` | Overrides the core dist directory. Defaults to resolving `shiliu-cad-core`; also settable via `SHILIU_CAD_DIST`. |

### Routes

| Route | Description |
| --- | --- |
| `GET /shiliu-cad/icon.png` | Hand-drawn sidebar icon |
| `GET /shiliu-cad/dist/<file>` | Serves `shiliu-cad-core` build artifacts (wasm / loader / css), one exact route per file |
| `GET /shiliu-cad/api/files` | Drawing list (built-in + user directory): `{ ok, coreReady, files }` |
| `GET /shiliu-cad/api/history` | Recently opened: `{ ok, items }` |
| `POST /shiliu-cad/api/upload?name=` | Upload a drawing; the body is the raw file, stored in the user directory |
| `POST /shiliu-cad/api/open` | Record an open (`{ src, name, size }`) |
| `GET /shiliu-cad/file?src=user:<name>` | Raw bytes of a user drawing |
| `GET /shiliu-cad/view?src=<id>&theme=<dark\|light>` | iframe host page: hands the bytes to the component and mounts it |

`src` is `builtin:<n>` or `user:<name>`. Uploads are capped at 300 MB and accept
`.dwg` / `.dxf` only.

### Platform

Web (the DSH Web GUI) only for now. The NSGo project behind the core also targets
macOS / Windows / Linux / iOS / Android / mini-programs; desktop and mobile shells
are planned.

### License

MIT.
