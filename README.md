# PowerReady Ethiopia

**When Power Fails, Your Business Shouldn't.**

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

