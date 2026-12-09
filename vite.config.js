import { defineConfig } from 'vite'
import { globSync } from 'fs'
import { exec } from 'child_process'
import path from 'path'
import { fileURLToPath } from 'url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))

const htmlFiles = globSync('**/*.html', {
  cwd: __dirname,
  ignore: ['node_modules/**'],
})

const input = Object.fromEntries(
  htmlFiles.map((file) => [
    file.replace(/\.html$/, ''),
    path.resolve(__dirname, file),
  ])
)

const overlayHtml = `
<style>
#__gs{position:fixed;top:14px;right:14px;z-index:2147483647;font-family:system-ui,sans-serif}
#__gs *{box-sizing:border-box}
#__gs-panel{background:#1e1e2e;border:1px solid #45475a;border-radius:10px;overflow:hidden;width:230px;box-shadow:0 8px 32px rgba(0,0,0,.55)}
#__gs-hdr{display:flex;align-items:center;justify-content:space-between;padding:8px 12px;background:#313244;cursor:pointer;user-select:none}
#__gs-title{color:#cdd6f4;font-weight:700;font-size:12px;letter-spacing:.4px}
#__gs-arr{color:#6c7086;font-size:10px}
#__gs-body{padding:10px}
#__gs-btn{display:block;width:100%;padding:7px 10px;background:#89b4fa;color:#1e1e2e;border:none;border-radius:6px;cursor:pointer;font-weight:700;font-size:12px}
#__gs-btn:disabled{opacity:.55;cursor:not-allowed}
#__gs-log{margin-top:8px;font-size:11px;line-height:1.5;display:none;max-height:110px;overflow:auto;white-space:pre-wrap;padding:6px 8px;background:#181825;border-radius:5px;color:#a6e3a1;font-family:monospace}
</style>
<div id="__gs">
  <div id="__gs-panel">
    <div id="__gs-hdr">
      <span id="__gs-title">↻ Git Sync</span>
      <span id="__gs-arr">▼</span>
    </div>
    <div id="__gs-body">
      <button id="__gs-btn">Обновить из репо</button>
      <pre id="__gs-log"></pre>
    </div>
  </div>
</div>
<script>
(function(){
  var hdr=document.getElementById('__gs-hdr');
  var body=document.getElementById('__gs-body');
  var arr=document.getElementById('__gs-arr');
  var btn=document.getElementById('__gs-btn');
  var log=document.getElementById('__gs-log');
  var open=true;
  hdr.addEventListener('click',function(){
    open=!open;
    body.style.display=open?'':'none';
    arr.textContent=open?'▼':'▶';
  });
  btn.addEventListener('click',function(){
    btn.disabled=true;
    btn.textContent='Получаю изменения…';
    log.style.display='block';
    log.textContent='';
    log.style.color='#cdd6f4';
    fetch('/api/git-pull',{method:'POST'})
      .then(function(r){return r.json()})
      .then(function(d){
        btn.disabled=false;
        btn.textContent='Обновить из репо';
        if(d.error){log.style.color='#f38ba8';log.textContent=d.error;}
        else{log.style.color='#a6e3a1';log.textContent=d.output||'Уже актуально';}
      })
      .catch(function(e){
        btn.disabled=false;
        btn.textContent='Обновить из репо';
        log.style.color='#f38ba8';
        log.textContent='Ошибка: '+e.message;
      });
  });
})();
</script>
`

function gitSyncPlugin() {
  return {
    name: 'git-sync',
    configureServer(server) {
      server.middlewares.use('/api/git-pull', (req, res) => {
        if (req.method !== 'POST') {
          res.writeHead(405)
          res.end()
          return
        }
        exec('git pull origin main', { cwd: __dirname }, (error, stdout, stderr) => {
          res.writeHead(200, { 'Content-Type': 'application/json' })
          if (error) {
            res.end(JSON.stringify({ error: stderr || error.message }))
          } else {
            res.end(JSON.stringify({ output: stdout.trim() }))
          }
        })
      })
    },
    transformIndexHtml(html, ctx) {
      if (!ctx.server) return html
      return html.replace('</body>', overlayHtml + '\n</body>')
    },
  }
}

export default defineConfig({
  build: {
    rollupOptions: { input },
  },
  plugins: [gitSyncPlugin()],
})
