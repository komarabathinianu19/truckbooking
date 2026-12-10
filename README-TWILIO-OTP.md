# Real SMS login OTP (Twilio Verify)

User enters a mobile number -> backend asks Twilio Verify to text a code to that number -> user types the code -> backend asks Twilio to check it.
Twilio generates and stores the code; this project never sees or stores it.

## 1. Put your Twilio values in `backend/.env`
```
TWILIO_ACCOUNT_SID=ACxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx
TWILIO_AUTH_TOKEN=your_auth_token
TWILIO_VERIFY_SERVICE_SID=VAxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx
```
- Account SID starts with `AC`, Verify Service SID starts with `VA` (both 34 characters).
- In the Twilio Console, open the Verify service and keep **code length = 6** (the app's OTP box is 6 digits).
- Trial accounts can only text numbers you have added under **Verified Caller IDs**. Upgrade the account to text anyone.
- Indian numbers (+91) must be enabled under Verify > Settings > Geo permissions.
- If the three values are missing or still `REPLACE_...`, the backend answers "service unavailable" and sends nothing.

## 2. Web (`web/.env.local` or `web/.env`)
```
VITE_OTP_MODE=twilio
VITE_API_BASE_URL=/api/v1
```
Restart `npm run dev`. The Vite dev server forwards `/api` to the backend on port 8087.

## 3. Mobile (`mobile/.env`)
```
EXPO_PUBLIC_OTP_MODE=twilio
EXPO_PUBLIC_API_BASE_URL=http://<YOUR-PC-LAN-IP>:8087/api/v1
```
The phone must reach the backend, so also set `SERVER_BIND=0.0.0.0` in `backend/.env` (it is `127.0.0.1` by default). Use https for release builds. Restart Expo with `npx expo start -c`.

Leave `*_OTP_MODE=mock` to keep the old demo OTP (123456).

## Endpoints (public, no token)
- `POST /api/v1/auth/otp/send`   `{ "mobile": "9876543210" }` (also accepts +91 / 91 / 0 prefixes)
- `POST /api/v1/auth/otp/verify` `{ "mobile": "+919876543210", "code": "123456" }`

Error codes: INVALID_MOBILE, INVALID_OTP, OTP_EXPIRED, MAX_ATTEMPTS, RESEND_COOLDOWN, RATE_LIMITED, SERVICE_FAILURE.

## Safeguards
- Resend cooldown 30 s; max 5 SMS per number and 20 per IP per hour (in memory, per backend instance). Tunable with `OTP_*` variables in `application.yml`.
- Twilio itself limits wrong-code attempts per verification.
- Twilio errors are never shown to users; only the Twilio error number is logged. Credentials are never logged.
- The demo reviewer number cannot log in through a real OTP.

## Important limits of this change
- Users and sessions are still stored locally on the device (the existing frontend-only design). Only the OTP step is real. A real user database and tokens are a separate step.
- If `.env` has `AADHAAR_MOCK_ENABLED=false`, the existing `SecurityConfig` refuses to start the backend. That is unchanged behaviour.
