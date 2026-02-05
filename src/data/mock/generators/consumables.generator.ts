import type { Printer, Consumables } from "../../models";
import { SeededRandom, addNoise, clamp } from "./utils";

// Toner yields (pages per cartridge)
const TONER_YIELDS = {
  heavy: 15000,
  normal: 18000,
  light: 20000, // Better efficiency with less heat stress
};

// Drum life (pages)
const DRUM_LIFE = {
  heavy: 80000,
  normal: 100000,
  light: 120000,
};

// Calculate how many pages have been printed since install
function getLifetimePages(printer: Printer): number {
  const installDate = new Date(printer.installDate);
  const now = new Date();
  const monthsSinceInstall = (now.getTime() - installDate.getTime()) / (1000 * 60 * 60 * 24 * 30);
  return printer.avgMonthlyPrints * monthsSinceInstall;
}

// Calculate consumable percentage remaining
function calculateConsumableLevel(
  lifetimePages: number,
  lastReplacement: number,
  capacity: number,
  rng: SeededRandom
): number {
  const pagesSinceReplacement = lifetimePages - lastReplacement;

  // Non-linear depletion curve (faster near end due to efficiency loss)
  let usageRatio = pagesSinceReplacement / capacity;

  // Apply slight acceleration near the end
  if (usageRatio > 0.7) {
    usageRatio = 0.7 + (usageRatio - 0.7) * 1.3;
  }

  let remaining = (1 - usageRatio) * 100;
  remaining = addNoise(remaining, 0.03, rng);
  return clamp(remaining, 0, 100);
}

// Estimate days remaining based on usage rate
function estimateDaysRemaining(
  currentLevel: number,
  avgMonthlyPrints: number,
  capacity: number
): number {
  if (currentLevel <= 0) return 0;

  const pagesRemaining = (currentLevel / 100) * capacity;
  const avgDailyPrints = avgMonthlyPrints / 30;

  if (avgDailyPrints === 0) return 999;

  return Math.floor(pagesRemaining / avgDailyPrints);
}

export function generateConsumables(printers: Printer[]): Consumables[] {
  return printers.map((printer) => {
    const rng = new SeededRandom(printer.id.charCodeAt(printer.id.length - 1) * 1000);

    const lifetimePages = getLifetimePages(printer);
    const tonerCapacity = TONER_YIELDS[printer.persona];
    const drumCapacity = DRUM_LIFE[printer.persona];

    // Determine when last toner replacement occurred
    const tonerReplacementCycle = Math.floor(lifetimePages / tonerCapacity);
    const lastTonerReplacement = tonerReplacementCycle * tonerCapacity;

    // Determine when last drum replacement occurred
    const drumReplacementCycle = Math.floor(lifetimePages / drumCapacity);
    const lastDrumReplacement = drumReplacementCycle * drumCapacity;

    // Calculate current levels
    const tonerBlackPct = calculateConsumableLevel(lifetimePages, lastTonerReplacement, tonerCapacity, rng);
    const drumLifePct = calculateConsumableLevel(lifetimePages, lastDrumReplacement, drumCapacity, rng);

    // Calculate days remaining based on the lower of the two
    const tonerDays = estimateDaysRemaining(tonerBlackPct, printer.avgMonthlyPrints, tonerCapacity);
    const drumDays = estimateDaysRemaining(drumLifePct, printer.avgMonthlyPrints, drumCapacity);
    const estimatedDaysRemaining = Math.min(tonerDays, drumDays);

    return {
      printerId: printer.id,
      tonerBlackPct: Math.round(tonerBlackPct * 10) / 10,
      drumLifePct: Math.round(drumLifePct * 10) / 10,
      estimatedDaysRemaining,
    };
  });
}
