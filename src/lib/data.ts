import {
  type AutomationMilestone,
  type CanonicalScenario,
  type EditorialCompetitor,
  editorialServiceKeys,
  type PriceEvidence,
  type PrintCompetitor,
  printCapabilityKeys,
  type PromotionSignal,
  type QuoteSample,
  type StrategicInsight,
} from "@/lib/types";

export const projectScope = {
  country: "Espana",
  pricingRule: "Comparativa priorizada sin IVA; promociones y cupones se muestran por separado.",
  editorialReference: "Editorial Numancia",
  printReference: "Printcolor",
  baselineAssumption:
    "La v1 usa como baseline operativo 50 ejemplares, 100 paginas interiores B/N y cubierta color para capturas de imprenta. Los escenarios canonicos A5/A4 en tapa blanda y tapa dura con laminado brillo quedan definidos aunque no todos tienen precio confirmado todavia.",
  updatedAt: "2026-04-01",
};

export const editorialServiceLabels = {
  advisory: "Asesoria editorial",
  correction: "Correccion",
  layout: "Maquetacion",
  coverDesign: "Diseno de cubierta",
  isbnDeposit: "ISBN y deposito legal",
  ebook: "Ebook",
  distribution: "Distribucion",
  promotion: "Promocion",
  printRun: "Tirada impresa",
} satisfies Record<(typeof editorialServiceKeys)[number], string>;

export const printCapabilityLabels = {
  a5: "Formato A5",
  a4: "Formato A4",
  softcoverGloss: "Tapa blanda brillo",
  hardcoverGloss: "Tapa dura brillo",
  paperSelection: "Seleccion de papel",
  publicCalculator: "Calculadora o formulario publico",
} satisfies Record<(typeof printCapabilityKeys)[number], string>;

const numanciaPricing: PriceEvidence[] = [
  {
    label: "Pack basico · 50 ejemplares",
    amount: 390,
    currency: "EUR",
    vatMode: "excluded",
    note: "15x23 cm, hasta 200 paginas, B/N interior, papel novela 80 gr, tapa blanda fresada y cubierta laminada brillo.",
    sourceUrl: "https://editorialnumancia.com/packs-de-autoedicion/",
    capturedAt: "2026-04-01",
  },
  {
    label: "Pack medio · 100 ejemplares",
    amount: 690,
    currency: "EUR",
    vatMode: "excluded",
    note: "Incluye ebook, promocion en RRSS/blog y distribucion bajo demanda en DILVE/FNAC/Corte Ingles/Casa del Libro.",
    sourceUrl: "https://editorialnumancia.com/packs-de-autoedicion/",
    capturedAt: "2026-04-01",
  },
  {
    label: "Pack avanzado · 200 ejemplares",
    amount: 990,
    currency: "EUR",
    vatMode: "excluded",
    note: "La pagina publica muestra el pack de 200 ejemplares como la opcion alta del comparador.",
    sourceUrl: "https://editorialnumancia.com/packs-de-autoedicion/",
    capturedAt: "2026-04-01",
  },
];

