import fs from "node:fs";
import path from "node:path";
import zlib from "node:zlib";

const CHUNKS_DIR = path.resolve(process.cwd(), ".next/static/chunks");

if (!fs.existsSync(CHUNKS_DIR)) {
  console.error("Missing .next/static/chunks — run `pnpm build` first.");
  process.exit(1);
}

const MAX_CHUNK_GZIP_KB = 250;
let oversized = 0;

function walk(dir) {
  const files = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) files.push(...walk(full));
    else if (entry.name.endsWith(".js")) files.push(full);
  }
  return files;
}

const chunks = walk(CHUNKS_DIR);
for (const chunk of chunks) {
  const buf = fs.readFileSync(chunk);
  const gzBytes = zlib.gzipSync(buf).length;
  const gzKb = gzBytes / 1024;
  if (gzKb > MAX_CHUNK_GZIP_KB) {
    oversized += 1;
    console.warn(
      `[bundle-budget] ${path.relative(CHUNKS_DIR, chunk)} is ${gzKb.toFixed(1)} KB gzipped (> ${MAX_CHUNK_GZIP_KB} KB)`,
    );
  }
}

console.log(
  `Scanned ${chunks.length} JS chunks in .next/static/chunks (oversized > ${MAX_CHUNK_GZIP_KB} KB gzip: ${oversized}).`,
);
