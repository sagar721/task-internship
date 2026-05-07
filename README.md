# SpendLens 🔍

**See exactly where your startup's AI budget is bleeding.**

SpendLens is a deterministic, fast, client-side AI spend audit engine. It ingests your current AI tool stack (Cursor, Claude, ChatGPT, Windsurf, APIs) and instantly calculates financial redundancies, identifies mis-sized plans, and recommends cheaper cross-vendor alternatives.

*Built for the Credex MVP Challenge.*

## Why Build This?

The generative AI market is fragmented and moving fast. Startups are systematically overpaying for AI tooling because of:
1. **Tool Overlap:** Developers expensing both GitHub Copilot and Cursor.
2. **Shadow IT:** Teams paying for Claude Team subscriptions while developers quietly rack up Anthropic API bills.
3. **Enterprise Bloat:** Startups paying $30/mo/seat for features they don't use.

SpendLens solves this by acting as an automated CFO.

## Architecture

SpendLens is built for speed and privacy. The core audit engine runs **entirely client-side**. 

- **Framework:** Next.js 16 (App Router)
- **State Management:** Zustand (for multi-step form persistence)
- **Styling:** Tailwind CSS + shadcn/ui
- **Testing:** Vitest (testing the deterministic rule engine)

See [ARCHITECTURE.md](./ARCHITECTURE.md) for a deep dive into the engineering tradeoffs.

## The Rule Engine

The audit logic is deterministic, not LLM-generated. We don't hallucinate savings. The engine applies four layers of checks:
1. **Redundancy (`redundancy.ts`):** Detects directly overlapping tools (e.g., paying for two AI IDEs).
2. **Cross-Vendor (`cross-vendor.ts`):** Identifies superior, cheaper alternatives based on your primary use case.
3. **Plan-Fit (`plan-fit.ts`):** Downgrades users who are overpaying for Enterprise/Team tiers without meeting the seat requirements.
4. **API vs. Subscription (`api-sub.ts`):** Recommends switching from expensive per-seat licenses to centralized API keys for sporadic users.

## Getting Started

```bash
# Clone the repo
git clone https://github.com/yourusername/spendlens.git
cd spendlens

# Install dependencies
npm install

# Run the dev server
npm run dev

# Run the test suite
npm run test
```

## Economics & Go-to-Market

How does a free tool make money? Read [ECONOMICS.md](./ECONOMICS.md) and [GTM.md](./GTM.md) to see how SpendLens acts as a high-intent lead generation engine for B2B procurement platforms.
# task-internship
# task-internship
