// Pictures for the land generator (gen_land.mjs), Node built-ins only: PNG read (8-bit grey, RGB, RGBA or palette, no
// interlace: the elevation tiles), PNG write (grey or RGB, each row filtered the way that packs best) and a baseline JPEG
// write (4:2:0, the standard tables scaled by a quality, as libjpeg's cjpeg makes it).
import zlib from 'zlib';

// ---------------------------------------------------------------------------------------------------------- PNG --
const CRC = (() => {
  const t = new Uint32Array(256);
  for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; }
  return t;
})();
function crc32(buf) { let c = 0xffffffff; for (let i = 0; i < buf.length; i++) c = CRC[(c ^ buf[i]) & 0xff] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0; }

// a PNG's pixels as RGB bytes: { w, h, rgb }
export function readPng(buf) {
  if (buf.readUInt32BE(0) !== 0x89504e47) throw new Error('not a PNG');
  let o = 8, w = 0, h = 0, depth = 0, type = 0, inter = 0, pal = null;
  const idat = [];
  while (o < buf.length) {
    const len = buf.readUInt32BE(o), kind = buf.toString('latin1', o + 4, o + 8), d = buf.subarray(o + 8, o + 8 + len);
    if (kind === 'IHDR') { w = d.readUInt32BE(0); h = d.readUInt32BE(4); depth = d[8]; type = d[9]; inter = d[12]; }
    else if (kind === 'PLTE') pal = d;
    else if (kind === 'IDAT') idat.push(d);
    else if (kind === 'IEND') break;
    o += 12 + len;
  }
  if (depth !== 8 || inter) throw new Error(`PNG of depth ${depth}${inter ? ', interlaced' : ''}: not read here`);
  const ch = { 0: 1, 2: 3, 3: 1, 4: 2, 6: 4 }[type];
  const raw = zlib.inflateSync(Buffer.concat(idat)), stride = w * ch, px = new Uint8Array(h * stride);
  for (let y = 0; y < h; y++) {
    const f = raw[y * (stride + 1)], src = y * (stride + 1) + 1, dst = y * stride;
    for (let x = 0; x < stride; x++) {
      const a = x >= ch ? px[dst + x - ch] : 0, b = y ? px[dst - stride + x] : 0, c = x >= ch && y ? px[dst - stride + x - ch] : 0;
      let v = raw[src + x];
      if (f === 1) v += a;
      else if (f === 2) v += b;
      else if (f === 3) v += (a + b) >> 1;
      else if (f === 4) { const p = a + b - c, pa = Math.abs(p - a), pb = Math.abs(p - b), pc = Math.abs(p - c); v += pa <= pb && pa <= pc ? a : pb <= pc ? b : c; }
      px[dst + x] = v & 255;
    }
  }
  const rgb = new Uint8Array(w * h * 3);
  for (let i = 0; i < w * h; i++) {
    if (type === 2 || type === 6) { rgb[3 * i] = px[i * ch]; rgb[3 * i + 1] = px[i * ch + 1]; rgb[3 * i + 2] = px[i * ch + 2]; }
    else if (type === 3) { const p = px[i] * 3; rgb[3 * i] = pal[p]; rgb[3 * i + 1] = pal[p + 1]; rgb[3 * i + 2] = pal[p + 2]; }
    else rgb[3 * i] = rgb[3 * i + 1] = rgb[3 * i + 2] = px[i * ch];
  }
  return { w, h, rgb };
}

