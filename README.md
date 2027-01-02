# Portfolio

Personal site for Manav Hirani.

Live: https://manavhirani.vercel.app
Source: https://github.com/manavhirani/portfolio

## Design

The site has three stages:

1. A white page with a name and one checkbox: "leave it like this". Clear it (or scroll) to continue.
2. A guessing game from Claude Shannon's 1951 paper on the entropy of English. Visitors guess a sentence one letter at a time, then compare their counts with the person in the paper. "just let me in" skips it.
3. A desktop with four windows: me, made, worth rereading, memes.

`/#mess` opens the desktop directly.

## Where to edit

- `src/lib/profile.ts`: introduction, education, links
- `src/lib/x-posts.ts`: posts from X (the `id` is the number at the end of the post URL)
- `src/lib/memes.ts`: meme captions (templates are in `public/memes`)
- `src/components/apps.tsx`: window contents
- `src/lib/guess.ts`: the sentence, the 1951 counts, and the verdicts
- `src/components/guess.tsx`: the game
- `src/components/desktop.tsx`: the first page, window positions, taskbar

## Notes on use

`src/lib/note.ts` lists everything the site records: pages, game starts, finishes and skips, windows, projects, memes, posts and links.
`/api/note` passes them to PostHog when `POSTHOG_KEY` is set (`POSTHOG_HOST` for the EU). Without the key, nothing leaves the site.
No cookies, no IP address, no typed text. Browsers that send Do Not Track or Global Privacy Control are not recorded.

## Voice

Lowercase, short, concrete. State the thing, then stop. No buzzwords, no job title, no praise for the site itself.
Each post and meme must earn its place: to add one, first ask which one it replaces.

## Develop

```bash
npm install --legacy-peer-deps
npm run dev
```
