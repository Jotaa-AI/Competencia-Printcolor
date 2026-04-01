"use client";

import { useState } from "react";

import type {
  AnalysisStatus,
  CompetitionAnalysisRun,
} from "@/lib/analysis/types";
import {
  automationMilestones,
  canonicalScenarios,
  dashboardSources,
  editorialCompetitors,
  editorialServiceLabels,
  printCapabilityLabels,
  printCompetitors,
  projectScope,
  promotionSignals,
  quoteSamples,
  strategicInsights,
} from "@/lib/data";
import {
  editorialServiceKeys,
  type CoverageStatus,
  type PriceEvidence,
  type PrintCompetitor,
  type ServiceStatus,
  type VatMode,
} from "@/lib/types";

const coverageStyles: Record<CoverageStatus, string> = {
  confirmed: "border-emerald-600/25 bg-emerald-500/12 text-emerald-950",
  partial: "border-amber-600/25 bg-amber-500/12 text-amber-950",
  pending: "border-rose-600/25 bg-rose-500/12 text-rose-950",
};

const coverageLabels: Record<CoverageStatus, string> = {
  confirmed: "Confirmado",
  partial: "Parcial",
  pending: "Pendiente",
};

const serviceStyles: Record<ServiceStatus, string> = {
  included: "bg-emerald-500/12 text-emerald-950",
  optional: "bg-amber-500/12 text-amber-950",
  unclear: "bg-stone-900/6 text-stone-700",
  missing: "bg-rose-500/12 text-rose-950",
};

const serviceLabels: Record<ServiceStatus, string> = {
  included: "Incluido",
  optional: "Opcional",
  unclear: "No claro",
  missing: "No detectado",
};

const automationLabels = {
  high: "Alta",
  medium: "Media",
  low: "Baja",
} as const;

const analysisStatusStyles: Record<AnalysisStatus, string> = {
  ok: "border-emerald-600/25 bg-emerald-500/12 text-emerald-950",
  warning: "border-amber-600/25 bg-amber-500/12 text-amber-950",
  error: "border-rose-600/25 bg-rose-500/12 text-rose-950",
};

const analysisStatusLabels: Record<AnalysisStatus, string> = {
  ok: "Activo",
  warning: "Revisar",
  error: "Error",
};

function formatCurrency(amount: number) {
  return new Intl.NumberFormat("es-ES", {
    style: "currency",
    currency: "EUR",
    maximumFractionDigits: amount % 1 === 0 ? 0 : 2,
  }).format(amount);
}

function formatVat(vatMode: VatMode) {
  if (vatMode === "excluded") {
    return "Sin IVA";
  }

  if (vatMode === "included") {
    return "IVA incluido";
  }

  return "IVA no especificado";
}

function formatDateTime(value: string) {
  return new Intl.DateTimeFormat("es-ES", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(value));
}

function combineCoverage(statuses: CoverageStatus[]) {
  if (statuses.every((status) => status === "confirmed")) {
    return "confirmed";
  }

  if (statuses.some((status) => status === "confirmed" || status === "partial")) {
    return "partial";
  }

  return "pending";
}

function scenarioCoverageForCompetitor(
  competitor: PrintCompetitor,
  scenarioId: string,
): CoverageStatus {
  const scenario = canonicalScenarios.find((item) => item.id === scenarioId);

  if (!scenario) {
    return "pending";
  }

  const formatStatus = scenario.format === "A5" ? competitor.capabilities.a5 : competitor.capabilities.a4;
  const bindingStatus =
    scenario.binding === "Tapa blanda"
      ? competitor.capabilities.softcoverGloss
      : competitor.capabilities.hardcoverGloss;

  return combineCoverage([
    formatStatus,
    bindingStatus,
    competitor.capabilities.paperSelection,
    competitor.capabilities.publicCalculator,
  ]);
}

function SectionHeading({
  eyebrow,
  title,
  description,
}: {
  eyebrow: string;
  title: string;
  description: string;
}) {
  return (
    <div className="flex flex-col gap-3">
      <span className="text-xs font-semibold uppercase tracking-[0.28em] text-[var(--accent)]">
        {eyebrow}
      </span>
      <h2 className="max-w-3xl text-3xl leading-tight text-[var(--foreground)] [font-family:var(--font-display)] sm:text-4xl">
        {title}
      </h2>
      <p className="max-w-3xl text-sm leading-7 text-[var(--muted)] sm:text-base">{description}</p>
    </div>
  );
}

function CoveragePill({ status }: { status: CoverageStatus }) {
  return (
    <span
      className={`inline-flex items-center rounded-full border px-3 py-1 text-xs font-semibold uppercase tracking-[0.16em] ${coverageStyles[status]}`}
    >
      {coverageLabels[status]}
    </span>
  );
}

function AnalysisPill({ status }: { status: AnalysisStatus }) {
  return (
    <span
      className={`inline-flex items-center rounded-full border px-3 py-1 text-xs font-semibold uppercase tracking-[0.16em] ${analysisStatusStyles[status]}`}
    >
      {analysisStatusLabels[status]}
    </span>
  );
}

