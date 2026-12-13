"use client";

import { useEffect } from "react";
import { TileLayer, useMap } from "react-leaflet";
import L from "leaflet";
import { BASEMAPS, xyToQuadKey } from "@/lib/basemaps";
import type { BasemapId } from "@/types/geo";

interface BasemapLayerProps {
  basemapId: BasemapId;
}

/** Leaflet TileLayer that resolves Bing-style {q} quadkeys. */
const QuadkeyTileLayerClass = L.TileLayer.extend({
  getTileUrl(this: L.TileLayer, coords: L.Coords) {
    const self = this as L.TileLayer & {
      _url: string;
      _getSubdomain: (coords: L.Coords) => string;
      options: L.TileLayerOptions;
    };

    return L.Util.template(
      self._url,
      L.extend(
        {
          s: self._getSubdomain(coords),
          q: xyToQuadKey(coords.x, coords.y, coords.z),
          x: coords.x,
          y: coords.y,
          z: coords.z,
        },
        self.options,
      ),
    );
  },
});

function QuadkeyBasemapLayer({
  url,
  attribution,
  maxZoom,
  subdomains,
}: {
  url: string;
  attribution: string;
  maxZoom: number;
  subdomains: string;
}) {
  const map = useMap();

  useEffect(() => {
    const LayerCtor = QuadkeyTileLayerClass as unknown as {
      new (urlTemplate: string, options?: L.TileLayerOptions): L.TileLayer;
    };

    const layer = new LayerCtor(url, {
      attribution,
      maxZoom,
      subdomains,
      crossOrigin: true,
    });

    layer.addTo(map);

    return () => {
      map.removeLayer(layer);
    };
  }, [map, url, attribution, maxZoom, subdomains]);

  return null;
}

export function BasemapLayer({ basemapId }: BasemapLayerProps) {
  const basemap = BASEMAPS[basemapId];
  const maxZoom = basemap.maxZoom ?? 19;

  if (basemap.scheme === "quadkey") {
    return (
      <QuadkeyBasemapLayer
        key={basemap.id}
        url={basemap.url}
        attribution={basemap.attribution}
        maxZoom={maxZoom}
        subdomains={basemap.subdomains ?? "0123"}
      />
    );
  }

  return (
    <TileLayer
      key={basemap.id}
      url={basemap.url}
      attribution={basemap.attribution}
      maxZoom={maxZoom}
    />
  );
}
