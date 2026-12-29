# Portfolio

Personal site for Manav Hirani.

Live: https://manavhirani.vercel.app
Source: https://github.com/manavhirani/portfolio

## Design

The home page is white, with a name and one checkbox: "Keep this website minimal".
When a visitor clears the checkbox (or scrolls), a full desktop arrives. Each window shows real content in a different UI.
`/#mess` opens the desktop directly.

## Where to edit

- `src/lib/timeline.ts`: jobs, projects, education, links
- `src/lib/x-posts.ts`: posts from X (the `id` is the number at the end of the post URL)
- `src/components/memes.tsx`: meme drawings
- `src/components/apps.tsx`: window contents
- `src/components/desktop.tsx`: window positions, taskbar, agents, popups

## Develop

```bash
npm install --legacy-peer-deps
npm run dev
```
