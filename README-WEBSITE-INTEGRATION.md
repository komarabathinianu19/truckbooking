# TruckLink public website + TruckHive frontend

This is a single web Vite application plus the unchanged independent Expo mobile application. The original TruckLink landing page, About, Services, Contact, video, freight estimator, photos and public design styles are integrated into `web/src/marketing`. The existing TruckHive authentication provider wraps both public and protected routes. No second OTP, KYC, user store, auth adapter API or backend was added. Existing web and mobile provider configuration is unchanged. Public and application styles are mounted separately.

## Run

From the extracted project root, run `cd web`, `npm ci`, `npm run dev`. Open the Vite URL (usually http://localhost:5173). `npm run build` builds the single web SPA; configure the hosting server to serve `index.html` for unknown client routes (e.g. Nginx `try_files $uri $uri/ /index.html;`). From a separate terminal run `cd mobile`, `npm ci`, `npx expo start` for mobile. Node modules and machine-specific Expo cache are intentionally excluded.

## Routes

- `/`, `/about`, `/services`, `/contact`: public, no login/language gate.
- `/home`: existing protected service selection (Get started).
- `/truck-booking`, `/truck-availability`: existing protected services. Guests enter the existing language and OTP flow, then continue to their chosen route. A strict allowlist limits return destinations.
- `/login`, `/verify-otp`, `/profile`, `/admin`: existing TruckHive routes; mock admin stays on the existing review dashboard.
- Public site can be reopened via Website in the web dashboard or authentication layout. The same provider restores the active web session.

The current TruckHive project implements only Truck Booking and Truck Availability. Other public service cards remain visible as planned services, without duplicate or misleading active links. Original TruckLink branding/video is retained; the signed-in app retains TruckHive branding. The original contact details are placeholders; replace them before publishing. The freight calculator is illustrative. Public copy remains English; existing app translations are unchanged.

This integration does not turn the supplied frontend-only mock authentication or marketplace into a real shared backend. Browser and mobile storage are separate; production cross-device account/data synchronization requires backend integration. Existing mock workflows and mobile source remain unchanged.

## Validation performed

- All 133 web JavaScript/JSX modules parsed; relative/aliased imports and icon imports checked.
- New `node tests/website-integration.mjs` checks public entry routing, strict redirect allowlist, OTP handoff, common auth provider and hero media.
- Existing web and mobile `node tests/run-all.mjs` suites: 82 total checks passed (41 per platform). Existing startup-language, login consent, home refresh and web/mobile navigation tests passed.
- A real Vite build and interactive browser test were not completed: the supplied dependency cache contains Windows-native binaries and the environment cannot download the new font dependencies or Linux-native build packages. Run `npm ci` and `npm run build` on your Windows development machine to validate.
