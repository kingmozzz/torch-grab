const fs = require('fs');
const zlib = require('zlib');

function checkTransparency(file) {
  const buf = fs.readFileSync(file);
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

  let transparentCount = 0;
  let semiTransparentCount = 0;
  let opaqueCount = 0;

  for (let y = 0; y < height; y++) {
    const lineStart = y * stride;
    for (let x = 0; x < width; x++) {
      const a = raw[lineStart + 1 + x * 4 + 3];
      if (a === 0) transparentCount++;
      else if (a < 255) semiTransparentCount++;
      else opaqueCount++;
    }
  }

  console.log(`${file}:`, {
    dimensions: `${width}x${height}`,
    total: width * height,
    transparentCount,
    semiTransparentCount,
    opaqueCount,
    transparentPct: ((transparentCount / (width * height)) * 100).toFixed(1) + '%'
  });
}

checkTransparency('assets/images/myro-logo-transparent.png');
