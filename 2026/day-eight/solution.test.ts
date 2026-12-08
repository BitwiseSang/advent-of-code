import { test, expect } from "bun:test";
import { partOne, partTwo } from "./solution.ts";

const partOneTestCase = {
  input: `
Seed: abcde
Password start: 60
Password length: 8
`,
  output: "dceacbed",
};

test(`${partOneTestCase.input}\nreturns: \n\t${partOneTestCase.output}`, () => {
  expect(partOne(partOneTestCase.input)).toEqual(partOneTestCase.output);
});

const partTwoTestCase = {
  input: `
Seed: abcde
Password start: 60
Password length: 8
`,
  output: "edebcaac",
};

test(`${partTwoTestCase.input}\nreturns: \n\t${partTwoTestCase.output}`, () => {
  expect(partTwo(partTwoTestCase.input)).toEqual(partTwoTestCase.output);
});
