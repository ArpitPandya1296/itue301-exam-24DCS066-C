# SwiftParcel Courier Booking & Tracking System

## 1. Project Name
**SwiftParcel Courier Booking & Tracking System**

## 2. Examination Details
- **Institution:** CSPIT, CHARUSAT
- **Course:** ITUE301 – Advanced Web Development Frameworks
- **Examination:** Practical Examination – Set A (20 Marks: 5 Tasks × 4 Marks)

## 3. Project Overview
SwiftParcel replaces manual phone-and-spreadsheet courier booking with a full-stack MERN web application. Customers can register, log in, book parcels from operational hubs with live charge estimation, track parcels, filter by status, and cancel booked parcels. Delivery agents can progress parcel statuses forward and toggle hub operational availability, backed by in-memory caching and asynchronous event-driven notifications.

## 4. Features
- Customer registration (always assigned `customer` role) and JWT login (1-hour expiry).
- Role-based routing (`customer` vs `agent`) with `ProtectedRoute` and `AuthContext` persisted in `localStorage`.
- Operational hub selection with disabled non-operational hubs and live derived charge calculation.
- Client-side status filtering (`All`, `booked`, `in-transit`, `out-for-delivery`, `delivered`, `cancelled`) and optimistic state updates on cancellation.
- Lazy-loaded `AgentPanel` using `React.lazy` and `Suspense`.
- In-memory hub caching (`node-cache`, 60s TTL) with `X-Cache: HIT/MISS` headers and automatic invalidation.
- Non-blocking asynchronous parcel-booked notifications via Node.js `EventEmitter`.

## 5. Technology Stack
- **Frontend:** React 18, Vite 5, React Router DOM 6, React Context API, Fetch API, Plain CSS
- **Backend:** Node.js, Express.js, Mongoose, bcrypt, jsonwebtoken, dotenv, cors, node-cache, Node.js EventEmitter
- **Database:** MongoDB (`swiftparcel_db`)

## 6. Folder Structure
```text
SwiftParcel/
├── frontend/
│   ├── src/
│   │   ├── components/ (NavBar.jsx, ParcelCard.jsx, ProtectedRoute.jsx)
│   │   ├── context/    (AuthContext.jsx)
│   │   ├── pages/      (LoginPage.jsx, RegisterPage.jsx, BookParcelPage.jsx, MyParcelsPage.jsx, AgentPanel.jsx)
│   │   ├── services/   (api.js)
│   │   ├── App.jsx
│   │   ├── main.jsx
│   │   └── index.css
│   ├── .env.example
│   ├── package.json
│   └── vite.config.js
├── backend/
│   ├── config/      (db.js, cache.js)
│   ├── controllers/ (authController.js, hubController.js, parcelController.js)
│   ├── events/      (parcelEvents.js)
│   ├── listeners/   (notificationListener.js)
│   ├── middleware/  (requestLogger.js, authGuard.js, authorize.js, validateParcel.js, notFound.js, errorHandler.js)
│   ├── models/      (Customer.js, Hub.js, Parcel.js)
│   ├── routes/      (authRoutes.js, hubRoutes.js, parcelRoutes.js)
│   ├── scripts/     (seed.js)
│   ├── utils/       (calculateCharge.js)
│   ├── .env.example
│   ├── package.json
│   └── server.js
├── postman/
├── evidence/
├── docs/
├── .gitignore
└── README.md
```

## 7. Prerequisites
- Node.js (v18+ recommended; tested on v24.18.0)
- npm (tested on v11.16.0)
- MongoDB Server running locally on port `27017` (or MongoDB Atlas URI)

## 8. MongoDB Setup
Ensure the MongoDB Windows service is running on `127.0.0.1:27017` (or configure `MONGO_URI` in `backend/.env` for MongoDB Atlas). The application uses database `swiftparcel_db` with explicit collection names `Customer`, `Hub`, and `Parcel`.

## 9. Environment Configuration
Copy `.env.example` to `.env` in both `backend/` and `frontend/`:
- `backend/.env`: `PORT=5000`, `MONGO_URI`, `JWT_SECRET`, `SEED_CUSTOMER_EMAIL`, `SEED_CUSTOMER_PASSWORD`, `SEED_AGENT_EMAIL`, `SEED_AGENT_PASSWORD`
- `frontend/.env`: `VITE_API_URL=http://localhost:5000/api/v1`

