# SwiftParcel Viva Preparation Guide (ITUE301 Set A)

## 1. Viva Questions and Answers

1. **What is React?**
   React is a JavaScript library for building user interfaces using reusable components and a virtual DOM.
2. **What is Vite?**
   Vite is a fast frontend build tool and development server that uses native ES modules for instant hot-reload and Rollup for optimized production bundles.
3. **What is JSX?**
   JSX (JavaScript XML) is a syntax extension that lets us write HTML-like markup inside JavaScript files, which Vite/Babel compiles to `React.createElement` calls.
4. **What are props?**
   Props (properties) are read-only inputs passed from a parent component to a child component, such as `trackingId` and `onCancel` passed to `ParcelCard`.
5. **What is `useState`?**
   `useState` is a React Hook that lets a functional component store and update local state across re-renders.
6. **What is `useEffect`?**
   `useEffect` is a React Hook used for side effects such as fetching data from an API when a component mounts (e.g., loading parcels in `MyParcelsPage`).
7. **What is `useContext`?**
   `useContext` is a React Hook that subscribes to a React Context so any nested component can read shared data without prop drilling.
8. **What is `AuthContext`?**
   `AuthContext` is our global authentication provider in `frontend/src/context/AuthContext.jsx` that stores `customer`, `token`, and `role`, and exposes `login()` and `logout()`.
9. **What is a controlled component?**
   A form input whose value is controlled by React state (`value={...}` and `onChange={...}`), such as the inputs in `LoginPage` and `BookParcelPage`.
10. **What is a derived state value?**
    A value computed directly during render from existing state instead of storing a duplicate state variable—like `estimate` in `BookParcelPage` and `filteredParcels` in `MyParcelsPage`.
11. **What is React Router?**
    React Router (`react-router-dom`) is a client-side routing library that maps URL paths to React components without full-page browser reloads.
12. **What is `ProtectedRoute`?**
    A wrapper component that checks if a valid JWT token exists (and optionally checks `role === "agent"`) before rendering a route, redirecting unauthorized users via `<Navigate>`.
13. **What is `React.lazy`?**
    `React.lazy()` dynamically imports a component only when it is needed, splitting it into a separate JavaScript bundle chunk.
14. **What is `Suspense`?**
    `<Suspense>` wraps lazy-loaded components and displays a fallback UI (`Loading agent tools…`) while the chunk is downloading.
15. **What is code splitting?**
    Code splitting breaks a large JavaScript bundle into smaller chunks so users only download the code needed for the page they visit.
16. **What is a REST API?**
    A Representational State Transfer API uses standard HTTP methods (`GET`, `POST`, `PATCH`) and resource-oriented URLs (`/api/v1/parcels`) to exchange JSON data.
17. **What is Express?**
    Express.js is a minimal Node.js web framework used to define routes, middleware pipelines, and JSON API responses.
18. **What is middleware?**
    Middleware functions execute in sequence during the request-response cycle (`req, res, next`), handling logging, CORS, JSON parsing, authentication, validation, and errors.
19. **Why use `res.on('finish')` in `requestLogger`?**
    Because the final HTTP status code and total response time are only known after the route handler finishes sending the response.
20. **What is JWT?**
    JSON Web Token is a signed, compact token (`header.payload.signature`) used for stateless authentication. Ours stores `id` and `role` with a 1-hour (`1h`) expiry.
21. **Why use `bcrypt`?**
    `bcrypt` hashes passwords with a salt (10 rounds) so plaintext passwords are never stored in MongoDB, protecting user credentials even if the database is leaked.
22. **What is the difference between authentication and authorization?**
    Authentication (`authGuard`) verifies *who* the user is (valid JWT). Authorization (`authorize("agent")`) verifies *what* the user is allowed to do based on their role.
23. **What is MongoDB?**
    MongoDB is a NoSQL document database that stores data as flexible BSON/JSON-like documents inside collections.
24. **What is Mongoose?**
    Mongoose is an ODM (Object Data Modeling) library for Node.js that provides schemas, validation, type casting, and query helpers for MongoDB.
25. **What is a schema?**
    A Mongoose schema defines the structure, data types, default values, and validation rules for documents in a MongoDB collection.
26. **What is schema validation?**
    Rules defined in the schema (like `min: 0.1`, `max: 30` on `weightKg` or regex `/^\d{6}$/` on `pincode`) that Mongoose enforces before saving to MongoDB.
