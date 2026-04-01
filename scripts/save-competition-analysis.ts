import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";

import { runCompetitionAnalysis } from "../src/lib/analysis/run-competition-analysis";

async function main() {
  const analysis = await runCompetitionAnalysis();
  const outputDir = path.join(process.cwd(), "output", "competition");
  const stamp = analysis.generatedAt.replace(/[:]/g, "-");

  await mkdir(outputDir, { recursive: true });

  const latestPath = path.join(outputDir, "latest.json");
  const historicalPath = path.join(outputDir, `analysis-${stamp}.json`);
  const content = `${JSON.stringify(analysis, null, 2)}\n`;

  await writeFile(latestPath, content, "utf8");
  await writeFile(historicalPath, content, "utf8");

  console.log(`Analisis guardado en ${latestPath}`);
  console.log(`Copia historica guardada en ${historicalPath}`);
  console.log(
    `Fuentes revisadas: ${analysis.summary.sourcesChecked} · Cotizaciones capturadas: ${analysis.summary.liveQuotesCaptured}`,
  );
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
