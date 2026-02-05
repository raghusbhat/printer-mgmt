// Static datasets
// Pre-generated data for immediate use
// Regenerate by calling generateMockDataset() and saving the result

import { generateMockDataset } from "../generators";
import type { MockDataset } from "../generators";

// Singleton pattern for dataset
let cachedDataset: MockDataset | null = null;

export function getDataset(): MockDataset {
  if (!cachedDataset) {
    console.log("[Dataset] Generating mock data for the first time...");
    cachedDataset = generateMockDataset();
    console.log("[Dataset] Mock data cached and ready");
  }
  return cachedDataset;
}

// Force regeneration (useful for testing different seeds)
export function regenerateDataset(config?: Parameters<typeof generateMockDataset>[0]): MockDataset {
  console.log("[Dataset] Force regenerating mock data...");
  cachedDataset = generateMockDataset(config);
  return cachedDataset;
}

// Clear cache
export function clearDatasetCache(): void {
  cachedDataset = null;
}
