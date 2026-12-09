# In-app location search and booking/posting workflow

Both apps (web and mobile) were updated. No new packages were added; storage keys are unchanged, so existing trucks, listings and bookings keep working.

## What changed

**Location selection stays inside TruckHive.** Pickup, drop, truck location and preferred destination are now a search-as-you-type field. Type 3+ letters, matching places appear in a list (name + area), tap one and it is confirmed with a green tick. Nothing opens Google Maps. All the old "Open Google Maps", manual pin and "View route" controls are gone.

- Picking a suggestion pins the place (green tick) and pre-fills city, state and pincode. Editing the search text clears the pin. Picking is optional; the typed full address is what is required.
- Coordinates are stored with every picked place (`"lat, lng"`, same format as before).
- Pickup suggestions are biased toward the truck's listed location; drop suggestions toward the pickup.
- Web also has **Use my current location** (browser permission). The mobile app does not yet, because that needs the `expo-location` package.
- Searches are debounced (350 ms), cached, cancelled when you keep typing, limited to India, and show loading / no-result / error states.
- A preferred-destination listing keeps its drop locked; only the pickup is chosen.

**Search provider** (`src/services/placeSearch.core.js`):
- Default: Photon (OpenStreetMap data), free, no key. Fine for demos and light use; its public server has fair-use limits, so for production run your own Photon or use Google.
- Optional Google Places: set `VITE_GOOGLE_PLACES_KEY` (web, in `web/.env`) or `EXPO_PUBLIC_GOOGLE_PLACES_KEY` (mobile, in `mobile/.env`). It is used automatically when present. Enable "Places API (New)" and restrict the key. This adapter was written to Google's documented API but has not been run against a live key.

## Free search (default, no key needed)

Suggestions come from free OpenStreetMap sources, tried in order: Photon, then Nominatim, then Open-Meteo (town/city level). The first one that answers wins. **If every source is unreachable the app never blocks you**: it shows "Suggestions are unavailable right now. You can type the full address below instead", and the full address (street, city, state, 6-digit pincode) is still validated and saved. The map pin is optional; it is attached only when a suggestion is picked.

## Optional: Google Maps places (needs an API key; skip if you do not have one)

1. In Google Cloud Console create/select a project, turn on **billing**, and enable **Places API (New)**.
2. Create an API key. Restrict it to **Places API (New)** only. (For testing in Expo Go do not restrict it to an Android/iOS app. For the website, also restrict it to your site address.)
3. Paste the key into `web/src/config/googleMaps.js` and `mobile/src/config/googleMaps.js` (or set `VITE_GOOGLE_PLACES_KEY` / `EXPO_PUBLIC_GOOGLE_PLACES_KEY`).
4. Restart: `npm run dev` (web) or `npx expo start -c` (mobile).

With a key, suggestions come from Google Maps and the list shows "Powered by Google". If Google rejects the request, the exact reason is shown under the error (for example "HTTP 403 · Places API (New) has not been used…" or "API key not valid") and the app does not silently switch to another source. Without a key, it uses free OpenStreetMap search, which can fail on some networks; failures also show their reason (HTTP code or network error).

## Full pickup and drop address (customer booking)

Pickup and drop are each a form: search to place it on the map (optional) (this pre-fills city, state, pincode and coordinates), then the customer enters **house/flat no., building, street**, optional **landmark**, **city**, **state** and a **6-digit pincode**. Each missing or invalid field shows its own message (street at least 5 characters; pincode must be 6 digits and not start with 0). The full address is saved on the booking as one line (`Plot 12, 3rd Line, Guntur, Andhra Pradesh - 522002`) plus its separate parts, and the truck owner sees it.

For a truck with a preferred destination, the customer still enters a full drop address, but it must be within 60 km of the listed destination (older listings without coordinates: the city must match).

The owner's availability posting still asks for the truck's location by search only (a place, not a street address).

**Fix:** "Could not load places" on phones was caused by the URL helper not being supported in React Native. It is replaced, and if Photon is unreachable the search falls back to OpenStreetMap Nominatim.

## Workflow changes (checked against TRUCKHIVE workflow diagram)

The registration, admin review, booking request, accept / reject / counteroffer, driver and delivery steps already matched the diagram. Changes:

1. **Post Truck Availability is now the diagram's steps**: truck details → 1 Location & schedule → 2 Destination preference → 3 Fare preference → Review → Publish. Each step validates before Next, and Review jumps back to the step that needs fixing.
2. **Truck Available Again → Post New Availability**: after a delivery is completed, posting again pre-fills the truck's location with that trip's drop-off place (editable), as the truck is now there.
3. Customer booking requires a full pickup and drop address (street, city, state, pincode); the map pin is optional.
4. Owner/customer booking cards show Pickup / Drop / time as separate lines.

## Tests

- `node tests/run-all.mjs` (72 workflow tests), `node tests/booking-maps.mjs`, `node tests/place-search.mjs` (new: search, dedupe, India-only, cache, errors, Google adapter, current-location lookup, posting-step rules, pickup/drop rules, wiring), plus the existing availability, navigation, tabs and native-file suites. All pass.
- The search network calls are mocked in tests. The web picker was exercised in a real Chromium browser against mocked results (typing, debounce, keyboard selection, edit-clears-confirmation, empty/error states, current location, outside click). The mobile code was syntax-checked only; it has not been run in Expo. The full posting/booking screens were not clicked through in a browser.
