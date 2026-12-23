# hide.n.seek

A 3D hide-and-seek game for phones, iPads and laptops. The seeker counts to 45.

- Quick games with random people (made-up nicknames, no chat), games with bots, private parties for 2 to 8 players with a 5-letter code, taking turns on one screen, hiding alone, or seeking alone.
- Caught players join the seekers. Hiders who stay put for 5 seconds are marked. The seeker gets a good or bad power every 20 seconds, and hiders risk something bad every 15.
- Vote for a setting, or use photos of your own room as the walls. Photos never leave the device.

- `public/game.js`: the game. `public/rules.js`: timings and powers, shared with the server.
- `src/worker.js`: the party server, one Durable Object per party, and one that matches strangers. Bots are moved by one player's device.

There is no build step. three.js r128 (MIT) and the Fredoka font (OFL) are included.

Cloudflare Workers serves the `public` folder. When this repository is connected to Cloudflare, each push to `main` updates the site. Deploy command: `npx wrangler deploy`.
