import { describe, expect, it } from "vitest";
import { BANDWIDTH_LAW, ROOFLINE_LAW, fitAgrees, fitModels, speedOf } from "./index.ts";
import type { Device, ModelBundle, SpeedRun } from "./index.ts";

// Made-up records only.
const run = (tokensPerSecond: number): SpeedRun => ({ tokensPerSecond, cpu: "A test CPU", threads: 4, bandwidth: 20e9, promptTokens: 512, date: "2026-11-20", tool: "bench 1" });

const model: ModelBundle = {
  id: "small",
  title: "A small model",
  bytes: 1_000_000_000,
  license: "apache-2.0",
  level: "life",
  source: "models",
  model: { params: 1_500_000_000, format: "gguf", quantization: "Q4_K_M", context: 4096, memoryBytes: 1_400_000_000, runs: [10, 11, 12, 10.5, 11.5, 9.5, 12.5].map(run) },
};

const unmeasured: ModelBundle = { ...model, id: "new", model: { ...model.model, runs: [] } };

const devices: Device[] = [
  { id: "desk", title: "A desktop computer", freeBytes: 8e9, bandwidth: 40e9 },
  { id: "phone", title: "A phone", freeBytes: 3e9, bandwidth: 10e9 },
  { id: "old", title: "An old computer", freeBytes: 4e9, bandwidth: 2e9 },
  { id: "tiny", title: "A small board", freeBytes: 1e9, bandwidth: 10e9 },
];

describe("speedOf", () => {
  it("scales the median of the runs and the interval of a new run to the bandwidth of the device", () => {
    const speed = speedOf(model, 40e9);
    expect(speed?.estimate).toBeCloseTo(22, 9);
    // Seven runs at the level 0.95 give the full range of the runs. The range holds a new run with the chance 6/8.
    expect(speed?.low).toBeCloseTo(19, 9);
    expect(speed?.high).toBeCloseTo(25, 9);
    expect(speed?.coverage).toBeCloseTo(6 / 8, 12);
    expect(speed?.runs).toBe(7);
  });

  it("keeps the spread of the runs as the runs grow", () => {
    // 79 runs from 9.5 to 12.5 tokens/s at 20 GB/s. The interval of a new run is x_(2) to x_(78), not a narrow interval of the median.
    const many: ModelBundle = { ...model, model: { ...model.model, runs: Array.from({ length: 79 }, (_, i) => run(9.5 + (3 * i) / 78)) } };
    const speed = speedOf(many, 20e9);
    expect(speed?.low).toBeCloseTo(9.5 + 3 / 78, 9);
    expect(speed?.high).toBeCloseTo(12.5 - 3 / 78, 9);
    expect(speed?.coverage).toBeCloseTo(0.95, 12);
  });

  it("follows the exponent of the law", () => {
    expect(speedOf(model, 40e9, { law: { ...BANDWIDTH_LAW, id: "flat", exponent: 0 } })?.estimate).toBeCloseTo(11, 9);
  });

  it("gives no speed for a model with no run", () => {
    expect(speedOf(unmeasured, 40e9)).toBeUndefined();
  });
});

describe("fitModels", () => {
  it("gives the state of each pair, in the order of the devices and then of the models", () => {
    const fits = fitModels([model, unmeasured], devices);
    expect(fits.map((fit) => `${fit.device} ${fit.model} ${fit.state}`)).toEqual([
      "desk small fits",
      "desk new no-run",
      "phone small fits",
      "phone new no-run",
      "old small slow",
      "old new no-run",
      "tiny small no-memory",
      "tiny new no-memory",
    ]);
    expect(fits[2]?.speed?.estimate).toBeCloseTo(5.5, 9);
    expect(fits[6]?.speed).toBeUndefined();
  });

  it("follows the floor of the options", () => {
    expect(fitModels([model], [devices[1] as Device], { floor: 6 })[0]?.state).toBe("slow");
  });
});

describe("fitAgrees", () => {
  it("passes a run in the interval at its bandwidth, and refuses a run out of it", () => {
    expect(fitAgrees(model, { ...run(22), bandwidth: 40e9 })).toBe(true);
    expect(fitAgrees(model, { ...run(30), bandwidth: 40e9 })).toBe(false);
    expect(fitAgrees(unmeasured, run(11))).toBe(false);
  });
});

describe("ROOFLINE_LAW", () => {
  // Made-up runs on the law min(25 x threads, 1.5 x the bandwidth in GB/s), at 3 counts of threads and 4 bandwidths.
  const roof = (threads: number, bandwidth: number): SpeedRun => ({ ...run(Math.min(25 * threads, 1.5 * (bandwidth / 1e9))), threads, bandwidth });
  const runs = [1, 2, 4].flatMap((threads) => [15e9, 30e9, 60e9, 120e9].map((bandwidth) => roof(threads, bandwidth)));
  const measured: ModelBundle = { ...model, id: "roof", model: { ...model.model, runs } };

  it("gives the smaller of the thread limit and the bandwidth limit", () => {
    expect(speedOf(measured, 100e9, { law: ROOFLINE_LAW, threads: 1 })?.estimate).toBeCloseTo(25, 6);
    expect(speedOf(measured, 20e9, { law: ROOFLINE_LAW, threads: 4 })?.estimate).toBeCloseTo(30, 6);
    const speed = speedOf(measured, 20e9, { law: ROOFLINE_LAW, threads: 4 });
    expect(speed?.high).toBeCloseTo(30, 6);
    expect(speed?.low).toBeCloseTo(30, 6);
  });

  it("needs a count of threads", () => {
    expect(() => speedOf(measured, 20e9, { law: ROOFLINE_LAW })).toThrow(/thread limit/);
  });

  it("takes the threads of each device in fitModels, and of the run in fitAgrees", () => {
    const fits = fitModels([measured], [{ ...(devices[0] as Device), threads: 1 }], { law: ROOFLINE_LAW });
    expect(fits[0]?.speed?.estimate).toBeCloseTo(25, 6);
    expect(fitAgrees(measured, roof(2, 80e9), { law: ROOFLINE_LAW })).toBe(true);
    expect(fitAgrees(measured, { ...roof(2, 80e9), tokensPerSecond: 80 }, { law: ROOFLINE_LAW })).toBe(false);
  });
});