27. **What is `populate()`?**
    `populate("originHubId", "name city")` replaces a referenced ObjectId in a Parcel document with the matching Hub's `name` and `city` fields.
28. **What is a compound index?**
    An index on multiple fields—`{ customerId: 1, createdAt: -1 }`—that speeds up fetching a specific customer's parcels sorted newest-first.
29. **What is `node-cache`?**
    `node-cache` is an in-memory key-value cache for Node.js used to store frequently requested data (like `hubs:all`) and reduce database queries.
30. **What is TTL?**
    Time To Live (60 seconds in our app) is how long a cached entry stays valid before automatically expiring.
31. **What is cache invalidation?**
    Deleting stale cached data (`cache.del("hubs:all")`) when the underlying data changes (when an agent toggles a hub's operational status).
32. **What is `EventEmitter`?**
    A built-in Node.js class that implements the publish-subscribe pattern so parts of the app can emit named events (`parcel-booked`) and listeners can react asynchronously.
33. **What is asynchronous processing?**
    Running tasks like sending notifications in the background without making the HTTP client wait for them to finish.
34. **Why does the notification not block the API?**
    Because `parcelEvents.emit("parcel-booked", ...)` triggers an async listener with a 2-second `setTimeout` delay, while the controller immediately returns HTTP `201`.
35. **What is Richardson Maturity Model Level 2?**
    An API design level that uses resource-oriented URLs (Level 1) plus proper HTTP methods (`GET`, `POST`, `PATCH`) and meaningful HTTP status codes (`200`, `201`, `400`, `401`, `403`, `404`, `409`), without HATEOAS links (Level 3).
36. **What is stateless service design?**
    A design where the backend stores no session or cache state in local memory, allowing any server instance behind a load balancer to handle any request.
37. **Why use Redis when scaling?**
    In-memory `node-cache` is isolated to each Node process; a shared Redis server ensures all backend instances read and invalidate the same cached hub data.
38. **Why use a message queue (e.g., RabbitMQ or BullMQ) when scaling?**
    An in-process `EventEmitter` loses pending jobs if an instance crashes; a durable external queue persists notification jobs and distributes them across workers.
39. **How is parcel charge calculated?**
    `Base = 50 + 20 * weightKg`. If `serviceType === "express"`, multiply by `1.5`, then round with `Math.round()`. The backend always recalculates it independently.
40. **How are invalid status transitions prevented?**
    By checking `newIndex === currentIndex + 1` against `["booked", "in-transit", "out-for-delivery", "delivered"]` and using a conditional atomic `findOneAndUpdate` with the observed status.

---

## 2. Purpose of Major Project Files

- `backend/server.js`: Entry point; loads `.env`, registers the notification listener once, configures middleware order, connects to MongoDB, and starts Express on port 5000.
- `backend/config/db.js`: Connects Mongoose to `MONGO_URI`.
- `backend/config/cache.js`: Exports the shared `NodeCache` instance (`stdTTL: 60`).
- `backend/models/Customer.js`, `Hub.js`, `Parcel.js`: Mongoose schemas with explicit collection names (`Customer`, `Hub`, `Parcel`), validation, and indexes.
- `backend/controllers/*.js`: Business logic for auth, hubs (with caching), and parcels (booking, listing, cancelling, status updates).
- `backend/middleware/*.js`: Request logger, JWT `authGuard`, role-based `authorize`, `validateParcel`, `notFound`, and `errorHandler`.
- `backend/events/parcelEvents.js` & `backend/listeners/notificationListener.js`: Shared `EventEmitter` and 2-second simulated notification listener.
- `backend/scripts/seed.js`: Idempotent script to seed 3 hubs and development customer/agent accounts.
- `frontend/src/context/AuthContext.jsx`: Global auth state persisted in `localStorage` with JWT expiry checking.
- `frontend/src/services/api.js`: Centralized `fetch` wrapper using `VITE_API_URL`.
- `frontend/src/components/*.jsx`: `NavBar`, `ParcelCard`, and `ProtectedRoute`.
- `frontend/src/pages/*.jsx`: `LoginPage`, `RegisterPage`, `BookParcelPage`, `MyParcelsPage`, and lazy-loaded `AgentPanel`.
