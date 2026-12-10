# TruckHive automatic Aadhaar backend — internal synthetic demo only

Java 21 / Spring Boot / JDBC / MySQL / Flyway. This is a source implementation, not a validated production release. Existing provider remains external. Never submit real Aadhaar numbers. Only the ten specified synthetic fixtures are accepted; provider must also accept them. No locally generated identity fallback. Provider key is server-side only.

## Configure
1. Install Java 21 and Maven 3.9+ (Maven wrapper not included). Existing MySQL and mock provider must be reachable from the backend. On Windows localhost is correct only if the provider runs there or a secure SSH tunnel is established.
2. Create dedicated database and account as an authorized DBA:
```sql
CREATE DATABASE truckhive_db CHARACTER SET utf8mb4;
CREATE USER 'truckhive_user'@'localhost' IDENTIFIED BY 'REPLACE_WITH_STRONG_PASSWORD';
GRANT SELECT, INSERT, UPDATE, DELETE, CREATE, ALTER, INDEX, REFERENCES, DROP ON truckhive_db.* TO 'truckhive_user'@'localhost';
```
Flyway requires schema migration permissions; for hardened deployments separate migration and runtime accounts. No global privileges. Do not expose MySQL publicly.
3. Copy `.env.example` to `.env`. Replace provider API key and DB password. Set `AADHAAR_TESTER_ID` to the exact existing mock account `id` in the application. Generate a separate long random tester token. Never use the provider key as tester token.
4. Configure allowed origins for your exact web origins. Backend defaults to loopback; use existing Nginx TLS reverse proxy for device access. Restrict to VPN/internal network. Do not publish mock service.

## Windows PowerShell
From backend directory:
```powershell
Copy-Item .env.example .env
notepad .env
java -version
mvn -version
mvn test
mvn spring-boot:run
```
In another PowerShell terminal:
```powershell
Invoke-RestMethod http://127.0.0.1:8087/actuator/health
$token = Read-Host 'Internal tester token'
$headers = @{ Authorization = "Bearer $token" }
$base = 'http://127.0.0.1:8087/api/v1/identity/aadhaar'
Invoke-RestMethod "$base/health" -Headers $headers
Invoke-RestMethod "$base/consent" -Method Post -Headers $headers -ContentType 'application/json' -Body '{"accepted":true}'
$c = Invoke-RestMethod "$base/send-otp" -Method Post -Headers $headers -ContentType 'application/json' -Body '{"aadhaarNumber":"234567890125"}'
$id = $c.data.challengeId
Invoke-RestMethod "$base/verify-otp" -Method Post -Headers $headers -ContentType 'application/json' -Body (@{challengeId=$id;otp='123456'} | ConvertTo-Json)
Invoke-RestMethod "$base/fetch-details" -Method Post -Headers $headers -ContentType 'application/json' -Body (@{challengeId=$id} | ConvertTo-Json)
Invoke-RestMethod "$base/confirm" -Method Post -Headers $headers -ContentType 'application/json' -Body (@{challengeId=$id} | ConvertTo-Json)
Remove-Variable token,headers
```
Use synthetic test data only. Commands are instructions, not evidence of live execution.

## Ubuntu deployment
From backend directory (existing provider and MySQL on the same Ubuntu host):
```bash
sudo ss -ltnp | grep -E ':(8087|8090|3306)\b' || true
cp -n .env.example .env
chmod 600 .env
openssl rand -hex 32
nano .env
docker compose build
docker compose up -d
curl --fail http://127.0.0.1:8087/actuator/health
```
Verify 8087 is unused before startup. Docker Compose uses Linux host networking deliberately for the existing host-local provider/MySQL, not a second MySQL service. Configure the real MySQL account host accordingly. Install nginx-location.conf only into the existing HTTPS server block after checking route conflicts and adapting network restrictions. Validate via `sudo nginx -t` before `sudo systemctl reload nginx`. Preserve SSH and existing deployments. Do not alter firewall/SSH settings.

## Frontends
Copy `.env.example` to `.env` in each application, retaining existing settings.
Web `VITE_AADHAAR_API_BASE_URL=https://YOUR_SERVER_HOST/truckhive-api/v1/identity/aadhaar`
Mobile `EXPO_PUBLIC_AADHAAR_API_BASE_URL=https://YOUR_SERVER_HOST/truckhive-api/v1/identity/aadhaar`.
Run `npm ci` then `npm run dev` in web; `npm ci` then `npx expo start` in mobile. Use trusted HTTPS certificate. For web-only local tests `http://localhost:8087/api/v1/identity/aadhaar` works if the backend runs on the same machine. Physical phone must reach the real HTTPS host.

Log in with the assigned demo account, enter internal tester token on Aadhaar consent screen, then use test identity and 123456. Token is held in memory, not bundled into client or saved to device. Reenter after reload/restart. The backend uses server-configured tester identity, not arbitrary request user IDs. One internal tester per backend instance. Existing frontend-only mock permissions are not production authorization; the local VERIFIED status is retained exclusively for demo workflow compatibility and paired with DEMO_VERIFIED metadata. Actual real provider mode is disabled.

## Limitations
- Maven is not installed in the generation environment; Java dependency resolution, compile and JUnit execution were not verified.
- Actual private provider, MySQL, expiry/resend payloads, device and production HTTPS not tested. Provider send/verify/fetch use supplied nested contracts. Resend payload inferred; confirm with actual provider. Cancel is local only. Validate checks known fixtures locally, not the optional upstream endpoint.
- JDBC and JSON profile storage rather than requested full JPA/normalized address tables. No Maven wrapper, real-provider adapter, Swagger, distributed rate limiting, automatic session resume, profile reconciliation on separate devices, or full production authentication.
- In-flight tester credential is memory-only. After refresh, restart verification through consent. If upstream OTP verification succeeds but profile retrieval fails, start a new verification. The provider may enforce different expiry/cooldown limits.
- Existing legacy tests that expect arbitrary locally generated identities or old OTP must be revised; do not treat them as tests of the new external contract.
- No claim of real Aadhaar authentication. Review authentication, retention, audit, throttling, concurrency, and provider contracts before any public deployment.
