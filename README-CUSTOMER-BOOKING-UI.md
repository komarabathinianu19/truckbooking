# TruckHive — Customer Truck Booking UI refresh

Base: TruckHive-Booking-Details-UI-Web-Mobile.zip. Web and Expo mobile remain independent frontend-only apps. No new APIs, dependencies, or mock business logic changes.

- Customer Home: navy/gold highway hero, live available truck and booking counts, Explore Trucks shortcut.
- Explore: compact real listing photo cards, retained search/filter controls, separate Truck Details view, then existing booking form. Own published listings retain read-only details and are never bookable by their owner. The detail screen reads the current listing from refreshed data.
- Bookings: compact request cards and separate booking details including customer counteroffer accept/reject controls, trip route, fare, driver and history where available. Existing API validation and state transitions unchanged.
- Profile: compact avatar, name, user ID and mobile, with account/verification settings opening the existing complete Profile screen; logout retained.
- Web: navy collapsible sidebar, gold active item, notification shortcut and account header. Mobile: mode-specific headers and circular gold active tab icons.
- All previous owner, admin and service-selection flows retained. New labels in English, Telugu and Hindi.

Validation: 72 functional regression tests passed; 174 JS/JSX files parsed successfully; customer and previous navigation/UI static checks passed. Live browser/device visual testing has not been performed. Source package excludes node_modules.

Run web: `cd web`, `npm ci`, `npm run dev`. Run mobile: `cd mobile`, `npm ci`, `npx expo start -c`.
