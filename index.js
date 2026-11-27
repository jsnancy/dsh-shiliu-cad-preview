/**
 * dsh-shiliu-cad-preview · Host 半边
 *
 * 十六 CAD 只做集成：CAD 的解析、渲染、交互全在 shiliu-cad-core（NSGo 编译出的
 * WebAssembly 应用）里。这里负责三件事：
 *
 *   GET /shiliu-cad/dist/*      把 shiliu-cad-core 的构建产物原样发给浏览器
 *   GET /shiliu-cad/api/files   CAD 文件清单（内置示例 + 用户放进来的 DWG）
 *   GET /shiliu-cad/view?doc=i  iframe 承载页：加载组件并可指定要看哪个文件
 *
 * 用户文件放在 $DSH_HOME/shiliu-cad/files/ 下；核心包更新后这里不需要改。
 */
import { existsSync, mkdirSync, readdirSync, readFileSync, statSync } from 'node:fs'
import { homedir } from 'node:os'
import { dirname, extname, join, normalize, sep } from 'node:path'
import { fileURLToPath } from 'node:url'

export const name = 'shiliu-cad-preview'
export const inject = ['webServer']

const PLUGIN_ROOT = dirname(fileURLToPath(import.meta.url))

/** 用户上传/放置 CAD 文件的目录。 */
function filesDir(ctx) {
  const home = ctx.get?.('dshHome') ?? process.env.DSH_HOME ?? join(homedir(), '.dsh')
  const dir = join(home, 'shiliu-cad', 'files')
  try {
    mkdirSync(dir, { recursive: true })
  } catch {
    // 目录建不出来时退化为空清单，不阻断插件启动。
  }
  return dir
}

/** 找到 shiliu-cad-core 的 dist 目录；找不到返回 null。 */
function resolveCoreDist(ctx) {
  const override = ctx.get?.('shiliu-cad-preview')?.distDir ?? process.env.SHILIU_CAD_DIST
  if (override && existsSync(join(override, 'nsgo.json'))) return override
  const candidates = []
  try {
    candidates.push(dirname(fileURLToPath(import.meta.resolve('shiliu-cad-core'))))
  } catch {
    // 包没装：退回下面的相对路径猜测。
  }
  candidates.push(join(PLUGIN_ROOT, 'node_modules', 'shiliu-cad-core'))
  candidates.push(join(dirname(PLUGIN_ROOT), 'shiliu-cad-core'))
  for (const root of candidates) {
    const dist = join(root, 'dist')
    if (existsSync(join(dist, 'nsgo.json'))) return dist
  }
  return null
}

const MIME = {
  '.json': 'application/json; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.html': 'text/html; charset=utf-8',
  '.wasm': 'application/wasm',
  '.webmanifest': 'application/manifest+json',
  '.txt': 'text/plain; charset=utf-8',
  '.png': 'image/png',
  '.svg': 'image/svg+xml',
  '.woff2': 'font/woff2',
}

/** 内置示例（shiliu-cad-core 的 wasm 里已经 embed 了这 5 个）。 */
const BUILTIN = [
  { id: 'builtin:0', index: 0, name: 'AC-02-D_t8.dwg', label: '示例图纸', size: 6458048, builtin: true },
]

function listUserFiles(ctx) {
  const dir = filesDir(ctx)
  let entries = []
  try {
    entries = readdirSync(dir)
  } catch {
    return []
  }
  const out = []
  for (const e of entries) {
    if (!/\.(dwg|dxf)$/i.test(e)) continue
    try {
      const st = statSync(join(dir, e))
      out.push({ id: `user:${e}`, index: 100 + out.length, name: e, label: e.replace(/\.(dwg|dxf)$/i, ''), size: st.size, builtin: false })
    } catch {
      // 读不到就跳过
    }
  }
  return out.sort((a, b) => a.name.localeCompare(b.name))
}

/** 只允许 dist 目录内的相对路径，且必须落在 dist 之下。 */
function safeJoin(root, rel) {
  const p = normalize(join(root, rel))
  if (!p.startsWith(root + sep) && p !== root) return null
  return p
}

export function apply(ctx) {
  const coreDist = resolveCoreDist(ctx)

  // 1) 组件产物：逐文件注册 exact 路由。
  //    DSH 的 prefix 路由在当前宿主上没匹配到 /shiliu-cad/dist/*，exact 是已验证可用的形状。
  if (coreDist) {
    let distFiles = []
    try {
      distFiles = readdirSync(coreDist).filter((f) => !f.startsWith('.'))
    } catch {
      distFiles = []
    }
    for (const f of distFiles) {
      const file = join(coreDist, f)
      let st
      try {
        st = statSync(file)
      } catch {
        continue
      }
      if (!st.isFile()) continue
      ctx.effect(() => ctx.webServer.register({
        kind: 'exact',
        path: `/shiliu-cad/dist/${f}`,
        resource: async () => {
          const body = readFileSync(file)
          const type = MIME[extname(f).toLowerCase()] ?? 'application/octet-stream'
          return new Response(body, {
            headers: { 'content-type': type, 'cache-control': 'public, max-age=300' },
          })
        },
      }), `shiliu-cad dist ${f}`)
    }
  }

  // 2) 文件清单
  ctx.effect(() => ctx.webServer.register({
    kind: 'exact',
    path: '/shiliu-cad/api/files',
    resource: async () => {
      const files = [...BUILTIN, ...listUserFiles(ctx)]
      return new Response(JSON.stringify({
        ok: true,
        coreReady: Boolean(coreDist),
        files,
      }), {
        headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' },
      })
    },
  }), 'shiliu-cad files route')

  // 3) iframe 承载页：加载组件，并把要看的内置文件序号传进去
  ctx.effect(() => ctx.webServer.register({
    kind: 'exact',
    path: '/shiliu-cad/view',
    resource: async (request) => {
      const url = new URL(request.url)
      const doc = Number.parseInt(url.searchParams.get('doc') ?? '0', 10) || 0
      const html = `<!doctype html>
<html lang="zh-CN"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>十六 CAD</title>
<style>
  html,body{margin:0;height:100%;background:#121316;overflow:hidden}
  #host{width:100vw;height:100vh}
</style></head>
<body><div id="host"></div>
<script type="module">
  // 本机 dist 优先；宿主路由不可用时退回 npm CDN 上的同一份构建产物。
  const LOCAL = new URL("/shiliu-cad/dist/", location.href);
  const CDN = "https://cdn.jsdelivr.net/npm/shiliu-cad-core@latest/dist/";
  const bases = [LOCAL, CDN];
  let lastErr;
  for (const base of bases) {
    try {
      const config = await (await fetch(new URL("nsgo.json", base), { cache: "no-cache" })).json();
      const { mount } = await import(new URL(config.loader, base).href);
      await mount(document.getElementById("host"), base.href, { config, doc: ${doc} });
      lastErr = null;
      break;
    } catch (e) {
      lastErr = e;
    }
  }
  if (lastErr) {
    document.getElementById("host").innerHTML =
      '<p style="color:#f66;font:14px/1.6 system-ui;padding:24px">CAD 组件加载失败：' +
      String(lastErr && lastErr.message || lastErr) + '</p>';
  }
</script></body></html>`
      return new Response(html, {
        headers: { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-store' },
      })
    },
  }), 'shiliu-cad view route')
}
