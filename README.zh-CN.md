# 十六 CAD · dsh-shiliu-cad-preview

在 DeepSeek Harness 里直接打开 DWG / DXF 图纸。解析与渲染由 Rust/WebAssembly 核
[`shiliu-cad-core`](https://www.npmjs.com/package/shiliu-cad-core) 在浏览器内完成，
图纸字节不上传，也不需要 CAD 服务端。

[English](README.md) · 简体中文 · [繁體中文](README.zh-TW.md) · [日本語](README.ja.md) · [한국어](README.ko.md) · [Deutsch](README.de.md) · [Français](README.fr.md) · [العربية](README.ar.md)

<img src="https://raw.githubusercontent.com/jsnancy/dsh-shiliu-cad-preview/main/assets/screenshot-cad.png" alt="十六 CAD 面板，深色主题" width="900">

面板、图纸列表与看图区在同一个侧栏面板里；上图为深色主题打开内置示例图纸的样子。

<img src="https://raw.githubusercontent.com/jsnancy/dsh-shiliu-cad-preview/main/assets/screenshot-cad-light.png" alt="十六 CAD 面板，浅色主题" width="900">

浅色主题只切换背景，颜色仍取自图纸自身的图层色。

## 安装

```sh
dsh plugin --profile desktop add dsh-shiliu-cad-preview
```

也可以在 **Plugins** 里搜索 `dsh-shiliu-cad-preview` 安装。`shiliu-cad-core` 作为依赖
自动安装（解包约 10 MB：3.6 MB wasm 产物 + 6.2 MB 内置示例图纸 + 约 180 KB 脚本）。

## 使用

侧栏点 **十六 CAD** 打开主面板，选一张图纸即可：

- 内置示例：`AC-02-D_t8.dwg`（343.1 万段、1,902 处文字、2,261 处填充）
- 本机文件：`$DSH_HOME/shiliu-cad/files/` 下的 `.dwg` / `.dxf`，也可以在面板里点
  **打开本地文件**或把文件拖进看图区
- 最近：面板按最近打开时间列出历史图纸（最多 24 条）

交互：滚轮以光标为不动点缩放、左键拖拽平移、双击显示全图、触摸双指缩放；`Alt`/`Option`
单击两次测量距离与方位角，`Esc` 清除。面板底部可在 **自动 / 浅色 / 深色** 之间切换，
默认跟随系统外观。

## 能力

- DWG（R2004 / R2010 容器）与 ASCII DXF：线段、圆弧、多段线、填充、文字、块实例、
  属性文字、尺寸标注、线型（虚线图案）、线宽
- 单击选中线段并高亮（Shift/Cmd 多选，最多 64 段），Esc 或点空白清空
- 颜色按图纸自身图层色渲染；深/浅色主题只切换背景
- 打开大图时解析在 module worker 里进行，主线程只做 GPU 上传与渲染
- 分块场景（`.cads` v3）+ 逐块剔除：平移缩放不整页重画，静止时不重绘

## 性能（真实图纸，Apple M5 / Metal，1440×940）

| 图纸 | 段 | 文字 | 填充 | 一帧 | wasm 堆峰值 |
| --- | --- | --- | --- | --- | --- |
| AC-02-D_t8.dwg（6.2 MB） | 3,431,058 | 1,902 | 2,261 | 9.6 ms | 98 MB |
| AC-02-ES_t8.dwg（1.3 MB） | 5,009,197 | 6,531 | 790 | 14.3 ms | 124 MB |

打开大图时解码（约 30 ms）全部发生在 worker 里，主线程只承担 GPU 上传，图纸打开期间
面板保持可交互。

## 限制

- DWG 覆盖 R2004 / R2010 容器族；DWG 里引用外部光栅文件的图像实体、图纸空间布局
  视口暂不绘制。
- DXF 的 SPLINE、3DFACE、外部参照、独立 ELLIPSE、SHX 字体暂不支持；图案填充按 45°
  解析式绘制。

## 许可

MIT。核心组件 `shiliu-cad-core` 为 Apache-2.0。
