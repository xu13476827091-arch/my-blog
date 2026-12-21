(() => {
  const STORAGE_KEY = 'my-blog-guestbook-v1'
  const TOKEN_KEY = 'my-blog-guestbook-delete-tokens'
  const API_URL = 'https://blog-guestbook.xu13476827091.workers.dev/api/guestbook'
  const isLocalPreview = ['localhost', '127.0.0.1'].includes(location.hostname)
  const recentPosts = document.getElementById('recent-posts')
  if (!recentPosts || document.querySelector('.home-guestbook')) return

  const section = document.createElement('section')
  section.id = 'guestbook'
  section.className = 'home-guestbook'
  section.innerHTML = `
    <div class="guestbook-head">
      <div>
        <div class="guestbook-title">留言板</div>
        <div class="guestbook-note" id="guestbook-note"></div>
      </div>
      <span class="guestbook-count" id="guestbook-count">0 条留言</span>
    </div>
    <form class="guestbook-form" id="guestbook-form">
      <input class="guestbook-input" id="guestbook-name" maxlength="20" placeholder="昵称（可选）" autocomplete="nickname">
      <textarea class="guestbook-input" id="guestbook-message" maxlength="300" placeholder="写下你想说的话……" required></textarea>
      <button class="guestbook-submit" type="submit">发送留言</button>
    </form>
    <div class="guestbook-error" id="guestbook-error" role="alert"></div>
    <ul class="guestbook-list" id="guestbook-list"></ul>
  `
  recentPosts.prepend(section)

  const form = section.querySelector('#guestbook-form')
  const nameInput = section.querySelector('#guestbook-name')
  const messageInput = section.querySelector('#guestbook-message')
  const list = section.querySelector('#guestbook-list')
  const count = section.querySelector('#guestbook-count')
  const error = section.querySelector('#guestbook-error')
  const note = section.querySelector('#guestbook-note')

  let messages = []
  note.textContent = isLocalPreview
    ? '本地演示：留言保存在当前浏览器，不同设备不会同步。'
    : '留言保存在 Cloudflare D1，所有访客可见；昵称可选。'

  function loadLocalMessages() {
    try {
      const data = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]')
      return Array.isArray(data) ? data : []
    } catch {
      return []
    }
  }

  function saveLocalMessages() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(messages))
    } catch {
      error.textContent = '当前浏览器无法保存留言，刷新后会丢失。'
    }
  }

  function loadDeleteTokens() {
    try {
      const data = JSON.parse(localStorage.getItem(TOKEN_KEY) || '{}')
      return data && typeof data === 'object' ? data : {}
    } catch {
      return {}
    }
  }

  function saveDeleteTokens(tokens) {
    try {
      localStorage.setItem(TOKEN_KEY, JSON.stringify(tokens))
    } catch {
      // token 只用于发布者删除自己的留言，保存失败不影响留言本身
    }
  }

  function formatTime(timestamp) {
    return new Date(timestamp).toLocaleString('zh-CN', {
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit'
    })
  }

  function render() {
    const tokens = loadDeleteTokens()
    list.innerHTML = ''

    if (!messages.length) {
      const empty = document.createElement('li')
      empty.className = 'guestbook-empty'
      empty.textContent = '还没有留言，来写第一条吧。'
      list.appendChild(empty)
    }

    for (const message of messages) {
      const item = document.createElement('li')
      item.className = 'guestbook-item'

      const header = document.createElement('div')
      header.className = 'guestbook-item-head'

      const name = document.createElement('span')
      name.className = 'guestbook-name'
      name.textContent = message.name || '游客'

      const meta = document.createElement('span')
      meta.className = 'guestbook-meta'

      const time = document.createElement('span')
      time.className = 'guestbook-time'
      time.textContent = formatTime(message.created_at ?? message.time)
      meta.appendChild(time)

      if (isLocalPreview || tokens[message.id]) {
        const remove = document.createElement('button')
        remove.className = 'guestbook-delete'
        remove.type = 'button'
        remove.textContent = '删除'
        remove.dataset.id = message.id
        meta.appendChild(remove)
      }

      const content = document.createElement('div')
      content.className = 'guestbook-message'
      content.textContent = message.message

      header.append(name, meta)
      item.append(header, content)
      list.appendChild(item)
    }

    count.textContent = `${messages.length} 条留言`
  }

  async function refresh() {
    if (isLocalPreview) {
      messages = loadLocalMessages()
      render()
      return
    }

    try {
      const response = await fetch(API_URL, { headers: { accept: 'application/json' } })
      if (!response.ok) throw new Error(`HTTP ${response.status}`)
      const data = await response.json()
      messages = Array.isArray(data) ? data : []
      render()
    } catch {
      error.textContent = '留言服务暂时不可用，请稍后再试。'
      messages = []
      render()
    }
  }

  form.addEventListener('submit', async (event) => {
    event.preventDefault()
    error.textContent = ''

    const message = messageInput.value.trim()
    if (!message) {
      error.textContent = '留言内容不能为空。'
      messageInput.focus()
      return
    }

    if (isLocalPreview) {
      messages.unshift({
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
        name: nameInput.value.trim() || '游客',
        message,
        time: Date.now()
      })
      saveLocalMessages()
      messageInput.value = ''
      render()
      messageInput.focus()
      return
    }

    try {
      const response = await fetch(API_URL, {
        method: 'POST',
        headers: { 'content-type': 'application/json', accept: 'application/json' },
        body: JSON.stringify({
          name: nameInput.value.trim(),
          message
        })
      })
      const data = await response.json().catch(() => ({}))
      if (!response.ok) throw new Error(data.error || `HTTP ${response.status}`)

      if (data.id && data.deleteToken) {
        const tokens = loadDeleteTokens()
        tokens[data.id] = data.deleteToken
        saveDeleteTokens(tokens)
      }

      messageInput.value = ''
      await refresh()
      messageInput.focus()
    } catch (err) {
      error.textContent = err instanceof Error ? err.message : '留言发送失败，请稍后再试。'
    }
  })

  list.addEventListener('click', async (event) => {
    const button = event.target.closest('.guestbook-delete')
    if (!button) return

    const id = button.dataset.id
    error.textContent = ''

    if (isLocalPreview) {
      messages = messages.filter((message) => message.id !== id)
      saveLocalMessages()
      render()
      return
    }

    const tokens = loadDeleteTokens()
    const token = tokens[id]
    if (!token) {
      error.textContent = '只有发布者可以删除这条留言。'
      return
    }

    try {
      const response = await fetch(`${API_URL}/${encodeURIComponent(id)}`, {
        method: 'DELETE',
        headers: { 'x-delete-token': token }
      })
      if (!response.ok) {
        const data = await response.json().catch(() => ({}))
        throw new Error(data.error || `HTTP ${response.status}`)
      }
      delete tokens[id]
      saveDeleteTokens(tokens)
      await refresh()
    } catch (err) {
      error.textContent = err instanceof Error ? err.message : '删除失败，请稍后再试。'
    }
  })

  refresh()
})()
