# Working in this repository

- After changing any app file (`index.html`, `src/`, `assets/`, `manifest.webmanifest`), run `npm run stamp`. Otherwise installed apps never receive the change.
- Never rename the storage key `agoran-exam-v1`, a question id, the `audio/` folder or the cache `agoranai-exam-trainer-v1`. Saved progress and offline recordings depend on them.
- No build step: GitHub Pages serves `main` as it is. `src/` files are classic scripts sharing one scope, loaded in the order listed in `index.html`.
- An answer needs a source in `NOTES` or `SOURCES`. Without one, the reference tab shows a warning.
- Changing a Hebrew sentence requires a new recording: see `docs/audio.md`.
- Run `npm test` before opening a pull request.
