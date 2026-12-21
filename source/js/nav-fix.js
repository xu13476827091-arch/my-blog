document.addEventListener('DOMContentLoaded', () => {
  document.querySelectorAll('.site-data a[href="//"]').forEach((link) => {
    link.setAttribute('href', '/categories/')
  })
})
