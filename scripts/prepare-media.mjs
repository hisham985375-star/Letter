import fs from 'node:fs/promises';
import path from 'node:path';
import heicConvert from 'heic-convert';
import sharp from 'sharp';

const ROOT = process.cwd();
const OUT_MEDIA = path.join(ROOT, 'public', 'media');
const OUT_PHOTOS = path.join(OUT_MEDIA, 'photos');
const OUT_VIDEOS = path.join(OUT_MEDIA, 'videos');

await fs.mkdir(OUT_PHOTOS, { recursive: true });
await fs.mkdir(OUT_VIDEOS, { recursive: true });

// 1. Convert HEIC photos to upright, optimized JPEGs
const heicFiles = [
  { src: '1000214719.heic', out: 'memory-1.jpg' },
  { src: '1000214723.heic', out: 'memory-2.jpg' },
  { src: '1000214732.heic', out: 'memory-3.jpg' },
  { src: '1000214738.heic', out: 'memory-4.jpg' },
  { src: 'IMG_2264.heic', out: 'memory-5.jpg' }
];

for (const item of heicFiles) {
  const srcPath = path.join(ROOT, item.src);
  const outPath = path.join(OUT_PHOTOS, item.out);
  const inputBuffer = await fs.readFile(srcPath);
  const jpegBuffer = await heicConvert({
    buffer: inputBuffer,
    format: 'JPEG',
    quality: 0.92
  });
  await sharp(Buffer.from(jpegBuffer))
    .rotate()
    .resize({ width: 1400, height: 1400, fit: 'inside', withoutEnlargement: true })
    .jpeg({ quality: 88, mozjpeg: true })
    .toFile(outPath);
  const meta = await sharp(outPath).metadata();
  console.log(`Converted ${item.src} -> ${item.out} (${meta.width}x${meta.height})`);
}

// 2. Auto-orient IMG_2497.JPG
{
  const srcPath = path.join(ROOT, 'IMG_2497.JPG');
  const outPath = path.join(OUT_PHOTOS, 'memory-6.jpg');
  const rawMeta = await sharp(srcPath).metadata();
  console.log(`IMG_2497.JPG raw metadata: ${rawMeta.width}x${rawMeta.height}, orientation=${rawMeta.orientation}`);
  await sharp(srcPath)
    .rotate()
    .resize({ width: 1400, height: 1400, fit: 'inside', withoutEnlargement: true })
    .jpeg({ quality: 88, mozjpeg: true })
    .toFile(outPath);
  const meta = await sharp(outPath).metadata();
  console.log(`Processed IMG_2497.JPG -> memory-6.jpg (${meta.width}x${meta.height})`);
}

// 3. Process cover.png: remove outer white background via border flood-fill with soft edge feathering
{
  const coverPath = path.join(ROOT, 'cover.png');
  const outPath = path.join(OUT_MEDIA, 'bouquet-hand.png');
  const { data, info } = await sharp(coverPath)
    .ensureAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });

  const { width, height, channels } = info;
  const visited = new Uint8Array(width * height);
  const isBg = new Uint8Array(width * height);

  // Check if pixel is near-white background
  const isNearWhite = (idx) => {
    const o = idx * channels;
    const r = data[o];
    const g = data[o + 1];
    const b = data[o + 2];
    const a = data[o + 3];
    if (a < 20) return true;
    const minC = Math.min(r, g, b);
    const maxC = Math.max(r, g, b);
    return minC >= 238 && maxC - minC <= 18;
  };

  // BFS from all four borders so interior whites (white lilies / white cuff) are untouched
  const queue = new Int32Array(width * height);
  let head = 0;
  let tail = 0;

  const enqueueIfBg = (x, y) => {
    if (x < 0 || x >= width || y < 0 || y >= height) return;
    const idx = y * width + x;
    if (visited[idx]) return;
    visited[idx] = 1;
    if (isNearWhite(idx)) {
      isBg[idx] = 1;
      queue[tail++] = idx;
    }
  };

  for (let x = 0; x < width; x++) {
    enqueueIfBg(x, 0);
    enqueueIfBg(x, height - 1);
  }
  for (let y = 0; y < height; y++) {
    enqueueIfBg(0, y);
    enqueueIfBg(width - 1, y);
  }

  while (head < tail) {
    const idx = queue[head++];
    const x = idx % width;
    const y = (idx - x) / width;
    enqueueIfBg(x - 1, y);
    enqueueIfBg(x + 1, y);
    enqueueIfBg(x, y - 1);
    enqueueIfBg(x, y + 1);
  }

  // Apply transparency and 1px soft edge anti-aliasing where foreground meets removed bg
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const idx = y * width + x;
      const o = idx * channels;
      if (isBg[idx]) {
        data[o + 3] = 0;
      } else {
        // Check 4-neighbors for bg adjacency to gently feather white halo
        let bgNeighbors = 0;
        if (x > 0 && isBg[idx - 1]) bgNeighbors++;
        if (x < width - 1 && isBg[idx + 1]) bgNeighbors++;
        if (y > 0 && isBg[idx - width]) bgNeighbors++;
        if (y < height - 1 && isBg[idx + width]) bgNeighbors++;

        if (bgNeighbors > 0) {
          const lum = (data[o] + data[o + 1] + data[o + 2]) / 3;
          if (lum > 215) {
            const factor = Math.max(0.15, 1 - (lum - 215) / 45);
            data[o + 3] = Math.round(data[o + 3] * factor);
          }
        }
      }
    }
  }

  await sharp(data, { raw: { width, height, channels } })
    .png()
    .toFile(outPath);
  console.log(`Processed cover.png -> bouquet-hand.png (${width}x${height})`);
}

