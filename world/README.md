# The 3D worlds: how they are made

Seven wonders you can fly, drive, ride and sail around in a web browser. No install, no map key, no monthly cost.

## Where things are

- `src/worlds/`: one file per wonder: its buildings, stops, animals, rings, coins and water. `index.js` lists them.
- `src/main.js`: the game: rides, camera, arrow, missions, menu, picture quality.
- `src/geo.js` (shape builder), `ground.js` (hills), `flora.js` (trees, houses), `animals.js`, `life.js` (people, birds, balloons, boats, sparks), `vehicles.js`, `water.js`, `sky.js`, `textures.js`.
- `data/`: real mountain heights for the Great Wall, Machu Picchu and Rio, made by `tools/heights.py`.
- `thumbs/`: pictures for the start page.
- Photos, facts and quizzes come from `../src/lessons.py`, the same as the first game.

Build: `npm install`, then `node build.mjs`. The website is made in `out/`. `out/all.html` is the whole game in one file.

## How the graphics work

1. **Everything is drawn from code.** Stone, brick, marble, grass and leaves are painted by `textures.js` when the game loads. Each has colour, bumps and shine. That is why a world is a small download.
2. **Buildings use real sizes in metres.** Arches have real depth, so light and shadow fall inside them.
3. **Real hills.** Three worlds use measured heights. Steep places turn to rock, flat places to grass, and the colours blend. Petra's canyon and the Colosseum's and Chichen Itza's ground are made up to look right.
4. **Two suns, one light.** One shadow map covers the whole world and is drawn once for each time of day. A second, sharper one follows the player.
5. **Water** shows a real mirror picture when you are close, and a cheap sky colour when you are far.
6. **Trees** are cards of leaves lit as if they were round. They are drawn in groups, and groups behind you are skipped.
7. **Finish (Best quality only):** soft shade in corners, glow round bright things, sun rays, and light sharpening.

## How it stays smooth

- Three qualities: Best (computers), Medium (phones), Fast (older phones). The player can change it in the menu.
- While you play, the game measures its own speed. If it is slow it lowers the drawing size and then turns off extras, one small step at a time (`LADDER` in `main.js`). If a step does not help, it goes back. It remembers what worked.
- Aim for under about 1.3 million triangles in a view on Medium and 0.5 million on Fast.

## How driving works

- `open()` in `main.js` decides if a ride may move to a spot. The car may not fall off edges, enter water, or climb cliffs. The boat may only be on water.
- When something is in the way, the ride slides along it and turns its nose the same way. If it is still stuck, it turns to the open side by itself. After 1.5 seconds it moves to clear ground.
- `solid` holds the things you cannot pass through.

## Adding a wonder

1. Copy a file in `src/worlds/`, change `key`, names, `start`, `centre`, `radius`, five `stops`, `animals`, `rings`, `coins`, and write `build()`.
2. Add it to `index.js`, add its lesson in `../src/lessons.py`, and put a 640 x 360 picture in `thumbs/`.
3. If it has water, give it `water(x,z)` (the water level, or null for land) and `boat`. A stop out on the water also needs `dock`, the place on land where the car changes to the boat.
4. Run the checks in `tests/`.

## Checks

- `node tests/play.cjs name quality width height` with `WN=key`: plays the whole world: buttons, five stars, photos, quiz, stamp, walls, plane, animals, rings, boat, night.
- `node tests/reach.cjs` with `WN=key`: can the car reach every star, and the boat its star?

Both need Playwright.

## Credits

Heights: Terrain Tiles (Mapzen, on AWS), using SRTM data from NASA and USGS. Three.js, MIT licence. Photo credits are under each photo.
