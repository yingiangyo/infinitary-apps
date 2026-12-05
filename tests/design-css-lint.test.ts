import { describe, expect, it } from "vitest";
import { declaredProperties, lintOffTokenCss, lintUnknownProperties } from "./lint/designCss.ts";

describe("lintUnknownProperties", () => {
  const declared = declaredProperties([
    ":root { --space-2: 8px; }",
    'const style = { "--prompt-rise": "0px" };',
    "var(--space-9)",
  ]);

  it("knows a property a stylesheet or a script declares, and never one only used", () => {
    expect(declared.has("--space-2")).toBe(true);
    expect(declared.has("--prompt-rise")).toBe(true);
    expect(declared.has("--space-9")).toBe(false);
  });

  it("names the var() of a property nothing declares, with its line", () => {
    const found = lintUnknownProperties(
      [
        {
          file: "a.css",
          text: ".a {\n  gap: var(--space-2);\n  border-radius: var(--radius-sm);\n}",
        },
        { file: "b.tsx", text: 'const x = { padding: "var(--space-2)" };' },
      ],
      declared,
    );
    expect(found).toEqual([
      expect.objectContaining({
        file: "a.css",
        line: 3,
        message: expect.stringContaining("--radius-sm"),
      }),
    ]);
  });

  it("reads past a commented-out var()", () => {
    expect(
      lintUnknownProperties(
        [{ file: "a.css", text: "/* var(--gone) */ .a { gap: 0; }" }],
        declared,
      ),
    ).toEqual([]);
  });
});

describe("lintOffTokenCss", () => {
  const lint = (text: string) => lintOffTokenCss([{ file: "a.css", text }]).map((d) => d.message);

  it("flags a raw spacing pixel, weight, z-index, line height and shadow", () => {
    expect(lint(".a { padding: 10px var(--space-2); }")).toEqual([
      expect.stringContaining("--space-*"),
    ]);
    expect(lint(".a { font-weight: 500; }")).toEqual([expect.stringContaining("--weight-*")]);
    expect(lint(".a { z-index: 40; }")).toEqual([expect.stringContaining("--z-*")]);
    expect(lint(".a { line-height: 1.4; }")).toEqual([expect.stringContaining("--leading-*")]);
    expect(lint(".a { box-shadow: 0 1px 3px #000; }")).toEqual([
      expect.stringContaining("--shadow-*"),
    ]);
  });

  it("leaves tokens, hairlines, zero and a custom property's own value alone", () => {
    expect(
      lint(
        ".a { padding: var(--space-2) 0; gap: 2px; margin: 0; font-weight: var(--weight-medium); z-index: var(--z-raised); --x: 12px; border: 1px solid var(--line-1); }",
      ),
    ).toEqual([]);
  });
});
