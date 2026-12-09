# TruckHive — simplified service-selection UI (revision 2)

Based on the previous Premium UI Web & Mobile project and the new reference screenshots. The authenticated common home no longer displays the My Profile / Demo Verified card. Verification status and account details remain in the existing Profile screen, accessible via the top profile icon (and the mobile Profile tab). Logout remains in Profile. The verification rules and mock business services are unchanged.

- Web: white top navigation with responsive menu on small screens, truck highway hero, functional All Services / For Truck Owners / For Customers filters, simple white service cards with gold accents, profile icon, existing identity notifications and Help & Support.
- Mobile: white background, full-width truck hero, compact illustrated blue/white service cards, bottom navigation on common home. My Trucks and Bookings shortcuts open the existing owner-side truck list and booking requests. Customer bookings remain available within Truck Booking. Shortcuts use the same verification gate as the existing services. Smaller screens or larger text can scroll.
- Existing animated app-level loading splash and bundled local imagery retained. No new dependencies or backend changes. English, Telugu and Hindi retained.

## Run (Windows PowerShell)
From the extracted project root, use separate terminals:
```powershell
cd web
npm.cmd ci
npm.cmd run dev
```
```powershell
cd mobile
npm.cmd ci
npx.cmd expo start -c
```

## Checks
- `node tests/run-all.mjs`: 72 passed, 0 failed.
- `node tests/web-mobile-navigation.mjs`, `node tests/truck-tabs.mjs`, `node tests/home-refresh.mjs`: passed (static navigation checks).
- All changed JS/JSX parsed successfully with Babel.
- Live browser rendering, native-device visual checks and platform builds were not performed. Check actual screen fit and navigation on your device.

The archive contains full project source, assets and lockfiles, without node_modules or build caches.
