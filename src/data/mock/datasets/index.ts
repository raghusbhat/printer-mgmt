// Static datasets
// Pre-generated data for immediate use. Uses a session seed so each tab session
// gets stable but distinct random trends per printer; seed is retained in sessionStorage across refresh.

import { generateMockDataset } from "../generators";
import type { MockDataset } from "../generators";

const SESSION_SEED_KEY = "printer-mgmt-session-seed";

function getOrCreateSessionSeed(): number {
  try {
    const stored = sessionStorage.getItem(SESSION_SEED_KEY);
    if (stored !== null) {
      const n = parseInt(stored, 10);
      if (Number.isInteger(n)) return n;
    }
  } catch {
    // sessionStorage unavailable (e.g. private mode)
  }
  const seed = Math.floor(Math.random() * 0x7fffffff);
  try {
    sessionStorage.setItem(SESSION_SEED_KEY, String(seed));
  } catch {
    // ignore
  }
  return seed;
}

// Singleton pattern for dataset (in-memory cache for webpage lifetime)
let cachedDataset: MockDataset | null = null;

export function getDataset(): MockDataset {
  if (!cachedDataset) {
    const sessionSeed = getOrCreateSessionSeed();
    console.log("[Dataset] Generating mock data (session seed:", sessionSeed, ")...");
    cachedDataset = generateMockDataset({ sessionSeed });
    console.log("[Dataset] Mock data cached and ready");
  }
  return cachedDataset;
}

// Force regeneration (useful for testing). Merges in current session seed if not provided.
export function regenerateDataset(config?: Parameters<typeof generateMockDataset>[0]): MockDataset {
  console.log("[Dataset] Force regenerating mock data...");
  const sessionSeed = getOrCreateSessionSeed();
  cachedDataset = generateMockDataset({ ...config, sessionSeed: config?.sessionSeed ?? sessionSeed });
  return cachedDataset;
}

// Clear cache
export function clearDatasetCache(): void {
  cachedDataset = null;
}
