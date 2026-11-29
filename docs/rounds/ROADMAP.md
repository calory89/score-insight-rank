# RealHunt design and UX rounds (30 rounds x 30 improvements)

Asked by Carlos on 29 Nov 2026: "30 rounds of improvements, one every 30 minutes, 30 improvements each: much better videos, buttons, stunning design". Each round is run by a scheduled task in a fresh session. This file is the plan; `docs/rounds/LOG.md` is the record (one `## Round N` section per round).

## What RealHunt is
realhunt.co: the best homes of every country, ranked by score, each card linking to the real listing. English and Spanish (every visible text needs both, see `src/lib/lang` and the i18n helpers already used in the file you touch). Other languages (de, fr, nl, pl, ru) are prerendered pages under `seo/langs`.

## Hard rules
- Repo `calory89/score-insight-rank`, branch `main`. A push to `main` that touches `src/**`, `seo/**` or `public/**` starts the workflow `rh-auto-publish` and the site is live about 20 minutes later. Never use Lovable. Never force-push or rewrite history.
- Do not touch `calory89/webs-estaticas` (worker, `_headers`, build scripts) and nothing in Cloudflare.
- Homes: only real listings with their real photos. Never AI-generated or stock photos or renders, never invented prices, scores, reviews or numbers. Do not add, remove or re-score homes in these rounds (another task adds homes).
- Videos: only a real video of the listing (its own YouTube/Vimeo/portal video) or a slideshow made in the browser from the home's own real photos. Lazy-load every player: no video bytes and no third-party script before the visitor taps.
- RealHunt is separate from Eco Beach City: no EBC branding beyond what is already there. Never publish a phone number. No em dashes in any text.
- Speed is a feature. `seo/tech/perf-budget.json` holds the limits (entry JS, route JS 467 KB, blocking CSS 28 KB, live page weight). New code that is not needed for the first screen must be lazy (`lazy(() => import(...))`). Never raise a limit to make a check pass.
- The chunk named `ToolsPage-*.js` is the main app (Community.tsx and friends), not the calculators. Do not try to "split it out".
- 30 real improvements per round, each one visible or measurable. A renamed variable or a one-pixel nudge does not count. If only 22 are real, log 22 and say so.

## How to run a round
1. `git clone --depth 1 https://github.com/calory89/score-insight-rank && cd score-insight-rank && npm ci` (or `npm install` if there is no lockfile match).
2. Read `docs/rounds/LOG.md`. The round to do is the last `## Round N` plus one. If the last section says `status: started` and is younger than 75 minutes, another session is on it: stop quietly and do not message Carlos. If it is older, take it over. (A round takes about 45 minutes. The first limit was 25 minutes and a second session redid round 1 while the first was still working, 29 Nov 2026. So in practice a new round starts every 60 minutes, not every 30.)
3. Claim it: append `## Round N - <UTC date and time>` and `status: started` to `docs/rounds/LOG.md` and push that one file (docs do not publish the site).
4. Check the last `rh-auto-publish` run on GitHub. If a step other than the browser weight check is red because of the previous round, fix that first and count it as improvement 1.
5. Audit: `npx vite build`, serve `dist/` (see `seo/tech/serve.mjs`) and take screenshots with Playwright at 390 px and 1366 px of the home page, a `/deal/...` page, `/homes/spain`, a price band page, `/map`, `/tools`, and whatever the theme is about. Look at them and write down what looks weak.
6. Make the 30 improvements of the theme (list below). About 20 on the theme, the rest on the biggest gaps the audit shows anywhere. English and Spanish.
7. Check: `npx vitest run`, `npx tsc --noEmit -p tsconfig.app.json`, `npx vite build` (its tech checks and file budget must pass), screenshots again at both widths, no console errors, nothing broken in Spanish (`/es/...`).
8. Finish the LOG section: `status: done`, the commit hash, and the improvements as a numbered list (one line each, what changed for the visitor). Commit code and LOG together with a clear message and push to `main`. If `main` moved, fetch, rebase, rebuild, test again, push again.
9. Tell Carlos in Spanish, short: round number, theme, the 5 changes that matter most, one screenshot, and that it goes live in about 20 minutes. Casual, direct, no filler.
10. After round 30: write a closing summary at the end of the LOG, disable the two scheduled tasks named "RealHunt ronda de mejoras (:07)" and "RealHunt ronda de mejoras (:37)", and tell Carlos it is finished.

If something blocks you (push refused, build broken before your change, missing access), do not work around it: write it in the LOG section, tell Carlos, and stop.

## Theme of each round
1. Home page, first screen: headline, search, first cards, what a first-time visitor understands in 5 seconds.
2. Home cards: photo, price, score badge, place, the facts line, hover and press states.
3. Buttons and calls to action across the site: one consistent system (primary, secondary, ghost, icon), sizes for thumbs, loading and disabled states, clearer labels.
4. Home (deal) page, top: gallery, price, score, key facts, the "see the listing" button.
5. Home (deal) page, body: buying costs, taxes, nearby, "this home in your numbers", related homes.
6. Videos: a play button on homes whose listing has a real video, a lazy player, a photo slideshow ("tour in 20 seconds") made from the home's own photos, a row of homes with video on the home page.
7. Search and filters: speed, chips, sorting, saved searches, what happens with zero results.
8. Country pages (`/homes/<country>`): intro, numbers, best homes, links to price bands.
9. Price band pages (`/homes/<country>/under-<n>`) and cheap-houses pages.
10. Map: markers, clusters, card preview, filters on the map, mobile sheet.
11. Mobile navigation: tab bar, header, "More" sheet, back behaviour, safe areas.
12. Type, spacing and colour: one scale, consistent radii and shadows, dark mode if the base is there.
13. Motion and micro-interactions: page transitions, favourite heart, skeletons, reduced-motion respected.
14. Photo gallery and lightbox: swipe, zoom, counter, keyboard, thumbnails.
15. Favourites, compare and notes.
16. Alerts and "find me a home" request flow: fewer fields, clearer promise, confirmation.
17. Calculators (`/tools`): layout, inputs, results, sharing a result.
18. Top 100 new-build rankings.
19. Spanish experience: every text, number and date format, nothing left in English.
20. Other languages (de, fr, nl, pl, ru): untranslated titles and place names, missing pages that are linked.
21. Empty states, errors, offline, loading.
22. Accessibility: contrast, focus, labels, screen reader, keyboard.
23. Speed: weight of each page type, images, fonts, third-party scripts (stay inside the budget, try to go under).
24. Trust: how we check homes, sources, freshness dates, corrections.
25. Sharing: share buttons, share cards (OG images), copy link, what a pasted link looks like.
26. Desktop and wide screens: 2 and 3 column layouts, sticky side panel.
27. First visit and coming back: what is new since the last visit, gentle onboarding, no popups that block.
28. Blog and guides: reading layout, table of contents, related homes inside articles.
29. Header, footer, extension page and the small pages (about, press, method).
30. Final sweep of every page type at both widths, fix what is left, closing report.
