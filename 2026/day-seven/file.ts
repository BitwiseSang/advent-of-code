import type { BunFile } from "bun";

const filePath: string = `${import.meta.dir}/input`;

const inputFile: BunFile = Bun.file(filePath);

const inputFileText = await inputFile.text();

export type Locations = string[];

const locationsArray: Locations = inputFileText
  .trim()
  .split(`\n`)
  .filter(Boolean);

export default locationsArray;
