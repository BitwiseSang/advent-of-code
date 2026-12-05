import type { BunFile } from "bun";

const filePath: string = `${import.meta.dir}/input`;

const inputFile: BunFile = Bun.file(filePath);

const inputFileText = await inputFile.text();

export type Buttons = string;

const buttons: Buttons = inputFileText.trim();

export default buttons;
