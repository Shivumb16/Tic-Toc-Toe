const fs = require('fs');
const path = require('path');
const zlib = require('zlib');

const assetsDir = path.join(__dirname, 'assets');
if (!fs.existsSync(assetsDir)) {
  fs.mkdirSync(assetsDir, { recursive: true });
}

const crcTable = (() => {
  const table = new Uint32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) {
      c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    }
    table[n] = c >>> 0;
  }
  return table;
})();

function crc32(buf) {
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i++) {
    c = crcTable[(c ^ buf[i]) & 0xff] ^ (c >>> 8);
  }
  return (c ^ 0xffffffff) >>> 0;
}

function makeChunk(type, data) {
  const typeBuf = Buffer.from(type, 'ascii');
  const lenBuf = Buffer.alloc(4);
  lenBuf.writeUInt32BE(data.length, 0);
  const crcBuf = Buffer.alloc(4);
  crcBuf.writeUInt32BE(crc32(Buffer.concat([typeBuf, data])), 0);
  return Buffer.concat([lenBuf, typeBuf, data, crcBuf]);
}

function createIconPNG(size, transparentBg = false) {
  const raw = Buffer.alloc(size * (1 + size * 4));
  const c1 = [23, 43, 77];  // #172B4D Oxford Navy
  const c2 = [29, 48, 82];  // #1D3052 Deep Navy

  for (let y = 0; y < size; y++) {
    const rowStart = y * (1 + size * 4);
    raw[rowStart] = 0;
    for (let x = 0; x < size; x++) {
      const px = rowStart + 1 + x * 4;
      const t = (x + y) / (2 * size);
      let r = Math.round(c1[0] + (c2[0] - c1[0]) * t);
      let g = Math.round(c1[1] + (c2[1] - c1[1]) * t);
      let b = Math.round(c1[2] + (c2[2] - c1[2]) * t);
      let a = transparentBg ? 0 : 255;

      const nx = x / size;
      const ny = y / size;
      const inBounds = nx > 0.16 && nx < 0.84 && ny > 0.16 && ny < 0.84;
      const isGridLine =
        inBounds &&
        (Math.abs(nx - 0.39) < 0.015 ||
          Math.abs(nx - 0.61) < 0.015 ||
          Math.abs(ny - 0.39) < 0.015 ||
          Math.abs(ny - 0.61) < 0.015);

      if (isGridLine) {
        r = 198;
        g = 161;
        b = 91; // Champagne Gold grid
        a = 160;
      }

      const dx1 = nx - 0.275;
      const dy1 = ny - 0.275;
      if (Math.abs(dx1) < 0.075 && Math.abs(dy1) < 0.075) {
        if (Math.abs(dx1 - dy1) < 0.022 || Math.abs(dx1 + dy1) < 0.022) {
          r = 248;
          g = 246;
          b = 240; // Ivory X
          a = 255;
        }
      }

      const distC = Math.hypot(nx - 0.5, ny - 0.5);
      if (distC > 0.05 && distC < 0.082) {
        r = 198;
        g = 161;
        b = 91; // Champagne Gold O
        a = 255;
      }

      const dx2 = nx - 0.725;
      const dy2 = ny - 0.725;
      if (Math.abs(dx2) < 0.075 && Math.abs(dy2) < 0.075) {
        if (Math.abs(dx2 - dy2) < 0.022 || Math.abs(dx2 + dy2) < 0.022) {
          r = 248;
          g = 246;
          b = 240;
          a = 255;
        }
      }

      raw[px] = r;
      raw[px + 1] = g;
      raw[px + 2] = b;
      raw[px + 3] = a;
    }
  }

  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(size, 0);
  ihdr.writeUInt32BE(size, 4);
  ihdr[8] = 8;
  ihdr[9] = 6;

  const signature = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);
  return Buffer.concat([
    signature,
    makeChunk('IHDR', ihdr),
    makeChunk('IDAT', zlib.deflateSync(raw)),
    makeChunk('IEND', Buffer.alloc(0))
  ]);
}

function createToneWav(notes) {
  const sampleRate = 22050;
  const totalSamples = notes.reduce((acc, n) => acc + Math.floor(n.duration * sampleRate), 0);
  const dataSize = totalSamples * 2;
  const buf = Buffer.alloc(44 + dataSize);

  buf.write('RIFF', 0);
  buf.writeUInt32LE(36 + dataSize, 4);
  buf.write('WAVE', 8);
  buf.write('fmt ', 12);
  buf.writeUInt32LE(16, 16);
  buf.writeUInt16LE(1, 20);
  buf.writeUInt16LE(1, 22);
  buf.writeUInt32LE(sampleRate, 24);
  buf.writeUInt32LE(sampleRate * 2, 28);
  buf.writeUInt16LE(2, 32);
  buf.writeUInt16LE(16, 34);
  buf.write('data', 36);
  buf.writeUInt32LE(dataSize, 40);

  let offset = 44;
  for (const note of notes) {
    const count = Math.floor(note.duration * sampleRate);
    for (let i = 0; i < count; i++) {
      const t = i / sampleRate;
      const env = Math.max(0, 1 - i / count);
      const sample = Math.sin(2 * Math.PI * note.freq * t) * env * 0.45;
      buf.writeInt16LE(Math.round(sample * 32767), offset);
      offset += 2;
    }
  }
  return buf;
}

fs.writeFileSync(path.join(assetsDir, 'icon.png'), createIconPNG(512, false));
fs.writeFileSync(path.join(assetsDir, 'adaptive-icon.png'), createIconPNG(512, true));
fs.writeFileSync(path.join(assetsDir, 'splash-icon.png'), createIconPNG(384, true));
fs.writeFileSync(path.join(assetsDir, 'favicon.png'), createIconPNG(64, false));

fs.writeFileSync(path.join(assetsDir, 'move-x.wav'), createToneWav([{ freq: 523.25, duration: 0.11 }]));
fs.writeFileSync(path.join(assetsDir, 'move-o.wav'), createToneWav([{ freq: 392.0, duration: 0.11 }]));
fs.writeFileSync(
  path.join(assetsDir, 'win.wav'),
  createToneWav([
    { freq: 523.25, duration: 0.12 },
    { freq: 659.25, duration: 0.12 },
    { freq: 783.99, duration: 0.24 }
  ])
);
fs.writeFileSync(
  path.join(assetsDir, 'draw.wav'),
  createToneWav([
    { freq: 349.23, duration: 0.13 },
    { freq: 311.13, duration: 0.18 }
  ])
);
fs.writeFileSync(path.join(assetsDir, 'click.wav'), createToneWav([{ freq: 640, duration: 0.05 }]));

console.log('TIC-TAC-TOE classic Navy & Gold mobile assets generated successfully.');
