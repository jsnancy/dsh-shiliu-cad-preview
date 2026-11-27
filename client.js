window.__ModuleLoader__.load({
  id: 'dsh-shiliu-cad-preview',
  factory(require) {
    const React = require('react')
    const h = React.createElement

    const API = '/shiliu-cad/api/files'
    const VIEW = (doc) => `/shiliu-cad/view?doc=${doc}`

    const TEXT = {
      zh: {
        title: '十六 CAD', subtitle: 'DWG 预览与编辑',
        files: '图纸', builtin: '内置示例', history: '最近打开',
        open: '打开', empty: '选择左侧图纸开始查看',
        hints: '滚轮缩放 · 拖动平移 · 单击拾取',
        lang: 'English', theme: '浅色',
      },
      en: {
        title: 'Shiliu CAD', subtitle: 'DWG preview & edit',
        files: 'Drawings', builtin: 'Built-in', history: 'Recent',
        open: 'Open', empty: 'Pick a drawing on the left',
        hints: 'Wheel to zoom · drag to pan · click to pick',
        lang: '中文', theme: 'Light',
      },
    }

    const CSS = `
.scp-root{position:fixed;inset:0;z-index:60;display:flex;background:var(--scp-bg);color:var(--scp-fg);
  font:13px/1.5 -apple-system,BlinkMacSystemFont,"PingFang SC","Microsoft YaHei",system-ui,sans-serif}
.scp-root[data-theme=light]{--scp-bg:#f5f6f8;--scp-fg:#1f2328;--scp-side:#ffffff;--scp-line:rgba(0,0,0,.09);
  --scp-muted:#6b7280;--scp-hover:rgba(0,0,0,.05);--scp-active:rgba(255,176,32,.14);--scp-accent:#e08700}
.scp-root[data-theme=dark]{--scp-bg:#16171a;--scp-fg:#e6e7ea;--scp-side:#1c1d21;--scp-line:rgba(255,255,255,.09);
  --scp-muted:#9aa0a6;--scp-hover:rgba(255,255,255,.06);--scp-active:rgba(255,176,32,.18);--scp-accent:#ffb020}
.scp-side{width:248px;flex:0 0 248px;display:flex;flex-direction:column;background:var(--scp-side);
  border-right:1px solid var(--scp-line)}
.scp-head{padding:14px 16px 10px}
.scp-title{font-size:15px;font-weight:600;letter-spacing:.2px}
.scp-sub{margin-top:2px;font-size:11px;color:var(--scp-muted)}
.scp-sec{padding:8px 10px 4px;font-size:11px;color:var(--scp-muted);letter-spacing:.4px}
.scp-list{flex:1;overflow:auto;padding:0 8px 8px}
.scp-item{display:flex;align-items:center;gap:8px;padding:7px 8px;border-radius:8px;cursor:pointer;
  color:var(--scp-fg);background:transparent;border:0;width:100%;text-align:left;font:inherit}
.scp-item:hover{background:var(--scp-hover)}
.scp-item[data-active=true]{background:var(--scp-active);color:var(--scp-accent)}
.scp-dot{width:6px;height:6px;border-radius:50%;background:currentColor;opacity:.55;flex:0 0 6px}
.scp-name{flex:1;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.scp-size{font-size:11px;color:var(--scp-muted)}
.scp-foot{display:flex;gap:6px;padding:10px;border-top:1px solid var(--scp-line)}
.scp-btn{flex:1;padding:6px 8px;border-radius:8px;border:1px solid var(--scp-line);background:transparent;
  color:var(--scp-fg);cursor:pointer;font:inherit}
.scp-btn:hover{background:var(--scp-hover)}
.scp-main{flex:1;display:flex;flex-direction:column;min-width:0}
.scp-bar{display:flex;align-items:center;gap:10px;padding:8px 14px;border-bottom:1px solid var(--scp-line);
  font-size:12px;color:var(--scp-muted)}
.scp-close{margin-left:auto;padding:4px 10px;border-radius:8px;border:1px solid var(--scp-line);
  background:transparent;color:var(--scp-fg);cursor:pointer;font:inherit}
.scp-close:hover{background:var(--scp-hover)}
.scp-frame{flex:1;border:0;width:100%;background:#121316}
.scp-empty{flex:1;display:flex;align-items:center;justify-content:center;color:var(--scp-muted);font-size:13px}
`

    function ensureCSS() {
      if (document.getElementById('scp-style')) return
      const el = document.createElement('style')
      el.id = 'scp-style'
      el.textContent = CSS
      document.head.appendChild(el)
    }

    function useFiles() {
      const [data, setData] = React.useState(null)
      React.useEffect(() => {
        let alive = true
        fetch(API).then((r) => r.json()).then((d) => alive && setData(d)).catch(() => alive && setData({ ok: false, files: [] }))
        return () => { alive = false }
      }, [])
      return data
    }

    function CadPanel({ onClose }) {
      ensureCSS()
      const [lang, setLang] = React.useState('zh')
      const [theme, setTheme] = React.useState(() => (window.matchMedia?.('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'))
      const [doc, setDoc] = React.useState(0)
      const data = useFiles()
      const t = TEXT[lang]
      const files = data?.files ?? []
      const builtin = files.filter((f) => f.builtin)
      const user = files.filter((f) => !f.builtin)

      React.useEffect(() => {
        const onKey = (e) => { if (e.key === 'Escape') onClose() }
        window.addEventListener('keydown', onKey)
        return () => window.removeEventListener('keydown', onKey)
      }, [onClose])

      const item = (f) => h('button', {
        key: f.id,
        className: 'scp-item',
        'data-active': String(doc === f.index),
        onClick: () => setDoc(f.index),
      },
        h('span', { className: 'scp-dot' }),
        h('span', { className: 'scp-name' }, f.label || f.name),
        h('span', { className: 'scp-size' }, f.size ? `${Math.round(f.size / 1024)}K` : ''),
      )

      return h('div', { className: 'scp-root', 'data-theme': theme },
        h('aside', { className: 'scp-side' },
          h('div', { className: 'scp-head' },
            h('div', { className: 'scp-title' }, t.title),
            h('div', { className: 'scp-sub' }, t.subtitle),
          ),
          h('div', { className: 'scp-sec' }, t.builtin),
          h('div', { className: 'scp-list' }, builtin.map(item)),
          user.length ? h('div', { className: 'scp-sec' }, t.history) : null,
          user.length ? h('div', { className: 'scp-list' }, user.map(item)) : null,
          h('div', { className: 'scp-foot' },
            h('button', { className: 'scp-btn', onClick: () => setLang(lang === 'zh' ? 'en' : 'zh') }, t.lang),
            h('button', { className: 'scp-btn', onClick: () => setTheme(theme === 'dark' ? 'light' : 'dark') }, t.theme),
          ),
        ),
        h('main', { className: 'scp-main' },
          h('div', { className: 'scp-bar' },
            h('span', null, files.find((f) => f.index === doc)?.name || ''),
            h('span', null, '·'),
            h('span', null, t.hints),
            h('button', { className: 'scp-close', onClick: onClose }, 'Esc'),
          ),
          h('iframe', { className: 'scp-frame', src: VIEW(doc), title: 'CAD' }),
        ),
      )
    }

    let setPanelOpen = null

    function CadEntry() {
      return h('button', {
        onClick: () => setPanelOpen && setPanelOpen(true),
        style: {
          display: 'flex', alignItems: 'center', gap: 8, width: '100%', padding: '6px 8px',
          borderRadius: 8, border: 0, background: 'transparent', cursor: 'pointer',
          color: 'inherit', font: 'inherit', textAlign: 'left',
        },
      },
        h('span', { style: { width: 14, height: 14, display: 'inline-flex' } },
          h('svg', { viewBox: '0 0 180 180', width: 14, height: 14 },
            h('rect', { x: 12, y: 16, width: 156, height: 148, rx: 18, fill: 'none', stroke: 'currentColor', strokeWidth: 14 }),
            h('line', { x1: 34, y1: 124, x2: 146, y2: 124, stroke: 'currentColor', strokeWidth: 12 }),
            h('circle', { cx: 90, cy: 105, r: 18, fill: 'none', stroke: '#ff6b00', strokeWidth: 16 }),
          )),
        h('span', { style: { flex: 1, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' } }, '十六 CAD'),
      )
    }

    function DockButton() {
      const [open, setOpen] = React.useState(false)
      setPanelOpen = setOpen
      return h(React.Fragment, null,
        h('button', {
          onClick: () => setOpen(true),
          style: {
            display: 'inline-flex', alignItems: 'center', gap: 6, padding: '4px 10px', borderRadius: 999,
            border: '1px solid rgba(127,127,127,.35)', background: 'transparent', cursor: 'pointer',
            fontSize: 12, lineHeight: 1.4,
          },
        },
          h('span', {
            style: { width: 6, height: 6, borderRadius: '50%', background: '#ff6b6b', display: 'inline-block' },
          }),
          '十六 CAD',
        ),
        open ? h(CadPanel, { onClose: () => setOpen(false) }) : null,
      )
    }

    return {
      inject: ['slots'],
      apply(ctx) {
        ctx.slots.inject('conversation.composer.dock', () =>
          ctx.slots.register({ name: 'conversation.composer.dock', id: 'shiliu-cad-preview', order: 40 }, DockButton))
        ctx.slots.inject('sidebar.panellist', () =>
          ctx.slots.register({ name: 'sidebar.panellist', id: 'shiliu-cad-preview', order: 60, label: '十六 CAD' }, CadEntry))
      },
    }
  },
})
