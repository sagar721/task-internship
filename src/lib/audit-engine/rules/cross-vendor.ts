import { AuditInput, AuditRecommendation } from '../../../types';
import { PRICING_DATA } from '../../../data/pricing';

export function runCrossVendorRule(input: AuditInput): AuditRecommendation[] {
  const recommendations: AuditRecommendation[] = [];

  for (const toolInput of input.tools) {
    if (toolInput.planId.includes('api_direct')) continue;

    const currentCost = toolInput.monthlySpend;

    if (input.primaryUseCase === 'coding') {
      // If using ChatGPT Team ($30) for coding, Claude Pro ($20) or Cursor Pro ($20) is better
      if (toolInput.tool === 'chatgpt' && toolInput.planId === 'chatgpt_team') {
        const claudePro = PRICING_DATA.find(p => p.planId === 'claude_pro');
        if (claudePro) {
          const recCost = claudePro.pricePerSeatMonthly * toolInput.seats;
          recommendations.push({
            toolId: 'chatgpt',
            action: 'switch',
            recommendedPlanId: 'claude_pro',
            recommendedToolId: 'claude',
            monthlySavings: currentCost - recCost,
            reasoning: `Vendor Optimization: For software engineering workloads, Claude 3.5 Sonnet (via Claude Pro) delivers superior code generation capabilities compared to ChatGPT Team, while reducing per-seat expenditure by 33%.`,
            type: 'cross-vendor',
          });
        }
      }

      // Windsurf Pro vs Cursor Hobby
      if (toolInput.tool === 'windsurf' && toolInput.planId === 'windsurf_pro' && input.teamSize < 3) {
        recommendations.push({
          toolId: 'windsurf',
          action: 'switch',
          recommendedPlanId: 'cursor_hobby',
          recommendedToolId: 'cursor',
          monthlySavings: currentCost,
          reasoning: `Vendor Optimization: For micro-teams (<3 developers), Cursor's free Hobby tier provides sufficient baseline agentic coding capabilities compared to a paid Windsurf Pro license, allowing you to reallocate budget.`,
          type: 'cross-vendor',
        });
      }
    }

    if (input.primaryUseCase === 'writing' || input.primaryUseCase === 'research') {
      // Switch from ChatGPT Team to Claude Pro for small writing teams
      if (toolInput.tool === 'chatgpt' && toolInput.planId === 'chatgpt_team') {
        const claudePro = PRICING_DATA.find(p => p.planId === 'claude_pro');
        if (claudePro && input.teamSize < 5) {
           const recCost = claudePro.pricePerSeatMonthly * toolInput.seats;
           if (currentCost > recCost) {
             recommendations.push({
               toolId: 'chatgpt',
               action: 'switch',
               recommendedPlanId: 'claude_pro',
               recommendedToolId: 'claude',
               monthlySavings: currentCost - recCost,
               reasoning: `Vendor Optimization: Anthropic's Claude Pro offers equivalent or superior long-context analysis and writing capabilities for less than an OpenAI Team license, representing a straightforward arbitrage opportunity for small teams.`,
               type: 'cross-vendor',
             });
           }
        }
      }
    }
  }

  return recommendations;
}
