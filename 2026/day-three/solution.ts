import type { BunFile } from "bun";

const filePath: string = `${import.meta.dir}/input`;

const inputFile: BunFile = Bun.file(filePath);

const inputFileText = await inputFile.text();

interface TreePosition {
  [rowIndex: number]: number[];
}

const treePositions: TreePosition = [];

const inputGridArray: string[][] = inputFileText
  .split("\n")
  .filter(Boolean)
  .map((line, row_index) => {
    const row = line.split("");
    row.forEach((pos, column_index) => {
      if (pos.includes("#")) {
        if (treePositions[row_index] === undefined) {
          treePositions[row_index] = [];
        }

        treePositions[row_index].push(column_index);
      }
    });
    return row;
  });

/* PART ONE  */

/*
 * The input is a 2D grid of items
 * [ 0, 1, 2, 3, 4, 5 ]
 * [ 1, ., ., ., ., . ]
 * [ 2, ., ., ., ., . ]
 * [ 3, ., ., ., ., . ]
 * [ 4, ., ., ., ., . ]
 * [ 5, ., ., ., ., . ]
 *
 * The goal is to find the number of 'squares' formed by four trees. It doesn't
 * matter where in the grid this square is formed, as long as it forms a square
 * with 3 other trees.
 *
 * [ 0, 1, 2, 3, 4 ]
 * [ 1, ., *, ., # ]
 * [ 2, ., ., ., . ]
 * [ 3, ., #, ., # ]
 * [ 4, ., ., ., . ]
 *
 * Consider the above grid. If you're at * (which we'll assume to be a tree), to
 * find a grid, you need to search for another tree 'x' on the same row with
 * distance pos_x(x) - pos_x(*). To find another square in the grid, we need to find
 * another tree such that it's position can be found either by:
 * pos_y(*) + (pos_x(x) - pos_x(*)) and pos_y(x) + (pos_x(x) - pos_x(*))
 *
 * This is the same as (assuming we're going from left to right):
 * root (x, y)
 * nextPosition: (x, y + delta)
 * rootDown (x + delta, y)
 * nextPositionDown (x + delta, y + delta) or (nextPosition.x, nextPosition.y + delta)
 *
 *
 * To find `x` and `*`, we need to:
 * 1. Loop through each row.
 * 2. For each value, check if it's a tree or space.
 * 3. For each space, continue.
 * 4. For each tree, assume that it's the node of a the graph, find any other tree within the same row.
 * 5. For each found tree, calculate the delta, i.e. pos_x(*) - pos_x(x).
 * 6. Then  find if there are any trees on either direction, as long as it's within the size of the array (length * length)
 *
 */

/*TYPES*/
type Position = [number, number];
type Positions = Position[];
/* TYPES END */

let squaresCount: number = 0;

function isValidPosition([row, col]: Position) {
  if (
    row > inputGridArray.length - 1 ||
    col > inputGridArray.length - 1 ||
    row < 0 ||
    col < 0
  ) {
    return false;
  } else if (
    inputGridArray[row] === undefined ||
    inputGridArray[row][col] !== "#"
  ) {
    return false;
  }

  return true;
}

function getSquarePosition({
  nextPositionIndex,
  root,
}: {
  nextPositionIndex: number;
  root: Position;
}): Positions {
  const delta: number = nextPositionIndex - root[1];

  const nextPosition: Position = [root[0], nextPositionIndex];

  const rootDown: Position = [root[0] + delta, root[1]];
  const nextPositionDown: Position = [nextPosition[0] + delta, nextPosition[1]];

  const square: Positions = [root, nextPosition, rootDown, nextPositionDown];

  return square;
}

for (const [rowIndex, columnIndexes] of Object.entries(treePositions)) {
  columnIndexes.forEach((columnIndex: number, idx: number) => {
    if (idx === columnIndexes.length - 1) return;

    const nextTreePositions = columnIndexes.slice(idx + 1);

    nextTreePositions.forEach((nextPositionIndex: number) => {
      const square = getSquarePosition({
        nextPositionIndex,
        root: [Number(rowIndex), Number(columnIndex)],
      });

      if (square.every((position: Position) => isValidPosition(position))) {
        squaresCount += 1;
      }
    });
  });
}

console.log(`Part One: ${squaresCount}`);

/* PART TWO */

