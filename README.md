# Msquare Solutions site

Next.js (App Router, JavaScript). Three pages stitched from the inspiration files in
`../../../files/inspirations/`:

| Route | What it is | Ported from |
| --- | --- | --- |
| `/` | Hero (glass cube) → pinned "Shaping quiet systems…" section with horizontal-scroll track → simple footer | `inspirations/hero.html` + the about view in `inspirations/main-inspo.html` |
| `/portfolio` | WebGL tile grid with hover videos, frosted chips, glass lens bands, lightbox | the projects view in `main-inspo.html` |
| `/contact` | Simple contact page with staggered ease-in animation | new |

## Run

```sh
npm install
npm run dev      # http://localhost:3000
npm run build && npm start
```

## Where things live

- `app/page.js` — landing page (Hero + LandingAbout + footer)
- `app/portfolio/page.js` — portfolio page
- `app/contact/page.js` — contact page
- `components/Hero.js` + `lib/cubeScene.js` — hero WebGL scene (Three.js, model URLs from the inspiration)
- `components/LandingAbout.js` + `lib/aboutScene.js` — about scene; adapted so the horizontal track is driven by page scroll and ends at the footer
- `components/ProjectsScene.js` + `lib/projectsScene.js` + `lib/work.js` — portfolio grid; tile videos + copy are placeholders from the inspiration
- `components/ContactContent.js` + `components/contact.css` — contact page
- `components/PillNav.js` — floating bottom nav on portfolio and contact

## Still placeholder (fix in the copy pass)

- Contact page: `EMAIL`, `WHATSAPP_NUMBER` at the top of `components/ContactContent.js`
- Portfolio: `lib/work.js` holds the inspiration's motion-site videos and titles
- About section: headline text is the inspiration's, the blocks are half-rewritten for Msquare
- Hero: headline (`Websites / That Bring / Customers`), tagline, CTA links, arrows/dots are visual only
