"use client";

import { useEffect, useMemo, useRef } from "react";
import { GeoJSON, Marker, Popup, useMap } from "react-leaflet";
import type { Layer, PathOptions } from "leaflet";
import L from "leaflet";
import { useMapContext } from "@/context/MapContext";
import { getGeometryLayer, getRTColor } from "@/lib/layers";
import { getFasilitasIcon } from "@/components/map/MarkerIcon";
import { FeaturePopupContent } from "@/components/popup/FeaturePopup";
import {
  getDesaFeatureKey,
  getDesaName,
  getDesaSubtitle,
  getFeatureDisplayName,
  isFasilitasVisible,
} from "@/utils/map";
import type { Feature, Geometry } from "geojson";

const SUKAMULYA_OBJECT_ID = "14519";

function bindSimplePopup(layer: Layer, title: string, subtitle?: string) {
  const html = `
    <div style="font-family:ui-monospace,monospace;min-width:140px">
      <div style="font-size:13px;font-weight:600;color:var(--text-primary)">${title}</div>
      ${subtitle ? `<div style="font-size:11px;color:var(--text-secondary);margin-top:2px">${subtitle}</div>` : ""}
    </div>
  `;
  layer.bindPopup(html, { maxWidth: 280, className: "sukkamulya-popup" });
}

function isSukamulyaFeature(feature: Feature): boolean {
  const key = getDesaFeatureKey(feature);
  if (key === SUKAMULYA_OBJECT_ID) return true;

  const props = (feature.properties ?? {}) as Record<string, unknown>;
  const name = getDesaName(props).toLowerCase().replace(/\s+/g, "");
  return name === "sukamulya";
}

