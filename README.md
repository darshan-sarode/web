# Iceburg

A portfolio built with React, TypeScript, and Vite.

## Run locally

```sh
npm install
npm run dev
```

Create a production build with `npm run build`; the deployable site is written to `dist/`. Vite uses relative asset paths so the build can be hosted at a domain root or a project subpath, including GitHub Pages.

## Personalize

Edit `src/data.ts` to update project descriptions, photographs, social links, the CV path, and the Chess.com profile destination. Put the CV PDF at `public/cv.pdf` or change the configured path. Replace the sample landscape photographs with your own images.

The chess easter egg fetches the Chess.com Daily Puzzle when opened. If that request is unavailable, it uses a small local collection that rotates by UTC day. Solving a puzzle reveals Darshan's Chess.com profile and a direct game-challenge link.

The Machines section groups the supplied ride photographs and videos into one album in `public/machines/`.

On desktop, portfolio sections expand into connected canvas nodes. Drag empty space to pan, drag a node (or its open card header) to reposition it, and scroll over the canvas to zoom around the pointer. On mobile, sections open in a dismissible dialog. Dragged positions reset to their original layout after a page reload. The iceberg spokes disappear when the melt completes and return on replay.

Research, observations, and field notes are maintained in `src/data.ts` alongside project descriptions and references. Add internet finds to the `recommendations` list there; it starts empty and renders an invitation until links are added.

The iceberg runs a 120-second accelerated melt, with the live global deadline compressed into the same sequence so both reach zero together. At zero, the water-and-life message appears, followed by four climate messages at eight-second intervals. The muted background video in `public/climate-clock-background.mp4` is slowed to finish with the melt. The deadline is fetched from Climate Clock's public widget API (`https://api.climateclock.world/v2/widget/clock.json`); the melt continues if the API is unavailable.