/*
 * For part two, they expect you to do the same thing as part one but this time
 * account for 'rotations' which is more like a skew.
 *
 * An example is:
 * [ ., 0, 1, 2, 3, 4]
 * [ 0, ., #, ., ., .]
 * [ 1, ., ., ., ., #]
 * [ 2, ., ., ., ., .]
 * [ 3, #, ., ., ., .]
 * [ 4, ., ., ., #, .]
 *
 * Cyclic [0, 1] -> [1, 4] -> [4, 3] -> [3, 0] -> [0, 1]
 * Deltas:     [1,3]     [3,-1]   [-1,-3]    [-3,1]
 *
 * if  deltaY is negative:
 *
 * [ ., 0, 1, 2, 3, 4]
 * [ 0, ., ., #, ., .]
 * [ 1, ., ., ., ., .]
 * [ 2, #, ., ., ., #]
 * [ 3, ., ., ., ., .]
 * [ 4, ., ., #, ., .]
 *
 * Cyclic [0, 2] -> [2, 0] -> [2, 4] -> [4, 2] -> [0, 2]
 *             [2, -2]   [0, 4]    [2, -2]   [-4, 0]
 *
 * [ ., 0, 1, 2, 3, 4, 5, 6]
 * [ 0, ., ., ., ., #, ., .]
 * [ 1, ., ., ., ., ., ., .]
 * [ 2, #, ., ., ., ., ., .]
 * [ 3, ., ., ., ., ., ., .]
 * [ 4, ., ., ., ., ., ., #]
 * [ 5, ., ., ., ., ., ., .]
 * [ 6, ., ., #, ., ., ., .]
 *
 * The trick is because you're looking for a square, once you find two edges,
 * you can use the distance between the first two, then mirror it.
 *
 *
 * the y delta allows you to tell if the second point is to the left or right of
 * the starting point.
 *
 * If it's negative, it means that any possible square is to the right and vice
 * versa
 */

const treePositionsKeys = new Set(Object.keys(treePositions).map(Number));

let squaresCountPartTwo: number = 0;

function getSkewedPositions(root: Position): Positions[] | [] {
  const skewedPositions: Positions[] = [];

  let [rowIndex, columnIndex]: Position = root;

  const nextRowIndexes = Array.from(
    treePositionsKeys.keys().filter((key) => Number(key) > rowIndex),
  );

  nextRowIndexes.forEach((nextRowIndex) => {
    const columnIndexes = treePositions[nextRowIndex];

    columnIndexes?.forEach((nextRowColumnIndex) => {
      const dx = nextRowIndex - rowIndex;
      const dy = nextRowColumnIndex - columnIndex;

      const gradient = dy / dx;

      let bottomRight: Position, bottomLeft: Position, topRight: Position;

      if (gradient > 0) {
        topRight = [nextRowIndex, nextRowColumnIndex];
        bottomRight = [topRight[0] + dy, topRight[1] - dx];
        bottomLeft = [rowIndex + dy, columnIndex - dx];
      } else {
        topRight = [rowIndex + Math.abs(dy), columnIndex + dx];
        bottomLeft = [nextRowIndex, nextRowColumnIndex];
        bottomRight = [bottomLeft[0] + Math.abs(dy), bottomLeft[1] + dx];
      }

      const position: Positions = [root, topRight, bottomLeft, bottomRight];

      if (position.every(isValidPosition)) {
        skewedPositions.push(position);
      }

      [rowIndex, columnIndex] = [nextRowIndex, nextRowColumnIndex];
    });
  });

  console.log(`Skewed Positions: ${skewedPositions}`);

  return skewedPositions;
}

for (const [rowIndex, columnIndexes] of Object.entries(treePositions)) {
  columnIndexes.forEach((columnIndex: number, idx: number) => {
    const root: Position = [Number(rowIndex), Number(columnIndex)];

    const skewedPositions = getSkewedPositions(root);

    squaresCountPartTwo += skewedPositions.length;

    if (idx + 1 === columnIndexes.length) return;

    const nextTreePositions = columnIndexes.slice(idx + 1);

    nextTreePositions.forEach((nextPositionIndex: number) => {
      const square = getSquarePosition({
        root,
        nextPositionIndex,
      });

      if (square.every((position: Position) => isValidPosition(position))) {
        squaresCountPartTwo += 1;
      }
    });
  });
}

console.log(`Part Two: ${squaresCountPartTwo}`);
