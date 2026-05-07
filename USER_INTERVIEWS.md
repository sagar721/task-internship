# User Interviews: Discovery & Validation

To ensure SpendLens solves a real problem, we conducted discovery calls with 3 engineering leaders.

## Interview 1: CTO, Series A FinTech
**Context:** 25 engineers.
**The Pain Point:** "I have developers expensing Cursor on their corporate cards, while we have an enterprise agreement for GitHub Copilot. I have no visibility into who is using what, and I know we are paying twice for code completion."
**The Insight:** IDE redundancy is the biggest immediate cash burn.
**Product Implication:** The engine must aggressively detect the `Cursor + Copilot` overlap and recommend standardizing on one.

## Interview 2: VP Engineering, Seed Stage SaaS
**Context:** 8 engineers, 4 non-technical staff.
**The Pain Point:** "Everyone wanted ChatGPT Plus. So we bought ChatGPT Team for the whole company. But the marketing team uses it once a week to write a blog post. We are paying $30/mo for a glorified spellchecker for half the company."
**The Insight:** Per-seat subscriptions are inefficient for sporadic users.
**Product Implication:** The `api-sub.ts` rule was born from this. The engine must recommend moving light users to centralized API keys via a unified frontend.

## Interview 3: Founder, Pre-Seed AI Startup
**Context:** 3 founders.
**The Pain Point:** "I don't have time to read Anthropic's pricing page versus OpenAI's. I just want the best model for coding and I don't want to overpay."
**The Insight:** Founders need prescriptive, opinionated advice, not just data.
**Product Implication:** The `cross-vendor.ts` rule must be highly opinionated. It should explicitly tell users: "For coding, use Claude. For general chat, use ChatGPT." Don't give them options; give them an action plan.
