# Update the live trip app

Upload the updated contents of `web/` into the existing `web/` folder on GitHub, then upload `tests/check.mjs` into `tests/`. Commit the changes. The existing Pages workflow deploys automatically. No Firebase configuration change is needed; the 18 checklist positions are preserved.

If you configured `web/config.js` on GitHub already, retain that configured file instead of replacing it with the local disabled-sharing example.

Friday now has one Google Maps journey: Delhi School of Excellence, Pillar 143, Attapur → Shamshabad ORR interchange → Hotel Vivera (Hyderabad-to-Vijayawada branch), Narketpally → 7 Food Court, Rayangudem → FabHotel RR Grand, Benz Circle.

Open the full route once and inspect Google Maps' preview before leaving. There are three waypoints including the ORR interchange. Google supports up to three waypoints in mobile browsers, but waypoint support varies by Maps product; verify all stops appear. Keep the Maps session running through breaks. Checklist completion does not control or reopen Maps. Use Maps' Continue after reaching a waypoint. Removing/skipping a stop is done inside Maps, not automatically by this website. Do not reopen the full-route link midway: it retains the school as the original starting point.

This update does not promise a fixed road geometry. Google controls traffic rerouting and may alter the route between waypoints. Check that the preview uses ORR towards Pedda Amberpet and then NH65, with toll roads enabled. No link parameter guarantees same-carriageway restaurant access. If the entrance is closed or requires crossing the median or taking a U-turn, skip it and choose a safe left-side stop.

Vivera's official website lists distinct outbound and return-side branches. Traveller reports place the selected Narketpally branch and 7 Food Court on the left towards Vijayawada. Current entrance access has not been independently verified. Mid-Land's side could not be confirmed, so it is excluded from the forced outbound route. The third comfort break is optional at a safe left-side restaurant near the Kodad / Garikapadu stretch. Stop earlier whenever needed; the first pinned break may exceed 100 km via ORR.

References:
- School: https://www.dsehyd.com/attapur/cbse-info/
- Vivera branch directions: https://hotelvivera.com/
- Vivera traveller reports: https://www.top-rated.online/cities/Narkatpalli/place/p/3493564/Hotel%2BVivera
- 7 Food Court: https://www.foodseven.com/
- Direction-of-travel report: https://www.team-bhp.com/forum/route-travel-queries/64495-bangalore-kolkata-route-queries-7.html?nojs=1
- Google Maps URL capabilities: https://developers.google.com/maps/documentation/urls/get-started
