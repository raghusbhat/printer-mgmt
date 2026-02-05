import L from "leaflet";

export interface OfficeMarkerProps {
  printerCount: number;
  avgTonerPct: number;
  serviceOverdueCount: number;
}

const BASE_R = 12;
const INNER_RING_R = 16;
const OUTER_RING_R = 20;
const SIZE = OUTER_RING_R * 2 + 4;

function tonerColor(pct: number): string {
  if (pct >= 50) return "#22c55e";
  if (pct >= 20) return "#eab308";
  return "#ef4444";
}

export function createOfficeMarkerIcon(
  office: string,
  { printerCount, avgTonerPct, serviceOverdueCount }: OfficeMarkerProps
): L.DivIcon {
  const tonerPct = Math.round(Math.min(100, Math.max(0, avgTonerPct)));
  const overduePct =
    printerCount > 0 ? Math.min(100, (serviceOverdueCount / printerCount) * 100) : 0;
  const fillToner = tonerColor(avgTonerPct);

  const html = `
    <div class="office-marker" data-office="${office}" title="${office}">
      <svg width="${SIZE}" height="${SIZE}" viewBox="0 0 ${SIZE} ${SIZE}">
        <!-- Outer ring: service overdue (red arc) -->
        <circle
          cx="${SIZE / 2}" cy="${SIZE / 2}" r="${OUTER_RING_R}"
          fill="none" stroke="#ef4444" stroke-width="3"
          stroke-dasharray="${(overduePct / 100) * 2 * Math.PI * OUTER_RING_R} ${2 * Math.PI * OUTER_RING_R}"
          stroke-dashoffset="0"
          transform="rotate(-90 ${SIZE / 2} ${SIZE / 2})"
        />
        <!-- Inner ring: avg toner level (arc) -->
        <circle
          cx="${SIZE / 2}" cy="${SIZE / 2}" r="${INNER_RING_R}"
          fill="none" stroke="${fillToner}" stroke-width="2.5"
          stroke-dasharray="${(tonerPct / 100) * 2 * Math.PI * INNER_RING_R} ${2 * Math.PI * INNER_RING_R}"
          stroke-dashoffset="0"
          transform="rotate(-90 ${SIZE / 2} ${SIZE / 2})"
        />
        <!-- Base circle -->
        <circle
          cx="${SIZE / 2}" cy="${SIZE / 2}" r="${BASE_R}"
          fill="#18181b" stroke="#3f3f46" stroke-width="1.5"
        />
        <text x="${SIZE / 2}" y="${SIZE / 2 + 1}" text-anchor="middle" dominant-baseline="middle" fill="#e4e4e7" font-size="10" font-weight="600">${printerCount}</text>
      </svg>
    </div>
  `;

  return L.divIcon({
    html,
    className: "office-marker-wrapper",
    iconSize: [SIZE, SIZE],
    iconAnchor: [SIZE / 2, SIZE / 2],
  });
}
