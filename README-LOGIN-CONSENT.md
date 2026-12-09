# Login consent

Both independent frontend apps now display a required, initially unchecked Terms and Conditions / Privacy Policy checkbox above Send OTP. The button is disabled until checked and the submit handler independently guards the request. Users can uncheck it before sending. The checkbox is local to the login screen; no policy acceptance record is stored by a backend. Existing mock authentication and startup language flow are unchanged. English, Telugu and Hindi labels are included.

The existing policy wording remains explicitly marked as draft: no approved policy document or URL was supplied. Replace the placeholder with the actual readable policies and implement server-side consent/version recording before production if required.

Checks: `node tests/login-consent.mjs`, `node tests/run-all.mjs` (72 passed), `node tests/startup-language.mjs`. Modified JSX syntax was checked using TypeScript transpilation. Live device/browser testing was not performed.
