const fs = require('fs');
const zlib = require('zlib');
const path = require('path');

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
  const pixels = Buffer.alloc(width * height * 4);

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
      if (colorType === 2) {
        pixels[dstIdx] = scanline[srcIdx];
        pixels[dstIdx + 1] = scanline[srcIdx + 1];
        pixels[dstIdx + 2] = scanline[srcIdx + 2];
        pixels[dstIdx + 3] = 255;
      } else if (colorType === 6) {
        pixels[dstIdx] = scanline[srcIdx];
        pixels[dstIdx + 1] = scanline[srcIdx + 1];
        pixels[dstIdx + 2] = scanline[srcIdx + 2];
        pixels[dstIdx + 3] = scanline[srcIdx + 3];
      }
    }
  }

  return { width, height, pixels };
}

// CRC32 implementation for PNG chunks
const crcTable = new Uint32Array(256);
for (let n = 0; n < 256; n++) {
  let c = n;
  for (let k = 0; k < 8; k++) {
    c = (c & 1) ? (0xedb88320 ^ (c >>> 1)) : (c >>> 1);
  }
  crcTable[n] = c;
}

function crc32(buf) {
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i++) {
    c = crcTable[(c ^ buf[i]) & 0xff] ^ (c >>> 8);
  }
  return (c ^ 0xffffffff) >>> 0;
}

function makeChunk(type, data) {
  const len = data.length;
  const buf = Buffer.alloc(12 + len);
  buf.writeUInt32BE(len, 0);
  buf.write(type, 4, 4, 'ascii');
  data.copy(buf, 8);
  const typeAndData = buf.subarray(4, 8 + len);
  buf.writeUInt32BE(crc32(typeAndData), 8 + len);
  return buf;
}

function encodeRGBAtoPNG(pixels, width, height) {
  const stride = 1 + width * 4;
  const raw = Buffer.alloc(height * stride);

  for (let y = 0; y < height; y++) {
    const lineStart = y * stride;
    raw[lineStart] = 0; // Filter: None
    const srcStart = y * width * 4;
    pixels.copy(raw, lineStart + 1, srcStart, srcStart + width * 4);
  }

  const idatData = zlib.deflateSync(raw, { level: 9 });

  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(width, 0);
  ihdr.writeUInt32BE(height, 4);
  ihdr[8] = 8; // bit depth
  ihdr[9] = 6; // color type RGBA
  ihdr[10] = 0; // compression
  ihdr[11] = 0; // filter
  ihdr[12] = 0; // interlace

  const signature = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);
  const ihdrChunk = makeChunk('IHDR', ihdr);
  const idatChunk = makeChunk('IDAT', idatData);
  const iendChunk = makeChunk('IEND', Buffer.alloc(0));

  return Buffer.concat([signature, ihdrChunk, idatChunk, iendChunk]);
}

// Load source logo
const { width, height, pixels } = decodePNG('assets/myro-logo.png');

// Find bounding box
let minX = width, maxX = 0, minY = height, maxY = 0;
for (let y = 0; y < height; y++) {
  for (let x = 0; x < width; x++) {
    const idx = (y * width + x) * 4;
    const r = pixels[idx], g = pixels[idx + 1], b = pixels[idx + 2];
    if (r < 240 || g < 240 || b < 240) {
      if (x < minX) minX = x;
      if (x > maxX) maxX = x;
      if (y < minY) minY = y;
      if (y > maxY) maxY = y;
    }
  }
}

// Add padding of 6px around bounds
const pad = 6;
const cropX1 = Math.max(0, minX - pad);
const cropY1 = Math.max(0, minY - pad);
const cropX2 = Math.min(width - 1, maxX + pad);
const cropY2 = Math.min(height - 1, maxY + pad);

const cropW = cropX2 - cropX1 + 1;
const cropH = cropY2 - cropY1 + 1;

console.log(`Cropping logo from ${width}x${height} to ${cropW}x${cropH}`);

// Output buffers for Transparent Dark (for light bg) and Transparent White (for dark bg)
const darkPixels = Buffer.alloc(cropW * cropH * 4);
const whitePixels = Buffer.alloc(cropW * cropH * 4);

