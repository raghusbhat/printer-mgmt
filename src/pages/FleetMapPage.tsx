import { useMemo, useState, useEffect } from "react";
import { MapContainer, Marker, Popup, useMap, useMapEvents, TileLayer, LayersControl } from "react-leaflet";
import L from "leaflet";
import MarkerClusterGroup from "react-leaflet-cluster";
import { getDataset } from "@/data/mock/datasets";
import { OFFICE_COORDINATES } from "@/data/mock/generators/printer.generator";
import { createOfficeMarkerIcon } from "@/components/OfficeMarkerIcon";
import { MapLibreGLLayer } from "@/components/MapLibreGLLayer";
import "leaflet/dist/leaflet.css";
import "react-leaflet-cluster/dist/assets/MarkerCluster.css";
import "react-leaflet-cluster/dist/assets/MarkerCluster.Default.css";

const INDIA_CENTER: L.LatLngTuple = [20.5, 78];
const INITIAL_ZOOM = 5;
const MAX_ZOOM = 18;

export interface OfficeStats {
  office: string;
  region: string;
  printerCount: number;
  avgTonerPct: number;
  serviceOverdueCount: number;
  lat: number;
  lng: number;
}

function useOfficeStats(): OfficeStats[] {
  return useMemo(() => {
    const { printers, consumables, predictions, failures } = getDataset();
    const officeMap = new Map<
      string,
      { region: string; printerIds: Set<string>; tonerSum: number; tonerCount: number; overdueIds: Set<string> }
    >();

    const overduePrinterIds = new Set<string>();
    predictions.forEach((p) => {
      if (p.failureRiskScore >= 0.8) overduePrinterIds.add(p.printerId);
    });
    failures.forEach((f) => {
      if (f.predictedFailureDays <= 0) overduePrinterIds.add(f.printerId);
    });

    printers.forEach((p) => {
      const key = p.office;
      if (!officeMap.has(key)) {
        officeMap.set(key, {
          region: p.region,
          printerIds: new Set(),
          tonerSum: 0,
          tonerCount: 0,
          overdueIds: new Set(),
        });
      }
      const rec = officeMap.get(key)!;
      rec.printerIds.add(p.id);
      if (overduePrinterIds.has(p.id)) rec.overdueIds.add(p.id);
      const cons = consumables.find((c) => c.printerId === p.id);
      if (cons) {
        rec.tonerSum += cons.tonerBlackPct;
        rec.tonerCount += 1;
      }
    });

    const result: OfficeStats[] = [];
    officeMap.forEach((rec, office) => {
      const coords = OFFICE_COORDINATES[office];
      if (!coords || rec.printerIds.size === 0) return;
      const avgToner = rec.tonerCount > 0 ? rec.tonerSum / rec.tonerCount : 100;
      result.push({
        office,
        region: rec.region,
        printerCount: rec.printerIds.size,
        avgTonerPct: avgToner,
        serviceOverdueCount: rec.overdueIds.size,
        lat: coords[0],
        lng: coords[1],
      });
    });
    return result;
  }, []);
}

function ZoomLevelListener({ setZoom }: { setZoom: (z: number) => void }) {
  const map = useMap();
  useMapEvents({ zoomend: () => setZoom(map.getZoom()) });
  useEffect(() => {
    setZoom(map.getZoom());
  }, [map, setZoom]);
  return null;
}

export function FleetMapPage() {
  const officeStats = useOfficeStats();
  const [zoom, setZoom] = useState(INITIAL_ZOOM);

  return (
    <div className="h-full flex flex-col">
      <div className="relative flex-1 min-h-0">
        <MapContainer
          center={INDIA_CENTER}
          zoom={INITIAL_ZOOM}
          maxZoom={MAX_ZOOM}
          className="h-full w-full"
          style={{ height: "100%", width: "100%", background: "#101012" }}
          zoomControl={true}
        >
          <LayersControl position="topright" collapsed={false}>
            <LayersControl.BaseLayer name="OSM (light)" checked>
              <TileLayer
                url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
              />
            </LayersControl.BaseLayer>
            <LayersControl.BaseLayer name="CARTO Light">
              <TileLayer
                url="https://cartodb-basemaps-{s}.global.ssl.fastly.net/light_all/{z}/{x}/{y}.png"
                attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> &copy; <a href="https://carto.com/attributions">CARTO</a>'
              />
            </LayersControl.BaseLayer>
            <LayersControl.BaseLayer name="Dark (MapLibre)">
              <MapLibreGLLayer />
            </LayersControl.BaseLayer>
          </LayersControl>
          <MarkerClusterGroup
            chunkedLoading
            maxClusterRadius={60}
            spiderfyOnMaxZoom={true}
            showCoverageOnHover={false}
            zoomToBoundsOnClick={true}
            iconCreateFunction={(cluster: { getChildCount: () => number }) => {
              const count = cluster.getChildCount();
              return L.divIcon({
                html: `<span class="cluster-count">${count}</span>`,
                className: "office-cluster-icon",
                iconSize: L.point(40, 40),
                iconAnchor: [20, 20],
              });
            }}
          >
            {officeStats.map((stats) => (
              <Marker
                key={stats.office}
                position={[stats.lat, stats.lng]}
                icon={createOfficeMarkerIcon(stats.office, {
                  printerCount: stats.printerCount,
                  avgTonerPct: stats.avgTonerPct,
                  serviceOverdueCount: stats.serviceOverdueCount,
                })}
              >
                <Popup>
                  <div className="min-w-[160px] text-left text-[13px]">
                    <div className="font-semibold text-zinc-100">{stats.office}</div>
                    <div className="mt-1 text-zinc-400">{stats.region}</div>
                    <div className="mt-2 space-y-0.5 text-zinc-300">
                      <div>Printers: {stats.printerCount}</div>
                      <div>Avg toner: {Math.round(stats.avgTonerPct)}%</div>
                      <div className="text-red-400">Service overdue: {stats.serviceOverdueCount}</div>
                    </div>
                  </div>
                </Popup>
              </Marker>
            ))}
          </MarkerClusterGroup>
          <ZoomLevelListener setZoom={setZoom} />
        </MapContainer>
        <div className="absolute bottom-4 right-4 z-[1000] rounded-md border border-zinc-600 bg-[#18181b] px-3 py-1.5 text-[13px] font-medium text-zinc-300 shadow-lg">
          Zoom: {zoom}
        </div>
      </div>
    </div>
  );
}
