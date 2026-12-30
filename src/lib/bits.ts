/** AmaFloat stores about 10.8 bits for every 16-bit weight. */
export const PACKED_BITS = 10.8;

const f32 = new Float32Array(1);
const u32 = new Uint32Array(f32.buffer);

/** BF16 is the top half of a float32: 1 sign bit, 8 exponent bits, 7 mantissa bits. */
export function toBf16(value: number): number {
  f32[0] = value;
  return u32[0] >>> 16;
}

/** Bit 0 is the sign, bits 1-8 the exponent, bits 9-15 the mantissa. */
export const bitAt = (word: number, index: number): number => (word >> (15 - index)) & 1;

export const bitKind = (index: number): 0 | 1 | 2 => (index === 0 ? 0 : index < 9 ? 1 : 2);

/** A small normally distributed number, like most weights in a real model. */
export function randomWeight(): number {
  return Math.sqrt(-2 * Math.log(1 - Math.random())) * Math.cos(2 * Math.PI * Math.random()) * 0.045;
}

/** Share of a bit column left after packing. Only exponent bits shrink. */
export function columnWidth(index: number, squeeze: number): number {
  const kept = index > 0 && index < 6 ? 0 : index === 6 ? 0.8 : 1;
  return 1 - squeeze * (1 - kept);
}

export const bitsPerNumber = (squeeze: number): number => 16 - (16 - PACKED_BITS) * squeeze;
