# TruckHive — Mobile bottom navigation

This update starts with TruckHive-Truck-Availability-Mobile-Fix.zip and overlays the confirmed working Mobile Upload Fix V2 before adding the navigation. The latest correction applies matching routes to web and mobile; mock ledger, authentication and truck business logic remain unchanged. No dependencies have been added.

## Navigation

| Service | Home | Second tab | Bookings | Profile |
|---|---|---|---|---|
| Truck Availability | Registration and fleet overview, access to My Trucks | My Trucks: own registered trucks and published availability shortcut | Incoming booking requests and trips | Existing common profile |
| Truck Booking | Customer overview | Explore: available truck marketplace | Outgoing booking requests and trips | Existing common profile |

Tabs are fixed at the bottom with safe-area spacing and selected states. They remain visible on main service pages and disappear on registration, truck details, posting and booking request forms. Registration has a compact horizontal step indicator, Save & exit and a back action that saves the current draft. Existing identity-verification screens are unchanged; their completion can still return to the common profile or global Home. Reopen the service after verification. The header refresh action is available on verified main pages. Admin does not get user tabs.

## Install patch

Stop Expo with Ctrl+C. Extract TruckHive-Mobile-Bottom-Tabs-Patch.zip into the project root (the folder containing mobile and web), overwriting matching files. This includes the already working V2 storage file unchanged. Do not remove app data or reinstall the app. From mobile run `npx expo start -c`. No npm installation is needed if dependencies already work.

## Validation

- Existing service suites: web and mobile all passed.
- Navigation route mapping, active tabs, transaction back routes and all tab translations passed.
- 10 mocked native attachment storage tests passed.
- All 144 web/mobile source JS/JSX files parsed successfully with the TypeScript JSX parser.
- Native upload storage V2 bytes remain unchanged.
- Android/iOS device layout, header gestures and Expo runtime have not been tested in this environment.

## Device test checklist

1. Open both services and check the specified four tabs and active indicator in all three languages.
2. In availability, register or continue a draft, upload a document and photo, use Save & exit, then reopen the draft.
3. Check My Trucks, published listings, incoming Booking, and common Profile. In booking, check Home, Explore marketplace and outgoing Bookings.
4. Open a booking or availability form, verify tabs hide and Back returns to the right service screen. Submit a test booking and confirm status changes.
5. Check that profile verification gating and admin approval still work. Verify bottom safe area on Android gesture and button navigation.

Data is local, independent between web/mobile and devices. The update does not add a backend or cross-device sync.
