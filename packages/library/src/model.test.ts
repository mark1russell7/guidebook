import { describe, expect, it } from "vitest";
import type { Source } from "@mark1russell7/guidebook";
import { checkCatalog, checkModels, isModelBundle } from "./index.ts";
import type { Bundle, ModelBundle, SpeedRun } from "./index.ts";

// Made-up records only.
const sources: Source[] = [{ id: "models", title: "A model hub", url: "https://example.org/models", license: "apache-2.0", checked: "2026-11-01" }];

const run: SpeedRun = { tokensPerSecond: 12.5, promptTokensPerSecond: 80, cpu: "A test CPU", threads: 4, bandwidth: 20e9, promptTokens: 512, date: "2026-11-20", tool: "bench 1" };

const small: ModelBundle = {
  id: "small",
  title: "A small model",
  bytes: 1_000_000_000,
  license: "apache-2.0",
  level: "life",
  source: "models",
  model: { params: 1_500_000_000, format: "gguf", quantization: "Q4_K_M", context: 4096, memoryBytes: 1_400_000_000, runs: [run] },
};

describe("isModelBundle", () => {
  it("tells a model bundle from a bundle", () => {
    const plain: Bundle = { id: "wiki", title: "A wiki", bytes: 10, license: "cc-by-sa-4.0", level: "life", source: "wiki" };
    expect(isModelBundle(small)).toBe(true);
    expect(isModelBundle(plain)).toBe(false);
  });
});

describe("checkModels", () => {
  it("passes a good model bundle, and the catalog gate passes its Apache 2.0 license", () => {
    expect(checkModels([small], { at: "2026-11-28" })).toEqual([]);
    expect(checkCatalog([small], { sources })).toEqual([]);
  });

  it("passes an MIT model", () => {
    expect(checkCatalog([{ ...small, license: "mit" }])).toEqual([]);
  });

  it("finds bad counts, an unknown format, no quantization and a bad memory", () => {
    const bad: ModelBundle = { ...small, model: { ...small.model, params: 1.5, format: "onnx" as never, quantization: " ", context: 0, memoryBytes: -1 } };
    expect(checkModels([bad]).map((finding) => finding.code)).toEqual(["bad-params", "bad-format", "bad-quantization", "bad-context", "bad-memory"]);
  });

  it("finds a memory that is less than the file", () => {
    const bad: ModelBundle = { ...small, model: { ...small.model, memoryBytes: 900_000_000 } };
    expect(checkModels([bad]).map((finding) => finding.code)).toEqual(["memory-below-file"]);
  });

  it("finds a bad run, a bad date and a run after the date of the check", () => {
    const runs: SpeedRun[] = [{ ...run, tokensPerSecond: 0 }, { ...run, threads: 2.5 }, { ...run, cpu: "" }, { ...run, date: "2026-13-01" }, { ...run, date: "2026-12-01" }];
    const findings = checkModels([{ ...small, model: { ...small.model, runs } }], { at: "2026-11-28" });
    expect(findings.map((finding) => finding.code)).toEqual(["bad-run", "bad-run", "bad-run", "bad-date", "run-in-future"]);
    expect(findings[0]?.message).toContain("a speed that is not more than 0");
    expect(findings.every((finding) => finding.record === "model" && finding.id === "small")).toBe(true);
  });

  it("accepts a decode test with 0 prompt tokens, and finds a count that is not a whole number of 0 or more", () => {
    const runs: SpeedRun[] = [{ ...run, promptTokens: 0 }, { ...run, promptTokens: -1 }, { ...run, promptTokens: 2.5 }];
    const findings = checkModels([{ ...small, model: { ...small.model, runs } }]);
    expect(findings.map((finding) => finding.message)).toEqual([
      'The run 1 of the model "small" has a count of prompt tokens that is not a whole number of 0 or more.',
      'The run 2 of the model "small" has a count of prompt tokens that is not a whole number of 0 or more.',
    ]);
  });

  it("refuses a date of the check that is not a date", () => {
    expect(() => checkModels([small], { at: "soon" })).toThrow(RangeError);
  });
});
