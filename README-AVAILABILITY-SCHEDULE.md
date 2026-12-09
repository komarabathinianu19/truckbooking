# TruckHive — availability schedule fix

Base: TruckHive-Web-Mobile-Corrected-Navigation.zip. Existing mobile upload V2 and corrected navigation are unchanged. No new package dependencies, APIs or backend.

The previous availability service required exactly `HH:mm`. The screenshot contained `09:30, 24h`, which was rejected even though the date and fare were valid. The schedule helper now normalizes that legacy format to `09:30`, validates real calendar dates and future local timestamps, and returns specific validation errors before review and again when publishing. Existing duplicate-listing and approved-truck restrictions remain in force.

Mobile: calendar modal with month navigation and disabled past dates, and hour/minute selector with a 24-hour display. Web: browser date and time inputs. Both store canonical `YYYY-MM-DD` and `HH:mm` in the existing local ledger. Schedule is interpreted using the device's local time; no cross-device synchronization is implied. A successful publish returns to Availability Listings with a success message. Customers on another verified account in the same app's mock storage can find the listing in Explore; owners cannot book their own listings.

## Apply

Full archive: copy matching source files into the existing project, or use the separate schedule patch. Do not delete existing application data. Restart Metro with `npx expo start -c` in mobile and restart the web dev server with `npm run dev` in web.

## Tests

- `node tests/run-all.mjs`: 58 existing workflow scenarios passed, including additional validation assertions and publishing the legacy time suffix in both apps.
- `TZ=Asia/Kolkata node tests/availability-schedule.mjs` and `TZ=America/Los_Angeles node tests/availability-schedule.mjs`: screenshot regression and local-time validation passed in both applications.
- `node tests/truck-tabs.mjs` and `node tests/web-mobile-navigation.mjs`: static navigation checks passed.
- `node --experimental-loader ./tests/native-files-loader.mjs tests/native-files.mjs`: 10 mocked upload tests passed.
- 160 source/test files parsed with TypeScript JSX parser, no syntax errors.

Full Expo device and browser runtime testing not performed. Test the calendar/time modals and posting on the actual device. Existing mock listing expiration at the selected departure time is unchanged.
