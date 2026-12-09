import { useEffect, useRef, useState } from "react";
import type { Map as LeafletMap, TileLayer } from "leaflet";
import { ExternalLink, MapPin } from "lucide-react";
import { cn } from "@/lib/utils";
import { useTheme } from "@/components/theme/ThemeProvider";

const CENTER: [number, number] = [-8.8383, 13.2344];

const TILES = {
  dark: {
    base: "https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Dark_Gray_Base/MapServer/tile/{z}/{y}/{x}",
    labels:
      "https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Dark_Gray_Reference/MapServer/tile/{z}/{y}/{x}",
  },
  light: {
    base: "https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Light_Gray_Base/MapServer/tile/{z}/{y}/{x}",
    labels:
      "https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Light_Gray_Reference/MapServer/tile/{z}/{y}/{x}",
  },
} as const;

/** Rendered as page text below the map: the faded edges would hide Leaflet's own credit. */
export const MAP_CREDIT =
  'Mapa &copy; <a href="https://www.esri.com" target="_blank" rel="noopener">Esri</a>, HERE, Garmin &middot; &copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap</a> contributors';

const MAP_LINK = "https://www.google.com/maps/search/?api=1&query=Luanda%2C+Angola";

/**
 * Interactive map for the Contact page.
 *
 * Leaflet is imported on demand (never in the first bundle), the tiles follow
 * the active theme, and the surface is masked into the page so the map has no
 * visible frame — panning feels endless in every direction.
 */
export function MapLuanda({ className }: { className?: string }) {
  const hostRef = useRef<HTMLDivElement>(null);
  const [map, setMap] = useState<LeafletMap | null>(null);
  const tileRef = useRef<TileLayer | null>(null);
  const labelsRef = useRef<TileLayer | null>(null);
  const [failed, setFailed] = useState(false);
  const { resolvedTheme } = useTheme();

  useEffect(() => {
    let cancelled = false;
    let instance: LeafletMap | null = null;

    (async () => {
      try {
        await import("leaflet/dist/leaflet.css");
        const L = (await import("leaflet")).default;
        if (cancelled || !hostRef.current) return;

        instance = L.map(hostRef.current, {
          center: CENTER,
          zoom: 11,
          zoomControl: false,
          scrollWheelZoom: false,
          doubleClickZoom: true,
          dragging: true,
          worldCopyJump: true,
          minZoom: 2,
          maxZoom: 18,
          zoomSnap: 0.5,
          attributionControl: false,
        });

        L.control.zoom({ position: "bottomright" }).addTo(instance);

        const pin = L.divIcon({
          className: "map-pin",
          html: '<span class="map-pin__ring"></span><span class="map-pin__dot"></span>',
          iconSize: [24, 24],
          iconAnchor: [12, 12],
        });
        L.marker(CENTER, { icon: pin, keyboard: false, title: "NCSISTEMAS — Luanda" }).addTo(instance);

        let tileErrors = 0;
        instance.on("tileerror", () => {
          tileErrors += 1;
          if (tileErrors > 4) setFailed(true);
        });

        // Settle layout, then a gentle entrance zoom.
        window.setTimeout(() => instance?.invalidateSize(), 80);
        window.setTimeout(() => instance?.setZoom(12, { animate: true, duration: 1.4 }), 360);

        const observer = new ResizeObserver(() => instance?.invalidateSize());
        observer.observe(hostRef.current);
        instance.once("unload", () => observer.disconnect());

        if (!cancelled) setMap(instance);
      } catch {
        if (!cancelled) setFailed(true);
      }
    })();

    return () => {
      cancelled = true;
      instance?.remove();
      setMap(null);
      tileRef.current = null;
      labelsRef.current = null;
    };
  }, []);

  // Tiles follow the active theme: a grey canvas plus its label layer.
  useEffect(() => {
    if (!map) return;

    let cancelled = false;
    const layers: TileLayer[] = [];

    (async () => {
      const L = (await import("leaflet")).default;
      if (cancelled) return;

      tileRef.current?.remove();

      const style = TILES[resolvedTheme];
      const base = L.tileLayer(style.base, {
        maxZoom: 18,
        maxNativeZoom: 16,
        crossOrigin: true,
      }).addTo(map);

      const labels = L.tileLayer(style.labels, {
        maxZoom: 18,
        maxNativeZoom: 16,
        crossOrigin: true,
        pane: "overlayPane",
      }).addTo(map);

      layers.push(base, labels);
      tileRef.current = base;
      labelsRef.current = labels;
    })();

    return () => {
      cancelled = true;
      layers.forEach((layer) => layer.remove());
    };
  }, [map, resolvedTheme]);

  return (
    <div className={cn("relative h-full w-full overflow-hidden bg-background", className)}>
      <div className="map-shell absolute inset-0">
        <div ref={hostRef} className="h-full w-full" aria-label="Mapa interactivo de Luanda, Angola" role="application" />
      </div>

      {failed && (
        <div className="absolute inset-0 grid place-items-center bg-[radial-gradient(ellipse_at_center,hsl(var(--brand-500)/0.18),transparent_70%)]">
          <a
            href={MAP_LINK}
            target="_blank"
            rel="noopener noreferrer"
            className="btn btn-outline-dark btn-sm"
          >
            <MapPin />
            Ver Luanda no Google Maps
          </a>
        </div>
      )}

      {/* Floating location card */}
      <div className="pointer-events-none absolute left-4 top-5 z-[500] sm:left-8">
        <div className="pointer-events-auto rounded-2xl border border-border/70 bg-background/85 px-4 py-3 shadow-lg backdrop-blur-md">
          <p className="flex items-center gap-2 text-sm font-semibold text-foreground">
            <span className="relative flex h-2 w-2">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-brand-400 opacity-70" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-brand-500" />
            </span>
            Luanda, Angola
          </p>
          <p className="mt-1 text-xs text-muted-foreground">Sede NCSISTEMAS</p>
          <a
            href={MAP_LINK}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-2 inline-flex items-center gap-1.5 text-xs font-semibold text-primary underline-offset-4 hover:underline"
          >
            Abrir no Google Maps
            <ExternalLink className="h-3 w-3" />
          </a>
        </div>
      </div>
    </div>
  );
}
