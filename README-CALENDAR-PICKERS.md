# TruckHive — Calendar and mobile text-rendering repair

Base: TruckHive-Privacy-Consent-Web-Mobile.zip. This is the full cumulative source project, not a patch. No added npm packages, APIs, keys, or backend.

## Changes
- Both web and mobile: availability posting/editing date and 24-hour time, Explore date filter, manual RC validity, manual identity DOB use calendar/time controls.
- Month and year jump controls, local date display, leap-year handling, selected date highlight, confirm/cancel, Today when applicable, optional filter Clear.
- Dates remain ISO `YYYY-MM-DD` and times `HH:mm` for existing mock workflows. Date-only values are local, not UTC. Future date selection uses a 100-year calendar horizon. Existing DOB age range (18–120) is enforced. Availability posting still rejects past times. Automatic RC and locked identity details are read-only. A customer booking inherits the posted schedule, which is not an editable date input. Vehicle document upload screens have no separate expiry date input in this source version; no new document fields were introduced.
- Removed stray JSX whitespace in the manual identity form and selfie screen; ensured string-valued conditional rendering in identified mobile screens uses boolean guards rather than returning a string into a native view.

## Validation
- `node tests/run-all.mjs`: 72 existing functional assertions passed.
- `node tests/availability-schedule.mjs` and `node tests/calendar-pickers.mjs`: pass (calendar tests also run in Asia/Kolkata and America/Los_Angeles).
- `node tests/native-jsx-text.cjs`: pass, after installing the mobile dependencies (uses Babel parser already included through the Expo toolchain).
- `node tests/admin-static.cjs`: 181 source files parsed, 511 relative references checked, no errors in the development environment.
- Existing startup, login consent, owner/customer booking UI, navigation, booking maps and dashboard regression scripts passed.
- Android/iOS on-device testing and full Vite production build remain unverified in this environment. Browser harness launch was blocked by the local browser policy. Source checks identify concrete React Native raw text issues but cannot establish that the reported Android warning is fully resolved without running on the device.

## Run on Windows
Extract this ZIP to a new folder. For mobile: `cd mobile`, `npm.cmd ci`, `npx.cmd expo start -c`. For web: `cd web`, `npm.cmd ci`, `npm.cmd run dev`. Keep the existing application data and package versions. Do not delete device storage just to apply the source changes.
