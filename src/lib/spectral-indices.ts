/** Curated from awesome-spectral-indices — formulas for common RS indices. */

export interface SpectralIndex {
  id: string;
  short: string;
  name: string;
  formula: string;
  bands: string;
  use: string;
  trap: string;
  eoBrowserHint?: string;
}

export const SPECTRAL_INDICES: SpectralIndex[] = [
  {
    id: "ndvi",
    short: "NDVI",
    name: "Normalized Difference Vegetation Index",
    formula: "(NIR − Red) / (NIR + Red)",
    bands: "S2: B08, B04 · Landsat: B5, B4",
    use: "Vegetation scrape, camp clearing, crop phenology, burn recovery.",
    trap: "Soil brightness and thin cloud shift NDVI. Not a people counter.",
    eoBrowserHint: "3_NDVI",
  },
  {
    id: "ndwi",
    short: "NDWI",
    name: "Normalized Difference Water Index (McFeeters)",
    formula: "(Green − NIR) / (Green + NIR)",
    bands: "S2: B03, B08",
    use: "Standing water, flooding, canal fill, reservoir level cues.",
    trap: "Built-up shadow and wet soil can look like water. Pair with true color.",
  },
  {
    id: "mndwi",
    short: "MNDWI",
    name: "Modified NDWI",
    formula: "(Green − SWIR) / (Green + SWIR)",
    bands: "S2: B03, B11",
    use: "Water vs built-up contrast when NDWI confuses roofs.",
    trap: "Needs SWIR. RGB proxies cannot substitute.",
  },
  {
    id: "nbr",
    short: "NBR",
    name: "Normalized Burn Ratio",
    formula: "(NIR − SWIR) / (NIR + SWIR)",
    bands: "S2: B08, B12",
    use: "Burn severity candidates, fresh scrape next to fire scars.",
    trap: "FIRMS is thermal, not NBR. Do not equate a hotspot with a burn map.",
  },
  {
    id: "ndbi",
    short: "NDBI",
    name: "Normalized Difference Built-up Index",
    formula: "(SWIR − NIR) / (SWIR + NIR)",
    bands: "S2: B11, B08",
    use: "New hardscape, yards, berms, compacted pads.",
    trap: "Bare soil and dry season raise NDBI. Confirm with morphology.",
  },
  {
    id: "ndmi",
    short: "NDMI",
    name: "Normalized Difference Moisture Index",
    formula: "(NIR − SWIR) / (NIR + SWIR)",
    bands: "S2: B08, B11",
    use: "Canopy / soil moisture stress; irrigation cues.",
    trap: "Same band pair family as NBR — read the date and context.",
  },
  {
    id: "bsi",
    short: "BSI",
    name: "Bare Soil Index",
    formula: "((SWIR + Red) − (NIR + Blue)) / ((SWIR + Red) + (NIR + Blue))",
    bands: "S2: B11, B04, B08, B02",
    use: "Fresh earthworks, graded pads, quarry / berm growth.",
    trap: "Dust and haze inflate bare-soil signals.",
  },
  {
    id: "gndvi",
    short: "GNDVI",
    name: "Green NDVI",
    formula: "(NIR − Green) / (NIR + Green)",
    bands: "S2: B08, B03",
    use: "Chlorophyll-sensitive vegetation when red is saturated.",
    trap: "Still not a crop-type classifier.",
  },
];
