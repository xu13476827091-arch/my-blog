const MAX_NAME_LENGTH = 20
const MAX_MESSAGE_LENGTH = 300
const RATE_LIMIT_WINDOW_MS = 15000
const ALLOWED_ORIGINS = new Set([
  'https://my-blog-yqf.pages.dev',
  'http://localhost:4000',
  'http://127.0.0.1:4000'
])

function corsHeaders(request) {
  const origin = request.headers.get('origin') || ''
  const headers = {}
  if (ALLOWED_ORIGINS.has(origin)) {
    headers['access-control-allow-origin'] = origin
    headers['vary'] = 'Origin'
  }
  headers['access-control-allow-methods'] = 'GET, POST, DELETE, OPTIONS'
  headers['access-control-allow-headers'] = 'content-type, x-delete-token'
  return headers
}

function json(data, status, request) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      ...corsHeaders(request),
      'content-type': 'application/json; charset=utf-8',
      'cache-control': 'no-store'
    }
  })
}

async function hashText(value) {
  const data = new TextEncoder().encode(value)
  const digest = await crypto.subtle.digest('SHA-256', data)
  return [...new Uint8Array(digest)]
    .map((byte) => byte.toString(16).padStart(2, '0'))
    .join('')
}

async function listComments(env, request) {
  if (!env.DB) return json({ error: 'D1 binding DB is not configured' }, 500, request)

  const { results } = await env.DB.prepare(
    `SELECT id, name, message, created_at
     FROM comments
     ORDER BY created_at DESC
     LIMIT 100`
  ).all()

  return json(results || [], 200, request)
}

async function createComment(env, request) {
  if (!env.DB) return json({ error: 'D1 binding DB is not configured' }, 500, request)

  let body
  try {
    body = await request.json()
  } catch {
    return json({ error: '请求内容不是有效的 JSON' }, 400, request)
  }

  const name = String(body?.name || '').trim().slice(0, MAX_NAME_LENGTH) || '游客'
  const message = String(body?.message || '').trim()

  if (!message) return json({ error: '留言内容不能为空' }, 400, request)
  if (message.length > MAX_MESSAGE_LENGTH) {
    return json({ error: `留言不能超过 ${MAX_MESSAGE_LENGTH} 个字符` }, 400, request)
  }

  const ip = request.headers.get('cf-connecting-ip') || 'unknown'
  const ipHash = await hashText(ip)
  const now = Date.now()

  const recent = await env.DB.prepare(
    `SELECT id FROM comments
     WHERE ip_hash = ? AND created_at > ?
     LIMIT 1`
  ).bind(ipHash, now - RATE_LIMIT_WINDOW_MS).first()

  if (recent) {
    return json({ error: '留言太快了，请稍后再试' }, 429, request)
  }

  const id = crypto.randomUUID()
  const deleteToken = crypto.randomUUID()

  await env.DB.prepare(
    `INSERT INTO comments (id, name, message, created_at, ip_hash, delete_token)
     VALUES (?, ?, ?, ?, ?, ?)`
  ).bind(id, name, message, now, ipHash, deleteToken).run()

  return json({ id, name, message, created_at: now, deleteToken }, 201, request)
}

async function deleteComment(env, request, id) {
  if (!env.DB) return json({ error: 'D1 binding DB is not configured' }, 500, request)

  const token = request.headers.get('x-delete-token')
  if (!token) return json({ error: '缺少删除凭证' }, 400, request)

  const row = await env.DB.prepare(
    'SELECT delete_token FROM comments WHERE id = ?'
  ).bind(id).first()

  if (!row) return json({ error: '留言不存在' }, 404, request)
  if (row.delete_token !== token) {
    return json({ error: '没有权限删除这条留言' }, 403, request)
  }

  await env.DB.prepare('DELETE FROM comments WHERE id = ?').bind(id).run()
  return new Response(null, { status: 204, headers: corsHeaders(request) })
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url)
    const path = url.pathname

    if (request.method === 'OPTIONS') {
      return new Response(null, { status: 204, headers: corsHeaders(request) })
    }

    if (path === '/api/guestbook' || path === '/api/guestbook/') {
      if (request.method === 'GET') return listComments(env, request)
      if (request.method === 'POST') return createComment(env, request)
      return json({ error: '方法不允许' }, 405, request)
    }

    const match = path.match(/^\/api\/guestbook\/([^/]+)$/)
    if (match && request.method === 'DELETE') {
      return deleteComment(env, request, decodeURIComponent(match[1]))
    }

    return json({ error: 'Not Found' }, 404, request)
  }
}
