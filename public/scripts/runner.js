(function(){
  // Parse context from script query params
  try {
    var me = document.currentScript
    var params = new URL(me && me.src ? me.src : '', location.href).searchParams
    var ctx = {
      owner: params.get('owner') || '',
      repo: params.get('repo') || '',
      branch: params.get('branch') || 'main'
    }
  } catch (e) {
    console.error('HF ZIP: failed to parse context', e)
    return
  }

  var OVERLAY_ID = 'hf-zip-overlay'
  function createOverlay(){
    if (document.getElementById(OVERLAY_ID)) return
    var wrap = document.createElement('div')
    wrap.id = OVERLAY_ID
    Object.assign(wrap.style, {
      position:'fixed', top:'16px', right:'16px', zIndex: 999999, background:'white', color:'#111',
      border:'1px solid #e5e7eb', boxShadow:'0 8px 24px rgba(0,0,0,0.12)', borderRadius:'12px', padding:'12px 14px', width:'280px',
      fontFamily:'ui-sans-serif, system-ui, -apple-system, Segoe UI, Roboto, Helvetica, Arial'
    })
    wrap.innerHTML = '<div style="display:flex; align-items:center; gap:8px; font-weight:600;">'
      + '<span>Preparing ZIP…</span>'
      + '<button id="hf-zip-close" style="margin-left:auto; background:none; border:none; cursor:pointer;">✕</button>'
      + '</div>'
      + '<div id="hf-zip-status" style="margin-top:8px; font-size:12px; line-height:1.4;">Starting…</div>'
      + '<div style="height:8px; background:#f3f4f6; border-radius:999px; margin-top:8px;">'
      + '<div id="hf-zip-bar" style="height:8px; width:0%; background:#4f46e5; border-radius:999px;"></div>'
      + '</div>'
    document.body.appendChild(wrap)
    document.getElementById('hf-zip-close').onclick = function(){ wrap.remove() }
  }
  function setStatus(t){ var el = document.getElementById('hf-zip-status'); if (el) el.textContent = t }
  function setProgress(p){ var el = document.getElementById('hf-zip-bar'); if (el) el.style.width = Math.max(0, Math.min(100, p)) + '%' }

  function buildApiTreeURL(o, r, b){ return 'https://huggingface.co/api/models/'+o+'/'+r+'/tree/'+encodeURIComponent(b)+'?recursive=1' }
  function buildResolveURL(o, r, b, p){ return 'https://huggingface.co/'+o+'/'+r+'/resolve/'+encodeURIComponent(b)+'/'+p }
  async function fetchJSON(u){ var res = await fetch(u, { credentials:'same-origin' }); if(!res.ok) throw new Error('HTTP '+res.status+' for '+u); return res.json() }
  async function fetchArrayBuffer(u){ var res = await fetch(u, { credentials:'same-origin' }); if(!res.ok) throw new Error('HTTP '+res.status+' for '+u); return res.arrayBuffer() }

  async function main(){
    if (!window.JSZip) { console.error('HF ZIP: JSZip missing'); return }
    createOverlay()
    setStatus('Enumerating files from ' + ctx.owner + '/' + ctx.repo + '@' + ctx.branch + '…')
    var list = await fetchJSON(buildApiTreeURL(ctx.owner, ctx.repo, ctx.branch))
    var files = list.filter(function(e){ return e.type === 'file' }).map(function(e){ return e.path })
    if (!files.length) throw new Error('No files found (or unsupported repo type).')
    setStatus('Found ' + files.length + ' files. Downloading…')

    var zip = new window.JSZip()
    var done = 0
    for (const p of files) {
      setStatus('Downloading: ' + p)
      var buf = await fetchArrayBuffer(buildResolveURL(ctx.owner, ctx.repo, ctx.branch, p))
      zip.file(p, new Uint8Array(buf), { binary: true })
      done += 1
      setProgress((done / files.length) * 100)
    }

    setStatus('Generating ZIP…')
    var blob = await zip.generateAsync({ type: 'blob', compression: 'DEFLATE', compressionOptions: { level: 6 } }, function(meta){ if (meta && typeof meta.percent === 'number') setProgress(meta.percent) })
    var a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = ctx.repo + '-' + ctx.branch + '.zip'; document.body.appendChild(a); a.click(); a.remove()
    setStatus('Download started'); setProgress(100); setTimeout(function(){ var el = document.getElementById(OVERLAY_ID); if (el) el.remove() }, 2000)
  }

  main().catch(function(e){ console.error(e); alert('Hugging Face ZIP: ' + (e && e.message ? e.message : e)) })
})()

