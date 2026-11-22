# Glass icons and widgets (exploration)

Glossy app icons, home-screen and Lock Screen widgets and idle loops for ionie, made after Juraj's reference set (17 Nov 2026): squircle tiles with a glass rim, inner glow, a gradient fill and one bold glyph. Juraj chose **Lilac flame** for the test version (17 Nov 2026). Since 22 Nov 2026 the shipped icons are stills of the glass slab logo instead (`design/brand/logo/render.mjs`, ADR 0013). `export.mjs` would overwrite them, so do not run it unless you mean to revert. The flat set in `../` is no longer shipped.

![preview](preview.png)

| File | Content |
|---|---|
| `glass.mjs` | Tile, glass particle (`orb`), electron, filters |
| `icons.mjs` | Six concepts: Ember, Lilac flame, Orbit, Switched on, Peak window, Check-in. `draw(prefix, t)`; `t` drives the idle loop |
| `build.mjs` | Writes `ios/<id>.svg` (1024, opaque, full bleed), `preview.html`, `anim.html` |
| `export.mjs` | Writes the chosen icon to `apps/mobile` and `apps/landing` |
| `chrome.mjs` | Headless Chromium over CDP, shared by the two scripts below |
| `render.mjs` | Headless Chromium over CDP: `ios/<id>-1024.png`, `preview.png`, `motion/<id>-idle.mp4` (2.4 s, 60 fps) |

```sh
node design/app-icons/glass/build.mjs
node design/app-icons/glass/render.mjs PATH_TO_CHROME PATH_TO_FFMPEG
```

## Limits to know before choosing

- **App icons do not animate** on iOS or Android. The loops are for the app itself (launch, after a check-in), the landing page and reels. In the app they would be a Reanimated 4 port of `idle()` in `icons.mjs`.
- **Widgets need a native build.** Pilot participants use the web export on `app.ionie.io`, where home-screen widgets do not exist. Widgets arrive with the EAS store builds (WidgetKit on iOS, Glance on Android) and need a decision record for the widget library.
- **iOS 26 adds its own glass** to layered icons made in Icon Composer. A store build should export the tile and the glyph as separate layers rather than the baked rim used here, or the rim doubles.
- **This style contradicts the brand system** in `design/brand/tokens.css` (flat, Duolingo-like, no gradients). Choosing it means changing the brand rules, not only the icon.
- Widget values (peak 10–12, the energy curve) are illustrative.
