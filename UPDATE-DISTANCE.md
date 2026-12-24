# Milestone card and destination distance counter

Upload the changed `web/index.html`, `web/app.js`, `web/shared.js`, `web/styles.css`, `web/sw.js` and the new `web/distance.js` into GitHub's `web` folder. Keep your working `config.js`.

Upload `tests/check.mjs`, `tests/sharing.mjs` and the new `tests/distance.mjs` into `tests/`, so the deployment check can run. Update the repository copy of `firestore.rules` as well.

In Firebase → Firestore → Rules, paste the complete updated `firestore.rules` and Publish. This is required for distance sharing. Existing trip documents and owner access do not need to be deleted.

Close/reopen app tabs after deployment to load the update.

## Before departure

1. Open the organiser link and sign in.
2. If testing, Reset progress to clear test milestones and GPS kilometres.
3. Open the full DSE-to-RR-Grand route in Google Maps. Copy the route's total kilometres into the app's destination distance card and press Set distance. The default 330 km is a planning placeholder, not a measured route.
4. Press Start journey when departing. The Start button disappears and the breakfast milestone is in progress. Use the small Complete milestone button when each milestone is finished. Start automatically completes the departure milestone.
5. Press Enable location on the organiser's travelling phone and allow precise location. The page must stay active to record GPS fixes. A passenger should operate it.

Family members use the normal view-only link. They receive the milestone and distance aggregates, generally no more than once every 30 seconds while usable GPS fixes arrive. No raw coordinates are written to Firestore. Viewers cannot contribute GPS distance or update milestones. The counter tracks only the outbound DSE-to-hotel journey, through the hotel milestone; it does not switch its destination to break stops or temples.

Display example if the entered total is 300 km: **50 / 300 km recorded**, **250 km of planned distance remaining**. This is GPS travel recorded by the webpage, subtracted from a user-entered planned total. It is not Google's live road distance and can be inaccurate after a detour, tracking gap, browser suspension or reload. Only precise, plausible GPS segments are counted. Gaps over two minutes are omitted rather than filled with invented travel. A missing GPS segment means undercounting, not that the car stopped. The last GPS update time is displayed. Keep using Google Maps for actual navigation and distance to the destination.

Logging out locks updates and stops that browser from contributing distance. Existing public progress remains visible. Reset clears the shared distance after clearing the trip. A second authorised organiser session can still write; use one travelling phone for GPS recording.

Local tests cover milestone visibility, GPS jitter, unrealistic jumps, missing samples, viewer isolation and reset. Firebase rule enforcement and live GPS delivery require a phone check against your project. Reset after testing, then set the planned total for tomorrow.