// 4. Process envelope (1000232721.jpg) and inspect wax seal bounds
{
  const envSrc = path.join(ROOT, '1000232721.jpg');
  const envOut = path.join(OUT_MEDIA, 'envelope.jpg');
  const meta = await sharp(envSrc).metadata();
  await sharp(envSrc).jpeg({ quality: 92 }).toFile(envOut);
  console.log(`Copied envelope: ${meta.width}x${meta.height}`);

  // Extract the wax seal patch (center of envelope, around 33%..67% X, 40%..60% Y)
  // Let's inspect actual brightness/redness in center region to craft a clean organic alpha mask
  const { data, info } = await sharp(envSrc).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  const w = info.width;
  const h = info.height;

  // Find the exact wax seal center & radius in 1000232721.jpg
  // Wax seal is brighter saturated red compared to darker burgundy envelope paper
  const sealLeft = Math.round(w * 0.34);
  const sealTop = Math.round(h * 0.415);
  const sealSize = Math.round(w * 0.32);
  const sealCanvas = Buffer.alloc(sealSize * sealSize * 4);

  const cx = sealSize / 2;
  const cy = sealSize / 2;
  const maxR = sealSize * 0.48;

  for (let sy = 0; sy < sealSize; sy++) {
    for (let sx = 0; sx < sealSize; sx++) {
      const ix = sealLeft + sx;
      const iy = sealTop + sy;
      const srcIdx = (iy * w + ix) * 4;
      const dstIdx = (sy * sealSize + sx) * 4;
      const r = data[srcIdx];
      const g = data[srcIdx + 1];
      const b = data[srcIdx + 2];

      // Distance from center
      const dx = sx - cx;
      const dy = sy - cy;
      const dist = Math.sqrt(dx * dx + dy * dy);

      // Wax seal has significantly higher redness / highlight contrast than dark burgundy paper
      // Burgundy paper is around R=65..95, G=20..35, B=25..40; wax seal is richer/brighter red or dark rim shadow
      const redness = r - (g + b) * 0.5;
      let alpha = 0;
      if (dist < sealSize * 0.37) {
        alpha = 255;
      } else if (dist < maxR) {
        // Keep pixels that belong to the organic wavy wax rim, fade out outer paper smoothly
        const radialFade = 1 - (dist - sealSize * 0.37) / (maxR - sealSize * 0.37);
        const waxLikelihood = redness > 44 || r > 92 ? 1 : 0.2;
        alpha = Math.round(255 * Math.min(1, radialFade * 1.3 * waxLikelihood));
      }

      sealCanvas[dstIdx] = r;
      sealCanvas[dstIdx + 1] = g;
      sealCanvas[dstIdx + 2] = b;
      sealCanvas[dstIdx + 3] = alpha;
    }
  }

  await sharp(sealCanvas, { raw: { width: sealSize, height: sealSize, channels: 4 } })
    .png()
    .toFile(path.join(OUT_MEDIA, 'wax-seal.png'));
  console.log(`Extracted wax-seal.png (${sealSize}x${sealSize})`);
}

// 5. Process stationery (1000232723.jpg) and extract top/bottom floral overlays with white transparent
{
  const statSrc = path.join(ROOT, '1000232723.jpg');
  const meta = await sharp(statSrc).metadata();
  await sharp(statSrc).jpeg({ quality: 92 }).toFile(path.join(OUT_MEDIA, 'stationery.jpg'));
  console.log(`Copied stationery: ${meta.width}x${meta.height}`);

  const extractFloralWithAlpha = async (top, left, cropW, cropH, outName) => {
    const { data, info } = await sharp(statSrc)
      .extract({ left, top, width: cropW, height: cropH })
      .ensureAlpha()
      .raw()
      .toBuffer({ resolveWithObject: true });

    for (let i = 0; i < data.length; i += 4) {
      const r = data[i];
      const g = data[i + 1];
      const b = data[i + 2];
      // Pure white background becomes transparent; translucent pink petals preserve rich tint
      const whiteness = Math.min(r, g, b);
      if (whiteness >= 250) {
        data[i + 3] = 0;
      } else if (whiteness >= 232) {
        data[i + 3] = Math.round(((250 - whiteness) / 18) * 255);
      }
    }

    await sharp(data, { raw: { width: info.width, height: info.height, channels: 4 } })
      .png()
      .toFile(path.join(OUT_MEDIA, outName));
    console.log(`Extracted ${outName} (${info.width}x${info.height})`);
  };

  // Top-left floral corner (~56% width, ~22% height)
  await extractFloralWithAlpha(0, 0, Math.round(meta.width * 0.58), Math.round(meta.height * 0.24), 'floral-top.png');
  // Bottom-right floral corner (~60% width, ~26% height)
  const bW = Math.round(meta.width * 0.6);
  const bH = Math.round(meta.height * 0.26);
  await extractFloralWithAlpha(meta.height - bH, meta.width - bW, bW, bH, 'floral-bottom.png');
}

// 6. Copy burgundy damask background and video files
await sharp(path.join(ROOT, '1000232722.jpg')).jpeg({ quality: 90 }).toFile(path.join(OUT_MEDIA, 'damask-bg.jpg'));
await fs.copyFile(path.join(ROOT, '1000214727.mp4'), path.join(OUT_VIDEOS, 'video-1.mp4'));
await fs.copyFile(path.join(ROOT, '1000214733.mp4'), path.join(OUT_VIDEOS, 'video-2.mp4'));
console.log('Copied damask background and videos.');
