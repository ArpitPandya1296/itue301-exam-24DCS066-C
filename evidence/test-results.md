# SwiftParcel Test Results

Executed against local MongoDB (`127.0.0.1:27017/swiftparcel_db`) and Express backend (`http://127.0.0.1:5000/api/v1`) on 2026-12-08.

## Automated API & Database Test Results

| Test Case | Expected Result | Status | Observed Details |
|---|---|---|---|
| Register customer | 201 | PASS | Returned HTTP 201 |
| Register duplicate email | 409 | PASS | Returned HTTP 409 |
| Register with agent role supplied | Account remains customer | PASS | `customer.role === "customer"`, no password hash |
| Valid login | 200 | PASS | Returned HTTP 200 with JWT, no password hash |
| Seeded agent login | 200 | PASS | Returned HTTP 200 with `role: "agent"` |
| Invalid login | 401 | PASS | Returned HTTP 401 |
| Missing JWT | 401 | PASS | Returned HTTP 401 |
| Invalid JWT | 401 | PASS | Returned HTTP 401 |
| Expired JWT | 401 | PASS | Returned HTTP 401 |
| Customer accessing agent endpoint | 403 | PASS | Returned HTTP 403 |
| Agent accessing customer-only endpoint | 403 | PASS | Returned HTTP 403 |
| Get hubs | 200 | PASS | Returned HTTP 200 with 3 seeded hubs |
| First uncached hub request | X-Cache: MISS | PASS | `X-Cache: MISS` |
| Second hub request | X-Cache: HIT | PASS | `X-Cache: HIT` |
| Agent toggles hub | 200 | PASS | Returned HTTP 200 |
| Get hubs after update | X-Cache: MISS | PASS | `X-Cache: MISS` |
| Book 2 kg standard parcel | 201, charge ₹90 | PASS | Returned HTTP 201, `charge: 90` |
| Book 2 kg express parcel | 201, charge ₹135 | PASS | Returned HTTP 201, `charge: 135` |
| Book with invalid weight | 400 | PASS | Returned HTTP 400 |
| Book with empty destination | 400 | PASS | Returned HTTP 400 |
| Book with invalid service type | 400 | PASS | Returned HTTP 400 |
| Book with nonexistent hub | 400 | PASS | Returned HTTP 400 |
| Book with inactive hub | 400 | PASS | Returned HTTP 400 |
| Book with manipulated client charge | Server-calculated charge | PASS | Client `charge: 1` ignored; saved `90` |
| Retrieve own parcels | 200 | PASS | Returned HTTP 200 |
| Retrieve parcels | Newest first | PASS | Sorted by `createdAt: -1` |
| Cancel own booked parcel | 200 | PASS | Status updated to `cancelled` |
| Cancel already cancelled parcel | 400 | PASS | Returned HTTP 400 |
| Cancel another customer's parcel | 403 | PASS | Returned HTTP 403 |
| Agent moves booked to in-transit | 200 | PASS | Status updated to `in-transit` |
| Agent moves in-transit to out-for-delivery | 200 | PASS | Status updated to `out-for-delivery` |
| Agent moves out-for-delivery to delivered | 200 | PASS | Status updated to `delivered` |
| Agent skips a status | 400 | PASS | Returned HTTP 400 |
| Agent moves status backward | 400 | PASS | Returned HTTP 400 |
| Update cancelled parcel | 400 | PASS | Returned HTTP 400 |
| Update nonexistent parcel | 404 | PASS | Returned HTTP 404 |
| Invalid MongoDB ObjectId | 400 | PASS | Returned HTTP 400 |
| Unknown API route | 404 | PASS | Returned HTTP 404 |
| Concurrent cancel & status update | Cannot overwrite each other | PASS | One succeeded (200), other rejected (400) |
| Booking notification | Response before notification completes | PASS | `[POST] [/api/v1/parcels] [201] [4.30 ms]` logged before `[NOTIFY] done` (~2s later) |
| JWT payload & expiry | `id`, `role`, 1h expiry | PASS | `exp - iat = 3600s` |
| MongoDB collection names | `Customer`, `Hub`, `Parcel` | PASS | Exact collection names verified |
| MongoDB compound index | `{ customerId: 1, createdAt: -1 }` | PASS | Verified on `Parcel` collection |
| Frontend production build | Succeeds with separate AgentPanel chunk | PASS | `index-Dste58_z.js` (181.13 kB) + `AgentPanel-Cn04iQZT.js` (4.28 kB) |

## Frontend Interactive Browser Checks (Manual Verification Required)

| Check | Status | Notes |
|---|---|---|
| Register and log in via UI | NOT RUN | Automated browser UI test not executed in terminal; verify manually on `http://localhost:5173` |
| Protected routes redirect correctly | NOT RUN | Verify unauthenticated redirect to `/` and customer redirect from `/agent` to `/my-parcels` |
| Live charge calculation updates | NOT RUN | Verify `BookParcelPage` updates `Estimated charge` on weight/service change |
| Booking displays actual tracking ID | NOT RUN | Verify success box on `/book` |
| My Parcels displays DB records & filters client-side | NOT RUN | Verify Network tab shows no new GET request when changing status filter |
| Cancellation updates card without refresh | NOT RUN | Verify Cancel button updates card status pill to `cancelled` |
| Logout clears state and redirects | NOT RUN | Verify `localStorage` is cleared on logout |
| DevTools Network Slow 3G lazy chunk check | NOT RUN | Verify on `npm run preview` (`http://localhost:4173`) |
| Browser console has no unexpected errors | NOT RUN | Verify in Chrome DevTools Console |
