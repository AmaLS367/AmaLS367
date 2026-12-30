import { bitAt, bitKind, bitsPerNumber, columnWidth, PACKED_BITS, toBf16 } from "@/lib/bits";

describe("bits", () => {
  it("encodes real BF16 values", () => {
    expect(toBf16(1)).toBe(0x3f80);
    expect(toBf16(-2)).toBe(0xc000);
    expect(bitAt(toBf16(-2), 0)).toBe(1);
  });

  it("splits a number into 1 sign, 8 exponent and 7 mantissa bits", () => {
    const kinds = Array.from({ length: 16 }, (_, i) => bitKind(i));
    expect([0, 1, 2].map((k) => kinds.filter((x) => x === k).length)).toEqual([1, 8, 7]);
  });

  it("draws exactly as many columns as the label promises", () => {
    for (const squeeze of [0, 0.5, 1]) {
      const drawn = Array.from({ length: 16 }, (_, i) => columnWidth(i, squeeze)).reduce((a, b) => a + b);
      expect(drawn).toBeCloseTo(bitsPerNumber(squeeze));
    }
    expect(bitsPerNumber(1)).toBeCloseTo(PACKED_BITS);
  });
});
