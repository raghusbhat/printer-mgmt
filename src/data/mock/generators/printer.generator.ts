import type { Printer, PrinterPersona, CommunicationProtocol, ConnectionStatus } from "../../models";
import { SeededRandom } from "./utils";

const COMMUNICATION_PROTOCOLS: CommunicationProtocol[] = ["5G", "Static IP", "On Premise IP relay"];

function determineConnectionStatus(rng: SeededRandom): ConnectionStatus {
  const roll = rng.next();
  if (roll < 0.9) return "connected";
  if (roll < 0.95) return "not_reachable";
  return "shut_down";
}

function generateIpAddress(rng: SeededRandom): string {
  return `${rng.nextInt(1, 223)}.${rng.nextInt(0, 256)}.${rng.nextInt(0, 256)}.${rng.nextInt(1, 255)}`;
}

const PRINTER_MODELS = [
  "imageRUNNER ADVANCE DX C5870i",
  "imageRUNNER ADVANCE DX C5760i",
  "imageRUNNER ADVANCE DX C3830i",
  "imageRUNNER ADVANCE DX C3720i",
  "imageRUNNER ADVANCE DX 6870i",
  "imageRUNNER ADVANCE DX 6860i",
  "imageRUNNER ADVANCE DX 4845i",
  "imageRUNNER ADVANCE DX 4825i",
];

const REGIONS = ["North India", "South India", "West India"];

const OFFICES = {
  "North India": ["Delhi HQ", "Noida Tech Hub", "Gurgaon Corporate", "Chandigarh Branch", "Jaipur Office"],
  "South India": ["Bangalore HQ", "Hyderabad Tech", "Chennai Operations", "Pune R&D", "Coimbatore Branch"],
  "West India": ["Mumbai HQ", "Ahmedabad Regional", "Surat Manufacturing", "Indore Branch", "Nagpur Office"],
};

/** Real-world [lat, lng] per office for map view. Key = office name. */
export const OFFICE_COORDINATES: Record<string, [number, number]> = {
  // North India
  "Delhi HQ": [28.6139, 77.209],
  "Noida Tech Hub": [28.5355, 77.391],
  "Gurgaon Corporate": [28.4595, 77.0266],
  "Chandigarh Branch": [30.7333, 76.7794],
  "Jaipur Office": [26.9124, 75.7873],
  // South India
  "Bangalore HQ": [12.9716, 77.5946],
  "Hyderabad Tech": [17.385, 78.4867],
  "Chennai Operations": [13.0827, 80.2707],
  "Pune R&D": [18.5204, 73.8567],
  "Coimbatore Branch": [11.0168, 76.9558],
  // West India
  "Mumbai HQ": [19.076, 72.8777],
  "Ahmedabad Regional": [23.0225, 72.5714],
  "Surat Manufacturing": [21.1702, 72.8311],
  "Indore Branch": [22.7196, 75.8577],
  "Nagpur Office": [21.1458, 79.0882],
};

interface PersonaConfig {
  dutyCycleRange: [number, number];
  avgPrintsRange: [number, number];
  probability: number;
}

const PERSONA_CONFIGS: Record<PrinterPersona, PersonaConfig> = {
  heavy: {
    dutyCycleRange: [180000, 300000],
    avgPrintsRange: [25000, 45000],
    probability: 0.15, // 15% heavy users
  },
  normal: {
    dutyCycleRange: [80000, 180000],
    avgPrintsRange: [10000, 25000],
    probability: 0.65, // 65% normal users
  },
  light: {
    dutyCycleRange: [30000, 80000],
    avgPrintsRange: [3000, 10000],
    probability: 0.20, // 20% light users
  },
};

function determinePersona(rng: SeededRandom): PrinterPersona {
  const roll = rng.next();
  if (roll < PERSONA_CONFIGS.heavy.probability) return "heavy";
  if (roll < PERSONA_CONFIGS.heavy.probability + PERSONA_CONFIGS.normal.probability) return "normal";
  return "light";
}

function generateInstallDate(rng: SeededRandom): string {
  // Printers installed between 6 months and 5 years ago
  const daysAgo = rng.nextInt(180, 1825);
  const date = new Date();
  date.setDate(date.getDate() - daysAgo);
  return date.toISOString().split("T")[0];
}

export function generatePrinters(count: number = 350, seed: number = 42): Printer[] {
  const rng = new SeededRandom(seed);
  const printers: Printer[] = [];

  // Distribute printers across regions roughly evenly
  const printersPerRegion = Math.floor(count / REGIONS.length);
  const remainder = count % REGIONS.length;

  for (let regionIndex = 0; regionIndex < REGIONS.length; regionIndex++) {
    const region = REGIONS[regionIndex];
    const offices = OFFICES[region as keyof typeof OFFICES];
    const regionPrinterCount = printersPerRegion + (regionIndex < remainder ? 1 : 0);

    for (let i = 0; i < regionPrinterCount; i++) {
      const persona = determinePersona(rng);
      const config = PERSONA_CONFIGS[persona];
      const communicationProtocol = rng.pick(COMMUNICATION_PROTOCOLS);
      const connectionStatus = determineConnectionStatus(rng);
      const ipAddress =
        (communicationProtocol === "Static IP" || communicationProtocol === "On Premise IP relay")
          ? generateIpAddress(rng)
          : undefined;

      const printer: Printer = {
        id: `PRT-${region.substring(0, 2).toUpperCase()}-${String(i + 1).padStart(4, "0")}`,
        model: rng.pick(PRINTER_MODELS),
        region,
        office: rng.pick(offices),
        installDate: generateInstallDate(rng),
        dutyCycleMonthly: rng.nextInt(config.dutyCycleRange[0], config.dutyCycleRange[1]),
        avgMonthlyPrints: rng.nextInt(config.avgPrintsRange[0], config.avgPrintsRange[1]),
        persona,
        communicationProtocol,
        connectionStatus,
        ipAddress,
      };

      printers.push(printer);
    }
  }

  return printers;
}
