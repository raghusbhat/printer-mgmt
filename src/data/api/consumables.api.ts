// Consumables API
// Abstraction layer for consumables and supply chain operations

import { getDataset } from "../mock/datasets";
import type { Consumables, Printer } from "../models";

export interface ConsumableWithPrinter extends Consumables {
  printer: Printer;
}

// Get all consumables
export function getAllConsumables(): Consumables[] {
  const { consumables } = getDataset();
  return consumables;
}

// Get consumables for printers nearing depletion
export function getLowConsumables(
  threshold: number = 20
): ConsumableWithPrinter[] {
  const { consumables, printers } = getDataset();

  return consumables
    .filter(
      (c) => c.tonerBlackPct <= threshold || c.drumLifePct <= threshold
    )
    .map((consumable) => {
      const printer = printers.find((p) => p.id === consumable.printerId)!;
      return {
        ...consumable,
        printer,
      };
    })
    .sort((a, b) => a.estimatedDaysRemaining - b.estimatedDaysRemaining);
}

// Get consumables requiring immediate attention (< 7 days)
export function getCriticalConsumables(): ConsumableWithPrinter[] {
  const { consumables, printers } = getDataset();

  return consumables
    .filter((c) => c.estimatedDaysRemaining < 7)
    .map((consumable) => {
      const printer = printers.find((p) => p.id === consumable.printerId)!;
      return {
        ...consumable,
        printer,
      };
    })
    .sort((a, b) => a.estimatedDaysRemaining - b.estimatedDaysRemaining);
}

// Get toner depletion trends for a specific printer (last 90 days simulated)
export function getTonerDepletionTrend(printerId: string): {
  day: number;
  tonerPct: number;
}[] {
  const { consumables, printers } = getDataset();

  const consumable = consumables.find((c) => c.printerId === printerId);
  const printer = printers.find((p) => p.id === printerId);

  if (!consumable || !printer) return [];

  // Simulate historical depletion curve
  const currentLevel = consumable.tonerBlackPct;
  const daysRemaining = consumable.estimatedDaysRemaining;

  // Back-calculate daily depletion rate
  const dailyDepletion = daysRemaining > 0 ? currentLevel / daysRemaining : 0;

  // Generate 90-day trend
  const trend: { day: number; tonerPct: number }[] = [];
  const startLevel = Math.min(100, currentLevel + dailyDepletion * 90);

  for (let day = 90; day >= 0; day--) {
    const level = startLevel - dailyDepletion * (90 - day);
    trend.push({
      day: -day, // Negative days = days ago
      tonerPct: Math.max(0, Math.round(level * 10) / 10),
    });
  }

  return trend;
}

// Calculate auto-reorder recommendations
export function getAutoReorderRecommendations(): {
  printerId: string;
  printer: Printer;
  itemType: "toner" | "drum";
  currentLevel: number;
  daysRemaining: number;
  recommendedOrderDate: string;
}[] {
  const { consumables, printers } = getDataset();

  const recommendations: ReturnType<typeof getAutoReorderRecommendations> = [];

  consumables.forEach((consumable) => {
    const printer = printers.find((p) => p.id === consumable.printerId);
    if (!printer) return;

    // Recommend order when: < 30 days remaining AND < 40% level
    const tonerNeedsOrder =
      consumable.tonerBlackPct < 40 && consumable.estimatedDaysRemaining < 30;
    const drumNeedsOrder =
      consumable.drumLifePct < 40 && consumable.estimatedDaysRemaining < 30;

    if (tonerNeedsOrder) {
      const orderDate = new Date();
      orderDate.setDate(
        orderDate.getDate() + Math.max(0, consumable.estimatedDaysRemaining - 7)
      );

      recommendations.push({
        printerId: printer.id,
        printer,
        itemType: "toner",
        currentLevel: consumable.tonerBlackPct,
        daysRemaining: consumable.estimatedDaysRemaining,
        recommendedOrderDate: orderDate.toISOString().split("T")[0],
      });
    }

    if (drumNeedsOrder) {
      const orderDate = new Date();
      orderDate.setDate(
        orderDate.getDate() + Math.max(0, consumable.estimatedDaysRemaining - 7)
      );

      recommendations.push({
        printerId: printer.id,
        printer,
        itemType: "drum",
        currentLevel: consumable.drumLifePct,
        daysRemaining: consumable.estimatedDaysRemaining,
        recommendedOrderDate: orderDate.toISOString().split("T")[0],
      });
    }
  });

  return recommendations.sort((a, b) => a.daysRemaining - b.daysRemaining);
}

// Get consumables summary statistics
export function getConsumablesSummary(): {
  totalPrinters: number;
  lowTonerCount: number;
  lowDrumCount: number;
  criticalCount: number;
  avgTonerLevel: number;
  avgDrumLife: number;
} {
  const { consumables } = getDataset();

  const lowTonerCount = consumables.filter((c) => c.tonerBlackPct < 20).length;
  const lowDrumCount = consumables.filter((c) => c.drumLifePct < 20).length;
  const criticalCount = consumables.filter((c) => c.estimatedDaysRemaining < 7).length;

  const avgTonerLevel =
    consumables.reduce((sum, c) => sum + c.tonerBlackPct, 0) / consumables.length;
  const avgDrumLife =
    consumables.reduce((sum, c) => sum + c.drumLifePct, 0) / consumables.length;

  return {
    totalPrinters: consumables.length,
    lowTonerCount,
    lowDrumCount,
    criticalCount,
    avgTonerLevel: Math.round(avgTonerLevel * 10) / 10,
    avgDrumLife: Math.round(avgDrumLife * 10) / 10,
  };
}
