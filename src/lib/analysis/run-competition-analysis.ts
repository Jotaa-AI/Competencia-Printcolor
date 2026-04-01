import { load } from "cheerio";
import { XMLParser } from "fast-xml-parser";

import { promotionSignals } from "../data";
import { type VatMode } from "../types";
import type {
  CompetitionAnalysisRun,
  LiveEditorialSignal,
  LivePricePoint,
  LivePrintShopSignal,
  LivePrintcolorScenario,
  LivePromotionSignal,
} from "./types";

const XML_PARSER = new XMLParser({
  ignoreAttributes: false,
  parseTagValue: false,
  trimValues: true,
});

const REQUEST_HEADERS = {
  "User-Agent":
    "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/135.0.0.0 Safari/537.36",
};

const PRINTCOLOR_PAGE_URL =
  "https://www.printcolorweb.com/printcolor/imprimir-libros-editoriales";
const PRINTCOLOR_PRICE_URL = "https://www.printcolorweb.com/printcolor/precio-instantaneo";

const PRINTCOLOR_SCENARIOS = [
  {
    id: "a5-softcover-gloss",
    label: "A5 · Tapa blanda brillo",
    format: "A5",
    binding: "Tapa blanda",
    finish: "Laminado brillo",
    overrides: {
      input_F3: "5",
      input_F5: "1",
      input_F5_1: "1",
      input_F7: "1",
      input_F7_1: "1",
      input_F37: "3",
      input_F38: "2",
      input_F39: "1",
    },
  },
  {
    id: "a5-hardcover-gloss",
    label: "A5 · Tapa dura brillo",
    format: "A5",
    binding: "Tapa dura",
    finish: "Laminado brillo",
    overrides: {
      input_F3: "5",
      input_F5: "1",
      input_F5_1: "1",
      input_F7: "7",
      input_F7_7: "16",
      input_F37: "4",
      input_F38: "2",
      input_F39: "2",
    },
  },
  {
    id: "a4-softcover-gloss",
    label: "A4 · Tapa blanda brillo",
    format: "A4",
    binding: "Tapa blanda",
    finish: "Laminado brillo",
    overrides: {
      input_F3: "1",
      input_F5: "1",
      input_F5_1: "1",
      input_F7: "1",
      input_F7_1: "1",
      input_F37: "3",
      input_F38: "2",
      input_F39: "1",
    },
  },
  {
    id: "a4-hardcover-gloss",
    label: "A4 · Tapa dura brillo",
    format: "A4",
    binding: "Tapa dura",
    finish: "Laminado brillo",
    overrides: {
      input_F3: "1",
      input_F5: "1",
      input_F5_1: "1",
      input_F7: "7",
      input_F7_7: "16",
      input_F37: "4",
      input_F38: "2",
      input_F39: "2",
    },
  },
] as const;

function parseSpanishNumber(value: string | undefined) {
  if (!value) {
    return 0;
  }

  return Number(value.replace(/\./g, "").replace(",", ".").replace(/[^\d.-]/g, ""));
}

function extractFirstEuroAmount(value: string | undefined) {
  if (!value) {
    return 0;
  }

  const match = value.match(/(\d[\d.,]*)\s*€/);
  return match ? parseSpanishNumber(match[1]) : parseSpanishNumber(value);
}

function decodeResponse(
  buffer: ArrayBuffer,
  contentType: string | null,
) {
  const charsetMatch = contentType?.match(/charset=([^;]+)/i);
  const charset = charsetMatch?.[1]?.trim().toLowerCase();

  if (charset?.includes("8859-1") || charset?.includes("latin1")) {
    return new TextDecoder("latin1").decode(buffer);
  }

  return new TextDecoder("utf-8").decode(buffer);
}

async function fetchText(url: string) {
  const response = await fetch(url, {
    headers: REQUEST_HEADERS,
    cache: "no-store",
    signal: AbortSignal.timeout(20_000),
  });

  if (!response.ok) {
    throw new Error(`No se pudo cargar ${url} (${response.status})`);
  }

  const buffer = await response.arrayBuffer();
  return decodeResponse(buffer, response.headers.get("content-type"));
}

async function postForm(url: string, body: URLSearchParams) {
  const response = await fetch(url, {
    method: "POST",
    headers: {
      ...REQUEST_HEADERS,
      "Content-Type": "application/x-www-form-urlencoded; charset=UTF-8",
    },
    cache: "no-store",
    body: body.toString(),
    signal: AbortSignal.timeout(20_000),
  });

  if (!response.ok) {
    throw new Error(`No se pudo consultar ${url} (${response.status})`);
  }

  const buffer = await response.arrayBuffer();
  return decodeResponse(buffer, response.headers.get("content-type"));
}

