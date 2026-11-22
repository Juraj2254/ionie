// Renders the ray-traced glass logo (apps/landing/src/logo.tsx) into every static icon the app and landing ship.
//   corepack pnpm --filter @ionie/landing build
//   node design/brand/logo/render.mjs [chrome]
// App icons cannot run WebGL, so each icon is a settled still of the same render the landing shows live.
// Replaces the Lilac flame export (design/app-icons/glass/export.mjs) from 22 Nov 2026.
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { openChrome } from '../../app-icons/glass/chrome.mjs';

const here = path.dirname(fileURLToPath(import.meta.url));
const repo = path.resolve(here, '../../..');
const site = path.join(repo, 'apps/landing/public');
const LATTE = '#fff8e7';

// The Android themed icon (monochrome layer) is the flat silhouette in white; launchers tint it, so it cannot be glass.

// [file, size, logo scale, background, rounded tile]
const targets = [
	['apps/mobile/assets/icon.png', 1024, 0.78, LATTE, false],
	['apps/mobile/assets/favicon.png', 256, 0.86, LATTE, true],
	['apps/mobile/assets/adaptive-foreground.png', 1024, 0.56, 'transparent', false],
	['apps/mobile/public/apple-touch-icon.png', 180, 0.78, LATTE, false],
	['apps/mobile/public/icon-192.png', 192, 0.8, LATTE, true],
	['apps/mobile/public/icon-512.png', 512, 0.8, LATTE, true],
	['apps/mobile/public/icon-maskable-512.png', 512, 0.6, LATTE, false],
	['apps/landing/public/icon.png', 512, 0.8, LATTE, true],
	['apps/landing/public/apple-touch-icon.png', 180, 0.78, LATTE, false],
	['apps/landing/public/og-image.png', 1024, 0.7, LATTE, false],
];

const page = (scale, background, rounded) => `<!doctype html><link rel="stylesheet" href="/assets/logo.css">
<style>html,body{margin:0;height:100%;background:transparent}#l{width:100vw;height:100vh;${rounded ? 'border-radius:22.4%;overflow:hidden;' : ''}}</style>
<div id="l" data-glass-logo="/logo.svg" data-background="${background}" data-intro="false" data-scale="${scale}"></div>
<script type="module" src="/assets/logo.js"></script>`;

const types = { '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.png': 'image/png' };
let current = '';
const server = http.createServer((req, res) => {
	const url = new URL(req.url, 'http://x');
	if (url.pathname === '/render') { res.writeHead(200, { 'content-type': 'text/html' }); return res.end(current); }
	const file = path.join(site, path.normalize(url.pathname));
	if (!file.startsWith(site) || !fs.existsSync(file)) { res.writeHead(404); return res.end(); }
	res.writeHead(200, { 'content-type': types[path.extname(file)] ?? 'application/octet-stream' });
	fs.createReadStream(file).pipe(res);
}).listen(0, '127.0.0.1');
await new Promise(ok => server.once('listening', ok));
const origin = `http://127.0.0.1:${server.address().port}`;

const chromeBin = process.argv[2] ?? process.env.CHROME ?? 'chromium';
const { goto, view, transparent, shot, until, close } = await openChrome(chromeBin, ['--enable-unsafe-swiftshader', '--use-angle=swiftshader', '--ignore-gpu-blocklist']);
for (const [file, size, scale, background, rounded] of targets) {
	const out = path.join(repo, file);
	current = page(scale, background, rounded);
	await transparent(true);
	await view(size, size);
	await goto(`${origin}/render?${Date.now()}`);
	await until('document.querySelector("[data-ready]") !== null');
	// Progressive sampling stops once the image settles; give it time to reach full samples.
	await new Promise(r => setTimeout(r, 4000));
	await shot(out);
	console.log('→', file);
}

// Solid layers that need no WebGL.
for (const [file, body] of [
	['apps/mobile/assets/adaptive-background.png', `<body style="margin:0;background:${LATTE}">`],
	['apps/mobile/assets/adaptive-monochrome.png', `<body style="margin:0;display:grid;place-items:center;height:100vh"><img src="/logo.svg" style="width:56%;filter:brightness(0) invert(1)">`],
]) {
	current = `<!doctype html>${body}`;
	await transparent(true);
	await view(1024, 1024);
	await goto(`${origin}/render?${Date.now()}`);
	await shot(path.join(repo, file));
	console.log('→', file);
}
await close();
server.close();
