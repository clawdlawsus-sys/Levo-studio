# Levo Studio
A 3D game maker that runs in your phone browser.

## Put it on GitHub
1. Open your `Levo-studio` repository.
2. Upload `index.html`, `logo.png`, `worker.js`, `wrangler.toml` and `README.md`.
3. Settings → Pages → Deploy from a branch → `main`, `/ (root)`.

Your app: `https://YOURNAME.github.io/Levo-studio/`

## Get your MCP link (GitHub Pages can't run a server)
1. Make a free Cloudflare account.
2. Workers & Pages → Create → import your `levo-studio` repository → Deploy.
3. In Levo Studio: File → MCP link → paste the worker address.
4. Add the link it shows as a custom connector in Claude or ChatGPT (no sign-in).

Keep the link private: anyone who has it can change your place. Keep the app open to see the AI's changes.

## Password
File → Password. It is optional. It gives you a 6-digit code needed at each login.
It only locks the app on that device; it is not strong security.