## 10. Backend Installation and Run Instructions
```bash
cd backend
npm install
npm start
```
Backend runs on `http://localhost:5000` (API base: `http://localhost:5000/api/v1`).

## 11. Frontend Installation and Run Instructions
```bash
cd frontend
npm install
npm run dev
```
Frontend runs on `http://localhost:5173`. For production preview:
```bash
npm run build
npm run preview
```

## 12. Database Seeding Instructions
```bash
cd backend
npm run seed
```
Seeds 3 hubs (`Ahmedabad Central Hub`, `Surat Distribution Hub`, and non-operational `Vadodara Regional Hub`), 1 customer account, and 1 agent account idempotently.

## 13. Development Login Account Configuration
Configure `SEED_CUSTOMER_EMAIL`, `SEED_CUSTOMER_PASSWORD`, `SEED_AGENT_EMAIL`, and `SEED_AGENT_PASSWORD` inside `backend/.env` before running `npm run seed`. Never commit `.env` files.

## 14. REST API Endpoint Table

| Method | Endpoint | Access | Description |
|---|---|---|---|
| POST | `/api/v1/auth/register` | Public | Register a new customer (`role` forced to `customer`) |
| POST | `/api/v1/auth/login` | Public | Authenticate user and return 1-hour JWT |
| GET | `/api/v1/hubs` | Public | Fetch all hubs (cached 60s with `X-Cache` header) |
| PATCH | `/api/v1/hubs/:id` | Agent | Toggle hub `isOperational` and invalidate cache |
| POST | `/api/v1/parcels` | Customer | Book parcel, compute charge server-side, emit event |
| GET | `/api/v1/parcels/my` | Customer | Retrieve authenticated customer's parcels (newest first) |
| PATCH | `/api/v1/parcels/:id/cancel` | Owner only | Atomically cancel own `booked` parcel |
| PATCH | `/api/v1/parcels/:id/status` | Agent | Atomically advance parcel status forward |

## 15. Charge Calculation Formula
- `Base charge = ₹50 + ₹20 × weightKg`
- `Express service = Base charge × 1.5`
- Final amount is rounded with `Math.round()`.
- Example: 2 kg Express = `Math.round((50 + 20 × 2) × 1.5) = ₹135`.
- Calculated live in `BookParcelPage` during render and independently recalculated on the backend.

## 16. MongoDB Schema Explanation
- **Customer (`Customer`)**: `name`, `email` (unique, lowercase), `password` (`select: false`, `toJSON` stripped), `phone`, `role` (`customer`, `agent`, `admin`), `timestamps: true`.
- **Hub (`Hub`)**: `name`, `city`, `pincode` (regex `/^\d{6}$/`), `isOperational` (Boolean), `timestamps: true`.
- **Parcel (`Parcel`)**: `trackingId` (unique), `customerId` (ref `Customer`), `originHubId` (ref `Hub`), `destinationCity`, `weightKg` (`0.1`–`30`), `serviceType` (`standard`/`express`), `charge`, `status`, `timestamps: true`, compound index `{ customerId: 1, createdAt: -1 }`.

## 17. Authentication and Middleware Explanation
1. `requestLogger`: Logs `[METHOD] [PATH] [STATUS] [RESPONSE-TIME ms]` using `res.on("finish")`.
2. `cors` & `express.json()`: Enables frontend origins and JSON body parsing.
3. `authGuard`: Verifies `Bearer <token>` JWT and attaches `req.user = { id, role }`.
4. `authorize(...roles)`: Enforces role-based access (`403` if unauthorized; `admin` does not inherit `agent` or `customer` access).
5. `validateParcel`: Validates booking inputs before hitting MongoDB.
6. `notFound` & `errorHandler`: Returns structured `404`, `400`, `409`, and `500` JSON responses without leaking stack traces.

## 18. Richardson Maturity Model Level 2 Explanation
This API reaches **Richardson Maturity Model Level 2** because it uses resource-oriented URLs (`/api/v1/parcels`, `/api/v1/hubs`), appropriate HTTP methods (`GET`, `POST`, `PATCH`), and meaningful HTTP status codes (`200`, `201`, `400`, `401`, `403`, `404`, `409`). It does not reach Level 3 because it does not include HATEOAS hypermedia links in responses.

