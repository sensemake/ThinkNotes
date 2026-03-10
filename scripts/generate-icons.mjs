import { writeFileSync, mkdirSync } from 'fs';

// Minimal PNG generator - creates a simple gradient square icon with "T" letter
function createPNG(size) {
  const pixels = [];
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const nx = x / size, ny = y / size;
      // Purple-indigo gradient background
      const r = Math.round(102 + (118 - 102) * nx);
      const g = Math.round(126 + (75 - 126) * ny);
      const b = Math.round(234 + (162 - 234) * (nx + ny) / 2);

      // Draw "T" shape in white
      const margin = size * 0.2;
      const thick = size * 0.15;
      const cx = size / 2;
      const inTopBar = y >= margin && y <= margin + thick && x >= margin && x <= size - margin;
      const inStem = y >= margin && y <= size - margin && x >= cx - thick / 2 && x <= cx + thick / 2;

      if (inTopBar || inStem) {
        pixels.push(255, 255, 255, 255);
      } else {
        pixels.push(r, g, b, 255);
      }
    }
  }

  // Build raw RGBA -> filtered rows
  const rawData = [];
  for (let y = 0; y < size; y++) {
    rawData.push(0); // filter: none
    for (let x = 0; x < size; x++) {
      const i = (y * size + x) * 4;
      rawData.push(pixels[i], pixels[i+1], pixels[i+2], pixels[i+3]);
    }
  }

  const deflated = deflateRaw(new Uint8Array(rawData));

  const ihdr = createChunk('IHDR', [
    ...uint32(size), ...uint32(size),
    8, // bit depth
    6, // color type: RGBA
    0, 0, 0 // compression, filter, interlace
  ]);

  const idat = createChunk('IDAT', deflated);
  const iend = createChunk('IEND', []);

  const signature = [137, 80, 78, 71, 13, 10, 26, 10];
  return Buffer.from([...signature, ...ihdr, ...idat, ...iend]);
}

function uint32(v) {
  return [(v >> 24) & 0xff, (v >> 16) & 0xff, (v >> 8) & 0xff, v & 0xff];
}

function createChunk(type, data) {
  const typeBytes = [...type].map(c => c.charCodeAt(0));
  const combined = [...typeBytes, ...data];
  const crc = crc32(new Uint8Array(combined));
  return [...uint32(data.length), ...combined, ...uint32(crc)];
}

function crc32(buf) {
  let table = [];
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) c = (c & 1) ? (0xedb88320 ^ (c >>> 1)) : (c >>> 1);
    table[n] = c;
  }
  let crc = 0xffffffff;
  for (let i = 0; i < buf.length; i++) crc = table[(crc ^ buf[i]) & 0xff] ^ (crc >>> 8);
  return (crc ^ 0xffffffff) >>> 0;
}

// Minimal DEFLATE (store-only, no compression)
function deflateRaw(data) {
  const blocks = [];
  const maxBlock = 65535;
  for (let i = 0; i < data.length; i += maxBlock) {
    const end = Math.min(i + maxBlock, data.length);
    const block = data.slice(i, end);
    const isLast = end >= data.length ? 1 : 0;
    blocks.push(isLast); // BFINAL
    const len = block.length;
    blocks.push(len & 0xff, (len >> 8) & 0xff);
    blocks.push(~len & 0xff, (~len >> 8) & 0xff);
    blocks.push(...block);
  }

  // Wrap in zlib (header + data + adler32)
  const adler = adler32(data);
  return [0x78, 0x01, ...blocks, ...uint32(adler)];
}

function adler32(data) {
  let a = 1, b = 0;
  for (let i = 0; i < data.length; i++) {
    a = (a + data[i]) % 65521;
    b = (b + a) % 65521;
  }
  return ((b << 16) | a) >>> 0;
}

// Generate icons
const distIcons = 'dist/icons';
const publicIcons = 'public/icons';
mkdirSync(distIcons, { recursive: true });
mkdirSync(publicIcons, { recursive: true });

for (const size of [16, 48, 128]) {
  const png = createPNG(size);
  writeFileSync(`${distIcons}/icon${size}.png`, png);
  writeFileSync(`${publicIcons}/icon${size}.png`, png);
  console.log(`Generated icon${size}.png (${png.length} bytes)`);
}
console.log('Icons generated successfully.');
