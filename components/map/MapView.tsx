"use client";

import { useEffect } from "react";
import { MapContainer, ZoomControl, useMap, useMapEvents } from "react-leaflet";
import { useMapContext } from "@/context/MapContext";
import { BasemapLayer } from "@/components/map/BasemapLayer";
import { FitBounds } from "@/components/map/FitBounds";
import { DesaMask } from "@/components/map/DesaMask";
import { GeoJsonLayers } from "@/components/map/GeoJsonLayers";
import { MapPanes } from "@/components/map/MapPanes";

// Near Desa Sukamulya, Kec. Banyumas, Pringsewu
const DEFAULT_CENTER: [number, number] = [-5.285, 104.929];
const DEFAULT_ZOOM = 13;

/** Track cursor lat/lng for the live coordinate readout in the status bar. */
function CursorTracker() {
  const { setCursor } = useMapContext();

  useMapEvents({
    mousemove(event) {
      setCursor([event.latlng.lat, event.latlng.lng]);
    },
    mouseout() {
      setCursor(null);
    },
  });

  return null;
}

/** Recompute map size every animation frame (handles sidebar collapse with transition). */
function MapAutoResize() {
  const map = useMap();

  useEffect(() => {
    const handle = window.requestAnimationFrame(() => {
      try {
        map.invalidateSize();
      } catch {
        // map may not be initialized yet
      }
    });

    // Also re-trigger on the transitionend to avoid clipping after sidebar animation.
    const container = map.getContainer();
    const parent = container.parentElement;
    let onTransitionEnd: (() => void) | null = null;

    if (parent) {
      onTransitionEnd = () => {
        try {
          map.invalidateSize();
        } catch {
          /* noop */
        }
      };
      parent.addEventListener("transitionend", onTransitionEnd);
    }

    return () => {
      window.cancelAnimationFrame(handle);
      if (parent && onTransitionEnd) {
        parent.removeEventListener("transitionend", onTransitionEnd);
      }
    };
  }, [map]);

  return null;
}

export default function MapView() {
  const { basemap, focusDesaFeature, visibility } = useMapContext();

  return (
    <MapContainer
      center={DEFAULT_CENTER}
      zoom={DEFAULT_ZOOM}
      className="h-full w-full"
      zoomControl={false}
      preferCanvas={false}
      trackResize
    >
      <MapPanes />
      <CursorTracker />
      <ZoomControl position="bottomright" />
      <BasemapLayer basemapId={basemap} />
      {/* Mask putih di luar Sukamulya; pecon sekitar tetap terlihat di bawah mask */}
      <DesaMask
        feature={focusDesaFeature}
        visible={Boolean(focusDesaFeature && visibility.desa)}
        style={{ fillColor: "#ffffff", fillOpacity: 0.62 }}
      />
      <FitBounds feature={focusDesaFeature} />
      <GeoJsonLayers />
      <MapAutoResize />
    </MapContainer>
  );
}