## 19. Lazy-Loading Implementation
`AgentPanel` is loaded dynamically in `frontend/src/App.jsx` using `React.lazy(() => import("./pages/AgentPanel"))` wrapped in `<Suspense fallback={<div className="loading-box">Loading agent tools…</div>}>`.

## 20. Before-and-After Bundle-Size Measurement Table
Measured using `npm run build` (`vite build`) in `frontend/`:

| Build configuration | Main JS bundle size |
|---|---|
| Before lazy loading | 184.06 kB (gzip: 58.48 kB) |
| After lazy loading | 181.13 kB (gzip: 58.20 kB) |

- Separate `AgentPanel` chunk generated: `dist/assets/AgentPanel-Cn04iQZT.js` (`4.28 kB`, `gzip: 1.52 kB`).
- Difference: Main bundle reduced by `2.93 kB` (`0.28 kB` gzipped). The difference is small because `AgentPanel` is lightweight, while still isolating agent-only code from customer page loads.
- Build logs saved in `evidence/build-before.txt` and `evidence/build-after.txt`.

## 21. Cache Implementation
`backend/config/cache.js` exports a shared `NodeCache({ stdTTL: 60 })` instance. `GET /api/v1/hubs` checks key `"hubs:all"`, returning `X-Cache: HIT` when present or querying MongoDB, caching the result (including empty arrays), and returning `X-Cache: MISS`. `PATCH /api/v1/hubs/:id` deletes `"hubs:all"` via `cache.del("hubs:all")`.

## 22. Cache Response-Time Measurement Table (Three MISS and Three HIT)
Postman GUI measurements are **pending manual capture** (run the `Cache Testing` folder in `postman/SwiftParcel.postman_collection.json` 3 times and fill in the table below):

| Trial | MISS response time (ms) | HIT response time (ms) |
|---|---|---|
| 1 | Pending (Postman) | Pending (Postman) |
| 2 | Pending (Postman) | Pending (Postman) |
| 3 | Pending (Postman) | Pending (Postman) |
| Average | Pending (Postman) | Pending (Postman) |

*(Note: During automated Node `fetch` verification on localhost, observed timings were Trial 1: 9.91 ms MISS / 14.58 ms HIT; Trial 2: 12.58 ms MISS / 13.11 ms HIT; Trial 3: 13.94 ms MISS / 13.16 ms HIT — local loopback jitter on a small 3-document collection can make individual local HIT/MISS differences negligible.)*

## 23. EventEmitter Implementation
`backend/events/parcelEvents.js` exports a single shared instance of `class ParcelEvents extends EventEmitter {}`. `backend/listeners/notificationListener.js` is required once in `server.js` and listens for `"parcel-booked"` to simulate a 2-second async notification without blocking the HTTP response.

## 24. Actual Notification Console-Log Evidence
Captured from `backend/server.js` stdout during live booking test:
```text
[NOTIFY] start | trackingId=SP-MXEFL5AK-47DB38 | destination=Rajkot | email=testuser_1796718133885@swiftparcel.com | time=2026-12-08T08:22:14.542Z
[POST] [/api/v1/parcels] [201] [4.30 ms]
[NOTIFY] done | trackingId=SP-MXEFL5AK-47DB38 | time=2026-12-08T08:22:16.545Z
```
`[POST] [/api/v1/parcels] [201] [4.30 ms]` completed immediately, while `[NOTIFY] done` finished ~2.00 seconds later.

## 25. Scaling Analysis
If SwiftParcel runs three backend instances behind a load balancer, each instance has its own `node-cache`, so cached hub data can become inconsistent across instances. Replace `node-cache` with a shared Redis cache so all instances read and invalidate the same key. Similarly, the in-process `EventEmitter` only works inside a single Node.js process, and pending notifications can be lost if that instance crashes. Replace it with a durable message queue such as RabbitMQ or Redis-backed BullMQ so backend instances remain stateless and scale independently.

## 26. Postman Testing Instructions
See [docs/TESTING.md](file:///d:/abcdef/docs/TESTING.md) and import `postman/SwiftParcel.postman_collection.json` + `postman/SwiftParcel.postman_environment.json`.

## 27. Known Limitations
- Automated browser UI screenshots and Postman GUI response-time screenshots require manual capture on the local desktop environment (instructions in `docs/TESTING.md`).

## 28. Examination Submission Checklist
See [docs/SUBMISSION_CHECKLIST.md](file:///d:/abcdef/docs/SUBMISSION_CHECKLIST.md).
