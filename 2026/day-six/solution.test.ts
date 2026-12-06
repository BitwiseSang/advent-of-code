import { test, expect } from "bun:test";
import { partOne, partTwo } from "./solution.ts";

type TestCase = {
  input: string;
  output: number;
};

type TestCases = TestCase[];

const partOneTestCases: TestCases = [
  {
    input: `7-8\n6-9,8\n1-4,6\n5-7,6,2\n9-2,4\n3-1\n8-3 `,
    output: 6,
  },
];

partOneTestCases.forEach((testCase: TestCase) => {
  test(`Graph ${testCase.input.replaceAll(`\n`, " ")} returns ${testCase.output} as the middle node`, () => {
    const input: string[] = testCase.input.split(`\n`);
    expect(partOne(input).middleVertex).toEqual(testCase.output);
  });
});

const input: string[] = partOneTestCases[0]!.input.split(`\n`);
partTwo(input);
