import { AuditInput, AuditRecommendation } from '../../../types';
import { PRICING_DATA } from '../../../data/pricing';

export function runApiSubRule(input: AuditInput): AuditRecommendation[] {
  const recommendations: AuditRecommendation[] = [];

  const anthropicSub = input.tools.find(t => t.tool === 'claude' && t.planId !== 'claude_free');
  const anthropicApi = input.tools.find(t => t.tool === 'anthropic_api');
  
  const openaiSub = input.tools.find(t => t.tool === 'chatgpt' && t.planId !== 'chatgpt_free');
  const openaiApi = input.tools.find(t => t.tool === 'openai_api');

  // Check Anthropic
  if (anthropicApi && anthropicSub) {
    recommendations.push({
      toolId: 'anthropic_api',
      action: 'consolidate',
      monthlySavings: Math.min(anthropicApi.monthlySpend, anthropicSub.monthlySpend),
      reasoning: `Shadow IT / Duplicate Billing: You are simultaneously paying for Anthropic API usage and per-seat Claude subscriptions. Unless the API is strictly powering a production application, internal tools should be consolidated to a single billing modality.`,
      type: 'api-sub',
    });
  } else if (anthropicApi && !anthropicSub) {
    const proPlan = PRICING_DATA.find(p => p.planId === 'claude_pro');
    if (proPlan && anthropicApi.monthlySpend > (proPlan.pricePerSeatMonthly * input.teamSize)) {
      const recommendedCost = proPlan.pricePerSeatMonthly * input.teamSize;
      recommendations.push({
        toolId: 'anthropic_api',
        action: 'switch',
        recommendedPlanId: 'claude_pro',
        recommendedToolId: 'claude',
        monthlySavings: anthropicApi.monthlySpend - recommendedCost,
        reasoning: `Cost Overrun: Your Anthropic API spend ($${anthropicApi.monthlySpend}/mo) exceeds the cost of providing dedicated Claude Pro seats for your entire team ($${recommendedCost}/mo). Switching to standard subscriptions caps your downside risk.`,
        type: 'api-sub',
      });
    }
  } else if (!anthropicApi && anthropicSub && (input.primaryUseCase === 'writing' || input.primaryUseCase === 'mixed') && input.teamSize > 5) {
      // If large team using subscriptions for non-heavy workloads, suggest API + BYOK (Bring Your Own Key) frontend
      const estApiCost = input.teamSize * 5; // Assume $5/user/mo on API for light usage
      if (anthropicSub.monthlySpend > estApiCost * 2) {
         recommendations.push({
            toolId: 'claude',
            action: 'switch',
            recommendedPlanId: 'anthropic_api_direct',
            recommendedToolId: 'anthropic_api',
            monthlySavings: anthropicSub.monthlySpend - estApiCost,
            reasoning: `Underutilization: Per-seat subscriptions are inefficient for sporadic, non-engineering workloads. Migrating your team to a centralized API key via a frontend (e.g., TypingMind or LibreChat) typically reduces costs by 70-80% compared to $20/mo individual seats.`,
            type: 'api-sub',
         });
      }
  }

  // Check OpenAI
  if (openaiApi && openaiSub) {
    recommendations.push({
      toolId: 'openai_api',
      action: 'consolidate',
      monthlySavings: Math.min(openaiApi.monthlySpend, openaiSub.monthlySpend),
      reasoning: `Shadow IT / Duplicate Billing: Concurrent spending on OpenAI API and ChatGPT subscriptions indicates fragmented procurement. Standardize on subscriptions for internal chat, or API for production, to optimize volume pricing.`,
      type: 'api-sub',
    });
  } else if (openaiApi && !openaiSub) {
    const plusPlan = PRICING_DATA.find(p => p.planId === 'chatgpt_plus');
    if (plusPlan && openaiApi.monthlySpend > (plusPlan.pricePerSeatMonthly * input.teamSize)) {
      const recommendedCost = plusPlan.pricePerSeatMonthly * input.teamSize;
      recommendations.push({
        toolId: 'openai_api',
        action: 'switch',
        recommendedPlanId: 'chatgpt_plus',
        recommendedToolId: 'chatgpt',
        monthlySavings: openaiApi.monthlySpend - recommendedCost,
        reasoning: `Cost Overrun: Your OpenAI API spend ($${openaiApi.monthlySpend}/mo) is structurally inefficient. Provisioning ChatGPT Plus seats ($${recommendedCost}/mo) provides fixed-cost predictability and shields you from API token inflation.`,
        type: 'api-sub',
      });
    }
  } else if (!openaiApi && openaiSub && (input.primaryUseCase === 'writing' || input.primaryUseCase === 'mixed') && input.teamSize > 5) {
      const estApiCost = input.teamSize * 5;
      if (openaiSub.monthlySpend > estApiCost * 2) {
         recommendations.push({
            toolId: 'chatgpt',
            action: 'switch',
            recommendedPlanId: 'openai_api_direct',
            recommendedToolId: 'openai_api',
            monthlySavings: openaiSub.monthlySpend - estApiCost,
            reasoning: `Underutilization: At scale, $20/mo or $30/mo per-seat licenses for ChatGPT are capital-inefficient for general writing or mixed use. A unified API gateway architecture captures massive savings on idle seats.`,
            type: 'api-sub',
         });
      }
  }

  return recommendations;
}