// a PNG of w x h pixels of ch channels (1 grey, 3 RGB), each row filtered by whichever of the five packs best
export function writePng(w, h, ch, px) {
  const stride = w * ch, raw = Buffer.alloc(h * (stride + 1)), row = Buffer.alloc(stride);
  for (let y = 0; y < h; y++) {
    let best = null, bestS = Infinity;
    for (let f = 0; f < 5; f++) {
      let s = 0;
      for (let x = 0; x < stride; x++) {
        const v = px[y * stride + x], a = x >= ch ? px[y * stride + x - ch] : 0, b = y ? px[(y - 1) * stride + x] : 0, c = x >= ch && y ? px[(y - 1) * stride + x - ch] : 0;
        let p = 0;
        if (f === 1) p = a; else if (f === 2) p = b; else if (f === 3) p = (a + b) >> 1;
        else if (f === 4) { const q = a + b - c, pa = Math.abs(q - a), pb = Math.abs(q - b), pc = Math.abs(q - c); p = pa <= pb && pa <= pc ? a : pb <= pc ? b : c; }
        const d = (v - p) & 255;
        row[x] = d; s += d < 128 ? d : 256 - d;
      }
      if (s < bestS) { bestS = s; best = f; raw[y * (stride + 1)] = f; row.copy(raw, y * (stride + 1) + 1); }
    }
  }
  const chunk = (kind, data) => {
    const b = Buffer.alloc(12 + data.length);
    b.writeUInt32BE(data.length, 0); b.write(kind, 4, 'latin1'); data.copy(b, 8);
    b.writeUInt32BE(crc32(b.subarray(4, 8 + data.length)), 8 + data.length);
    return b;
  };
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(w, 0); ihdr.writeUInt32BE(h, 4); ihdr[8] = 8; ihdr[9] = ch === 1 ? 0 : 2;
  return Buffer.concat([Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]), chunk('IHDR', ihdr),
    chunk('IDAT', zlib.deflateSync(raw, { level: 9 })), chunk('IEND', Buffer.alloc(0))]);
}

// --------------------------------------------------------------------------------------------------------- JPEG --
// the standard tables (ITU T.81, Annex K), in natural order
const QL = [16, 11, 10, 16, 24, 40, 51, 61, 12, 12, 14, 19, 26, 58, 60, 55, 14, 13, 16, 24, 40, 57, 69, 56, 14, 17, 22, 29, 51, 87, 80, 62,
  18, 22, 37, 56, 68, 109, 103, 77, 24, 35, 55, 64, 81, 104, 113, 92, 49, 64, 78, 87, 103, 121, 120, 101, 72, 92, 95, 98, 112, 100, 103, 99];
const QC = [17, 18, 24, 47, 99, 99, 99, 99, 18, 21, 26, 66, 99, 99, 99, 99, 24, 26, 56, 99, 99, 99, 99, 99, 47, 66, 99, 99, 99, 99, 99, 99,
  99, 99, 99, 99, 99, 99, 99, 99, 99, 99, 99, 99, 99, 99, 99, 99, 99, 99, 99, 99, 99, 99, 99, 99, 99, 99, 99, 99, 99, 99, 99, 99];
const ZZ = [0, 1, 8, 16, 9, 2, 3, 10, 17, 24, 32, 25, 18, 11, 4, 5, 12, 19, 26, 33, 40, 48, 41, 34, 27, 20, 13, 6, 7, 14, 21, 28,
  35, 42, 49, 56, 57, 50, 43, 36, 29, 22, 15, 23, 30, 37, 44, 51, 58, 59, 52, 45, 38, 31, 39, 46, 53, 60, 61, 54, 47, 55, 62, 63];
