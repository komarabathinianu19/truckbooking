# TruckHive — Truck Availability & Vehicle Approval

This release extends `TruckHive-Foundation-Admin-Verified.zip`. The original web and mobile login, common profile, automatic mock Aadhaar and manual selfie verification remain in place. Both apps are independently runnable, with no shared runtime folder, backend, actual APIs, or API keys. The new module uses a separate local mock ledger and locally stored attachments (browser IndexedDB or Expo's app document directory).

## Run locally (two separate terminals)

Web:

```powershell
cd web
npm ci
npm run dev
```

Mobile (the base project's Expo SDK/dependency versions are retained):

```powershell
cd mobile
npm ci
npx expo start -c
```

## Test the complete flow

Use fictional test details and files only; this is a local prototype, not a secure production document repository.

1. Sign in with a test mobile number, e.g. `9876500123`, OTP `123456`. Open Truck Availability. Unverified accounts must first complete Common Profile verification.
2. For the automatic simulated profile route, use fictional Aadhaar `200000001234`, OTP `654321`. The second fixture for a second customer is `200000005678` with the same Aadhaar OTP. The original manual identity review option remains available.
3. Truck Availability > Register your truck. Choose individual or company owner. Company requires a business name; GSTIN is optional. Personal identity details are reused from verified profile. Step 1 includes the registration, RC details and specifications. Choose **Use demo vehicle** for simulated registration `TS09AB1234`, or enter another registration and its RC details manually. The demo lookup supports only this registration and is not connected to government data.
4. Step 2 requires RC, insurance, fitness, permit, PUC and road tax. Step 3 requires front, rear, left, right, speedometer/dashboard and cabin interior images. File types: JPEG, PNG, WebP (documents may also be PDF), max 8 MB each. Six distinct photos required. Save draft or continue; Step 4 previews details and attachments and requires a declaration before submission.
5. Sign out from Profile. Sign in as the foundation's existing mock reviewer: `9000000001`, OTP `839204`. The mock reviewer is available in development mode only. Select **Truck approval dashboard**, view the submitted truck, open documents and inspect images, check every review item, then approve. For correction, provide remarks and choose items; for rejection, provide remarks. Approval is blocked until required file previews are available and all checkboxes are confirmed.
6. Sign back in as owner **on the same browser/device/app installation**. My trucks shows the decision and review history. A correction can be edited and resubmitted under the same application ID. Pending and approved applications are read-only. Rejected applications display the reason. Only approved trucks can be listed.
7. Select an approved truck and Post truck availability. Provide a future pickup date/time, location, destination preference, and fixed or negotiable fare. Review and publish. Duplicate active listings are blocked; past unreserved listings expire when the module refreshes.
8. Sign in as another verified test user on the same installation. Truck Booking displays the available trucks from this local ledger. Request a truck with destination, load and offered fare. Return to the owner account and accept, reject or (for negotiable fare) counteroffer; customer can accept/reject the counteroffer. Acceptance reserves the truck and marks competing requests unavailable. Owner assigns driver details, starts transportation and marks delivered. The approved truck can then be listed again.

## Implementation notes and limitations

- English, Telugu and Hindi labels are provided for the new screens. The original color palette and navigation structure are retained.
- Web and mobile keep independent mock data. Cross-device or cross-browser sync, production authentication/authorization, real RC lookup, live tracking, push notifications, payment, real shipment processing and server-side storage are not implemented. Approval remarks appear in My trucks; booking requests appear in the requests screen.
- The mobile app opens PDF files using the device's available external viewer. PDF opening was not tested on an actual device and may not work on some platforms; use readable document images for reliable in-app preview. The web app opens PDF files in a browser tab.
- The native file picker uploads existing files; a new dedicated truck camera flow is not included.
- Draft changes are persisted by Save draft, Continue, Back within the form, or Submit. Selected files are stored locally as soon as they are picked. Going back to the service home without saving may discard unsaved form changes. Removed/replaced file blobs are not garbage-collected in this prototype; clear the app/browser storage when finished testing.
- Only illustrative RC and Aadhaar data are used. The registration format validation is a practical common Indian/BH-format check, not a comprehensive government registration registry.
- The local service serializes operations within one runtime. This is not a multi-device or multi-tab transactional system.

## Verification performed

`node tests/admin-static.cjs`: 144 JS/JSX source files parsed; 417 relative imports checked; no errors.

`node tests/run-all.mjs`: 58 automated mock-service tests passed (29 per app, including 11 new truck flow scenarios per app). The new tests cover verified profile gate, draft ownership, required uploads metadata, unique photos, admin decisions, corrections, duplicate registration, publishing, customer request, counteroffer, reservation, driver assignment and delivery/relisting. These are service tests with simulated attachment metadata; they do not validate browser/native file picker or render runtime.

A dependency installation attempt failed because the npm registry could not be resolved (`EAI_AGAIN`) in the execution environment. Neither a full Vite build nor an Expo device/bundle test could be completed here. Run the commands above to validate in your environment. Existing package manifests and lockfiles were retained.

## Mobile file upload hotfix

The existing Expo mobile file picker now awaits `expo-file-system/legacy.copyAsync` (supports Android content URIs), verifies the copied file's existence and byte count before saving attachment metadata, and removes partial copies on error. Preview loading is asynchronous; Step 2/3 and submission check local files again so old missing attachments cannot be submitted. No new dependencies or broad storage permission requests are introduced. Web source is unchanged. Existing broken attachments must be replaced; valid old attachment references retain the same directory and naming format. PDF external viewing remains device-dependent.

For an existing installed project, replace only `mobile/src/mock/storage/truckFiles.js`, `mobile/src/screens/trucks/TruckUI.js`, and `mobile/src/screens/trucks/TruckFlow.js`, then restart Metro with `npx expo start -c`. For a fresh extraction use `npm install` in mobile rather than `npm ci`: the inherited package-lock is older than package.json and needs regeneration on a network-connected development machine. Do not clear app data if you want to retain drafts.

Hotfix checks: 10 mocked storage/picker tests passed (`node --experimental-loader ./tests/native-files-loader.mjs tests/native-files.mjs`), 58 existing mock-service tests passed, 144 source files parsed and 418 relative references checked. No actual Android device test or full Expo bundle was possible here; verify picking/replacing images and reopening saved drafts on your device.
