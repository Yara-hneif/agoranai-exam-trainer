# Hebrew recordings

One MP3 per Hebrew sentence in the app, in [`audio/`](../audio). The voice is computer-generated.

- **File name:** a hash of the spoken text (`clipName` in [`src/core/audio.js`](../src/core/audio.js)). `list.json` lists all names and is used by "save audio for offline use". If a sentence changes, its name changes too. The app then falls back to the phone's own Hebrew voice until a new file is made.
- **To regenerate:** export `{name: text}` for the sentences from the app (`clipParts` and `clipName`), then run [`tools/audio/make.py`](../tools/audio/make.py). It needs the Python package from [BlueTTS](https://github.com/maxmelichov/BlueTTS) and the files of [BlueV3-onnx](https://huggingface.co/notmax123/BlueV3-onnx).
- **Location:** `audio/` stays at the top level on purpose. Phones that saved the recordings for offline use have them stored under this address.
- **Pronunciation:** corrections are in `WORDS` and `fix` in `make.py`. To correct a word, edit it there, delete the affected files, run the script again and keep `audio/list.json` in step with the files.

Licences: BlueTTS code and BlueV3 model are MIT; its audio decoder is a derivative of Supertonic-3 (Supertone Inc.) under BigScience OpenRAIL-M; Hebrew pronunciation model RenikudPlus, Apache-2.0. The voice `adam` is computed from speaker 8088 of [LibriTTS-R](https://www.openslr.org/141/) (Koizumi et al., 2023), CC BY 4.0.