const DC_L = [[0, 1, 5, 1, 1, 1, 1, 1, 1, 0, 0, 0, 0, 0, 0, 0], [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11]];
const DC_C = [[0, 3, 1, 1, 1, 1, 1, 1, 1, 1, 1, 0, 0, 0, 0, 0], [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11]];
const AC_L = [[0, 2, 1, 3, 3, 2, 4, 3, 5, 5, 4, 4, 0, 0, 1, 0x7d], [
  0x01, 0x02, 0x03, 0x00, 0x04, 0x11, 0x05, 0x12, 0x21, 0x31, 0x41, 0x06, 0x13, 0x51, 0x61, 0x07, 0x22, 0x71, 0x14, 0x32, 0x81, 0x91, 0xa1, 0x08,
  0x23, 0x42, 0xb1, 0xc1, 0x15, 0x52, 0xd1, 0xf0, 0x24, 0x33, 0x62, 0x72, 0x82, 0x09, 0x0a, 0x16, 0x17, 0x18, 0x19, 0x1a, 0x25, 0x26, 0x27, 0x28,
  0x29, 0x2a, 0x34, 0x35, 0x36, 0x37, 0x38, 0x39, 0x3a, 0x43, 0x44, 0x45, 0x46, 0x47, 0x48, 0x49, 0x4a, 0x53, 0x54, 0x55, 0x56, 0x57, 0x58, 0x59,
  0x5a, 0x63, 0x64, 0x65, 0x66, 0x67, 0x68, 0x69, 0x6a, 0x73, 0x74, 0x75, 0x76, 0x77, 0x78, 0x79, 0x7a, 0x83, 0x84, 0x85, 0x86, 0x87, 0x88, 0x89,
  0x8a, 0x92, 0x93, 0x94, 0x95, 0x96, 0x97, 0x98, 0x99, 0x9a, 0xa2, 0xa3, 0xa4, 0xa5, 0xa6, 0xa7, 0xa8, 0xa9, 0xaa, 0xb2, 0xb3, 0xb4, 0xb5, 0xb6,
  0xb7, 0xb8, 0xb9, 0xba, 0xc2, 0xc3, 0xc4, 0xc5, 0xc6, 0xc7, 0xc8, 0xc9, 0xca, 0xd2, 0xd3, 0xd4, 0xd5, 0xd6, 0xd7, 0xd8, 0xd9, 0xda, 0xe1, 0xe2,
  0xe3, 0xe4, 0xe5, 0xe6, 0xe7, 0xe8, 0xe9, 0xea, 0xf1, 0xf2, 0xf3, 0xf4, 0xf5, 0xf6, 0xf7, 0xf8, 0xf9, 0xfa]];
const AC_C = [[0, 2, 1, 2, 4, 4, 3, 4, 7, 5, 4, 4, 0, 1, 2, 0x77], [
  0x00, 0x01, 0x02, 0x03, 0x11, 0x04, 0x05, 0x21, 0x31, 0x06, 0x12, 0x41, 0x51, 0x07, 0x61, 0x71, 0x13, 0x22, 0x32, 0x81, 0x08, 0x14, 0x42, 0x91,
  0xa1, 0xb1, 0xc1, 0x09, 0x23, 0x33, 0x52, 0xf0, 0x15, 0x62, 0x72, 0xd1, 0x0a, 0x16, 0x24, 0x34, 0xe1, 0x25, 0xf1, 0x17, 0x18, 0x19, 0x1a, 0x26,
  0x27, 0x28, 0x29, 0x2a, 0x35, 0x36, 0x37, 0x38, 0x39, 0x3a, 0x43, 0x44, 0x45, 0x46, 0x47, 0x48, 0x49, 0x4a, 0x53, 0x54, 0x55, 0x56, 0x57, 0x58,
  0x59, 0x5a, 0x63, 0x64, 0x65, 0x66, 0x67, 0x68, 0x69, 0x6a, 0x73, 0x74, 0x75, 0x76, 0x77, 0x78, 0x79, 0x7a, 0x82, 0x83, 0x84, 0x85, 0x86, 0x87,
  0x88, 0x89, 0x8a, 0x92, 0x93, 0x94, 0x95, 0x96, 0x97, 0x98, 0x99, 0x9a, 0xa2, 0xa3, 0xa4, 0xa5, 0xa6, 0xa7, 0xa8, 0xa9, 0xaa, 0xb2, 0xb3, 0xb4,
  0xb5, 0xb6, 0xb7, 0xb8, 0xb9, 0xba, 0xc2, 0xc3, 0xc4, 0xc5, 0xc6, 0xc7, 0xc8, 0xc9, 0xca, 0xd2, 0xd3, 0xd4, 0xd5, 0xd6, 0xd7, 0xd8, 0xd9, 0xda,
  0xe2, 0xe3, 0xe4, 0xe5, 0xe6, 0xe7, 0xe8, 0xe9, 0xea, 0xf2, 0xf3, 0xf4, 0xf5, 0xf6, 0xf7, 0xf8, 0xf9, 0xfa]];
