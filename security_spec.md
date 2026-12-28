# PowerReady Ethiopia — Security Specification

## Data Invariants
1. All user and business records live strictly beneath `/users/{uid}` and are accessible only when `request.auth != null && request.auth.uid == uid`.
2. Passwords and password hashes are never stored in Firestore or `localStorage`.
3. Every subcollection document (`outages`, `equipment`, `financialEstimates`, `continuityPlans`, `savedScenarios`) belongs to an existing parent business document under `/users/{uid}/businesses/{businessId}`.
4. Document IDs match `^[a-zA-Z0-9_\-]+$` and are bounded to 128 characters.
5. Client payloads cannot inject `ownerUid`, `role`, `isAdmin`, or arbitrary shadow keys (`hasOnly` enforced on create and `affectedKeys().hasOnly()` on update).
6. Immutable fields (`uid`, `createdAt`) cannot be modified after creation.
7. Timestamps (`createdAt`, `updatedAt`) are verified against `request.time`.
8. String lengths, numeric ranges (percentages 0–100, operating hours 1–24, durations > 0, non-negative ETB values), and bounded arrays (`affectedActivities <= 20`, `checklistItems <= 50`, `completedItems <= 50`) are validated on both client and server rules.
9. Public reads and cross-user reads/writes are completely denied by default.
10. Demo mode data lives strictly in memory / session storage and never writes to Firestore.

## Dirty Dozen Adversarial Payloads (Expected: PERMISSION_DENIED)
1. Unauthenticated read of `/users/userA/businesses/biz1`.
2. Cross-user read: `userB` attempting to read `/users/userA/businesses/biz1/outages/o1`.
3. Cross-user write: `userB` creating equipment under `/users/userA/businesses/biz1/equipment/e1`.
4. Shadow field injection on user profile: adding `isAdmin: true` on `POST /users/userA`.
5. Password storage attempt: adding `password: "secret123"` on user profile create/update.
6. Ownership spoofing: creating a profile at `/users/userA` with `uid: "userB"`.
7. Resource poisoning: creating an outage document with a 1,500-character document ID.
8. Type poisoning: updating `operatingHoursPerDay` on a business profile to `"twelve"` or `99`.
9. Out-of-range percentage: creating a financial estimate with `affectedOperationsPercent: 150`.
10. Unbounded array: creating a continuity plan with 60 `checklistItems`.
11. Timestamp forgery: creating a business profile with `createdAt` set to a past client date instead of `request.time`.
12. Immutable field overwrite: updating `createdAt` on an existing outage record.
