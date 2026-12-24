# Full-screen family dashboard

Upload these files into the matching GitHub folders and commit:

**web/**
- `index.html`
- `app.js`
- `shared.js`
- `distance.js`
- `family.js` (new)
- `styles.css`
- `sw.js`

**tests/**
- `check.mjs`
- `sharing.mjs`
- `distance.mjs`
- `family.mjs` (new)

Retain your working `web/config.js`. This dashboard update needs no additional Firestore rule change if you already published the rules from UPDATE-DISTANCE.md. If distance sharing has not yet been configured, publish the current `firestore.rules` in Firebase first.

After Pages deployment completes, close existing app tabs and reopen the family URL:

https://ballabh.github.io/Travel_Planner/

The normal family link opens a full-height mobile card with time-of-day greeting (India time), current main milestone, current checkpoint, GPS-recorded destination distance, estimated hotel arrival and a Maps button. The full itinerary remains below it. Owner controls remain on:

https://ballabh.github.io/Travel_Planner/?organiser=1

Family viewers do not sign in or refresh to receive shared updates. Firestore listeners update the card as organiser progress changes. Time labels refresh every 30 seconds while the page is active. Browser background suspension and internet loss may delay delivery; reopening resumes updates. No background push notifications are included.

There are six main milestones: DSE → RR Grand, Durga Temple, Mangalagiri temple, Bapatla Hotel M, Suryalanka Beach, return to Attapur. The existing 18 organiser checklist positions are unchanged; break stops appear as checkpoints within these stages.

The destination counter and arrival estimate cover DSE → RR Grand only. Arrival is a planning estimate calculated from the remaining planned kilometres at an assumed 55 km/h, excluding breaks and live traffic. It is not a Google Maps ETA. No estimate is shown until there is a fresh organiser GPS sample; after three minutes without a new sample it is replaced by Waiting for fresh GPS. The time of the last GPS sample is shown in IST.

The Maps button opens the existing destination/route link. It does not use another person's live coordinates or continuously follow the organiser inside Google Maps.

Test in a second browser or phone, then reset test progress before the real departure. Local automated checks cover card state, milestone grouping, distance display, delayed GPS handling and completion, plus previous organiser and distance tests. Live delivery still depends on your Firebase configuration and phone permissions.
