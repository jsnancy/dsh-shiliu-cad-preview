# 十六 CAD · dsh-shiliu-cad-preview

在 DeepSeek Harness 里直接查看、预览与编辑 CAD 图纸。  
View, preview and edit CAD drawings right inside DeepSeek Harness.

[中文](#中文) · [English](#english)

## 中文

十六 CAD 只做**集成**：DWG 解析、光栅化渲染、缩放平移、拾取高亮、删除撤销、主题切换、
PNG 导出这些能力全部在核心组件 [`shiliu-cad-core`](https://www.npmjs.com/package/shiliu-cad-core)
里（用 [NSGo](https://github.com/nsgo-dev/nsgo) 编译成 WebAssembly）。核心组件升级后，
本插件跟随升级即可获得新能力，插件本身不需要改渲染逻辑。

![CAD 视图：内置示例 DG9 洞门加固 4 种布桩](assets/screenshot-cad.png)

### 安装

插件市场里搜 **十六 CAD**（收录后），或直接用命令行：

```sh
dsh plugin --profile web add dsh-shiliu-cad-preview
```

（把 `web` 换成宿主实际使用的 profile 名，桌面端用 `desktop`。）

手工安装时在 profile 目录里：

```bash
npm i dsh-shiliu-cad-preview
```

然后在 profile 的 `cordis.yml` 里加上：

```yaml
- insert:
    - id: shiliu-cad-preview
      name: dsh-shiliu-cad-preview
      config: {}
```

`shiliu-cad-core` 会作为依赖自动装上（约 51 MB，含 wasm 构建产物）。

### 使用

打开 DSH 后，在输入框下方会出现「十六 CAD」按钮；点开是一个全屏面板：

- 左侧是文件清单：内置示例直接点开，`$DSH_HOME/shiliu-cad/files/` 下放的
  `.dwg` / `.dxf` 会出现在「我的图纸」里（外部文件预览在下一版接入）。
- 右侧是 CAD 视图：滚轮缩放、拖动平移、单击选中线段、工具栏删除/撤销、
  主题切换、导出当前视图为 PNG。

### 配置

| 字段 | 说明 |
| --- | --- |
| `config.distDir` | 覆盖核心组件 dist 目录。默认从 `shiliu-cad-core` 包自动定位，也可用环境变量 `SHILIU_CAD_DIST`。 |

### 路由

插件通过 DSH 的 `webServer` 暴露这些路由，全部挂在 `/shiliu-cad/` 下：

| 路由 | 说明 |
| --- | --- |
| `GET /shiliu-cad/dist/<file>` | 转发 `shiliu-cad-core` 的构建产物（wasm / loader / 样式），逐文件注册 |
| `GET /shiliu-cad/api/files` | 文件清单（内置示例 + 用户目录），返回 `{ ok, coreReady, files }` |
| `GET /shiliu-cad/view?doc=N` | iframe 承载页，按序号打开内置示例 |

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
dsh plugin --profile web add dsh-shiliu-cad-preview
```

(or `desktop` for the desktop app). Manually: `npm i dsh-shiliu-cad-preview` in the
profile directory, then add the entry below to `cordis.yml`:

```yaml
- insert:
    - id: shiliu-cad-preview
      name: dsh-shiliu-cad-preview
      config: {}
```

### Use

A **十六 CAD** button appears under the composer. It opens a full-screen panel:

- Left: drawing list. Built-in samples open directly; `.dwg` / `.dxf` files placed in
  `$DSH_HOME/shiliu-cad/files/` show up under "My drawings" (external file preview
  lands in the next release).
- Right: the CAD view — wheel zoom, drag pan, click to pick a segment, delete/undo in
  the toolbar, dark/light theme, and export the current view as PNG.

### Configuration

| Key | Description |
| --- | --- |
| `config.distDir` | Overrides the core dist directory. Defaults to resolving `shiliu-cad-core`; also settable via `SHILIU_CAD_DIST`. |

### Routes

| Route | Description |
| --- | --- |
| `GET /shiliu-cad/dist/<file>` | Serves `shiliu-cad-core` build artifacts (wasm / loader / css), one exact route per file |
| `GET /shiliu-cad/api/files` | Drawing list (built-in + user directory): `{ ok, coreReady, files }` |
| `GET /shiliu-cad/view?doc=N` | iframe host page that opens built-in sample N |

### Platform

Web (the DSH Web GUI) only for now. The NSGo project behind the core also targets
macOS / Windows / Linux / iOS / Android / mini-programs; desktop and mobile shells
are planned.

### License

MIT.
