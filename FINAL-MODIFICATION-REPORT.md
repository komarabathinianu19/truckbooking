# Modification report — Trip lifecycle (this delivery)
| | |
|---|---|
| Module | Booking trip, web and mobile |
| Before | Assign driver -> Start -> Complete, all by the owner |
| Problem | No proof that the truck arrived, goods were loaded, or goods were received |
| After | Verified stages with pickup code, customer-confirmed loading, delivery code, discrepancy acknowledgment, proof of delivery, cancellation before loading, driver replacement history |
| New validation | Capacity at loading, driver mobile format, licence length, code expiry (10 min) and attempts (5) |
| Added screens | Stage-specific TripPanel, placed above booking details |
| Retained | All registration, verification, vehicle, listing and negotiation behaviour; stored records still load |
| Removed | One-tap `complete` action |
| Tests changed | Two old tests updated to walk the new flow instead of the removed shortcut |
| Dependencies | None changed |
| Backend needs | See API-CONTRACT.md |
| Limitations | Codes are simulated and shown in-app; no SMS, GPS, evidence photos, print/share or notifications. Code generation has no cooldown. Telugu/Hindi text not reviewed by a native speaker. Mobile screens bundle but were not run on a device |


# Added 8 Dec
| Module | Before | After | Remaining limit |
|---|---|---|---|
| Transport exceptions | None | Breakdown and repair, failed delivery, customer-approved return with its own code and proof | No replacement vehicle or cargo transfer |
| Charges and payments | None | Owner proposes, customer approves; cumulative payment record | No money moves; no counter-offer or waiver |
| Support and ratings | None | Two-party issue thread; one rating each after delivery | No moderation or averages |
| Backend integration | Screens called mocks directly | Service layer, API client, backend adapter, env files; production refuses mock mode | Backend mode has no sign-in or file upload yet, so it is not usable end to end |
| Booking storage | Raw parse error on damaged data | Clear error; data left untouched | No schema migration |
| Admin browser test | Failing, outdated | 16/16 | - |

# Added 9 Dec
| Module | Before | After | Remaining limit |
|---|---|---|---|
| Booking notifications | Only a status list on home | Per-participant notices with read state that open the booking | In-app only, no push |
| Disputes | Two parties only | Either party can escalate; admin replies or closes without changing trip, cargo or fare | Development builds only; no evidence files |

Test results: see DEVELOPMENT-PROGRESS.md. Nothing here makes the product production-ready.
