"use client";

import { useEffect } from "react";
import { useMap } from "react-leaflet";
import L from "leaflet";
import { buildInverseMaskLatLngs } from "@/utils/map";
import type { DesaFeature } from "@/types/geo";

export interface DesaMaskStyle {
  fillColor?: string;
  fillOpacity?: number;
}

interface DesaMaskProps {
  /** Feature desa fokus yang tetap TERBUKA (Sukamulya) */
  feature: DesaFeature | null;
  visible?: boolean;
  style?: DesaMaskStyle;
}

/**
 * Inverse mask putih semi-transparan di luar desa fokus.
 * Desa-desa sekeliling terlihat di bawah mask; hanya Sukamulya yang "bolong".
 */
export function DesaMask({ feature, visible = true, style }: DesaMaskProps) {
  const map = useMap();

  useEffect(() => {
    if (!feature || !visible) return;

    const latlngs = buildInverseMaskLatLngs(feature.geometry);
    if (!latlngs) return;

    if (!map.getPane("maskPane")) {
      const pane = map.createPane("maskPane");
      pane.style.zIndex = "400";
    }

    const mask = L.polygon(latlngs as L.LatLngExpression[][], {
      stroke: false,
      fillColor: style?.fillColor ?? "#ffffff",
      fillOpacity: style?.fillOpacity ?? 0.62,
      interactive: false,
      pane: "maskPane",
    });

    mask.addTo(map);

    return () => {
      map.removeLayer(mask);
    };
  }, [feature, map, visible, style?.fillColor, style?.fillOpacity]);

  return null;
}
