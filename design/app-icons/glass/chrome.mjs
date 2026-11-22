// Minimal headless Chromium over CDP (Node 22 global WebSocket), shared by render.mjs and export.mjs.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawn } from 'node:child_process';

export async function openChrome(bin, extraArgs = []) {
	const profile = fs.mkdtempSync(path.join(os.tmpdir(), 'ionie-glass-'));
	const chrome = spawn(bin, ['--headless=new', '--remote-debugging-port=0', `--user-data-dir=${profile}`, '--hide-scrollbars', '--force-color-profile=srgb', ...extraArgs, 'about:blank'], { stdio: ['ignore', 'ignore', 'pipe'] });
	const wsUrl = await new Promise((ok, fail) => {
		let buf = '';
		chrome.stderr.on('data', d => { buf += d; const m = buf.match(/ws:\/\/\S+/); if (m) ok(m[0]); });
		chrome.on('exit', () => fail(new Error('chrome exited')));
	});
	const target = await (await fetch(`http://127.0.0.1:${new URL(wsUrl).port}/json/new?about:blank`, { method: 'PUT' })).json();
	const ws = new WebSocket(target.webSocketDebuggerUrl);
	await new Promise(ok => ws.addEventListener('open', ok));
	let seq = 0; const waiting = new Map();
	ws.addEventListener('message', e => {
		const m = JSON.parse(e.data);
		if (m.id && waiting.has(m.id)) { const w = waiting.get(m.id); waiting.delete(m.id); m.error ? w.fail(new Error(m.error.message)) : w.ok(m.result); }
	});
	const cdp = (method, params = {}) => new Promise((ok, fail) => { const id = ++seq; waiting.set(id, { ok, fail }); ws.send(JSON.stringify({ id, method, params })); });
	const evalJs = async expr => (await cdp('Runtime.evaluate', { expression: expr, awaitPromise: true, returnByValue: true })).result.value;
	const until = async expr => { for (let i = 0; i < 200; i++) { if (await evalJs(expr)) return; await new Promise(r => setTimeout(r, 50)); } throw new Error(`timeout: ${expr}`); };
	const goto = async url => { await cdp('Page.navigate', { url }); await until('document.readyState === "complete"'); await evalJs('document.fonts.ready.then(() => true)'); };
	const view = (width, height, scale = 1) => cdp('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: scale, mobile: false });
	const transparent = on => cdp('Emulation.setDefaultBackgroundColorOverride', on ? { color: { r: 0, g: 0, b: 0, a: 0 } } : {});
	const shot = async (file, clip) => fs.writeFileSync(file, Buffer.from((await cdp('Page.captureScreenshot', { format: 'png', ...(clip ? { clip: { ...clip, scale: 1 } } : {}) })).data, 'base64'));
	const close = async () => {
		ws.close();
		await new Promise(ok => { chrome.once('exit', ok); chrome.kill(); });
		try { fs.rmSync(profile, { recursive: true, force: true, maxRetries: 5 }); } catch { /* Chrome helpers may still hold the temp profile */ }
	};
	await cdp('Page.enable');
	await cdp('Runtime.enable');
	return { cdp, evalJs, until, goto, view, transparent, shot, close };
}
