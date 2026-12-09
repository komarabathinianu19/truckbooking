# Business state machines

Only the trip machine and existing marketplace statuses are documented. Invalid transitions are rejected in the service (`locked`, `access`, `cargoOnBoard`). Each successful action notifies the other participant in-app; admin replies notify both.

## Trip
| Action | Actor | From | To | Rules |
|---|---|---|---|---|
| driver | Owner | AWAITING_DRIVER..AT_PICKUP | DRIVER_ASSIGNED (first time), else unchanged | name, 10-digit mobile, licence; reason if replacing |
| depart | Owner | DRIVER_ASSIGNED | APPROACHING |  |
| arrivePickup | Owner | APPROACHING | AT_PICKUP |  |
| pickupCode | Customer | AT_PICKUP | unchanged | 10-minute code |
| verifyPickup | Owner | AT_PICKUP | PICKUP_VERIFIED | code; 5 attempts |
| startLoading | Owner | PICKUP_VERIFIED | LOADING |  |
| finishLoading | Owner | LOADING | LOADED | weight within capacity, packages, condition |
| confirmLoading | Customer | LOADED | LOAD_CONFIRMED |  |
| rejectLoading | Customer | LOADED | LOADING | reason |
| start | Owner | LOAD_CONFIRMED | IN_TRANSIT |  |
| location | Owner | IN_TRANSIT | unchanged | manual text; not GPS |
| arriveDestination | Owner | IN_TRANSIT | AT_DESTINATION |  |
| startUnloading | Owner | AT_DESTINATION | UNLOADING |  |
| finishUnloading | Owner | UNLOADING | UNLOADED | cargo record |
| deliveryCode | Customer | UNLOADED | unchanged | acknowledge any discrepancy |
| verifyDelivery | Owner | UNLOADED | DELIVERED | code; creates proof; truck awaits reactivation |
| cancel | Owner or customer | AWAITING_DRIVER..PICKUP_VERIFIED | CANCELLED | reason; truck released |
| breakdown | Owner | IN_TRANSIT, RETURNING | BROKEN_DOWN | reason |
| repairUpdate | Owner | BROKEN_DOWN | unchanged | note |
| resume | Owner | BROKEN_DOWN | previous stage | note |
| failDelivery | Owner | AT_DESTINATION | DELIVERY_FAILED | reason |
| retryDelivery | Owner | DELIVERY_FAILED | AT_DESTINATION |  |
| proposeReturn | Owner | DELIVERY_FAILED | RETURN_PROPOSED | place and reason |
| approveReturn | Customer | RETURN_PROPOSED | RETURNING |  |
| rejectReturn | Customer | RETURN_PROPOSED | DELIVERY_FAILED | reason |
| arriveReturn | Owner | RETURNING | RETURN_ARRIVED |  |
| finishReturnUnloading | Owner | RETURN_ARRIVED | RETURN_UNLOADED | cargo record |
| returnCode | Customer | RETURN_UNLOADED | unchanged | acknowledge discrepancy |
| verifyReturn | Owner | RETURN_UNLOADED | RETURNED | return code; return proof; not a completed delivery |

## Charges, payments, issues, ratings
Never change trip status or release a truck.
- Charge: PROPOSED (owner) -> APPROVED / REJECTED (customer, by exact charge id). Only approved charges count.
- Payment: cumulative total REPORTED (customer) -> ACKNOWLEDGED / DISPUTED (owner)
- Issue: OPEN -> escalated (either party) -> admin reply / CLOSED; or CLOSED by whoever raised it
- Rating: once per participant, only on a completed delivery with no open issue

## Existing
- Truck: DRAFT -> PENDING_REVIEW -> APPROVED / CORRECTION_REQUIRED / REJECTED
- Listing: AVAILABLE -> RESERVED -> IN_TRANSIT -> COMPLETED; or WITHDRAWN / EXPIRED
- Request: REQUESTED <-> COUNTERED -> CONFIRMED -> IN_TRANSIT -> COMPLETED; or REJECTED / UNAVAILABLE / CANCELLED / RETURNED
