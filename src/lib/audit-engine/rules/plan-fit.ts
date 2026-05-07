import { AuditInput, AuditRecommendation } from '../../../types';
import { PRICING_DATA } from '../../../data/pricing';

export function runPlanFitRule(input: AuditInput): AuditRecommendation[] {
  const recommendations: AuditRecommendation[] = [];

  for (const toolInput of input.tools) {
    if (toolInput.planId.includes('api_direct')) continue; // handled by api-sub rule

    const currentPlan = PRICING_DATA.find((p) => p.planId === toolInput.planId);
    if (!currentPlan) continue;

    // Find a cheaper plan from the SAME vendor that fits their use case and seat count
    const vendorPlans = PRICING_DATA.filter((p) => p.tool === currentPlan.tool && p.pricingModel === 'per_seat');
    
    let bestAlternative = null;
    let maxSavings = 0;
    let specificReasoning = '';

    for (const altPlan of vendorPlans) {
      if (altPlan.planId === currentPlan.planId) continue;
      
      // Do not suggest free plans as a downgrade from paid plans (assumes they need paid features)
      if (currentPlan.pricePerSeatMonthly > 0 && altPlan.pricePerSeatMonthly === 0) continue;

      const altCost = altPlan.pricePerSeatMonthly * Math.max(toolInput.seats, altPlan.minSeats || 1);
      const currentCost = toolInput.monthlySpend;

      if (altCost < currentCost && altPlan.useCaseFit.includes(input.primaryUseCase)) {
        if (altPlan.maxSeats && toolInput.seats > altPlan.maxSeats) continue;

        const savings = currentCost - altCost;
        
        // Scenario A: Paying for minimum seat thresholds they don't actually utilize
        if (currentPlan.minSeats && toolInput.seats < currentPlan.minSeats) {
          if (savings > maxSavings) {
            maxSavings = savings;
            bestAlternative = altPlan;
            specificReasoning = `Seat Minimum Waste: You are paying for a ${currentPlan.planName} tier which enforces a minimum of ${currentPlan.minSeats} seats, but you only have ${toolInput.seats} active users. Downgrading to the ${altPlan.planName} tier eliminates this structural overpayment while preserving core capabilities.`;
          }
        } 
        // Scenario B: Overpaying for Enterprise/Team tiers when team is small and standard Pro is fine
        else if (currentPlan.pricePerSeatMonthly > altPlan.pricePerSeatMonthly && input.teamSize <= 5 && !currentPlan.planId.includes('enterprise')) {
            if (savings > maxSavings) {
                maxSavings = savings;
                bestAlternative = altPlan;
                specificReasoning = `Tier Optimization: Your team size (${input.teamSize}) does not necessitate the centralized administrative features of the ${currentPlan.planName} tier. Moving to individual ${altPlan.planName} licenses provides identical generative AI capabilities at a lower marginal cost.`;
            }
        }
        // Scenario C: Enterprise downgrade for non-huge teams
        else if (currentPlan.planId.includes('enterprise') && altPlan.planId.includes('business')) {
            if (savings > maxSavings) {
                maxSavings = savings;
                bestAlternative = altPlan;
                specificReasoning = `Enterprise Premium Arbitrage: Unless you specifically require fine-tuned custom models or massive indemnification, the ${currentPlan.planName} tier is rarely ROI-positive. The ${altPlan.planName} tier provides >95% of the utility at a fraction of the cost.`;
            }
        }
      }
    }

    if (bestAlternative && maxSavings > 0) {
      recommendations.push({
        toolId: toolInput.tool,
        action: 'downgrade',
        recommendedPlanId: bestAlternative.planId,
        recommendedToolId: toolInput.tool,
        monthlySavings: maxSavings,
        reasoning: specificReasoning || `Tier Optimization: Downgrading from ${currentPlan.planName} to ${bestAlternative.planName} better aligns with your actual team size and use case, recovering $${maxSavings}/mo in capital.`,
        type: 'plan-fit',
      });
    }
  }

  return recommendations;
}
