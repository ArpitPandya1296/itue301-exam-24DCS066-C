# Cover Page

**CHARUSAT — Charotar University of Science and Technology**  
**CSPIT — Chandubhai S. Patel Institute of Technology**  

**Course:** ITUE301 – Advanced Web Development Frameworks  
**Examination:** Practical Examination – Set A  
**Project Title:** SwiftParcel Courier Booking & Tracking System  

- **Student Name:** `[Enter Student Name]`
- **Roll Number:** `[Enter Roll Number]`
- **Batch:** `[Enter Batch]`
- **Output PDF Filename:** `[RollNo]_SetA_Report.pdf`

---

## 1. Project Introduction

SwiftParcel is a full-stack courier booking and tracking web application built with React (Vite), Express.js, Node.js, and MongoDB (Mongoose). It replaces manual phone-and-spreadsheet workflows with role-based customer booking, live rate calculation, parcel tracking, agent status progression, in-memory hub caching, and asynchronous event-driven notifications.

## 2. Task 1: React Components, Routing and State

- Implemented `LoginPage`, `RegisterPage`, `BookParcelPage`, `MyParcelsPage`, and `AgentPanel`.
- Created reusable `NavBar` (using `Link`), `ParcelCard` (presentational with status color map, conditional `EXPRESS` badge, conditional `Cancel` button), and `ProtectedRoute`.
- Managed global auth state (`customer`, `token`, `role`) in `AuthContext` backed by `localStorage` with JWT expiry validation.
- Derived live charge estimates during render: `Math.round((50 + 20 * weightKg) * (express ? 1.5 : 1))`.

*(Insert Screenshot: `evidence/screenshots/01-my-parcels.png`)*

## 3. Task 2: API Consumption and Lazy Loading

- Centralized API calls in `frontend/src/services/api.js` using `VITE_API_URL`.
- `MyParcelsPage` fetches parcels in `useEffect`, handles `401` by logging out, filters parcels client-side via `.filter()`, and updates cancelled parcels via `.map()` without reloading.
- `AgentPanel` is lazy-loaded via `React.lazy` and `Suspense` with fallback `Loading agent tools…`.

*(Insert Screenshots: `04-agent-chunk-build.png` and `05-agent-network-slow3g.png`)*

## 4. Task 3: Express REST API and Middleware

- Implemented all 8 mandatory REST endpoints under `/api/v1` reaching Richardson Maturity Model Level 2.
- Configured middleware pipeline: `requestLogger` (`res.on('finish')`), `cors`, `express.json()`, `authGuard` (1h JWT), `authorize(...roles)`, `validateParcel`, `notFound` (404), and `errorHandler`.

*(Insert Screenshots: `02-booking-201.png` and `03-validation-error.png`)*

## 5. Task 4: MongoDB Schemas and Validation

- Created `Customer`, `Hub`, and `Parcel` schemas with explicit collection names, `timestamps: true`, pincode regex `/^\d{6}$/`, weight bounds `0.1–30 kg`, and compound index `{ customerId: 1, createdAt: -1 }`.
- Enforced server-side charge calculation, owner-only atomic cancellation, and forward-only atomic agent status transitions.

*(Insert Screenshot: `09-mongodb-parcel.png`)*

## 6. Task 5: Caching and Asynchronous Processing

- Implemented `node-cache` (`stdTTL: 60`) for `GET /api/v1/hubs` with `X-Cache: HIT/MISS` headers and cache invalidation on `PATCH /api/v1/hubs/:id`.
- Implemented custom `ParcelEvents` (`EventEmitter`) and non-blocking 2-second simulated notification listener.

*(Insert Screenshots: `06-cache-miss.png`, `07-cache-hit.png`, and `08-notification-logs.png`)*

## 7. Performance Measurement Tables

### Bundle Size (Measured via `npm run build`)

| Build Configuration | Main JS Bundle Size | AgentPanel Chunk |
|---|---|---|
| Before lazy loading | 184.06 kB (gzip: 58.48 kB) | — |
| After lazy loading | 181.13 kB (gzip: 58.20 kB) | 4.28 kB (gzip: 1.52 kB) |

### Cache Response Times (Postman — Pending Manual Capture)

| Trial | MISS Response Time (ms) | HIT Response Time (ms) |
|---|---|---|
| 1 | Pending | Pending |
| 2 | Pending | Pending |
| 3 | Pending | Pending |
| Average | Pending | Pending |

## 8. Conclusion

All five examination tasks were implemented, verified against MongoDB and Express APIs, and documented with scaling analysis for multi-instance production deployments using Redis and a durable message queue.
