/**
 * dsh-shiliu-cad-preview · Host 半边
 *
 * 十六 CAD 只做集成：CAD 的解析、渲染、交互全在 shiliu-cad-core（Rust 编译出的
 * WebAssembly 渲染核，wgpu / WebGPU，WebGL2 兜底）里。这里负责把组件产物发给
 * 浏览器，并管理用户选的图纸：
 *
 *   GET  /shiliu-cad/dist/*        组件构建产物（原样转发 shiliu-cad-core/dist）
 *   GET  /shiliu-cad/api/files     图纸清单（内置示例 + 用户文件）
 *   GET  /shiliu-cad/api/history   最近打开过的图纸
 *   POST /shiliu-cad/api/upload    用户选中的文件存进 $DSH_HOME/shiliu-cad/files
 *   POST /shiliu-cad/api/open      打开一张图纸时记一条历史
 *   GET  /shiliu-cad/file?src=     图纸原始字节（view 页喂给 wasm）
 *   GET  /shiliu-cad/view?src=     承载页：把字节交给组件并挂载
 *
 * 图纸一律在本机解析，没有任何上传到远端的行为。
 *
 * 安全：这些路由挂在裸 webServer 上，不经过宿主自己的 Connection 围栏，所以每个
 * 路由开头都先问一次 `ctx.connection.requestRejection`。没过门的请求（浏览器里
 * 任意打开的网页、别的站点发起的跨域请求、没登录的浏览器）一律拒绝。
 */
import { existsSync, mkdirSync, readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs'
import { homedir } from 'node:os'
import { dirname, extname, join, normalize, sep } from 'node:path'
import { fileURLToPath } from 'node:url'

export const name = 'shiliu-cad-preview'
export const inject = ['webServer', 'connection']

const PLUGIN_ROOT = dirname(fileURLToPath(import.meta.url))

/** 选择文件的大小上限：DWG 常见几十 MB，留足余量。 */
const MAX_UPLOAD = 300 * 1024 * 1024

/** 历史记录保留条数。 */
const HISTORY_LIMIT = 24

/** 用户上传/放置 CAD 文件的目录。 */
function filesDir(ctx) {
  const dir = join(dshHome(ctx), 'shiliu-cad', 'files')
  try {
    mkdirSync(dir, { recursive: true })
  } catch {
    // 目录建不出来时退化为空清单，不阻断插件启动。
  }
  return dir
}

/** DSH 的 home 目录（插件代码不一定在 profile 的依赖树里，需要自己找）。 */
function dshHome(ctx) {
  return ctx.get?.('dshHome') ?? process.env.DSH_HOME ?? join(homedir(), '.dsh')
}

/** 当前机器上可能装着 shiliu-cad-core 的目录。 */
function coreCandidates(ctx) {
  const candidates = []
  // 插件自己装了依赖（发布形态）：Node 从这里解析。
  try {
    candidates.push(dirname(fileURLToPath(import.meta.resolve('shiliu-cad-core'))))
  } catch {
    // 插件是 link 进 profile 的，解析不到，继续下面的猜测。
  }
  candidates.push(join(PLUGIN_ROOT, 'node_modules', 'shiliu-cad-core'))
  // 源码仓库：插件在 me/plugins/，核心包在 me/packages/。
  candidates.push(join(dirname(PLUGIN_ROOT), 'shiliu-cad-core'))
  candidates.push(join(dirname(PLUGIN_ROOT), '..', 'packages', 'shiliu-cad-core'))
  // DSH 按 profile 装依赖；link 安装时真正的包在 profile 的 node_modules 里。
  const home = dshHome(ctx)
  candidates.push(join(home, 'node_modules', 'shiliu-cad-core'))
  try {
    for (const profile of readdirSync(join(home, 'profiles'))) {
      candidates.push(join(home, 'profiles', profile, 'node_modules', 'shiliu-cad-core'))
    }
  } catch {
    // 没有 profiles 目录：到此为止。
  }
  return candidates
}

/** 找到 shiliu-cad-core 的 dist 目录；找不到返回 null。 */
function resolveCoreDist(ctx) {
  const override = ctx.get?.('shiliu-cad-preview')?.distDir ?? process.env.SHILIU_CAD_DIST
  if (override && existsSync(join(override, 'manifest.json'))) return override
  for (const root of coreCandidates(ctx)) {
    const dist = join(root, 'dist')
    if (existsSync(join(dist, 'manifest.json'))) return dist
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

/** 内置示例（随 shiliu-cad-core 的 dist 一起发布，dist/sample.dwg）。 */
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
      if (!st.isFile()) continue
      out.push({
        id: `user:${e}`,
        index: 100 + out.length,
        name: e,
        label: e.replace(/\.(dwg|dxf)$/i, ''),
        size: st.size,
        builtin: false,
      })
    } catch {
      // 读不到就跳过
    }
  }
  return out.sort((a, b) => a.name.localeCompare(b.name))
}

