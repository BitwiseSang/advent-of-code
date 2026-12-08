import inputString from "./file.ts";

export function partOne(input: string): string {
  const seed: string = input.match(/Seed: (\w+)\n/)![1]!;
  const passwordStart: number = Number(
    input.match(/Password start: (\d+)\n/)![1]!,
  );
  const passwordLength: number = Number(
    input.match(/Password length: (\d+)\n/)![1]!,
  );

  const passwordStartIndex = passwordStart - 1;
  const passwordEndIndex = passwordStartIndex + passwordLength;

  let seededString = seed;
  let idx = 0;

  while (idx < 100) {
    const endIndex: number = idx + (idx + 1);

    const substr: string = seededString
      .substring(idx, endIndex)
      .split("")
      .reverse()
      .join("");
    seededString = seededString.concat(substr);

    console.log(`At step ${idx + 1}, substring is: ${substr}`);
    const chunks: string[] = [];

    for (
      let i = 0;
      i < Math.ceil(seededString.length / seed.length);
      i += seed.length
    ) {
      const chunk = seededString.slice(i, i + seed.length);
      chunks.push(chunk);
    }

    console.log(chunks.join(" "));

    idx++;
  }

  return seededString.substring(passwordStartIndex, passwordEndIndex);
}

// console.log(`Part One: ${partOne(inputString)}`);

/*
 *
 * PART TWO
 *
 * Part two is basically the same as part one but, they've added another
 * constraint, which is that the password index starts from `100000000000000`.
 *
 * I tried to use the same algorithm I used in part one but that is extremely
 * slow.
 *
 * I think the solution that will work well here is a solution that involves
 * finding the pattern that avails itself, because at some point, the string
 * will just repeat
 *
 * I think what I need to do is to find the repeating pattern, find it's length,
 * then we just estimate through division where our password string lies. Then
 * we can just use modulo operation to wrap, if necessary.
 *
 * Let's use an example to see if we can figure this out:
 * We start with: `abcde`
 *
 *  Steps:
 *         1: abcde [a]
 *         2: abcde a[cb]
 *         3: abcde acb[edc]
 *         4: abcde acbed c[caed]
 *         // Forms a exactly 3 full seed-length groups.
 *         5: abcde acbed ccaed [ebcae]
 *         // Forms a exactly 4 full seed-length groups.
 *
 *         6: abcde acbed ccaed ebcae [cdebca]
 *         7: abcde acbed ccaed ebcae cdebc a[accd ebc]
 *         8: abcde acbed ccaed ebcae cdebc aaccd ebc[de accde b]
 *         9: abcde acbed ccaed ebcae cdebc aaccd ebcde accde b[bede accde]
 *         // Forms exactly 10 seed-length groups
 *         10: abcde acbed ccaed ebcae cdebc aaccd ebcde accde bbede accde [acbed eaccd]
 *         // Forms exactly 12 seed-length groups
 *
 *
 *
 *
 */

export function partTwo(input: string): string {
  const seed: string = input.match(/Seed: (\w+)\n/)![1]!;
  const passwordStart: number = Number(
    input.match(/Password start: (\d+)\n/)![1]!,
  );
  const passwordLength: number = Number(
    input.match(/Password length: (\d+)\n/)![1]!,
  );

  const passwordStartIndex = 100000000000000 + passwordStart - 1;
  const passwordEndIndex = passwordStartIndex + passwordLength;

  let seededString = seed;
  let idx = 0;

  return seededString.substring(passwordStartIndex, passwordEndIndex);
}

// console.log(`Part Two: ${partTwo(inputString)}`);
