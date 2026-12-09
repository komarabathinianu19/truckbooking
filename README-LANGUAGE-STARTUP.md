# TruckHive — language selection after splash

The existing language screens were present, but a saved preference bypassed the language page for returning guests; restored user/admin sessions also bypassed it. Both root navigators now show the language screen after the splash and storage/session initialization, before rendering the authenticated or guest flow. A storage recovery error still blocks entry until recovery succeeds.

- English, తెలుగు and हिन्दी are available. English is the default for a fresh installation; a previously saved language is preselected. Changing an option updates the displayed language immediately.
- Press Continue to enter the existing flow: login for guests, or the restored user/admin session. An existing web deep link is preserved subject to the original access controls.
- Confirmation is kept in memory for the current app launch. It is not persisted, so a fresh mobile launch or browser page reload shows the selector again. Returning from the background without a process restart or navigating within the app does not trigger it again.
- No need to clear the app's local data. The change does not clear sessions, profiles, trucks, bookings or existing mock data.
- Updated selection UI uses navy and gold, with a circular checkmark. Existing splash, verification and booking flows are preserved.

## Verification

From the project root:

```
node tests/startup-language.mjs
node tests/run-all.mjs
```

112 startup-state assertions and the static wiring/translation checks passed. All 72 existing functional regression checks passed. The existing home, owner/customer booking and navigation static suites passed as well. Actual browser rendering and mobile-device testing were not performed.

## Manual smoke test

1. Open or reload the web application / fully restart the mobile app. Check that the splash is followed by language selection.
2. Select each of English, Telugu and Hindi; confirm the language changes immediately. Press Continue and verify the login screen (or the existing authenticated session).
3. Log in, navigate between services, and verify the selector does not interrupt navigation.
4. Fully restart again while logged in. Check that the saved language is preselected and Continue restores the session without requiring a new OTP.