export const editorialCompetitors: EditorialCompetitor[] = [
  {
    id: "numancia",
    name: "Editorial Numancia",
    role: "internal-benchmark",
    pricingModel: "Packs cerrados por tirada y alcance editorial.",
    pricingTransparency: "confirmed",
    confidence: "confirmed",
    services: {
      advisory: "included",
      correction: "unclear",
      layout: "included",
      coverDesign: "included",
      isbnDeposit: "included",
      ebook: "optional",
      distribution: "included",
      promotion: "optional",
      printRun: "included",
    },
    pricingEvidence: numanciaPricing,
    strengths: [
      "Entrada muy clara en precio y con tirada fisica incluida desde el primer pack.",
      "Comunica de forma visible ISBN, deposito legal, maquetacion y venta online.",
      "El pack medio ya escala a ebook, RRSS y canales DILVE.",
    ],
    watchouts: [
      "La correccion no aparece tan explicita como en Letrame.",
      "La propuesta esta muy anclada a 15x23 cm y hasta 200 paginas en la comunicacion publica.",
    ],
    sourceLinks: [
      {
        label: "Packs de autoedicion",
        url: "https://editorialnumancia.com/packs-de-autoedicion/",
        capturedAt: "2026-04-01",
      },
      {
        label: "Servicios editoriales",
        url: "https://editorialnumancia.com/servicios-editoriales/",
        capturedAt: "2026-04-01",
      },
    ],
  },
  {
    id: "letrame",
    name: "Letrame",
    role: "direct-competitor",
    pricingModel: "Tarifa base estructurada y portfolio editorial amplio.",
    pricingTransparency: "confirmed",
    confidence: "confirmed",
    services: {
      advisory: "included",
      correction: "included",
      layout: "included",
      coverDesign: "included",
      isbnDeposit: "included",
      ebook: "included",
      distribution: "included",
      promotion: "included",
      printRun: "included",
    },
    pricingEvidence: [
      {
        label: "Tarifa base publicada",
        amount: 499,
        currency: "EUR",
        vatMode: "unknown",
        note: "El JSON-LD de producto publica 499 EUR como oferta base, pero la pagina no aclara IVA en el fragmento estructurado.",
        sourceUrl: "https://letrame.com/publicar-un-libro-tarifas/",
        capturedAt: "2026-04-01",
      },
    ],
    strengths: [
      "Comunica mejor que Numancia los bloques de correccion, maquetacion, cubierta, impresion y promocion.",
      "Habla explicitamente de 4 formatos: impreso, bajo demanda, ebook y audiolibro.",
      "Distribucion nacional e internacional muy visible en la propuesta comercial.",
    ],
    watchouts: [
      "El precio base publicado no explicita si el IVA esta incluido o no.",
      "La pagina habla de amplitud de servicio, pero no desglosa una matriz tan cerrada de packs por tirada como Numancia.",
    ],
    sourceLinks: [
      {
        label: "Tarifas Letrame",
        url: "https://letrame.com/publicar-un-libro-tarifas/",
        capturedAt: "2026-04-01",
      },
      {
        label: "Autopublicar con Letrame",
        url: "https://letrame.com/autopublicar-un-libro/",
        capturedAt: "2026-04-01",
      },
    ],
  },
  {
    id: "circulo-rojo",
    name: "Circulo Rojo",
    role: "direct-competitor",
    pricingModel: "Servicios editoriales con ejemplos publicos por tirada.",
    pricingTransparency: "confirmed",
    confidence: "confirmed",
    services: {
      advisory: "included",
      correction: "unclear",
      layout: "included",
      coverDesign: "included",
      isbnDeposit: "included",
      ebook: "unclear",
      distribution: "included",
      promotion: "included",
      printRun: "included",
    },
    pricingEvidence: [
      {
        label: "Ejemplo publico · 300 paginas · 15x21 · 50 ejemplares",
        amount: 475,
        currency: "EUR",
        vatMode: "unknown",
        note: "La pagina publica un bloque de edicion papel 15x21 con 300 paginas y escalado por ejemplares.",
        sourceUrl: "https://editorialcirculorojo.com/tarifas-publicar-un-libro/",
        capturedAt: "2026-04-01",
      },
      {
        label: "Ejemplo publico · 300 paginas · 15x21 · 100 ejemplares",
        amount: 695,
        currency: "EUR",
        vatMode: "unknown",
        note: "Mismo bloque publico de 300 paginas / edicion papel 15x21.",
        sourceUrl: "https://editorialcirculorojo.com/tarifas-publicar-un-libro/",
        capturedAt: "2026-04-01",
      },
      {
        label: "Ejemplo publico · 300 paginas · 15x21 · 200 ejemplares",
        amount: 1070,
        currency: "EUR",
        vatMode: "unknown",
        note: "Referencia util para detectar su agresividad cuando crece la tirada.",
        sourceUrl: "https://editorialcirculorojo.com/tarifas-publicar-un-libro/",
        capturedAt: "2026-04-01",
      },
    ],
    strengths: [
      "Amenaza fuerte en distribucion, ferias, marketing y seguimiento de ventas.",
      "Comunica atencion personalizada, departamento de lectura y gestiones legales.",
      "Hace visibles ejemplos de tirada, algo muy util para competir en percepcion de transparencia.",
    ],
    watchouts: [
      "El IVA no queda explicitado en los ejemplos capturados.",
      "El encaje exacto con el alcance de Numancia requiere normalizar paginas, formato y servicios incluidos.",
    ],
    sourceLinks: [
      {
        label: "Tarifas Circulo Rojo",
        url: "https://editorialcirculorojo.com/tarifas-publicar-un-libro/",
        capturedAt: "2026-04-01",
      },
    ],
  },
  {
    id: "punto-rojo",
    name: "Punto Rojo Libros",
    role: "direct-competitor",
    pricingModel: "Tarifas publicas visibles pero no estructuradas en HTML de forma robusta.",
    pricingTransparency: "partial",
    confidence: "partial",
    services: {
      advisory: "unclear",
      correction: "unclear",
      layout: "unclear",
      coverDesign: "unclear",
      isbnDeposit: "unclear",
      ebook: "unclear",
      distribution: "unclear",
      promotion: "unclear",
      printRun: "unclear",
    },
    pricingEvidence: [],
    strengths: [
      "Tiene pagina dedicada de tarifas, por lo que es competidor monitorizable.",
      "Es buen candidato para una segunda fase con OCR o captura visual.",
    ],
    watchouts: [
      "No hay extraccion robusta lista para comparativa automatica fiable en esta v1.",
    ],
    sourceLinks: [
      {
        label: "Tarifas Punto Rojo",
        url: "https://puntorojolibros.com/tarifas/",
        capturedAt: "2026-04-01",
      },
    ],
  },
  {
    id: "caligrama",
    name: "Caligrama",
    role: "direct-competitor",
    pricingModel: "Guia PDF publica de publicacion, pendiente de extraccion automatica.",
    pricingTransparency: "partial",
    confidence: "partial",
    services: {
      advisory: "unclear",
      correction: "unclear",
      layout: "unclear",
      coverDesign: "unclear",
      isbnDeposit: "unclear",
      ebook: "unclear",
      distribution: "unclear",
      promotion: "unclear",
      printRun: "unclear",
    },
    pricingEvidence: [],
    strengths: [
      "La existencia de una guia PDF publica facilita un monitor de cambios mensual.",
      "Marca editorial de alta percepcion, relevante a nivel estrategico aunque la extraccion actual este pendiente.",
    ],
    watchouts: [
      "Sin parser PDF listo, la comparativa precisa sigue siendo manual.",
    ],
    sourceLinks: [
      {
        label: "Guia de publicacion Caligrama",
        url: "https://www.caligramaeditorial.com/hubfs/Caligrama/Gu%C3%ADa%20Publicaci%C3%B3n%20v12.pdf?hsLang=es",
        capturedAt: "2026-04-01",
      },
    ],
  },
];

