(() => {
  const selector = '#aside-content .card-widget, .recent-post-item'
  let frame = null
  let lastEvent = null

  document.addEventListener('pointermove', (event) => {
    const target = event.target
    if (!(target instanceof Element)) return

    const el = target.closest(selector)
    if (!el) return

    lastEvent = event
    if (frame) return

    frame = requestAnimationFrame(() => {
      if (lastEvent) {
        const rect = el.getBoundingClientRect()
        el.style.setProperty('--mx', `${lastEvent.clientX - rect.left}px`)
        el.style.setProperty('--my', `${lastEvent.clientY - rect.top}px`)
      }
      frame = null
    })
  }, { passive: true })
})()
