import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import {
  PRODUCTS,
  Product,
  buildProductsFromUniqueFilenames,
  naturalSortFilenames,
} from "@/data/products";

/**
 * Dynamically scans `public/images/collection/` at build/server time via `fs.readdirSync`,
 * filters `.png | .jpg | .jpeg | .webp`, deduplicates both filenames and SHA-256 file bytes,
 * sorts naturally (`01..40`), and maps every unique file 1-to-1 to its own `Product` card.
 */
export function loadUniqueProductsFromDisk(): Product[] {
  try {
    const collectionDir = path.join(
      process.cwd(),
      "public",
      "images",
      "collection"
    );
    if (!fs.existsSync(collectionDir)) {
      return PRODUCTS;
    }

    const rawEntries = fs
      .readdirSync(collectionDir)
      .filter((file) => /\.(png|jpe?g|webp)$/i.test(file));

    if (rawEntries.length === 0) {
      return PRODUCTS;
    }

    const naturallySorted = naturalSortFilenames(rawEntries);
    const seenHashes = new Set<string>();
    const uniqueFilenames: string[] = [];

    for (const filename of naturallySorted) {
      const fullPath = path.join(collectionDir, filename);
      const buffer = fs.readFileSync(fullPath);
      const sha256 = crypto.createHash("sha256").update(buffer).digest("hex");
      if (!seenHashes.has(sha256)) {
        seenHashes.add(sha256);
        uniqueFilenames.push(filename);
      }
    }

    return buildProductsFromUniqueFilenames(
      uniqueFilenames,
      "/images/collection"
    );
  } catch {
    return PRODUCTS;
  }
}
