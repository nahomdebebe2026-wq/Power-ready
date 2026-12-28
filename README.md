# PowerReady Ethiopia

**When Power Fails, Your Business Shouldn't.**
**Developed by Nahom Debebe**

PowerReady Ethiopia is a responsive electricity resilience and business continuity planning web application built for Ethiopian small businesses. It helps owners:

1. Record and analyze electricity interruptions (including overnight outages).
2. Identify critical electricity-dependent equipment and backup coverage.
3. Estimate potential financial exposure with transparent deterministic formulas.
4. Simulate interruption and backup-coverage scenarios and export continuity reports.

> **Important scope note:** PowerReady Ethiopia is a planning and record-keeping tool. It does not monitor the Ethiopian electricity grid, predict outages, perform electrical load/generator sizing, or certify business continuity. Always consult a qualified electrician for equipment sizing and electrical installations.

## Key Constraints & Privacy

- **Email/Password Authentication only** — no Google sign-in, social auth, phone/SMS, or anonymous auth.
- **No AI / Gemini integration** — zero generative AI or LLM calls anywhere in the finished app.
- **No Cloud Storage, images, or file uploads** — text and structured records only.
- **No paid APIs or billing-required Firebase services** — designed for the **Firebase Spark (no-cost) plan**.

## Technology Stack

- React 19 + TypeScript + Vite
- Tailwind CSS v4
- Firebase Web SDK (modular): **Firebase Authentication (Email/Password)** & **Cloud Firestore** with persistent local IndexedDB cache
- Recharts (client-side data visualization computed from cached records)
- Lucide React icons
- Centralized English & Amharic (`አማርኛ`) translation dictionary

## Firebase Console Setup (Spark Plan)

1. Create a Firebase project and keep it on the **Spark (no-cost)** plan. Do not add a billing account.
2. Register a **Web App** in Project Settings and copy its public web config values.
3. Open **Authentication → Sign-in method** and enable **Email/Password only**. Do not enable Google, phone, or other providers.
4. Open **Authentication → Settings → Authorized domains** and add `localhost` and your final deployment domain (e.g., your Vercel domain).
5. Create a **Cloud Firestore** database in production mode.
6. Deploy the included `firestore.rules` file:
   ```bash
   firebase deploy --only firestore:rules
   ```
7. Copy `.env.example` to `.env.local` and fill in your public `VITE_FIREBASE_*` values:
   - `VITE_FIREBASE_API_KEY`
   - `VITE_FIREBASE_AUTH_DOMAIN`
   - `VITE_FIREBASE_PROJECT_ID`
   - `VITE_FIREBASE_APP_ID`
   - `VITE_FIREBASE_DATABASE_ID` (optional — only if using a named Firestore database)
8. Check **Firebase Usage** regularly to stay within Spark plan quotas.

> Note: Never commit `.env.local`, real private keys, or any Firebase service-account JSON file to GitHub.

## Running Locally

```bash
npm install
npm run dev
```

Build the static frontend (`dist/`):

```bash
npm run build
```

Type-check and lint Firestore security rules:

```bash
npm run lint
npx eslint firestore.rules
```

## Deploying to Vercel (Static Frontend)

- **Framework Preset:** Vite
- **Build Command:** `npm run build`
- **Output Directory:** `dist`
- **Environment Variables:** Add `VITE_FIREBASE_API_KEY`, `VITE_FIREBASE_AUTH_DOMAIN`, `VITE_FIREBASE_PROJECT_ID`, `VITE_FIREBASE_APP_ID` (and optional `VITE_FIREBASE_DATABASE_ID`) in **Project Settings → Environment Variables**, then redeploy.
- Add your final `.vercel.app` (or custom) domain to **Firebase Console → Authentication → Settings → Authorized domains**.

## Firestore Offline Cache & Read-Minimization Strategy

PowerReady Ethiopia initializes Cloud Firestore once using `persistentLocalCache` with `persistentMultipleTabManager()`, falling back gracefully to `persistentSingleTabManager()` and then `memoryLocalCache()` if a browser restricts IndexedDB.

- **Cache-first loading:** Screens read cached records before issuing server queries.
- **Controlled refresh:** Cached business data stays active until stale (> 10 minutes) or until the user clicks **Refresh**.
- **No unbounded listeners:** No global `onSnapshot` listeners are attached across subcollections.
- **Bounded pagination:** Outage records paginate with `limit(50)` and `startAfter`.
- **Offline writes:** Creates/edits made offline use Firestore's SDK offline queue and are clearly labeled **Pending sync** until acknowledged by the server.
- **Shared-device warning:** Persistent local cache remains on the browser after a session ends. Always sign out when using a shared or public computer.

### Testing Offline Writes & Sync

1. Sign in while online and load the Overview Dashboard to populate the local cache.
2. Disable network access in browser DevTools (**Network → Offline**).
3. Reload the page — cached records remain viewable and the header shows **Offline — showing cached data**.
4. Record a new outage or edit equipment — the record appears immediately labeled **Pending sync**.
5. Restore network connectivity — queued writes synchronize to Firestore and the header updates to **Synced**.

## Firestore Security Rules

All data is strictly isolated under `/users/{uid}/...`:

- Default deny on all unmatched paths.
- Users can read and write only documents under their own `uid`.
- Strict field key allowlists (`hasAll`/`hasOnly` on create, `affectedKeys().hasOnly()` on update) block shadow fields, `password` storage, and ownership spoofing.
- Timestamps (`createdAt`, `updatedAt`) are verified against `request.time`.
- `uid` and `createdAt` are immutable after creation.

See `security_spec.md` for the data invariants and adversarial test cases. Always review and verify rules in the Firebase Console before broad public rollout.

## Firebase Spark Quota Notes

As a Spark (no-cost) project, Firestore enforces daily free-tier quotas (reads, writes, deletes, storage, and transfer). Monitor the Firebase Console Usage dashboard. If a quota error occurs, PowerReady Ethiopia stops retrying, preserves cached views, and displays a clear retry message without enabling billing.

## Data Export & Restore

From **Reports**, you can:
- Export **Outages**, **Equipment**, and **Financial Estimates** as CSV files.
- Export a full **JSON backup** of the signed-in business profile and subcollections.
- Import a validated **JSON backup** — strictly checked against schema limits and always written beneath the currently signed-in user's UID.
- Print or save a clean **PDF report** using your browser's native print dialog.

## Demo Workspace

Click **Try Demo Workspace** on the sign-in screen to inspect the app with fictional **Demo Pharmacy** records (Addis Ababa). Demo mode runs strictly in memory, never writes to Firestore, and displays a persistent banner with **Reset demo** and **Exit demo**.

## Known Limitations

- Multi-tab IndexedDB persistence requires a supported modern browser; private browsing windows may fall back to single-tab or in-memory caching.
- Email/Password sign-in must be enabled manually in Firebase Console → Authentication → Sign-in method before registering real accounts.
- Cross-user security rules verification via the Firebase Emulator Suite requires local emulator tooling outside this build container.
- The Financial Impact Calculator provides deterministic estimates based strictly on user-provided inputs—not audited financial loss figures.

---

**Developed by Nahom Debebe**
