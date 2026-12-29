# Portfolio

Personal site for Manav Hirani.

Live: https://manavhirani.vercel.app
Source: https://github.com/manavhirani/portfolio

## Design

The site has three stages:

1. A white page with a name and one checkbox: "Keep this website minimal". Clear it (or scroll) to continue.
2. A locked isometric city (Three.js with custom shaders). Visitors tune three controls until each tower touches its red frame. There are three rounds. "Skip the puzzle" appears after 20 seconds.
3. A full desktop. Windows open in separate places and do not cover each other at the start.

`/#mess` opens the desktop directly.

## Where to edit

- `src/lib/profile.ts`: introduction, education, links
- `src/lib/x-posts.ts`: posts from X (the `id` is the number at the end of the post URL)
- `src/lib/memes.ts`: meme captions (templates are in `public/memes`)
- `src/components/apps.tsx`: window contents
- `src/components/landing.tsx`: puzzle rules, tolerance, and skip time
- `src/components/landing-scene.ts`: Three.js scene and shaders
- `src/components/desktop.tsx`: window positions, taskbar, agents, popups

## Develop

```bash
npm install --legacy-peer-deps
npm run dev
```
