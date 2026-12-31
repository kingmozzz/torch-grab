const fs = require('fs');
const zlib = require('zlib');

function decodePNG(filePath) {
  const buf = fs.readFileSync(filePath);
  let offset = 8;
  let idatChunks = [];
  let width = buf.readUInt32BE(16);
  let height = buf.readUInt32BE(20);
  let bitDepth = buf[24];
  let colorType = buf[25];

  while (offset < buf.length) {
    const len = buf.readUInt32BE(offset);
    const type = buf.toString('ascii', offset + 4, offset + 8);
    if (type === 'IDAT') {
      idatChunks.push(buf.subarray(offset + 8, offset + 8 + len));
    }
    offset += 12 + len;
  }

  const idat = Buffer.concat(idatChunks);
  const raw = zlib.inflateSync(idat);

  const bpp = colorType === 6 ? 4 : (colorType === 2 ? 3 : 1);
  const stride = 1 + width * bpp;
  const pixels = Buffer.alloc(width * height * 4); // RGBA output

  let prevScanline = Buffer.alloc(width * bpp);

  function paeth(a, b, c) {
    const p = a + b - c;
    const pa = Math.abs(p - a);
    const pb = Math.abs(p - b);
    const pc = Math.abs(p - c);
    if (pa <= pb && pa <= pc) return a;
    if (pb <= pc) return b;
    return c;
  }

  for (let y = 0; y < height; y++) {
    const lineStart = y * stride;
    const filter = raw[lineStart];
    const scanline = Buffer.alloc(width * bpp);

    for (let i = 0; i < width * bpp; i++) {
      const x = raw[lineStart + 1 + i];
      const a = i >= bpp ? scanline[i - bpp] : 0;
      const b = prevScanline[i];
      const c = i >= bpp ? prevScanline[i - bpp] : 0;

      let val = 0;
      if (filter === 0) val = x;
      else if (filter === 1) val = (x + a) & 0xff;
      else if (filter === 2) val = (x + b) & 0xff;
      else if (filter === 3) val = (x + Math.floor((a + b) / 2)) & 0xff;
      else if (filter === 4) val = (x + paeth(a, b, c)) & 0xff;
      scanline[i] = val;
    }

    prevScanline = scanline;

    for (let x = 0; x < width; x++) {
      const srcIdx = x * bpp;
      const dstIdx = (y * width + x) * 4;
      if (colorType === 2) { // RGB
        pixels[dstIdx] = scanline[srcIdx];
        pixels[dstIdx + 1] = scanline[srcIdx + 1];
        pixels[dstIdx + 2] = scanline[srcIdx + 2];
        pixels[dstIdx + 3] = 255;
      } else if (colorType === 6) { // RGBA
        pixels[dstIdx] = scanline[srcIdx];
        pixels[dstIdx + 1] = scanline[srcIdx + 1];
        pixels[dstIdx + 2] = scanline[srcIdx + 2];
        pixels[dstIdx + 3] = scanline[srcIdx + 3];
      }
    }
  }

  return { width, height, pixels };
}

const { width, height, pixels } = decodePNG('assets/myro-logo.png');

let minX = width, maxX = 0, minY = height, maxY = 0;

for (let y = 0; y < height; y++) {
  for (let x = 0; x < width; x++) {
    const idx = (y * width + x) * 4;
    const r = pixels[idx], g = pixels[idx + 1], b = pixels[idx + 2], a = pixels[idx + 3];
    // Check if not white background (white is ~250+)
    if (r < 240 || g < 240 || b < 240) {
      if (x < minX) minX = x;
      if (x > maxX) maxX = x;
      if (y < minY) minY = y;
      if (y > maxY) maxY = y;
    }
  }
}

console.log('Exact artwork bounding box:', {
  width, height, minX, maxX, minY, maxY,
  artWidth: maxX - minX + 1,
  artHeight: maxY - minY + 1,
  topPadding: minY,
  bottomPadding: height - 1 - maxY,
  leftPadding: minX,
  rightPadding: width - 1 - maxX
});
