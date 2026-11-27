# Donna: demo site

**Live demo: https://aaru1801.github.io/donna/**

Donna is an AI recruiting coordinator. She won **Best Use of ElevenLabs** and **Best Project Built with Wasp** at the YC Startups × ElevenLabs Hackathon in Waterloo (November 2026).

Donna runs a short voice screen with an ElevenLabs agent and grades the call against the role's rubric. Every score has a ▶ button that plays the moment of the call it's based on. She can propose an interview, but nothing reaches the founder's calendar until the founder approves.

This repo is the public demo site, and it runs entirely in the browser. The candidates are made up, and the call is a recording made with ElevenLabs voices. The real app, a Wasp app that talks to a live ElevenLabs agent, is at [yinbri/donna](https://github.com/yinbri/donna).

Made by Brian Yin, Sam Wang, Aarav Bhargava and Randeep Pal.

## Try it

- **Take a screen** (`#/apply`): tick the consent box, watch the research step, and listen in on the voice screen.
- **Founder view** (`#/founder`): every screen ranked, and Ask Donna for who to meet.
- **Sam Rivera** (`#/founder/sam`): press ▶ on a score to hear the sentence behind it, then try to book the interview without approval.

## Run it

```console
npm install
npm run dev      # http://localhost:5173/donna/
npm run build    # writes dist/, which the gh-pages branch serves
```

## How it's built

Vite and React. The pages are Donna's own, ported from the app by way of the demo video's copies, and they use the app's stylesheet (`src/styles.css`). Hash routes (`#/apply`) keep every page on the one `index.html` that GitHub Pages serves.

- `scripts/build-call-audio.py` stitches the demo call's nine ElevenLabs clips into `public/media/call.mp3` and writes each turn's timing and loudness to `src/donna/call.json`. The ▶ receipts play slices of that file.
- `scripts/build-data.py` copies the demo data from the team repo into `src/donna/data.ts` and `src/donna/people.ts`.

Both scripts read from a checkout of the team repo in `../team`.

Hero photo by Mohammad Alizade on Unsplash. Demo headshots are DiceBear "notionists" (CC0).
