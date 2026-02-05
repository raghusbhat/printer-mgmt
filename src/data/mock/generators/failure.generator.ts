import type { Printer, TelemetryPoint, FailureEvent, Prediction, FailureSeverity } from "../../models";
import { SeededRandom, clamp } from "./utils";

interface ErrorCodeDefinition {
  code: string;
  rootCause: string;
  severity: FailureSeverity;
  tempThreshold?: number;
  jamRateThreshold?: number;
}

const ERROR_CODES: ErrorCodeDefinition[] = [
  {
    code: "E074",
    rootCause: "Fuser assembly thermal stress from sustained high-temperature operation",
    severity: "high",
    tempThreshold: 65,
  },
  {
    code: "E037",
    rootCause: "Paper feed mechanism wear correlated with elevated jam frequency",
    severity: "medium",
    jamRateThreshold: 3.5,
  },
  {
    code: "E201",
    rootCause: "Drum unit degradation accelerated by duty cycle exceeding design parameters",
    severity: "high",
    tempThreshold: 70,
  },
  {
    code: "E015",
    rootCause: "Toner dispenser motor stress from irregular usage patterns",
    severity: "low",
  },
  {
    code: "E092",
    rootCause: "Scanner unit calibration drift from thermal cycling",
    severity: "medium",
    tempThreshold: 60,
  },
];

// Calculate risk score based on telemetry
function calculateRiskScore(recentTelemetry: TelemetryPoint[], printer: Printer): number {
  if (recentTelemetry.length === 0) return 0;

  let riskScore = 0;

  // Temperature risk
  const avgTemp =
    recentTelemetry.reduce((sum, t) => sum + t.temperatureC, 0) / recentTelemetry.length;
  if (avgTemp > 60) riskScore += 0.3;
  if (avgTemp > 70) riskScore += 0.3;

  // Jam rate risk
  const avgJamRate =
    recentTelemetry.reduce((sum, t) => sum + t.jamRatePct, 0) / recentTelemetry.length;
  if (avgJamRate > 3) riskScore += 0.2;
  if (avgJamRate > 5) riskScore += 0.2;

  // Status risk
  const criticalCount = recentTelemetry.filter((t) => t.status === "critical").length;
  const warningCount = recentTelemetry.filter((t) => t.status === "warning").length;
  riskScore += (criticalCount / recentTelemetry.length) * 0.3;
  riskScore += (warningCount / recentTelemetry.length) * 0.15;

  // Age and usage risk
  const installDate = new Date(printer.installDate);
  const ageInYears = (Date.now() - installDate.getTime()) / (1000 * 60 * 60 * 24 * 365);
  if (ageInYears > 3) riskScore += 0.1;
  if (ageInYears > 4) riskScore += 0.1;

  return clamp(riskScore, 0, 1);
}

// Determine if a failure event should be generated
function shouldGenerateFailure(
  printer: Printer,
  recentTelemetry: TelemetryPoint[],
  rng: SeededRandom
): ErrorCodeDefinition | null {
  if (recentTelemetry.length === 0) return null;

  const latestTelemetry = recentTelemetry[recentTelemetry.length - 1];

  // Check temperature-based failures
  for (const error of ERROR_CODES.filter((e) => e.tempThreshold)) {
    if (
      latestTelemetry.temperatureC > error.tempThreshold! &&
      rng.chance(0.1) // 10% chance if threshold exceeded
    ) {
      return error;
    }
  }

  // Check jam rate-based failures
  for (const error of ERROR_CODES.filter((e) => e.jamRateThreshold)) {
    if (
      latestTelemetry.jamRatePct > error.jamRateThreshold! &&
      rng.chance(0.15) // 15% chance if threshold exceeded
    ) {
      return error;
    }
  }

  // Random failures (sparse)
  if (printer.persona === "heavy" && rng.chance(0.03)) {
    return rng.pick(ERROR_CODES);
  } else if (printer.persona === "normal" && rng.chance(0.01)) {
    return rng.pick(ERROR_CODES);
  } else if (printer.persona === "light" && rng.chance(0.005)) {
    return rng.pick(ERROR_CODES);
  }

  return null;
}

export function generateFailureEvents(
  printers: Printer[],
  telemetry: TelemetryPoint[]
): FailureEvent[] {
  const failures: FailureEvent[] = [];
  let failureCounter = 1;

  printers.forEach((printer) => {
    const rng = new SeededRandom(printer.id.charCodeAt(0) * 7777);

    // Get last 7 days of telemetry for this printer
    const printerTelemetry = telemetry
      .filter((t) => t.printerId === printer.id)
      .slice(-168); // 7 days * 24 hours

    const errorDef = shouldGenerateFailure(printer, printerTelemetry, rng);

    if (errorDef) {
      // Calculate predicted days to failure based on severity and current state
      let predictedDays: number;
      if (errorDef.severity === "high") {
        predictedDays = rng.nextInt(3, 14);
      } else if (errorDef.severity === "medium") {
        predictedDays = rng.nextInt(7, 30);
      } else {
        predictedDays = rng.nextInt(14, 60);
      }

      failures.push({
        id: `FAIL-${String(failureCounter++).padStart(5, "0")}`,
        printerId: printer.id,
        errorCode: errorDef.code,
        severity: errorDef.severity,
        predictedRootCause: errorDef.rootCause,
        predictedFailureDays: predictedDays,
        timestamp: new Date().toISOString(),
      });
    }
  });

  return failures;
}

export function generatePredictions(
  printers: Printer[],
  telemetry: TelemetryPoint[],
  failures: FailureEvent[]
): Prediction[] {
  return printers.map((printer) => {
    // Get recent telemetry (last 24 hours)
    const recentTelemetry = telemetry
      .filter((t) => t.printerId === printer.id)
      .slice(-24);

    const riskScore = calculateRiskScore(recentTelemetry, printer);

    // Check if printer has active failure prediction
    const activeFailure = failures.find((f) => f.printerId === printer.id);

    // SLA breach probability correlates with risk score
    const slaBreachProbability = clamp(riskScore * 1.2, 0, 1);

    // Generate recommended action
    let recommendedAction: string;

    if (activeFailure) {
      if (activeFailure.severity === "high") {
        recommendedAction = `Schedule immediate inspection - ${activeFailure.errorCode} predicted within ${activeFailure.predictedFailureDays} days`;
      } else if (activeFailure.severity === "medium") {
        recommendedAction = `Plan maintenance within 2 weeks - ${activeFailure.errorCode} indicators detected`;
      } else {
        recommendedAction = `Monitor closely - early ${activeFailure.errorCode} indicators present`;
      }
    } else if (riskScore > 0.7) {
      recommendedAction = "Schedule preventive maintenance - elevated operational stress detected";
    } else if (riskScore > 0.4) {
      recommendedAction = "Monitor usage patterns - approaching maintenance threshold";
    } else {
      recommendedAction = "Continue normal operation - all parameters within acceptable range";
    }

    return {
      printerId: printer.id,
      failureRiskScore: Math.round(riskScore * 100) / 100,
      slaBreachProbability: Math.round(slaBreachProbability * 100) / 100,
      recommendedAction,
    };
  });
}
