# Mobile OTP storage recovery (second update)

The device screenshot identified the login verification storage category, but did not expose the actual storage exception. The following fixes address reproducible interrupted writes and malformed temporary OTP records, and display a diagnostic code if native storage is still unavailable.

- The temporary login challenge is written once, with its presence marker written after the record.
- On hydration or retry, permanent mock records are validated first. A missing or malformed login challenge is archived verbatim (including its old presence marker) to a unique local recovery key, then retired. The user must request a fresh OTP. Valid challenges are retained.
- A failure to archive or retire the old challenge remains a storage error. Permanent data, including accounts, identity records, truck ledger and bookings, is not reset.
- Storage diagnostics identify the failed operation; the recovery UI is readable and shows the code. Retry does not silently clear an identity/session recovery failure.
- No backend, actual SMS service, API keys or web changes.

Run `npm.cmd install` and `npx.cmd expo start --clear` from `mobile`. Test a valid Indian mobile number and demo OTP `123456`. If recovery remains visible, retry once, then share the displayed diagnostic code and terminal output. Do not erase application data to troubleshoot.

Regression tests (Node 22): `node tests/mobile-otp-recovery.mjs` (8 passed); `node tests/run-all.mjs` (web and mobile auth, selfie and truck suites, 82 passed). Uses simulated storage; native Android execution must be verified on a device.
