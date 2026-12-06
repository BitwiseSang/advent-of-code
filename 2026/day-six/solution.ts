import { getTokenAtPosition } from "typescript/unstable/ast";
import Vertex from "../shared/Vertex.ts";
import input from "./file.ts";

type VertexType = {
  [value: number]: Vertex[];
};

// Type refers to the number of edges a vertex has.
// This is what determines what type a vertex is.
let verticesTypes: VertexType = {};

const usedVertices = new Set<Vertex>();

const coordinates: { [id: number]: [number, number] } = {};

/*
 * PART ONE
 *
 * Attempt 1:
 *
 * My first attempt involved creating a graph where each vertex is connected to
 * one ore more vertices as described by the connection string.
 *
 * Then I took the vertex with the most connections. This approach worked well
 * for the test case but failed miserably for the puzzle input. It generate a
 * number that's bigger than what was expected.
 *
 * Attempt 2:
 *
 * Re-reading the problem statement revealed something else which is that the nodes are represented withing a large SQUARE grid.
 *
 * So here's my new approach:
 *  - Compute the graph.
 *  - Find the number of vertices (n).
 *  - Find the size of the square by taking the square root of the number of
 *  vertices, i.e. Sqrt(n).
 *  - Disqualify nodes starting from the outside going inwards using the number
 *  of connections on each vertex.
 *
 *  For example:
 *      7-8
        6-9,8
        1-4,6
        5-7,6,2
        9-2,4
        3-1
        8-3
    Gives us this grid:
        4--9--2
        |  |  |
        1--6--5
        |  |  |
        3--8--7
 * We can see that all corner edges have 3 2 connected edges, all middle
 * vertices have 3 connected edges and the center node has 4 connected edges
 *
 * There is a problem though, the example above shows a simple grid, but for a
 * complex grid, we can have multiple vertices with 4 edges.
 *
 * This is where the conditions for the grid make sense:
 *  - The vertices only connect orthogonally, i.e. perpendicularly, thus we can never have any diagonal connections. Meaning that:
 *      - All corner vertices will always have 2 edges, all outer middle vertices will always have 3 edges and all inner vertices will always have 4 edges.
 *
 *  The starting point should be the corners.
 *      - From one corner vertex, we find all other edge points that are connected
 *      to corner node and have 3 edges.
 *      - Then from the edge point, we find all other vertices that are connected to that edge point and have a type of 3, i.e. have 3 adjacent vertices.
 *      - While we're doing this, we make sure to keep track of all the nodes we
 *      have already used. At the end, we should end up with a node with only
 *      two edges, and that should wrap up that edge
 *
 *  By following this approach, we build the grid layer by layer instead of
 *  trying to build it at one go.
 *
 *  Each layer will be a row in a grid. To find the center, we need to use the
 *  formula:
 *      centerIndex = Math.floor(gridSize / 2)
 *      grid[centerIndex][centerIndex]
 *
 */

function generateGrid(vertices: Set<Vertex>) {
  const gridSize: number = Math.sqrt(vertices.size);
  const grid: Vertex[][] = [];

  const startingVertex: Vertex = verticesTypes[2]![0]!;

  for (let i = 0; i < gridSize; i++) {
    grid[i] = [];

    let lastVertex: Vertex | null = null;

    for (let j = 0; j < gridSize; j++) {
      let currentVertex: Vertex;
      const isLastElement: boolean = j === gridSize - 1;

      // If it's the first row
      if (i === 0) {
        if (lastVertex) {
          // If it's the last column on the first row, we need to find another
          // corner vertex
          const possibleVertices: Vertex[] = Array.from(
            lastVertex.adjacentVertices,
          ).filter((vertex: Vertex) => !usedVertices.has(vertex))!;

          if (isLastElement) {
            currentVertex = possibleVertices.find(
              (vertex: Vertex) => vertex.adjacentVertices.size === 2,
            )!;

            // If its the middle columns in the row
          } else {
            currentVertex = possibleVertices.find(
              (vertex: Vertex) => vertex.adjacentVertices.size === 3,
            )!;
          }

          // If it's the first position on the first row, we use any of the
          // corner vertices to kick things off
        } else {
          currentVertex = startingVertex;
        }

        // If it's the last row
      } else if (i === gridSize - 1) {
        const vertexUp: Vertex = grid[i - 1]![j]!;

        if (lastVertex) {
          const possibleVertices: Vertex[] = Array.from(
            lastVertex.adjacentVertices,
          ).filter(
            (vertex: Vertex) =>
              !usedVertices.has(vertex) &&
              vertexUp.adjacentVertices.has(vertex),
          )!;

          if (isLastElement) {
            currentVertex = possibleVertices.find(
              (vertex) => vertex.adjacentVertices.size === 2,
            )!;
          } else {
            currentVertex = possibleVertices.find(
              (vertex: Vertex) => vertex.adjacentVertices.size === 3,
            )!;
          }
        } else {
          currentVertex = Array.from(vertexUp.adjacentVertices)
            .filter((vertex: Vertex) => !usedVertices.has(vertex))!
            .find((vertex: Vertex) => vertex.adjacentVertices.size === 2)!;
        }

        // If it's the middle vertices
      } else {
        const vertexUp: Vertex = grid[i - 1]![j]!;

        if (lastVertex) {
          const possibleVertices: Vertex[] = Array.from(
            lastVertex.adjacentVertices,
          ).filter(
            (vertex: Vertex) =>
              !usedVertices.has(vertex) &&
              vertexUp.adjacentVertices.has(vertex),
          )!;

          if (isLastElement) {
            currentVertex = possibleVertices.find(
              (vertex: Vertex) => vertex.adjacentVertices.size === 3,
            )!;
          } else {
            currentVertex = possibleVertices.find(
              (vertex: Vertex) => vertex.adjacentVertices.size === 4,
            )!;
          }
        } else {
          currentVertex = Array.from(vertexUp.adjacentVertices)
            .filter((vertex: Vertex) => !usedVertices.has(vertex))!
            .find((vertex: Vertex) => vertex.adjacentVertices.size === 3)!;
        }
      }

      // Now that we have the currentVertexent vertex, we can use it.
      // We need to set the previous Vertex to this vertex unless isLastElement
      grid[i]![j] = currentVertex;
      lastVertex = currentVertex;
      usedVertices.add(currentVertex);

      if (currentVertex) coordinates[currentVertex.value] = [i, j];
    }
  }

  return grid;
}

