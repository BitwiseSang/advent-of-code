import { test, expect } from "bun:test";
import { partOne } from "./solution";

const testCase: {
  input: string;
  output: [number, number];
} = {
  input: `A is at 10606,13707\nB is +17,-161 from A\nC is -91,+60 from D\nE is at 10379,13888\nG is +0,-0 from H\nSHOVEL is between F and C\nF is at 9960,13817\nD is between E and B`,
  output: [10185, 13797],
};

test(`${testCase.input} returns the shovel at location: ${testCase.output}`, () => {
  const input: string[] = testCase.input.split(`\n`).filter(Boolean);
  expect(partOne(input)).toEqual(testCase.output);
});
