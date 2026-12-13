import type {
  DesaCollection,
  DesaFeature,
  DusunCollection,
  FasilitasCollection,
  FasilitasFeature,
  JalanCollection,
  SearchResult,
} from "@/types/geo";
import type { Feature, Geometry, Position } from "geojson";
import type { LatLngBoundsExpression, LatLngExpression } from "leaflet";

function asLngLat(position: Position): [number, number] {
  return [position[0], position[1]];
}

function flattenCoordinates(geometry: Geometry): Position[] {
  switch (geometry.type) {
    case "Point":
      return [geometry.coordinates];
    case "MultiPoint":
    case "LineString":
      return geometry.coordinates;
    case "MultiLineString":
    case "Polygon":
      return geometry.coordinates.flat();
    case "MultiPolygon":
      return geometry.coordinates.flat(2);
    case "GeometryCollection":
      return geometry.geometries.flatMap(flattenCoordinates);
    default:
      return [];
  }
}

export function getFeatureCenter(feature: Feature): [number, number] | null {
  const coords = flattenCoordinates(feature.geometry);
  if (coords.length === 0) return null;

  let sumLng = 0;
  let sumLat = 0;

  for (const position of coords) {
    const [lng, lat] = asLngLat(position);
    sumLng += lng;
    sumLat += lat;
  }

  return [sumLat / coords.length, sumLng / coords.length];
}

export function getFeatureBounds(feature: Feature): LatLngBoundsExpression | null {
  const coords = flattenCoordinates(feature.geometry);
  if (coords.length === 0) return null;

  let minLat = Infinity;
  let minLng = Infinity;
  let maxLat = -Infinity;
  let maxLng = -Infinity;

  for (const position of coords) {
    const [lng, lat] = asLngLat(position);
    minLat = Math.min(minLat, lat);
    maxLat = Math.max(maxLat, lat);
    minLng = Math.min(minLng, lng);
    maxLng = Math.max(maxLng, lng);
  }

  return [
    [minLat, minLng],
    [maxLat, maxLng],
  ];
}

export function toLatLng(coords: [number, number]): LatLngExpression {
  return coords;
}

export function getDesaName(properties: Record<string, unknown> | null | undefined): string {
  if (!properties) return "Desa";

  // Prefer official name field from batas desa export
  const candidates = [
    properties.NAMOBJ,
    properties.namobj,
    properties.WADMKD,
    properties.wadmkd,
    properties.nama,
  ];

  for (const value of candidates) {
    if (typeof value === "string" && value.trim()) {
      return value.trim();
    }
  }

  return "Desa";
}

export function getDesaSubtitle(properties: Record<string, unknown> | null | undefined): string {
  if (!properties) return "Batas Desa";

  const kec =
    typeof properties.WADMKC === "string"
      ? properties.WADMKC
      : typeof properties.kecamatan === "string"
        ? properties.kecamatan
        : null;
  const kab =
    typeof properties.WADMKK === "string"
      ? properties.WADMKK
      : typeof properties.kabupaten === "string"
        ? properties.kabupaten
        : null;

  if (kec && kab) return `Kec. ${kec} · ${kab}`;
  if (kec) return `Kec. ${kec}`;
  if (kab) return kab;
  return "Batas Desa";
}

/** Ambil nama aman dari properties GeoJSON (support nama / name / NAMOBJ / fid). */
export function getFeatureDisplayName(
  properties: Record<string, unknown> | null | undefined,
  fallback: string,
): string {
  if (!properties) return fallback;

  const candidates = [
    properties.nama,
    properties.name,
    properties.NAMOBJ,
    properties.namobj,
    properties.NAME,
    properties.jenis,
    properties.REMARK,
  ];

  for (const value of candidates) {
    if (typeof value === "string" && value.trim()) {
      return value.trim();
    }
  }

  const fid = properties.fid ?? properties.FID ?? properties.OBJECTID;
  if (fid !== undefined && fid !== null && String(fid).trim() !== "") {
    return `${fallback} ${fid}`;
  }

  return fallback;
}

