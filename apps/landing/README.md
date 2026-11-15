# ionie landing

Static landing page for <https://ionie.io>. No install or build step: Vercel serves `public/` as is (`vercel.json`). The app lives separately at <https://app.ionie.io> (`apps/mobile`).

- `public/index.html`: content and styles. Colours and fonts mirror `design/brand/tokens.css`; text is Carbon on Cosmic Latte (WCAG AA).
- `public/icon.png`: app icon V4 from `design/app-icons/ios/v4-skok-1024.png`.

Preview locally: `python3 -m http.server 8087 --bind 127.0.0.1 --directory apps/landing/public`.

This is the first, minimal version (15 Nov 2026). Messaging is revised once the personas are done.
