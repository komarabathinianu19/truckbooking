# Custom Aadhaar mock verification
Both applications accept fictional 12-digit test inputs starting with 2–9, including the existing fixtures. Other inputs return synthetic profile details after simulated OTP 654321; no SMS or UIDAI request occurs. Only the masked suffix is persisted for custom inputs. Never use real Aadhaar numbers. Existing consent, expiry, attempt limits and confirmation remain required.

Regression test: `node --experimental-loader ./tests/async-storage-loader.mjs tests/custom-aadhaar.mjs web` and repeat with `mobile`. These use simulated storage, not a real device or browser.
