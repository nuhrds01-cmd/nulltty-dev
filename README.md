# nulltty.dev

Website for **Nulltty** (`nulltty.dev`) — an independent native software studio building apps for iOS, Android, macOS, Linux, and Windows.

## Structure

- `public/index.html` — Terminal-inspired studio hub with live theme switching (Dracula, Tokyo Night, Catppuccin Mocha, Gruvbox Dark), interactive `/` CLI prompt, and cards for **Veneer** and **Titrate**.
- `public/privacy/index.html` — App Store & Google Play privacy policy (`/privacy`).
- `public/support/index.html` — App support and contact page (`/support`).
- `public/404.html` — Custom 404 page.
- `public/_headers` — Security headers for static asset responses.
- `public/styles.css` & `public/app.js` — Shared themes, modals, and CLI behavior.
- `cloudflare.config.ts` — Cloudflare Workers Static Assets configuration for `nulltty-dev`.

## Local Preview

```bash
python3 -m http.server 8080 --directory public
```

## Patch notes

- Privacy and Support can change theme on a phone. Those pages only had the theme pills, which are hidden on small screens.
- The 404 page has the same theme switch and a mute button. It was starting the background track with no way to stop it.
- The privacy policy names both preferences the site stores in the browser: the color theme, and whether the background track is on.

## Auto-Deploy to Cloudflare

In **Cloudflare Dashboard → Workers & Pages → `nulltty-dev` → Settings → Build**:
1. Connect GitHub repository `nuhrds01-cmd/nulltty-dev` (branch `main`).
2. Set **Build command** to `npm ci` and **Deploy command** to `npx cf deploy public`.