function parseDefaultForm(html: string, formName: string) {
  const $ = load(html);
  const form = $(`form[name="${formName}"]`).first();

  if (!form.length) {
    throw new Error(`No se encontro el formulario ${formName}`);
  }

  const params = new URLSearchParams();

  form.find("input, select, textarea").each((_, element) => {
    const field = $(element);
    const name = field.attr("name");

    if (!name) {
      return;
    }

    const tagName = element.tagName.toLowerCase();
    const type = (field.attr("type") ?? "").toLowerCase();

    if (tagName === "select") {
      const selectedOption = field.find("option[selected]").first();
      const option =
        selectedOption.length > 0 ? selectedOption : field.find("option").first();

      params.set(name, option.attr("value") ?? "");
      return;
    }

    if (tagName === "textarea") {
      params.set(name, field.text());
      return;
    }

    if (type === "radio" || type === "checkbox") {
      if (field.is("[checked]")) {
        params.set(name, field.attr("value") ?? "on");
      }

      return;
    }

    params.set(name, field.attr("value") ?? "");
  });

  for (const name of [
    "input_F35",
    "IDCALCULADORA",
    "IDPRESUPUESTOORIGEN",
    "IDPEDIDOORIGEN",
    "IDELEMENTOORIGEN",
    "ANTIRECARGA",
  ]) {
    const field = $(`[name="${name}"]`).last();

    if (field.length && !params.has(name)) {
      params.set(name, field.attr("value") ?? "");
    }
  }

  return params;
}

function applyPrintcolorBaseOverrides(params: URLSearchParams) {
  params.set("input_F9", "Radar competencia");
  params.set("input_F1", "50");
  params.set("input_F4", "1");
  params.set("input_F2", "100");
  params.set("input_F27", "0");
  params.set("NUMPAGINASTOTAL", "100");
  params.set("input_F29", "N");
  params.set("input_F47", "N");
  params.set("input_F15", "N");
  params.set("input_F16", "0");
  params.set("input_F45", "N");
  params.set("input_F46", "0");
  params.set("input_F34", "S");
  params.set("input_F11", "S");
  params.set("CUPON", "");
  params.set("input_F35", "N");
}

async function collectPrintcolorScenarios() {
  const html = await fetchText(PRINTCOLOR_PAGE_URL);
  const defaults = parseDefaultForm(html, "fcalculadora");
  const scenarios: LivePrintcolorScenario[] = [];

  for (const scenario of PRINTCOLOR_SCENARIOS) {
    const body = new URLSearchParams(defaults.toString());

    applyPrintcolorBaseOverrides(body);

    for (const [key, value] of Object.entries(scenario.overrides)) {
      body.set(key, value);
    }

    const xml = await postForm(PRINTCOLOR_PRICE_URL, body);
    const parsed = XML_PARSER.parse(xml);
    const instant = parsed?.INSTANTPRECIO;
    const configuration = instant?.CONFIGURACION;
    const amounts = instant?.IMPORTES;

    if (!configuration || !amounts) {
      throw new Error(`Printcolor no devolvio importes para ${scenario.label}`);
    }

    scenarios.push({
      id: scenario.id,
      label: scenario.label,
      format: configuration.VALFORMATO,
      binding: configuration.VALENCUADERNACION,
      finish: configuration.VALLAMINADOPORTADA,
      quantity: Number(configuration.VALEJEMPLARES),
      pages: Number(configuration.VALPAGINAS),
      paper: `${configuration.VALTIPOPAPEL} ${configuration.VALGRAMAJE}`,
      totalExVat: parseSpanishNumber(amounts.BASE),
      totalIncVat: parseSpanishNumber(amounts.TOTAL),
      unitExVat: parseSpanishNumber(amounts.BASEEJEMPLAR),
      unitIncVat: parseSpanishNumber(amounts.TOTALEJEMPLAR),
      sourceUrl: PRINTCOLOR_PAGE_URL,
    });
  }

  return {
    status: "ok" as const,
    sourceUrl: PRINTCOLOR_PAGE_URL,
    scenarios,
  };
}

function buildPricePoint(
  label: string,
  amount: number,
  vatMode: VatMode,
  note: string,
): LivePricePoint {
  return {
    label,
    amount,
    vatMode,
    note,
  };
}

