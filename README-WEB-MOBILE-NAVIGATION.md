# TruckHive — matching web and mobile navigation

Base: TruckHive-Web-Mobile-Navigation.zip. Both navigation maps and service home screens are corrected; the V2 Android upload fix is unchanged. The web app now uses a responsive left sidebar, toggled from its top-left hamburger button, instead of repeating navigation buttons in a large service header.

| Service | Web sidebar / mobile bottom tabs |
| --- | --- |
| Truck Availability | Home, My Trucks, Booking, Profile |
| Truck Booking | Home, Explore, Bookings, Profile |

Availability My Trucks includes registration, draft management, approval status, posting and a shortcut to published listings. Booking Home shows a compact customer overview; Explore opens the marketplace and booking request form. Both booking tabs use the existing role-filtered requests. Profile embeds the common identity/profile page. All services returns to the main service-selection home. The sidebar starts open on desktop and closed on smaller screens; Escape closes it. The sidebar is hidden in transaction screens and the top-left back button saves registration drafts or returns to the appropriate parent screen. Registration steps use a horizontal indicator. Web validates locally stored attachments before advancing document/photo steps and submitting.

Both applications remain independent frontend projects. Same workflow does not mean live cross-device synchronization: web uses browser storage and mobile uses its own local storage. No backend, API keys or shared source folder have been added. Admin review and mock services remain intact.

## Run on Windows

Web: `cd web`, `npm ci`, `npm run dev`.

Mobile: `cd mobile`, `npm ci`, `npx expo start -c`.

If updating an existing project, copy the source over the existing directories. Do not clear browser site data, uninstall the mobile app or delete saved application data. Use the same browser origin as before to retain local records.

## Verification

- 58 existing auth, identity and truck lifecycle tests passed across web/mobile.
- 10 mocked native attachment storage tests passed.
- Navigation route and static parity checks passed (`node tests/truck-tabs.mjs` and `node tests/web-mobile-navigation.mjs`).
- 146 JavaScript/JSX source files parsed with no syntax diagnostics.
- Full Vite build and browser/device UI checks not performed: offline dependency installation failed because required npm package tarballs were missing from the cache. Runtime layout and integration require manual verification.

Manual checks: open each service; toggle the web sidebar; click all four entries; open the profile; register a truck; save and exit; reopen the draft; verify the menu is absent during transactional screens; check bookings and existing admin approval. Repeat on mobile with the same workflow using bottom tabs.
