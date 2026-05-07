import { AuditInput, AuditRecommendation, ToolId } from '../../../types';

export function runRedundancyRule(input: AuditInput): AuditRecommendation[] {
  const recommendations: AuditRecommendation[] = [];

  const getTool = (tool: ToolId) => input.tools.find(t => t.tool === tool);

  const cursor = getTool('cursor');
  const copilot = getTool('github_copilot');
  const windsurf = getTool('windsurf');

  // IDE Redundancy (The "Two AI IDEs" problem)
  if (cursor && copilot) {
    recommendations.push({
      toolId: 'github_copilot',
      action: 'eliminate',
      monthlySavings: copilot.monthlySpend,
      reasoning: `Redundant Capability: Cursor natively includes multi-line completions, inline generation, and agentic workflows. Paying for GitHub Copilot alongside Cursor yields zero marginal utility and duplicates core functionality.`,
      type: 'redundancy',
    });
  } else if (windsurf && copilot) {
    recommendations.push({
      toolId: 'github_copilot',
      action: 'eliminate',
      monthlySavings: copilot.monthlySpend,
      reasoning: `Redundant Capability: Windsurf's agentic architecture completely supersedes standard Copilot features. Retaining Copilot represents pure structural waste.`,
      type: 'redundancy',
    });
  } else if (cursor && windsurf) {
    // You shouldn't pay for both Cursor and Windsurf
    const cheaper = cursor.monthlySpend < windsurf.monthlySpend ? cursor : windsurf;
    recommendations.push({
      toolId: cheaper.tool,
      action: 'eliminate',
      monthlySavings: cheaper.monthlySpend,
      reasoning: `Redundant Capability: Cursor and Windsurf are directly competing agentic IDEs. Standardizing on a single tool improves team velocity and immediately eliminates overlapping licensing costs.`,
      type: 'redundancy',
    });
  }

  // LLM Foundation Model Redundancy (The "ChatGPT + Claude" problem)
  const chatgpt = getTool('chatgpt');
  const claude = getTool('claude');
  const gemini = getTool('gemini');

  // If a team is paying for both ChatGPT and Claude, one is almost certainly redundant for most users
  if (chatgpt && claude) {
    if (input.primaryUseCase === 'coding') {
      recommendations.push({
        toolId: 'chatgpt',
        action: 'eliminate',
        monthlySavings: chatgpt.monthlySpend,
        reasoning: `Redundant LLM Subscriptions: For software engineering, Anthropic's Claude 3.5 Sonnet consistently outperforms GPT-4o. Maintaining ChatGPT licenses alongside Claude for engineering teams is a low-ROI capital allocation.`,
        type: 'redundancy',
      });
    } else {
      // Default to suggesting dropping Claude if they have both, or whichever is cheaper
      const cheaper = chatgpt.monthlySpend < claude.monthlySpend ? chatgpt : claude;
      recommendations.push({
        toolId: cheaper.tool,
        action: 'eliminate',
        monthlySavings: cheaper.monthlySpend,
        reasoning: `Redundant LLM Subscriptions: Providing both ChatGPT and Claude to the same personnel causes context fragmentation and doubles seat costs. We recommend standardizing on a single foundational model platform.`,
        type: 'redundancy',
      });
    }
  } else if (chatgpt && gemini) {
      recommendations.push({
        toolId: 'gemini',
        action: 'eliminate',
        monthlySavings: gemini.monthlySpend,
        reasoning: `Redundant LLM Subscriptions: Google Gemini Advanced and ChatGPT Plus serve identical enterprise use cases. Consolidate to standard ChatGPT to recover capital.`,
        type: 'redundancy',
      });
  }

  // API Redundancy
  const anthropicApi = getTool('anthropic_api');
  const openaiApi = getTool('openai_api');

  if (anthropicApi && openaiApi && input.primaryUseCase !== 'mixed') {
    const cheaper = anthropicApi.monthlySpend < openaiApi.monthlySpend ? anthropicApi : openaiApi;
    recommendations.push({
      toolId: cheaper.tool,
      action: 'consolidate',
      monthlySavings: cheaper.monthlySpend,
      reasoning: `API Provider Consolidation: You are maintaining active API pipelines with both OpenAI and Anthropic. Consolidating volume to a single provider often unlocks volume-based enterprise discounts.`,
      type: 'redundancy',
    });
  }

  // Intra-vendor duplicate plans (e.g., someone pays for Claude Pro AND Claude Team)
  const claudePro = input.tools.find(t => t.tool === 'claude' && t.planId === 'claude_pro');
  const claudeTeam = input.tools.find(t => t.tool === 'claude' && t.planId === 'claude_team');
  if (claudePro && claudeTeam) {
    recommendations.push({
      toolId: 'claude',
      action: 'eliminate',
      monthlySavings: claudePro.monthlySpend,
      reasoning: `Internal Cannibalization: You are currently paying for individual Claude Pro licenses while also maintaining a Claude Team workspace. Pro subscriptions should be immediately deprecated.`,
      type: 'redundancy',
    });
  }

  const gptPlus = input.tools.find(t => t.tool === 'chatgpt' && t.planId === 'chatgpt_plus');
  const gptTeam = input.tools.find(t => t.tool === 'chatgpt' && t.planId === 'chatgpt_team');
  if (gptPlus && gptTeam) {
    recommendations.push({
      toolId: 'chatgpt',
      action: 'eliminate',
      monthlySavings: gptPlus.monthlySpend,
      reasoning: `Internal Cannibalization: Individual ChatGPT Plus seats are redundant given your active ChatGPT Team subscription. Consolidate users into the Team workspace.`,
      type: 'redundancy',
    });
  }

  return recommendations;
}
