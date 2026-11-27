# 十六 CAD · dsh-shiliu-cad-preview

在 DeepSeek Harness 里直接查看与编辑 CAD 图纸。界面跟随歸藏设计（Swiss / IKB）：
左侧菜单，右侧图纸。

![十六 CAD 面板](https://raw.githubusercontent.com/jsnancy/dsh-shiliu-cad-preview/main/assets/screenshot-cad.png)

[中文](#中文) · [English](#english)

## 中文

DWG 解析、光栅渲染、缩放平移、拾取高亮、删除撤销、PNG 导出这些能力都在核心组件
[`shiliu-cad-core`](https://www.npmjs.com/package/shiliu-cad-core) 里（用
[NSGo](https://github.com/nsgo-dev/nsgo) 编译成 WebAssembly）。插件只做集成，
核心升级后跟随升级即可获得新能力。

### 安装

```sh
dsh plugin --profile desktop add dsh-shiliu-cad-preview
```

`shiliu-cad-core` 作为依赖自动安装（约 51 MB，含 wasm 产物）。插件按「自身依赖树 →
源码仓库 `../packages/shiliu-cad-core` → `$DSH_HOME/profiles/*/node_modules/`」的顺序
找它的 `dist`。

用 `link:` 开发时 pnpm 不会替插件装依赖，需要在同一 profile 里也 link 核心包，否则
面板会报「CAD 组件加载失败」：

```sh
pnpm add shiliu-cad-core@link:/path/to/shiliu-cad-core
```

### 使用

侧栏点 **十六 CAD** 打开主面板。

左栏：

- **图纸** — 内置示例图纸。
- **我的图纸** — `$DSH_HOME/shiliu-cad/files/` 下的 `.dwg` / `.dxf`，以及你选入的图纸。
- **最近** — 最近打开的 24 个图纸，跨会话保留。
- **打开本地文件** — 选本机图纸，也可以直接把文件拖进右侧视图。

右栏：滚轮缩放、拖动平移、单击拾取、删除 / 撤销、导出当前视图为 PNG。图纸字节只在
本机解析，不上传。

底部 **自动 / 浅色 / 深色** 控制外观：自动跟随系统，手动选择会记住，并同时作用于
面板与 CAD 画布。

### 配置

| 字段 | 说明 |
| --- | --- |
| `config.distDir` | 覆盖核心组件 dist 目录；也可用环境变量 `SHILIU_CAD_DIST` |

### 路由

| 路由 | 说明 |
| --- | --- |
| `GET /shiliu-cad/icon.png` | 侧栏图标 |
| `GET /shiliu-cad/dist/<file>` | 核心组件构建产物，逐文件注册 |
| `GET /shiliu-cad/api/files` | 图纸清单 `{ ok, coreReady, files }` |
| `GET /shiliu-cad/api/history` | 最近打开 `{ ok, items }` |
| `POST /shiliu-cad/api/upload?name=` | 上传图纸，请求体是原始字节 |
| `POST /shiliu-cad/api/open` | 记录一次打开 |
| `GET /shiliu-cad/file?src=user:<name>` | 用户图纸的原始字节 |
| `GET /shiliu-cad/view?src=<id>&theme=<dark\|light>` | iframe 承载页 |

`src` 为 `builtin:<序号>` 或 `user:<文件名>`；上传上限 300 MB，只收 `.dwg` / `.dxf`。

### 许可

MIT。

## English

DWG parsing, rasterization, zoom/pan, picking, delete/undo and PNG export all live in
[`shiliu-cad-core`](https://www.npmjs.com/package/shiliu-cad-core), a WebAssembly build
compiled with [NSGo](https://github.com/nsgo-dev/nsgo). The plugin is only the
integration layer.

### Install

```sh
dsh plugin --profile desktop add dsh-shiliu-cad-preview
```

`shiliu-cad-core` ships as a dependency (~51 MB with the wasm build). The plugin looks
for its `dist` in this order: the plugin's own dependency tree →
`../packages/shiliu-cad-core` in the source repo → `$DSH_HOME/profiles/*/node_modules/`.

With a `link:` install pnpm does not install the plugin's dependencies, so link the
core into the same profile as well — otherwise the panel reports
"CAD component failed to load":

```sh
pnpm add shiliu-cad-core@link:/path/to/shiliu-cad-core
```

### Use

Open **十六 CAD** from the sidebar.

Left: **Drawings** (built-in samples), **Mine** (`.dwg` / `.dxf` under
`$DSH_HOME/shiliu-cad/files/` plus anything you pick), **Recent** (last 24, kept
across sessions), and **Open local file** — or drop a file on the view.

Right: wheel to zoom, drag to pan, click to pick, delete/undo, export the current view
as PNG. Drawing bytes are parsed on this machine and never uploaded.

**Auto / Light / Dark** at the bottom controls the appearance; a manual choice is
remembered and applies to both the panel and the canvas.

### Configuration

| Key | Description |
| --- | --- |
| `config.distDir` | Overrides the core dist directory; or set `SHILIU_CAD_DIST` |

### Routes

| Route | Description |
| --- | --- |
| `GET /shiliu-cad/icon.png` | Sidebar icon |
| `GET /shiliu-cad/dist/<file>` | Core build artifacts, one exact route per file |
| `GET /shiliu-cad/api/files` | Drawing list: `{ ok, coreReady, files }` |
| `GET /shiliu-cad/api/history` | Recently opened: `{ ok, items }` |
| `POST /shiliu-cad/api/upload?name=` | Upload a drawing; the body is the raw file |
| `POST /shiliu-cad/api/open` | Record an open |
| `GET /shiliu-cad/file?src=user:<name>` | Raw bytes of a user drawing |
| `GET /shiliu-cad/view?src=<id>&theme=<dark\|light>` | iframe host page |

`src` is `builtin:<n>` or `user:<name>`. Uploads are capped at 300 MB and accept
`.dwg` / `.dxf` only.

### License

MIT.
