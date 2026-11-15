// Izvoz skupa ikona: iOS 1024, Android adaptivni slojevi (pozadina, sadržaj, monokromno) i pregled.
// Varijanta: { id, name, idea, bg, fg: mono => svg u kutiji 100 × 100, ios?: { scale } }
import fs from 'node:fs';
import path from 'node:path';

export function buildSet({ variants, dir, title, tokens, label = 'V' }) {
	// ── izlazni SVG-ovi ──
	const svg = (vb, size, body, extra = '') =>
		`<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vb}" width="${size}" height="${size}"${extra}>${body}</svg>\n`;
	const iosBody = v => {
		const s = v.ios?.scale ?? 1;
		const inner = s === 1 ? v.fg(false) : `<g transform="translate(50 50) scale(${s}) translate(-50 -50)">${v.fg(false)}</g>`;
		return `<rect width="100" height="100" fill="${v.bg}"/>${inner}`;
	};
	// Android: 108 dp platno; krug r = 43 jedinice (elektroni uključeni) → 33 dp, sigurna zona promjera 66 dp
	const ANDROID = 'translate(54 54) scale(0.76) translate(-50 -50)';
	const monoBody = v => `<defs><mask id="m" maskUnits="userSpaceOnUse" x="0" y="0" width="108" height="108"><rect width="108" height="108" fill="#000"/><g transform="${ANDROID}">${v.fg(true)}</g></mask></defs><rect width="108" height="108" fill="#fff" mask="url(#m)"/>`;

	fs.mkdirSync(path.join(dir, 'ios'), { recursive: true });
	for (const v of variants) {
		fs.writeFileSync(path.join(dir, 'ios', `${v.id}.svg`), svg('0 0 100 100', 1024, iosBody(v)));
		const android = path.join(dir, 'android', v.id);
		fs.mkdirSync(android, { recursive: true });
		fs.writeFileSync(path.join(android, 'background.svg'), svg('0 0 108 108', 432, `<rect width="108" height="108" fill="${v.bg}"/>`));
		fs.writeFileSync(path.join(android, 'foreground.svg'), svg('0 0 108 108', 432, `<g transform="${ANDROID}">${v.fg(false)}</g>`));
		fs.writeFileSync(path.join(android, 'monochrome.svg'), svg('0 0 108 108', 432, monoBody(v)));
	}

	// ── pregled ──
	const iosTile = (v, size) => `<div class="ios" style="width:${size}px;height:${size}px;border-radius:${size * 0.2237}px">${svg('0 0 100 100', size, iosBody(v))}</div>`;
	const andTile = (v, size, shape) => {
		const full = size * 108 / 72, off = -(full - size) / 2;
		return `<div class="and ${shape}" style="width:${size}px;height:${size}px"><svg viewBox="0 0 108 108" width="${full}" height="${full}" style="margin:${off}px 0 0 ${off}px"><rect width="108" height="108" fill="${v.bg}"/><g transform="${ANDROID}">${v.fg(false)}</g></svg></div>`;
	};
	const themed = (v, size) => {
		const full = size * 108 / 72, off = -(full - size) / 2;
		return `<div class="and circle" style="width:${size}px;height:${size}px;background:#FFEDC2"><svg viewBox="0 0 108 108" width="${full}" height="${full}" style="margin:${off}px 0 0 ${off}px">${monoBody(v).replace('fill="#fff" mask', 'fill="#6B4400" mask').replaceAll('id="m"', `id="m-${v.id}"`).replace('url(#m)', `url(#m-${v.id})`)}</svg></div>`;
	};

	const preview = `<!doctype html>
	<html lang="hr"><head><meta charset="utf-8"><title>${title}</title>
	<link rel="stylesheet" href="${tokens}">
	<style>
		* { box-sizing: border-box; margin: 0; }
		body { background: var(--cosmic-latte); color: var(--carbon); font: 600 16px/1.4 var(--font-text); padding: 44px; width: 1560px; }
		h1 { font: 800 40px/1 var(--font-display); margin-bottom: 26px; }
		.head, .row { display: grid; grid-template-columns: 270px 220px 220px 180px 150px 1fr; gap: 18px; align-items: center; }
		.head { font: 900 12px/1 var(--font-text); letter-spacing: .1em; text-transform: uppercase; color: var(--regolith); padding: 0 24px 12px; }
		.row { background: #fff; border: 2px solid var(--stardust); border-bottom-width: 6px; border-radius: 28px; padding: 20px 24px; margin-bottom: 16px; }
		.row h2 { font: 800 26px/1.05 var(--font-display); }
		.row h2 small { display: block; font: 900 12px/1 var(--font-text); letter-spacing: .1em; color: var(--regolith); margin-bottom: 6px; }
		.row p { font-size: 14px; color: var(--regolith); margin-top: 8px; }
		.ios, .and { overflow: hidden; flex: none; }
		.and.circle { border-radius: 50%; } .and.squircle { border-radius: 32%; }
		.pair { display: flex; gap: 12px; align-items: center; }
		.home { display: flex; gap: 10px; align-items: center; background: #2B4A6F; border-radius: 22px; padding: 14px 16px; }
		.home.light { background: #DCEBFF; }
	</style></head><body>
	<h1>${title}</h1>
	<div class="head"><span>Varijanta</span><span>iPhone</span><span>Android</span><span>Android, tematska</span><span>Malo, 60 i 40 px</span><span>Na početnom zaslonu</span></div>
	${variants.map((v, i) => `
	<div class="row">
		<div><h2><small>${label}${i + 1}</small>${v.name}</h2><p>${v.idea}</p></div>
		<div>${iosTile(v, 200)}</div>
		<div class="pair">${andTile(v, 200, 'circle')}</div>
		<div class="pair">${andTile(v, 80, 'squircle')}${themed(v, 80)}</div>
		<div class="pair">${iosTile(v, 60)}${andTile(v, 40, 'circle')}</div>
		<div><div class="home">${variants.map(o => iosTile(o, o === v ? 56 : 44)).join('')}</div></div>
	</div>`).join('')}
	</body></html>`;
	fs.writeFileSync(path.join(dir, 'preview.html'), preview);
	console.log('ok:', variants.length, 'varijanti →', dir);
}
