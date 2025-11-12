(function () {
  const MENU_SELECTOR = 'div[role="menu"]'
  const BTN_CLASS = 'hf-zip-download-btn'

  // ---------------- Overlay UI ----------------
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

  // ---------------- Helpers ----------------
  function hasButton(menu) {
    return !!menu.querySelector(`.${BTN_CLASS}`)
  }
  function parseRepoCtx() {
    const m = location.pathname.match(/^\/([^\/]+)\/([^\/]+)(?:\/tree\/(.+))?$/)
    if (!m) return null
    const owner = m[1]
    const repo = m[2]
    const branch = m[3] ? m[3].split('/')[0] : 'main'
    return { owner, repo, branch }
  }
  async function fetchJSON(url) {
    const res = await fetch(url, { credentials: 'same-origin' })
    if (!res.ok) throw new Error(`HTTP ${res.status} for ${url}`)
    return res.json()
  }
  async function fetchFileAsArrayBuffer(url) {
    const res = await fetch(url, { credentials: 'same-origin' })
    if (!res.ok) throw new Error(`HTTP ${res.status} for ${url}`)
    return await res.arrayBuffer()
  }
  function buildApiTreeURL(owner, repo, branch) {
    return `https://huggingface.co/api/models/${owner}/${repo}/tree/${encodeURIComponent(
      branch,
    )}?recursive=1`
  }
  function buildResolveURL(owner, repo, branch, filePath) {
    return `https://huggingface.co/${owner}/${repo}/resolve/${encodeURIComponent(branch)}/${filePath}`
  }

  // ---------------- JSZip runner injection ----------------
  function runWithJSZip(ctx) {
    return new Promise((resolve) => {
      const js = document.createElement('script')
      js.src = chrome.runtime.getURL('libs/jszip.min.js')
      js.onload = () => {
        const runner = document.createElement('script')
        const u = new URL(chrome.runtime.getURL('scripts/runner.js'))
        u.searchParams.set('owner', ctx.owner)
        u.searchParams.set('repo', ctx.repo)
        u.searchParams.set('branch', ctx.branch)
        runner.src = u.toString()
        runner.onload = () => resolve()
        document.documentElement.appendChild(runner)
      }
      document.documentElement.appendChild(js)
    })
  }

  // ---------------- Core flow ----------------
  async function startZip(ctx) {
    try {
      createOverlay()
      setStatus(`Enumerating files from ${ctx.owner}/${ctx.repo}@${ctx.branch}…`)
      const list = await fetchJSON(buildApiTreeURL(ctx.owner, ctx.repo, ctx.branch))
      const files = list.filter((e) => e.type === 'file').map((e) => e.path)
      if (!files.length) throw new Error('No files found (or unsupported repo type).')
      setStatus(`Found ${files.length} files. Downloading…`)

      const collected = []
      let doneCount = 0
      for (const p of files) {
        setStatus(`Downloading: ${p}`)
        const buf = await fetchFileAsArrayBuffer(
          buildResolveURL(ctx.owner, ctx.repo, ctx.branch, p),
        )
        collected.push({ name: p, data: buf })
        doneCount += 1
        setProgress((doneCount / files.length) * 100)
      }

      setStatus('Generating ZIP…')
      const blob = makeStoredZip(collected)
      const a = document.createElement('a')
      a.href = URL.createObjectURL(blob)
      a.download = `${ctx.repo}-${ctx.branch}.zip`
      document.body.appendChild(a)
      a.click()
      a.remove()
      done(true, 'Download started')
    } catch (e) {
      console.error(e)
      done(false, e?.message || 'Unexpected error')
      alert(`Hugging Face ZIP: ${e?.message || e}`)
    }
  }

  function addButton(menuOrUl) {
    if (!menuOrUl) return
    
    // If it's already a UL, use it directly
    let ul = menuOrUl.tagName === 'UL' ? menuOrUl : null
    
    // Otherwise, find the <ul> element within the menu
    if (!ul) {
      ul = menuOrUl.querySelector('ul')
      if (!ul) {
        // Try finding ul with the specific class from the user's HTML
        ul = menuOrUl.querySelector('ul.m-0')
        if (!ul) {
          // Last resort: find any ul
          ul = menuOrUl.querySelector('ul')
        }
      }
    }
    
    if (!ul || hasButton(ul)) return

    const li = document.createElement('li')
    li.className = BTN_CLASS
    const button = document.createElement('button')
    button.className = 'flex w-full cursor-pointer items-center whitespace-nowrap px-3 py-1.5 text-left hover:bg-gray-50 dark:hover:bg-gray-800 leading-tight'
    
    button.innerHTML = `
      <svg class="mr-1.5 flex-none text-gray-400" width="1em" height="1em" aria-hidden="true" focusable="false" role="img" viewBox="0 0 12 13" fill="none" xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink">
        <rect x="2" y="2.5" width="8" height="4" rx="1.16774" fill="currentColor" fill-opacity="0.4"></rect>
        <rect x="4.5" y="6.5" width="3" height="3.5" rx="1.16774" fill="currentColor" fill-opacity="0.7"></rect>
        <rect x="2" y="6.5" width="2.5" height="3.5" rx="1.16774" fill="currentColor" fill-opacity="0.5"></rect>
        <rect x="7.5" y="6.5" width="2.5" height="3.5" rx="1.16774" fill="currentColor" fill-opacity="0.5"></rect>
      </svg>
      <span class="truncate">Download as ZIP</span>
    `

    button.addEventListener('click', async (e) => {
      e.preventDefault()
      e.stopPropagation()
      const ctx = parseRepoCtx()
      if (!ctx) {
        alert('Could not determine repo context from URL.')
        return
      }
      await runWithJSZip(ctx)
    })

    li.appendChild(button)
    ul.appendChild(li)
  }

  function tryAddButton() {
    // Try multiple selectors for the menu
    const selectors = [
      'div[role="menu"]',
      'ul.m-0',
      'ul.min-w-full',
      '[role="menu"] ul',
    ]
    
    for (const selector of selectors) {
      const menus = document.querySelectorAll(selector)
      menus.forEach((menu) => {
        // If selector matches ul directly, pass it; otherwise find ul inside
        if (menu.tagName === 'UL') {
          addButton(menu)
        } else {
          addButton(menu)
        }
      })
    }
    
    // Also try to find ul by looking for "Clone repository" text
    const allUls = document.querySelectorAll('ul')
    for (const ul of allUls) {
      const text = ul.textContent || ''
      if (text.includes('Clone repository') && !hasButton(ul)) {
        addButton(ul)
      }
    }
  }

  const obs = new MutationObserver(() => {
    tryAddButton()
  })

  obs.observe(document.body, { childList: true, subtree: true })

  // Also listen for clicks on the dropdown button to catch menu opening
  document.addEventListener('click', (e) => {
    const btn = e.target.closest('button.btn')
    if (btn && btn.querySelector('svg[viewBox="0 0 32 32"]')) {
      // Likely the dropdown button, wait a bit for menu to appear
      setTimeout(tryAddButton, 100)
      setTimeout(tryAddButton, 300)
      setTimeout(tryAddButton, 500)
    }
  }, true)

  // Initial try
  tryAddButton()
  
  // Also try periodically in case menu appears later
  setInterval(tryAddButton, 1000)
})()
