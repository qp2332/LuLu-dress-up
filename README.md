# Luna's Boutique (LuLu Dress Up)

A chibi doll boutique for a tablet: a storefront landing screen, a Dress Up room and a hair & makeup Salon.

Dress Up: Pick a skin tone, eyes and hair, then mix tops, jackets, bottoms, dresses, shoes, hats, accessories, pets and backgrounds. Recolor anything with the color dots. The dice makes a surprise outfit, the trash can resets to a plain white outfit, the arrow undoes, and the star starts a dance with confetti and music.

Salon: pick a tool, then touch or rub the doll — shampoo, rinse and blow-dry; snip, grow, curl and straighten; hair dye and streaks; lipstick, eyeshadow, blush, lashes and glitter; face-paint stickers. The trash can wipes all salon effects.

House: decorate a kitchen, a bedroom and a bathroom with 115 items. Tap to place, drag to move, tap again to use. Snacks can be fed to the dolls and pets, and dolls can sit, bathe and sleep.

Map and Playground: the House button opens a neighborhood map; tap anywhere and the doll walks there. The playground has 12 rides (swings, slide, seesaw and more) that go higher or faster with each tap, plus skies, grounds and park items.

- No ads, no links out, nothing loaded from other sites: every picture is drawn by code in `index.html`, and every sound is made in the browser.
- Installable: open the site in Safari on the iPad, then Share → Add to Home Screen. It opens full screen and works offline after the first visit.
- Outfits are saved on the device.

## Updating
The site is the built files at the top of this repo. The editable source is in `source/` (`src/art.js`, `src/art2.js`, `src/house-art.js`, `src/yard-art.js`, `src/app.js`, `src/house.js`, `src/boutique.js`, `src/map.js`, `src/style.css`). Run `python3 build.py` in `source/`, copy `dist-pwa/*` to the top of the repo, and bump `VERSION` in `sw.js` so installed copies refresh.