for (let y = 0; y < cropH; y++) {
  const srcY = cropY1 + y;
  for (let x = 0; x < cropW; x++) {
    const srcX = cropX1 + x;
    const srcIdx = (srcY * width + srcX) * 4;
    const dstIdx = (y * cropW + x) * 4;

    const r = pixels[srcIdx];
    const g = pixels[srcIdx + 1];
    const b = pixels[srcIdx + 2];

    // Calculate whiteness: 255 if pure white, lower if colored
    // Using min distance from 255
    const whiteness = Math.min(r, g, b);

    if (whiteness >= 250) {
      // Completely transparent background
      darkPixels[dstIdx] = 0;
      darkPixels[dstIdx + 1] = 0;
      darkPixels[dstIdx + 2] = 0;
      darkPixels[dstIdx + 3] = 0;

      whitePixels[dstIdx] = 0;
      whitePixels[dstIdx + 1] = 0;
      whitePixels[dstIdx + 2] = 0;
      whitePixels[dstIdx + 3] = 0;
    } else if (whiteness >= 220) {
      // Anti-aliased transition edge
      const alpha = Math.round(255 * (1 - (whiteness - 220) / (255 - 220)));
      // Un-blend white background from r,g,b:
      // observed = color * (alpha/255) + 255 * (1 - alpha/255)
      // color = (observed - 255 * (1 - a)) / a
      const aNorm = Math.max(0.05, alpha / 255);
      const unblendR = Math.min(255, Math.max(0, Math.round((r - 255 * (1 - aNorm)) / aNorm)));
      const unblendG = Math.min(255, Math.max(0, Math.round((g - 255 * (1 - aNorm)) / aNorm)));
      const unblendB = Math.min(255, Math.max(0, Math.round((b - 255 * (1 - aNorm)) / aNorm)));

      darkPixels[dstIdx] = unblendR;
      darkPixels[dstIdx + 1] = unblendG;
      darkPixels[dstIdx + 2] = unblendB;
      darkPixels[dstIdx + 3] = alpha;

      // For white version: if it's the dark text (r < 50 && g < 50 && b < 70)
      if (unblendR < 60 && unblendG < 60 && unblendB < 80) {
        whitePixels[dstIdx] = 255;
        whitePixels[dstIdx + 1] = 255;
        whitePixels[dstIdx + 2] = 255;
        whitePixels[dstIdx + 3] = alpha;
      } else {
        // keep teal & wings colors
        whitePixels[dstIdx] = unblendR;
        whitePixels[dstIdx + 1] = unblendG;
        whitePixels[dstIdx + 2] = unblendB;
        whitePixels[dstIdx + 3] = alpha;
      }
    } else {
      // Solid artwork
      darkPixels[dstIdx] = r;
      darkPixels[dstIdx + 1] = g;
      darkPixels[dstIdx + 2] = b;
      darkPixels[dstIdx + 3] = 255;

      // If it's the dark text/dark wing part (r < 60, g < 60, b < 80)
      if (r < 60 && g < 60 && b < 80) {
        // In white version, turn dark text into pure crisp white
        whitePixels[dstIdx] = 255;
        whitePixels[dstIdx + 1] = 255;
        whitePixels[dstIdx + 2] = 255;
        whitePixels[dstIdx + 3] = 255;
      } else {
        // Keep the vibrant teal and cyan wings & star
        whitePixels[dstIdx] = r;
        whitePixels[dstIdx + 1] = g;
        whitePixels[dstIdx + 2] = b;
        whitePixels[dstIdx + 3] = 255;
      }
    }
  }
}

const darkPng = encodeRGBAtoPNG(darkPixels, cropW, cropH);
const whitePng = encodeRGBAtoPNG(whitePixels, cropW, cropH);

// Save to both assets and assets/images
fs.writeFileSync('assets/myro-logo-transparent.png', darkPng);
fs.writeFileSync('assets/images/myro-logo-transparent.png', darkPng);
fs.writeFileSync('assets/myro-logo-white.png', whitePng);
fs.writeFileSync('assets/images/myro-logo-white.png', whitePng);

// Also overwrite assets/images/myro-logo.png and assets/myro-logo.png so that
// any legacy references automatically get the clean transparent cropped logo!
fs.writeFileSync('assets/images/myro-logo.png', darkPng);
fs.writeFileSync('assets/myro-logo.png', darkPng);

console.log('Successfully generated clean transparent Myro logo assets!');
