# TruckHive - Centralized Customer Authentication

## Architecture

- Web: React and Vite
- Mobile: React Native and Expo
- Backend: Java Spring Boot
- Database: MySQL
- Mobile OTP: Twilio Verify
- Aadhaar: Mock Aadhaar API for development only

## Authentication Flow

1. Customer enters a mobile number.
2. Spring Boot requests a real OTP through Twilio Verify.
3. Customer submits the OTP.
4. Backend verifies the OTP through Twilio.
5. Customer account is created or retrieved from MySQL.
6. Backend issues access and refresh tokens.
7. Web and Mobile use the same customer account.

## Authentication Endpoints

- POST /api/v1/auth/send-otp
- POST /api/v1/auth/verify-otp
- POST /api/v1/auth/refresh
- GET /api/v1/auth/me
- POST /api/v1/auth/logout

## Backend Environment

Configure backend/.env using backend/.env.example.

Required settings include:

- DB_USERNAME
- DB_PASSWORD
- CUSTOMER_JWT_SECRET
- AADHAAR_IDENTITY_HASH_SECRET
- TWILIO_ACCOUNT_SID
- TWILIO_AUTH_TOKEN
- TWILIO_VERIFY_SERVICE_SID
- CUSTOMER_MOCK_OTP_ENABLED=false

Never commit actual credentials or private environment files.

## Frontend Environment

Web:

VITE_OTP_MODE=twilio

Mobile:

EXPO_PUBLIC_OTP_MODE=twilio

Use the respective .env.example files for remaining settings.

Twilio credentials must remain on the backend.

## Aadhaar Verification

Aadhaar verification currently uses synthetic test identities
and a simulated OTP through the mock Aadhaar provider.

Mock verification must never be represented as genuine
UIDAI authentication.

The registered customer mobile number is preserved.
Verified profiles are stored centrally in MySQL.
Duplicate Aadhaar identity linking is prevented.

## Database Migration

Flyway migration V4__customer_otp_provider.sql adds OTP
provider tracking and cancels existing pending challenges.

## Local Development Verification

- Backend compilation and unit tests passed.
- Web real Twilio OTP tested.
- Mobile real Twilio OTP tested.
- Centralized customer account tested.
- Mock Aadhaar verification tested.
- Cross-device profile synchronization tested.
- Duplicate Aadhaar protection tested.
- Independent logout and session behaviour tested.
- Web production bundle generated successfully.
- Android JavaScript bundle generated successfully.

## Production Limitations

Current API routing is intended for local development.
Production HTTPS, secure API routing, authorized Aadhaar
integration and deployment security require separate setup.

Dedicated automated integration tests for the centralized
authentication flow are still required.
