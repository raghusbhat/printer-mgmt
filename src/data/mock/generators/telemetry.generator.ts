import type { Printer, TelemetryPoint, PrinterStatus } from "../../models";
import { SeededRandom, addNoise, clamp, smoothstep } from "./utils";

// Base temperature ranges by persona
const BASE_TEMP_RANGES = {
  heavy: { min: 45, max: 65 },
  normal: { min: 35, max: 50 },
  light: { min: 28, max: 42 },
};

// Base jam rate by persona (percentage)
const BASE_JAM_RATES = {
  heavy: 2.5,
  normal: 1.2,
  light: 0.6,
};

// Calculate status based on temperature and jam rate
function calculateStatus(tempC: number, jamRatePct: number): PrinterStatus {
  // Critical if temp > 70 OR jam rate > 5%
  if (tempC > 70 || jamRatePct > 5.0) return "critical";

  // Warning if temp > 60 OR jam rate > 3%
  if (tempC > 60 || jamRatePct > 3.0) return "warning";

  return "ok";
}

// Generate daily usage pattern (more prints during business hours)
function getDailyUsageMultiplier(hourOfDay: number): number {
  // Peak hours: 9am-5pm
  if (hourOfDay >= 9 && hourOfDay <= 17) {
    return 1.0;
  } else if (hourOfDay >= 7 && hourOfDay < 9) {
    return 0.5; // Morning ramp-up
  } else if (hourOfDay > 17 && hourOfDay <= 19) {
    return 0.4; // Evening wind-down
  }
  return 0.1; // Night/early morning
}

// Generate weekly usage pattern (less on weekends)
function getWeeklyUsageMultiplier(dayOfWeek: number): number {
  // 0 = Sunday, 6 = Saturday
  if (dayOfWeek === 0 || dayOfWeek === 6) {
    return 0.2; // Weekend
  }
  return 1.0; // Weekday
}

// Generate degradation factor based on age and usage
function getDegradationFactor(printer: Printer, currentDate: Date): number {
  const installDate = new Date(printer.installDate);
  const ageInDays = (currentDate.getTime() - installDate.getTime()) / (1000 * 60 * 60 * 24);

  // Printers degrade slowly over time (0% at install, up to 40% degradation at 5 years)
  const ageFactor = Math.min(0.4, (ageInDays / 1825) * 0.4);

  // Heavy users degrade faster
  const usageFactor = printer.persona === "heavy" ? 1.5 : printer.persona === "normal" ? 1.0 : 0.7;

  return ageFactor * usageFactor;
}

export function generateTelemetry(
  printers: Printer[],
  daysOfHistory: number = 90,
  pointsPerDay: number = 24
): TelemetryPoint[] {
  const telemetry: TelemetryPoint[] = [];
  const now = new Date();

  printers.forEach((printer) => {
    const rng = new SeededRandom(printer.id.charCodeAt(0) * 1000);

    // Calculate base metrics for this printer
    const baseTemp = BASE_TEMP_RANGES[printer.persona];
    const baseJamRate = BASE_JAM_RATES[printer.persona];
    const avgPagesPerHour = printer.avgMonthlyPrints / (30 * 8); // Assume 8-hour workday

    for (let day = daysOfHistory; day >= 0; day--) {
      const currentDate = new Date(now);
      currentDate.setDate(currentDate.getDate() - day);

      const dayOfWeek = currentDate.getDay();
      const weeklyMultiplier = getWeeklyUsageMultiplier(dayOfWeek);
      const degradation = getDegradationFactor(printer, currentDate);

      for (let hour = 0; hour < pointsPerDay; hour++) {
        currentDate.setHours(hour, 0, 0, 0);
        const timestamp = currentDate.toISOString();

        const dailyMultiplier = getDailyUsageMultiplier(hour);

        // Calculate pages printed this hour with noise
        const basePagesThisHour = avgPagesPerHour * dailyMultiplier * weeklyMultiplier;
        const pagesPrinted = Math.max(0, Math.floor(addNoise(basePagesThisHour, 0.08, rng)));

        // Temperature increases with usage (cause → effect)
        const usageRatio = pagesPrinted / (avgPagesPerHour * 1.5); // Normalized to typical usage
        const tempIncrease = usageRatio * 15; // Up to +15°C from heavy usage
        const degTemp = degradation * 10; // Degraded printers run hotter

        let temperature = addNoise(
          baseTemp.min + (baseTemp.max - baseTemp.min) * 0.5 + tempIncrease + degTemp,
          0.05,
          rng
        );
        temperature = clamp(temperature, 25, 85);

        // Jam rate increases with temperature (effect → effect)
        let jamRate = baseJamRate;

        // Temperature above 50°C increases jam rate
        if (temperature > 50) {
          const tempStress = (temperature - 50) / 30; // 0 at 50°C, 1 at 80°C
          jamRate += baseJamRate * 2 * smoothstep(tempStress); // Up to 3x base rate
        }

        // Degradation increases jam rate
        jamRate += degradation * 2;

        // Add noise
        jamRate = addNoise(jamRate, 0.08, rng);
        jamRate = clamp(jamRate, 0, 10);

        // Calculate status based on metrics
        const status = calculateStatus(temperature, jamRate);

        telemetry.push({
          timestamp,
          printerId: printer.id,
          pagesPrinted,
          temperatureC: Math.round(temperature * 10) / 10,
          jamRatePct: Math.round(jamRate * 100) / 100,
          status,
        });
      }
    }
  });

  return telemetry;
}

// Generate only the last 24 hours for "live" data
export function generateLiveTelemetry(printers: Printer[]): TelemetryPoint[] {
  return generateTelemetry(printers, 1, 24);
}
