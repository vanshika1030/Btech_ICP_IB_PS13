import fs from 'node:fs/promises';
import path from 'node:path';
import sharp from 'sharp';

export const photoSources = [
  'photo-1529156069898-49953e39b3ac',
  'photo-1511632765486-a01980e01a18',
  'photo-1500530855697-b586d89ba3ee',
  'photo-1519741497674-611481863552',
  'photo-1530103862676-de8c9debad1d',
  'photo-1464366400600-7168b8af9bc3',
];
export async function prepareAssets() {
  const root = path.resolve(import.meta.dirname, '..');
  const dir = path.join(root, 'public/demo');
  await fs.mkdir(dir, { recursive: true });
  for (const [i, photo] of photoSources.entries()) {
    const destination = path.join(dir, `photo-${i + 1}.webp`);
    try {
      await fs.access(destination);
      continue;
    } catch {
      /* First run downloads demo media. */
    }
    try {
      const response = await fetch(
        `https://images.unsplash.com/${photo}?auto=format&fit=crop&w=1200&q=85`,
        { signal: AbortSignal.timeout(20000) },
      );
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      await sharp(Buffer.from(await response.arrayBuffer()))
        .resize({ width: 1200, withoutEnlargement: true })
        .webp({ quality: 84 })
        .toFile(destination);
      console.log(`Prepared demo photo ${i + 1}.`);
    } catch (error) {
      console.warn(`Demo photo ${i + 1} unavailable: ${error.message}`);
      throw new Error(
        'Demo photos need an internet connection on first setup. Run node scripts/assets.mjs again when connected.',
      );
    }
  }
  // Small, original instrumental loops generated locally; no third-party music licence needed.
  const musicDir = path.join(root, 'public/audio');
  await fs.mkdir(musicDir, { recursive: true });
  for (const [name, tones] of Object.entries({
    'soft-piano': [261.63, 329.63, 392, 523.25, 440, 349.23, 392, 329.63],
    dreamscape: [220, 261.63, 329.63, 392, 293.66, 349.23, 440, 329.63],
    celebration: [261.63, 329.63, 392, 523.25, 493.88, 440, 392, 523.25],
  })) {
    const dest = path.join(musicDir, `${name}.wav`);
    try {
      await fs.access(dest);
      continue;
    } catch {}
    const rate = 16000,
      seconds = 16,
      samples = rate * seconds;
    const out = Buffer.alloc(44 + samples * 2);
    out.write('RIFF');
    out.writeUInt32LE(out.length - 8, 4);
    out.write('WAVE', 8);
    out.write('fmt ', 12);
    out.writeUInt32LE(16, 16);
    out.writeUInt16LE(1, 20);
    out.writeUInt16LE(1, 22);
    out.writeUInt32LE(rate, 24);
    out.writeUInt32LE(rate * 2, 28);
    out.writeUInt16LE(2, 32);
    out.writeUInt16LE(16, 34);
    out.write('data', 36);
    out.writeUInt32LE(samples * 2, 40);
    for (let s = 0; s < samples; s++) {
      const t = s / rate,
        beat = Math.floor(t / 2),
        local = t % 2,
        f = tones[beat % tones.length];
      const env = Math.min(1, local * 30) * Math.exp(-local * 1.7) * Math.min(1, (seconds - t) * 2);
      const signal =
        (Math.sin(2 * Math.PI * f * t) +
          0.32 * Math.sin(4 * Math.PI * f * t) +
          0.13 * Math.sin(6 * Math.PI * f * t)) *
        env *
        0.16;
      out.writeInt16LE(Math.round(signal * 32767), 44 + s * 2);
    }
    await fs.writeFile(dest, out);
  }
}
if (process.argv[1] === import.meta.filename) await prepareAssets();
