import type { VatMode } from "../types";

export type AnalysisStatus = "ok" | "warning" | "error";

export type LivePricePoint = {
  label: string;
  amount: number;
  vatMode: VatMode;
  note: string;
};

export type LivePrintcolorScenario = {
  id: string;
  label: string;
  format: string;
  binding: string;
  finish: string;
  quantity: number;
  pages: number;
  paper: string;
  totalExVat: number;
  totalIncVat: number;
  unitExVat: number;
  unitIncVat: number;
  sourceUrl: string;
};

export type LiveEditorialSignal = {
  id: string;
  name: string;
  status: AnalysisStatus;
  summary: string;
  pricePoints: LivePricePoint[];
  sourceUrl: string;
};

export type LivePrintShopSignal = {
  id: string;
  name: string;
  status: AnalysisStatus;
  summary: string;
  checks: string[];
  sourceUrl: string;
};

export type LivePromotionSignal = {
  id: string;
  companyName: string;
  title: string;
  status: "active" | "monitoring" | "not-detected";
  detail: string;
  sourceUrl?: string;
};

export type CompetitionAnalysisRun = {
  generatedAt: string;
  durationMs: number;
  summary: {
    sourcesChecked: number;
    liveQuotesCaptured: number;
    promotionsTracked: number;
    warnings: string[];
  };
  printcolor: {
    status: AnalysisStatus;
    sourceUrl: string;
    scenarios: LivePrintcolorScenario[];
  };
  editorials: LiveEditorialSignal[];
  printShops: LivePrintShopSignal[];
  promotions: LivePromotionSignal[];
};
