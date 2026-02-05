// Printer API
// Abstraction layer for individual printer operations

import { getDataset } from "../mock/datasets";
import type {
  Printer,
  TelemetryPoint,
  Consumables,
  FailureEvent,
  Prediction,
  PrinterWithMetrics,
} from "../models";

// Get single printer by ID
export function getPrinterById(printerId: string): Printer | undefined {
  const { printers } = getDataset();
  return printers.find((p) => p.id === printerId);
}

// Get printer with all metrics
export function getPrinterWithMetrics(printerId: string): PrinterWithMetrics | undefined {
  const { printers, telemetry, consumables, predictions } = getDataset();

  const printer = printers.find((p) => p.id === printerId);
  if (!printer) return undefined;

  // Get latest telemetry
  const printerTelemetry = telemetry
    .filter((t) => t.printerId === printerId)
    .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());

  const lastTelemetry = printerTelemetry[0];

  // Get consumables
  const printerConsumables = consumables.find((c) => c.printerId === printerId);

  // Get prediction
  const prediction = predictions.find((p) => p.printerId === printerId);

  return {
    ...printer,
    currentStatus: lastTelemetry?.status || "ok",
    riskScore: prediction?.failureRiskScore || 0,
    tonerLevel: printerConsumables?.tonerBlackPct || 100,
    lastTelemetry,
  };
}

// Get telemetry for a printer
export function getPrinterTelemetry(
  printerId: string,
  daysBack?: number
): TelemetryPoint[] {
  const { telemetry } = getDataset();

  let filtered = telemetry.filter((t) => t.printerId === printerId);

  if (daysBack) {
    const cutoffDate = new Date();
    cutoffDate.setDate(cutoffDate.getDate() - daysBack);
    filtered = filtered.filter((t) => new Date(t.timestamp) >= cutoffDate);
  }

  return filtered.sort(
    (a, b) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime()
  );
}

// Get consumables for a printer
export function getPrinterConsumables(printerId: string): Consumables | undefined {
  const { consumables } = getDataset();
  return consumables.find((c) => c.printerId === printerId);
}

// Get failure events for a printer
export function getPrinterFailures(printerId: string): FailureEvent[] {
  const { failures } = getDataset();
  return failures.filter((f) => f.printerId === printerId);
}

// Get prediction for a printer
export function getPrinterPrediction(printerId: string): Prediction | undefined {
  const { predictions } = getDataset();
  return predictions.find((p) => p.printerId === printerId);
}