/** 只允许落在 root 之下的相对路径。 */
function safeJoin(root, rel) {
  const p = normalize(join(root, rel))
  if (!p.startsWith(root + sep) && p !== root) return null
  return p
}

/** 去掉路径与前缀，只留一个安全的文件名。 */
function sanitizeName(raw) {
  const base = String(raw ?? '').split(/[\\/]/).pop()?.trim() ?? ''
  const cleaned = base.replace(/[^\w.\-()（）[\]【】\u4e00-\u9fa5 ]+/g, '_').replace(/^\.+/, '')
  return cleaned && /\.(dwg|dxf)$/i.test(cleaned) ? cleaned : ''
}

function historyPath(ctx) {
  return join(dshHome(ctx), 'shiliu-cad', 'history.json')
}

function readHistory(ctx) {
  try {
    const raw = JSON.parse(readFileSync(historyPath(ctx), 'utf8'))
    return Array.isArray(raw) ? raw.filter((x) => x && typeof x.src === 'string') : []
  } catch {
    return []
  }
}

function writeHistory(ctx, items) {
  try {
    mkdirSync(dirname(historyPath(ctx)), { recursive: true })
    writeFileSync(historyPath(ctx), JSON.stringify(items.slice(0, HISTORY_LIMIT), null, 2))
  } catch {
    // 历史写不进去不影响预览。
  }
}

/** 把一次打开记到历史头部。 */
function touchHistory(ctx, entry) {
  const items = readHistory(ctx).filter((x) => x.src !== entry.src)
  items.unshift({ src: entry.src, name: entry.name, size: entry.size ?? 0, openedAt: Date.now() })
  writeHistory(ctx, items)
  return items
}

function json(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' },
  })
}

/** 拒绝原因：Connection 给 401/403，宿主没有这个服务时是 503。 */
function rejectionText(status) {
  if (status === 401) return 'unauthorized'
  if (status === 403) return 'forbidden'
  return 'connection service unavailable'
}

/**
 * 问一次 Connection：放行返回 null，否则返回拒绝状态码。
 * Web Request 的 Headers 和 node 的普通 headers 对象都符合它的入参形状。
 */
function admit(ctx, request) {
  const connection = Reflect.get(ctx, 'connection')
  if (connection === undefined || typeof connection.requestRejection !== 'function') return 503
  try {
    return connection.requestRejection({ headers: request.headers }) ?? null
  } catch {
    // 判定本身出错时按拒绝处理，不能因为异常放行。
    return 403
  }
}

/** 原始 handler 路由里把拒绝写回响应体。 */
function deny(res, status) {
  res.writeHead(status, {
    'content-type': 'application/json; charset=utf-8',
    'cache-control': 'no-store',
  })
  res.end(JSON.stringify({ ok: false, error: rejectionText(status) }))
}

