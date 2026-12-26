# Regex Tester 🔍

Test regular expressions live in your browser — matches highlighted as you type.

## Features

- Live highlighting of every match in your test text
- Flags g / i / m / s / u, with a clear error message when the pattern is invalid
- Match list with position and capture groups ($1, $2…)
- Replace preview with group references, plus copy buttons for matches and replaced text
- Presets: email, Vietnamese phone number, dd/mm/yyyy date, URL, number, hashtag
- Zero-length patterns are handled safely; everything runs locally, nothing is uploaded

## Run it

Open `index.html` in any browser, or serve the folder:

```bash
python3 -m http.server 8000
```

Then visit http://localhost:8000 — no build step, no account.
