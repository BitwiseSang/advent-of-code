import { expect, test } from "bun:test";
import { partOne, partTwo, performOperation } from "./solution.ts";

type TestCase = {
  input: string;
  output: number;
};
type TestCases = TestCase[];

const partOneTestCases: TestCases = [
  {
    input: "[9] [*9] [/2] [1->9] [oct] [bksp]",
    output: 4268,
  },
];

const partTwoTestCases: TestCases = [
  {
    input: "[9] [*9] [/2] [1->9] [oct] [bksp]",
    output: 35332647,
  },
];

const operationsTestCases: TestCases = [
  {
    input: "[9] [oct] [bksp]",
    output: 1,
  },
  {
    input: "[9] [/2] [/2]",
    output: 2,
  },
  {
    input: "[oct] [9] [/2]",
    output: 4,
  },
  {
    input: "[9] [oct] [/2]",
    output: 5,
  },
  {
    input: "[9] [*9] [bksp]",
    output: 8,
  },
  {
    input: "[bksp] [oct] [9]",
    output: 9,
  },
  {
    input: "[9] [*9] [1->9]",
    output: 89,
  },
  {
    input: "[9] [*9] [*9]",
    output: 729,
  },
];

partOneTestCases.forEach((testCase: TestCase) => {
  test(`${testCase.input} returns ${testCase.output}`, () => {
    expect(partOne(testCase.input)).toEqual(testCase.output);
  });
});

operationsTestCases.forEach((testCase: TestCase) => {
  test(`${testCase.input} returns ${testCase.output}`, () => {
    const operators: string[] = testCase.input
      .split(" ")
      .map((operator) => operator.replace(/[\[\]]/g, ""));

    expect(performOperation({ value: 0, operators })).toEqual(testCase.output);
  });
});

partTwoTestCases.forEach((testCase: TestCase) => {
  test(`${testCase.input} returns ${testCase.output}`, () => {
    expect(partTwo(testCase.input)).toEqual(testCase.output);
  });
});
