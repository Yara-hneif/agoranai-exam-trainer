<div align="center">

<img src="icon-192.png" width="88" alt="">

# Agoranai Exam Trainer

**A Hebrew and Arabic study app for the Israeli tower crane operator exam (עגורנאי צריח)**

[Open the app](https://yara-hneif.github.io/agoranai-exam-trainer/) · [العربية](README.ar.md)

</div>

## The story

I built this app for someone dear to me who is studying to become a tower crane operator.

The exam is in Hebrew and covers law, physics, daily checks, hand signals and decisions where a mistake can cost a life. I wanted to help with something better than rereading a booklet: studying that is enjoyable, and that works. So the app asks, explains in Arabic, repeats what was missed, and rehearses the exam out loud in Hebrew.

## Inside the app

| Daily plan | Question | Explanation and source | Examiner traps |
| :---: | :---: | :---: | :---: |
| <img src="docs/screenshots/plan.png" width="200" alt="Daily plan with review, new questions and exam simulation"> | <img src="docs/screenshots/question.png" width="200" alt="A question in Hebrew and Arabic with a crane-shaped timer"> | <img src="docs/screenshots/feedback.png" width="200" alt="Correct answer with its explanation and legal source"> | <img src="docs/screenshots/traps.png" width="200" alt="Trap card comparing a common mistake with the safety rule"> |

| Load simulator | Exam simulation | Quick reference | Key numbers |
| :---: | :---: | :---: | :---: |
| <img src="docs/screenshots/simulator.png" width="200" alt="Crane drawing with weight and radius sliders"> | <img src="docs/screenshots/final-exam.png" width="200" alt="Oral exam question with a model answer in Hebrew"> | <img src="docs/screenshots/reference.png" width="200" alt="Emergency numbers and work situations"> | <img src="docs/screenshots/numbers.png" width="200" alt="Sheet of key numbers"> |

## Features

- **115 questions and answers in Hebrew and Arabic.** 111 carry a note about their source.
- **A daily plan** that spaces out reviews and finishes the material before the exam date.
- **A mistake vault:** a missed question stays there until it is answered correctly twice.
- **An exam simulation:** an oral interview, then 15 practical stations.
- **A language choice:** Hebrew with Arabic, or Hebrew only across the whole app. The notes show the Hebrew wording of the regulations.
- **Hebrew recordings** of the questions and answers, to practise listening and speaking.
- **A simulator** for a full shift: morning check, load moment, stop decisions, urgent situations and closing.
- **A searchable reference** with key numbers and what to do in common work situations.
- **Works offline** and installs on a phone like an app. Progress stays on the device, with no account.

## How it is built

Plain HTML, CSS and JavaScript, with no framework, build step or runtime dependencies. A service worker handles offline use, and GitHub Pages hosts the site.

| Path | Contains |
| --- | --- |
| `index.html` | The whole app: questions, screens, styles and logic |
| `sw.js` | Offline support |
| `pack.bin` | Optional encrypted text pack. The app works the same without it |
| `audio/` | Hebrew recordings, with a [guide](audio/README.md) to how they are made |
| `docs/screenshots/` | Images used on this page |

## Run it locally

You need Python 3 to serve the site.

```bash
git clone https://github.com/Yara-hneif/agoranai-exam-trainer.git
cd agoranai-exam-trainer
python3 -m http.server 8000        # http://localhost:8000
```

## Accuracy

This is a study aid, not an official reference. Answers were checked against the Israeli tower crane regulations, Ministry of Labour documents and other published safety sources, which the app links to. A few answers still have no official source or have sources that disagree. The app marks these in its reference tab. On site, the manufacturer's instructions, the site manager and the law come first.

## Credits

- **Hebrew voice:** computer-generated with [BlueTTS](https://github.com/maxmelichov/BlueTTS), from a [LibriTTS-R](https://www.openslr.org/141/) speaker (CC BY 4.0). Full licences are in [audio/README.md](audio/README.md).
- **Font:** [Rubik](https://github.com/googlefonts/rubik), SIL Open Font License 1.1.
- **Styles:** [Tailwind CSS](https://tailwindcss.com/), MIT.
