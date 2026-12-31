# 2027 // Happy New Year Interactive Greeting

A simple, modern Taglish New Year greeting with 3D perspective fireworks, a 3D tiltable/flippable card, a 4-digit passcode lock, and background music support for **About You — The 1975**.

Built with plain HTML, CSS, and JavaScript — no build step required, ready for local hosting or GitHub Pages.

## 1. Add the Background Song ("About You" — The 1975)

Place your audio file inside `assets/music/` named:

```text
assets/music/about-you.mp3
```

*(Also supports `about-you.m4a` or `about-you.ogg`.)*

If no audio file is placed there yet, the music toggle will play a soft ambient synth fallback so the page still works without errors.

## 2. Customize Passcode & Message

- **Passcode**: Edit `PASSCODE` at the top of `js/main.js` (default is `2027`).
- **Taglish Letter**: Edit the text inside `.letter-body` in `index.html`.
- **2027 Manifestations**: Edit the `WISHES` array in `js/main.js`.

## 3. Run Locally or Deploy on GitHub Pages

- **Local**: Open `index.html` directly, or run any static server (e.g. `python -m http.server 8080` or VS Code Live Server).
- **GitHub Pages**: Push to your GitHub repo (`main` branch, `/ (root)` folder in **Settings → Pages**). All paths are relative so it works on both custom domains and project subpaths.
