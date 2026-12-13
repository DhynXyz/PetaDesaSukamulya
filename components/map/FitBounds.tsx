"use client";

import { useEffect, useRef } from "react";
import { useMap } from "react-leaflet";
import L from "leaflet";
import type { DesaFeature } from "@/types/geo";

interface FitBoundsProps {
  /** Fit map to this single feature (selected desa), not the whole collection */
  feature: DesaFeature | null;
  /** Re-fit when the selected feature changes */
  refitOnChange?: boolean;
}

export function FitBounds({ feature, refitOnChange = true }: FitBoundsProps) {
  const map = useMap();
  const lastKey = useRef<string | null>(null);

  useEffect(() => {
    if (!feature) return;

    const key =
      feature.id !== undefined && feature.id !== null
        ? String(feature.id)
        : JSON.stringify(feature.properties ?? {});

    if (!refitOnChange && lastKey.current !== null) return;
    if (lastKey.current === key) return;

    const layer = L.geoJSON(feature);
    const bounds = layer.getBounds();

    if (bounds.isValid()) {
      map.fitBounds(bounds, { padding: [48, 48], maxZoom: 15 });
      lastKey.current = key;
    }
  }, [feature, map, refitOnChange]);

  return null;
}
