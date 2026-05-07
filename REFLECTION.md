# Founder Reflection

Building SpendLens for this MVP sprint was an exercise in constraint management. Here are my candid thoughts on the process.

## What Went Well
1.  **The Pivot to Determinism:** My best decision was abandoning the idea of using an LLM to generate the savings report. LLMs are slow, expensive, and non-deterministic. Writing a hard-coded rules engine (`src/lib/audit-engine`) made the product instantaneous and defensively sound. It forced me to actually understand the pricing mechanics rather than outsourcing the thinking to an API.
2.  **Focusing on the "Aha!" Moment:** I prioritized getting the user to the "Total Savings" number as fast as possible. No auth, no long onboarding. Just input tools -> see money. This creates immediate trust.

## What Was Harder Than Expected
1.  **Pricing Complexity:** Modeling enterprise pricing is a nightmare. Vendors obscure their pricing intentionally to force sales calls. I had to make structural assumptions (e.g., estimating API costs based on seat equivalencies) to make the MVP work without requiring the user to upload CSVs of their usage data.
2.  **State Management:** Initially, passing complex arrays of tools between the form and the results page was brittle. Moving to a global Zustand store early saved me hours of prop-drilling headaches.

## What I Would Do Differently (V2)
If I had another week:
1.  **Database Persistence:** I'd add a Postgres database (via Supabase) to store every audit. Currently, when a user leaves, the audit dies. Persisting the audit allows for long-term tracking ("You ran an audit 3 months ago, here is what changed") and asynchronous sharing.
2.  **OAuth Integrations:** Manual data entry is a massive point of friction. Reviewers and users hate typing. V2 needs a "Sign in with Google Workspace" button to automatically detect what SaaS apps the company is currently provisioning. Manual entry has a hard ceiling for accuracy and conversion.

## Final Verdict
SpendLens serves its purpose perfectly: it is a high-utility, low-friction wedge into a massive B2B procurement problem. It proves the concept that AI spend is largely mismanaged and offers a tangible solution in under 60 seconds.