export const printCompetitors: PrintCompetitor[] = [
  {
    id: "printcolor",
    name: "Printcolor",
    role: "internal-benchmark",
    calculatorType: "Calculadora web publica con resultado directo.",
    automationReadiness: "high",
    quoteCoverage: "partial",
    capabilities: {
      a5: "confirmed",
      a4: "confirmed",
      softcoverGloss: "partial",
      hardcoverGloss: "partial",
      paperSelection: "confirmed",
      publicCalculator: "confirmed",
    },
    notes: [
      "Ya tiene evidencia viva de precio sin IVA capturada en navegador.",
      "Es el mejor punto de partida para la normalizacion de escenarios y el diff mensual.",
    ],
    sourceLinks: [
      {
        label: "Calculadora de impresion de libros",
        url: "https://www.printcolorweb.com/printcolor/imprimir-libros-editoriales",
        capturedAt: "2026-04-01",
      },
    ],
  },
  {
    id: "imprimir-mi-libro",
    name: "ImprimirMiLibro",
    role: "direct-competitor",
    calculatorType: "Configurador web paso a paso.",
    automationReadiness: "high",
    quoteCoverage: "pending",
    capabilities: {
      a5: "confirmed",
      a4: "confirmed",
      softcoverGloss: "confirmed",
      hardcoverGloss: "pending",
      paperSelection: "confirmed",
      publicCalculator: "confirmed",
    },
    notes: [
      "El HTML publica A4, A5, papel blanco/ahuesado/estucado, encuadernacion fresada y laminado brillo.",
      "Falta cerrar captura de precio final para incorporarlo al benchmark inicial.",
    ],
    sourceLinks: [
      {
        label: "Paso 1 configurador",
        url: "https://www.imprimirmilibro.es/encarga_tu_libro/paso1/",
        capturedAt: "2026-04-01",
      },
    ],
  },
  {
    id: "imprime-libros",
    name: "Imprime Libros",
    role: "direct-competitor",
    calculatorType: "Presupuestador publico orientado a tiradas.",
    automationReadiness: "medium",
    quoteCoverage: "pending",
    capabilities: {
      a5: "partial",
      a4: "partial",
      softcoverGloss: "partial",
      hardcoverGloss: "partial",
      paperSelection: "partial",
      publicCalculator: "confirmed",
    },
    notes: [
      "Pagina valida para presupuestar tiradas superiores a 30 ejemplares.",
      "La automatizacion requerira mapear mejor su flujo y validaciones.",
    ],
    sourceLinks: [
      {
        label: "Presupuestador",
        url: "https://new.imprimelibros.com/presupuestador/",
        capturedAt: "2026-04-01",
      },
    ],
  },
  {
    id: "coollibri",
    name: "CoolLibri",
    role: "direct-competitor",
    calculatorType: "Formulario de presupuesto con formatos, encuadernacion y papel visibles.",
    automationReadiness: "medium",
    quoteCoverage: "pending",
    capabilities: {
      a5: "confirmed",
      a4: "confirmed",
      softcoverGloss: "confirmed",
      hardcoverGloss: "confirmed",
      paperSelection: "confirmed",
      publicCalculator: "confirmed",
    },
    notes: [
      "La pagina expone A5/A4, cubierta rustica o dura, papel interior y acabados de cubierta.",
      "Muy buen candidato para comparar tapa dura brillo en cuanto se cierre el scraper.",
    ],
    sourceLinks: [
      {
        label: "Presupuesto a medida",
        url: "https://www.coollibri.es/presupuesto-a-medida",
        capturedAt: "2026-04-01",
      },
    ],
  },
  {
    id: "podiprint",
    name: "Podiprint",
    role: "benchmark",
    calculatorType: "Modelo mas cercano a POD y distribucion que a calculadora directa abierta.",
    automationReadiness: "low",
    quoteCoverage: "pending",
    capabilities: {
      a5: "partial",
      a4: "partial",
      softcoverGloss: "pending",
      hardcoverGloss: "pending",
      paperSelection: "pending",
      publicCalculator: "partial",
    },
    notes: [
      "Conviene usarlo como benchmark estrategico, no como primer comparador automatico.",
    ],
    sourceLinks: [
      {
        label: "Podiprint",
        url: "https://www.podiprint.com/",
        capturedAt: "2026-04-01",
      },
    ],
  },
];

