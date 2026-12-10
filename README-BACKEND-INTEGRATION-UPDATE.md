# TruckHive — Web and Mobile shared mock authentication

## Upgrade safely

This archive is based on `truckbooking(5).zip`. It retains the Web and Mobile projects, marketing site and Spring Boot sources, including all three existing Flyway migrations. Do not replace your running database, existing backend `.env`, JWT secret, identity HMAC secret, or private mock-provider key. Changing the identity HMAC secret would break the continuity of existing unique identity links. Back up your original project and database before upgrading. Use a separate extraction folder for comparison; do not delete the old project or clear application storage.

No real `.env`, Git history, dependency folders or build outputs are included. The `.env.example` files are templates. The backend template has blank secrets and mock modes disabled by default. Reuse your existing private backend environment locally; do not commit it. The service uses fixed demonstration OTPs only; do not use real phone numbers or Aadhaar details, expose the dev proxy to the internet, or deploy this implementation to production.

## Windows PowerShell — from the extracted `truckbooking` root

If the existing backend is still running on loopback 8087 and the SSH tunnel on 8090, keep them running; the backend Java code and SQL migrations are unchanged. Do not start a second instance. For a fresh backend setup use the original private `.env` locally and follow `backend/README.md` with the upgraded variables in `backend/.env.example`.

1. Web (new folder):

```powershell
Copy-Item .\web\.env.example .\web\.env
npm --prefix .\web ci
npm --prefix .\web run dev
```

If an existing Vite process already occupies 5173, stop only that Vite process and start the new one from the new project. Do not stop MySQL, Spring Boot or SSH.

2. Mobile (another PowerShell window, same extracted root):

```powershell
Copy-Item .\mobile\.env.example .\mobile\.env
npm --prefix .\mobile install
```

Use `npm install`, **not `npm ci` on the first Mobile install**. `expo-secure-store` was added at the compatible range `~58.0.3` (taken from the uploaded Expo SDK's bundled native module list). The registry was unavailable during preparation, so the original lockfile is retained, and npm must resolve the new dependency and update the lockfile. Do not run forced audit fixes. After installation, commit the updated lockfile privately. If needed, use `npx expo install expo-secure-store` from `mobile` to align the dependency to the installed Expo SDK.

```powershell
Set-Location .\mobile
npx expo start --lan --port 8082 --clear
```

Scan the QR code in a compatible Expo Go or development build. SecureStore is for native Android/iOS; the separate Vite Web app remains the Web target. A compatible native runtime is required. This is not a release APK.

The supplied development LAN URLs are `http://192.168.1.13:5173/auth-local` and `http://192.168.1.13:5173/aadhaar-local`. The phone was previously `192.168.1.123`. If those addresses changed, update the Mobile `.env` and the Vite device allowlist deliberately, and restart only the relevant development servers. Use an isolated trusted network; HTTP does not encrypt JWTs on the LAN. Backend remains bound to loopback. Do not put backend keys in any EXPO_PUBLIC or VITE variable.

## Test on device

- Log in using synthetic mobile `9999999999` and mock OTP `123456`. Expect the existing Ravi Kumar profile with masked Aadhaar ending 0125 and the same backend customer ID as Web.
- Log out, then log in with `9999999998` and mock OTP `123456`. Expect the Priya Sharma profile with masked Aadhaar ending 1239.
- Close and reopen the app; check secure session restoration. Test offline handling and access-token expiry.
- For new identity testing, use a synthetic account and unused synthetic provider fixture. Do not use an already confirmed account for a duplicate test. Confirm that a duplicate identity is rejected, then choose an unused fixture.
- The backend is authoritative for automatic demo verification. Manual identity, truck availability, bookings, notifications and reviewer workflows still use local mock stores, not a synchronized backend.

## Legacy accounts

The obsolete seed is no longer preloaded. On authenticated login, only the exact pristine `USR000001` seed (no login, no profile details, no roles, not verified) can be retired automatically after scanning the application's namespaced key-value records for references. Its original row is archived under the local users key plus `_retired_pristine_seed_USR000001`, before replacement. No old identity or booking ownership is transferred. A referenced or modified seed or any other conflicting local account is blocked with `LEGACY_ACCOUNT_CONFLICT`; such accounts require a separate reviewed migration. Browser tabs should not be performing concurrent mock writes during this operation. No global storage reset is performed. The scan cannot establish the absence of references outside this application's key-value storage; retain your backups.

## Validation performed in preparation

- JavaScript syntax checks on all five new Mobile service modules and the modified Web profile sync module.
- `node tests/mobile-backend-integration.mjs` (Node 22.16): ten passing contract-level scenarios with a simulated backend, AsyncStorage and SecureStore: referenced legacy seed rejection, pristine seed archiving, profile retrieval and regional text, credential separation, cold hydration, refresh/restore, logout, distinct accounts/duplicate rejection, confirmation/journal, account switching, and separate local reviewer. Some scenarios cover multiple checks.
- The Web marketing assets and screens were not edited. Backend source and migrations were retained unchanged. Earlier Web functional testing was reported by the user on the running Windows project, not repeated here on this archive.
- The original older tests assume local-only customer OTP in places; they are retained for reference and have not been ported or rerun as a complete suite.
- The npm registry DNS lookup failed in the preparation environment. A complete native dependency install, Expo bundle build, actual SecureStore runtime, live Spring Boot/MySQL integration and Android/iOS device test were not performed here. The existing source was not independently deployed. This is a development integration, not a production security certification.

## Production requirements

Replace fixed OTPs with a real authorized SMS provider; use real authorized identity-provider integration only when compliant; restrict mock test numbers; enforce HTTPS and production-safe refresh/session handling; remove local reviewer bypass and all mock-only services from production; implement backend authorization and synchronization for business workflows. Rotate previously exposed secrets with a planned migration, not by casually replacing the identity HMAC key.