async function collectNumanciaSignal(): Promise<LiveEditorialSignal> {
  const url = "https://editorialnumancia.com/packs-de-autoedicion/";
  const html = await fetchText(url);
  const $ = load(html);
  const cards = $(".elementor-price-table");
  const pricePoints: LivePricePoint[] = [];

  cards.each((index, element) => {
    if (index > 2) {
      return false;
    }

    const card = $(element);
    const heading = card.find(".elementor-price-table__heading").text().replace(/\s+/g, " ").trim();
    const priceText = card
      .find(".elementor-price-table__integer-part")
      .text()
      .replace(/\s+/g, " ")
      .trim();
    const amount = extractFirstEuroAmount(priceText);
    const detail = card.find(".elementor-price-table__feature-inner span").slice(0, 4).map((_, item) => {
      return $(item).text().replace(/\s+/g, " ").trim();
    }).get().join(" · ");

    if (heading && amount) {
      pricePoints.push(
        buildPricePoint(heading, amount, "excluded", detail || "Pack editorial con tirada incluida."),
      );
    }
  });

  return {
    id: "numancia",
    name: "Editorial Numancia",
    status: pricePoints.length >= 2 ? "ok" : "warning",
    summary: "Packs cerrados detectados correctamente desde la pagina publica.",
    pricePoints,
    sourceUrl: url,
  };
}

async function collectLetrameSignal(): Promise<LiveEditorialSignal> {
  const url = "https://letrame.com/publicar-un-libro-tarifas/";
  const html = await fetchText(url);
  const match = html.match(/"price"\s*:\s*"([\d.]+)"/i);
  const amount = match ? Number(match[1]) : 0;

  return {
    id: "letrame",
    name: "Letrame",
    status: amount ? "ok" : "warning",
    summary: "Precio base extraido desde el JSON-LD de producto de la pagina de tarifas.",
    pricePoints: amount
      ? [
          buildPricePoint(
            "Tarifa base publicada",
            amount,
            "unknown",
            "La pagina estructurada expone una oferta base, pero no aclara el IVA en el dato extraido.",
          ),
        ]
      : [],
    sourceUrl: url,
  };
}

async function collectCirculoRojoSignal(): Promise<LiveEditorialSignal> {
  const url = "https://editorialcirculorojo.com/tarifas-publicar-un-libro/";
  const html = await fetchText(url);
  const $ = load(html);
  const pricePoints: LivePricePoint[] = [];

  $("span.elementor-heading-title").each((_, element) => {
    const title = $(element).text().replace(/\s+/g, " ").trim().toUpperCase();

    if (title !== "300 PÁGINAS") {
      return;
    }

    const block = $(element).closest(".e-con-inner");
    const subtitle = block
      .find("span.elementor-heading-title")
      .filter((__, item) => $(item).text().includes("15X21"))
      .first()
      .text()
      .replace(/\s+/g, " ")
      .trim();

    block.find(".elementor-price-list-item").slice(0, 3).each((__, item) => {
      const quantity = $(item)
        .find(".elementor-price-list-title")
        .text()
        .replace(/\s+/g, " ")
        .trim();
      const price = parseSpanishNumber(
        $(item).find(".elementor-price-list-price").text().replace(/\s+/g, " ").trim(),
      );

      if (quantity && price) {
        pricePoints.push(
          buildPricePoint(
            `${quantity} · ${subtitle || "Edicion papel 15x21"}`,
            price,
            "unknown",
            "Referencia publica tomada del bloque de 300 paginas.",
          ),
        );
      }
    });

    return false;
  });

  return {
    id: "circulo-rojo",
    name: "Circulo Rojo",
    status: pricePoints.length >= 3 ? "ok" : "warning",
    summary: "Ejemplos de 300 paginas / 15x21 detectados en la pagina publica de tarifas.",
    pricePoints,
    sourceUrl: url,
  };
}

async function collectImprimirMiLibroSignal(): Promise<LivePrintShopSignal> {
  const url = "https://www.imprimirmilibro.es/encarga_tu_libro/paso1/";
  const html = await fetchText(url);
  const checks = [
    html.includes("A4"),
    html.includes("A5"),
    html.includes("Fresada"),
    html.includes("Brillo"),
    html.includes("Estucado 100 gr"),
  ];

  return {
    id: "imprimir-mi-libro",
    name: "ImprimirMiLibro",
    status: checks.every(Boolean) ? "ok" : "warning",
    summary:
      "El configurador publico sigue mostrando A4/A5, fresada, brillo y opciones de papel compatibles con la futura captura de precios.",
    checks: [
      "A4 detectado",
      "A5 detectado",
      "Fresada detectada",
      "Laminado brillo detectado",
      "Papel estucado detectado",
    ],
    sourceUrl: url,
  };
}

