/**
 * Pure JavaScript SHA-1 implementation for Anki field checksums (`csum`)
 * and deterministic note GUIDs. Works in all browser contexts including non-HTTPS.
 */
export function sha1Hex(input: string): string {
  const bytes = new TextEncoder().encode(input);
  const bitLen = bytes.length * 8;

  const paddedLen = Math.ceil((bytes.length + 9) / 64) * 64;
  const padded = new Uint8Array(paddedLen);
  padded.set(bytes);
  padded[bytes.length] = 0x80;

  const view = new DataView(padded.buffer);
  const highBits = Math.floor(bitLen / 0x100000000);
  const lowBits = bitLen >>> 0;
  view.setUint32(paddedLen - 8, highBits, false);
  view.setUint32(paddedLen - 4, lowBits, false);

  let h0 = 0x67452301;
  let h1 = 0xefcdab89;
  let h2 = 0x98badcfe;
  let h3 = 0x10325476;
  let h4 = 0xc3d2e1f0;

  const w = new Uint32Array(80);

  for (let offset = 0; offset < paddedLen; offset += 64) {
    for (let i = 0; i < 16; i++) {
      w[i] = view.getUint32(offset + i * 4, false);
    }
    for (let i = 16; i < 80; i++) {
      const val = w[i - 3] ^ w[i - 8] ^ w[i - 14] ^ w[i - 16];
      w[i] = ((val << 1) | (val >>> 31)) >>> 0;
    }

    let a = h0;
    let b = h1;
    let c = h2;
    let d = h3;
    let e = h4;

    for (let i = 0; i < 80; i++) {
      let f = 0;
      let k = 0;
      if (i < 20) {
        f = (b & c) | (~b & d);
        k = 0x5a827999;
      } else if (i < 40) {
        f = b ^ c ^ d;
        k = 0x6ed9eba1;
      } else if (i < 60) {
        f = (b & c) | (b & d) | (c & d);
        k = 0x8f1bbcdc;
      } else {
        f = b ^ c ^ d;
        k = 0xca62c1d6;
      }

      const temp = ((((a << 5) | (a >>> 27)) >>> 0) + f + e + k + w[i]) >>> 0;
      e = d;
      d = c;
      c = ((b << 30) | (b >>> 2)) >>> 0;
      b = a;
      a = temp;
    }

    h0 = (h0 + a) >>> 0;
    h1 = (h1 + b) >>> 0;
    h2 = (h2 + c) >>> 0;
    h3 = (h3 + d) >>> 0;
    h4 = (h4 + e) >>> 0;
  }

  return [h0, h1, h2, h3, h4]
    .map((n) => n.toString(16).padStart(8, '0'))
    .join('');
}

/** Anki's field checksum: integer of first 8 hex chars of SHA-1 of plain text */
export function ankiFieldChecksum(plainText: string): number {
  const hex = sha1Hex(plainText).slice(0, 8);
  return parseInt(hex, 16);
}

/** Deterministic base-62 short GUID (10 chars) for stable Anki re-import deduplication */
export function deterministicAnkiGuid(seed: string): string {
  const alphabet =
    '0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ';
  const hex = sha1Hex(`kindle-vocab-guid:${seed}`);
  let num = BigInt(`0x${hex.slice(0, 16)}`);
  let out = '';
  for (let i = 0; i < 10; i++) {
    out += alphabet[Number(num % 62n)];
    num /= 62n;
  }
  return out;
}

/** Deterministic positive 13-digit deck ID from deck name */
export function deterministicDeckId(deckName: string): number {
  const hex = sha1Hex(`kindle-vocab-deck:${deckName}`).slice(0, 8);
  const offset = parseInt(hex, 16) % 900000000;
  return 1709100000000 + offset;
}
