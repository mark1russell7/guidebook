import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { BANDWIDTH_LAW, ROOFLINE_LAW, fitAgrees } from "./index.ts";
import type { ModelBundle, SpeedLaw, SpeedRun } from "./index.ts";

/** One decode test of a speed run of a 0.5B model on a CI runner: the run id, the runner and the measured values. */
interface FixtureRow extends SpeedRun {
  readonly run: string;
  readonly device: string;
}

const rows = JSON.parse(readFileSync(new URL("../test/fixtures/speed-runs.json", import.meta.url), "utf8")) as FixtureRow[];

/** This function gives a model bundle with the runs of the rows, without the run id and the runner. */
function bundleOf(runs: readonly FixtureRow[]): ModelBundle {
  return {
    id: "qwen2.5-0.5b",
    title: "Qwen2.5 0.5B Instruct",
    bytes: 491_000_000,
    license: "apache-2.0",
    level: "life",
    source: "models",
    model: { params: 500_000_000, format: "gguf", quantization: "Q4_K_M", context: 4096, memoryBytes: 1_000_000_000, runs: runs.map(({ run: _run, device: _device, ...speed }) => speed) },
  };
}

/** This function gives the count of the tests of one speed run in the interval of a fit on the other runners of that run. */
function heldOutHits(run: string, law: SpeedLaw): { hits: number; tests: number } {
  const inRun = rows.filter((row) => row.run === run);
  let hits = 0;
  for (const device of new Set(inRun.map((row) => row.device))) {
    const model = bundleOf(inRun.filter((row) => row.device !== device));
    for (const row of inRun.filter((row) => row.device === device)) if (fitAgrees(model, row, { law })) hits++;
  }
  return { hits, tests: inRun.length };
}

// The gate: a fit on 5 runners puts the tests of the sixth runner in its interval.
// The interval of about 14 runs has a coverage near 0.87. At that coverage, 11 or fewer hits of 17 has a chance of 1.7 %.
// So 12 hits of 17 is the floor. The two runs give 15 hits each.
describe("the held-out gate of the speed law", () => {
  const runs = [...new Set(rows.map((row) => row.run))];

  it("has 17 decode tests on 6 runners in each speed run", () => {
    for (const run of runs) {
      const inRun = rows.filter((row) => row.run === run);
      expect(inRun).toHaveLength(17);
      expect(new Set(inRun.map((row) => row.device)).size).toBe(6);
    }
  });

  it.each(runs)("puts 12 or more of the 17 held-out tests of run %s in the interval of ROOFLINE_LAW", (run) => {
    const { hits, tests } = heldOutHits(run, ROOFLINE_LAW);
    expect(hits).toBeGreaterThanOrEqual(Math.ceil((12 / 17) * tests));
  });

  it("puts no fewer held-out tests in its interval than BANDWIDTH_LAW", () => {
    const total = (law: SpeedLaw) => runs.reduce((sum, run) => sum + heldOutHits(run, law).hits, 0);
    expect(total(ROOFLINE_LAW)).toBeGreaterThanOrEqual(total(BANDWIDTH_LAW));
  });
});
