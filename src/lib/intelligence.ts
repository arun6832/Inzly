import { z } from "zod";

export const intelligenceAnalysisSchema = z.object({
  ideaSummary: z.string().min(20).max(4000),
  problemStatement: z.string().min(20).max(4000),
  targetCustomers: z.array(z.string().min(2).max(200)).min(1).max(12),
  painPoints: z.array(z.string().min(2).max(300)).min(1).max(12),
  assumptions: z.array(
    z.object({
      assumption: z.string().min(2).max(300),
      test: z.string().min(2).max(300),
    })
  ).min(1).max(12),
  competitorResearchPlan: z.object({
    categories: z.array(z.string().min(2).max(120)).min(1).max(8),
    searchQueries: z.array(z.string().min(2).max(200)).min(1).max(10),
    areasToInvestigate: z.array(z.string().min(2).max(200)).min(1).max(10),
  }),
  differentiationHypotheses: z.array(z.string().min(2).max(300)).min(1).max(10),
  mvpRoadmap: z.object({
    mustHave: z.array(z.string().min(2).max(200)).min(1).max(8),
    shouldHave: z.array(z.string().min(2).max(200)).min(1).max(8),
    later: z.array(z.string().min(2).max(200)).min(1).max(8),
  }),
  validationExperiments: z.array(
    z.object({
      name: z.string().min(2).max(200),
      objective: z.string().min(2).max(300),
      steps: z.array(z.string().min(2).max(250)).min(1).max(6),
      duration: z.string().min(2).max(120),
      successCriteria: z.string().min(2).max(300),
    })
  ).min(1).max(10),
  interviewQuestions: z.array(z.string().min(2).max(250)).min(3).max(20),
  risks: z.object({
    technical: z.array(z.string().min(2).max(200)).min(1).max(6),
    operational: z.array(z.string().min(2).max(200)).min(1).max(6),
    adoption: z.array(z.string().min(2).max(200)).min(1).max(6),
    business: z.array(z.string().min(2).max(200)).min(1).max(6),
  }),
  monetizationHypotheses: z.array(
    z.object({
      model: z.string().min(2).max(150),
      rationale: z.string().min(2).max(500),
      confidence: z.string().min(2).max(80),
    })
  ).min(1).max(8),
  nextActions: z.array(z.string().min(2).max(250)).min(3).max(5),
});

export type IntelligenceAnalysis = z.infer<typeof intelligenceAnalysisSchema>;

export const intelligenceSectionFields = [
  "ideaSummary",
  "problemStatement",
  "targetCustomers",
  "painPoints",
  "assumptions",
  "competitorResearchPlan",
  "differentiationHypotheses",
  "mvpRoadmap",
  "validationExperiments",
  "interviewQuestions",
  "risks",
  "monetizationHypotheses",
  "nextActions",
] as const;

export type IntelligenceSectionKey = (typeof intelligenceSectionFields)[number];

export interface SavedIntelligenceAnalysis {
  id: string;
  userId: string;
  ideaText: string;
  analysis: IntelligenceAnalysis;
  model: string;
  title?: string;
  createdAt: string;
  updatedAt: string;
  version: number;
}

export const defaultIntelligenceAnalysis: IntelligenceAnalysis = {
  ideaSummary: "",
  problemStatement: "",
  targetCustomers: [],
  painPoints: [],
  assumptions: [],
  competitorResearchPlan: {
    categories: [],
    searchQueries: [],
    areasToInvestigate: [],
  },
  differentiationHypotheses: [],
  mvpRoadmap: { mustHave: [], shouldHave: [], later: [] },
  validationExperiments: [],
  interviewQuestions: [],
  risks: {
    technical: [],
    operational: [],
    adoption: [],
    business: [],
  },
  monetizationHypotheses: [],
  nextActions: [],
};

export function getSectionLabel(section: IntelligenceSectionKey) {
  const labels: Record<IntelligenceSectionKey, string> = {
    ideaSummary: "Idea summary",
    problemStatement: "Problem statement",
    targetCustomers: "Target customers",
    painPoints: "Pain points",
    assumptions: "Assumptions",
    competitorResearchPlan: "Competitor research plan",
    differentiationHypotheses: "Differentiation hypotheses",
    mvpRoadmap: "MVP roadmap",
    validationExperiments: "Validation experiments",
    interviewQuestions: "Interview questions",
    risks: "Risks",
    monetizationHypotheses: "Monetization hypotheses",
    nextActions: "Next actions",
  };

  return labels[section];
}
