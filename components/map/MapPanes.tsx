"use client";

import { useLayoutEffect } from "react";
import { useMap } from "react-leaflet";

/** Custom panes must exist before any layer mounts (Marker/GeoJSON useEffect). */
const PANES: Array<{ name: string; zIndex: number }> = [
  { name: "maskPane", zIndex: 400 },
  { name: "desaPane", zIndex: 410 },
  { name: "dusunPane", zIndex: 420 },
  { name: "rtPane", zIndex: 425 },
  { name: "sungaiPane", zIndex: 430 },
  { name: "jalanPane", zIndex: 440 },
  { name: "fasilitasPane", zIndex: 650 },
];

export function MapPanes() {
  const map = useMap();

  useLayoutEffect(() => {
    for (const { name, zIndex } of PANES) {
      if (!map.getPane(name)) {
        map.createPane(name);
      }
      const pane = map.getPane(name);
      if (pane) {
        pane.style.zIndex = String(zIndex);
      }
    }
  }, [map]);

  return null;
}
