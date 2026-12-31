const fs = require('fs');
const zlib = require('zlib');

function decodePNG(filePath) {
  const buf = fs.readFileSync(filePath);
  let offset = 8;
  let idatChunks = [];
  let width = buf.readUInt32BE(16);
  let height = buf.readUInt32BE(20);
  let colorType = buf[25];

  while (offset < buf.length) {
    const len = buf.readUInt32BE(offset);
    const type = buf.toString('ascii', offset + 4, offset + 8);
    if (type === 'IDAT') idatChunks.push(buf.subarray(offset + 8, offset + 8 + len));
    offset += 12 + len;
  }

  const raw = zlib.inflateSync(Buffer.concat(idatChunks));
  const bpp = colorType === 6 ? 4 : 3;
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
      pixels[dstIdx] = scanline[srcIdx];
      pixels[dstIdx + 1] = scanline[srcIdx + 1];
      pixels[dstIdx + 2] = scanline[srcIdx + 2];
      pixels[dstIdx + 3] = (colorType === 6) ? scanline[srcIdx + 3] : 255;
    }
  }

  return { width, height, pixels };
}

const crcTable = new Uint32Array(256);
for (let n = 0; n < 256; n++) {
  let c = n;
  for (let k = 0; k < 8; k++) c = (c & 1) ? (0xedb88320 ^ (c >>> 1)) : (c >>> 1);
  crcTable[n] = c;
}

function crc32(buf) {
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i++) c = crcTable[(c ^ buf[i]) & 0xff] ^ (c >>> 8);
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
    raw[lineStart] = 0;
    const srcStart = y * width * 4;
    pixels.copy(raw, lineStart + 1, srcStart, srcStart + width * 4);
  }

  const idatData = zlib.deflateSync(raw, { level: 9 });

  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(width, 0);
  ihdr.writeUInt32BE(height, 4);
  ihdr[8] = 8;
  ihdr[9] = 6;
  ihdr[10] = 0;
  ihdr[11] = 0;
  ihdr[12] = 0;

  return Buffer.concat([
    Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]),
    makeChunk('IHDR', ihdr),
    makeChunk('IDAT', idatData),
    makeChunk('IEND', Buffer.alloc(0))
  ]);
}

// Read from user's original image
const origBuf = fs.readFileSync('C:/Users/Mo/.gemini/antigravity/brain/c65f3439-8822-4099-a4a0-a646ba762c08/.user_uploaded/media_1792502988010_9a6ce989.jpg');
// Or read assets/images/myro-logo.jpg if jpeg, wait! Let's decode through a lightweight canvas or buffer
// Since we already have the raw pixels in our previous step, let's load assets/images/myro-logo-transparent.png:
const { width, height, pixels } = decodePNG('assets/images/myro-logo-transparent.png');

console.log('Transparent logo dimensions:', width, 'x', height);

const darkPixels = Buffer.from(pixels);
const whitePixels = Buffer.alloc(width * height * 4);

// In the 744x249 image:
// The icon mark is on the left: x from 0 to ~225.
// The text "Myro" is on the right: x from ~230 to 744.
for (let y = 0; y < height; y++) {
  for (let x = 0; x < width; x++) {
    const idx = (y * width + x) * 4;
    const r = darkPixels[idx];
    const g = darkPixels[idx + 1];
    const b = darkPixels[idx + 2];
    const a = darkPixels[idx + 3];

    if (a === 0) {
      whitePixels[idx] = 0;
      whitePixels[idx + 1] = 0;
      whitePixels[idx + 2] = 0;
      whitePixels[idx + 3] = 0;
      continue;
    }

    if (x > 220) {
      // "Myro" text: Make it bright white with smooth alpha!
      whitePixels[idx] = 255;
      whitePixels[idx + 1] = 255;
      whitePixels[idx + 2] = 255;
      whitePixels[idx + 3] = a;
    } else {
      // Logo Mark:
      // The mark has teal wings and star, and navy base.
      // On dark background, teal looks gorgeous!
      // The navy base (r<60, g<60, b<80) can be lightened slightly to a vibrant teal/slate so it pops against dark navy!
      if (r < 70 && g < 70 && b < 100) {
        // Lighten navy mark wing to cyan-teal highlight
        whitePixels[idx] = Math.round(r * 0.4 + 255 * 0.6);
        whitePixels[idx + 1] = Math.round(g * 0.4 + 255 * 0.6);
        whitePixels[idx + 2] = Math.round(b * 0.4 + 255 * 0.6);
        whitePixels[idx + 3] = a;
      } else {
        whitePixels[idx] = r;
        whitePixels[idx + 1] = g;
        whitePixels[idx + 2] = b;
        whitePixels[idx + 3] = a;
      }
    }
  }
}

const whitePng = encodeRGBAtoPNG(whitePixels, width, height);
fs.writeFileSync('assets/images/myro-logo-white.png', whitePng);
fs.writeFileSync('assets/myro-logo-white.png', whitePng);

console.log('Saved perfect myro-logo-white.png!');
