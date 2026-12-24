# Andhra family trip

Mobile itinerary for 25–27 December 2026: Attapur → Vijayawada → Mangalagiri → Suryalanka → Attapur.

## Deploy on GitHub Pages

1. Create a GitHub repository and upload **the contents of this folder**, including the hidden `.github` folder. Keep `web`, `tests`, and `.github` at the repository root. The workflow expects a branch named `main`.
2. In the repository, open **Settings → Pages → Build and deployment → Source → GitHub Actions**.
3. Push to `main` or run **Actions → Deploy trip to GitHub Pages → Run workflow**.
4. Open the deployment URL shown by the workflow. Share that URL with family members.

No build, npm install, Maps API key, or Gmail password is needed. Only `web/` is published. GitHub Pages publishes a website; pushing files to Git alone does not host it.

The itinerary and accommodation details in `web/` are visible to anyone who can open the published site. Google sign-in protects changes to shared progress; the itinerary and shared progress are viewable without signing in. Booking reference numbers and reservation PDFs are not included.

## Personal mode (works immediately)

Each phone has independent progress saved in its browser. Open the site once online to cache the itinerary. Android Chrome: menu → Add to Home screen. iPhone Safari: Share → Add to Home Screen. Home-screen installation options vary by browser; opening as a normal website also works.

Start journey → mark each stop reached/completed → open Google Maps for navigation. The first item is departure from Attapur: complete it when leaving to show the first breakfast stop. Tabs let you inspect any day without changing journey progress.

## Shared family progress

The family link is view-only and requires no login. The organiser uses `?organiser=1` and signs in with the verified Google account configured in Firestore. Only that account can update the journey. Logging out leaves the shared progress visible and locks updates in that browser.

Follow [UPDATE-SHARING.md](UPDATE-SHARING.md) for the current Firebase setup, database rules, upload list and both links. Firebase configuration and publishing the supplied rules are required; static deployment alone does not activate sharing. Preserve your configured `web/config.js` when updating files. The normal family link exposes this trip's progress publicly for viewing, while writes remain restricted to the organiser.

## What is and is not included

- Responsive itinerary, print / save PDF layout, hotel details and Google Maps destination links.
- Personal progress, optional shared progress, and a 90-minute on-screen comfort-break reminder.
- Location permission is optional. It displays location accuracy; coordinates are not uploaded by this app. Google Maps handles routing using its own location permission.
- No automatic arrival detection, continuous background location, spoken instructions, distance-triggered reminders, or push notifications. Keep the page open for the timer. Reloading resets its 90-minute interval; mobile browsers can suspend timers when backgrounded or locked.
- Shared mode sends trip position, started status, revision and server update time to Firestore. Authentication is handled by Firebase / Google.
- Maps, authentication and shared updates require internet. The cached itinerary is available offline after a successful initial load. An offline first visit cannot work.
- Restaurant distances/times are planning estimates. Follow live traffic, posted diversions and safe entrances. Never operate the controls while driving; ask a passenger.
- Hotel M's breakfast and acceptance of the accompanying 13-year-old still need confirmation with the hotel.
https://github.com/ballabh/Travel_Planner/new/main?filename=.github%2Fworkflows%2Fjekyll-docker.yml&workflow_template=ci%2Fjekyll-docker
## Preview and verify

From this folder:

```sh
node tests/check.mjs
python -m http.server 8080 --directory web
```

Open `http://localhost:8080`. For a phone use the deployed HTTPS URL. A plain LAN HTTP URL may block geolocation and service workers. Opening `index.html` directly as a file supports the main itinerary but not the full deployment features.

The automated check validates JavaScript syntax, local controls, all 18 itinerary steps, saved progress, reset and published asset references. Firestore rules and cross-device delivery must be verified against your configured project before travel: organiser on phone A, signed-out viewer on phone B, and an unlisted account denied update access. Viewers must be unable to write, even through browser tools. Mock SDK tests cover organiser login, anonymous viewing and logout protection.

When updating offline assets, increment the cache version in `web/sw.js`. Existing tabs may need to close and reopen to activate a new service worker.

## Files

- `web/`: deployable application, config and offline cache.
- `.github/workflows/pages.yml`: GitHub Pages deployment and validation.
- `firestore.rules`: authenticated organiser/viewer access rules.
- `firebase.json`: optional CLI rule deployment configuration.
- `tests/check.mjs`: dependency-free application checks.

Implementation references: [Firebase CDN setup](https://firebase.google.com/docs/web/alt-setup), [Google sign-in](https://firebase.google.com/docs/auth/web/google-signin), [GitHub Pages workflows](https://docs.github.com/en/pages/getting-started-with-github-pages/using-github-actions-for-github-pages).
