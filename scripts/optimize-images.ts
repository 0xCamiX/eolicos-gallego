/**
 * Pipeline de assets: convierte brand-assets/ a WebP optimizado en public/images.
 * Uso: bun scripts/optimize-images.ts
 */
import { mkdirSync, readdirSync } from 'node:fs';
import { basename, join } from 'node:path';
import sharp from 'sharp';

const ROOT = join(import.meta.dir, '..');
const SRC = join(ROOT, 'brand-assets');
const OUT = join(ROOT, 'public/images');

async function convert(
  input: string,
  output: string,
  maxSize: number,
  quality = 80,
) {
  await sharp(input)
    .rotate() // respeta orientación EXIF
    .resize({
      width: maxSize,
      height: maxSize,
      fit: 'inside',
      withoutEnlargement: true,
    })
    .webp({ quality })
    .toFile(output);
  console.log('ok', basename(output));
}

for (const dir of ['products', 'installs', 'brands']) {
  mkdirSync(join(OUT, dir), { recursive: true });
}

const jobs: Promise<void>[] = [];
const stripExt = (f: string) => f.replace(/\.(jpe?g|png)$/i, '');

for (const f of readdirSync(join(SRC, 'products'))) {
  if (!/\.(jpe?g|png)$/i.test(f)) continue;
  jobs.push(
    convert(
      join(SRC, 'products', f),
      join(OUT, 'products', `${stripExt(f)}.webp`),
      1600,
      82,
    ),
  );
}
for (const f of readdirSync(join(SRC, 'installs'))) {
  if (!/\.(jpe?g|png)$/i.test(f)) continue;
  jobs.push(
    convert(
      join(SRC, 'installs', f),
      join(OUT, 'installs', `install-${stripExt(f)}.webp`),
      1600,
      80,
    ),
  );
}
for (const f of readdirSync(join(SRC, 'brands'))) {
  if (!/\.(jpe?g|png)$/i.test(f)) continue;
  jobs.push(
    convert(
      join(SRC, 'brands', f),
      join(OUT, 'brands', `brand-${stripExt(f)}.webp`),
      600,
      85,
    ),
  );
}

await Promise.all(jobs);
console.log('done:', jobs.length, 'images');
