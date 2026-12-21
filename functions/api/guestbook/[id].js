export async function onRequestDelete(context) {
  const { env, params, request } = context
  if (!env.DB) {
    return new Response(JSON.stringify({ error: 'D1 binding DB is not configured' }), {
      status: 500,
      headers: { 'content-type': 'application/json; charset=utf-8' }
    })
  }

  const id = params.id
  const token = request.headers.get('x-delete-token')
  if (!id || !token) {
    return new Response(JSON.stringify({ error: '缺少删除凭证' }), {
      status: 400,
      headers: { 'content-type': 'application/json; charset=utf-8' }
    })
  }

  const row = await env.DB.prepare(
    'SELECT delete_token FROM comments WHERE id = ?'
  ).bind(id).first()

  if (!row) {
    return new Response(JSON.stringify({ error: '留言不存在' }), {
      status: 404,
      headers: { 'content-type': 'application/json; charset=utf-8' }
    })
  }

  if (row.delete_token !== token) {
    return new Response(JSON.stringify({ error: '没有权限删除这条留言' }), {
      status: 403,
      headers: { 'content-type': 'application/json; charset=utf-8' }
    })
  }

  await env.DB.prepare('DELETE FROM comments WHERE id = ?').bind(id).run()
  return new Response(null, { status: 204 })
}
