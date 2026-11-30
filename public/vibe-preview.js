// Silex Vibe trusted preview navigation only. AGPL-3.0-only.
// Runs in an opaque-origin sandbox, never in the privileged editor window.
(() => {
  const script = document.currentScript
  const token = script.dataset.token
  const pages = JSON.parse(decodeURIComponent(script.dataset.pages))
  const current = script.dataset.page
  document.addEventListener('click', event => {
    const link = event.target instanceof Element ? event.target.closest('a[href]') : null
    if (!link) return
    const href = link.getAttribute('href')
    if (!href || href.startsWith('#')) return
    event.preventDefault()
    let path
    try {
      const url = new URL(href, `https://preview.invalid/${current}`)
      if (url.origin === 'https://preview.invalid') path = url.pathname.slice(1)
    } catch { /* unsupported link */ }
    window.parent.postMessage({ type: 'vibe:preview:navigate', token, path: pages.includes(path) ? path : null }, '*')
  })
})()
