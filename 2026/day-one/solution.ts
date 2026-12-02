import type { BunFile } from "bun";

const filePath: string = `${import.meta.dir}/input`;

const inputFile: BunFile = Bun.file(filePath);

const inputFileText = await inputFile.text();

const inputFileArray: number[] = inputFileText
  .split("\n")
  .map(Number)
  .slice(0, -1); // Remove the last line since we're splitting by newline characters.

interface Occurence {
  [ID: number]: number;
}

const occurences: Occurence = {};

inputFileArray.forEach((inputNumber) => {
  if (occurences[inputNumber]) {
    occurences[inputNumber] += 1;
  } else {
    occurences[inputNumber] = 1;
  }
});

const sortedInputs = Object.entries(occurences).toSorted((a, b) => {
  return b.at(-1) - a.at(-1);
});

const partOneAnswer = sortedInputs.slice(0, 3).reduce((acc, current) => {
  return acc * Number(current.at(0));
}, 1);

console.log(`Part One: ${partOneAnswer}\n`);

const partTwoAnswer = sortedInputs.slice(-3).reduce((acc, current) => {
  return acc * Number(current.at(0));
}, 1);

console.log(`Part Two: ${partTwoAnswer}\n`);
