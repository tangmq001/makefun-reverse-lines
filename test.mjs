import { execFileSync } from "node:child_process";
import { writeFileSync, readFileSync, mkdirSync, mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const dir = mkdtempSync(join(tmpdir(), "reverse-lines-"));
const file = join(dir, "input.txt");

const cases = [
  ["", ""],
  ["one\n", "one\n"],
  ["one", "one\n"],
  ["a\nb\nc\n", "c\nb\na\n"],
  ["a\nb\nc", "c\nb\na\n"],
  ["\n", "\n"],
  ["a\n\nb\n", "b\n\na\n"],
  ["a\r\nb\r\n", "b\r\na\r\n"],
  ["x\ry\nz\n", "z\nx\ry\n"],
  ["中文\n第二行\n", "第二行\n中文\n"],
  ["\n\n\n", "\n\n\n"],
  ["trailing spaces  \n\ttab\n", "\ttab\ntrailing spaces  \n"],
];

let failed = 0;
for (const [input, expected] of cases) {
  writeFileSync(file, input);
  const got = execFileSync("node", [join(here, "main.ts"), file], {
    encoding: "utf8",
  });
  if (got !== expected) {
    failed++;
    console.error(
      `FAIL input=${JSON.stringify(input)} expected=${JSON.stringify(expected)} got=${JSON.stringify(got)}`,
    );
  }
}

// Also in grader mode: sole .in file in, <id>.out file out.
const inDir = join(dir, "input");
const outDir = join(dir, "output");
mkdirSync(inDir);
mkdirSync(outDir);
writeFileSync(join(inDir, "case1.in"), "a\nb\n");
execFileSync("node", [join(here, "main.ts")], {
  env: { ...process.env, MAKEFUN_INPUT_DIR: inDir, MAKEFUN_OUTPUT_DIR: outDir },
});
const viaGrader = readFileSync(join(outDir, "case1.out"), "utf8");
if (viaGrader !== "b\na\n") {
  failed++;
  console.error(`FAIL grader mode got=${JSON.stringify(viaGrader)}`);
}

console.log(
  failed === 0
    ? `reverse-lines: all ${cases.length + 1} cases passed`
    : `reverse-lines: ${failed} failures`,
);
process.exit(failed === 0 ? 0 : 1);
