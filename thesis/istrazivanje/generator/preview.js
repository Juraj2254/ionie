// Renders a .docx into a self-contained HTML page (docx-preview). Usage: node preview.js <in.docx> <out.html>
const fs = require('fs');
const path = require('path');
const nm = path.join(__dirname, 'node_modules');
const docx = fs.readFileSync(process.argv[2]).toString('base64');
const jz = fs.readFileSync(path.join(nm, 'jszip/dist/jszip.min.js'), 'utf8');
const dp = fs.readFileSync(path.join(nm, 'docx-preview/dist/docx-preview.min.js'), 'utf8');
fs.writeFileSync(process.argv[3], `<!doctype html><html><head><meta charset="utf-8"><style>body{margin:0;background:#888}.docx-wrapper{background:#888!important;padding:20px!important;display:grid!important;grid-template-columns:repeat(4,auto);gap:20px;justify-content:start}.docx-wrapper>section.docx{margin:0!important}</style><script>${jz}</script><script>${dp}</script></head><body><div id="c"></div><script>const b=Uint8Array.from(atob("${docx}"),c=>c.charCodeAt(0));docx.renderAsync(b.buffer,document.getElementById('c'),null,{breakPages:true});</script></body></html>`);