export const canonicalScenarios: CanonicalScenario[] = [
  {
    id: "a5-softcover-gloss",
    label: "A5 · Tapa blanda brillo",
    format: "A5",
    binding: "Tapa blanda",
    finish: "Laminado brillo",
    defaultQuantity: 50,
    defaultPages: 100,
    interior: "Interior B/N",
    cover: "Cubierta color",
    status: "partial",
    note: "Escenario objetivo confirmado para producto, con cobertura de datos todavia parcial.",
  },
  {
    id: "a5-hardcover-gloss",
    label: "A5 · Tapa dura brillo",
    format: "A5",
    binding: "Tapa dura",
    finish: "Laminado brillo",
    defaultQuantity: 50,
    defaultPages: 100,
    interior: "Interior B/N",
    cover: "Cubierta color",
    status: "pending",
    note: "Necesita normalizacion fina porque no todos los competidores publican tapa dura de forma equivalente.",
  },
  {
    id: "a4-softcover-gloss",
    label: "A4 · Tapa blanda brillo",
    format: "A4",
    binding: "Tapa blanda",
    finish: "Laminado brillo",
    defaultQuantity: 50,
    defaultPages: 100,
    interior: "Interior B/N",
    cover: "Cubierta color",
    status: "partial",
    note: "Compatible con los flujos publicos de varias imprentas, pero faltan precios confirmados comparables.",
  },
  {
    id: "a4-hardcover-gloss",
    label: "A4 · Tapa dura brillo",
    format: "A4",
    binding: "Tapa dura",
    finish: "Laminado brillo",
    defaultQuantity: 50,
    defaultPages: 100,
    interior: "Interior B/N",
    cover: "Cubierta color",
    status: "pending",
    note: "Es el escenario mas delicado de automatizar y el mejor para diferenciarse cuando este capturado.",
  },
];

export const quoteSamples: QuoteSample[] = [
  {
    id: "printcolor-live-a5-100p-50u",
    companyId: "printcolor",
    companyName: "Printcolor",
    configuration: "A5 · 50 ejemplares · 100 paginas interiores B/N · cubierta color",
    quantity: 50,
    pages: 100,
    paper: "Estucado mate 90 gr",
    priceExVat: 165.08,
    unitPriceExVat: 3.302,
    vatMode: "excluded",
    status: "confirmed",
    capturedAt: "2026-04-01",
    note: "Precio confirmado en navegador desde la calculadora publica. Aun no se ha cerrado la variante exacta de laminado brillo del escenario canonico.",
    sourceUrl: "https://www.printcolorweb.com/printcolor/imprimir-libros-editoriales",
  },
];

