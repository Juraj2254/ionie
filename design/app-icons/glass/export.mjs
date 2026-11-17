// Exports the chosen glass icon to every place the app shows an icon.
//   node design/app-icons/glass/export.mjs [chrome]
// Chosen for the test version (Juraj, 17 Nov 2026): Lilac flame.
//   apps/mobile/assets/   icon.png (iOS, 1024 opaque), favicon.png, adaptive-{foreground,background,monochrome}.png (Android)
//   apps/mobile/public/   apple-touch-icon.png, icon-192.png, icon-512.png, icon-maskable-512.png (home-screen shortcut, web manifest)
//   apps/landing/public/  icon.png (rounded), apple-touch-icon.png, og-image.png (1024 opaque)
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { svg, mode } from './glass.mjs';
import { ICONS } from './icons.mjs';
import { openChrome } from './chrome.mjs';

export const CHOSEN = 'lilac';

const here = path.dirname(fileURLToPath(import.meta.url));
const repo = path.resolve(here, '../../..');
const icon = ICONS.find(i => i.id === CHOSEN);

// Each variant sets the export mode, draws, then restores the default.
const draw = (opts = {}) => {
	Object.assign(mode, { fullBleed: false, layer: 'all', glyphScale: 1 }, opts);
	const out = icon.draw('x');
	Object.assign(mode, { fullBleed: false, layer: 'all', glyphScale: 1 });
	return out;
};

// Android themed icon: white silhouette, eyes cut out (orb, orbit ring and electron of Lilac flame).
const monochrome = `<defs><mask id="eyes" maskUnits="userSpaceOnUse" x="0" y="0" width="100" height="100"><rect width="100" height="100" fill="#fff"/>
	<rect x="38.9" y="47.8" width="6" height="10.5" rx="3" fill="#000"/><rect x="55" y="47.8" width="6" height="10.5" rx="3" fill="#000"/></mask></defs>
	<g transform="translate(50 50) scale(0.8) translate(-50 -50)">
	<g transform="rotate(-14 50 56)"><ellipse cx="50" cy="56" rx="38" ry="10" fill="none" stroke="#fff" stroke-width="3"/></g>
	<ellipse cx="50" cy="54" rx="25" ry="26" fill="#fff" mask="url(#eyes)"/>
	<circle cx="83" cy="52" r="4.2" fill="#fff"/></g>`;

const targets = [
	// [file, size, svg body, transparent background]
	['apps/mobile/assets/icon.png', 1024, draw({ fullBleed: true }), false],
	['apps/mobile/assets/favicon.png', 256, draw(), true],
	['apps/mobile/assets/adaptive-background.png', 1024, draw({ fullBleed: true, layer: 'bg' }), false],
	['apps/mobile/assets/adaptive-foreground.png', 1024, draw({ fullBleed: true, layer: 'glyph', glyphScale: 0.72 }), true],
	['apps/mobile/assets/adaptive-monochrome.png', 1024, monochrome.replace('scale(0.8)', 'scale(0.72)'), true],
	['apps/mobile/public/apple-touch-icon.png', 180, draw({ fullBleed: true }), false],
	['apps/mobile/public/icon-192.png', 192, draw(), true],
	['apps/mobile/public/icon-512.png', 512, draw(), true],
	['apps/mobile/public/icon-maskable-512.png', 512, draw({ fullBleed: true, layer: 'norim', glyphScale: 0.8 }), false],
	['apps/landing/public/icon.png', 512, draw(), true],
	['apps/landing/public/apple-touch-icon.png', 180, draw({ fullBleed: true }), false],
	['apps/landing/public/og-image.png', 1024, draw({ fullBleed: true }), false],
];

const { goto, view, transparent, shot, close } = await openChrome(process.argv[2] ?? process.env.CHROME ?? 'chromium');
for (const [file, size, body, clear] of targets) {
	const out = path.join(repo, file);
	fs.mkdirSync(path.dirname(out), { recursive: true });
	await transparent(clear);
	await view(size, size);
	await goto(`data:image/svg+xml;base64,${Buffer.from(svg(size, body)).toString('base64')}`);
	await shot(out);
	console.log('→', file);
}
await close();