/** 面板与 view 页共用的样张地址：内置图纸走 wasm 内嵌，用户图纸走文件接口。 */
function fileSrc(user) {
  return `user:${user}`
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
        resource: async (request) => {
          const rejection = admit(ctx, request)
          if (rejection !== null) return json({ ok: false, error: rejectionText(rejection) }, rejection)
          const body = readFileSync(file)
          const type = MIME[extname(f).toLowerCase()] ?? 'application/octet-stream'
          return new Response(body, {
            headers: { 'content-type': type, 'cache-control': 'public, max-age=300' },
          })
        },
      }), `shiliu-cad dist ${f}`)
    }
  }

  // 2) 图纸清单
  ctx.effect(() => ctx.webServer.register({
    kind: 'exact',
    path: '/shiliu-cad/icon.png',
    resource: async (request) => {
      const rejection = admit(ctx, request)
      if (rejection !== null) return json({ ok: false, error: rejectionText(rejection) }, rejection)
      const body = readFileSync(join(PLUGIN_ROOT, 'icon.png'))
      return new Response(body, {
        headers: { 'content-type': 'image/png', 'cache-control': 'public, max-age=86400' },
      })
    },
  }), 'shiliu-cad icon route')

  ctx.effect(() => ctx.webServer.register({
    kind: 'exact',
    path: '/shiliu-cad/api/files',
    resource: async (request) => {
      const rejection = admit(ctx, request)
      if (rejection !== null) return json({ ok: false, error: rejectionText(rejection) }, rejection)
      return json({
        ok: true,
        coreReady: Boolean(coreDist),
        files: [...BUILTIN, ...listUserFiles(ctx)],
      })
    },
  }), 'shiliu-cad files route')

  // 3) 最近打开
  ctx.effect(() => ctx.webServer.register({
    kind: 'exact',
    path: '/shiliu-cad/api/history',
    resource: async (request) => {
      const rejection = admit(ctx, request)
      if (rejection !== null) return json({ ok: false, error: rejectionText(rejection) }, rejection)
      return json({ ok: true, items: readHistory(ctx) })
    },
  }), 'shiliu-cad history route')

  // 4) 上传：请求体就是文件字节，文件名在 query 上。
  //    resource 路由只服务 GET/HEAD（其它方法在匹配前就 405），所以这里用原始
  //    handler 路由，自己读 POST 的 body。
  ctx.effect(() => ctx.webServer.register({
    kind: 'exact',
    path: '/shiliu-cad/api/upload',
    handler: async (req, res) => {
      const rejection = admit(ctx, req)
      if (rejection !== null) {
        deny(res, rejection)
        return
      }
      if (req.method !== 'POST') {
        res.writeHead(405, { allow: 'GET, HEAD' })
        res.end()
        return
      }
      const url = new URL(req.url ?? '/', 'http://127.0.0.1')
      const fileName = sanitizeName(url.searchParams.get('name'))
      const fail = (status, error) => {
        res.writeHead(status, { 'content-type': 'application/json; charset=utf-8' })
        res.end(JSON.stringify({ ok: false, error }))
      }
      if (!fileName) return fail(400, '文件名需要以 .dwg 或 .dxf 结尾')
      const declared = Number.parseInt(String(req.headers['content-length'] ?? '0'), 10)
      if (declared > MAX_UPLOAD) return fail(413, '文件过大')
      const chunks = []
      let total = 0
      try {
        for await (const chunk of req) {
          total += chunk.length
          if (total > MAX_UPLOAD) {
            req.destroy()
            return fail(413, '文件过大')
          }
          chunks.push(chunk)
        }
      } catch (err) {
        return fail(400, `读取文件失败：${String(err?.message ?? err)}`)
      }
      const buf = Buffer.concat(chunks, total)
      if (buf.length === 0) return fail(400, '文件是空的')
      const dest = safeJoin(filesDir(ctx), fileName)
      if (!dest) return fail(400, '非法文件名')
      try {
        writeFileSync(dest, buf)
      } catch (err) {
        return fail(500, `保存失败：${String(err?.message ?? err)}`)
      }
      res.writeHead(200, { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' })
      res.end(JSON.stringify({
        ok: true,
        file: { id: fileSrc(fileName), name: fileName, label: fileName.replace(/\.(dwg|dxf)$/i, ''), size: buf.length, builtin: false },
        files: [...BUILTIN, ...listUserFiles(ctx)],
      }))
    },
  }), 'shiliu-cad upload route')

  // 5) 打开：记历史
  ctx.effect(() => ctx.webServer.register({
    kind: 'exact',
    path: '/shiliu-cad/api/open',
    handler: async (req, res) => {
      const rejection = admit(ctx, req)
      if (rejection !== null) {
        deny(res, rejection)
        return
      }
      const reply = (status, data) => {
        res.writeHead(status, { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' })
        res.end(JSON.stringify(data))
      }
      if (req.method !== 'POST') {
        res.writeHead(405, { allow: 'GET, HEAD' })
        res.end()
        return
      }
      const chunks = []
      let total = 0
      for await (const chunk of req) {
        total += chunk.length
        if (total > 64 * 1024) {
          req.destroy()
          return reply(413, { ok: false, error: 'body too large' })
        }
        chunks.push(chunk)
      }
      let body = {}
      try {
        body = JSON.parse(Buffer.concat(chunks, total).toString('utf8'))
      } catch {
        return reply(400, { ok: false, error: 'bad json' })
      }
      const src = typeof body?.src === 'string' ? body.src : ''
      const known = [...BUILTIN, ...listUserFiles(ctx)].find((f) => f.id === src)
      if (!known) return reply(404, { ok: false, error: '未知图纸' })
      const items = touchHistory(ctx, { src: known.id, name: known.name, size: known.size })
      return reply(200, { ok: true, items })
    },
  }), 'shiliu-cad open route')

  // 6) 原始字节：view 页先取字节再交给 wasm（内置图纸不走这里）。
  ctx.effect(() => ctx.webServer.register({
    kind: 'exact',
    path: '/shiliu-cad/file',
    resource: async (request) => {
      const rejection = admit(ctx, request)
      if (rejection !== null) return json({ ok: false, error: rejectionText(rejection) }, rejection)
      const url = new URL(request.url)
      const src = url.searchParams.get('src') ?? ''
      if (!src.startsWith('user:')) return json({ ok: false, error: '只有用户图纸需要读取字节' }, 400)
      const name = src.slice('user:'.length)
      if (sanitizeName(name) !== name) return json({ ok: false, error: '非法文件名' }, 400)
      const file = safeJoin(filesDir(ctx), name)
      if (!file || !existsSync(file)) return json({ ok: false, error: '图纸不存在' }, 404)
      try {
        const body = readFileSync(file)
        return new Response(body, {
          headers: { 'content-type': 'application/octet-stream', 'cache-control': 'no-store' },
        })
      } catch (err) {
        return json({ ok: false, error: `读取失败：${String(err?.message ?? err)}` }, 500)
      }
    },
  }), 'shiliu-cad file route')

  // 7) iframe 承载页：把图纸字节交给组件，再挂载。
  ctx.effect(() => ctx.webServer.register({
    kind: 'exact',
    path: '/shiliu-cad/view',
    resource: async (request) => {
      const rejection = admit(ctx, request)
      if (rejection !== null) return json({ ok: false, error: rejectionText(rejection) }, rejection)
      const url = new URL(request.url)
      const rawSrc = url.searchParams.get('src')
      const src = rawSrc && /^(builtin:\d+|user:.+)$/.test(rawSrc) ? rawSrc : 'builtin:0'
      // 外观由面板指定：theme=dark|light。缺省跟随宿主（面板自己也按同一套判断）。
      const theme = url.searchParams.get('theme') === 'dark' ? 'dark' : 'light'
      const docIndex = src.startsWith('builtin:') ? Number.parseInt(src.slice('builtin:'.length), 10) || 0 : 0
      const html = `<!doctype html>
<html lang="zh-CN" data-theme="${theme}"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>十六 CAD</title>
<style>
  html,body{margin:0;height:100%;overflow:hidden;background:${theme === 'dark' ? '#0c0c0e' : '#fafaf8'}}
  #host{width:100vw;height:100vh}
</style></head>
<body><div id="host"></div>
<script type="module">
  // 本机 dist 优先；宿主路由不可用时退回 npm CDN 上的同一份构建产物。
  const LOCAL = new URL("/shiliu-cad/dist/", location.href);
  const CDN = "https://cdn.jsdelivr.net/npm/shiliu-cad-core@latest/dist/";
  const bases = [LOCAL, CDN];
  const src = ${JSON.stringify(src)};
  const docIndex = ${docIndex};
  // 组件按这个全局决定初次外观（挂载入口读 globalThis.__shiliuCadTheme）。
  globalThis.__shiliuCadTheme = ${JSON.stringify(theme)};
  const tried = [];
  let lastErr;
  for (const base of bases) {
    try {
      // 用户图纸：先把字节读进内存，组件启动时从 globalThis 取。
      if (!lastErr && src.startsWith("user:")) {
        const res = await fetch("/shiliu-cad/file?src=" + encodeURIComponent(src), { cache: "no-store" });
        if (!res.ok) throw new Error("读取图纸失败（" + res.status + "）");
        const bytes = new Uint8Array(await res.arrayBuffer());
        globalThis.__shiliuCadDWG = { name: src.slice(5), data: bytes };
      }
      const config = await (await fetch(new URL("manifest.json", base), { cache: "no-cache" })).json();
      const { mount } = await import(new URL(config.loader, base).href);
      await mount(document.getElementById("host"), base.href, { config, doc: docIndex });
      lastErr = null;
      break;
    } catch (e) {
      tried.push(base.href + " → " + String(e && e.message || e));
      lastErr = e;
    }
  }
  if (lastErr) {
    let coreReady = null;
    try {
      const info = await (await fetch("/shiliu-cad/api/files", { cache: "no-store" })).json();
      coreReady = info.coreReady === true;
    } catch {}
    const host = document.getElementById("host");
    host.innerHTML = "";
    const box = document.createElement("div");
    box.style.cssText = "padding:24px;color:#f66;font:14px/1.7 system-ui;white-space:pre-wrap";
    box.textContent = [
      "CAD 组件加载失败：" + String(lastErr && lastErr.message || lastErr),
      "",
      "宿主端 coreReady：" + (coreReady === null ? "未知（连不上插件接口）" : coreReady),
      "已尝试的加载地址：",
      ...tried.map((t) => "  · " + t),
      "",
      "排查建议：",
      "  1. 确认当前 DSH profile 已安装 shiliu-cad-core（本插件依赖，版本 ^0.2.5）；",
      "  2. 或在 profile 配置里把 shiliu-cad-preview.distDir 指向 core 的 dist 目录，",
      "     或设置环境变量 SHILIU_CAD_DIST；",
      "  3. 若本机 core 正常，检查网络是否能访问 cdn.jsdelivr.net（CDN 兜底）。",
    ].join("\\n");
    host.appendChild(box);
  }
</script></body></html>`
      return new Response(html, {
        headers: { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-store' },
      })
    },
  }), 'shiliu-cad view route')
}