function ServicePill({ status }: { status: ServiceStatus }) {
  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-1 text-xs font-semibold ${serviceStyles[status]}`}
    >
      {serviceLabels[status]}
    </span>
  );
}

function EvidenceCard({ evidence }: { evidence: PriceEvidence }) {
  return (
    <div className="rounded-3xl border border-black/8 bg-white/80 p-4 shadow-[0_12px_30px_rgba(60,38,18,0.08)]">
      <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[var(--muted)]">{evidence.label}</p>
      <div className="mt-3 flex flex-wrap items-end gap-3">
        <strong className="text-2xl text-[var(--foreground)]">{formatCurrency(evidence.amount)}</strong>
        <span className="rounded-full bg-[var(--ink)] px-3 py-1 text-xs font-semibold text-white">
          {formatVat(evidence.vatMode)}
        </span>
      </div>
      <p className="mt-3 text-sm leading-6 text-[var(--muted)]">{evidence.note}</p>
      <a
        className="mt-3 inline-flex text-sm font-semibold text-[var(--accent)] underline-offset-4 hover:underline"
        href={evidence.sourceUrl}
        rel="noreferrer"
        target="_blank"
      >
        Ver fuente
      </a>
    </div>
  );
}

export function CompetitionDashboard() {
  const [analysisOpen, setAnalysisOpen] = useState(false);
  const [analysisRun, setAnalysisRun] = useState<CompetitionAnalysisRun | null>(null);
  const [analysisError, setAnalysisError] = useState<string | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [selectedScenarioId, setSelectedScenarioId] = useState(canonicalScenarios[0]?.id ?? "");

  const directEditorialCompetitors = editorialCompetitors.filter(
    (competitor) => competitor.role === "direct-competitor",
  );
  const editorialWithVerifiablePrice = editorialCompetitors.filter(
    (competitor) => competitor.pricingTransparency === "confirmed",
  ).length;
  const printFlowsWithPublicEntry = printCompetitors.filter(
    (competitor) => competitor.capabilities.publicCalculator === "confirmed",
  ).length;
  const selectedScenario =
    canonicalScenarios.find((scenario) => scenario.id === selectedScenarioId) ?? canonicalScenarios[0];

  async function handleAnalyzeCompetition() {
    setAnalysisOpen(true);
    setIsAnalyzing(true);
    setAnalysisError(null);

    try {
      const response = await fetch("/api/analyze", {
        method: "POST",
      });

      if (!response.ok) {
        throw new Error(`La API devolvio ${response.status}`);
      }

      const data = (await response.json()) as CompetitionAnalysisRun;
      setAnalysisRun(data);
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "No se ha podido completar el analisis.";
      setAnalysisError(message);
    } finally {
      setIsAnalyzing(false);
    }
  }

  return (
    <main className="mx-auto flex w-full max-w-7xl flex-col gap-8 px-4 py-6 sm:px-6 lg:px-8">
      <section className="relative overflow-hidden rounded-[2rem] border border-black/8 bg-[linear-gradient(135deg,rgba(181,51,27,0.08),rgba(13,92,99,0.12))] p-6 shadow-[0_22px_80px_rgba(34,20,8,0.12)] sm:p-8 lg:p-10">
        <div className="absolute inset-y-0 right-0 hidden w-1/3 bg-[radial-gradient(circle_at_top,rgba(255,255,255,0.75),transparent_58%)] lg:block" />
        <div className="relative grid gap-8 lg:grid-cols-[1.2fr_0.8fr]">
          <div className="flex flex-col gap-6">
            <div className="flex flex-wrap gap-3">
              <span className="rounded-full border border-black/10 bg-white/80 px-3 py-1 text-xs font-semibold uppercase tracking-[0.18em] text-[var(--muted)]">
                Espana
              </span>
              <span className="rounded-full border border-black/10 bg-white/80 px-3 py-1 text-xs font-semibold uppercase tracking-[0.18em] text-[var(--muted)]">
                Editorial Numancia vs editoriales
              </span>
              <span className="rounded-full border border-black/10 bg-white/80 px-3 py-1 text-xs font-semibold uppercase tracking-[0.18em] text-[var(--muted)]">
                Printcolor vs imprentas
              </span>
            </div>

            <div className="space-y-4">
              <p className="text-sm font-semibold uppercase tracking-[0.24em] text-[var(--accent)]">
                Radar de competencia
              </p>
              <h1 className="max-w-4xl text-4xl leading-tight text-[var(--foreground)] [font-family:var(--font-display)] sm:text-5xl lg:text-6xl">
                Dashboard estrategico para vigilar precio, servicio y posicionamiento de la competencia directa.
              </h1>
              <p className="max-w-3xl text-base leading-8 text-[var(--muted)] sm:text-lg">
                La v1 ya separa Editoriales e Imprentas, distingue precio neto frente a IVA no
                especificado y deja claro donde la captura es fiable y donde todavia hay huecos de
                normalizacion.
              </p>
            </div>

            <div className="flex flex-wrap gap-3">
              <button
                className="inline-flex items-center justify-center rounded-full bg-[var(--accent)] px-6 py-3 text-sm font-semibold text-white shadow-[0_12px_30px_rgba(181,51,27,0.28)] transition-transform hover:-translate-y-0.5"
                onClick={handleAnalyzeCompetition}
                type="button"
              >
                {isAnalyzing ? "Analizando..." : "Analizar competencia"}
              </button>
              <span className="inline-flex items-center rounded-full border border-black/10 bg-white/85 px-4 py-3 text-sm text-[var(--muted)]">
                {analysisRun
                  ? `Ultimo analisis ejecutado: ${formatDateTime(analysisRun.generatedAt)}`
                  : `Ultima revision de fuentes base: ${projectScope.updatedAt}`}
              </span>
            </div>

            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
              <div className="rounded-3xl border border-black/8 bg-white/82 p-5">
                <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[var(--muted)]">
                  Competencia directa
                </p>
                <strong className="mt-2 block text-3xl text-[var(--foreground)]">
                  {directEditorialCompetitors.length + printCompetitors.filter((item) => item.role === "direct-competitor").length}
                </strong>
                <p className="mt-2 text-sm text-[var(--muted)]">Editoriales e imprentas monitorizadas.</p>
              </div>
              <div className="rounded-3xl border border-black/8 bg-white/82 p-5">
                <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[var(--muted)]">
                  Editoriales con precio usable
                </p>
                <strong className="mt-2 block text-3xl text-[var(--foreground)]">
                  {editorialWithVerifiablePrice}
                </strong>
                <p className="mt-2 text-sm text-[var(--muted)]">
                  Numancia, Letrame y Circulo Rojo tienen evidencia publica util.
                </p>
              </div>
              <div className="rounded-3xl border border-black/8 bg-white/82 p-5">
                <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[var(--muted)]">
                  Flujos de imprenta abiertos
                </p>
                <strong className="mt-2 block text-3xl text-[var(--foreground)]">
                  {printFlowsWithPublicEntry}
                </strong>
                <p className="mt-2 text-sm text-[var(--muted)]">
                  Con entrada publica clara para automatizar el comparador.
                </p>
              </div>
              <div className="rounded-3xl border border-black/8 bg-white/82 p-5">
                <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[var(--muted)]">
                  Escenarios canonicos
                </p>
                <strong className="mt-2 block text-3xl text-[var(--foreground)]">
                  {canonicalScenarios.length}
                </strong>
                <p className="mt-2 text-sm text-[var(--muted)]">
                  A5 y A4, tapa blanda y tapa dura, laminado brillo.
                </p>
              </div>
            </div>
          </div>

          <aside className="flex h-full flex-col justify-between gap-5 rounded-[1.8rem] border border-black/10 bg-[var(--ink)] p-6 text-white shadow-[0_22px_50px_rgba(19,18,25,0.22)]">
            <div className="space-y-4">
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-white/60">
                Alcance operativo
              </p>
              <div className="space-y-3 text-sm leading-7 text-white/80">
                <p>{projectScope.pricingRule}</p>
                <p>{projectScope.baselineAssumption}</p>
              </div>
            </div>

            <div className="rounded-3xl border border-white/10 bg-white/6 p-5">
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-white/55">
                Precio vivo validado
              </p>
              <strong className="mt-3 block text-3xl">{formatCurrency(165.08)}</strong>
              <p className="mt-2 text-sm leading-6 text-white/75">
                Printcolor · 50 ejemplares · A5 · 100 paginas B/N · total sin IVA confirmado en
                navegador.
              </p>
            </div>
          </aside>
        </div>
      </section>

      {analysisOpen ? (
        <section className="grid gap-4 rounded-[2rem] border border-black/8 bg-white/82 p-6 shadow-[0_18px_50px_rgba(35,28,18,0.08)] lg:grid-cols-4">
          <div className="lg:col-span-4">
            <SectionHeading
              eyebrow="Analisis Vivo"
              title="Resultado actualizado al pulsar Analizar competencia"
              description="Este bloque ejecuta una pasada real sobre fuentes publicas y devuelve un snapshot util para operacion mensual. Printcolor ya cotiza en vivo los cuatro escenarios canonicos; el resto del mercado se valida por disponibilidad, precio estructurado o promo detectada."
            />
          </div>

          {isAnalyzing ? (
            <div className="lg:col-span-4 rounded-[1.7rem] border border-black/8 bg-[var(--paper-strong)] p-5 text-sm leading-7 text-[var(--muted)]">
              Consultando calculadoras, tarifas y promos publicas. Esta pasada puede tardar unos segundos.
            </div>
          ) : null}

          {analysisError ? (
            <div className="lg:col-span-4 rounded-[1.7rem] border border-rose-600/15 bg-rose-500/8 p-5 text-sm leading-7 text-rose-950">
              No se ha podido completar el analisis en vivo: {analysisError}
            </div>
          ) : null}

          {analysisRun ? (
            <>
              <div className="rounded-3xl border border-black/7 bg-[var(--paper-strong)] p-5">
                <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[var(--muted)]">
                  Ejecutado
                </p>
                <strong className="mt-2 block text-2xl text-[var(--foreground)]">
                  {formatDateTime(analysisRun.generatedAt)}
                </strong>
                <p className="mt-2 text-sm text-[var(--muted)]">
                  Duracion: {(analysisRun.durationMs / 1000).toFixed(1)} s
                </p>
              </div>
              <div className="rounded-3xl border border-black/7 bg-[var(--paper-strong)] p-5">
                <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[var(--muted)]">
                  Fuentes revisadas
                </p>
                <strong className="mt-2 block text-3xl text-[var(--foreground)]">
                  {analysisRun.summary.sourcesChecked}
                </strong>
                <p className="mt-2 text-sm text-[var(--muted)]">
                  Paginas y calculadoras comprobadas en esta pasada.
                </p>
              </div>
              <div className="rounded-3xl border border-black/7 bg-[var(--paper-strong)] p-5">
                <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[var(--muted)]">
                  Cotizaciones capturadas
                </p>
                <strong className="mt-2 block text-3xl text-[var(--foreground)]">
                  {analysisRun.summary.liveQuotesCaptured}
                </strong>
                <p className="mt-2 text-sm text-[var(--muted)]">
                  Printcolor en vivo mas precios editoriales estructurados.
                </p>
              </div>
              <div className="rounded-3xl border border-black/7 bg-[var(--paper-strong)] p-5">
                <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[var(--muted)]">
                  Promos trazadas
                </p>
                <strong className="mt-2 block text-3xl text-[var(--foreground)]">
                  {analysisRun.summary.promotionsTracked}
                </strong>
                <p className="mt-2 text-sm text-[var(--muted)]">
                  Senales separadas del precio base.
                </p>
              </div>

              <article className="lg:col-span-4 rounded-[1.7rem] border border-black/7 bg-[var(--paper-strong)] p-5">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[var(--muted)]">
                      Printcolor en vivo
                    </p>
                    <h3 className="mt-2 text-2xl text-[var(--foreground)] [font-family:var(--font-display)]">
                      Los cuatro escenarios canonicos ya se cotizan automaticamente
                    </h3>
                  </div>
                  <AnalysisPill status={analysisRun.printcolor.status} />
                </div>

                <div className="mt-5 grid gap-4 xl:grid-cols-4">
                  {analysisRun.printcolor.scenarios.map((scenario) => (
                    <div
                      className="rounded-3xl border border-black/8 bg-white/80 p-4 shadow-[0_12px_30px_rgba(60,38,18,0.08)]"
                      key={scenario.id}
                    >
                      <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[var(--muted)]">
                        {scenario.label}
                      </p>
                      <strong className="mt-3 block text-3xl text-[var(--foreground)]">
                        {formatCurrency(scenario.totalExVat)}
                      </strong>
                      <p className="mt-2 text-sm leading-6 text-[var(--muted)]">
                        Sin IVA · {scenario.quantity} ejemplares · {scenario.pages} paginas
                      </p>
                      <p className="mt-3 text-sm leading-7 text-[var(--foreground)]">
                        {scenario.binding} · {scenario.paper} · {scenario.finish}
                      </p>
                      <p className="mt-2 text-sm leading-6 text-[var(--muted)]">
                        Unidad sin IVA: {formatCurrency(scenario.unitExVat)}
                      </p>
                      <p className="mt-2 text-sm leading-6 text-[var(--muted)]">
                        Total final: {formatCurrency(scenario.totalIncVat)}
                      </p>
                    </div>
                  ))}
                </div>
              </article>

              <article className="lg:col-span-2 rounded-[1.7rem] border border-black/7 bg-[var(--paper-strong)] p-5">
                <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[var(--muted)]">
                  Editoriales monitorizadas
                </p>
                <div className="mt-5 space-y-4">
                  {analysisRun.editorials.map((editorial) => (
                    <div className="rounded-3xl bg-white/75 p-4" key={editorial.id}>
                      <div className="flex flex-wrap items-center justify-between gap-3">
                        <h3 className="text-xl text-[var(--foreground)] [font-family:var(--font-display)]">
                          {editorial.name}
                        </h3>
                        <AnalysisPill status={editorial.status} />
                      </div>
                      <p className="mt-2 text-sm leading-7 text-[var(--muted)]">{editorial.summary}</p>
                      <div className="mt-4 space-y-3">
                        {editorial.pricePoints.map((point) => (
                          <div
                            className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-black/6 bg-white/85 px-4 py-3"
                            key={`${editorial.id}-${point.label}`}
                          >
                            <div className="max-w-[70%]">
                              <p className="text-sm font-semibold text-[var(--foreground)]">
                                {point.label}
                              </p>
                              <p className="text-sm text-[var(--muted)]">{point.note}</p>
                            </div>
                            <div className="text-right">
                              <strong className="block text-lg text-[var(--foreground)]">
                                {formatCurrency(point.amount)}
                              </strong>
                              <span className="text-xs uppercase tracking-[0.16em] text-[var(--muted)]">
                                {formatVat(point.vatMode)}
                              </span>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </article>

              <article className="lg:col-span-2 rounded-[1.7rem] border border-black/7 bg-[var(--paper-strong)] p-5">
                <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[var(--muted)]">
                  Imprentas en seguimiento
                </p>
                <div className="mt-5 space-y-4">
                  {analysisRun.printShops.map((shop) => (
                    <div className="rounded-3xl bg-white/75 p-4" key={shop.id}>
                      <div className="flex flex-wrap items-center justify-between gap-3">
                        <h3 className="text-xl text-[var(--foreground)] [font-family:var(--font-display)]">
                          {shop.name}
                        </h3>
                        <AnalysisPill status={shop.status} />
                      </div>
                      <p className="mt-2 text-sm leading-7 text-[var(--muted)]">{shop.summary}</p>
                      <ul className="mt-4 space-y-2 text-sm leading-7 text-[var(--foreground)]">
                        {shop.checks.map((check) => (
                          <li key={`${shop.id}-${check}`}>• {check}</li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>
              </article>

              <article className="lg:col-span-4 rounded-[1.7rem] border border-black/7 bg-[var(--paper-strong)] p-5">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[var(--muted)]">
                      Promociones y alertas
                    </p>
                    <h3 className="mt-2 text-2xl text-[var(--foreground)] [font-family:var(--font-display)]">
                      Monitoreadas por separado del precio base
                    </h3>
                  </div>
                  <span className="rounded-full bg-[var(--ink)]/8 px-3 py-1 text-xs font-semibold uppercase tracking-[0.16em] text-[var(--ink)]">
                    {analysisRun.summary.warnings.length} advertencias
                  </span>
                </div>

                <div className="mt-5 grid gap-4 xl:grid-cols-3">
                  {analysisRun.promotions.map((promotion) => (
                    <div className="rounded-3xl bg-white/75 p-4" key={promotion.id}>
                      <div className="flex flex-wrap items-center justify-between gap-3">
                        <p className="text-sm font-semibold text-[var(--foreground)]">
                          {promotion.companyName}
                        </p>
                        <span
                          className={`rounded-full px-3 py-1 text-xs font-semibold ${
                            promotion.status === "active"
                              ? "bg-emerald-500/12 text-emerald-950"
                              : promotion.status === "monitoring"
                                ? "bg-amber-500/12 text-amber-950"
                                : "bg-stone-900/6 text-stone-700"
                          }`}
                        >
                          {promotion.status === "active"
                            ? "Activa"
                            : promotion.status === "monitoring"
                              ? "Monitor"
                              : "Sin promo"}
                        </span>
                      </div>
                      <p className="mt-2 text-sm font-semibold text-[var(--foreground)]">
                        {promotion.title}
                      </p>
                      <p className="mt-2 text-sm leading-7 text-[var(--muted)]">{promotion.detail}</p>
                    </div>
                  ))}
                </div>

                {analysisRun.summary.warnings.length > 0 ? (
                  <div className="mt-5 rounded-3xl border border-dashed border-amber-600/20 bg-amber-500/8 p-4">
                    <p className="text-xs font-semibold uppercase tracking-[0.18em] text-amber-950">
                      Advertencias de la pasada
                    </p>
                    <ul className="mt-3 space-y-2 text-sm leading-7 text-amber-950">
                      {analysisRun.summary.warnings.map((warning) => (
                        <li key={warning}>• {warning}</li>
                      ))}
                    </ul>
                  </div>
                ) : null}
              </article>
            </>
          ) : null}
        </section>
      ) : null}

      <section className="rounded-[2rem] border border-black/8 bg-white/84 p-6 shadow-[0_18px_50px_rgba(35,28,18,0.08)] sm:p-8">
        <SectionHeading
          eyebrow="Editoriales"
          title="Comparativa de servicios editoriales y visibilidad de precio"
          description="La comparativa prioriza la combinacion de precio publico, claridad de pack y amplitud de servicio. Cuando el IVA o el servicio no estan claros, el panel lo marca en lugar de forzar una conclusion."
        />

        <div className="mt-8 grid gap-5 xl:grid-cols-2">
          {editorialCompetitors.map((competitor) => (
            <article
              className="rounded-[1.7rem] border border-black/8 bg-[var(--paper-strong)] p-5 shadow-[0_12px_30px_rgba(58,43,25,0.06)]"
              key={competitor.id}
            >
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div className="space-y-2">
                  <div className="flex flex-wrap items-center gap-3">
                    <h3 className="text-2xl leading-tight text-[var(--foreground)] [font-family:var(--font-display)]">
                      {competitor.name}
                    </h3>
                    <CoveragePill status={competitor.pricingTransparency} />
                  </div>
                  <p className="text-sm leading-7 text-[var(--muted)]">{competitor.pricingModel}</p>
                </div>
                <span className="rounded-full border border-black/10 px-3 py-1 text-xs font-semibold uppercase tracking-[0.18em] text-[var(--muted)]">
                  {competitor.role === "internal-benchmark" ? "Referencia interna" : "Competidor directo"}
                </span>
              </div>

              {competitor.pricingEvidence.length > 0 ? (
                <div className="mt-5 grid gap-4 lg:grid-cols-2">
                  {competitor.pricingEvidence.map((evidence) => (
                    <EvidenceCard evidence={evidence} key={`${competitor.id}-${evidence.label}`} />
                  ))}
                </div>
              ) : (
                <div className="mt-5 rounded-3xl border border-dashed border-black/10 bg-white/65 p-5 text-sm leading-7 text-[var(--muted)]">
                  No hay precio estructurado listo para comparativa automatica en esta v1. Se deja en
                  radar por relevancia estrategica.
                </div>
              )}

              <div className="mt-5 grid gap-4 lg:grid-cols-2">
                <div className="rounded-3xl bg-white/70 p-4">
                  <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[var(--muted)]">
                    Lo que destaca
                  </p>
                  <ul className="mt-3 space-y-2 text-sm leading-7 text-[var(--foreground)]">
                    {competitor.strengths.map((item) => (
                      <li key={item}>• {item}</li>
                    ))}
                  </ul>
                </div>
                <div className="rounded-3xl bg-white/70 p-4">
                  <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[var(--muted)]">
                    Riesgos y huecos
                  </p>
                  <ul className="mt-3 space-y-2 text-sm leading-7 text-[var(--foreground)]">
                    {competitor.watchouts.map((item) => (
                      <li key={item}>• {item}</li>
                    ))}
                  </ul>
                </div>
              </div>
            </article>
          ))}
        </div>

        <div className="mt-8 overflow-x-auto rounded-[1.7rem] border border-black/8 bg-[var(--paper-strong)]">
          <table className="min-w-full border-separate border-spacing-0 text-left">
            <thead>
              <tr>
                <th className="border-b border-black/8 px-5 py-4 text-sm font-semibold text-[var(--foreground)]">
                  Servicio
                </th>
                {editorialCompetitors.map((competitor) => (
                  <th
                    className="border-b border-black/8 px-5 py-4 text-sm font-semibold text-[var(--foreground)]"
                    key={`head-${competitor.id}`}
                  >
                    {competitor.name}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {editorialServiceKeys.map((serviceKey) => (
                <tr className="align-top" key={serviceKey}>
                  <td className="border-b border-black/6 px-5 py-4 text-sm font-medium text-[var(--foreground)]">
                    {editorialServiceLabels[serviceKey]}
                  </td>
                  {editorialCompetitors.map((competitor) => (
                    <td className="border-b border-black/6 px-5 py-4" key={`${competitor.id}-${serviceKey}`}>
                      <ServicePill status={competitor.services[serviceKey]} />
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="rounded-[2rem] border border-black/8 bg-white/84 p-6 shadow-[0_18px_50px_rgba(35,28,18,0.08)] sm:p-8">
        <SectionHeading
          eyebrow="Imprentas"
          title="Cobertura de escenarios y trazabilidad del precio de imprenta"
          description="Aqui no se mezclan escenarios distintos. El panel separa la cobertura del escenario objetivo de los precios realmente capturados hoy para no contaminar la decision con configuraciones no homologadas."
        />

        <div className="mt-8 grid gap-4 lg:grid-cols-[0.8fr_1.2fr]">
          <article className="rounded-[1.7rem] border border-black/8 bg-[var(--paper-strong)] p-5">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[var(--muted)]">
              Escenarios objetivo
            </p>
            <div className="mt-4 flex flex-wrap gap-3">
              {canonicalScenarios.map((scenario) => (
                <button
                  className={`rounded-full border px-4 py-2 text-sm font-semibold transition ${
                    selectedScenarioId === scenario.id
                      ? "border-[var(--accent)] bg-[var(--accent)] text-white"
                      : "border-black/10 bg-white/85 text-[var(--foreground)] hover:border-[var(--accent)]"
                  }`}
                  key={scenario.id}
                  onClick={() => setSelectedScenarioId(scenario.id)}
                  type="button"
                >
                  {scenario.label}
                </button>
              ))}
            </div>

            <div className="mt-5 rounded-3xl bg-white/75 p-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h3 className="text-2xl text-[var(--foreground)] [font-family:var(--font-display)]">
                  {selectedScenario.label}
                </h3>
                <CoveragePill status={selectedScenario.status} />
              </div>
              <p className="mt-3 text-sm leading-7 text-[var(--muted)]">
                {selectedScenario.defaultQuantity} ejemplares · {selectedScenario.defaultPages} paginas ·{" "}
                {selectedScenario.interior} · {selectedScenario.cover}
              </p>
              <p className="mt-4 text-sm leading-7 text-[var(--foreground)]">{selectedScenario.note}</p>
            </div>
          </article>

          <div className="overflow-x-auto rounded-[1.7rem] border border-black/8 bg-[var(--paper-strong)]">
            <table className="min-w-full border-separate border-spacing-0 text-left">
              <thead>
                <tr>
                  <th className="border-b border-black/8 px-5 py-4 text-sm font-semibold text-[var(--foreground)]">
                    Competidor
                  </th>
                  <th className="border-b border-black/8 px-5 py-4 text-sm font-semibold text-[var(--foreground)]">
                    Cobertura escenario
                  </th>
                  <th className="border-b border-black/8 px-5 py-4 text-sm font-semibold text-[var(--foreground)]">
                    Automatizacion
                  </th>
                  <th className="border-b border-black/8 px-5 py-4 text-sm font-semibold text-[var(--foreground)]">
                    Flujo publico
                  </th>
                  <th className="border-b border-black/8 px-5 py-4 text-sm font-semibold text-[var(--foreground)]">
                    Nota
                  </th>
                </tr>
              </thead>
              <tbody>
                {printCompetitors.map((competitor) => {
                  const coverage = scenarioCoverageForCompetitor(competitor, selectedScenario.id);

                  return (
                    <tr className="align-top" key={competitor.id}>
                      <td className="border-b border-black/6 px-5 py-4">
                        <div className="space-y-2">
                          <p className="text-sm font-semibold text-[var(--foreground)]">{competitor.name}</p>
                          <p className="text-sm leading-6 text-[var(--muted)]">{competitor.calculatorType}</p>
                        </div>
                      </td>
                      <td className="border-b border-black/6 px-5 py-4">
                        <CoveragePill status={coverage} />
                      </td>
                      <td className="border-b border-black/6 px-5 py-4 text-sm font-medium text-[var(--foreground)]">
                        {automationLabels[competitor.automationReadiness]}
                      </td>
                      <td className="border-b border-black/6 px-5 py-4">
                        <CoveragePill status={competitor.capabilities.publicCalculator} />
                      </td>
                      <td className="border-b border-black/6 px-5 py-4 text-sm leading-7 text-[var(--muted)]">
                        {competitor.notes[0]}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

        <div className="mt-8 grid gap-5 xl:grid-cols-[1.15fr_0.85fr]">
          <article className="rounded-[1.7rem] border border-black/8 bg-[var(--paper-strong)] p-5">
            <div className="flex items-center justify-between gap-3">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[var(--muted)]">
                  Precios confirmados hoy
                </p>
                <h3 className="mt-2 text-2xl text-[var(--foreground)] [font-family:var(--font-display)]">
                  Evidencia util para iniciar el benchmark
                </h3>
              </div>
              <CoveragePill status="confirmed" />
            </div>

            <div className="mt-5 overflow-x-auto">
              <table className="min-w-full border-separate border-spacing-0 text-left">
                <thead>
                  <tr>
                    <th className="border-b border-black/8 px-4 py-3 text-sm font-semibold text-[var(--foreground)]">
                      Compania
                    </th>
                    <th className="border-b border-black/8 px-4 py-3 text-sm font-semibold text-[var(--foreground)]">
                      Configuracion
                    </th>
                    <th className="border-b border-black/8 px-4 py-3 text-sm font-semibold text-[var(--foreground)]">
                      Papel
                    </th>
                    <th className="border-b border-black/8 px-4 py-3 text-sm font-semibold text-[var(--foreground)]">
                      Total
                    </th>
                    <th className="border-b border-black/8 px-4 py-3 text-sm font-semibold text-[var(--foreground)]">
                      Unidad
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {quoteSamples.map((sample) => (
                    <tr key={sample.id}>
                      <td className="border-b border-black/6 px-4 py-4 text-sm font-semibold text-[var(--foreground)]">
                        {sample.companyName}
                      </td>
                      <td className="border-b border-black/6 px-4 py-4 text-sm leading-7 text-[var(--muted)]">
                        {sample.configuration}
                        <p className="mt-2 text-xs uppercase tracking-[0.16em] text-[var(--muted)]">
                          {formatVat(sample.vatMode)}
                        </p>
                      </td>
                      <td className="border-b border-black/6 px-4 py-4 text-sm text-[var(--foreground)]">
                        {sample.paper}
                      </td>
                      <td className="border-b border-black/6 px-4 py-4 text-sm font-semibold text-[var(--foreground)]">
                        {sample.priceExVat ? formatCurrency(sample.priceExVat) : "Pendiente"}
                      </td>
                      <td className="border-b border-black/6 px-4 py-4 text-sm font-semibold text-[var(--foreground)]">
                        {sample.unitPriceExVat ? formatCurrency(sample.unitPriceExVat) : "Pendiente"}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <p className="mt-4 text-sm leading-7 text-[var(--muted)]">
              La tabla de arriba solo muestra precios con evidencia real. Los escenarios canonicos
              siguen definidos aunque falten capturas homologadas para algunas combinaciones.
            </p>
          </article>

          <article className="rounded-[1.7rem] border border-black/8 bg-[var(--paper-strong)] p-5">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[var(--muted)]">
              Promociones y cupones
            </p>
            <h3 className="mt-2 text-2xl text-[var(--foreground)] [font-family:var(--font-display)]">
              Separados del precio base
            </h3>
            <div className="mt-5 space-y-4">
              {promotionSignals.map((promotion) => (
                <div className="rounded-3xl bg-white/75 p-4" key={promotion.id}>
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <p className="text-sm font-semibold text-[var(--foreground)]">{promotion.companyName}</p>
                    <span
                      className={`rounded-full px-3 py-1 text-xs font-semibold ${
                        promotion.status === "active"
                          ? "bg-emerald-500/12 text-emerald-950"
                          : promotion.status === "monitoring"
                            ? "bg-amber-500/12 text-amber-950"
                            : "bg-stone-900/6 text-stone-700"
                      }`}
                    >
                      {promotion.status === "active"
                        ? "Promo activa"
                        : promotion.status === "monitoring"
                          ? "En seguimiento"
                          : "Sin promo"}
                    </span>
                  </div>
                  <p className="mt-2 text-sm leading-7 text-[var(--foreground)]">{promotion.title}</p>
                  <p className="mt-2 text-sm leading-7 text-[var(--muted)]">{promotion.detail}</p>
                  <p className="mt-2 text-sm leading-7 text-[var(--muted)]">{promotion.applicability}</p>
                  {promotion.sourceUrl ? (
                    <a
                      className="mt-3 inline-flex text-sm font-semibold text-[var(--accent)] underline-offset-4 hover:underline"
                      href={promotion.sourceUrl}
                      rel="noreferrer"
                      target="_blank"
                    >
                      Ver fuente
                    </a>
                  ) : null}
                </div>
              ))}
            </div>
          </article>
        </div>

        <div className="mt-8 overflow-x-auto rounded-[1.7rem] border border-black/8 bg-[var(--paper-strong)]">
          <table className="min-w-full border-separate border-spacing-0 text-left">
            <thead>
              <tr>
                <th className="border-b border-black/8 px-5 py-4 text-sm font-semibold text-[var(--foreground)]">
                  Capability
                </th>
                {printCompetitors.map((competitor) => (
                  <th
                    className="border-b border-black/8 px-5 py-4 text-sm font-semibold text-[var(--foreground)]"
                    key={`cap-head-${competitor.id}`}
                  >
                    {competitor.name}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {Object.entries(printCapabilityLabels).map(([capabilityKey, label]) => (
                <tr key={capabilityKey}>
                  <td className="border-b border-black/6 px-5 py-4 text-sm font-medium text-[var(--foreground)]">
                    {label}
                  </td>
                  {printCompetitors.map((competitor) => (
                    <td className="border-b border-black/6 px-5 py-4" key={`${competitor.id}-${capabilityKey}`}>
                      <CoveragePill
                        status={competitor.capabilities[capabilityKey as keyof typeof competitor.capabilities]}
                      />
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="grid gap-5 lg:grid-cols-[1.1fr_0.9fr]">
        <article className="rounded-[2rem] border border-black/8 bg-white/84 p-6 shadow-[0_18px_50px_rgba(35,28,18,0.08)] sm:p-8">
          <SectionHeading
            eyebrow="Decisiones"
            title="Que deberia hacer Printcolor a continuacion"
            description="Las recomendaciones de esta v1 priorizan impacto comercial y facilidad de ejecucion. La idea es moverse primero donde el dato es mas fiable."
          />
          <div className="mt-8 grid gap-4">
            {strategicInsights.map((insight) => (
              <div className="rounded-[1.6rem] border border-black/8 bg-[var(--paper-strong)] p-5" key={`decision-${insight.id}`}>
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <h3 className="text-xl text-[var(--foreground)] [font-family:var(--font-display)]">
                    {insight.title}
                  </h3>
                  <span className="rounded-full bg-[var(--ink)]/8 px-3 py-1 text-xs font-semibold uppercase tracking-[0.16em] text-[var(--ink)]">
                    {insight.impact === "high" ? "Prioridad 1" : "Prioridad 2"}
                  </span>
                </div>
                <p className="mt-3 text-sm leading-7 text-[var(--muted)]">{insight.finding}</p>
                <p className="mt-4 text-sm leading-7 text-[var(--foreground)]">{insight.recommendation}</p>
              </div>
            ))}
          </div>
        </article>

        <article className="rounded-[2rem] border border-black/8 bg-white/84 p-6 shadow-[0_18px_50px_rgba(35,28,18,0.08)] sm:p-8">
          <SectionHeading
            eyebrow="Roadmap"
            title="Ruta para el reporte mensual"
            description="El objetivo no es solo raspar precios; es tener una lectura mensual accionable para producto, pricing y marketing."
          />
          <div className="mt-8 space-y-4">
            {automationMilestones.map((milestone) => (
              <div className="rounded-[1.6rem] border border-black/8 bg-[var(--paper-strong)] p-5" key={milestone.id}>
                <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[var(--accent)]">
                  {milestone.phase}
                </p>
                <h3 className="mt-2 text-xl text-[var(--foreground)] [font-family:var(--font-display)]">
                  {milestone.outcome}
                </h3>
                <p className="mt-3 text-sm leading-7 text-[var(--muted)]">{milestone.whyItMatters}</p>
              </div>
            ))}
          </div>
        </article>
      </section>

      <section className="rounded-[2rem] border border-black/8 bg-white/84 p-6 shadow-[0_18px_50px_rgba(35,28,18,0.08)] sm:p-8">
        <SectionHeading
          eyebrow="Fuentes"
          title="Fuentes publicas enlazadas y listas para seguimiento"
          description="Cada una de estas urls puede entrar en el futuro flujo mensual de diffs de precio, servicio o promocion."
        />
        <div className="mt-8 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {dashboardSources.map((source) => (
            <a
              className="rounded-[1.6rem] border border-black/8 bg-[var(--paper-strong)] p-5 transition hover:-translate-y-0.5 hover:border-[var(--accent)]"
              href={source.url}
              key={source.url}
              rel="noreferrer"
              target="_blank"
            >
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[var(--muted)]">
                Revisado {source.capturedAt}
              </p>
              <h3 className="mt-2 text-lg text-[var(--foreground)] [font-family:var(--font-display)]">
                {source.label}
              </h3>
              <p className="mt-3 break-all text-sm leading-7 text-[var(--muted)]">{source.url}</p>
            </a>
          ))}
        </div>
      </section>
    </main>
  );
}
