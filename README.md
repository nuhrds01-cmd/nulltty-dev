# nulltty.dev

Website for **Nulltty** (`nulltty.dev`) — an independent native software studio building apps for iOS, Android, macOS, Linux, and Windows.

## Structure

- `public/index.html` — Terminal-inspired studio hub with live theme switching (Dracula, Tokyo Night, Catppuccin Mocha, Gruvbox Dark), interactive `/` CLI prompt, and cards for **Veneer** and **Titrate**.
- `public/privacy/index.html` — App Store & Google Play privacy policy (`/privacy`).
- `public/support/index.html` — App support and contact page (`/support`).
- `public/404.html` — Custom 404 page.
- `public/styles.css` & `public/app.js` — Shared themes, modals, and CLI behavior.
- `src/worker.js` — Minimal Worker fallback for Cloudflare Workers Static Assets.

## Local Preview

```bash
python3 -m http.server 8080 --directory public
```