export function GeoJsonLayers() {
  const { data, visibility, categoryFilter, focusedResult, highlightId } = useMapContext();
  const map = useMap();
  const markerRefs = useRef<Map<string, L.Marker>>(new Map());

  const desaMeta = getGeometryLayer("desa");
  const dusunMeta = getGeometryLayer("dusun");
  const rtMeta = getGeometryLayer("rt");
  const sungaiMeta = getGeometryLayer("sungai");
  const jalanMeta = getGeometryLayer("jalan");

  const visibleFasilitas = useMemo(() => {
    if (!data.fasilitas) return [];
    return data.fasilitas.features.filter((feature) =>
      isFasilitasVisible(feature, visibility, categoryFilter),
    );
  }, [data.fasilitas, visibility, categoryFilter]);

  useEffect(() => {
    if (!focusedResult) return;

    if (focusedResult.bounds) {
      map.flyToBounds(focusedResult.bounds, { padding: [48, 48], maxZoom: 17, duration: 0.8 });
    } else {
      map.flyTo(focusedResult.coordinates, 17, { duration: 0.8 });
    }

    if (focusedResult.type === "fasilitas") {
      const marker = markerRefs.current.get(focusedResult.id);
      if (marker) {
        window.setTimeout(() => {
          marker.openPopup();
        }, 850);
      }
    }
  }, [focusedResult, map]);

  const onEachDusun = (feature: Feature<Geometry>, layer: Layer) => {
    const props = (feature.properties ?? {}) as Record<string, unknown>;
    const nama = getFeatureDisplayName(props, "Dusun");
    const kode = typeof props.kode === "string" ? props.kode : undefined;
    bindSimplePopup(layer, nama, kode ? `Kode: ${kode}` : "Dusun");
  };

  const onEachJalan = (feature: Feature<Geometry>, layer: Layer) => {
    const props = (feature.properties ?? {}) as Record<string, unknown>;
    const nama = getFeatureDisplayName(props, "Jalan");
    const jenis = typeof props.jenis === "string" ? props.jenis : undefined;
    bindSimplePopup(layer, nama, jenis ? `Jenis: ${jenis}` : "Jalan");
  };

  const onEachSungai = (feature: Feature<Geometry>, layer: Layer) => {
    const props = (feature.properties ?? {}) as Record<string, unknown>;
    const nama = getFeatureDisplayName(props, "Sungai");
    bindSimplePopup(layer, nama, "Sungai");
  };

  const onEachDesa = (feature: Feature<Geometry>, layer: Layer) => {
    const props = (feature.properties ?? {}) as Record<string, unknown>;
    // Nama pecon dari NAMOBJ — tampil via klik/popup (tanpa label permanen agar ringan)
    bindSimplePopup(layer, getDesaName(props), getDesaSubtitle(props));
  };

  const onEachRT = (feature: Feature<Geometry>, layer: Layer) => {
    const props = (feature.properties ?? {}) as Record<string, unknown>;
    const rtNumber =
      typeof props.rt === "number"
        ? props.rt
        : typeof props.rt === "string"
          ? parseInt(props.rt, 10)
          : NaN;
    const { fill } = getRTColor(rtNumber);
    const label = Number.isFinite(rtNumber) ? `RT ${rtNumber}` : getFeatureDisplayName(props, "RT");

    // Label permanen di tengah polygon
    layer.bindTooltip(
      `<div class="rt-label" style="background:${fill}">${label}</div>`,
      {
        permanent: true,
        direction: "center",
        className: "rt-tooltip",
        opacity: 1,
      },
    );
    bindSimplePopup(layer, label, "Batas Rukun Tetangga");
  };

  const desaStyle = (feature?: Feature): PathOptions => {
    if (!feature) return desaMeta.style as PathOptions;

    if (isSukamulyaFeature(feature)) {
      return {
        color: "#166534",
        weight: 3.5,
        fillColor: "#22c55e",
        fillOpacity: 0.08,
        opacity: 1,
      };
    }

    return {
      color: "#ff0000",
      weight: 1.5,
      fillColor: "#ffffff",
      fillOpacity: 0.04,
      opacity: 0.75,
    };
  };

  return (
    <>
      {visibility.desa && data.desa ? (
        <GeoJSON
          key="desa-pekon"
          data={data.desa}
          style={desaStyle}
          pathOptions={{ pane: "desaPane" }}
          onEachFeature={onEachDesa}
        />
      ) : null}

      {visibility.desa && data.batasSukamulya ? (
        <GeoJSON
          key="batas-sukamulya"
          data={data.batasSukamulya}
          style={() => ({
            color: "#f7ff13",
            weight: 3.5,
            fillColor: "#22c55e00",
            fillOpacity: 0.06,
            opacity: 1,
          })}
          pathOptions={{ pane: "desaPane" }}
          onEachFeature={(feature, layer) => {
            const props = (feature.properties ?? {}) as Record<string, unknown>;
            bindSimplePopup(layer, getDesaName(props), getDesaSubtitle(props));
          }}
        />
      ) : null}

      {visibility.dusun && data.dusun ? (
        <GeoJSON
          key="dusun"
          data={data.dusun}
          style={dusunMeta.style as PathOptions}
          pathOptions={{ pane: "dusunPane" }}
          onEachFeature={onEachDusun}
        />
      ) : null}

      {visibility.rt && data.rt ? (
        <GeoJSON
          key="rt"
          data={data.rt}
          style={(feature) => {
            if (!feature) return rtMeta.style as PathOptions;
            const props = (feature.properties ?? {}) as Record<string, unknown>;
            const rtNumber =
              typeof props.rt === "number"
                ? props.rt
                : typeof props.rt === "string"
                  ? parseInt(props.rt, 10)
                  : NaN;
            const { fill, border } = getRTColor(rtNumber);
            return {
              color: border,
              weight: 1.8,
              dashArray: "3 3",
              fillColor: fill,
              fillOpacity: 0.18,
              opacity: 0.95,
            };
          }}
          pathOptions={{ pane: "rtPane" }}
          onEachFeature={onEachRT}
        />
      ) : null}

      {visibility.sungai && data.sungai ? (
        <GeoJSON
          key="sungai"
          data={data.sungai}
          style={sungaiMeta.style as PathOptions}
          pathOptions={{ pane: "sungaiPane" }}
          onEachFeature={onEachSungai}
        />
      ) : null}

      {visibility.jalan && data.jalan ? (
        <GeoJSON
          key="jalan"
          data={data.jalan}
          style={jalanMeta.style as PathOptions}
          pathOptions={{ pane: "jalanPane" }}
          onEachFeature={onEachJalan}
        />
      ) : null}

      {visibleFasilitas.map((feature, index) => {
        const id = `fasilitas-${feature.id ?? index}`;
        const [lng, lat] = feature.geometry.coordinates;
        const highlighted = highlightId === id;
        const props = feature.properties;

        return (
          <Marker
            key={id}
            position={[lat, lng]}
            icon={getFasilitasIcon(props.kategori, highlighted)}
            zIndexOffset={highlighted ? 1000 : 0}
            pane="fasilitasPane"
            ref={(ref) => {
              if (ref) {
                markerRefs.current.set(id, ref);
              } else {
                markerRefs.current.delete(id);
              }
            }}
          >
            <Popup className="sukamulya-popup" maxWidth={300}>
              <FeaturePopupContent properties={props} coordinates={[lat, lng]} />
            </Popup>
          </Marker>
        );
      })}
    </>
  );
}
