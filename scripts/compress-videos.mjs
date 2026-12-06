import { execFile } from 'node:child_process';
import fs from 'node:fs/promises';
import path from 'node:path';
import { promisify } from 'node:util';
import ffmpegPath from 'ffmpeg-static';

const execFileAsync = promisify(execFile);
const ROOT = process.cwd();
const OUT_DIR = path.join(ROOT, 'public', 'media', 'videos');
await fs.mkdir(OUT_DIR, { recursive: true });

// Tone-map iPhone 10-bit HLG HDR (bt2020) to standard 8-bit SDR (bt709) at 720p max
const VF_SDR =
  'scale=1280:-2:flags=lanczos,zscale=t=linear:npl=100,format=gbrpf32le,zscale=p=bt709,tonemap=tonemap=hable:desat=0,zscale=t=bt709:m=bt709:r=tv,format=yuv420p';

const jobs = [
  {
    src: path.join(ROOT, '1000214727.mp4'),
    out: path.join(OUT_DIR, 'video-1.mp4'),
    crf: '24',
    maxrate: '1600k',
    bufsize: '3200k'
  },
  {
    src: path.join(ROOT, '1000214733.mp4'),
    out: path.join(OUT_DIR, 'video-2.mp4'),
    crf: '23',
    maxrate: '2200k',
    bufsize: '4400k'
  }
];

for (const job of jobs) {
  console.log(`Compressing ${path.basename(job.src)} -> ${path.basename(job.out)}...`);
  const args = [
    '-y',
    '-i',
    job.src,
    '-map',
    '0:v:0',
    '-map',
    '0:a:0',
    '-vf',
    VF_SDR,
    '-c:v',
    'libx264',
    '-preset',
    'medium',
    '-crf',
    job.crf,
    '-maxrate',
    job.maxrate,
    '-bufsize',
    job.bufsize,
    '-profile:v',
    'high',
    '-level',
    '4.1',
    '-c:a',
    'aac',
    '-b:a',
    '128k',
    '-ac',
    '2',
    '-movflags',
    '+faststart',
    job.out
  ];

  await execFileAsync(ffmpegPath, args, { maxBuffer: 20 * 1024 * 1024 });
  const stat = await fs.stat(job.out);
  const mb = (stat.size / (1024 * 1024)).toFixed(2);
  console.log(`Done: ${path.basename(job.out)} = ${mb} MB (${stat.size} bytes)`);
}
