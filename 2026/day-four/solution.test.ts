import { expect, test, describe } from "bun:test";

import { partOne } from "./solution.ts";

describe("Single barcodes", () => {
  test("returns 3 instructions for 'rgbrgbrgbr'", () => {
    const barcode: string[] = [];
    barcode.push("rgbrgbrgbr");

    expect(partOne(barcode)).toEqual(3);
  });

  test("returns 2 instructions for '?rv'", () => {
    const barcode: string[] = [];
    barcode.push("?rv");

    expect(partOne(barcode)).toEqual(2);
  });

  test("returns 5 instructions for 'o??v???y'", () => {
    const barcode: string[] = [];
    barcode.push("o??v???y");

    expect(partOne(barcode)).toEqual(5);
  });

  test("returns 4 instructions for '??bg?v??'", () => {
    const barcode: string[] = [];
    barcode.push("??bg?v??");

    expect(partOne(barcode)).toEqual(4);
  });

  test("returns 1 instructions for '??b?????'", () => {
    const barcode: string[] = [];
    barcode.push("??b?????");

    expect(partOne(barcode)).toEqual(1);
  });

  test("returns 1 instructions for '???'", () => {
    const barcode: string[] = [];
    barcode.push("???");

    expect(partOne(barcode)).toEqual(1);
  });
});

// describe("Array of barcodes", () => {
//   test("returns correct cumulative number of instructions for all barcodes", () => {
//     const barcodes: string[] = `rgbrgbrgbr\n?rv\no??v???y\n??bg?v??\n??b?????\n???`
//       .trim()
//       .split(`\n`)
//       .filter(Boolean)
//     expect(partOne(barcodes)).toEqual(16);
//   });
// });
