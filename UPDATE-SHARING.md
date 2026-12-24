# Organiser-only updates, family viewing without login

## 1. Update GitHub files

Upload these local files into their matching existing GitHub folders:

- `web/index.html`
- `web/shared.js`
- `web/styles.css`
- `web/sw.js`
- `tests/check.mjs`
- `tests/sharing.mjs`
- `firestore.rules` at the repository root

Keep your configured `web/config.js`. Do not replace it with the local example containing `enabled: false` and empty Firebase values. Shared mode requires `enabled: true` and your actual Firebase Web app configuration.

Commit the changes and wait for the Pages deployment to finish. Close and reopen old app tabs to load the update.

## 2. Publish the database rules (required)

1. Open your project in https://console.firebase.google.com/.
2. Open **Firestore Database → Rules**.
3. Replace the existing rules with the complete contents of this folder's `firestore.rules`.
4. Click **Publish**.

Updating `firestore.rules` on GitHub does not publish Firebase rules automatically.

In Firestore Data, keep `access/andhra-dec-2026` with string field `ownerEmail` set to `ballabhk@gmail.com`, matching the exact verified Google account. `viewerEmails` is no longer used and can be removed. No family member email list is required.

The new rules permit unauthenticated reading of the single `trips/andhra-dec-2026` progress document. Only the configured verified organiser may write. The access document stays private. Progress is therefore readable by anyone who knows the site/trip document; it contains only started status, checklist position, revision and update time. No live coordinates or reservation reference numbers are shared. If you change `tripId`, change the exact public read ID in the rules too.

## 3. Use the two links

**Organiser — keep this link for yourself:**

https://ballabh.github.io/Travel_Planner/?organiser=1

Sign in with the configured organiser's Google account. If the shared trip does not yet exist, press **Start shared trip**, then **Start journey**. For an existing trip, continue its current progress.

**Family — share this normal link:**

https://ballabh.github.io/Travel_Planner/

Family members see the itinerary and organiser's progress with no login, logout, Start, Complete or Reset controls. A query string is a UI preference, not the access protection: even someone opening the organiser link cannot write unless Firebase authenticates the configured owner. Maps, day tabs and optional location accuracy work for viewers without changing progress.

The organiser can log out. The shared progress remains visible, and that browser loses update access. Signing back in resumes control. Firebase sessions are independent: logging out of one browser does not sign the organiser out of another browser where the same account is already signed in. Viewers never gain editing rights. If the organiser must use just one phone, sign out of other organiser sessions as well.

Offline viewers see the last available progress with a reconnecting notice. No one can submit shared progress offline. Shared mode does not fall back to editable personal mode when logged out or disconnected.

## 4. Verify before travel

1. On phone A, open the organiser link and sign in as the owner.
2. On phone B in a private tab, open the normal family link without signing in. Confirm no login/logout or progress buttons appear.
3. On phone A, complete a stop. Confirm phone B receives it.
4. Log out on phone A. Confirm phone B retains the last shared status, while phone A can no longer update it.

Local automated checks cover these interface behaviours using a mocked Firebase SDK. Real Google login, Firestore enforcement and cross-device delivery require your configured Firebase project and must be verified with these steps.
