# Editing the content

| To change | Edit |
| --- | --- |
| The original question bank | `src/data/questions.js` |
| Answer choices for those questions | `src/data/options.js` |
| Added questions and their sources | `src/data/extra-questions.js` |
| Source notes shown under an answer | `src/data/notes.js` |
| "What is asked" explanations and Hebrew terms | `src/data/plain-language.js` |
| Trap cards | `src/data/traps.js` |
| Simulator missions | `src/data/scenarios.js` |
| Oral questions and practical stations | `src/data/oral-questions.js`, `src/data/practical-stations.js` |
| "What do I do now?" situations | `src/data/situations.js` |
| Arabic names of topics and sources | `src/data/translations.js` |

## Rules

- Keep existing question ids. Saved progress is linked to them.
- Every new answer needs a source. A question without a note gets a warning in the reference tab.
- In `options.js`, `k` must appear in the Hebrew question and `a` in the Hebrew answer. If they stop matching, the app hides the choices instead of showing wrong ones, and a test fails.
- A changed Hebrew sentence needs a new recording: see [audio.md](audio.md).

Then run `npm run stamp` and `npm test`.

## Open points

- Question 5: sources differ on the moment limiter test load, and the regulations do not state a percentage. The app shows the conflict.
- Questions 15, 16, 18 and 23 have not been matched to an official source yet.
- The number of questions in the mock exam (40) is an estimate.
