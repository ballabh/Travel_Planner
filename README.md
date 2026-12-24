# Andhra family trip

Mobile itinerary for 25–27 December 2026: Attapur → Vijayawada → Mangalagiri → Suryalanka → Attapur.

## Deploy on GitHub Pages

1. Create a GitHub repository and upload **the contents of this folder**, including the hidden `.github` folder. Keep `web`, `tests`, and `.github` at the repository root. The workflow expects a branch named `main`.
2. In the repository, open **Settings → Pages → Build and deployment → Source → GitHub Actions**.
3. Push to `main` or run **Actions → Deploy trip to GitHub Pages → Run workflow**.
4. Open the deployment URL shown by the workflow. Share that URL with family members.

No build, npm install, Maps API key, or Gmail password is needed. Only `web/` is published. GitHub Pages publishes a website; pushing files to Git alone does not host it.

The itinerary and accommodation details in `web/` are visible to anyone who can open the published site. Google sign-in protects shared progress, not the static itinerary. Booking reference numbers and reservation PDFs are not included.

## Personal mode (works immediately)

Each phone has independent progress saved in its browser. Open the site once online to cache the itinerary. Android Chrome: menu → Add to Home screen. iPhone Safari: Share → Add to Home Screen. Home-screen installation options vary by browser; opening as a normal website also works.

Start journey → mark each stop reached/completed → open Google Maps for navigation. The first item is departure from Attapur: complete it when leaving to show the first breakfast stop. Tabs let you inspect any day without changing journey progress.

## Shared family progress (optional Firebase setup)

Use your Google account to create and administer the project yourself. Never put a Google password, service-account private key, or Firebase Admin credentials in this repository.

1. Open [Firebase Console](https://console.firebase.google.com/) and create a project. Add a **Web app**. Analytics is not needed.
2. Enable **Authentication → Sign-in method → Google**. In **Authentication → Settings → Authorized domains**, add your Pages hostname, such as `YOURNAME.github.io` (no scheme or repository path). Add your custom hostname too if you use one. For local sign-in testing, explicitly add `localhost` if needed.
3. Create a **Cloud Firestore** database in production mode. In its **Rules** tab, replace the rules with the complete contents of `firestore.rules` and publish. Do not use open/test-mode rules.
4. In Firestore **Data**, create collection `access`, document `andhra-dec-2026`. Add these fields:

   | Field | Type | Value |
   | --- | --- | --- |
   | `ownerEmail` | string | `ballabhk@gmail.com` |
   | `viewerEmails` | array of strings | Each family member's exact Google account email |

   Use the spelling/case shown by Google sign-in. Keep this list in Firestore, not in public JavaScript. Only console administrators can edit it under the supplied rules.

5. Edit `web/config.js`: set `enabled: true`; paste the Firebase Web app's `apiKey`, `authDomain`, `projectId`, and `appId`. Keep `tripId` matching the document above. Firebase web config is designed to be public; database rules enforce access.
6. Push your changes and wait for deployment. Open the site online, sign in as the organiser, and press **Start shared trip**. This creates a fresh trip at the first stop; it does not publish existing personal progress.
7. Family members open the same site and sign in using their permitted Google accounts. They see the current next stop and completion status. Only the organiser can Start, Complete or Reset. Use your main browser and allow sign-in popups if sign-in is blocked in an in-app browser.

The organiser may sign in on several devices. Transactions reject a stale update if two devices try to change the same revision. Review the refreshed stop before retrying. Offline shared updates are disabled. Family members see cached progress until they reconnect; Firebase SDK loading and sign-in require internet. Signing out returns to personal mode starting from the last displayed progress.

If you change the itinerary's number of stops, also update the maximum allowed `index` in `firestore.rules` (currently 18) and redeploy rules. GitHub Pages deploys the website only; it does not publish Firebase rules. You can publish rules through the Firebase Console or an established Firebase CLI installation using `firebase deploy --only firestore:rules --project YOUR_PROJECT_ID`.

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

The automated check validates JavaScript syntax, local controls, all 18 itinerary steps, saved progress, reset and published asset references. Firebase access rules and real multi-device sign-in must be verified against your configured project before travel: organiser on phone A, viewer on phone B, and an unlisted account denied shared access. The viewer must be unable to write, even through browser tools.

When updating offline assets, increment the cache version in `web/sw.js`. Existing tabs may need to close and reopen to activate a new service worker.

## Files

- `web/`: deployable application, config and offline cache.
- `.github/workflows/pages.yml`: GitHub Pages deployment and validation.
- `firestore.rules`: authenticated organiser/viewer access rules.
- `firebase.json`: optional CLI rule deployment configuration.
- `tests/check.mjs`: dependency-free application checks.

Implementation references: [Firebase CDN setup](https://firebase.google.com/docs/web/alt-setup), [Google sign-in](https://firebase.google.com/docs/auth/web/google-signin), [GitHub Pages workflows](https://docs.github.com/en/pages/getting-started-with-github-pages/using-github-actions-for-github-pages).
