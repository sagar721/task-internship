import { describe, it, expect } from 'vitest';
import { runRedundancyRule } from '../../src/lib/audit-engine/rules/redundancy';
import { runCrossVendorRule } from '../../src/lib/audit-engine/rules/cross-vendor';
import { runApiSubRule } from '../../src/lib/audit-engine/rules/api-sub';
import { runPlanFitRule } from '../../src/lib/audit-engine/rules/plan-fit';
import { AuditInput } from '../../src/types';

describe('Audit Engine Rules', () => {
  describe('Redundancy Rule', () => {
    it('detects Cursor and Copilot redundancy', () => {
      const input: AuditInput = {
        teamSize: 10,
        primaryUseCase: 'coding',
        tools: [
          { id: '1', tool: 'cursor', planId: 'cursor_pro', seats: 10, monthlySpend: 200 },
          { id: '2', tool: 'github_copilot', planId: 'copilot_business', seats: 10, monthlySpend: 190 },
        ],
      };

      const recs = runRedundancyRule(input);
      expect(recs).toHaveLength(1);
      expect(recs[0].toolId).toBe('github_copilot');
      expect(recs[0].action).toBe('eliminate');
      expect(recs[0].monthlySavings).toBe(190);
    });

    it('detects ChatGPT and Claude redundancy for coding', () => {
      const input: AuditInput = {
        teamSize: 5,
        primaryUseCase: 'coding',
        tools: [
          { id: '1', tool: 'chatgpt', planId: 'chatgpt_team', seats: 5, monthlySpend: 150 },
          { id: '2', tool: 'claude', planId: 'claude_pro', seats: 5, monthlySpend: 100 },
        ],
      };

      const recs = runRedundancyRule(input);
      expect(recs).toHaveLength(1);
      expect(recs[0].toolId).toBe('chatgpt');
      expect(recs[0].action).toBe('eliminate');
    });
  });

  describe('Cross Vendor Rule', () => {
    it('recommends Claude Pro over ChatGPT Team for coding', () => {
      const input: AuditInput = {
        teamSize: 5,
        primaryUseCase: 'coding',
        tools: [
          { id: '1', tool: 'chatgpt', planId: 'chatgpt_team', seats: 5, monthlySpend: 150 },
        ],
      };

      const recs = runCrossVendorRule(input);
      expect(recs).toHaveLength(1);
      expect(recs[0].toolId).toBe('chatgpt');
      expect(recs[0].action).toBe('switch');
      expect(recs[0].recommendedToolId).toBe('claude');
      expect(recs[0].recommendedPlanId).toBe('claude_pro');
    });
  });

  describe('API Sub Rule', () => {
    it('recommends switching from heavy API usage to subscription', () => {
      const input: AuditInput = {
        teamSize: 2,
        primaryUseCase: 'coding',
        tools: [
          { id: '1', tool: 'anthropic_api', planId: 'anthropic_api_direct', seats: 2, monthlySpend: 100 },
        ],
      };

      const recs = runApiSubRule(input);
      expect(recs).toHaveLength(1);
      expect(recs[0].toolId).toBe('anthropic_api');
      expect(recs[0].action).toBe('switch');
      expect(recs[0].recommendedPlanId).toBe('claude_pro');
      expect(recs[0].monthlySavings).toBe(60); // 100 - (20 * 2)
    });
  });

  describe('Plan Fit Rule', () => {
    it('recommends downgrading when team size is smaller than plan minimums', () => {
        const input: AuditInput = {
            teamSize: 1,
            primaryUseCase: 'mixed',
            tools: [
                { id: '1', tool: 'chatgpt', planId: 'chatgpt_team', seats: 1, monthlySpend: 60 } // Paying for 2 minimum
            ]
        };
        const recs = runPlanFitRule(input);
        expect(recs).toHaveLength(1);
        expect(recs[0].action).toBe('downgrade');
        expect(recs[0].recommendedPlanId).toBe('chatgpt_plus');
        // $60 - $20 (Plus cost) = $40 savings
        expect(recs[0].monthlySavings).toBe(40);
    });
  });
});
