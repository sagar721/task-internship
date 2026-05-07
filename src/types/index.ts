export type ToolId =
  | 'cursor'
  | 'github_copilot'
  | 'claude'
  | 'chatgpt'
  | 'anthropic_api'
  | 'openai_api'
  | 'gemini'
  | 'windsurf';

export type UseCase = 'coding' | 'writing' | 'data_analysis' | 'research' | 'mixed';

export type PricingModel = 'per_seat' | 'per_token';

export type PricingPlan = {
  tool: ToolId;
  planId: string;
  planName: string;
  pricePerSeatMonthly: number;
  minSeats?: number;
  maxSeats?: number;
  useCaseFit: UseCase[];
  features: string[];
  verifiedDate: string; // ISO date
  sourceUrl: string;
  pricingModel: PricingModel;
};

export type AuditInputTool = {
  id: string; // unique id for form array
  tool: ToolId;
  planId: string;
  seats: number;
  monthlySpend: number; // useful for API direct or override
  notes?: string;
};

export type AuditInput = {
  tools: AuditInputTool[];
  teamSize: number;
  primaryUseCase: UseCase;
};

export type AuditRecommendation = {
  toolId: ToolId;
  action: 'downgrade' | 'upgrade' | 'eliminate' | 'switch' | 'consolidate' | 'keep';
  recommendedPlanId?: string;
  recommendedToolId?: ToolId;
  monthlySavings: number;
  reasoning: string;
  type: 'plan-fit' | 'api-sub' | 'cross-vendor' | 'redundancy';
};

export type AuditResult = {
  input: AuditInput;
  recommendations: AuditRecommendation[];
  totalMonthlySavings: number;
  totalAnnualSavings: number;
  currentMonthlyTotal: number;
  recommendedMonthlyTotal: number;
};
