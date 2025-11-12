(function () {
  if (window.__HF_ZIP_CORE__) return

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

  async function listAllFiles(owner, repo, branch) {
    const url = buildApiTreeURL(owner, repo, branch)
    const data = await fetchJSON(url)
    return data.filter((entry) => entry.type === 'file').map((e) => e.path)
  }

  async function zipRepo(ctx, hooks = {}) {
    const { owner, repo, branch } = ctx
    const { onList = () => {}, onProgress = () => {}, onFile = () => {}, onPhase = () => {} } = hooks

    onPhase('Enumerating files…')
    const files = await listAllFiles(owner, repo, branch)
    if (!files.length) throw new Error('No files found (or unsupported repo type).')
    onList(files.length)

    onPhase('Downloading & zipping…')
    const zip = new window.JSZip()
    let done = 0

    for (const p of files) {
      onFile(p)
      const url = buildResolveURL(owner, repo, branch, p)
      const buf = await fetchFileAsArrayBuffer(url)
      zip.file(p, buf)
      done += 1
      onProgress(done, files.length)
    }

    onPhase('Generating ZIP blob…')
    const blob = await zip.generateAsync({ type: 'blob', compression: 'DEFLATE' })

    const a = document.createElement('a')
    a.href = URL.createObjectURL(blob)
    a.download = `${repo}-${branch}.zip`
    document.body.appendChild(a)
    a.click()
    a.remove()
    onPhase('Download triggered.')
  }

  window.__HF_ZIP_CORE__ = { zipRepo }
})()

