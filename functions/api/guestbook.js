const MAX_NAME_LENGTH = 20
const MAX_MESSAGE_LENGTH = 300
const RATE_LIMIT_WINDOW_MS = 15000

function json(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' }
  })
}

async function hashText(value) {
  const data = new TextEncoder().encode(value)
  const digest = await crypto.subtle.digest('SHA-256', data)
  return [...new Uint8Array(digest)]
    .map((byte) => byte.toString(16).padStart(2, '0'))
    .join('')
}

export async function onRequestGet(context) {
  const { env } = context
  if (!env.DB) return json({ error: 'D1 binding DB is not configured' }, 500)

  const { results } = await env.DB.prepare(
    `SELECT id, name, message, created_at
     FROM comments
     ORDER BY created_at DESC
     LIMIT 100`
  ).all()

  return json(results || [])
}

export async function onRequestPost(context) {
  const { env, request } = context
  if (!env.DB) return json({ error: 'D1 binding DB is not configured' }, 500)

  let body
  try {
    body = await request.json()
  } catch {
    return json({ error: '请求内容不是有效的 JSON' }, 400)
  }

  const name = String(body?.name || '').trim().slice(0, MAX_NAME_LENGTH) || '游客'
  const message = String(body?.message || '').trim()

  if (!message) return json({ error: '留言内容不能为空' }, 400)
  if (message.length > MAX_MESSAGE_LENGTH) {
    return json({ error: `留言不能超过 ${MAX_MESSAGE_LENGTH} 个字符` }, 400)
  }

  const ip = request.headers.get('cf-connecting-ip') || 'unknown'
  const ipHash = await hashText(ip)
  const now = Date.now()

  const recent = await env.DB.prepare(
    `SELECT id FROM comments
     WHERE ip_hash = ? AND created_at > ?
     LIMIT 1`
  ).bind(ipHash, now - RATE_LIMIT_WINDOW_MS).first()

  if (recent) return json({ error: '留言太快了，请稍后再试' }, 429)

  const id = crypto.randomUUID()
  const deleteToken = crypto.randomUUID()

  await env.DB.prepare(
    `INSERT INTO comments (id, name, message, created_at, ip_hash, delete_token)
     VALUES (?, ?, ?, ?, ?, ?)`
  ).bind(id, name, message, now, ipHash, deleteToken).run()

  return json({ id, name, message, created_at: now, deleteToken }, 201)
}
