import { readFileSync, readdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";

// Grader mode (no argument): read the only .in file in the input
// directory and write <id>.out in the output directory.
// Local mode (file path argument): write the result to stdout.
const argPath = process.argv[2];
let data;
let outputPath = null;
if (argPath) {
  data = readFileSync(argPath);
} else {
  const inputDir = process.env.MAKEFUN_INPUT_DIR || "/input";
  const outputDir = process.env.MAKEFUN_OUTPUT_DIR || "/output";
  const inputName = readdirSync(inputDir)
    .filter((name) => name.endsWith(".in"))
    .sort()[0];
  data = readFileSync(join(inputDir, inputName));
  outputPath = join(outputDir, inputName.replace(/\.in$/, ".out"));
}

// Work on raw bytes so every character (including carriage returns and
// any non-ASCII bytes) is preserved exactly.
let result;
if (data.length === 0) {
  result = Buffer.alloc(0);
} else {
  // Split into lines on \n. A trailing \n terminates the last line
  // rather than starting a new empty one.
  const lines = [];
  let start = 0;
  for (let i = 0; i < data.length; i++) {
    if (data[i] === 0x0a) {
      lines.push(data.subarray(start, i));
      start = i + 1;
    }
  }
  if (start < data.length) {
    lines.push(data.subarray(start));
  }
  lines.reverse();
  const newline = Buffer.from("\n");
  const parts = [];
  for (const line of lines) {
    parts.push(line, newline);
  }
  result = Buffer.concat(parts);
}

if (outputPath) {
  writeFileSync(outputPath, result);
} else {
  process.stdout.write(result);
}
