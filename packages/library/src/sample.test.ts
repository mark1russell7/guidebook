import { describe, expect, it } from "vitest";
import { CI_SPEED_RUNS, SAMPLE_MODEL, checkModels, fitModels } from "./index.ts";

describe("the speed runs of CI and the sample model", () => {
  it("has 34 decode tests with no prompt, from two runs of CI", () => {
    expect(CI_SPEED_RUNS).toHaveLength(34);
    expect(new Set(CI_SPEED_RUNS.map((row) => row.run))).toEqual(new Set(["46256208618", "46263170511"]));
    for (const row of CI_SPEED_RUNS) expect(row).toMatchObject({ promptTokens: 0, date: "2026-11-29", tool: "llama-bench b12843" });
  });

  it("gives a model bundle with no finding of the check, and with each run of CI", () => {
    expect(checkModels([SAMPLE_MODEL], { at: "2026-12-01" })).toEqual([]);
    expect(SAMPLE_MODEL.model.runs).toHaveLength(CI_SPEED_RUNS.length);
    expect(SAMPLE_MODEL.model.runs[0]).not.toHaveProperty("run");
    expect(SAMPLE_MODEL.model.runs[0]).not.toHaveProperty("device");
  });

  it("gives a fit of a device with the bandwidth of a run", () => {
    const [run] = CI_SPEED_RUNS;
    if (run === undefined) throw new Error("The speed runs are empty.");
    const fits = fitModels([SAMPLE_MODEL], [{ id: "runner", title: "A runner of CI", freeBytes: 8e9, bandwidth: run.bandwidth, threads: run.threads }]);
    expect(fits.map((fit) => fit.state)).toEqual(["fits"]);
  });
});