export const promotionSignals: PromotionSignal[] = [
  {
    id: "coollibri-eco-discount",
    companyId: "coollibri",
    companyName: "CoolLibri",
    title: "Descuento ecologico del 10%",
    status: "active",
    detail:
      "La pagina informa de un 10% de descuento en cantidades 4, 8, 12, 16 y 20 para optimizar consumo de papel.",
    applicability: "No aplica al baseline de 50 ejemplares, pero debe monitorizarse como promo estructural.",
    sourceUrl: "https://www.coollibri.es/presupuesto-a-medida",
  },
  {
    id: "no-coupon-detected-printcolor",
    companyId: "printcolor",
    companyName: "Printcolor",
    title: "Sin cupon publico verificado",
    status: "monitoring",
    detail: "No se ha validado cupon publico activo en la muestra actual.",
    applicability: "Monitor mensual.",
  },
  {
    id: "no-coupon-detected-imprimir-mi-libro",
    companyId: "imprimir-mi-libro",
    companyName: "ImprimirMiLibro",
    title: "Sin cupon publico verificado",
    status: "monitoring",
    detail: "No se ha validado cupon publico activo en la muestra actual.",
    applicability: "Monitor mensual.",
  },
];

export const strategicInsights: StrategicInsight[] = [
  {
    id: "numancia-entry-positioning",
    title: "Numancia gana claridad de entrada, no necesariamente narrativa de servicio",
    impact: "high",
    finding:
      "Numancia comunica packs cerrados y precio neto visible desde 390 EUR + IVA, mientras Letrame y Circulo Rojo comunican mas amplitud de servicio y distribucion.",
    recommendation:
      "Mantener el ancla de precio, pero reforzar en dashboard y web la capa de correccion, canales de venta y promocion para no quedar solo como opcion economica.",
  },
  {
    id: "circulo-rojo-distribution-threat",
    title: "La principal amenaza editorial hoy es distribucion + marketing",
    impact: "high",
    finding:
      "Circulo Rojo destaca seguimiento de ventas, ferias, marketing y gestiones legales con una propuesta muy visible para el autor.",
    recommendation:
      "Responder con una comparativa publica de canales reales, tiempos, margenes y visibilidad conseguida por Numancia/Printcolor.",
  },
  {
    id: "printcolor-automation-advantage",
    title: "Printcolor tiene ventaja tecnica para ser el referente del comparador",
    impact: "high",
    finding:
      "La calculadora de Printcolor ya devuelve precio sin IVA y es perfectamente utilizable como fuente base de benchmarking.",
    recommendation:
      "Automatizar primero Printcolor, ImprimirMiLibro y CoolLibri; dejar Imprime Libros y Podiprint para segunda iteracion.",
  },
  {
    id: "normalization-is-the-real-risk",
    title: "El riesgo real no es el scraping, es la normalizacion",
    impact: "medium",
    finding:
      "Cada competidor cambia papel, formato, tapas y extras, y eso puede falsear cualquier ranking si no se homologa con rigor.",
    recommendation:
      "Trabajar con escenarios canonicos, guardar la equivalencia de papel y bloquear comparativas cuando el IVA o el acabado no esten claros.",
  },
];

export const automationMilestones: AutomationMilestone[] = [
  {
    id: "phase-1",
    phase: "Fase 1 · Normalizacion",
    outcome: "Definir escenarios canonicos, equivalencias de papel y reglas de IVA/promos.",
    whyItMatters: "Evita comparativas falsas y deja listo el modelo de datos mensual.",
  },
  {
    id: "phase-2",
    phase: "Fase 2 · Captura web",
    outcome: "Automatizar Printcolor, ImprimirMiLibro y CoolLibri con navegador.",
    whyItMatters: "Cubres el nucleo de imprentas comparables y generas primeras series historicas.",
  },
  {
    id: "phase-3",
    phase: "Fase 3 · Extraccion editorial",
    outcome: "Parser OCR/PDF para Punto Rojo y Caligrama, y diff de servicios por competidor.",
    whyItMatters: "Completa el mapa editorial y reduce trabajo manual mensual.",
  },
  {
    id: "phase-4",
    phase: "Fase 4 · Reporte estrategico",
    outcome: "Resumen mensual de movimientos de precio, promos y huecos de posicionamiento.",
    whyItMatters: "Convierte el panel en una herramienta real de decision interna, no solo en un scraper.",
  },
];

export const dashboardSources = [
  ...new Map(
    [...editorialCompetitors, ...printCompetitors]
      .flatMap((competitor) => competitor.sourceLinks)
      .map((link) => [link.url, link]),
  ).values(),
];
