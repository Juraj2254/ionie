// Renders the glass set with headless Chromium over CDP. Run after build.mjs:
//   node design/app-icons/glass/render.mjs [chrome] [ffmpeg]
// Writes ios/<id>-1024.png, preview.png and motion/<id>-idle.mp4 (2.4 s loop, 60 fps, 1080 × 1080).
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import http from 'node:http';
import { spawn, execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { ICONS } from './icons.mjs';

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, '../..'); // design/
const CHROME = process.argv[2] ?? process.env.CHROME ?? 'chromium';
const FFMPEG = process.argv[3] ?? process.env.FFMPEG ?? 'ffmpeg';

const types = { '.html': 'text/html', '.mjs': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.png': 'image/png' };
const server = http.createServer((req, res) => {
	const file = path.join(root, decodeURIComponent(new URL(req.url, 'http://x').pathname));
	if (!file.startsWith(root) || !fs.existsSync(file)) { res.writeHead(404).end(); return; }
	res.writeHead(200, { 'content-type': types[path.extname(file)] ?? 'application/octet-stream' }).end(fs.readFileSync(file));
}).listen(0);
const base = `http://127.0.0.1:${server.address().port}/app-icons/glass/`;

const profile = fs.mkdtempSync(path.join(os.tmpdir(), 'ionie-glass-'));
const chrome = spawn(CHROME, ['--headless=new', '--remote-debugging-port=0', `--user-data-dir=${profile}`, '--hide-scrollbars', '--force-color-profile=srgb', 'about:blank'], { stdio: ['ignore', 'ignore', 'pipe'] });
const wsUrl = await new Promise((ok, fail) => {
	let buf = '';
	chrome.stderr.on('data', d => { buf += d; const m = buf.match(/ws:\/\/\S+/); if (m) ok(m[0]); });
	chrome.on('exit', () => fail(new Error('chrome exited')));
});
const port = new URL(wsUrl).port;
const target = await (await fetch(`http://127.0.0.1:${port}/json/new?about:blank`, { method: 'PUT' })).json();
const ws = new WebSocket(target.webSocketDebuggerUrl);
await new Promise(ok => ws.addEventListener('open', ok));
let seq = 0; const waiting = new Map(); const events = [];
ws.addEventListener('message', e => {
	const m = JSON.parse(e.data);
	if (m.id && waiting.has(m.id)) { const w = waiting.get(m.id); waiting.delete(m.id); m.error ? w.fail(new Error(m.error.message)) : w.ok(m.result); }
	else events.push(m);
});
const cdp = (method, params = {}) => new Promise((ok, fail) => { const id = ++seq; waiting.set(id, { ok, fail }); ws.send(JSON.stringify({ id, method, params })); });
const evalJs = async expr => (await cdp('Runtime.evaluate', { expression: expr, awaitPromise: true, returnByValue: true })).result.value;
const until = async expr => { for (let i = 0; i < 200; i++) { if (await evalJs(expr)) return; await new Promise(r => setTimeout(r, 50)); } throw new Error(`timeout: ${expr}`); };
const goto = async url => { await cdp('Page.navigate', { url }); await until('document.readyState === "complete"'); await evalJs('document.fonts.ready.then(() => true)'); };
const view = (width, height, scale = 1) => cdp('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: scale, mobile: false });
const shot = async (file, clip) => fs.writeFileSync(file, Buffer.from((await cdp('Page.captureScreenshot', { format: 'png', ...(clip ? { clip: { ...clip, scale: 1 } } : {}) })).data, 'base64'));

await cdp('Page.enable');
await cdp('Runtime.enable');

// 1. store PNGs
for (const ic of ICONS) {
	await view(1024, 1024);
	await goto(`${base}ios/${ic.id}.svg`);
	await shot(path.join(here, 'ios', `${ic.id}-1024.png`));
}

// 2. preview
await view(1600, 1000);
await goto(`${base}preview.html`);
const h = await evalJs('document.documentElement.scrollHeight');
await view(1600, h);
await shot(path.join(here, 'preview.png'));

// 3. idle loops
const MOTION = [['lilac', '#A782F5'], ['ember', '#1A110A'], ['orbit', '#0E2A63']];
fs.mkdirSync(path.join(here, 'motion'), { recursive: true });
await view(1080, 1080);
await goto(`${base}anim.html`);
await until('window.ready === true');
for (const [id, bg] of MOTION) {
	const dir = fs.mkdtempSync(path.join(os.tmpdir(), `ionie-${id}-`));
	const N = 144;
	for (let i = 0; i < N; i++) {
		await evalJs(`frame(${JSON.stringify(id)}, ${i / N}, ${JSON.stringify(bg)})`);
		await shot(path.join(dir, `${String(i).padStart(4, '0')}.png`), { x: 0, y: 0, width: 1080, height: 1080 });
	}
	execFileSync(FFMPEG, ['-v', 'error', '-y', '-framerate', '60', '-i', path.join(dir, '%04d.png'), '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', '18', path.join(here, 'motion', `${id}-idle.mp4`)]);
	fs.rmSync(dir, { recursive: true, force: true });
}

ws.close(); server.close();
await new Promise(ok => { chrome.once('exit', ok); chrome.kill(); });
try { fs.rmSync(profile, { recursive: true, force: true, maxRetries: 5 }); } catch { /* Chrome helpers may still hold the temp profile */ }
console.log('rendered →', here);
