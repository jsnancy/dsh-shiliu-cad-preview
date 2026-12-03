# 十六 CAD

在 DeepSeek Harness 的侧栏里直接打开 DWG / DXF 图纸。图纸字节只在本机流转：解析、
展开、渲染全部在浏览器内的 Rust/WebAssembly 核里完成，没有任何上传。

[English](DETAIL.md) · 简体中文 · [繁體中文](DETAIL.zh-TW.md) · [日本語](DETAIL.ja.md) · [한국어](DETAIL.ko.md) · [Deutsch](DETAIL.de.md) · [Français](DETAIL.fr.md) · [العربية](DETAIL.ar.md)

## 界面

侧栏点 **十六 CAD** 打开主面板，左边是图纸列表，右边是看图区。

![十六 CAD 面板，深色主题](https://raw.githubusercontent.com/jsnancy/dsh-shiliu-cad-preview/main/assets/screenshot-cad.png)

![十六 CAD 面板，浅色主题](https://raw.githubusercontent.com/jsnancy/dsh-shiliu-cad-preview/main/assets/screenshot-cad-light.png)

图纸列表分三组：**图纸**（内置示例）、**我的图纸**（`$DSH_HOME/shiliu-cad/files/`
下的本机文件）、**最近**（按打开时间，最多 24 条）。底部是外观切换（自动 / 浅色 /
深色）与 **打开本地文件**。

## 能做什么

- 打开 DWG（R2004 / R2010 容器）与 ASCII DXF，显示线段、圆弧、多段线、填充、文字、
  块实例、属性文字、尺寸标注（尺寸线 / 箭头 / 标注文字）
- 颜色按图纸自身的图层色渲染；深/浅色主题只切换背景
- 滚轮以光标为不动点缩放、左键拖拽平移、双击显示全图、触摸双指缩放
- `Alt`/`Option` 单击两次测量距离与方位角，`Esc` 清除
- 单击选中线段并高亮（Shift/Cmd 多选，最多 64 段），Esc 或点空白清空；选择粒度是「段」
- 打开大图时解析在 module worker 里进行，页面保持可交互；静止时不重绘
- 图纸空间「布局」可先用命令行导出再打开（见下方限制）

## 怎么用

1. 侧栏点 **十六 CAD**。
2. 选一张图纸（内置示例或本机文件），面板按插件同款视图页打开；也可以点
   **打开本地文件**或把 `.dwg` / `.dxf` 拖进看图区。

图纸文件放在 `$DSH_HOME/shiliu-cad/files/`，单次上传上限 300 MB。

## 性能（真实图纸，Apple M5 / Metal，1440×940）

| 图纸 | 段 | 文字 | 填充 | 一帧 | wasm 堆峰值 |
| --- | --- | --- | --- | --- | --- |
| AC-02-D_t8.dwg | 3,431,058 | 1,902 | 2,261 | 9.6 ms | 98 MB |
| AC-02-ES_t8.dwg | 5,009,197 | 6,531 | 790 | 14.3 ms | 124 MB |

解码（约 30 ms）全部发生在 worker 里，主线程只做 GPU 上传，打开期间没有超过 54 ms 的
长任务。

## 限制

- DWG 目前覆盖 R2004 / R2010 容器族。
- DWG 里引用外部光栅文件的图像实体暂不绘制；DXF 的 SPLINE、3DFACE、外部参照、
  SHX 字体同样暂不支持。
- 预览渲染模型空间，尺寸标注的线、箭头、文字已完整展开；图纸空间「布局」可用
  `dwg-rs <file> --tocads <out> --paper` 导出后再打开，预览本身不切换布局。
- 单个场景上限受 wasm32 地址空间约束，实测 500 万段图纸正常。
