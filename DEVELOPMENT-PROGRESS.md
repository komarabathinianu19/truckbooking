# Development progress — 9 Dec 2026

## Checkpoints (numbering from CLAUDE.md section 59)
| # | Checkpoint | State |
|---|---|---|
| 1 | Architecture and source audit | Partial: marketplace/booking audited in depth; auth, verification, admin screens only via existing tests |
| 2–5 | Auth/identity, vehicle/admin, availability, booking | Pre-existing; their service tests pass. Not re-audited against the full spec |
| 6 | Driver, pickup, loading, transport, delivery | Done and verified (no print/share or evidence files) |
| 7 | Exceptions | Done: cancel, load rejection, discrepancy, breakdown, failed delivery, return, two-party issues, escalation and admin review. Open: no-show, delay/waiting, route change, vehicle replacement, cargo transfer |
| 8 | Charges, payments, ratings, notifications | Charges, payment records, ratings, in-app booking notifications done. Open: identity/vehicle/document notifications for trucks, review moderation, public rating averages |
| 9 | UI/UX, languages, accessibility | Not started (new strings are in all three languages) |
| 10 | API adapters and contracts | Marketplace done: client, backend adapter, env config, OpenAPI. Open: auth, identity, upload, notification endpoints and adapters |
| 11 | Security and persistence | Booking storage now fails safely on damaged data. Open: the rest |
| 12 | Final regression and packaging | Partial |

## Modified files (all sessions)
- `web|mobile/src/mock/utils/`: `tripEngine.js`, `aftercare.js` (new)
- `web|mobile/src/services/`: `appConfig.js`, `apiClient.js`, `backendMarketplace.js`, `marketplaceService.js` (new)
- `web|mobile/src/mock/services/truckAvailability.mock.js`, `mock/storage/truckLedger.js`
- Trip screens: `TripPanel`, `AftercarePanel` (new), `TruckFlow`, `OwnerBooking`, `ownerFilters`
- `web|mobile/src/translations/truckLabels.js`, `web|mobile/.env.example`
- `tests/`: `trip-lifecycle`, `api-integration`, `e2e-trip` (new); `truck-availability`, `owner-booking-ui`, `e2e-admin` (updated)

Added 9 Dec: `mock/utils/notices.js`, `NoticeList`, `AdminIssues` (both apps).

## Actual test results (9 Dec)
- run-all: 82 passed, 0 failed
- trip-lifecycle: 36/36; api-integration: 14/14
- 20 other test scripts: 20 passed
- e2e-trip (Chromium, web): 9 of 9, no page errors
- e2e-admin (Chromium, web): 16 of 16, no page errors
- Web build, Android and iOS bundle exports: pass. No device or simulator run
- openapi.yaml validated (8 Dec change set)
- expo-doctor (7 Dec): 18/20; 2 checks could not reach the network

## Known issues
- Truck approval and escalated-issue review are reachable only in development builds (pre-existing gating of the admin truck view).
- Notifications are in-app only, stored with each booking, latest 60 per booking.

## Remaining requirements
Items marked Open above; document validity dates and expiry; availability pause/resume; separate admin modules; request/offer expiry before pickup time; UI/UX audit at all widths, accessibility, translation parity; reports from section 60 and Part B section 24 not yet written.

## Exact next task
Vehicle document validity dates and expiry: capture a date per applicable document, block publication and confirmation for expired ones, renewal with admin re-review, and handle existing trucks that have no dates. Then availability pause/resume.
