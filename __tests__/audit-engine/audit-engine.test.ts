import { describe, it, expect } from 'vitest';
import { runAudit } from '../../src/lib/audit-engine';
import { AuditInput } from '../../src/types';

describe('Audit Engine', () => {
  it('plan_fit_team_too_small: Claude Team for 2 users -> recommend Pro', () => {
    const input: AuditInput = {
      teamSize: 2,
      primaryUseCase: 'mixed',
      tools: [
        {
          id: '1',
          tool: 'claude',
          planId: 'claude_team',
          seats: 2,
          monthlySpend: 60,
        }
      ]
    };
    const result = runAudit(input);
    expect(result.recommendations.length).toBe(1);
    expect(result.recommendations[0].action).toBe('downgrade');
    expect(result.recommendations[0].recommendedPlanId).toBe('claude_pro');
    expect(result.totalMonthlySavings).toBe(20); // 60 - (20 * 2) = 20
  });

  it('redundancy_cursor_copilot: Cursor + Copilot detected as redundant', () => {
    const input: AuditInput = {
      teamSize: 5,
      primaryUseCase: 'coding',
      tools: [
        { id: '1', tool: 'cursor', planId: 'cursor_pro', seats: 5, monthlySpend: 100 },
        { id: '2', tool: 'github_copilot', planId: 'copilot_business', seats: 5, monthlySpend: 95 }
      ]
    };
    const result = runAudit(input);
    const rec = result.recommendations.find(r => r.toolId === 'github_copilot' && r.action === 'eliminate');
    expect(rec).toBeDefined();
    expect(result.totalMonthlySavings).toBeGreaterThanOrEqual(95);
  });

  it('api_vs_subscription: API spend > subscription equivalent -> recommend subscription', () => {
    const input: AuditInput = {
      teamSize: 1,
      primaryUseCase: 'coding',
      tools: [
        { id: '1', tool: 'anthropic_api', planId: 'anthropic_api_direct', seats: 1, monthlySpend: 50 }
      ]
    };
    const result = runAudit(input);
    expect(result.recommendations[0].action).toBe('switch');
    expect(result.recommendations[0].recommendedPlanId).toBe('claude_pro');
    expect(result.totalMonthlySavings).toBe(30); // 50 - 20 = 30
  });

  it('zero_savings_state: Optimal stack -> returns $0 savings, honest state', () => {
    const input: AuditInput = {
      teamSize: 5,
      primaryUseCase: 'coding',
      tools: [
        { id: '1', tool: 'cursor', planId: 'cursor_pro', seats: 5, monthlySpend: 100 }
      ]
    };
    const result = runAudit(input);
    expect(result.recommendations.length).toBe(0);
    expect(result.totalMonthlySavings).toBe(0);
  });

  it('cross_vendor_coding_use_case: ChatGPT Team for coding use case -> surface Claude Pro alternative', () => {
    const input: AuditInput = {
      teamSize: 2,
      primaryUseCase: 'coding',
      tools: [
        { id: '1', tool: 'chatgpt', planId: 'chatgpt_team', seats: 2, monthlySpend: 60 }
      ]
    };
    const result = runAudit(input);
    const rec = result.recommendations.find(r => r.type === 'cross-vendor');
    expect(rec).toBeDefined();
    expect(rec?.recommendedPlanId).toBe('claude_pro');
  });

  it('annual_savings_calculation: monthly_savings * 12 = annual_savings for all tools', () => {
    const input: AuditInput = {
      teamSize: 2,
      primaryUseCase: 'coding',
      tools: [
        { id: '1', tool: 'chatgpt', planId: 'chatgpt_team', seats: 2, monthlySpend: 60 }
      ]
    };
    const result = runAudit(input);
    expect(result.totalAnnualSavings).toBe(result.totalMonthlySavings * 12);
  });
});
