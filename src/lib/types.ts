export type CoverageStatus = "confirmed" | "partial" | "pending";

export type ServiceStatus = "included" | "optional" | "unclear" | "missing";

export type VatMode = "excluded" | "included" | "unknown";

export type AutomationReadiness = "high" | "medium" | "low";

export const editorialServiceKeys = [
  "advisory",
  "correction",
  "layout",
  "coverDesign",
  "isbnDeposit",
  "ebook",
  "distribution",
  "promotion",
  "printRun",
] as const;

export type EditorialServiceKey = (typeof editorialServiceKeys)[number];

export const printCapabilityKeys = [
  "a5",
  "a4",
  "softcoverGloss",
  "hardcoverGloss",
  "paperSelection",
  "publicCalculator",
] as const;

export type PrintCapabilityKey = (typeof printCapabilityKeys)[number];

export type SourceLink = {
  label: string;
  url: string;
  capturedAt: string;
};

export type PriceEvidence = {
  label: string;
  amount: number;
  currency: "EUR";
  vatMode: VatMode;
  note: string;
  sourceUrl: string;
  capturedAt: string;
};

export type EditorialCompetitor = {
  id: string;
  name: string;
  role: "internal-benchmark" | "direct-competitor";
  pricingModel: string;
  pricingTransparency: CoverageStatus;
  confidence: CoverageStatus;
  services: Record<EditorialServiceKey, ServiceStatus>;
  pricingEvidence: PriceEvidence[];
  strengths: string[];
  watchouts: string[];
  sourceLinks: SourceLink[];
};

export type PrintCompetitor = {
  id: string;
  name: string;
  role: "internal-benchmark" | "direct-competitor" | "benchmark";
  calculatorType: string;
  automationReadiness: AutomationReadiness;
  quoteCoverage: CoverageStatus;
  capabilities: Record<PrintCapabilityKey, CoverageStatus>;
  notes: string[];
  sourceLinks: SourceLink[];
};

export type CanonicalScenario = {
  id: string;
  label: string;
  format: "A5" | "A4";
  binding: "Tapa blanda" | "Tapa dura";
  finish: "Laminado brillo";
  defaultQuantity: number;
  defaultPages: number;
  interior: string;
  cover: string;
  status: CoverageStatus;
  note: string;
};

export type QuoteSample = {
  id: string;
  companyId: string;
  companyName: string;
  configuration: string;
  quantity: number;
  pages: number;
  paper: string;
  priceExVat?: number;
  unitPriceExVat?: number;
  vatMode: VatMode;
  status: CoverageStatus;
  capturedAt: string;
  note: string;
  sourceUrl: string;
};

export type PromotionSignal = {
  id: string;
  companyId: string;
  companyName: string;
  title: string;
  status: "active" | "monitoring" | "not-detected";
  detail: string;
  applicability: string;
  sourceUrl?: string;
};

export type StrategicInsight = {
  id: string;
  title: string;
  impact: "high" | "medium";
  finding: string;
  recommendation: string;
};

export type AutomationMilestone = {
  id: string;
  phase: string;
  outcome: string;
  whyItMatters: string;
};
