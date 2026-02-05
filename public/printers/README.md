# Printer images (cached by model)

Images are loaded by **printer model** and served from this folder.

## Behaviour

- **Exact match:** If a file is mapped to a model slug in `src/lib/printerImages.ts` (e.g. `4845i` → `Canon-imageRUNNER-ADVANCE-DX-4845i.jpg`), that file is used.
- **No match:** Other models get one of the **pool images** in this folder, chosen deterministically by model name so the same model always shows the same image.
- **Fallback:** If an image fails to load, `default.svg` is shown.

## Adding or matching images

Add a mapping in `src/lib/printerImages.ts` in `MODEL_TO_IMAGE`: key = model slug (last part of model name, lowercased, e.g. `c5870i`, `4845i`), value = filename in this folder.

To add more images to the pool, put the file in this folder and add its filename to the `POOL_IMAGES` array in `printerImages.ts`.