export function getDesaFeatureKey(
  feature: Feature,
  index = 0,
): string {
  const props = (feature.properties ?? {}) as Record<string, unknown>;
  const objectId = props.OBJECTID ?? props.objectid ?? feature.id;
  if (objectId !== undefined && objectId !== null) {
    return String(objectId);
  }
  return String(index);
}

/** Prefer exact Sukamulya / Suka Mulya, then first feature. */
export function resolveDefaultDesaFeature(
  collection: DesaCollection | null,
  preferredNames: string[] = ["Sukamulya", "Suka Mulya", "Desa Sukamulya"],
): DesaFeature | null {
  if (!collection || collection.features.length === 0) return null;

  const normalize = (value: string) => value.toLowerCase().replace(/\s+/g, "");
  const normalizedPreferred = preferredNames.map(normalize);

  // 1) Exact name match
  for (const preferred of normalizedPreferred) {
    const exact = collection.features.find((feature) => {
      const name = normalize(getDesaName(feature.properties as Record<string, unknown>));
      return name === preferred;
    });
    if (exact) return exact as DesaFeature;
  }

  // 2) Partial match
  for (const preferred of normalizedPreferred) {
    const partial = collection.features.find((feature) => {
      const name = normalize(getDesaName(feature.properties as Record<string, unknown>));
      return name.includes(preferred) || preferred.includes(name);
    });
    if (partial) return partial as DesaFeature;
  }

  return collection.features[0] as DesaFeature;
}

export function findDesaFeatureByKey(
  collection: DesaCollection | null,
  key: string | null,
): DesaFeature | null {
  if (!collection || !key) return null;

  const found = collection.features.find((feature, index) => {
    return getDesaFeatureKey(feature, index) === key;
  });

  return (found as DesaFeature | undefined) ?? null;
}

export function buildSearchIndex(
  dusun: DusunCollection | null,
  jalan: JalanCollection | null,
  fasilitas: FasilitasCollection | null,
  desa?: DesaCollection | null,
): SearchResult[] {
  const results: SearchResult[] = [];

  desa?.features.forEach((feature, index) => {
    const center = getFeatureCenter(feature);
    const bounds = getFeatureBounds(feature);
    if (!center) return;

    const props = feature.properties as Record<string, unknown>;
    const nama = getDesaName(props);

    results.push({
      id: `desa-${getDesaFeatureKey(feature, index)}`,
      type: "desa",
      nama,
      subtitle: getDesaSubtitle(props),
      coordinates: center,
      bounds: bounds as [[number, number], [number, number]] | undefined,
      featureId: getDesaFeatureKey(feature, index),
    });
  });

  dusun?.features.forEach((feature, index) => {
    const center = getFeatureCenter(feature);
    const bounds = getFeatureBounds(feature);
    if (!center) return;

    const props = (feature.properties ?? {}) as Record<string, unknown>;
    const nama = getFeatureDisplayName(props, "Dusun");

    results.push({
      id: `dusun-${feature.id ?? index}`,
      type: "dusun",
      nama,
      subtitle: "Dusun",
      coordinates: center,
      bounds: bounds as [[number, number], [number, number]] | undefined,
      featureId: feature.id ?? index,
    });
  });

  jalan?.features.forEach((feature, index) => {
    const center = getFeatureCenter(feature);
    const bounds = getFeatureBounds(feature);
    if (!center) return;

    const props = (feature.properties ?? {}) as Record<string, unknown>;
    const nama = getFeatureDisplayName(props, "Jalan");
    const jenis = typeof props.jenis === "string" ? props.jenis : undefined;

    results.push({
      id: `jalan-${feature.id ?? props.fid ?? index}`,
      type: "jalan",
      nama,
      subtitle: jenis ? `Jalan · ${jenis}` : "Jalan",
      coordinates: center,
      bounds: bounds as [[number, number], [number, number]] | undefined,
      featureId: (feature.id ?? props.fid ?? index) as string | number,
    });
  });

  fasilitas?.features.forEach((feature, index) => {
    const [lng, lat] = feature.geometry.coordinates;
    const props = feature.properties;
    const nama = props?.nama?.trim() || `Fasilitas ${feature.id ?? index + 1}`;
    const kategori = props?.kategori ?? "fasilitas_umum";

    results.push({
      id: `fasilitas-${feature.id ?? index}`,
      type: "fasilitas",
      nama,
      subtitle: props?.dusun
        ? `${String(kategori).replace(/_/g, " ")} · ${props.dusun}`
        : String(kategori).replace(/_/g, " "),
      kategori,
      coordinates: [lat, lng],
      featureId: feature.id ?? index,
    });
  });

  return results.sort((a, b) =>
    (a.nama || "").localeCompare(b.nama || "", "id", { sensitivity: "base" }),
  );
}

