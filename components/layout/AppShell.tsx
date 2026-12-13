"use client";

import dynamic from "next/dynamic";
import { MapProvider, useMapContext } from "@/context/MapContext";
import { SidebarContent } from "@/components/sidebar/SidebarContent";
import { MapLegend } from "@/components/legend/MapLegend";
import { StatusBar } from "@/components/layout/StatusBar";
import { SearchBox } from "@/components/search/SearchBox";
import { Loader2, Menu, X } from "lucide-react";

const MapView = dynamic(() => import("@/components/map/MapView"), {
  ssr: false,
  loading: () => (
    <div className="flex h-full w-full items-center justify-center bg-slate-100">
      <div className="flex items-center gap-2 rounded-2xl bg-white px-4 py-3 text-sm font-medium text-slate-600 shadow">
        <Loader2 className="h-4 w-4 animate-spin text-emerald-600" />
        Memuat peta...
      </div>
    </div>
  ),
});

function StatusOverlays() {
  const { loading, error } = useMapContext();

  if (!loading && !error) return null;

  return (
    <div className="pointer-events-none absolute inset-x-0 top-20 z-[1050] flex justify-center px-4">
      {loading ? (
        <div className="panel flex items-center gap-2 rounded-full px-4 py-2 text-sm font-medium text-[color:var(--text-primary)] shadow-lg">
          <Loader2 className="h-4 w-4 animate-spin text-[color:var(--text-secondary)]" />
          Memuat data GeoJSON...
        </div>
      ) : null}
      {error ? (
        <div className="rounded-full border border-red-200 bg-red-50 px-4 py-2 text-sm font-medium text-red-700 shadow-lg">
          {error}
        </div>
      ) : null}
    </div>
  );
}

function TopBar() {
  const { toggleTheme, theme, setSidebarOpen } = useMapContext();

  return (
    <header className="fixed inset-x-0 top-0 z-[2000] h-14 px-4 panel border-b-0">
      <div className="flex h-full items-center gap-3">
        {/* Logo + name */}
        <div className="flex items-center gap-2.5">
          <div className="grid h-9 w-9 place-items-center rounded-lg border border-[color:var(--border)] bg-[color:var(--surface)]">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/icon.svg" alt="Logo Pekon Sukamulya" className="h-7 w-7 object-contain" />
          </div>
          <div className="leading-tight">
            <p className="text-sm font-semibold tracking-[0.02em] text-[color:var(--text-primary)]">
              Pekon Sukamulya
            </p>
            <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-[color:var(--text-secondary)]">
              WebGIS
            </p>
          </div>
        </div>

        {/* Search */}
        <div className="ml-6 hidden flex-1 max-w-md sm:block">
          <SearchBox />
        </div>

        <div className="ml-auto flex items-center gap-2">
          {/* Theme toggle */}
          <button
            type="button"
            onClick={toggleTheme}
            className="flex items-center gap-2 rounded-lg border border-[color:var(--border)] bg-[color:var(--surface)] px-3 py-1.5 text-[11px] font-medium text-[color:var(--text-secondary)] transition-colors duration-120 hover:bg-[color:var(--surface-strong)]"
            aria-label="Ganti tema"
          >
            <span className="font-mono text-[10px] uppercase tracking-[0.14em]">
              {theme === "dark" ? "Light" : "Dark"}
            </span>
            <span className="relative h-3.5 w-6 rounded-full border border-[color:var(--border-strong)]">
              <span
                className={`absolute top-0.5 h-2.5 w-2.5 rounded-full bg-[color:var(--accent)] transition-all duration-180 ${
                  theme === "dark" ? "left-3" : "left-0.5"
                }`}
              />
            </span>
          </button>

          {/* Mobile panel toggle */}
          <button
            type="button"
            onClick={() => setSidebarOpen(true)}
            className="grid h-8 w-8 place-items-center rounded-lg border border-[color:var(--border)] bg-[color:var(--surface)] text-[color:var(--text-primary)] lg:hidden"
            aria-label="Buka panel"
          >
            <Menu className="h-4 w-4" />
          </button>
        </div>
      </div>
    </header>
  );
}

function ShellInner() {
  const { sidebarOpen, setSidebarOpen } = useMapContext();

  return (
    <div className="relative h-[100dvh] w-full overflow-hidden bg-[color:var(--background)]">
      <TopBar />

      <div className="absolute inset-x-0 bottom-9 top-14">
        <MapView />
        <MapLegend />
      </div>

      {/* Left floating panel (desktop) */}
      <div className="panel absolute bottom-11 left-4 top-[76px] z-[1200] hidden w-[280px] flex-col overflow-y-auto p-4 lg:flex">
        <SidebarContent />
      </div>

      {/* Mobile drawer */}
      {sidebarOpen ? (
        <div className="absolute inset-0 z-[2200] flex flex-col bg-[color:var(--bg)]/80 backdrop-blur-sm lg:hidden">
          <div className="flex items-center justify-between px-5 py-4">
            <p className="text-sm font-semibold text-[color:var(--text-primary)]">Panel</p>
            <button
              type="button"
              onClick={() => setSidebarOpen(false)}
              className="rounded-lg p-1.5 text-[color:var(--text-secondary)] hover:bg-[color:var(--surface-strong)]"
              aria-label="Tutup panel"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
          <div className="flex-1 overflow-y-auto px-5 pb-6">
            <SidebarContent showSearch />
          </div>
        </div>
      ) : null}

      <StatusOverlays />
      <StatusBar />
    </div>
  );
}

export function AppShell() {
  return (
    <MapProvider>
      <ShellInner />
    </MapProvider>
  );
}