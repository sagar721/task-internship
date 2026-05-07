# Architecture & Engineering Tradeoffs

As an early-stage startup, every architectural decision is a tradeoff between speed of shipping, user experience, and long-term maintainability. Here is the technical rationale behind SpendLens.

## 1. Client-Side Deterministic Engine vs. Server-Side LLM Agent

**The Decision:** The core of SpendLens—the audit engine—is written in pure TypeScript and runs entirely on the client-side browser (`src/lib/audit-engine/`). 

**Why not use an LLM?**
*   **Latency:** An LLM call to process a stack takes 3-5 seconds. Our client-side engine takes <10ms. Instant feedback drives higher conversion.
*   **Defensibility:** CFOs don't trust "AI math" because LLMs notoriously hallucinate numbers. A deterministic rule engine guarantees that 1 + 1 always equals 2. Every recommendation is backed by a hard-coded pricing array (`src/data/pricing.ts`).
*   **Cost:** Running this for 10,000 users costs $0 in compute.

## 2. Zustand for State Management

**The Decision:** We use Zustand (`src/lib/store.ts`) instead of React Context or URL state.

**The Tradeoff:** URL state (e.g., `?tools=cursor,claude`) is great for shareability, but our tool payloads are complex (seats, spend, use case). Passing this via URL gets messy fast. React Context causes unnecessary re-renders. Zustand provides a simple, unopinionated global store that easily persists across the multi-step audit form. 

**MVP Tradeoff Reality:** We intentionally chose `localStorage` over Supabase or a Postgres database for this MVP. Our primary hypothesis risk was *"Is the financial logic valuable to CFOs?"* not *"Can we build a CRUD backend?"* Validating the engine purely on the client side allowed us to ship 3 days faster and iterate on the math without dealing with database migrations. 

*Future V2 update:* We will introduce OAuth (Google Workspace/AWS integration) and Supabase to store completed audits with a UUID, transitioning from ephemeral local state to persistent, shareable links.

## 3. Next.js App Router

**The Decision:** Next.js 16 with the App Router.

**Why?** 
While a React SPA (Vite) would technically work for a client-side heavy app, Next.js gives us the foundation for SEO and dynamic Open Graph (OG) image generation (`/api/og`). When a user shares their audit result on LinkedIn ("I just saved $4,000/yr on AI tools"), we need a server route to dynamically generate an image showing that specific number. The App Router handles this elegantly.

## 4. Testing Strategy

We rely on Vitest strictly for testing the pure functions within the audit engine. 
UI testing (Cypress/Playwright) was omitted for this MVP phase to optimize for velocity. The critical path is ensuring the math is right; if a button is misaligned, the user survives, but if we hallucinate $10,000 in savings, trust is destroyed.
