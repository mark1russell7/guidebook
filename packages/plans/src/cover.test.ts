import { describe, expect, it } from "vitest";
import { checkCover, checkCoverLimits, coverGrid, lensCounts, type Lens } from "./cover.ts";
import { checkCoverage, stepsLens } from "./coverage.ts";
import type { Step } from "./steps.ts";

// A lens with no topic: a key is covered in a phase when the key holds the letter of the phase.
const letters: Lens = { id: "letters", cover: (key, phase) => (key.includes(phase) ? [`${key}:${phase}`] : []) };

// A lens of the shape of a stack: the backups of each part, and the phases that each backup lasts.
const backups: Record<string, readonly { id: string; lasts: readonly string[] }[]> = {
  grid: [{ id: "battery", lasts: ["a"] }],
  water: [],
};
const backup: Lens = {
  id: "backup",
  applies: (key) => key in backups,
  cover: (key, phase) => (backups[key] ?? []).filter((item) => item.lasts.includes(phase)).map((item) => item.id),
};

describe("the cover grid", () => {
  it("gives each cell that a lens examines, in the order of the keys, the phases and the lenses", () => {
    const cells = coverGrid({ keys: ["ab", "grid"], phases: ["a", "b"], lenses: [letters, backup] });
    expect(cells.map((cell) => [cell.key, cell.phase, cell.lens, cell.by])).toEqual([
      ["ab", "a", "letters", ["ab:a"]],
      ["ab", "b", "letters", ["ab:b"]],
      ["grid", "a", "letters", []],
      ["grid", "a", "backup", ["battery"]],
      ["grid", "b", "letters", []],
      ["grid", "b", "backup", []],
    ]);
  });

  it("gives a mark only to a cell with no cover", () => {
    const marks = [
      { key: "grid", phase: "b", lens: "backup", why: "No backup lasts that long." },
      { key: "grid", phase: "a", lens: "backup", why: "This mark is not used." },
    ];
    const cells = coverGrid({ keys: ["grid"], phases: ["a", "b"], lenses: [backup], marks });
    expect(cells.map((cell) => cell.mark?.why)).toEqual([undefined, "No backup lasts that long."]);
  });

  it("refuses two lenses with the same id", () => {
    expect(() => coverGrid({ keys: ["a"], phases: ["a"], lenses: [letters, letters] })).toThrow('Two lenses have the id "letters".');
    expect(checkCover({ keys: ["a"], phases: ["a"], lenses: [letters, letters] }).findings.map((finding) => finding.code)).toEqual(["duplicate-lens"]);
  });

  it("counts the cells, the covered cells and the gaps of each lens", () => {
    const cells = coverGrid({ keys: ["ab", "grid", "water"], phases: ["a", "b"], lenses: [letters, backup] });
    expect(lensCounts(cells, ["letters", "backup", "other"])).toEqual([
      { lens: "letters", cells: 6, covered: 3, gaps: 3 },
      { lens: "backup", cells: 4, covered: 1, gaps: 3 },
      { lens: "other", cells: 0, covered: 0, gaps: 0 },
    ]);
  });
});

describe("the cover gate", () => {
  it("gives an error for each cell with no cover, and the reason of a mark, which does not pass", () => {
    const marks = [{ key: "water", phase: "a", lens: "backup", why: "The well has no pump." }];
    const result = checkCover({ keys: ["grid", "water"], phases: ["a"], lenses: [backup], marks });
    expect(result.ok).toBe(false);
    expect(result.findings).toEqual([
      {
        level: "error",
        code: "marked-gap",
        record: "cell",
        id: "water/a/backup",
        message: 'The cell "water" in phase "a" has no cover in the lens "backup". The mark gives the reason: The well has no pump.',
      },
    ]);
    expect(checkCover({ keys: ["ab"], phases: ["a", "b"], lenses: [letters] }).ok).toBe(true);
  });

  it("holds a limit on the gaps of each lens, and ignores a lens with no limit", () => {
    const cells = coverGrid({ keys: ["ab", "grid", "water"], phases: ["a", "b"], lenses: [letters, backup] });
    expect(checkCoverLimits(cells, { letters: 3, backup: 3 }).ok).toBe(true);
    const over = checkCoverLimits(cells, { backup: 2 });
    expect(over.findings.map((finding) => [finding.code, finding.id, finding.message])).toEqual([["over-limit", "backup", 'The lens "backup" has 3 gaps, and its limit is 2.']]);
  });
});

describe("the lens of the steps", () => {
  const step = (id: string, on: string, phase: string): Step<string> => ({ id, on, phase, needs: [], do: "Do it.", order: 1, sources: [] });
  const steps = [step("s1", "fire", "P0"), step("s2", "fire", "P1"), step("s3", "flood", "P0")];

  it("finds the same gaps as the coverage gate", () => {
    const phases = ["P0", "P1"];
    const keys = ["fire", "flood"];
    const cover = checkCover({ keys, phases, lenses: [stepsLens(steps)] }).findings.map((finding) => finding.id);
    const coverage = checkCoverage(steps, { on: keys, phases }).findings.map((finding) => `${finding.id}/steps`);
    expect(cover).toEqual(coverage);
    expect(cover).toEqual(["flood/P1/steps"]);
  });
});
