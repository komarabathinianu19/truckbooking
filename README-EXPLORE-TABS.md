# Separate Explore booking types

The customer Explore screen now defaults to **All Trucks**, with a second **Posted Availability** button. Only the selected type's cards render at any time. All Trucks uses the approved-truck catalogue (including non-bookable trucks with their current status); Posted Availability uses the scheduled marketplace and the customer's own active posts, if any, marked as own listings and non-bookable. The same truck can appear in both tabs as two distinct booking options, but never as mixed cards in one list.

Each tab retains its own filter state while navigating inside the service. Direct booking has vehicle type, wheels and capacity filters; scheduled booking also has location, destination, date and fare filters. The selection remains when returning from truck details. Existing booking and reactivation rules and mock services are unchanged. English, Telugu and Hindi are supported.

Validation: `node tests/run-all.mjs` (78 tests), `node tests/customer-booking-ui.mjs`, `node tests/explore-type-tabs.mjs`; JSX syntax checked using TypeScript parser. Live browser and Android/iOS interaction testing not performed.
