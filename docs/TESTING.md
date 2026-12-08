# SwiftParcel Testing & Screenshot Capture Guide

## 1. Postman Testing Instructions

1. Open Postman and import:
   - `postman/SwiftParcel.postman_collection.json`
   - `postman/SwiftParcel.postman_environment.json`
2. Select the **SwiftParcel Local Environment** in the top-right dropdown.
3. Fill in `customerEmail`, `customerPassword`, `agentEmail`, and `agentPassword` in the **Current Value** column using your local `backend/.env` seed values.
4. Run requests in order:
   - **Authentication → Login Customer** (saves `customerToken`)
   - **Authentication → Login Agent** (saves `agentToken`)
   - **Hubs → Get All Hubs** (saves `hubId` and `inactiveHubId`)
   - **Parcel Booking → Book 2kg Express Parcel** (saves `parcelId` and `trackingId`)
   - **Customer Parcels → Get My Parcels**
   - **Agent Operations → Move Parcel to in-transit / out-for-delivery / delivered**
   - **Error Testing** folder (401, 403, 400, 404 cases)
   - **Cache Testing** folder (run 1 -> 2 -> 3 three times and record response times in ms).

## 2. Mandatory Screenshot Capture Instructions

Save all 9 screenshots inside `evidence/screenshots/`:

1. **`01-my-parcels.png`**: Log in as customer on `http://localhost:5173`, book 2 parcels (one standard, one express), open `/my-parcels`, and capture the ParcelCards with status badges and filter dropdown.
2. **`02-booking-201.png`**: In Postman, run `POST /api/v1/parcels` and capture the `201 Created` response with `trackingId` and `charge`.
3. **`03-validation-error.png`**: In Postman, run `Book Parcel with Invalid Weight (400)` or `Register duplicate email (409)` and capture the error JSON response.
4. **`04-agent-chunk-build.png`**: Run `npm run build` inside `frontend/` and screenshot the terminal output showing `AgentPanel-*.js` as a separate chunk.
5. **`05-agent-network-slow3g.png`**:
   - Run `npm run preview` inside `frontend/` (serves on `http://localhost:4173`).
   - Open `http://localhost:4173` in Chrome, log in as the **agent**, and start on `/my-parcels`.
   - Open Chrome DevTools → **Network** tab → check **Disable cache** → set throttling to **Slow 3G** → click **Clear**.
   - Click **Agent Panel** in the NavBar and capture the Network tab showing `AgentPanel-*.js` downloading only upon navigation.
6. **`06-cache-miss.png`**: In Postman, invalidate cache (`PATCH /api/v1/hubs/{{hubId}}`), then send `GET /api/v1/hubs` and screenshot the **Headers** tab showing `X-Cache: MISS` and response time.
7. **`07-cache-hit.png`**: Immediately send `GET /api/v1/hubs` again and screenshot the **Headers** tab showing `X-Cache: HIT` and response time.
8. **`08-notification-logs.png`**: Book a parcel and screenshot the backend terminal showing `[NOTIFY] start`, `[POST] [/api/v1/parcels] [201]`, and `[NOTIFY] done` ~2 seconds later.
9. **`09-mongodb-parcel.png`**: Open MongoDB Compass, connect to `mongodb://127.0.0.1:27017/swiftparcel_db`, open the `Parcel` collection, and screenshot a saved Parcel document.
