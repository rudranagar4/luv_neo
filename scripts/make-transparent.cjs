const { nativeImage } = require('electron');
const fs = require('fs');
const path = require('path');

const srcPath = path.resolve(__dirname, '../public/logo.png');
console.log('Reading from:', srcPath);
const img = nativeImage.createFromPath(srcPath);
const size = img.getSize();
console.log('Image size:', size.width, size.height);

const buffer = img.toBitmap(); // BGRA
const w = size.width;
const h = size.height;
const visited = new Uint8Array(w * h);
const queue = [];

function isExterior(bIdx) {
  const b = buffer[bIdx];
  const g = buffer[bIdx + 1];
  const r = buffer[bIdx + 2];
  // Checkerboard is neutral gray or white (r approx g approx b)
  const isRed = (r > 60 && r > g + 20 && r > b + 20) || (r > 30 && r > g * 1.4 && g < 40 && b < 40);
  const diff1 = Math.abs(r - g);
  const diff2 = Math.abs(g - b);
  return !isRed && (diff1 < 30 && diff2 < 30);
}

for (let x = 0; x < w; x++) {
  queue.push([x, 0], [x, h - 1]);
}
for (let y = 0; y < h; y++) {
  queue.push([0, y], [w - 1, y]);
}

while (queue.length > 0) {
  const [x, y] = queue.pop();
  if (x < 0 || x >= w || y < 0 || y >= h) continue;
  const pIdx = y * w + x;
  if (visited[pIdx]) continue;
  visited[pIdx] = 1;

  const bIdx = pIdx * 4;
  if (isExterior(bIdx)) {
    buffer[bIdx + 3] = 0; // Alpha = 0
    queue.push([x + 1, y], [x - 1, y], [x, y + 1], [x, y - 1]);
  }
}

const transparentImg = nativeImage.createFromBitmap(buffer, { width: w, height: h });
const pngBuffer = transparentImg.toPNG();
fs.writeFileSync(path.resolve(__dirname, '../public/logo.png'), pngBuffer);
fs.writeFileSync(path.resolve(__dirname, '../src/renderer/assets/logo.png'), pngBuffer);
console.log('Successfully saved transparent PNG! Bytes:', pngBuffer.length);
process.exit(0);
