import type { Printer, TelemetryPoint, PrinterStatus } from "../../models";
import { SeededRandom, addNoise, clamp, smoothstep, hashString } from "./utils";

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
  pointsPerDay: number = 24,
  sessionSeed: number = 0
): TelemetryPoint[] {
  const telemetry: TelemetryPoint[] = [];
  const now = new Date();

  printers.forEach((printer) => {
    // Seed from full printer id + session so each printer has unique trends that vary by session
    const seed = hashString(printer.id + String(sessionSeed));
    const rng = new SeededRandom(seed);

    // Per-printer randomized traits (deterministic per printer, varies across printers)
    const printVolumeMultiplier = 0.6 + rng.next() * 0.8; // 0.6–1.4
    const printPeakHourShift = rng.nextInt(-2, 5); // Shift peak hours earlier/later
    const printDailyVariance = 0.3 + rng.next() * 0.5; // How much day-to-day volume varies (0.3–0.8)
    const printTrendDrift = (rng.next() - 0.5) * 0.4; // Slight upward/downward trend over period

    const tempBaseOffset = (rng.next() - 0.5) * 10; // -5 to +5°C from persona base
    const tempUsageSensitivity = 0.7 + rng.next() * 0.8; // 0.7–1.5× sensitivity to usage
    const tempDailyNoise = 0.03 + rng.next() * 0.08; // 3–11% hourly variance

    const jamBaseMultiplier = 0.6 + rng.next() * 0.9; // 0.6–1.5× base jam rate
    const jamTempSensitivity = 0.7 + rng.next() * 0.8; // How much temp affects jam (0.7–1.5)
    const jamDailyNoise = 0.1 + rng.next() * 0.15; // 10–25% extra variance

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

      // Day-level randomness for printed count (so each day has a different “busyness”)
      const dayPrintMultiplier = 1 + (rng.next() - 0.5) * 2 * printDailyVariance;
      // Slight trend over time: normalize so over full history we get ~±20% at most
      const trendMultiplier =
        1 + (daysOfHistory > 0 ? (daysOfHistory - day) / daysOfHistory : 0) * printTrendDrift;

      for (let hour = 0; hour < pointsPerDay; hour++) {
        currentDate.setHours(hour, 0, 0, 0);
        const timestamp = currentDate.toISOString();

        const shiftedHour = (hour + 24 - printPeakHourShift) % 24;
        const dailyMultiplier = getDailyUsageMultiplier(shiftedHour);

        // Calculate pages printed with per-printer volume, day variance, trend, and noise
        const basePagesThisHour =
          avgPagesPerHour *
          dailyMultiplier *
          weeklyMultiplier *
          printVolumeMultiplier *
          dayPrintMultiplier *
          trendMultiplier;
        const pagesPrinted = Math.max(0, Math.floor(addNoise(basePagesThisHour, 0.12, rng)));

        // Split into B&W vs color (typical office: ~70–85% B&W)
        const colorRatio = 0.15 + rng.next() * 0.2; // 15–35% color
        const pagesPrintedColor = Math.round(pagesPrinted * colorRatio);
        const pagesPrintedBlackWhite = Math.max(0, pagesPrinted - pagesPrintedColor);

        // Temperature with per-printer base offset, usage sensitivity, and variance
        const usageRatio = pagesPrinted / (avgPagesPerHour * 1.5);
        const tempIncrease = usageRatio * 15 * tempUsageSensitivity;
        const degTemp = degradation * 10;

        let temperature = addNoise(
          baseTemp.min +
            (baseTemp.max - baseTemp.min) * 0.5 +
            tempBaseOffset +
            tempIncrease +
            degTemp,
          tempDailyNoise,
          rng
        );
        temperature = clamp(temperature, 25, 85);

        // Jam rate with per-printer base multiplier and temp sensitivity
        let jamRate = baseJamRate * jamBaseMultiplier;

        if (temperature > 50) {
          const tempStress = (temperature - 50) / 30;
          jamRate += baseJamRate * 2 * smoothstep(tempStress) * jamTempSensitivity;
        }

        jamRate += degradation * 2;
        jamRate = addNoise(jamRate, jamDailyNoise, rng);
        jamRate = clamp(jamRate, 0, 10);

        // Calculate status based on metrics
        const status = calculateStatus(temperature, jamRate);

        telemetry.push({
          timestamp,
          printerId: printer.id,
          pagesPrinted,
          pagesPrintedBlackWhite,
          pagesPrintedColor,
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
