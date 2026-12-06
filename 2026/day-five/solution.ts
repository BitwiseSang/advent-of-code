import buttons from "./file.ts";

/*
 * NOTE: PART ONE
 *
 * You're given a string of 'buttons'. These buttons can be of 6 types, each
 * performing some mathematical operation.
 *
 * The goal is to return 3 sequences of buttons that produces a WHOLE number.
 *
 * The first solution I can think of is to brute force my way to the answer as slow as that sounds.
 *
 * Here's how we'll do that.
 *  - We start with one button and take it to be the first value.
 *  - We perform the operation with that value.
 *  - Then we take all other possible pairs, perform operations on each, and get
 *  the final number.
 * The only condition we must keep is to never generate the same number twice.
 * We can use a set for this.
 *
 */

const memoizedComputations: { [char: string]: number } = {};

export function performOperation({
  value,
  operators,
}: {
  value: number;
  operators: string[];
}): number {
  let computedValue: number = value;

  if (memoizedComputations[operators.join()] !== undefined) {
    computedValue = memoizedComputations[operators.join()]!;
  } else {
    operators.forEach((operator) => {
      switch (true) {
        case operator.match(/^\d$/g) !== null:
          if (computedValue === 0) {
            computedValue = Number(operator);
          } else {
            computedValue = Number(String(computedValue) + operator);
          }
          break;
        case operator.match(/^\*\d+$/g) !== null:
          const multiplicationValue = operator.replace("*", "");
          computedValue = computedValue * Number(multiplicationValue);
          break;
        case operator.match(/^\/\d+$/g) !== null:
          const divisionValue = operator.replace("/", "");
          computedValue = Math.floor(computedValue / Number(divisionValue));
          break;
        case operator.match(/^\d+->\d+$/g) !== null:
          const computedValueString = String(computedValue);
          const [oldValue, newValue] = operator.split("->");

          if (oldValue && newValue) {
            const newComputedValue: string = computedValueString.replaceAll(
              oldValue,
              newValue,
            );

            computedValue = Number(newComputedValue);
          }
          break;
        case operator.match(/^oct$/g) !== null:
          const octal = computedValue.toString(8);
          computedValue = Number(octal);
          break;
        case operator.match(/^bksp$/g) !== null:
          const str: string = String(computedValue);

          if (str.length === 1) {
            computedValue = 0;
          } else {
            computedValue = Number(str.slice(0, -1));
          }
          break;
        default:
      }
    });

    memoizedComputations[operators.join()] = computedValue;
  }

  return computedValue;
}

function computePairs(buttonsArray: string[]): string[][] {
  const pairs: string[][] = [];

  buttonsArray.forEach((button) => {
    buttonsArray.forEach((btn) => {
      const pair: string[] = [button, btn];
      pairs.push(pair);
    });
  });

  return pairs;
}

function computeTriplets(buttonsArray: string[]): string[][] {
  const triplets: string[][] = [];

  buttonsArray.forEach((button) => {
    const pairs: string[][] = computePairs(buttonsArray);
    // [[x, x,], [y, y], ...]

    pairs.forEach((pair: string[]) => {
      const triplet: string[] = [button, ...pair];
      triplets.push(triplet);
    });
  });

  return triplets;
}

export function partOne(input: string): number {
  const buttonsArray: string[] = input.replace(/[\[\]]/g, "").split(" ");

  const triplets = computeTriplets(buttonsArray);
  const values: number[] = [];

  triplets.forEach((triplet: string[]) => {
    let startingValue: number = 0;

    const computedValue = performOperation({
      value: startingValue,
      operators: triplet,
    });

    values.push(computedValue);
  });

  const cleanedValues = values.filter(
    (value) => Number.isInteger(value) && !Number.isNaN(value),
  );

  const uniqueValues = Array.from(new Set<number>(cleanedValues));
  const sum = uniqueValues.reduce((acc, current) => (acc += current), 0);

  return sum;
}

/* PART TWO */
/*
 * Part two is an extension of part one. But for this challenge, we want to find
 * n-digit button arrangements, where n is the number of buttons, that whose
 * only condition is that the sum should not be greater than 4 digits.
 *
 * We can solve this by solving subproblems like computing the sums for pairs
 * and or triplets. By having the sums of those, we can combine them to create
 *
 */

export function partTwo(input: string): number {
  const buttonsArray: string[] = input.replace(/[\[\]]/g, "").split(" ");

  const triplets = computeTriplets(buttonsArray);
  const values: number[] = [];

  triplets.forEach((triplet: string[]) => {
    let startingValue: number = 0;

    const computedValue = performOperation({
      value: startingValue,
      operators: triplet,
    });

    values.push(computedValue);
  });

  const cleanedValues = values.filter(
    (value) => Number.isInteger(value) && !Number.isNaN(value),
  );

  const uniqueValues = Array.from(new Set<number>(cleanedValues));
  const sum = uniqueValues.reduce((acc, current) => (acc += current), 0);

  return sum;
}
