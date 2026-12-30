"""يولّد تسجيلات الصوت العبرية: python make.py texts.json <مجلد نموذج BlueV3> <مجلد الناتج> [الصوت]
texts.json: {اسم الملف: نص الجملة}، كما تحسبه clipName و clipParts في src/core/audio.js. التفاصيل في docs/audio.md."""
import json, os, re, subprocess, sys
import numpy as np

# تصحيح النطق: كلمات يخطئ النموذج في لفظها أو يلفظها بأكثر من شكل
WORDS = {
    "הרם": "haʁˈem", "העבר": "haʔavˈeʁ", "והעבר": "vehaʔavˈeʁ", "ד׳": "dˈalet", "יו": "jˈu", "הקפל": "hakˈefel",
    "בלם": "bˈelem", "הבלם": "habˈelem", "שבלם": "ʃebˈelem", "בלמים": "blamˈim", "ובלמים": "uvlamˈim",
    "כבל": "kˈevel", "הכבל": "hakˈevel", "בכבל": "bekˈevel", "כבלים": "kvalˈim", "כבלי": "kavlˈej",
    "הכנסת": "haχnasˈat", "הוצאת": "hotsaʔˈat", "הרמת": "haʁamˈat", "הסמכה": "hasmaχˈa", "החלקה": "haχlakˈa",
    "המטען": "hamitʔˈan", "כשמטען": "kʃemitʔˈan", "המרבי": "hameʁabˈi", "המרבית": "hameʁabˈit", "המפסק": "hamafsˈek",
    "חתך": "χˈeteχ", "מתג": "mˈeteɡ", "מגבלת": "miɡbalˈat", "למגבלת": "lemiɡbalˈat", "מנהל": "menahˈel",
    "מבצעים": "mevatsʔˈim", "נותק": "nutˈak", "שצבתות": "ʃetsvatˈot", "רתמת": "ʁitmˈat", "רשתות": "ʁeʃatˈot",
    "שלט": "ʃˈelet", "מתקני": "mitkanˈej", "מענב": "maʔanˈav", "ידיות": "jadijˈot", "בין": "bˈejn", "גדל": "ɡadˈal",
    "מחיתוך": "meχitˈuχ", "טונות-מטר": "tˈon mˈeteʁ", "עצור": None, "שנים": None,
}
EDGE = re.compile(r"^([^\wˈʔ׳']*)(.*?)([^\wˈʔ׳']*)$", re.S)


def fix(heb, ipa, nxt):
    h, (a, i, z) = EDGE.match(heb)[2], EDGE.match(ipa).groups()
    if h == "עצור": i = "ʔatsˈoʁ"
    elif h == "שנים": i = "ʃnˈejm" if nxt.startswith("עשר") else i
    elif WORDS.get(h): i = WORDS[h]
    if re.search("עגורנ|עגורן", h):
        i = i.replace("ɡoʁ", "ɡuʁ").replace("ˈen", "ˈan").replace("ɡuʁanˈej", "ɡuʁnˈej")
    i = re.sub("ɡˈov[ea]l$", "ɡovˈel", i)
    i = i.replace("mˈoment", "momˈent")
    i = re.sub("ʔˈonkel|ʔonkˈel", "ʔunkˈal", i)
    return a + i + z


def phonemes(tp, text):
    p = tp.plan(text, "he"); H, I = p.prepared.split(), " ".join(p.phonemes).split()
    if len(H) != len(I): raise SystemExit(f"لا تتطابق الكلمات مع النطق: {p.prepared}")
    out = " ".join(fix(h, i, H[n + 1] if n + 1 < len(H) else "") for n, (h, i) in enumerate(zip(H, I)))
    if re.search("סוג [אב]['׳]", text): out = out.replace("ʔˈelef", "ʔˈalef").replace("bˈajit", "bˈet")
    return out


def main():
    from blue_onnx import BlueTTS
    texts, model, out, voice = json.load(open(sys.argv[1], encoding="utf8")), sys.argv[2], sys.argv[3], (sys.argv + ["adam"])[4]
    t = BlueTTS(onnx_dir=f"{model}/onnx", style_json=f"{model}/voices/{voice}.json", precision="fp32")
    tp = next(v for v in vars(t.tts).values() if type(v).__name__ == "TextProcessor" or hasattr(v, "plan"))
    os.makedirs(out, exist_ok=True)
    for name, text in texts.items():
        f = f"{out}/{name}.mp3"
        if os.path.exists(f): continue
        ph = phonemes(tp, text)
        a, sr = t.synthesize(ph, lang="he", text_is_phonemes=True, speed=0.92)
        pcm = np.concatenate([np.zeros(int(sr * .08)), a.ravel(), np.zeros(int(sr * .25))]).astype("<f4").tobytes()
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "f32le", "-ar", str(sr), "-ac", "1", "-i", "-", "-af", "loudnorm=I=-17:TP=-2", "-ar", "24000", "-b:a", "40k", f], input=pcm, check=True)
        print(name, text, "|", ph, flush=True)


if __name__ == "__main__":
    main()
