const fs = require('fs');
const zlib = require('zlib');

// Decode myro-logo.jpg or original
// Let's check decodePNG on assets/images/myro-logo-transparent.png
const buf = fs.readFileSync('assets/images/myro-logo-transparent.png');
let offset = 8;
let idatChunks = [];
let width = buf.readUInt32BE(16);
let height = buf.readUInt32BE(20);

while (offset < buf.length) {
  const len = buf.readUInt32BE(offset);
  const type = buf.toString('ascii', offset + 4, offset + 8);
  if (type === 'IDAT') idatChunks.push(buf.subarray(offset + 8, offset + 8 + len));
  offset += 12 + len;
}

const raw = zlib.inflateSync(Buffer.concat(idatChunks));
const stride = 1 + width * 4;

// Sample the M letter in "Myro" text.
// Text starts around x = 300 to 740, y = 50 to 200
console.log('Sample text pixels:');
for (let y = 100; y < 110; y++) {
  const lineStart = y * stride;
  const x = 350; // middle of 'M' stem
  const r = raw[lineStart + 1 + x * 4];
  const g = raw[lineStart + 1 + x * 4 + 1];
  const b = raw[lineStart + 1 + x * 4 + 2];
  const a = raw[lineStart + 1 + x * 4 + 3];
  console.log(`x=${x}, y=${y}: rgba(${r}, ${g}, ${b}, ${a})`);
}