// a Huffman table's codes by symbol: [code, length]
function huffCodes([counts, syms]) {
  const out = [];
  let code = 0, k = 0;
  for (let len = 1; len <= 16; len++) {
    for (let i = 0; i < counts[len - 1]; i++) out[syms[k++]] = [code++, len];
    code <<= 1;
  }
  return out;
}
// the AAN forward DCT of one 8 x 8 block in place (rows, then columns), scaled so that dividing by the quantiser's
// table times AAN's factors gives the coefficients
function fdct(d) {
  for (let pass = 0; pass < 2; pass++) {
    for (let i = 0; i < 8; i++) {
      const s = pass ? 8 : 1, o = pass ? i : i * 8;
      const d0 = d[o], d1 = d[o + s], d2 = d[o + 2 * s], d3 = d[o + 3 * s], d4 = d[o + 4 * s], d5 = d[o + 5 * s], d6 = d[o + 6 * s], d7 = d[o + 7 * s];
      const t0 = d0 + d7, t7 = d0 - d7, t1 = d1 + d6, t6 = d1 - d6, t2 = d2 + d5, t5 = d2 - d5, t3 = d3 + d4, t4 = d3 - d4;
      let t10 = t0 + t3, t13 = t0 - t3, t11 = t1 + t2, t12 = t1 - t2;
      d[o] = t10 + t11; d[o + 4 * s] = t10 - t11;
      const z1 = (t12 + t13) * 0.707106781;
      d[o + 2 * s] = t13 + z1; d[o + 6 * s] = t13 - z1;
      t10 = t4 + t5; t11 = t5 + t6; t12 = t6 + t7;
      const z5 = (t10 - t12) * 0.382683433, z2 = 0.5411961 * t10 + z5, z4 = 1.306562965 * t12 + z5, z3 = t11 * 0.707106781;
      const z11 = t7 + z3, z13 = t7 - z3;
      d[o + 5 * s] = z13 + z2; d[o + 3 * s] = z13 - z2; d[o + s] = z11 + z4; d[o + 7 * s] = z11 - z4;
    }
  }
}
const AAN = [1, 1.387039845, 1.306562965, 1.175875602, 1, 0.785694958, 0.5411961, 0.275899379];

