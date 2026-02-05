import { useEffect } from "react";
import L from "leaflet";
import "maplibre-gl";
// Extends L with maplibreGL when loaded
import "@maplibre/maplibre-gl-leaflet";
import { useMap } from "react-leaflet";

const DARK_STYLE_URL = "https://demotiles.maplibre.org/style.json";

export function MapLibreGLLayer() {
  const map = useMap();

  useEffect(() => {
    const glLayer = (L as unknown as { maplibreGL: (o: { style: string; interactive?: boolean }) => L.Layer }).maplibreGL({
      style: DARK_STYLE_URL,
      interactive: false,
    });
    glLayer.addTo(map);
    return () => {
      map.removeLayer(glLayer);
    };
  }, [map]);

  return null;
}
