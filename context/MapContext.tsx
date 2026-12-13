"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { DEFAULT_BASEMAP } from "@/lib/basemaps";
import { getDefaultVisibility } from "@/lib/layers";
import { loadMapData } from "@/lib/loadGeoJson";
import {
  buildSearchIndex,
  resolveDefaultDesaFeature,
} from "@/utils/map";
import type {
  BasemapId,
  DesaFeature,
  FasilitasKategori,
  LayerId,
  MapData,
  SearchResult,
} from "@/types/geo";

export type CategoryFilter = "semua" | FasilitasKategori;
export type Theme = "dark" | "light";

interface MapContextValue {
  data: MapData;
  loading: boolean;
  error: string | null;
  basemap: BasemapId;
  setBasemap: (id: BasemapId) => void;
  visibility: Record<LayerId, boolean>;
  toggleLayer: (id: LayerId) => void;
  setLayerVisibility: (id: LayerId, value: boolean) => void;
  categoryFilter: CategoryFilter;
  setCategoryFilter: (value: CategoryFilter) => void;
  searchIndex: SearchResult[];
  focusedResult: SearchResult | null;
  focusResult: (result: SearchResult | null) => void;
  sidebarOpen: boolean;
  setSidebarOpen: (open: boolean) => void;
  sidebarCollapsed: boolean;
  setSidebarCollapsed: (collapsed: boolean) => void;
  highlightId: string | null;
  theme: Theme;
  toggleTheme: () => void;
  cursor: [number, number] | null;
  setCursor: (coord: [number, number] | null) => void;
  /** Feature yang jadi lubang mask (Sukamulya) — fixed dari BatasSukamulya.geojson */
  focusDesaFeature: DesaFeature | null;
}

const emptyData: MapData = {
  desa: null,
  batasSukamulya: null,
  rt: null,
  dusun: null,
  jalan: null,
  sungai: null,
  fasilitas: null,
};

const MapContext = createContext<MapContextValue | null>(null);

export function MapProvider({ children }: { children: ReactNode }) {
  const [data, setData] = useState<MapData>(emptyData);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [basemap, setBasemap] = useState<BasemapId>(DEFAULT_BASEMAP);
  const [visibility, setVisibility] = useState<Record<LayerId, boolean>>(getDefaultVisibility);
  const [categoryFilter, setCategoryFilter] = useState<CategoryFilter>("semua");
  const [focusedResult, setFocusedResult] = useState<SearchResult | null>(null);
  const [highlightId, setHighlightId] = useState<string | null>(null);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);

  const [theme, setTheme] = useState<Theme>(() => {
    if (typeof window !== "undefined") {
      return (document.documentElement.getAttribute("data-theme") as Theme) ?? "light";
    }
    return "light";
  });

  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
    try {
      localStorage.setItem("theme", theme);
    } catch {
      /* ignore */
    }
  }, [theme]);

  const toggleTheme = useCallback(() => {
    setTheme((current) => (current === "dark" ? "light" : "dark"));
  }, []);

  const [cursor, setCursor] = useState<[number, number] | null>(null);

  useEffect(() => {
    let cancelled = false;

    async function load() {
      try {
        setLoading(true);
        const mapData = await loadMapData();
        if (!cancelled) {
          setData(mapData);
          setError(null);
        }
      } catch (err) {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : "Gagal memuat data peta");
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    void load();

    return () => {
      cancelled = true;
    };
  }, []);

  /** Mask hole = BatasSukamulya; fallback ke feature Sukamulya di desa.geojson */
  const focusDesaFeature = useMemo(() => {
    if (data.batasSukamulya?.features[0]) {
      return data.batasSukamulya.features[0] as DesaFeature;
    }

    return resolveDefaultDesaFeature(data.desa, [
      "Sukamulya",
      "Suka Mulya",
      "Desa Sukamulya",
    ]);
  }, [data.batasSukamulya, data.desa]);

  const searchIndex = useMemo(
    () => buildSearchIndex(data.dusun, data.jalan, data.fasilitas, data.desa),
    [data.dusun, data.jalan, data.fasilitas, data.desa],
  );

  const toggleLayer = useCallback((id: LayerId) => {
    setVisibility((prev) => ({ ...prev, [id]: !prev[id] }));
  }, []);

  const setLayerVisibility = useCallback((id: LayerId, value: boolean) => {
    setVisibility((prev) => ({ ...prev, [id]: value }));
  }, []);

  const focusResult = useCallback((result: SearchResult | null) => {
    setFocusedResult(result);
    setHighlightId(result?.id ?? null);

    if (result) {
      window.setTimeout(() => {
        setHighlightId((current) => (current === result.id ? null : current));
      }, 3500);
    }
  }, []);

  const value = useMemo<MapContextValue>(
    () => ({
      data,
      loading,
      error,
      basemap,
      setBasemap,
      visibility,
      toggleLayer,
      setLayerVisibility,
      categoryFilter,
      setCategoryFilter,
      searchIndex,
      focusedResult,
      focusResult,
      sidebarOpen,
      setSidebarOpen,
      sidebarCollapsed,
      setSidebarCollapsed,
      highlightId,
      theme,
      toggleTheme,
      cursor,
      setCursor,
      focusDesaFeature,
    }),
    [
      data,
      loading,
      error,
      basemap,
      visibility,
      toggleLayer,
      setLayerVisibility,
      categoryFilter,
      searchIndex,
      focusedResult,
      focusResult,
      sidebarOpen,
      sidebarCollapsed,
      highlightId,
      theme,
      toggleTheme,
      cursor,
      setCursor,
      focusDesaFeature,
    ],
  );

  return <MapContext.Provider value={value}>{children}</MapContext.Provider>;
}

export function useMapContext(): MapContextValue {
  const ctx = useContext(MapContext);
  if (!ctx) {
    throw new Error("useMapContext must be used within MapProvider");
  }
  return ctx;
}
