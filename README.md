# agoranai-exam-trainer
Interactive Hebrew–Arabic exam trainer for Israeli tower crane operators (עגורנאי צריח): timed quizzes, examiner traps, practical scenarios and a key-numbers cheat sheet. Mobile-first, works offline.

**App:** https://yara-hneif.github.io/agoranai-exam-trainer/

Everything is in `index.html`: the original questions are in `QUESTIONS_DB`, the added ones in `EXTRA` (each linked to a law section or official source through `SOURCES`), the answer choices in `OPTIONS`, and the source notes in `NOTES`. `sw.js` keeps the app working offline. `SITUATIONS` (the work reference) only points at existing question ids, so it never adds a rule without a source. The daily plan, spaced review and mock exam are in `today`, `record` and `mockIds`. Progress is saved only in the visitor's browser (key `agoran-exam-v1`); it can be exported and restored from the plan tab. Intensive training: `TWINS` (easily confused questions), `ORAL` (examiner questions with the points an answer should cover), pressure mode and `readyList`. `STATIONS` holds the practical-exam stations of the final-exam simulation, in the order of the Ministry of Labour evaluation sheet.

Hebrew audio: every Hebrew sentence has a computer-generated recording in `audio/`; see [audio/README.md](audio/README.md) for the voice, its licences and how to regenerate it.
