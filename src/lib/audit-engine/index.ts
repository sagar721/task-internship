import { AuditInput, AuditResult, AuditRecommendation } from '../../types';
import { runPlanFitRule } from './rules/plan-fit';
import { runApiSubRule } from './rules/api-sub';
import { runCrossVendorRule } from './rules/cross-vendor';
import { runRedundancyRule } from './rules/redundancy';

export function runAudit(input: AuditInput): AuditResult {
  const recommendations: AuditRecommendation[] = [];

  // Run all rules
  recommendations.push(...runPlanFitRule(input));
  recommendations.push(...runApiSubRule(input));
  recommendations.push(...runCrossVendorRule(input));
  recommendations.push(...runRedundancyRule(input));

  // Deduplicate recommendations (e.g. if a tool is recommended to be eliminated by redundancy and downgraded by plan-fit, eliminate takes precedence)
  const finalRecs: AuditRecommendation[] = [];
  const handledTools = new Set<string>();

  // Priority: eliminate > consolidate > switch > downgrade
  const priority = {
    eliminate: 1,
    consolidate: 2,
    switch: 3,
    downgrade: 4,
    upgrade: 5,
    keep: 6,
  };

  recommendations.sort((a, b) => priority[a.action] - priority[b.action]);

  for (const rec of recommendations) {
    if (!handledTools.has(rec.toolId)) {
      finalRecs.push(rec);
      handledTools.add(rec.toolId);
    }
  }

  const currentMonthlyTotal = input.tools.reduce((sum, t) => sum + t.monthlySpend, 0);
  const totalMonthlySavings = finalRecs.reduce((sum, r) => sum + r.monthlySavings, 0);
  const totalAnnualSavings = totalMonthlySavings * 12;
  const recommendedMonthlyTotal = currentMonthlyTotal - totalMonthlySavings;

  return {
    input,
    recommendations: finalRecs,
    totalMonthlySavings,
    totalAnnualSavings,
    currentMonthlyTotal,
    recommendedMonthlyTotal,
  };
}