// a baseline JPEG of w x h RGB pixels (rgb: 3 bytes a pixel), 4:2:0, at quality q (1 to 100)
export function writeJpeg(w, h, rgb, q = 85) {
  const sc = q < 50 ? 5000 / q : 200 - q * 2;
  const qt = T => T.map(v => Math.min(255, Math.max(1, Math.floor((v * sc + 50) / 100))));
  const QY = qt(QL), QCb = qt(QC);
  const fq = Q => { const f = new Float64Array(64); for (let r = 0; r < 8; r++) for (let c = 0; c < 8; c++) f[r * 8 + c] = 1 / (Q[r * 8 + c] * AAN[r] * AAN[c] * 8); return f; };
  const FY = fq(QY), FC = fq(QCb);
  const HDL = huffCodes(DC_L), HAL = huffCodes(AC_L), HDC = huffCodes(DC_C), HAC = huffCodes(AC_C);
  // the bits, with a 0 stuffed after each 0xff
  const out = [];
  let acc = 0, nb = 0;
  const put = (code, len) => {
    acc = (acc << len) | code; nb += len;
    while (nb >= 8) { const b = (acc >>> (nb - 8)) & 255; out.push(b); if (b === 255) out.push(0); nb -= 8; }
    acc &= (1 << nb) - 1;
  };
  const cat = v => { let a = Math.abs(v), n = 0; while (a) { n++; a >>= 1; } return n; };
  const bitsOf = (v, n) => (v < 0 ? v + (1 << n) - 1 : v);
  const blk = new Float64Array(64), qz = new Int32Array(64);
  function code(F, prev, HD, HA) {
    fdct(blk);
    for (let i = 0; i < 64; i++) qz[i] = Math.round(blk[ZZ[i]] * F[ZZ[i]]);
    const dc = qz[0], diff = dc - prev, n = cat(diff);
    put(HD[n][0], HD[n][1]); if (n) put(bitsOf(diff, n), n);
    let run = 0;
    for (let i = 1; i < 64; i++) {
      const v = qz[i];
      if (!v) { run++; continue; }
      while (run > 15) { put(HA[0xf0][0], HA[0xf0][1]); run -= 16; }
      const m = cat(v), s = (run << 4) | m;
      put(HA[s][0], HA[s][1]); put(bitsOf(v, m), m);
      run = 0;
    }
    if (run) put(HA[0][0], HA[0][1]);
    return dc;
  }
  // the colour planes: Y full, Cb and Cr each a 2 x 2 average, edges repeated
  const px = (x, y) => 3 * (Math.min(h - 1, y) * w + Math.min(w - 1, x));
  let pY = 0, pB = 0, pR = 0;
  for (let my = 0; my < h; my += 16) {
    for (let mx = 0; mx < w; mx += 16) {
      for (let b = 0; b < 4; b++) {
        const ox = mx + (b & 1) * 8, oy = my + (b >> 1) * 8;
        for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) {
          const p = px(ox + x, oy + y);
          blk[y * 8 + x] = 0.299 * rgb[p] + 0.587 * rgb[p + 1] + 0.114 * rgb[p + 2] - 128;
        }
        pY = code(FY, pY, HDL, HAL);
      }
      for (let c = 0; c < 2; c++) {
        for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) {
          let s = 0;
          for (let j = 0; j < 2; j++) for (let i = 0; i < 2; i++) {
            const p = px(mx + 2 * x + i, my + 2 * y + j), r = rgb[p], g = rgb[p + 1], bl = rgb[p + 2];
            s += c ? 0.5 * r - 0.418688 * g - 0.081312 * bl : -0.168736 * r - 0.331264 * g + 0.5 * bl;
          }
          blk[y * 8 + x] = s / 4;
        }
        if (c) pR = code(FC, pR, HDC, HAC); else pB = code(FC, pB, HDC, HAC);
      }
    }
  }
  if (nb) put((1 << (8 - nb)) - 1, 8 - nb);   // pad the last byte with ones
  // the markers
  const head = [];
  const seg = (m, data) => { head.push(0xff, m, (data.length + 2) >> 8, (data.length + 2) & 255, ...data); };
  head.push(0xff, 0xd8);
  seg(0xe0, [0x4a, 0x46, 0x49, 0x46, 0, 1, 1, 0, 0, 1, 0, 1, 0, 0]);
  seg(0xdb, [0, ...ZZ.map(i => QY[i]), 1, ...ZZ.map(i => QCb[i])]);
  seg(0xc0, [8, h >> 8, h & 255, w >> 8, w & 255, 3, 1, 0x22, 0, 2, 0x11, 1, 3, 0x11, 1]);
  seg(0xc4, [0x00, ...DC_L[0], ...DC_L[1], 0x10, ...AC_L[0], ...AC_L[1], 0x01, ...DC_C[0], ...DC_C[1], 0x11, ...AC_C[0], ...AC_C[1]]);
  seg(0xda, [3, 1, 0x00, 2, 0x11, 3, 0x11, 0, 63, 0]);
  return Buffer.concat([Buffer.from(head), Buffer.from(out), Buffer.from([0xff, 0xd9])]);
}
