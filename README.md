# Radar Competencia Printcolor

Dashboard interactivo para vigilar la competencia directa de:

- `Editorial Numancia` frente a otras editoriales espanolas.
- `Printcolor` frente a imprentas de libros en Espana.

La v1 esta pensada como una base realista y util para decision interna. No intenta fingir una comparativa perfecta donde el mercado no publica suficiente detalle.

## Alcance actual

- Pais: `Espana`
- Regla de precio: priorizar `sin IVA`
- Promociones y cupones: se muestran `por separado`
- Escenarios objetivo:
  - `A5 · tapa blanda · laminado brillo`
  - `A5 · tapa dura · laminado brillo`
  - `A4 · tapa blanda · laminado brillo`
  - `A4 · tapa dura · laminado brillo`
- Baseline operativo de la v1 para capturas de imprenta:
  - `50 ejemplares`
  - `100 paginas interiores B/N`
  - `cubierta color`

## Que resuelve esta version

- Separa claramente `Editoriales` e `Imprentas`.
- Distingue entre:
  - `precio confirmado`
  - `precio parcial`
  - `precio pendiente`
- No mezcla `precio base` con `promociones`.
- Marca cuando el `IVA no esta especificado`, evitando comparativas enganosas.
- Prioriza informacion estrategica:
  - claridad del pack
  - amplitud de servicios
  - visibilidad de canales de distribucion
  - facilidad de automatizacion
  - huecos de normalizacion
- El boton `Analizar competencia` ya ejecuta una pasada real sobre fuentes publicas.
- `Printcolor` ya cotiza automaticamente los 4 escenarios canonicos:
  - `A5 · tapa blanda · brillo`
  - `A5 · tapa dura · brillo`
  - `A4 · tapa blanda · brillo`
  - `A4 · tapa dura · brillo`

## Competidores incluidos

### Editoriales

- `Editorial Numancia` (referencia interna)
- `Letrame`
- `Circulo Rojo`
- `Punto Rojo Libros`
- `Caligrama`

### Imprentas

- `Printcolor` (referencia interna)
- `ImprimirMiLibro`
- `Imprime Libros`
- `CoolLibri`
- `Podiprint` como benchmark de apoyo

## Fuentes publicas ya integradas

- [Printcolor calculadora](https://www.printcolorweb.com/printcolor/imprimir-libros-editoriales)
- [Editorial Numancia packs](https://editorialnumancia.com/packs-de-autoedicion/)
- [Editorial Numancia servicios](https://editorialnumancia.com/servicios-editoriales/)
- [Letrame tarifas](https://letrame.com/publicar-un-libro-tarifas/)
- [Letrame autopublicar](https://letrame.com/autopublicar-un-libro/)
- [Circulo Rojo tarifas](https://editorialcirculorojo.com/tarifas-publicar-un-libro/)
- [Punto Rojo tarifas](https://puntorojolibros.com/tarifas/)
- [Caligrama guia PDF](https://www.caligramaeditorial.com/hubfs/Caligrama/Gu%C3%ADa%20Publicaci%C3%B3n%20v12.pdf?hsLang=es)
- [ImprimirMiLibro configurador](https://www.imprimirmilibro.es/encarga_tu_libro/paso1/)
- [Imprime Libros presupuestador](https://new.imprimelibros.com/presupuestador/)
- [CoolLibri presupuesto](https://www.coollibri.es/presupuesto-a-medida)
- [Podiprint](https://www.podiprint.com/)

## Limitaciones conscientes

- No todos los competidores publican `IVA`, `papel`, `acabado` y `encuadernacion` con el mismo nivel de detalle.
- `Punto Rojo` y `Caligrama` estan incluidos estrategicamente, pero requieren una segunda fase de extraccion.
- La comparativa de imprenta solo muestra `precios confirmados` cuando hay captura real homologable.
- La dificultad principal del proyecto no es raspar HTML, sino `normalizar` equivalencias para que el ranking sea fiable.
- En esta iteracion, el precio automatizado completo ya existe para `Printcolor`; el resto de imprentas se valida por capacidad publica y se deja preparado para una segunda fase de cotizacion.

## Siguiente fase recomendada

1. Automatizar `Printcolor`, `ImprimirMiLibro` y `CoolLibri` con navegador.
2. Guardar snapshots mensuales de:
   - precio
   - papel
   - acabado
   - IVA
   - promos
3. Crear parser OCR/PDF para `Punto Rojo` y `Caligrama`.
4. Generar un informe mensual con:
   - cambios de precio
   - cambios de servicio
   - movimientos promocionales
   - conclusion estrategica

## Desarrollo local

```bash
npm install
npm run dev
```

Abrir [http://localhost:3000](http://localhost:3000).

## Analisis y snapshots

Para lanzar una pasada manual y guardar snapshot local:

```bash
npm run analyze:competition
```

Esto genera:

- `output/competition/latest.json`
- `output/competition/analysis-<timestamp>.json`

La API usada por el dashboard esta disponible en:

- `GET /api/analyze`
- `POST /api/analyze`
