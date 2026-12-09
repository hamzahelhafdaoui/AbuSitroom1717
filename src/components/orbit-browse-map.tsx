import { useEffect, useRef } from "react";
import type { Map as MlMap, Marker, RasterTileSource, StyleSpecification } from "maplibre-gl";
import { gibsTileUrl, type GibsLayer } from "@/lib/gibs";

const DARK =
  "https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Dark_Gray_Base/MapServer/tile/{z}/{y}/{x}";

type Props = {
  lat: number;
  lon: number;
  date: string;
  layer: GibsLayer;
  className?: string;
};

export function OrbitBrowseMap({ lat, lon, date, layer, className }: Props) {
  const host = useRef<HTMLDivElement>(null);
  const mapRef = useRef<MlMap | null>(null);
  const markerRef = useRef<Marker | null>(null);
  const layerId = useRef(layer.id);
  const propsRef = useRef({ lat, lon, date, layer });
  propsRef.current = { lat, lon, date, layer };

  useEffect(() => {
    if (!host.current || mapRef.current) return;
    let cancelled = false;
    void import("maplibre-gl").then((maplibregl) => {
      if (cancelled || !host.current || mapRef.current) return;
      const { Map, Marker, NavigationControl } = maplibregl;
      const p = propsRef.current;
      const style: StyleSpecification = {
        version: 8,
        sources: {
          dark: { type: "raster", tiles: [DARK], tileSize: 256, attribution: "Esri" },
          gibs: {
            type: "raster",
            tiles: [gibsTileUrl(p.layer, p.date)],
            tileSize: 256,
            attribution: "NASA GIBS",
          },
        },
        layers: [
          { id: "dark", type: "raster", source: "dark" },
          { id: "gibs", type: "raster", source: "gibs", paint: { "raster-opacity": 0.92 } },
        ],
      };
      const map = new Map({
        container: host.current,
        style,
        center: [p.lon, p.lat],
        zoom: 5.4,
        attributionControl: { compact: true },
      });
      map.addControl(new NavigationControl({ visualizePitch: false }), "top-right");
      markerRef.current = new Marker({ color: "#e8a54b" }).setLngLat([p.lon, p.lat]).addTo(map);
      mapRef.current = map;
      layerId.current = p.layer.id;
    });
    return () => {
      cancelled = true;
      markerRef.current?.remove();
      markerRef.current = null;
      mapRef.current?.remove();
      mapRef.current = null;
    };
  }, []);

  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;
    map.easeTo({ center: [lon, lat], duration: 700 });
    markerRef.current?.setLngLat([lon, lat]);
  }, [lat, lon]);

  useEffect(() => {
    const map = mapRef.current;
    if (!map || !map.isStyleLoaded()) return;
    const src = map.getSource("gibs") as RasterTileSource | undefined;
    if (!src) return;
    const tiles = [gibsTileUrl(layer, date)];
    if (typeof (src as { setTiles?: (t: string[]) => void }).setTiles === "function") {
      (src as { setTiles: (t: string[]) => void }).setTiles(tiles);
    } else {
      map.removeLayer("gibs");
      map.removeSource("gibs");
      map.addSource("gibs", {
        type: "raster",
        tiles,
        tileSize: 256,
        attribution: "NASA GIBS",
      });
      map.addLayer({
        id: "gibs",
        type: "raster",
        source: "gibs",
        paint: { "raster-opacity": 0.92 },
      });
    }
    layerId.current = layer.id;
  }, [layer, date]);

  return (
    <div
      ref={host}
      className={className}
      role="img"
      aria-label={`${layer.title} at ${lat.toFixed(2)}, ${lon.toFixed(2)}`}
    />
  );
}
