import barcodeArray from "./file.ts";
import type { Barcodes } from "./file.ts";

interface Stat {
  emptySlots: number[];
  filledSlots: number[];
}

interface Stats {
  [idx: number]: Stat;
}

type BarcodeCharArray = string[][];

function getBarcodesArray(barcodes: Barcodes): {
  stats: Stats;
  barcodeCharactersArray: BarcodeCharArray;
} {
  const barcodeCharactersArray: BarcodeCharArray = [];
  const stats: Stats = {};

  barcodes.forEach((barcode, rowIndex) => {
    const barcodeChars = barcode.split("");
    barcodeCharactersArray.push(barcodeChars);

    barcodeChars.forEach((barcodeChar: string, columnIndex) => {
      if (stats[rowIndex] === undefined)
        stats[rowIndex] = { emptySlots: [], filledSlots: [] };

      if (barcodeChar.match(/[roygbv]/g)) {
        stats[rowIndex].filledSlots.push(columnIndex);
      } else {
        stats[rowIndex].emptySlots.push(columnIndex);
      }
    });
  });

  return { stats, barcodeCharactersArray };
}

/* This is the bulk of the exercise:
 *
 * The goal is to *minimize* the number of instructions you give to the printing
 * machine.
 * To do this, you need to:
 * - Find a repeating pattern. That when repeated overlaps all the characters
 * perfectly.
 * - Find the length of this repeating pattern.
 * - increment it to the instructionsCount.
 *
 * EXAMPLES:
 * - Consider the string `rgbrgbrgbr`, it has a repeating pattern:
 * `rgb`-`rgb`-`rgb`-... Since the machine, when given an instruction tends to
 * repeat the same instruction over and over, we can give it an instruction of
 * `rgb`
 *
 * A few intuitive things we can tick off are:
 * - There should be, at a minimum, `n` instructions which is equal to the `m`
 * colors present in the barcode. That's the minimum.
 * - If there only one color, you can pass 1 instruction.
 * - If theres no color, we can pass any color, leading to 1 instruction.
 *
 * For simpler repeating patterns, that have multiple characters, you can use
 * the distance between recurring characters
 *
 * The challenge, as I see it, is finding out the sequence of characters that
 * should repeat, or even if it should repeat.
 *
 * Let's look at a few examples, maybe an answer will come if I consider
 * examples:
 * (1). The first group of examples are ones that will always have a instructions count of 1:
 *      - `??b?????` and `???`
 *  * This case is already handled by checking if the barcode only has one type of valid character or only empty slots. I use sets for this.
 *
 * (2). The second considers what happens if there is only valid or full characters but no empty slots, e.g.
 *      - `rgbrgbrgbr`
 *      - `vo`
 *      - `yrogr`
 *  * For this group, finding REPEATING patterns is important.
 *  * The conditions are:
 *      - If the length of the set of characters in the barcode is less than the barcode length, there can be two options:
 *          - If there is a repeating pattern, return the number of unique entries.
 *          - If there is no repeating pattern, return the length of the barcode.
 *      - If the length of the set of characters is the same as the length of the barcode, return the length of the characters.
 *  (3). The third condition considers what happens when there are empty slots before, between, and/or after the known characters in the barcode. For example:
 *      - `go??o??`
 *      - `b?yr????`
 *      - `??o???y?`
 *      - `ryr??
 *  * For this group, you need to consider the known characters, spaces between/around them and consider whether you can find a repeating pattern that satisfies these conditions:
 *      * Should overlap existing characters perfectly.
 *      * Should minimize instruction count.
 *  * Let's look at the cases:
 *      - If there is a pattern, the instruction count is the length of the repeating pattern.
 *      - If there is no repeating pattern, return the length of the legible barcode characters.
 *
 *
 * Now the BIG question, HOW DO YOU KNOW IF THERE IS A PATTERN?
 *
 * I've figured out all the edge cases except:
 *      1. How to find out if there's a pattern both in
 *          - all legible characters in barcode.
 *          - some eligible characters in barcode.
 *
 */
function findRepeatingPattern({
  barcodeColorsArray,
  stat,
}: {
  barcodeColorsArray: string[];
  stat: Stat;
}): number {
  const cleanedBarcodeArray: string[] = barcodeColorsArray.filter(
    (char) => char !== " " && char !== "",
  );
  const legibleColorSet = new Set<string>(
    cleanedBarcodeArray.filter((char: string) => char !== "?"),
  );

  const minimumInstructionsCount: number = legibleColorSet
    ? legibleColorSet.size
    : 0;

  // const sequences: string[] = cleanedBarcodeArray.join('').split('?').filter((char: string) => char !== '?').toSorted((a, b)=>b.length - a.length)

  // If there are no eligible colors
  if (stat.emptySlots.length === 0) {
    console.log(`${cleanedBarcodeArray.join("")} has no illegible colors\n`);
    const occurences: { [char: string]: number[] } = {};

    cleanedBarcodeArray.forEach((color, idx) => {
      if (occurences[color] === undefined) {
        occurences[color] = [];
      }

      occurences[color].push(idx);
    });

    if (
      Array.from(legibleColorSet).every((legibleColor) => {
        const indexes = occurences[legibleColor]!;
        if (indexes.length > 1) {
          let delta = indexes[1]! - indexes[0]!;
          return indexes.every((index) => indexes.includes(index + delta));
        } else {
          return true;
        }
      })
    ) {
      return minimumInstructionsCount;
    }

    // If there are illegible colors
  } else {
    console.log(`${cleanedBarcodeArray.join("")} has illegible colors\n`);
  }

  let paddingInstructionsCount: number = 0;

  return minimumInstructionsCount + paddingInstructionsCount;
}

// Use stats object here instead of recomputing everything again.
function hasOnlyOneCharType(barcodeColorsArray: string[]): boolean {
  const cleanedArray = barcodeColorsArray.filter((char) => char !== " ");

  const charSet = new Set(cleanedArray.filter((char) => char !== "?"));
  const emptyCharSet = new Set(cleanedArray.filter((char) => char === "?"));

  return charSet.size === 1 || (charSet.size === 0 && emptyCharSet.size === 1);
}

export function partOne(barcodes: Barcodes): number {
  let instructionsCount: number = 0;

  const { stats, barcodeCharactersArray } = getBarcodesArray(barcodes);

  barcodeCharactersArray.forEach(
    (barcodeColorsArray: string[], rowIndex: number) => {
      const uniqueLegibleColors = new Set<string>(
        barcodeColorsArray.filter((char) => char !== "?"),
      );
      // Pass stat object here
      if (hasOnlyOneCharType(barcodeColorsArray)) {
        instructionsCount += 1;
      } else if (uniqueLegibleColors.size === barcodeColorsArray.length) {
        instructionsCount += barcodeColorsArray.length;
      } else {
        const count: number = findRepeatingPattern({
          barcodeColorsArray,
          stat: stats[rowIndex]!,
        });
        instructionsCount += count;
      }
    },
  );

  return instructionsCount;
}

console.log(partOne(barcodeArray));