async function collectImprimeLibrosSignal(): Promise<LivePrintShopSignal> {
  const url = "https://new.imprimelibros.com/presupuestador/";
  const html = await fetchText(url);
  const checks = [html.includes("presupuestador"), html.includes("ejemplares")];

  return {
    id: "imprime-libros",
    name: "Imprime Libros",
    status: checks.every(Boolean) ? "ok" : "warning",
    summary:
      "El presupuestador publico sigue accesible, pero requiere una segunda fase de mapeo fino para cotizacion automatica.",
    checks: ["Presupuestador accesible", "Flujo orientado a tiradas detectado"],
    sourceUrl: url,
  };
}

async function collectCoolLibriSignal(): Promise<LivePrintShopSignal> {
  const url = "https://www.coollibri.es/presupuesto-a-medida";
  const html = await fetchText(url);
  const checks = [
    html.includes("A5 (14,8x21 cm)"),
    html.includes("A4 (21x29,7 cm)"),
    html.includes("Con cubierta dura"),
    html.includes("brillante"),
    html.includes("Papel interior"),
  ];

  return {
    id: "coollibri",
    name: "CoolLibri",
    status: checks.every(Boolean) ? "ok" : "warning",
    summary:
      "El formulario sigue publicando formato, tipo de encuadernacion, papel y acabado, por lo que es un buen candidato para la siguiente automatizacion de precio.",
    checks: [
      "A5 detectado",
      "A4 detectado",
      "Tapa dura detectada",
      "Acabado brillante detectado",
      "Papel interior detectado",
    ],
    sourceUrl: url,
  };
}

async function collectPromotionSignals(): Promise<LivePromotionSignal[]> {
  const coolLibriUrl = "https://www.coollibri.es/presupuesto-a-medida";
  const html = await fetchText(coolLibriUrl);
  const detected = html.includes("descuento de un 10%");

  return promotionSignals.map((signal) => {
    if (signal.companyId === "coollibri") {
      return {
        id: signal.id,
        companyName: signal.companyName,
        title: signal.title,
        status: detected ? "active" : "monitoring",
        detail: detected
          ? "La promo ecologica del 10% sigue visible en la pagina publica."
          : "No se ha detectado en esta pasada la promo ecologica del 10%, conviene revisarla manualmente.",
        sourceUrl: coolLibriUrl,
      };
    }

    return {
      id: signal.id,
      companyName: signal.companyName,
      title: signal.title,
      status: signal.status,
      detail: signal.detail,
      sourceUrl: signal.sourceUrl,
    };
  });
}

async function settle<T>(label: string, task: Promise<T>, warnings: string[]) {
  try {
    return await task;
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    warnings.push(`${label}: ${message}`);
    return null;
  }
}

export async function runCompetitionAnalysis(): Promise<CompetitionAnalysisRun> {
  const startedAt = Date.now();
  const warnings: string[] = [];

  const [printcolor, numancia, letrame, circuloRojo, imprimirMiLibro, imprimeLibros, coolLibri, promotions] =
    await Promise.all([
      settle("Printcolor", collectPrintcolorScenarios(), warnings),
      settle("Editorial Numancia", collectNumanciaSignal(), warnings),
      settle("Letrame", collectLetrameSignal(), warnings),
      settle("Circulo Rojo", collectCirculoRojoSignal(), warnings),
      settle("ImprimirMiLibro", collectImprimirMiLibroSignal(), warnings),
      settle("Imprime Libros", collectImprimeLibrosSignal(), warnings),
      settle("CoolLibri", collectCoolLibriSignal(), warnings),
      settle("Promociones", collectPromotionSignals(), warnings),
    ]);

  const editorials = [numancia, letrame, circuloRojo].filter(Boolean) as LiveEditorialSignal[];
  const printShops = [imprimirMiLibro, imprimeLibros, coolLibri].filter(Boolean) as LivePrintShopSignal[];
  const printcolorResult =
    printcolor ??
    ({
      status: "error",
      sourceUrl: PRINTCOLOR_PAGE_URL,
      scenarios: [],
    } as const);

  return {
    generatedAt: new Date().toISOString(),
    durationMs: Date.now() - startedAt,
    summary: {
      sourcesChecked: editorials.length + printShops.length + 1,
      liveQuotesCaptured:
        printcolorResult.scenarios.length +
        editorials.reduce((total, item) => total + item.pricePoints.length, 0),
      promotionsTracked: promotions?.length ?? 0,
      warnings,
    },
    printcolor: printcolorResult,
    editorials,
    printShops,
    promotions: promotions ?? [],
  };
}
