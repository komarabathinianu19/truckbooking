# TruckHive — Connected Truck Availability & Booking

This release extends `TruckHive-Availability-Schedule-Fix.zip`. It contains the full independent web and mobile applications, with the existing local storage keys, mobile upload hotfix, profile verification, admin approval, four-step vehicle registration and date/time pickers preserved. Follow this README for the newest workflow and setup instructions.

## Start the applications

From the extracted project root, use separate terminals:

- Web: `cd web`, `npm install`, `npm run dev`.
- Mobile: `cd mobile`, `npm install`, `npx expo start -c`.

If upgrading an existing copy, stop both development servers, back up your existing source, and replace matching project files. Keep the same web origin (host/port), Expo project and device installation; do not clear browser/app storage. Existing data is stored locally, not bundled into this ZIP. The package manifests and inherited lockfiles are unchanged; `npm install` can regenerate an older mobile lockfile on a network-connected machine.

## Owner-to-customer demo

Use fictional data only. This is a frontend prototype, not a production document repository.

| Test role | Mobile number | Login OTP | Simulated Aadhaar | Aadhaar OTP |
| --- | --- | --- | --- | --- |
| Owner | 9876500123 | 123456 | 200000001234 | 654321 |
| Customer | 9876500456 | 123456 | 200000005678 | 654321 |
| Mock admin (development only) | 9000000001 | 839204 | Not required | Not required |

1. Sign in as the owner and complete Common Profile verification if not already verified. In Truck Availability > My Trucks, register an individual or company truck. Complete specifications, all six required documents, six distinct images, and review/declaration. The existing demo RC registration is `TS09AB1234`; enter other vehicle details manually. Submit for review.
2. Sign out and sign in as the mock admin **on the same app installation or browser origin**. Open Truck Approval, inspect all files, check all review items, and approve. Corrections/rejections require remarks. Sign back in as owner.
3. My Trucks > approved truck > Post Availability. Enter pickup location, a future date and time, destination preference, and fare type/amount. Review and publish. Manage published listings under My Trucks > Availability Listings. The owner may edit a valid listing with no pending requests, or withdraw it (with confirmation). Withdrawal closes pending requests.
4. To preview your own truck, return to the main service selection, open Truck Booking > Explore. Your own published trucks appear separately as a non-bookable preview. To actually book, sign out and sign in as the second verified customer on the **same** installation/origin. The customer sees the approved, published truck in Explore, including the front photo if available, specifications, schedule and fare. Filters: pickup, destination, date, type, wheels, minimum capacity, maximum fare and fare mode.
5. Select Book Truck, enter destination, goods description (optional), load weight, and offer. Fixed fare is read-only. A preferred destination is read-only. Submit the request; it appears in the customer's Bookings and owner's Booking.
6. Sign in as owner and open Booking. Accept or reject the request; for negotiable fares, propose a counteroffer. The customer can accept or reject that counteroffer under Bookings. Acceptance changes the listing to RESERVED and competing pending requests to UNAVAILABLE. Rejection keeps the truck available. A customer cannot book their own listing or submit duplicate active requests.
7. Owner assigns driver name, mobile and licence, starts transportation, then marks delivery completed. The customer sees updated status and timeline. Completion releases the active listing; the owner can post a new future availability under My Trucks. It does not automatically advertise an unconfirmed future schedule.
8. Booking updates appear on the service home screen and the Booking/Bookings tab shows action-required counts. No OS push, SMS or email is sent. Active views refresh after local committed mutations, on focus and periodically while mounted. All status changes are persisted in the local ledger.

## Business rules

- Only approved trucks with valid published future availability are publicly bookable. The public listing exposes selected truck specs and front photo, not RC, other documents, identity details or admin remarks.
- One active listing per truck (AVAILABLE / RESERVED / IN_TRANSIT) is intentionally conservative; owners cannot publish a second schedule until that listing is withdrawn, expired or completed.
- Listings expire at the scheduled pickup time if still unreserved. Pending/countered requests become UNAVAILABLE on expiry or withdrawal. A reserved or in-transit listing is not expired automatically.
- Edit is blocked when pending requests exist. A stale listing selected before a fare/schedule change requires reselection. The same runtime serializes booking decisions to prevent double confirmation.
- Existing profiles, drafts and files remain in the original storage locations. Older listings and requests still display; legacy request history starts from the stored state. No migration or clearing of data is required.
- Mobile bottom tabs: Availability — Home, My Trucks, Booking, Profile; Booking — Home, Explore, Bookings, Profile. Web has identical navigation via its top-left sidebar toggle.
- Both apps implement the same workflow with independent mocks. They do NOT sync across different devices, browsers or web/mobile. Production needs a common authenticated API, database transactions, secure asset storage and real notification delivery. Local data is not an authorization boundary; use only test documents. Multiple browser tabs are not a production-safe concurrency mechanism. Transportation is a manual status workflow, not live GPS tracking.

## Validation in this release

- `node tests/run-all.mjs` — 72 service scenarios passed (36 each on web and mobile, including 18 truck/marketplace scenarios each). Mobile uses an AsyncStorage test double.
- `node --experimental-loader ./tests/native-files-loader.mjs tests/native-files.mjs` — 10 mocked native attachment tests passed; working V2 upload source was not modified.
- `node tests/truck-tabs.mjs`, `node tests/web-mobile-navigation.mjs`, `TZ=Asia/Kolkata node tests/availability-schedule.mjs` — passed.
- `node tests/admin-static.cjs` — 153 source files parsed, 439 relative imports/references checked, zero errors. Requires TypeScript parser in the test environment.
- Real browser build, Expo bundling and Android/iOS device rendering/file handling have not been verified for this release. Service tests use fictional attachment metadata. No real API integration was attempted. The test suite does not assert cross-device synchronization.
