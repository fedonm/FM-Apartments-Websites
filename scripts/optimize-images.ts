import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';
import { RESIDENCE_IDS } from '../src/shared/catalog.ts';

/**
 * Automatic WebP Optimizer targeting 200–400 KB per image.
 *
 * Works seamlessly with both Bun and Node:
 *   bun run optimize-images
 *   npx tsx scripts/optimize-images.ts
 *   npx tsx scripts/optimize-images.ts --source "/path/to/raw-photos" --slug mytilinaios
 */

const ALLOWED_SLUGS = [...RESIDENCE_IDS, 'hero'] as const;
const SOURCE_EXTENSIONS = new Set(['.jpg', '.jpeg', '.png', '.webp', '.avif', '.tiff']);

const MIN_TARGET_BYTES = 200 * 1024;
const MAX_TARGET_BYTES = 400 * 1024;
const DEFAULT_MAX_WIDTH = 1600;
const MIN_WIDTH = 960;

interface CliOptions {
  sourceDir?: string;
  slug?: string;
  renameSequential: boolean;
}

function parseArgs(argv: string[]): CliOptions {
  let sourceDir: string | undefined;
  let slug: string | undefined;
  let renameSequential = false;

  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === '--source' && argv[i + 1]) {
      sourceDir = argv[i + 1];
      i += 1;
    } else if (arg === '--slug' && argv[i + 1]) {
      slug = argv[i + 1];
      i += 1;
    } else if (arg === '--sequential') {
      renameSequential = true;
    }
  }

  return { sourceDir, slug, renameSequential };
}

function ensureInside(baseDir: string, targetPath: string): boolean {
  const resolvedBase = path.resolve(baseDir);
  const resolvedTarget = path.resolve(targetPath);
  return resolvedTarget === resolvedBase || resolvedTarget.startsWith(resolvedBase + path.sep);
}

async function encodeToTargetWebp(inputPath: string): Promise<{ buffer: Buffer; quality: number; width: number }> {
  const metadata = await sharp(inputPath).rotate().metadata();
  const originalWidth = metadata.width ?? DEFAULT_MAX_WIDTH;
  let width = Math.min(originalWidth, DEFAULT_MAX_WIDTH);

  let bestBuffer: Buffer | null = null;
  let bestQuality = 82;

  // Iteratively adjust quality & width to land cleanly in 200–400 KB range
  for (let attempt = 0; attempt < 4; attempt += 1) {
    let low = 45;
    let high = 94;
    let candidateBuffer: Buffer | null = null;
    let candidateQuality = 82;

    while (low <= high) {
      const mid = Math.floor((low + high) / 2);
      const buf = await sharp(inputPath)
        .rotate()
        .resize({ width, withoutEnlargement: true })
        .webp({ quality: mid, effort: 5, smartSubsample: true })
        .toBuffer();

      candidateBuffer = buf;
      candidateQuality = mid;

      if (buf.length > MAX_TARGET_BYTES) {
        high = mid - 1;
      } else if (buf.length < MIN_TARGET_BYTES && mid < 94) {
        low = mid + 1;
      } else {
        return { buffer: buf, quality: mid, width };
      }
    }

    if (candidateBuffer) {
      bestBuffer = candidateBuffer;
      bestQuality = candidateQuality;
      if (candidateBuffer.length <= MAX_TARGET_BYTES) {
        return { buffer: candidateBuffer, quality: candidateQuality, width };
      }
    }

    // Still above 400 KB even at low quality: reduce dimensions slightly
    const nextWidth = Math.max(MIN_WIDTH, Math.round(width * 0.85));
    if (nextWidth === width) {
      break;
    }
    width = nextWidth;
  }

  if (!bestBuffer) {
    throw new Error(`Failed to encode ${inputPath}`);
  }

  return { buffer: bestBuffer, quality: bestQuality, width };
}

async function optimizeDirectory(inputDir: string, outputDir: string, renameSequential: boolean): Promise<void> {
  if (!fs.existsSync(inputDir)) {
    console.warn(`[skip] Missing directory: ${inputDir}`);
    return;
  }

  fs.mkdirSync(outputDir, { recursive: true });

  const entries = fs
    .readdirSync(inputDir, { withFileTypes: true })
    .filter((entry) => entry.isFile())
    .map((entry) => entry.name)
    .filter((name) => SOURCE_EXTENSIONS.has(path.extname(name).toLowerCase()))
    .sort((a, b) => a.localeCompare(b, undefined, { numeric: true, sensitivity: 'base' }));

  if (entries.length === 0) {
    console.log(`[info] No source images found in ${inputDir}`);
    return;
  }

  let index = 1;
  for (const fileName of entries) {
    const inputPath = path.join(inputDir, fileName);
    const ext = path.extname(fileName).toLowerCase();
    const baseName = renameSequential ? String(index) : path.basename(fileName, ext);
    const outputFileName = `${baseName}.webp`;
    const outputPath = path.join(outputDir, outputFileName);

    if (!ensureInside(outputDir, outputPath)) {
      throw new Error(`Refusing to write outside target directory: ${outputPath}`);
    }

    const { buffer, quality, width } = await encodeToTargetWebp(inputPath);
    fs.writeFileSync(outputPath, buffer);

    // If converting non-webp files inside the same folder in-place, remove the original
    if (inputDir === outputDir && ext !== '.webp' && inputPath !== outputPath) {
      fs.unlinkSync(inputPath);
    }

    const kb = (buffer.length / 1024).toFixed(1);
    const flag =
      buffer.length >= MIN_TARGET_BYTES && buffer.length <= MAX_TARGET_BYTES
        ? 'TARGET'
        : buffer.length < MIN_TARGET_BYTES
          ? 'SMALLER'
          : 'OVER';
    console.log(`[${flag}] ${path.relative(process.cwd(), outputPath)}  (${kb} KB, ${width}px wide, q=${quality})`);
    index += 1;
  }
}

async function main(): Promise<void> {
  const options = parseArgs(process.argv.slice(2));
  const publicImagesRoot = path.resolve(process.cwd(), 'public/images');

  if (options.sourceDir || options.slug) {
    if (!options.sourceDir || !options.slug) {
      console.error('Usage: optimize-images --source <folder> --slug <mytilinaios|eleni|kalokairaki|hero> [--sequential]');
      process.exit(1);
    }
    if (!ALLOWED_SLUGS.includes(options.slug as (typeof ALLOWED_SLUGS)[number])) {
      console.error(`Invalid --slug "${options.slug}". Allowed: ${ALLOWED_SLUGS.join(', ')}`);
      process.exit(1);
    }

    const resolvedSource = path.resolve(options.sourceDir);
    const targetDir = path.join(publicImagesRoot, options.slug);
    await optimizeDirectory(resolvedSource, targetDir, options.renameSequential);
    return;
  }

  // Default mode: optimize all property folders in-place under public/images/
  for (const slug of ALLOWED_SLUGS) {
    const dir = path.join(publicImagesRoot, slug);
    await optimizeDirectory(dir, dir, false);
  }
}

main().catch((err) => {
  console.error('[error] Image optimization failed:', err instanceof Error ? err.message : String(err));
  process.exit(1);
});