export function filterSearchResults(items: SearchResult[], query: string): SearchResult[] {
  const q = query.trim().toLowerCase();
  if (!q) return [];

  return items
    .filter((item) => {
      const haystack = `${item.nama} ${item.subtitle ?? ""} ${item.kategori ?? ""}`.toLowerCase();
      return haystack.includes(q);
    })
    .slice(0, 12);
}

export function isFasilitasVisible(
  feature: FasilitasFeature,
  visibility: Record<string, boolean>,
  categoryFilter: string,
): boolean {
  if (!visibility.fasilitas) return false;

  const kategori = feature.properties.kategori;
  if (!visibility[kategori]) return false;

  if (categoryFilter !== "semua" && kategori !== categoryFilter) {
    return false;
  }

  return true;
}

/**
 * Signed area in lng/lat space. Positive ≈ counter-clockwise.
 * Leaflet polygon holes should wind opposite to the outer ring.
 */
function ringSignedArea(ring: Position[]): number {
  let area = 0;
  for (let i = 0; i < ring.length - 1; i += 1) {
    const [x1, y1] = asLngLat(ring[i]);
    const [x2, y2] = asLngLat(ring[i + 1]);
    area += x1 * y2 - x2 * y1;
  }
  return area / 2;
}

type LatLngTuple = [number, number];

function toLatLngRing(ring: Position[], clockwise: boolean): LatLngTuple[] {
  const coords: LatLngTuple[] = ring.map((position) => {
    const [lng, lat] = asLngLat(position);
    return [lat, lng];
  });

  const area = ringSignedArea(ring);
  const isClockwise = area < 0;
  if (isClockwise !== clockwise) {
    return coords.slice().reverse();
  }
  return coords;
}

/**
 * Extract all outer rings from Polygon / MultiPolygon as [lng, lat] positions.
 * Inner rings (holes inside the desa itself) are ignored for mask purposes.
 */
export function extractOuterRings(geometry: Geometry): Position[][] {
  if (geometry.type === "Polygon") {
    const outer = geometry.coordinates[0];
    return outer ? [outer] : [];
  }

  if (geometry.type === "MultiPolygon") {
    return geometry.coordinates
      .map((polygon) => polygon[0])
      .filter((ring): ring is Position[] => Boolean(ring && ring.length > 0));
  }

  return [];
}

/** Largest outer ring only (legacy helper). */
export function extractOuterRing(geometry: Geometry): Position[] | null {
  const rings = extractOuterRings(geometry);
  if (rings.length === 0) return null;

  let best = rings[0];
  for (const ring of rings) {
    if (ring.length > best.length) best = ring;
  }
  return best;
}

/**
 * Inverse mask latlngs for Leaflet:
 * [ worldOuter (CCW), hole1 (CW), hole2 (CW), ... ]
 * Holes = selected desa outer ring(s) so only that desa stays unmasked.
 */
export function buildInverseMaskLatLngs(geometry: Geometry): LatLngTuple[][] | null {
  const holes = extractOuterRings(geometry);
  if (holes.length === 0) return null;

  // Large outer ring (counter-clockwise in lat/lng: west→east on south edge)
  const worldOuter: LatLngTuple[] = [
    [-90, -180],
    [-90, 180],
    [90, 180],
    [90, -180],
  ];

  const holeRings = holes.map((ring) => toLatLngRing(ring, true));
  return [worldOuter, ...holeRings];
}
