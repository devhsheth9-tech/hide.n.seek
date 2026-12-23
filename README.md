# hide.n.seek

A 3D hide-and-seek game for phones, iPads and laptops. The seeker counts to 45.

- Play with friends (2 to 8 people taking turns on one screen), hide alone, or seek alone.
- Vote for a setting, or use photos of your own room as the walls. Photos never leave the device.

The whole game is in `public/index.html`, with no build step. three.js r128 (MIT) and the Fredoka font (OFL) are included.

Cloudflare Workers serves the `public` folder. When this repository is connected to Cloudflare, each push to `main` updates the site. Deploy command: `npx wrangler deploy`.
