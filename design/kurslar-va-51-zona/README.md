# asilbek.me: courses and 51-zona (design files)

Prototypes exported from a Claude Design canvas. These are design mockups, not Next.js code.

Live canvas: https://claude.ai/artifact/WF2o8xZo5oZyqHM4PfyRnP (page "Kurslar va challengelar")

| File | What it is |
|---|---|
| `Kurslar.dc.html` | The whole prototype: course list, course page, 51-zona list, challenge page |
| `Kurslar-Ichi.dc.html` | Course page, desktop |
| `Kurslar-Zona.dc.html` | 51-zona list, desktop |
| `Kurslar-Zona-Ichi.dc.html` | Challenge page, desktop |
| `Kurslar-*mobil.dc.html` | 390 px mobile views of the pages above |
| `media/` | Images and videos used by the prototype |
| `media/assets.json` | Maps each `/_blob/...` address in `Kurslar.dc.html` to its file in `media/` |

All pages live in `Kurslar.dc.html`; the other files only open it in a given state and width.

Course names, lessons, challenge texts and clip titles are sample content.

The `.dc.html` files rely on the canvas runtime (`support.js`), so opening them directly in a browser will not render them fully.
