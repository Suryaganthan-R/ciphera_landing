# Ciphera CTF landing page

Static site: no build step, no dependencies.

## Preview locally
    python3 -m http.server 8000

## Deploy to Vercel
    npx vercel          # preview
    npx vercel --prod   # live

Or push to GitHub and import the repo at https://vercel.com/new
(Framework preset: Other, no build command).

## Editing
- Text, contacts, links: `index.html`
- Event start/end time for the countdown: top of `main.js`

Photo credits and licences are in the page footer. Keep them if you keep the photos.
