# Window Seat

A gentle browser game for exploring the real world, with a Seven Wonders lesson: fly there, look around a 3D model, see real photos, take a quiz, earn a stamp.

- `src/` is where to make changes: `lessons.py` (facts and quizzes), `wonders.js` (3D models), `game.html` (the game), `credits.json` (photo credits).
- `python3 src/build.py` makes the finished website in `site/`. It needs Pillow.
- The `gh-pages` branch holds the finished website.

Photos keep their own licences. Each photo's author and licence are in `src/credits.json` and under the photo in the game. The Fredoka font uses the SIL Open Font License. No licence is given for the rest of the code.
