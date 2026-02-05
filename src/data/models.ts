// Core data models for Canon Printer Fleet Intelligence Platform
// Following PRD section 7 specifications

export type PrinterPersona = "heavy" | "normal" | "light";

export type PrinterStatus = "ok" | "warning" | "critical";

export type CommunicationProtocol = "5G" | "Static IP" | "On Premise IP relay";

export type ConnectionStatus = "connected" | "not_reachable" | "shut_down";

export type FailureSeverity = "low" | "medium" | "high";

export interface Printer {
  id: string;
  model: string;
  region: string;
  office: string;
  installDate: string;
  dutyCycleMonthly: number;
  avgMonthlyPrints: number;
  persona: PrinterPersona;
  communicationProtocol: CommunicationProtocol;
  connectionStatus: ConnectionStatus;
  /** Present when protocol is Static IP or On Premise IP relay */
  ipAddress?: string;
}

export interface TelemetryPoint {
  timestamp: string;
  printerId: string;
  pagesPrinted: number;
  /** Black & white page count (included in pagesPrinted). */
  pagesPrintedBlackWhite: number;
  /** Color page count (included in pagesPrinted). */
  pagesPrintedColor: number;
  temperatureC: number;
  jamRatePct: number;
  status: PrinterStatus;
}

export interface Consumables {
  printerId: string;
  tonerBlackPct: number;
  drumLifePct: number;
  estimatedDaysRemaining: number;
}

export interface FailureEvent {
  id: string;
  printerId: string;
  errorCode: string;
  severity: FailureSeverity;
  predictedRootCause: string;
  predictedFailureDays: number;
  timestamp: string;
}

export interface Prediction {
  printerId: string;
  failureRiskScore: number; // 0-1
  slaBreachProbability: number; // 0-1
  recommendedAction: string;
}

// Aggregate types for UI consumption
export interface PrinterWithMetrics extends Printer {
  currentStatus: PrinterStatus;
  riskScore: number;
  tonerLevel: number;
  lastTelemetry?: TelemetryPoint;
}

export interface FleetMetrics {
  totalPrinters: number;
  healthyPrinters: number;
  warningPrinters: number;
  criticalPrinters: number;
  avgRiskScore: number;
  totalPagesPrinted: number;
  predictedFailures7Days: number;
  predictedFailures30Days: number;
}

export interface RegionSummary {
  region: string;
  printerCount: number;
  healthyCount: number;
  warningCount: number;
  criticalCount: number;
  avgRiskScore: number;
}
