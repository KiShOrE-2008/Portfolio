# Kishore K V — portfolio

Personal site: full-stack and Android apps, network tools, security work, and a radio log.

React 18 + Vite, GSAP ScrollTrigger for the scroll animations, Lenis for smooth scrolling.
No UI framework; all styles are in `src/styles.css`.

## Run

```bash
npm install
npm run dev
```

`npm run build` writes the static site to `dist/`. Vercel picks this up as a Vite project with no extra settings.

## Editing content

Everything you'd change lives in `src/data/`:

| File | What's in it |
|---|---|
| `projects.js` | Projects: summary, the numbered request path (`flow`), notes, stack, repo link |
| `profile.js` | Links, the five channels in the hero, internships, photos, education, certifications, radio log |
| `notes.js` | Notes. A new `tag` adds a filter button automatically |
| `skills.js` | Skills, each with an optional `usedIn` project tag |

Photos go in `public/img/` as `.webp`; give each one its `w` and `h` in `profile.js` so the
sideways photo strip can measure itself before images load.

## Live stats

`api/stats.js` is a Vercel function that fetches LeetCode and GitHub numbers and is cached for
6 hours. `npm run build` also refreshes `public/stats.json`, which the page falls back on in local
dev or if a source is down.

## Résumé by email

The form at the end of Contact posts to `api/request-resume.js`, which emails the summary from
`api/_resume-email.js` with the résumé attached, through Gmail. Set `GMAIL_USER` and
`GMAIL_APP_PASSWORD` (a Google app password, not your normal password) in Vercel's environment
variables. See `.env.example`. Never commit real values.

## Visit count

`api/visits.js` keeps the total shown above the footer in Upstash Redis. Add Upstash for Redis to
the project from Vercel's Storage tab (it sets the keys), then redeploy. Each browser counts once a
day, only on the production site. Without a database the count is simply hidden.
The hero's wave screen shows it too, once it reaches `VISITS_FROM` in `src/components/Scope.jsx`.

## Motion

Every scroll animation is behind `prefers-reduced-motion: no-preference`. With reduced motion
turned on, the page is static and fully readable.