export function partOne(connectionsArray: string[]): {
  middleVertex: number;
  grid: Vertex[][];
} {
  const vertices = new Set<Vertex>();

  connectionsArray.forEach((connection: string) => {
    const [source, destination] = connection.split("-");
    const vertexValue: number = Number(source);

    const existingVertex: Vertex | undefined = vertices
      .values()
      .find((vertex) => vertex.value === vertexValue);

    const vertex: Vertex = existingVertex
      ? existingVertex
      : new Vertex(vertexValue);

    vertices.add(vertex);

    const adjacentVerticesValues = destination?.split(",").map(Number);
    adjacentVerticesValues?.forEach((adjacentVertexValue) => {
      const existingVertex: Vertex | undefined = vertices
        .values()
        .find((vertex) => vertex.value === adjacentVertexValue);

      const adjacentVertex: Vertex = existingVertex
        ? existingVertex
        : new Vertex(adjacentVertexValue);

      vertex.addAdjacentVertex(adjacentVertex);

      vertices.add(adjacentVertex);
    });
  });

  vertices.values().forEach((vertex: Vertex) => {
    const value: number = vertex.adjacentVertices.size;

    if (verticesTypes[value] === undefined) {
      verticesTypes[value] = [];
    }

    verticesTypes[value].push(vertex);
  });

  const grid: Vertex[][] = generateGrid(vertices);

  // PRINT GRID TO TERMINAL

  grid.forEach((row: Vertex[], rowIndex: number) => {
    const values: number[] = [];

    row.forEach((vertex: Vertex) => values.push(vertex.value));

    console.log(values.join(" - "));

    if (rowIndex !== grid.length - 1) {
      let str: string = "";

      for (let i = 0; i < row.length; i++) {
        if (i === row.length - 1) {
          str += "|";
        } else {
          str += "|   ";
        }
      }

      console.log(str);
    }
  });

  const gridSize: number = Math.sqrt(vertices.size);
  const centerIndex: number = Math.floor(gridSize / 2);

  const middleVertex = grid[centerIndex]![centerIndex]!.value;

  return { grid, middleVertex };
}

// console.log(`Part One: ${partOne(input)}`);

// Cleanup to prevent tests and function calls from colliding
verticesTypes = {};

/*
 * PART TWO
 *
 * Part two involves changing the orientation of the grid we obtained from Part
 * One.
 *
 * Here are the conditions:
 *  1. The light with ID 1 goes at coordinates 47,30.
 *  2. The light with ID 2 goes at coordinates 29,59.
 *  3. The light with ID 3 goes at coordinates 56,35.
 *
 * Here's what I'm thinking. Since the grid is a square, we just need to find
 * out the translation between where the elements in our grid are, to the new
 * coordinates by assuming that (row, column) indexes are the same as (x, y)
 *
 * Here's the procedure:
 *  - Find the row and column indexes of vertices with id of 1, 2, and 3.
 *  - Apply the transformation on each, noting the change: dy/dx.
 *  - Apply the same transformation to the vertex with value of `2026`
 *
 */

function computeGradient(preImage: [number, number], image: [number, number]) {
  const [preX, preY] = preImage;
  const [x, y] = image;

  const gradient = (y - preY) / (x - y);

  return gradient;
}

export function partTwo(connectionsArray: string[]) {
  const { grid } = partOne(connectionsArray);

  const aPreImage: [number, number] = coordinates[1]!;
  const bPreImage: [number, number] = coordinates[2]!;
  const cPreImage: [number, number] = coordinates[3]!;

  const aImage: [number, number] = [11, 20];
  const bImage: [number, number] = [10, 22];
  const cImage: [number, number] = [12, 20];

  const aGrad = computeGradient(aPreImage, aImage);
  const bGrad = computeGradient(bPreImage, bImage);
  const cGrad = computeGradient(cPreImage, cImage);

  console.log(`${aPreImage} -> ${aImage} = ${aGrad}`);
  console.log(`${bPreImage} -> ${bImage} = ${bGrad}`);
  console.log(`${cPreImage} -> ${cImage} = ${cGrad}`);

  console.log();
}
