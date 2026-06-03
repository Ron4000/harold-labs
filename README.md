Harold's Personal Website

This is a lightweight static personal website built with HTML, CSS, and vanilla JavaScript.

Contents
- index.html — Home
- education.html — Education
- hobbies.html — Hobbies (includes background audio)
- questions.html — Personal questions layout
- visitor_questions.html — Public anonymous visitor-submitted questions (client-side)
- style.css, script.js — Shared styles and scripts
- images/, audio/ — Media assets

Quick local preview
1. Open `index.html` in a browser (double-click or serve via a static server).

Optional: Serve with a simple HTTP server (recommended for proper file loading):

Python 3:

```bash
python -m http.server 8000
```

Then open http://localhost:8000 in your browser.

Notes
- Visitor-submitted questions and other client-side data are stored in the browser's `localStorage`.
- To make visitor submissions globally visible you'll need a backend (Firebase, serverless function, or similar). Contact me if you want me to add Firebase integration.

License
- Add a LICENSE file if you want to open-source this repository.
