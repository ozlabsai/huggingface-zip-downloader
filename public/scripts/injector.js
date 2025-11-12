(function () {
  if (window.__HF_ZIPPER__) return

  const OVERLAY_ID = 'hf-zip-overlay'

  function createOverlay() {
    if (document.getElementById(OVERLAY_ID)) return
    const wrap = document.createElement('div')
    wrap.id = OVERLAY_ID
    Object.assign(wrap.style, {
      position: 'fixed',
      top: '16px',
      right: '16px',
      zIndex: 999999,
      background: 'white',
      color: '#111',
      border: '1px solid #e5e7eb',
      boxShadow: '0 8px 24px rgba(0,0,0,0.12)',
      borderRadius: '12px',
      padding: '12px 14px',
      fontFamily:
        'ui-sans-serif, system-ui, -apple-system, Segoe UI, Roboto, Helvetica, Arial',
      width: '280px',
    })
    wrap.innerHTML = `
      <div style="display:flex; align-items:center; gap:8px; font-weight:600;">
        <span>Preparing ZIP…</span>
        <button id="hf-zip-close" style="margin-left:auto; background:none; border:none; cursor:pointer;">✕</button>
      </div>
      <div id="hf-zip-status" style="margin-top:8px; font-size:12px; line-height:1.4;">
        Starting…
      </div>
      <div style="height:8px; background:#f3f4f6; border-radius:999px; margin-top:8px;">
        <div id="hf-zip-bar" style="height:8px; width:0%; background:#4f46e5; border-radius:999px;"></div>
      </div>
    `
    document.body.appendChild(wrap)
    document.getElementById('hf-zip-close').onclick = () => wrap.remove()
  }

  function setStatus(text) {
    const el = document.getElementById('hf-zip-status')
    if (el) el.textContent = text
  }

  function setProgress(pct) {
    const el = document.getElementById('hf-zip-bar')
    if (el) el.style.width = `${Math.max(0, Math.min(100, pct))}%`
  }

  function done(ok, message) {
    const wrap = document.getElementById(OVERLAY_ID)
    if (!wrap) return
    setStatus(message || (ok ? 'Done.' : 'Failed.'))
    if (ok) setProgress(100)
    setTimeout(() => wrap.remove(), 2000)
  }

  window.__HF_ZIPPER__ = {
    async start(ctx) {
      try {
        createOverlay()
        setStatus(`Listing files from ${ctx.owner}/${ctx.repo}@${ctx.branch}…`)
        await window.__HF_ZIP_CORE__.zipRepo(ctx, {
          onList: (count) => setStatus(`Found ${count} files. Downloading…`),
          onProgress: (doneCount, total) => setProgress((doneCount / total) * 100),
          onFile: (path) => setStatus(`Downloading: ${path}`),
          onPhase: (msg) => setStatus(msg),
        })
        done(true, 'ZIP ready!')
      } catch (e) {
        console.error(e)
        done(false, e?.message || 'Unexpected error.')
        alert(`Hugging Face ZIP: ${e?.message || e}`)
      }
    },
  }
})()

