# Architecture

A static site with no build step and no runtime dependencies. GitHub Pages serves the `main` branch as it is.

## Layers

| Folder | Contains | Rule |
| --- | --- | --- |
| `src/data` | Questions, answer choices, sources, scenarios | Content only. The one exception is the loop at the end of `extra-questions.js`, which adds its questions to the bank. |
| `src/core` | Saved state, study schedule, answer choices, audio | No screens |
| `src/features` | One file per screen or shared visual part | Returns HTML strings; reads state from `core` |
| `src/app.js` | Tab routing, button actions, events, start-up | Loaded last |

Every button carries `data-act="name"`, and one click listener in `app.js` runs `ACT[name]`. Each action changes the state and calls `render()`, which redraws the current screen.

## Script order

The files are classic scripts sharing one global scope, not ES modules. They were split from a single `index.html` without changing the code, so the order in `index.html` matters: a file may use at load time only what an earlier file defines. A test checks that every file in `src/` is loaded. Moving to ES modules is a possible next step.

## Progress

Progress is stored in the browser's `localStorage` under `agoran-exam-v1`. Nothing is sent to a server. `clean()` in `src/core/state.js` validates saved or imported data before use. Entries are linked to question ids, so an existing id must never change.

A correct answer moves a question's next review further away (1, 3, 7, 16, then 30 days), but never past the day before the exam.

## Offline use and updates

`sw.js` stores the whole app as one version, so files from two versions are never mixed.

1. `npm run stamp` writes the list of app files and a hash of their contents into `sw.js`.
2. The browser sees a changed `sw.js`, downloads the complete new version, then removes the old one.
3. The page reloads into the new version if the user has not touched it yet. Otherwise the update appears the next time the app opens.

Recordings live in a separate cache, because their names are hashes of their text and they never change. See [audio.md](audio.md).

## Styles

`tailwind.css` is a precompiled Tailwind file holding only the classes in use. The app's own styles are in `app.css`, and a new Tailwind class has to be added by hand.
