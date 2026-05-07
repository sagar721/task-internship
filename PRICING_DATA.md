# Pricing Data Methodology & Assumptions

The logic in SpendLens relies on a deterministic model populated by public pricing data. Because AI pricing is volatile and enterprise tiers are obscured, we rely on the following structural assumptions.

## Data Sources (As of May 2026)
*   **Anthropic:** claude.ai/pricing
*   **OpenAI:** openai.com/pricing
*   **GitHub:** github.com/features/copilot/pricing
*   **Cursor:** cursor.sh/pricing
*   **Codeium (Windsurf):** codeium.com/windsurf
*   **Google:** gemini.google.com

## Key Assumptions

### 1. The API Equivalency Model
It is difficult to compare per-seat subscription costs to pure API spend without knowing token volume. We use a **$5/user/month** baseline to estimate "sporadic, light usage" of an API.
*   *Logic:* If a team is paying $20/mo for a ChatGPT seat, but their use case is "light research," we assume they could accomplish the same via the API for ~$5/mo. If their API spend significantly exceeds the cost of a subscription, we trigger a recommendation to switch to subscriptions to cap downside risk.

### 2. Minimum Seat Thresholds
Many SaaS companies force startups into "Team" tiers with 2 or 5 seat minimums. SpendLens aggressively hunts for this structural waste.
*   *Logic:* If a user inputs 1 seat of ChatGPT Team, they are actually paying $60/mo (due to the 2-seat minimum), not $30. The engine calculates the actual burden and recommends a downgrade to Individual/Plus tiers.

### 3. Redundancy Capability Mapping
We map tools against discrete capability vectors: `[Code Generation, Agentic IDE, Chat/Search, Long-Context Analysis]`.
*   If a user has Cursor (Code Gen + Agentic IDE) and GitHub Copilot (Code Gen), Copilot is marked as redundant.
*   If a user has Claude 3.5 Sonnet (Superior Code Gen + Chat) and ChatGPT-4o (Chat), ChatGPT is marked as redundant *specifically if* the primary use case is coding.

*This data must be updated quarterly to maintain audit integrity.*
