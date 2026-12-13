"use client";

import L from "leaflet";
import { createMarkerHtml } from "@/lib/icons";
import type { FasilitasKategori } from "@/types/geo";

const iconCache = new Map<string, L.DivIcon>();

export function getFasilitasIcon(kategori: FasilitasKategori, highlighted = false): L.DivIcon {
  const key = `${kategori}:${highlighted ? "1" : "0"}`;
  const cached = iconCache.get(key);
  if (cached) return cached;

  const icon = L.divIcon({
    className: "fasilitas-marker",
    html: createMarkerHtml(kategori, highlighted),
    iconSize: [40, 40],
    iconAnchor: [20, 36],
    popupAnchor: [0, -32],
  });

  iconCache.set(key, icon);
  return icon;
}
