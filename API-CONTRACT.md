# API contract (proposed)
Schemas: `openapi.yaml`. Adapter: `*/src/services/backendMarketplace.js` (set API mode to `backend`).

Server rules: derive the actor from the token; check participant ownership; enforce the transition tables; reserve a truck transactionally; honour Idempotency-Key; never send a code to the owner; store codes hashed and rate-limit generation; keep delivery and return proofs immutable. Lists return `{items,nextCursor}`. Errors return `{code,messageKey}`; 409 means stale.

Not covered yet: authentication, identity verification, file upload, push notifications, revision/ETag headers.

| Method | Path | Role | Purpose |
|---|---|---|---|
| GET | /trucks | owner | Own trucks |
| POST | /trucks | owner | Create draft |
| PUT | /trucks/{truckId} | owner | Save draft |
| POST | /trucks/{truckId}/submit | owner | Submit for review |
| GET | /admin/trucks | admin | Review queue |
| POST | /admin/trucks/{truckId}/decision | admin | Decide |
| GET | /listings | user | Market listings |
| POST | /listings | owner | Publish availability |
| PUT | /listings/{listingId} | owner | Update listing |
| POST | /listings/{listingId}/withdraw | owner | Withdraw |
| GET | /listings/mine | owner | Own listings |
| GET | /catalog | user | Direct-request catalog |
| POST | /trucks/{truckId}/make-available | owner | Reactivate after delivery |
| GET | /bookings | participant | Own bookings |
| POST | /listings/{listingId}/bookings | customer | Request booking |
| POST | /bookings/{bookingId}/response | participant | Accept, reject or counter |
| POST | /bookings/{bookingId}/trip/driver | Owner | driver: AWAITING_DRIVER..AT_PICKUP -> DRIVER_ASSIGNED (first time), else unchanged. name, 10-digit mobile, licence; reason if replacing |
| POST | /bookings/{bookingId}/trip/depart | Owner | depart: DRIVER_ASSIGNED -> APPROACHING.  |
| POST | /bookings/{bookingId}/trip/arrivePickup | Owner | arrivePickup: APPROACHING -> AT_PICKUP.  |
| POST | /bookings/{bookingId}/trip/pickupCode | Customer | pickupCode: AT_PICKUP -> unchanged. 10-minute code |
| POST | /bookings/{bookingId}/trip/verifyPickup | Owner | verifyPickup: AT_PICKUP -> PICKUP_VERIFIED. code; 5 attempts |
| POST | /bookings/{bookingId}/trip/startLoading | Owner | startLoading: PICKUP_VERIFIED -> LOADING.  |
| POST | /bookings/{bookingId}/trip/finishLoading | Owner | finishLoading: LOADING -> LOADED. weight within capacity, packages, condition |
| POST | /bookings/{bookingId}/trip/confirmLoading | Customer | confirmLoading: LOADED -> LOAD_CONFIRMED.  |
| POST | /bookings/{bookingId}/trip/rejectLoading | Customer | rejectLoading: LOADED -> LOADING. reason |
| POST | /bookings/{bookingId}/trip/start | Owner | start: LOAD_CONFIRMED -> IN_TRANSIT.  |
| POST | /bookings/{bookingId}/trip/location | Owner | location: IN_TRANSIT -> unchanged. manual text; not GPS |
| POST | /bookings/{bookingId}/trip/arriveDestination | Owner | arriveDestination: IN_TRANSIT -> AT_DESTINATION.  |
| POST | /bookings/{bookingId}/trip/startUnloading | Owner | startUnloading: AT_DESTINATION -> UNLOADING.  |
| POST | /bookings/{bookingId}/trip/finishUnloading | Owner | finishUnloading: UNLOADING -> UNLOADED. cargo record |
| POST | /bookings/{bookingId}/trip/deliveryCode | Customer | deliveryCode: UNLOADED -> unchanged. acknowledge any discrepancy |
| POST | /bookings/{bookingId}/trip/verifyDelivery | Owner | verifyDelivery: UNLOADED -> DELIVERED. code; creates proof; truck awaits reactivation |
| POST | /bookings/{bookingId}/trip/cancel | Owner or customer | cancel: AWAITING_DRIVER..PICKUP_VERIFIED -> CANCELLED. reason; truck released |
| POST | /trucks/{truckId}/availability/check | owner | Validate availability before publishing |
| PUT | /trucks/{truckId}/availability/draft | owner | Save availability draft |
| POST | /bookings/{bookingId}/trip/breakdown | owner | Trip: breakdown |
| POST | /bookings/{bookingId}/trip/repairUpdate | owner | Trip: repairUpdate |
| POST | /bookings/{bookingId}/trip/resume | owner | Trip: resume |
| POST | /bookings/{bookingId}/trip/failDelivery | owner | Trip: failDelivery |
| POST | /bookings/{bookingId}/trip/retryDelivery | owner | Trip: retryDelivery |
| POST | /bookings/{bookingId}/trip/proposeReturn | owner | Trip: proposeReturn |
| POST | /bookings/{bookingId}/trip/approveReturn | customer | Trip: approveReturn |
| POST | /bookings/{bookingId}/trip/rejectReturn | customer | Trip: rejectReturn |
| POST | /bookings/{bookingId}/trip/arriveReturn | owner | Trip: arriveReturn |
| POST | /bookings/{bookingId}/trip/finishReturnUnloading | owner | Trip: finishReturnUnloading |
| POST | /bookings/{bookingId}/trip/returnCode | customer | Trip: returnCode |
| POST | /bookings/{bookingId}/trip/verifyReturn | owner | Trip: verifyReturn |
| POST | /bookings/{bookingId}/aftercare/proposeCharge | owner | Aftercare: proposeCharge |
| POST | /bookings/{bookingId}/aftercare/approveCharge | customer | Aftercare: approveCharge |
| POST | /bookings/{bookingId}/aftercare/rejectCharge | customer | Aftercare: rejectCharge |
| POST | /bookings/{bookingId}/aftercare/reportPayment | customer | Aftercare: reportPayment |
| POST | /bookings/{bookingId}/aftercare/ackPayment | owner | Aftercare: ackPayment |
| POST | /bookings/{bookingId}/aftercare/disputePayment | owner | Aftercare: disputePayment |
| POST | /bookings/{bookingId}/aftercare/raiseIssue | participant | Aftercare: raiseIssue |
| POST | /bookings/{bookingId}/aftercare/replyIssue | participant | Aftercare: replyIssue |
| POST | /bookings/{bookingId}/aftercare/closeIssue | participant | Aftercare: closeIssue |
| POST | /bookings/{bookingId}/aftercare/rate | participant | Aftercare: rate |
| GET | /notifications | participant | Own booking notifications |
| POST | /bookings/{bookingId}/notifications/read | participant | Mark booking notifications read |
| GET | /admin/issues | admin | Escalated open issues |
| POST | /admin/bookings/{bookingId}/issues/{issueId} | admin | Reply to or close an escalated issue |
| POST | /bookings/{bookingId}/aftercare/escalateIssue | participant | Aftercare: escalateIssue |
