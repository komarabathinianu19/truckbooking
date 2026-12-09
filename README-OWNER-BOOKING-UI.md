# TruckHive — Owner booking list and detail UI

Based on TruckHive-Availability-Premium-UI-Web-Mobile.zip. Both applications remain independent and frontend-only.

- Truck Availability > Booking now lists compact cards with vehicle number, booking ID, status, pickup/drop area, trip date/time, load and fare. View details opens an individual booking screen. No driver inputs or booking action forms appear in the list.
- Details shows stored customer, full route addresses and map coordinates when available, schedule, goods, fare, driver and booking history. Existing accept/reject/counteroffer, driver assignment, start and complete actions use the original mock services and status checks. The customer-side Truck Booking list is unchanged.
- The details view uses the current owner-scoped booking ID; changes are reflected after reload. Back returns to the list with the previous filter. Android hardware back uses the same behavior. Bottom navigation is hidden within the detail transaction, consistent with existing transaction screens.
- Mobile service tabs and service-selection home now use a 42 x 42 circular icon highlight (21 radius), preserving the previous highlight colors and booking badge.
- New labels provided in English, Telugu and Hindi.

Validation: 72 core functional regression checks passed (tests/run-all.mjs); owner-dashboard, truck-tabs, web-mobile-navigation, home-refresh, booking-maps, availability-schedule, place-search and owner-booking-ui suites passed. 172 JS/JSX source files parsed successfully. UI wiring checks are static; visual rendering and actual device/browser interactions have not been tested here.

Run independently in web or mobile: npm.cmd ci, followed by npm.cmd run dev (web) or npx.cmd expo start -c (mobile). No node_modules included.
