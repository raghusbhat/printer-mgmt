// Main generator coordinator
// This generates all mock data in the correct order to maintain cause-effect relationships

import { generatePrinters } from "./printer.generator";
import { generateTelemetry } from "./telemetry.generator";
import { generateConsumables } from "./consumables.generator";
import { generateFailureEvents, generatePredictions } from "./failure.generator";

export interface MockDataset {
  printers: ReturnType<typeof generatePrinters>;
  telemetry: ReturnType<typeof generateTelemetry>;
  consumables: ReturnType<typeof generateConsumables>;
  failures: ReturnType<typeof generateFailureEvents>;
  predictions: ReturnType<typeof generatePredictions>;
  generatedAt: string;
}

// Default configuration - reduced for performance
const DEFAULT_CONFIG = {
  printerCount: 150,
  daysOfHistory: 30,
  pointsPerDay: 4, // 6-hour intervals instead of hourly
  seed: 42,
  sessionSeed: 0,
};

export type MockDatasetConfig = {
  printerCount?: number;
  daysOfHistory?: number;
  pointsPerDay?: number;
  seed?: number;
  sessionSeed?: number;
};

// Generate complete dataset
export function generateMockDataset(config: MockDatasetConfig = DEFAULT_CONFIG): MockDataset {
  const fullConfig = { ...DEFAULT_CONFIG, ...config };
  console.log("[Mock Data] Starting generation with config:", fullConfig);

  // Step 1: Generate printers
  console.log("[Mock Data] Generating printers...");
  const printers = generatePrinters(fullConfig.printerCount!, fullConfig.seed!);

  // Step 2: Generate telemetry (depends on printers; uses sessionSeed for per-printer random trends)
  console.log("[Mock Data] Generating telemetry...");
  const telemetry = generateTelemetry(
    printers,
    fullConfig.daysOfHistory!,
    fullConfig.pointsPerDay!,
    fullConfig.sessionSeed ?? 0
  );

  // Step 3: Generate consumables (depends on printers)
  console.log("[Mock Data] Generating consumables...");
  const consumables = generateConsumables(printers);

  // Step 4: Generate failures (depends on printers and telemetry)
  console.log("[Mock Data] Generating failure events...");
  const failures = generateFailureEvents(printers, telemetry);

  // Step 5: Generate predictions (depends on printers, telemetry, and failures)
  console.log("[Mock Data] Generating predictions...");
  const predictions = generatePredictions(printers, telemetry, failures);

  console.log("[Mock Data] Generation complete:", {
    printers: printers.length,
    telemetry: telemetry.length,
    consumables: consumables.length,
    failures: failures.length,
    predictions: predictions.length,
  });

  return {
    printers,
    telemetry,
    consumables,
    failures,
    predictions,
    generatedAt: new Date().toISOString(),
  };
}

// Export individual generators
export { generatePrinters } from "./printer.generator";
export { generateTelemetry, generateLiveTelemetry } from "./telemetry.generator";
export { generateConsumables } from "./consumables.generator";
export { generateFailureEvents, generatePredictions } from "./failure.generator";
