"""Voice the social clip with Pocket TTS (Kyutai, MIT code, CC-BY-4.0 weights) and time every word with Whisper.

    art/out/tts-venv/Scripts/python art/build_voice.py

Setup, once:  python -m venv --system-site-packages art/out/tts-venv
              art/out/tts-venv/Scripts/python -m pip install pocket-tts scipy openai-whisper
                  --extra-index-url https://download.pytorch.org/whl/cpu
The narrator is Pocket's built-in "stuart_bell" voice (a LibriVox narrator, CC0); no voice is cloned.
He is a very polite, delighted British gentleman describing a man screaming: the contrast is the joke.

Writes art/out/social/voice_<n>.wav (silence trimmed) and voice.json: per line, the shot it plays over, when it
starts in that shot, and when each caption word is spoken (seconds into the line). art/build_social.py reads both.
"""
import json, os, re
import numpy as np, scipy.io.wavfile as wf
import whisper
from pocket_tts import TTSModel

HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(HERE, "out", "social")
VOICE = "stuart_bell"
LEAD = 0.04                      # seconds of silence kept before the first word

# (shot, seconds into the shot, show as caption, caption text, spoken text)
# Spoken text may only spell out what the caption writes as digits; the words must line up one to one.
LINES = [
    ("open", 0.0, True, "ah, my prompts were far too polite!", "Ah, my prompts were far too polite!"),
    ("type", 0.0, True, "so I asked nicely!", "So I asked nicely!"),
    ("type", 1.45, True, "very civilised.", "Very civilised."),
    ("rant", 0.0, True, "then SWARMLORD rephrased it!", "Then Swarmlord rephrased it!"),
    ("rant", 2.2, True, "oh dear! what would your mother think?!", "Oh dear! What would your mother think?!"),
    ("rant", 5.3, True, "ooh, here it comes!", "Ooh, here it comes!"),
    ("rant", 7.15, True, "goodness, such passion!", "Goodness, such passion!"),
    ("rant", 9.1, True, "lovely chap, really!", "Lovely chap, really!"),
    ("rant", 10.6, True, "and off he goes!", "And off he goes!"),
    ("work", 0.0, True, "and it works! 14/14 tests pass! splendid!",
     "And it works! Fourteen out of fourteen tests pass! Splendid!"),
    ("end", 0.15, False, "RAGE-PROMPTER! do mind your language!", "Rage-Prompter! Do mind your language!"),
]

norm = lambda s: re.sub(r"[^a-z0-9]", "", s.lower())


def take(tts, state, asr, sr, n, shot, at, cap, caption, spoken):
    a = tts.generate_audio(state, spoken).numpy().astype(np.float32)
    env = np.convolve(np.abs(a), np.ones(sr // 100) / (sr // 100), "same")
    on = np.nonzero(env > 0.02 * env.max())[0]
    a = a[max(0, on[0] - int(LEAD * sr)): on[-1] + int(0.08 * sr)]          # trim the silence around it
    a = a / np.abs(a).max() * 0.8
    path = os.path.join(OUT, f"voice_{n}.wav")
    wf.write(path, sr, a)
    # time the words: Whisper hears the line, and its words are matched to the caption's in order
    heard = [w for s in asr.transcribe(path, word_timestamps=True, language="en", fp16=False,
                                       initial_prompt=spoken)["segments"] for w in s["words"]]
    merged = []                         # "Rage" + "-Prompter!" is one word
    for w in heard:
        if merged and w["word"].startswith("-"):
            merged[-1] = {**merged[-1], "word": merged[-1]["word"] + w["word"], "end": w["end"]}
        else:
            merged.append(dict(w))
    heard = merged
    words, spans, k = caption.split(), [], 0
    for j, disp in enumerate(words):
        if disp == "14/14":            # whatever Whisper heard up to the next caption word ("tests")
            nxt = norm(words[j + 1])
            e = k
            while e < len(heard) and norm(heard[e]["word"]) != nxt: e += 1
            g = heard[k:e]; k = e
        else:
            g = heard[k:k + 1]; k += 1
        assert g, f"line {n}: nothing heard for {disp!r}: {[w['word'] for w in heard]}"
        spans.append({"word": disp, "start": round(float(g[0]["start"]), 3), "end": round(float(g[-1]["end"]), 3),
                      "spoken": "".join(w["word"] for w in g).strip()})
    bad = [(s["word"], s["spoken"]) for s in spans
           if s["word"] not in ("14/14", "SWARMLORD") and norm(s["word"])[:3] != norm(s["spoken"])[:3]]
    assert not bad and k == len(heard), f"line {n}: words do not match what Whisper heard: {bad} / {[w['word'] for w in heard]}"
    return ({"n": n, "shot": shot, "at": at, "caption": cap, "duration": round(len(a) / sr, 3), "words": spans})


def main():
    os.makedirs(OUT, exist_ok=True)
    tts = TTSModel.load_model()
    state = tts.get_state_for_audio_prompt(VOICE)
    asr = whisper.load_model("small", device="cpu")
    sr = tts.sample_rate
    result = []
    for n, (shot, at, cap, caption, spoken) in enumerate(LINES):
        for attempt in range(6):            # Pocket samples, so an odd take (a garbled word) is simply redone
            try:
                result.append(take(tts, state, asr, sr, n, shot, at, cap, caption, spoken)); break
            except AssertionError as e:
                print(f"line {n}, take {attempt + 1} rejected: {str(e)[:120]}")
        else:
            raise SystemExit(f"line {n}: no clean take in 6 tries")
        print(n, shot, at, result[-1]["duration"], [(s["word"], s["start"]) for s in result[-1]["words"]])
    json.dump(result, open(os.path.join(OUT, "voice.json"), "w"), indent=1)


if __name__ == "__main__":
    main()
