import type { BunFile } from "bun";

const filePath: string = `${import.meta.dir}/input`;

const inputFile: BunFile = Bun.file(filePath);

const inputText = (await inputFile.text()).replace("\n", "");

const inputTextArray = inputText.split("");

/*
 * Let's say you have a scale:
 * 0: r
 * 1: o
 * 2: y
 * 3: g
 * 4: b
 * 5: v
 *
 * Going from o -> y should give you 1, i.e. 2 - 1
 *
 * If you go a full lap, for example r -> r = 0 - 0, getting a zero means you have gone 6 steps.
 *
 * A negative value means you should add 6 to the negative value
 *
 * In general if a number is  <= 0, you should add 6
 *
 */

// Memoize computed distances between values
interface ComputedDistance {
  [char: `${number}:${string}`]: number;
}
const computedDistances: ComputedDistance = {};

interface ValueScale {
  [char: string]: number;
}

const scale: ValueScale = {
  r: 0,
  o: 1,
  y: 2,
  g: 3,
  b: 4,
  v: 5,
};

function calculateDistanceTravelled({
  currentValue,
  previousValue = 0,
}: {
  currentValue: string;
  previousValue: number;
}): number {
  const distanceDelta = scale[currentValue]! - previousValue;

  return distanceDelta <= 0 ? distanceDelta + 6 : distanceDelta;
}

// Assume you're starting at 'r'
let previousValue = 0;

function calculateTotalDistance(inputArray: string[]): number {
  previousValue = 0;

  return inputArray.reduce((acc, currentValue) => {
    let distanceTravelled: number;

    if (computedDistances[`${previousValue}:${currentValue}`] !== undefined) {
      distanceTravelled =
        computedDistances[`${previousValue}:${currentValue}`]!;
    } else {
      distanceTravelled = calculateDistanceTravelled({
        currentValue,
        previousValue,
      });

      computedDistances[`${previousValue}:${currentValue}`] = distanceTravelled;
    }

    previousValue = scale[currentValue]!;

    return distanceTravelled + acc;
  }, 0);
}

const partOneTotalDistance: number = calculateTotalDistance(inputTextArray);

console.log(`Part One: ${partOneTotalDistance}`);

/* PART TWO
 *
 * For this problem we need to: find a value which gives you the maximum
 * possible distance travelled amongst all possible values.
 *  Then, you should push it to the new array, remove it from the original array, and continue.
 */

// Assume you're starting at 'r'
previousValue = 0;
// If we're starting from 0('r'), the most preferred value is 'r'
let preferedValue: string = "r";

// Memoize occurences to avoid O(n^2)
interface Occurence {
  [position: string]: number;
}

const occurences: Occurence = {};

inputTextArray.forEach((inputText) => {
  if (occurences[inputText]) {
    occurences[inputText] += 1;
  } else {
    occurences[inputText] = 1;
  }
});

const rearrangedValues: string[] = [];

const inputTextSet = new Set(inputTextArray);

while (inputTextSet.size > 0) {
  let maxDistance: number = 0;

  inputTextSet.keys().forEach((key) => {
    const distanceTravelled = calculateDistanceTravelled({
      currentValue: key,
      previousValue,
    });

    if (distanceTravelled > maxDistance) {
      maxDistance = distanceTravelled;
      preferedValue = key;
    }
  });

  const length = occurences[preferedValue]!;

  for (let i = 0; i < length; i++) {
    rearrangedValues.push(preferedValue);
  }

  // Clean up
  // Remove the value we just used from the set
  inputTextSet.delete(preferedValue);
  previousValue = scale[preferedValue]!;
}

const partTwoTotalDistance: number = calculateTotalDistance(rearrangedValues);

console.log(`Part Two: ${partTwoTotalDistance}`);
