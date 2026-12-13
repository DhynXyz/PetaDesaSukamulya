import type { BasemapId } from "@/types/geo";

export type BasemapScheme = "xyz" | "quadkey";

export interface BasemapConfig {
  id: BasemapId;
  label: string;
  url: string;
  attribution: string;
  maxZoom?: number;
  /** Default xyz. Use quadkey for Bing/Virtual Earth tiles ({q}). */
  scheme?: BasemapScheme;
  subdomains?: string;
}

export const BASEMAPS: Record<BasemapId, BasemapConfig> = {
  streets: {
    id: "streets",
    label: "Street",
    url: "https://server.arcgisonline.com/ArcGIS/rest/services/World_Street_Map/MapServer/tile/{z}/{y}/{x}",
    attribution: "Tiles &copy; Esri",
    maxZoom: 19,
  },
  /**
   * Bing / Virtual Earth aerial (quadkey).
   * Source style: http://ecn.t3.tiles.virtualearth.net/tiles/a{q}.jpeg?g=1
   * Uses HTTPS + rotating t0–t3 subdomains.
   */
  bing: {
    id: "bing",
    label: "Bing Aerial",
    url: "https://ecn.t{s}.tiles.virtualearth.net/tiles/a{q}.jpeg?g=1",
    attribution: "Tiles &copy; Microsoft Bing Maps",
    maxZoom: 19,
    scheme: "quadkey",
    subdomains: "0123",
  },
};

export const BASEMAP_LIST = Object.values(BASEMAPS);

export const DEFAULT_BASEMAP: BasemapId = "bing";

/** Convert XYZ tile coords to Bing/Virtual Earth quadkey. */
export function xyToQuadKey(x: number, y: number, z: number): string {
  let quadKey = "";

  for (let i = z; i > 0; i -= 1) {
    let digit = 0;
    const mask = 1 << (i - 1);
    if ((x & mask) !== 0) digit += 1;
    if ((y & mask) !== 0) digit += 2;
    quadKey += String(digit);
  }

  return quadKey;
}
