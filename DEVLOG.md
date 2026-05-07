# SpendLens Devlog: The 7-Day Sprint

Building a product isn't a straight line. Here is the unvarnished timeline of how SpendLens went from a blank terminal to a launch-ready MVP.

## Day 1: The "Why" and the Skeleton
**Goal:** Define the problem and set up the repo.
*   **Action:** Bootstrapped Next.js 16. Installed shadcn/ui. 
*   **Pivot:** Initially thought about letting users connect their credit cards via Plaid to scan for AI charges. Realized Plaid integration would take 4 days and cause massive conversion drop-off due to security concerns.
*   **Decision:** Switched to a manual, low-friction input form. Users just select what they use.

## Day 2: The Data Layer
**Goal:** Build the pricing source of truth.
*   **Action:** Created `src/data/pricing.ts`. Manually researched the pricing pages for Claude, ChatGPT, Cursor, GitHub Copilot, etc.
*   **Learning:** Enterprise pricing is notoriously opaque. Decided to build the engine around Pro/Team tiers and only estimate Enterprise savings when structurally obvious (e.g. suggesting downgrades).

## Day 3: The Audit Engine (The Hard Part)
**Goal:** Write the logic that finds the money.
*   **Action:** Built the rules directory (`redundancy.ts`, `plan-fit.ts`, etc.).
*   **Mistake:** My first iteration of `redundancy.ts` just said "If you have 2 tools, drop 1." This was stupid. Some teams genuinely need Claude for writing and Cursor for coding.
*   **Fix:** Added a `primaryUseCase` flag to the user context. The engine now conditionally filters redundancies based on what the team *actually* does.

## Day 4: State & Form UX
**Goal:** Make data entry smooth.
*   **Action:** Implemented Zustand. Built the `ToolForm.tsx` component.
*   **Frustration:** I burned 4 hours fighting Zustand hydration mismatches before realizing the client-side `typeof window !== 'undefined'` check was missing. Incredibly annoying, but fixed it.
*   **UX Focus:** Added the ability to dynamically add/remove tools. The form needs to feel fast, not like a tax document.

## Day 5: The "Aha!" Moment (Results UI)
**Goal:** Build the results dashboard.
*   **Action:** Created the `AuditResult` component. 
*   **Design Insight:** Savings need to look *massive*. Used large typography for the "$X/yr saved" metric. Used standard shadcn cards for the recommendations, but added a `reasoning` field to the engine output so the recommendations sound like they came from a McKinsey consultant, not a regex script.

## Day 6: Testing & Defensibility
**Goal:** Ensure the math doesn't make us look dumb.
*   **Action:** Installed Vitest. Wrote core logic tests for the engine.
*   **Bug caught:** The engine was previously suggesting downgrading from paid tiers to free tiers, ignoring that paid tiers offer higher rate limits. Fixed the `plan-fit` logic to only suggest cheaper *paid* alternatives or structurally sound downgrades.

## Day 7: Polish & Product Marketing
**Goal:** Make it feel like a YC company.
*   **Action:** Rewrote all copy to be punchier. Added the Open Graph route for social sharing. Wrote the GTM and Economics documentation. Ready for launch.
