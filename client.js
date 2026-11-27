window.__ModuleLoader__.load({
  id: 'dsh-shiliu-cad-preview',
  factory(require) {
    const React = require('react')
    const h = React.createElement

    const FILES = '/shiliu-cad/api/files'
    const ICON_URL = '/shiliu-cad/icon.png?v=1'
    const HISTORY = '/shiliu-cad/api/history'
    const OPEN = '/shiliu-cad/api/open'
    const UPLOAD = '/shiliu-cad/api/upload'
    const VIEW = (src, theme) =>
      `/shiliu-cad/view?src=${encodeURIComponent(src)}&theme=${theme === 'dark' ? 'dark' : 'light'}`
    // 外观偏好：auto 跟随系统，light / dark 手动锁定。存本机，重开面板仍沿用。
    const THEME_KEY = 'shiliu-cad-theme'

    const TEXT = {
      zh: {
        title: '十六 CAD',
        sub: 'shiliu-cad-preview',
        groupDrawings: '图纸',
        groupMine: '我的图纸',
        groupRecent: '最近',
        open: '打开本地文件',
        note: '.dwg / .dxf · 本机解析，不上传',
        hint: '滚轮缩放 · 拖动平移 · 单击拾取',
        ready: '组件就绪',
        missing: '组件缺失',
        empty: '还没有自己的图纸',
        emptyHint: '点下面的按钮选一个 .dwg',
        loading: '正在读取图纸…',
        drop: '松手即可载入图纸',
        uploading: '正在载入',
        fail: '载入失败',
        theme: '外观',
        themeAuto: '自动',
        themeLight: '浅色',
        themeDark: '深色',
      },
      en: {
        title: 'Shiliu CAD',
        sub: 'shiliu-cad-preview',
        groupDrawings: 'Drawings',
        groupMine: 'Mine',
        groupRecent: 'Recent',
        open: 'Open local file',
        note: '.dwg / .dxf · parsed on this machine',
        hint: 'Wheel to zoom · drag to pan · click to pick',
        ready: 'Ready',
        missing: 'Core missing',
        empty: 'No drawings yet',
        emptyHint: 'Pick a .dwg below',
        loading: 'Loading drawing…',
        drop: 'Drop to load this drawing',
        uploading: 'Loading',
        fail: 'Failed',
        theme: 'Appearance',
        themeAuto: 'Auto',
        themeLight: 'Light',
        themeDark: 'Dark',
      },
    }

    /** 与归藏设计同一套瑞士风 token：直角、细线、mono 小字、IKB 蓝。 */
    const CSS = `
.scp{width:100%;height:100%;display:grid;grid-template-columns:216px minmax(0,1fr);
  background:var(--scp-paper);color:var(--scp-ink);overflow:hidden;
  font-family:'Inter','Noto Sans SC','PingFang SC','Hiragino Sans GB','Microsoft YaHei',system-ui,sans-serif;
  font-size:13px;line-height:1.5;-webkit-font-smoothing:antialiased}
.scp[data-scheme=dark]{
  --scp-paper:#0c0c0e;--scp-paper-2:#141417;--scp-ink:#f5f5f2;--scp-secondary:#a1a1a6;
  --scp-helper:#6e6e73;--scp-line:#242428;--scp-line-subtle:#1b1b1f;--scp-grey-1:#17171a;
  --scp-accent:#5B7BFF;--scp-accent-ink:#96b0ff;--scp-canvas:#121316;--scp-danger:#ff6b6b}
.scp[data-scheme=light]{
  --scp-paper:#fafaf8;--scp-paper-2:#f0f0ee;--scp-ink:#0a0a0a;--scp-secondary:#525252;
  --scp-helper:#737373;--scp-line:#d4d4d2;--scp-line-subtle:#e0e0e0;--scp-grey-1:#f0f0ee;
  --scp-accent:#002FA7;--scp-accent-ink:#002FA7;--scp-canvas:#f7f7f4;--scp-danger:#c0392b}

.scp-rail{display:flex;flex-direction:column;min-height:0;background:var(--scp-paper);
  border-right:1px solid var(--scp-line-subtle)}
.scp-brand{display:flex;align-items:center;gap:10px;padding:20px 14px 16px;flex:none}
.scp-brand-mark{width:30px;height:30px;flex:none;display:block}
.scp-brand-text{min-width:0}
.scp-brand-name{display:block;font-size:15px;font-weight:600;letter-spacing:-.01em;line-height:1.25}
.scp-brand-sub{display:block;font-family:'JetBrains Mono',ui-monospace,'SF Mono',Menlo,monospace;
  font-size:9.5px;letter-spacing:.04em;color:var(--scp-helper);margin-top:2px;
  overflow:hidden;text-overflow:ellipsis;white-space:nowrap}

.scp-scroll{flex:1;min-height:0;overflow:auto;padding:0 8px 8px}
.scp-scroll::-webkit-scrollbar{width:8px}
.scp-scroll::-webkit-scrollbar-thumb{background:var(--scp-line);border-radius:0}
.scp-group{display:flex;align-items:center;gap:6px;font-family:'JetBrains Mono',ui-monospace,'SF Mono',Menlo,monospace;
  font-size:10.5px;letter-spacing:.1em;text-transform:uppercase;color:var(--scp-helper);
  padding:16px 8px 6px}
.scp-group:first-child{padding-top:2px}
.scp-group-count{margin-left:auto;letter-spacing:0;opacity:.8}

.scp-item{display:flex;align-items:center;gap:8px;width:100%;height:34px;padding:0 8px;
  border:0;border-radius:0;background:transparent;color:var(--scp-secondary);
  font:inherit;font-size:13px;text-align:left;cursor:pointer;transition:background .15s ease,color .15s ease}
.scp-item:hover{background:var(--scp-grey-1);color:var(--scp-ink)}
.scp-item[data-on=true]{background:var(--scp-ink);color:var(--scp-paper)}
.scp-item[data-on=true] .scp-item-meta{opacity:.66}
.scp-item-icon{width:14px;height:14px;flex:none;opacity:.62}
.scp-item[data-on=true] .scp-item-icon{opacity:.95}
.scp-item-name{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-weight:500}
.scp-item-meta{font-family:'JetBrains Mono',ui-monospace,'SF Mono',Menlo,monospace;
  font-size:10px;color:inherit;opacity:.6;flex:none}
.scp-item-ring{width:5px;height:5px;flex:none;background:var(--scp-accent)}
.scp-item[data-on=true] .scp-item-ring{background:var(--scp-paper)}

.scp-empty{padding:6px 8px 2px;color:var(--scp-helper);font-size:12px;line-height:1.6}
.scp-empty small{display:block;font-size:11px;opacity:.8;margin-top:2px}

.scp-foot{flex:none;padding:12px 14px 14px;border-top:1px solid var(--scp-line-subtle)}
.scp-seg{display:flex;gap:1px;margin:0 0 10px;background:var(--scp-line);border:1px solid var(--scp-line)}
.scp-seg button{flex:1;height:26px;padding:0;border:0;border-radius:0;background:var(--scp-paper);
  color:var(--scp-helper);font-family:'JetBrains Mono',ui-monospace,'SF Mono',Menlo,monospace;
  font-size:10.5px;letter-spacing:.04em;cursor:pointer}
.scp-seg button:hover{background:var(--scp-grey-1);color:var(--scp-ink)}
.scp-seg button[data-on=true]{background:var(--scp-ink);color:var(--scp-paper)}
.scp-cta{display:flex;align-items:center;justify-content:center;gap:7px;width:100%;height:34px;
  border:1px solid var(--scp-accent);border-radius:0;background:var(--scp-accent);color:#fff;
  font:inherit;font-size:12.5px;font-weight:500;cursor:pointer;transition:filter .15s ease}
.scp-cta:hover{filter:brightness(1.08)}
.scp-cta:disabled{opacity:.55;cursor:default}
.scp-note{margin-top:8px;font-family:'JetBrains Mono',ui-monospace,'SF Mono',Menlo,monospace;
  font-size:9.5px;line-height:1.6;color:var(--scp-helper);letter-spacing:.01em}
.scp-error{margin-top:8px;color:var(--scp-danger);font-size:11.5px;line-height:1.5;word-break:break-word}

.scp-main{display:flex;flex-direction:column;min-width:0;min-height:0;background:var(--scp-paper-2);position:relative}
.scp-bar{display:flex;align-items:center;gap:10px;height:34px;flex:none;padding:0 14px;
  background:var(--scp-paper);border-bottom:1px solid var(--scp-line-subtle);
  font-family:'JetBrains Mono',ui-monospace,'SF Mono',Menlo,monospace;font-size:10.5px;
  letter-spacing:.02em;color:var(--scp-helper);white-space:nowrap;overflow:hidden}
.scp-bar-file{color:var(--scp-ink);font-weight:500;max-width:40%;overflow:hidden;text-overflow:ellipsis}
.scp-bar-dot{opacity:.5}
.scp-bar-spacer{flex:1}
.scp-bar-state{display:inline-flex;align-items:center;gap:5px;flex:none}
.scp-bar-led{width:5px;height:5px;background:var(--scp-accent)}
.scp-bar-state[data-bad=true]{color:var(--scp-danger)}
.scp-bar-state[data-bad=true] .scp-bar-led{background:var(--scp-danger)}
.scp-frame{flex:1;width:100%;min-height:0;border:0;display:block;background:var(--scp-canvas)}
.scp-drop{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;
  background:color-mix(in srgb,var(--scp-accent) 12%,transparent);
  border:1px solid var(--scp-accent);pointer-events:none;
  font-family:'JetBrains Mono',ui-monospace,'SF Mono',Menlo,monospace;font-size:12px;letter-spacing:.06em;
  color:var(--scp-ink)}
`

    function ensureCSS() {
      if (document.getElementById('scp-style')) return
      const el = document.createElement('style')
      el.id = 'scp-style'
      el.textContent = CSS
      document.head.appendChild(el)
    }

    function detectScheme() {
      try {
        if (window.matchMedia?.('(prefers-color-scheme: dark)').matches) return 'dark'
      } catch {}
      return 'light'
    }

    // 外观偏好读回：auto 跟随系统，light / dark 手动锁定。
    function readThemeMode() {
      try {
        const v = window.localStorage?.getItem(THEME_KEY)
        if (v === 'auto' || v === 'light' || v === 'dark') return v
      } catch {}
      return 'auto'
    }

    function sizeLabel(n) {
      if (!n) return ''
      if (n >= 1024 * 1024) return `${(n / 1024 / 1024).toFixed(1)}MB`
      return `${Math.round(n / 1024)}K`
    }

    function timeLabel(ts) {
      if (!ts) return ''
      const d = new Date(ts)
      const now = new Date()
      const sameDay = d.toDateString() === now.toDateString()
      const hh = String(d.getHours()).padStart(2, '0')
      const mm = String(d.getMinutes()).padStart(2, '0')
      if (sameDay) return `${hh}:${mm}`
      return `${d.getMonth() + 1}/${d.getDate()}`
    }

    function GlyphFile(props) {
      const size = (props && props.size) || 14
      return h('svg', { className: 'scp-item-icon', viewBox: '0 0 16 16', width: size, height: size, 'aria-hidden': 'true', fill: 'none' },
        h('path', { d: 'M3.5 1.5h6l3 3v10h-9z', stroke: 'currentColor', strokeWidth: 1.2 }),
        h('path', { d: 'M9.5 1.5v3h3', stroke: 'currentColor', strokeWidth: 1.2 }),
      )
    }

    function GlyphClock(props) {
      const size = (props && props.size) || 14
      return h('svg', { className: 'scp-item-icon', viewBox: '0 0 16 16', width: size, height: size, 'aria-hidden': 'true', fill: 'none' },
        h('circle', { cx: 8, cy: 8, r: 6, stroke: 'currentColor', strokeWidth: 1.2 }),
        h('path', { d: 'M8 4.6V8l2.4 1.6', stroke: 'currentColor', strokeWidth: 1.2 }),
      )
    }

    function GlyphPlus() {
      return h('svg', { viewBox: '0 0 16 16', width: 14, height: 14, 'aria-hidden': 'true', fill: 'none' },
        h('path', { d: 'M8 3v10M3 8h10', stroke: 'currentColor', strokeWidth: 1.4 }),
      )
    }

    /** 品牌标：深色直角底 + 图纸框 + IKB 蓝圆点，与侧栏图标同一套线条。 */
    function BrandMark() {
      return h('svg', { className: 'scp-brand-mark', viewBox: '0 0 30 30', 'aria-hidden': 'true' },
        h('rect', { x: 0, y: 0, width: 30, height: 30, fill: '#141417' }),
        h('rect', { x: 6.5, y: 7.5, width: 17, height: 15, fill: 'none', stroke: '#f5f5f2', strokeWidth: 1.4 }),
        h('path', { d: 'M8.5 19.5h12', stroke: '#f5f5f2', strokeWidth: 1.2 }),
        h('circle', { cx: 15, cy: 16, r: 2.6, fill: 'none', stroke: '#5B7BFF', strokeWidth: 1.8 }),
      )
    }

    function CadIcon(props) {
      const size = (props && props.size) || 18
      // 手绘风位图图标，和十六校审台一个规格：18px、img 载入、不缩放失真。
      return h('img', {
        className: 'scp-sidebar-icon',
        src: ICON_URL,
        alt: '',
        width: size,
        height: size,
        loading: 'lazy',
        style: { width: size + 'px', height: size + 'px', display: 'block', objectFit: 'contain' },
      })
    }

    function CadPanel(props) {
      ensureCSS()
      const onClose = props && props.onClose
      const [lang, setLang] = React.useState('zh')
      const [themeMode, setThemeMode] = React.useState(readThemeMode)
      const [sysScheme, setSysScheme] = React.useState(detectScheme)
      // auto 时跟系统，手动时以偏好为准；面板与组件用同一个 scheme。
      const scheme = themeMode === 'auto' ? sysScheme : themeMode
      const [files, setFiles] = React.useState(null)
      const [history, setHistory] = React.useState([])
      const [coreReady, setCoreReady] = React.useState(true)
      const [active, setActive] = React.useState('builtin:0')
      const [busy, setBusy] = React.useState('')
      const [error, setError] = React.useState('')
      const [dropping, setDropping] = React.useState(false)
      const inputRef = React.useRef(null)
      const t = TEXT[lang] || TEXT.zh

      React.useEffect(() => {
        let alive = true
        fetch(FILES, { cache: 'no-store' })
          .then((r) => r.json())
          .then((d) => {
            if (!alive) return
            setFiles(d.files || [])
            setCoreReady(d.coreReady !== false)
          })
          .catch(() => { if (alive) { setFiles([]); setCoreReady(false) } })
        fetch(HISTORY, { cache: 'no-store' })
          .then((r) => r.json())
          .then((d) => { if (alive && d.ok) setHistory(d.items || []) })
          .catch(() => {})
        return () => { alive = false }
      }, [])

      React.useEffect(() => {
        const mq = window.matchMedia?.('(prefers-color-scheme: dark)')
        if (!mq) return undefined
        const on = () => setSysScheme(mq.matches ? 'dark' : 'light')
        mq.addEventListener?.('change', on)
        return () => mq.removeEventListener?.('change', on)
      }, [])

      const pickTheme = React.useCallback((mode) => {
        setThemeMode(mode)
        try { window.localStorage?.setItem(THEME_KEY, mode) } catch {}
      }, [])

      React.useEffect(() => {
        if (!onClose) return undefined
        const onKey = (e) => { if (e.key === 'Escape') onClose() }
        window.addEventListener('keydown', onKey)
        return () => window.removeEventListener('keydown', onKey)
      }, [onClose])

      const markOpen = React.useCallback((src, name, size) => {
        setActive(src)
        fetch(OPEN, {
          method: 'POST',
          headers: { 'content-type': 'application/json' },
          body: JSON.stringify({ src, name, size }),
        })
          .then((r) => r.json())
          .then((d) => { if (d.ok) setHistory(d.items || []) })
          .catch(() => {})
      }, [])

      const upload = React.useCallback(async (file) => {
        if (!file) return
        if (!/\.(dwg|dxf)$/i.test(file.name)) {
          setError(`${t.fail}：只支持 .dwg / .dxf`)
          return
        }
        setError('')
        setBusy(`${t.uploading} ${file.name}`)
        try {
          const res = await fetch(`${UPLOAD}?name=${encodeURIComponent(file.name)}`, {
            method: 'POST',
            headers: { 'content-type': 'application/octet-stream' },
            body: await file.arrayBuffer(),
          })
          const d = await res.json()
          if (!d.ok) throw new Error(d.error || `HTTP ${res.status}`)
          setFiles(d.files || [])
          markOpen(d.file.id, d.file.name, d.file.size)
        } catch (err) {
          setError(`${t.fail}：${String(err && err.message || err)}`)
        } finally {
          setBusy('')
        }
      }, [markOpen, t])

      const onPick = () => inputRef.current?.click()
      const onDrop = (e) => {
        e.preventDefault()
        setDropping(false)
        const f = e.dataTransfer?.files?.[0]
        if (f) upload(f)
      }

      const builtin = (files || []).filter((f) => f.builtin)
      const mine = (files || []).filter((f) => !f.builtin)
      const activeFile = (files || []).find((f) => f.id === active)
      const activeName = activeFile?.name || (active.startsWith('user:') ? active.slice(5) : 'AC-02-D_t8.dwg')

      const item = (f, glyph) => h('button', {
        key: `f:${f.id}`,
        className: 'scp-item',
        'data-on': String(active === f.id),
        onClick: () => markOpen(f.id, f.name, f.size),
        title: f.name,
      },
        glyph === 'clock' ? h(GlyphClock) : h(GlyphFile),
        h('span', { className: 'scp-item-name' }, f.label || f.name),
        h('span', { className: 'scp-item-meta' }, sizeLabel(f.size)),
      )

      const historyItem = (it) => h('button', {
        key: `h:${it.src}`,
        className: 'scp-item',
        'data-on': String(active === it.src),
        onClick: () => markOpen(it.src, it.name, it.size),
        title: it.name,
      },
        h('span', { className: 'scp-item-ring' }),
        h('span', { className: 'scp-item-name' }, it.name),
        h('span', { className: 'scp-item-meta' }, timeLabel(it.openedAt)),
      )

      const rail = h('aside', { className: 'scp-rail' },
        h('div', { className: 'scp-brand' },
          h(BrandMark),
          h('div', { className: 'scp-brand-text' },
            h('span', { className: 'scp-brand-name' }, t.title),
            h('span', { className: 'scp-brand-sub' }, t.sub),
          ),
        ),
        h('div', { className: 'scp-scroll' },
          h('div', { className: 'scp-group' }, t.groupDrawings),
          ...(files === null ? [] : builtin.map((f) => item(f))),
          files !== null && mine.length
            ? h('div', { className: 'scp-group' }, t.groupMine, h('span', { className: 'scp-group-count' }, String(mine.length)))
            : null,
          ...(files === null ? [] : mine.map((f) => item(f))),
          files !== null && mine.length === 0
            ? h('div', { className: 'scp-empty' }, t.empty, h('small', null, t.emptyHint))
            : null,
          history.length ? h('div', { className: 'scp-group' }, t.groupRecent) : null,
          ...history.map(historyItem),
        ),
        h('div', { className: 'scp-foot' },
          h('div', { className: 'scp-seg', role: 'group', 'aria-label': t.theme },
            ...[['auto', t.themeAuto], ['light', t.themeLight], ['dark', t.themeDark]].map(([mode, label]) =>
              h('button', {
                key: mode,
                type: 'button',
                'data-on': String(themeMode === mode),
                title: label,
                onClick: () => pickTheme(mode),
              }, label)),
          ),
          h('button', { className: 'scp-cta', onClick: onPick, type: 'button' },
            h(GlyphPlus), t.open),
          h('div', { className: 'scp-note' }, busy || t.note),
          error ? h('div', { className: 'scp-error' }, error) : null,
          h('input', {
            ref: inputRef,
            type: 'file',
            accept: '.dwg,.dxf,application/octet-stream',
            style: { display: 'none' },
            onChange: (e) => {
              const f = e.target.files?.[0]
              e.target.value = ''
              if (f) upload(f)
            },
          }),
        ),
      )

      const main = h('main', {
        className: 'scp-main',
        onDragOver: (e) => { e.preventDefault(); setDropping(true) },
        onDragLeave: () => setDropping(false),
        onDrop,
      },
        h('div', { className: 'scp-bar' },
          h('span', { className: 'scp-bar-file' }, activeName),
          h('span', { className: 'scp-bar-dot' }, '·'),
          h('span', null, t.hint),
          h('span', { className: 'scp-bar-spacer' }),
          h('span', { className: 'scp-bar-state', 'data-bad': String(!coreReady) },
            h('span', { className: 'scp-bar-led' }),
            h('span', null, coreReady ? t.ready : t.missing),
          ),
          lang === 'zh'
            ? h('button', { className: 'scp-item', style: { width: 'auto', height: 22, padding: '0 6px', fontSize: 11, color: 'var(--scp-helper)' }, onClick: () => setLang('en') }, 'EN')
            : h('button', { className: 'scp-item', style: { width: 'auto', height: 22, padding: '0 6px', fontSize: 11, color: 'var(--scp-helper)' }, onClick: () => setLang('zh') }, '中'),
        ),
        h('iframe', {
          className: 'scp-frame',
          src: VIEW(active, scheme),
          title: 'CAD',
        }),
        dropping ? h('div', { className: 'scp-drop' }, t.drop) : null,
      )

      return h('div', { className: 'scp', 'data-scheme': scheme }, rail, main)
    }

    return {
      inject: ['slots'],
      apply(ctx) {
        ctx.slots.inject('sidebar.panellist', () =>
          ctx.slots.register({ name: 'sidebar.panellist', id: 'shiliu-cad-preview', order: 60, label: '十六 CAD' }, CadIcon))
        ctx.slots.inject('main', () =>
          ctx.slots.register({ name: 'main', key: 'shiliu-cad-preview' }, CadPanel))
      },
    }
  },
})
