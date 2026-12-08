# SwiftParcel Examination Submission Checklist

- [x] **Task 1 (4 marks)**: React pages, `NavBar`, `ParcelCard`, `ProtectedRoute`, `AuthContext`, `BookParcelPage` live estimate.
- [x] **Task 2 (4 marks)**: API service, `MyParcelsPage` (loading/error/401/filter/cancel), `React.lazy` + `Suspense` for `AgentPanel`, `build-before.txt` and `build-after.txt` captured.
- [x] **Task 3 (4 marks)**: 8 REST endpoints, `requestLogger`, `authGuard`, `authorize`, `validateParcel`, `notFound`, `errorHandler`, Richardson Level 2 explanation.
- [x] **Task 4 (4 marks)**: `Customer`, `Hub`, `Parcel` schemas, exact collection names, compound index, seed script (3 hubs + customer + agent), atomic cancel/status updates.
- [x] **Task 5 (4 marks)**: `node-cache` (60s TTL, `X-Cache` HIT/MISS, invalidation), `ParcelEvents` `EventEmitter`, 2s async notification listener, scaling analysis.
- [x] **Postman**: `postman/SwiftParcel.postman_collection.json` and `postman/SwiftParcel.postman_environment.json` created (secrets empty).
- [x] **Automated API & DB Tests**: 41 assertions executed and passed (`evidence/test-results.md`).
- [ ] **Manual Screenshots**: Capture 9 screenshots into `evidence/screenshots/` (see `docs/TESTING.md`).
- [ ] **Postman Cache Table**: Record 3 MISS / 3 HIT times in Postman and update `README.md` and `docs/REPORT_TEMPLATE.md`.
- [ ] **PDF Report**: Fill student details & screenshots in `docs/REPORT_TEMPLATE.md` and export `[RollNo]_SetA_Report.pdf`.
- [ ] **GitHub Push**: Create public repo `itue301-exam-[roll-number]-[batch]` and push (verify `.env` is ignored).
