// Renders the glass set with headless Chromium over CDP. Run after build.mjs:
//   node design/app-icons/glass/render.mjs [chrome] [ffmpeg]
// Writes ios/<id>-1024.png, preview.png and motion/<id>-idle.mp4 (2.4 s loop, 60 fps, 1080 × 1080).
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import http from 'node:http';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { ICONS } from './icons.mjs';
import { openChrome } from './chrome.mjs';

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

const { evalJs, until, goto, view, shot, close } = await openChrome(CHROME);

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

await close(); server.close();
console.log('rendered →', here);
