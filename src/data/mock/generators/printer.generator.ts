import type { Printer, PrinterPersona } from "../../models";
import { SeededRandom } from "./utils";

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

      const printer: Printer = {
        id: `PRT-${region.substring(0, 2).toUpperCase()}-${String(i + 1).padStart(4, "0")}`,
        model: rng.pick(PRINTER_MODELS),
        region,
        office: rng.pick(offices),
        installDate: generateInstallDate(rng),
        dutyCycleMonthly: rng.nextInt(config.dutyCycleRange[0], config.dutyCycleRange[1]),
        avgMonthlyPrints: rng.nextInt(config.avgPrintsRange[0], config.avgPrintsRange[1]),
        persona,
      };

      printers.push(printer);
    }
  }

  return printers;
}
