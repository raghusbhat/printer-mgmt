// Fleet API
// Abstraction layer for fleet-level operations
// UI components must only call these functions, never import mock data directly

import { getDataset } from "../mock/datasets";
import type { FleetMetrics, RegionSummary, PrinterWithMetrics, PrinterStatus } from "../models";

// Get overall fleet metrics
export function getFleetMetrics(): FleetMetrics {
  const { printers, telemetry, predictions } = getDataset();

  // Get latest status for each printer
  const latestTelemetryMap = new Map<string, PrinterStatus>();
  telemetry.forEach((t) => {
    latestTelemetryMap.set(t.printerId, t.status);
  });

  const healthyPrinters = Array.from(latestTelemetryMap.values()).filter(
    (s) => s === "ok"
  ).length;
  const warningPrinters = Array.from(latestTelemetryMap.values()).filter(
    (s) => s === "warning"
  ).length;
  const criticalPrinters = Array.from(latestTelemetryMap.values()).filter(
    (s) => s === "critical"
  ).length;

  // Calculate average risk score
  const avgRiskScore =
    predictions.reduce((sum, p) => sum + p.failureRiskScore, 0) / predictions.length;

  // Calculate total pages printed (last 30 days)
  const thirtyDaysAgo = new Date();
  thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
  const totalPagesPrinted = telemetry
    .filter((t) => new Date(t.timestamp) >= thirtyDaysAgo)
    .reduce((sum, t) => sum + t.pagesPrinted, 0);

  // Count predicted failures
  const predictedFailures7Days = predictions.filter(
    (p) => p.failureRiskScore > 0.6
  ).length;
  const predictedFailures30Days = predictions.filter(
    (p) => p.failureRiskScore > 0.4
  ).length;

  return {
    totalPrinters: printers.length,
    healthyPrinters,
    warningPrinters,
    criticalPrinters,
    avgRiskScore: Math.round(avgRiskScore * 100) / 100,
    totalPagesPrinted,
    predictedFailures7Days,
    predictedFailures30Days,
  };
}

// Get region summaries
export function getRegionSummaries(): RegionSummary[] {
  const { printers, telemetry, predictions } = getDataset();

  const regions = Array.from(new Set(printers.map((p) => p.region)));

  return regions.map((region) => {
    const regionPrinters = printers.filter((p) => p.region === region);
    const regionPrinterIds = new Set(regionPrinters.map((p) => p.id));

    // Get latest status for region printers
    const latestStatuses = new Map<string, PrinterStatus>();
    telemetry.forEach((t) => {
      if (regionPrinterIds.has(t.printerId)) {
        latestStatuses.set(t.printerId, t.status);
      }
    });

    const healthyCount = Array.from(latestStatuses.values()).filter(
      (s) => s === "ok"
    ).length;
    const warningCount = Array.from(latestStatuses.values()).filter(
      (s) => s === "warning"
    ).length;
    const criticalCount = Array.from(latestStatuses.values()).filter(
      (s) => s === "critical"
    ).length;

    // Calculate average risk score for region
    const regionPredictions = predictions.filter((p) =>
      regionPrinterIds.has(p.printerId)
    );
    const avgRiskScore =
      regionPredictions.reduce((sum, p) => sum + p.failureRiskScore, 0) /
      regionPredictions.length;

    return {
      region,
      printerCount: regionPrinters.length,
      healthyCount,
      warningCount,
      criticalCount,
      avgRiskScore: Math.round(avgRiskScore * 100) / 100,
    };
  });
}

// Get all printers with their current metrics
export function getAllPrintersWithMetrics(): PrinterWithMetrics[] {
  const { printers, telemetry, consumables, predictions } = getDataset();

  return printers.map((printer) => {
    // Get latest telemetry
    const printerTelemetry = telemetry
      .filter((t) => t.printerId === printer.id)
      .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());

    const lastTelemetry = printerTelemetry[0];

    // Get consumables
    const printerConsumables = consumables.find((c) => c.printerId === printer.id);

    // Get prediction
    const prediction = predictions.find((p) => p.printerId === printer.id);

    return {
      ...printer,
      currentStatus: lastTelemetry?.status || "ok",
      riskScore: prediction?.failureRiskScore || 0,
      tonerLevel: printerConsumables?.tonerBlackPct || 100,
      lastTelemetry,
    };
  });
}
