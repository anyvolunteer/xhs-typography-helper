import fs from 'node:fs';
import path from 'node:path';
import { execSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const ASSETS_DIR = path.join(ROOT, 'docs', 'assets');
const REC_DIR = path.join(ROOT, 'recordings');

// Clean up any partial raw recording dirs
fs.rmSync(path.join(REC_DIR, 'new-user-tour'), { recursive: true, force: true });
fs.rmSync(path.join(REC_DIR, 'full-e2e-test'), { recursive: true, force: true });
fs.mkdirSync(REC_DIR, { recursive: true });

const frames = fs
  .readdirSync(ASSETS_DIR)
  .filter((f) => f.endsWith('.png'))
  .sort();

if (frames.length === 0) {
  throw new Error('No screenshots found in docs/assets');
}

const concatLines = frames.map((f) => {
  const abs = path.join(ASSETS_DIR, f).replace(/\\/g, '/');
  return `file '${abs}'\nduration 2.2`;
});
const lastAbs = path.join(ASSETS_DIR, frames[frames.length - 1]).replace(/\\/g, '/');
concatLines.push(`file '${lastAbs}'`);

const listPath = path.join(REC_DIR, 'frames.txt');
const outMp4 = path.join(REC_DIR, 'xhs-full-walkthrough.mp4');
fs.writeFileSync(listPath, concatLines.join('\n') + '\n', 'utf8');

try {
  execSync(
    `ffmpeg -y -f concat -safe 0 -i "${listPath}" -vf "scale=1280:800:force_original_aspect_ratio=decrease,pad=1280:800:(ow-iw)/2:(oh-ih)/2,format=yuv420p" -c:v libx264 -r 30 -movflags +faststart "${outMp4}"`,
    { stdio: 'inherit' }
  );
} finally {
  fs.unlinkSync(listPath);
}
console.log('Generated walkthrough video:', outMp4);
