# Verification report

Original archive: TruckBooking(3).zip. All 451 retained non-generated files extracted successfully; no original retained source missing. Eight original files modified, restricted to automatic verification service, consent screen and environment examples. All marketing and static public assets byte-identical.

## Executed checks
- PASS website-integration.mjs: PASS: public routes, protected service destinations, unsafe redirect rejection, one auth provider, OTP continuation, service mapping and hero asset.
- PASS web-mobile-navigation.mjs: PASS: independent web/mobile routes, tab order, translations, active states, transaction exits and sidebar wiring (static)
- PASS startup-language.mjs: PASS: 112 startup-state assertions, web/mobile launch wiring, explicit Continue, language options and translations.
- PASS premium-buttons.mjs: PASS: shared button variants, disabled/loading guard, text wrapper, manual screens, truck actions, no native default Button imports, web secondary and focus styles (static).
- PASS login-consent.mjs: PASS: consent starts unchecked, precedes OTP, guards submission, disables button and has all three translations on both apps.
- PASS booking-maps.mjs: PASS web: 1 tonne/₹50,000 screenshot scenario, kg conversion, fixed fare, specific errors, stored coordinates and UI wiring
PASS mobile: 1 tonne/₹50,000 screenshot scenario, kg conversion, fixed fare, specific errors, stored coordinates and UI wiring
- PASS post-availability-ui.mjs: PASS web quick dates, reporting time, draft and notes wiring, review check, translations
PASS mobile quick dates, reporting time, draft and notes wiring, review check, translations
- PASS owner-dashboard.mjs: PASS: owner filters cover current statuses, EN/TE/HI parity, owner-only routing, saved photos and approved-only posting controls (logic/static)
- PASS calendar-pickers.mjs: PASS web: calendar validity, leap years, month/year navigation, age limits, local date, read-only, date/time/filter/RC/DOB wiring and translations
PASS mobile: calendar validity, leap years, month/year navigation, age limits, local date, read-only, date/time/filter/RC/DOB wiring and translations

- PASS: Node syntax check for both modified verification service modules in both applications.
- NOT RUN: Maven compile and Java unit tests (Maven unavailable); MySQL/Flyway integration; private upstream provider; Vite production build and native Expo bundle/device tests. Legacy tests expecting arbitrary demo identities are no longer valid for the external-provider flow.
