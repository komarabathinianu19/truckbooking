# TruckHive — Truck Availability UI refresh

Base: TruckHive-Simplified-UI-Web-Mobile.zip. Full independent React web and Expo mobile source projects. No backend, mock storage schema, API logic or dependency changes.

## Changes
- Owner home: illustrated highway banner, gold registration action, interactive colored fleet totals and fleet shortcut.
- Web: navy branded sidebar with gold selected tab, responsive collapse, profile shortcut and booking action count. Existing refresh is retained.
- Mobile: branded home header, booking action indicator, native My Trucks add button and gold owner tab selection.
- My Trucks: actual saved truck front photo (truck icon when missing), real status, specifications, application creation date, status count filters, existing detail/edit/post/listings actions.
- Booking: count-based filters (All, Booking requests, Confirmed, In transit, Completed, Closed). Closed includes rejected/unavailable requests; no new cancellation action is invented. Empty states distinguish an empty fleet/booking list from a filter with no matches. Existing request cards and transaction actions remain.
- Owner Profile: read-only identity details, status, language controls, existing verification/correction controls and logout. No unsupported Edit Profile action added. The common service-selection and customer-side profile layout remain unchanged.
- All new interface labels provided in English, Telugu and Hindi.

## Verification
`node tests/run-all.mjs`: 72 functional regression cases passed (36 each for web and mobile). `node tests/truck-tabs.mjs`, `node tests/web-mobile-navigation.mjs`, `node tests/home-refresh.mjs`, and `node tests/owner-dashboard.mjs`: passed. 170 JS/JSX source files parsed successfully using TypeScript JSX syntax parser. Mock and dependency files byte-identical to base. Actual Vite/Expo runtime rendering and physical-device testing not performed here.

## Run on Windows
Open two PowerShell terminals in this project folder.

Web:
```
cd web
npm.cmd ci
npm.cmd run dev
```
Mobile:
```
cd mobile
npm.cmd ci
npx.cmd expo start -c
```

`node_modules` excluded. Existing application-level splash and service-selection refresh retained.
