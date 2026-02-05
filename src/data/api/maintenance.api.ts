// Maintenance API
// Abstraction layer for predictive maintenance operations

import { getDataset } from "../mock/datasets";
import type { FailureEvent, Prediction, PrinterWithMetrics } from "../models";

// Get all failure events
export function getAllFailures(): FailureEvent[] {
  const { failures } = getDataset();
  return failures.sort((a, b) => a.predictedFailureDays - b.predictedFailureDays);
}

// Get high-risk printers
export function getHighRiskPrinters(threshold: number = 0.5): PrinterWithMetrics[] {
  const { printers, predictions, telemetry, consumables } = getDataset();

  const highRiskPrinterIds = predictions
    .filter((p) => p.failureRiskScore >= threshold)
    .map((p) => p.printerId);

  return printers
    .filter((p) => highRiskPrinterIds.includes(p.id))
    .map((printer) => {
      const printerTelemetry = telemetry
        .filter((t) => t.printerId === printer.id)
        .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());

      const lastTelemetry = printerTelemetry[0];
      const printerConsumables = consumables.find((c) => c.printerId === printer.id);
      const prediction = predictions.find((p) => p.printerId === printer.id);

      return {
        ...printer,
        currentStatus: lastTelemetry?.status || "ok",
        riskScore: prediction?.failureRiskScore || 0,
        tonerLevel: printerConsumables?.tonerBlackPct || 100,
        lastTelemetry,
      };
    })
    .sort((a, b) => b.riskScore - a.riskScore);
}

// Get all predictions
export function getAllPredictions(): Prediction[] {
  const { predictions } = getDataset();
  return predictions.sort((a, b) => b.failureRiskScore - a.failureRiskScore);
}

// Get risk distribution (for charts)
export function getRiskDistribution(): { range: string; count: number }[] {
  const { predictions } = getDataset();

  const ranges = [
    { range: "0.0-0.2", min: 0, max: 0.2, count: 0 },
    { range: "0.2-0.4", min: 0.2, max: 0.4, count: 0 },
    { range: "0.4-0.6", min: 0.4, max: 0.6, count: 0 },
    { range: "0.6-0.8", min: 0.6, max: 0.8, count: 0 },
    { range: "0.8-1.0", min: 0.8, max: 1.0, count: 0 },
  ];

  predictions.forEach((p) => {
    const range = ranges.find((r) => p.failureRiskScore >= r.min && p.failureRiskScore < r.max);
    if (range) range.count++;
    else if (p.failureRiskScore === 1.0) ranges[4].count++; // Edge case for exactly 1.0
  });

  return ranges.map((r) => ({ range: r.range, count: r.count }));
}

// Calculate maintenance impact metrics
export function getMaintenanceImpactMetrics(): {
  failuresPrevented: number;
  downtimeSavedHours: number;
  costSavingsUSD: number;
} {
  const { failures } = getDataset();

  // Simulated impact metrics based on failures predicted
  const highSeverityCount = failures.filter((f) => f.severity === "high").length;
  const mediumSeverityCount = failures.filter((f) => f.severity === "medium").length;
  const lowSeverityCount = failures.filter((f) => f.severity === "low").length;

  // Assume intervention prevents 70% of predicted failures
  const failuresPrevented = Math.floor(failures.length * 0.7);

  // Average downtime per failure: high=8h, medium=4h, low=2h
  const downtimeSavedHours =
    highSeverityCount * 8 * 0.7 + mediumSeverityCount * 4 * 0.7 + lowSeverityCount * 2 * 0.7;

  // Average cost per failure: high=$2000, medium=$800, low=$300
  const costSavingsUSD =
    highSeverityCount * 2000 * 0.7 + mediumSeverityCount * 800 * 0.7 + lowSeverityCount * 300 * 0.7;

  return {
    failuresPrevented,
    downtimeSavedHours: Math.round(downtimeSavedHours),
    costSavingsUSD: Math.round(costSavingsUSD),
  };
}
