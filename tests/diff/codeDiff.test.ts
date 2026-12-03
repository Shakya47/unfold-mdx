import { describe, it, expect } from "vitest";
import { codeDiff } from "../../src/diff/codeDiff.js";

describe("codeDiff", () => {
  it("handles identical snapshots", () => {
    const code = "const a = 1;";
    const diff = codeDiff(code, code);
    expect(diff).toEqual([
      { kind: "equal", line: "const a = 1;" }
    ]);
  });

  it("handles empty prev bootstrap", () => {
    const next = "const a = 1;";
    const diff = codeDiff("", next);
    expect(diff).toEqual([
      {
        kind: "added",
        tokens: [
          { kind: "added", text: "const" },
          { kind: "added", text: " " },
          { kind: "added", text: "a" },
          { kind: "added", text: " " },
          { kind: "added", text: "=" },
          { kind: "added", text: " " },
          { kind: "added", text: "1" },
          { kind: "added", text: ";" },
        ],
      }
    ]);
  });

  it("handles line append", () => {
    const prev = "const a = 1;";
    const next = "const a = 1;\nconst b = 2;";
    const diff = codeDiff(prev, next);
    expect(diff).toEqual([
      { kind: "equal", line: "const a = 1;" },
      {
        kind: "added",
        tokens: [
          { kind: "added", text: "const" },
          { kind: "added", text: " " },
          { kind: "added", text: "b" },
          { kind: "added", text: " " },
          { kind: "added", text: "=" },
          { kind: "added", text: " " },
          { kind: "added", text: "2" },
          { kind: "added", text: ";" },
        ],
      }
    ]);
  });

  it("handles in-place token change", () => {
    const prev = "const x = 1;";
    const next = "const y = 1;";
    const diff = codeDiff(prev, next);
    expect(diff).toEqual([
      {
        kind: "changed",
        tokens: [
          { kind: "equal", text: "const" },
          { kind: "equal", text: " " },
          { kind: "added", text: "y" },
          { kind: "equal", text: " " },
          { kind: "equal", text: "=" },
          { kind: "equal", text: " " },
          { kind: "equal", text: "1" },
          { kind: "equal", text: ";" },
        ],
      }
    ]);
  });

  it("handles re-indented code block with ignoreWhitespace: true (default)", () => {
    const prev = "const a = 1;\nconst b = 2;";
    const next = "if (condition) {\n  const a = 1;\n  const b = 2;\n}";
    const diff = codeDiff(prev, next);

    expect(diff).toEqual([
      {
        kind: "added",
        tokens: [
          { kind: "added", text: "if" },
          { kind: "added", text: " " },
          { kind: "added", text: "(" },
          { kind: "added", text: "condition" },
          { kind: "added", text: ")" },
          { kind: "added", text: " " },
          { kind: "added", text: "{" },
        ],
      },
      { kind: "equal", line: "  const a = 1;" },
      { kind: "equal", line: "  const b = 2;" },
      {
        kind: "added",
        tokens: [{ kind: "added", text: "}" }],
      },
    ]);
  });

  it("distinguishes line additions from line modifications when block is re-indented", () => {
    const prev = "lineA;\nlineB;";
    const next = "// header\n  lineA;\n  lineB;";

    const diffTrue = codeDiff(prev, next, { ignoreWhitespace: true });
    // "// header" is recognized as an added line
    expect(diffTrue[0].kind).toBe("added");
    expect(diffTrue[1]).toEqual({ kind: "equal", line: "  lineA;" });
    expect(diffTrue[2]).toEqual({ kind: "equal", line: "  lineB;" });

    const diffFalse = codeDiff(prev, next, { ignoreWhitespace: false });
    // Without ignoreWhitespace, "// header" is misaligned with "lineA;" as a changed line
    expect(diffFalse[0].kind).toBe("changed");
  });

  it("preserves new leading and trailing whitespace, with an opt-in to highlight it", () => {
    const prev = "print('a b')";
    const next = "  print('a b')\t";
    expect(codeDiff(prev, next)).toEqual([{ kind: "equal", line: next }]);
    expect(codeDiff(prev, next, { ignoreWhitespace: false })[0].kind).toBe("changed");
    expect(codeDiff(prev, "print('ab')")[0].kind).toBe("changed");
  });
});
