/**
 * Maps printer model name to a cached image path under /printers/.
 * Uses exact filename matches when applicable; otherwise picks deterministically from the image pool.
 */

const DEFAULT_IMAGE = "/printers/default.svg";

/** Model slug -> filename when the folder contains a matching image (e.g. 4845i -> Canon-...4845i.jpg). */
const MODEL_TO_IMAGE: Record<string, string> = {
  "4845i": "Canon-imageRUNNER-ADVANCE-DX-4845i.jpg",
};

/** Filenames in public/printers/ used for models without an exact match (picked by deterministic hash). */
const POOL_IMAGES = [
  "Canon-imageRUNNER-ADVANCE-DX-4845i.jpg",
  "4fdbff5a62264692a15a06329aadbb6b_iR-ADV-C5500i-III-(2.).png",
  "a81d9785702b41ff84fa643f288cff46_GX61X0_PKG_wBottle_op_en_Megatank_362.png",
];

/**
 * Derive a stable filename slug from the printer model (e.g. "imageRUNNER ADVANCE DX C5870i" -> "c5870i").
 */
export function modelToImageSlug(model: string): string {
  const trimmed = model.trim();
  const lastWord = trimmed.split(/\s+/).pop() ?? "";
  return lastWord.toLowerCase();
}

/** Simple deterministic hash of a string for picking from pool. */
function hashString(s: string): number {
  let h = 0;
  for (let i = 0; i < s.length; i++) {
    h = (h << 5) - h + s.charCodeAt(i);
    h |= 0;
  }
  return Math.abs(h);
}

/**
 * Returns the static asset URL for a printer model image.
 * Uses a matching file in public/printers/ when the name applies (e.g. 4845i); otherwise picks one of the pool images deterministically.
 */
export function getPrinterImageUrl(model: string): string {
  const slug = modelToImageSlug(model);
  if (!slug) return DEFAULT_IMAGE;
  const matched = MODEL_TO_IMAGE[slug];
  if (matched) return `/printers/${matched}`;
  const index = hashString(model) % POOL_IMAGES.length;
  return `/printers/${POOL_IMAGES[index]}`;
}

/** Fallback image when the selected image fails to load (e.g. 404). */
export function getPrinterImageFallbackUrl(): string {
  return DEFAULT_IMAGE;
}
