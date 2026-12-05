import { readdirSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import {
  declaredProperties,
  lintOffTokenCss,
  lintUnknownProperties,
  OFF_TOKEN_RULE,
  UNKNOWN_PROPERTY_RULE,
} from "../tests/lint/designCss.ts";

const root = resolve(process.argv.slice(2).find((argument) => !argument.startsWith("--")) ?? ".");
const read = (dir: string, extensions: readonly string[]) =>
  readdirSync(resolve(root, dir), { recursive: true, encoding: "utf8" })
    .filter((file) => extensions.some((extension) => file.endsWith(extension)))
    .filter((file) => !file.endsWith(".d.ts") && !file.includes("node_modules"))
    .map((file) => ({ file: `${dir}/${file}`, text: readFileSync(resolve(root, dir, file), "utf8") }));

const renderer = read("src/renderer", [".css", ".ts", ".tsx"]);
const declaring = [
  ...renderer,
  ...read("src/shared", [".ts"]),
  ...read(".claude/skills/infinitary-design/tokens", [".css"]),
];
const declared = declaredProperties(declaring.map((source) => source.text));
const unknown = lintUnknownProperties(renderer, declared);
const offToken = lintOffTokenCss(renderer.filter((source) => source.file.endsWith(".css")));

for (const diagnostic of unknown)
  console.error(`${diagnostic.file}:${diagnostic.line}:${diagnostic.column} ${UNKNOWN_PROPERTY_RULE}: ${diagnostic.message}`);
if (process.argv.includes("--list"))
  for (const diagnostic of offToken)
    console.warn(`${diagnostic.file}:${diagnostic.line}:${diagnostic.column} ${OFF_TOKEN_RULE}: ${diagnostic.message}`);
console.log(`${UNKNOWN_PROPERTY_RULE}: ${unknown.length} error(s), ${renderer.length} files checked`);
console.log(`${OFF_TOKEN_RULE}: ${offToken.length} warning(s) in ${renderer.filter((source) => source.file.endsWith(".css")).length} stylesheets (--list shows them)`);
if (unknown.length) process.exitCode = 1;
