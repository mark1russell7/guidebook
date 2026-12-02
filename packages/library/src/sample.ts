// The measured speed runs of one small model on the runners of CI, and the model bundle with these runs.

import type { ModelBundle, SpeedRun } from "./model.ts";

/** One decode test of a speed run of CI. It has the facts of a speed run, the id of the run of CI and the name of its runner. */
export interface CiSpeedRun extends SpeedRun {
  /** The id of the run of CI. */
  readonly run: string;
  /** The name of the runner, for example `ubuntu-latest`. */
  readonly device: string;
}

/** The facts that each decode test of the two runs has. A decode test has no prompt, so each test has 0 prompt tokens. */
const RUN_FACTS = { promptTokens: 0, date: "2026-11-29", tool: "llama-bench b12843" } as const;

/**
 * The 34 decode tests of the CI speed runs 46256208618 and 46263170511 of 2026-11-29, with 17 tests on 6 runners in each run.
 * Each test has the tokens per second of Qwen2.5 0.5B Instruct (Q4_K_M) and the bandwidth from the probe of the runner.
 * The held-out gate of the speed law reads these tests.
 */
export const CI_SPEED_RUNS: readonly CiSpeedRun[] = [
  { run: "46256208618", device: "macos-15-intel", cpu: "Intel(R) Core(TM) i7-8700B CPU @ 3.20GHz", threads: 1, tokensPerSecond: 16.95, bandwidth: 16649836821 },
  { run: "46256208618", device: "macos-15-intel", cpu: "Intel(R) Core(TM) i7-8700B CPU @ 3.20GHz", threads: 2, tokensPerSecond: 34.28, bandwidth: 21845518096 },
  { run: "46256208618", device: "macos-15-intel", cpu: "Intel(R) Core(TM) i7-8700B CPU @ 3.20GHz", threads: 4, tokensPerSecond: 51.63, bandwidth: 27687473309 },
  { run: "46256208618", device: "macos-latest", cpu: "Apple M1 (Virtual)", threads: 1, tokensPerSecond: 36.07, bandwidth: 29041003343 },
  { run: "46256208618", device: "macos-latest", cpu: "Apple M1 (Virtual)", threads: 2, tokensPerSecond: 49.97, bandwidth: 39670164866 },
  { run: "46256208618", device: "ubuntu-24.04-arm", cpu: "CPU", threads: 1, tokensPerSecond: 24.04, bandwidth: 46239760409 },
  { run: "46256208618", device: "ubuntu-24.04-arm", cpu: "CPU", threads: 2, tokensPerSecond: 41.65, bandwidth: 75529719089 },
  { run: "46256208618", device: "ubuntu-24.04-arm", cpu: "CPU", threads: 4, tokensPerSecond: 75.05, bandwidth: 125654851404 },
  { run: "46256208618", device: "ubuntu-latest", cpu: "AMD EPYC 9V74 80-Core Processor", threads: 1, tokensPerSecond: 35.1, bandwidth: 34184737935 },
  { run: "46256208618", device: "ubuntu-latest", cpu: "AMD EPYC 9V74 80-Core Processor", threads: 2, tokensPerSecond: 56.98, bandwidth: 51871140919 },
  { run: "46256208618", device: "ubuntu-latest", cpu: "AMD EPYC 9V74 80-Core Processor", threads: 4, tokensPerSecond: 63.64, bandwidth: 53426231750 },
  { run: "46256208618", device: "windows-11-arm", cpu: "Cobalt 100", threads: 1, tokensPerSecond: 25.67, bandwidth: 40103662294 },
  { run: "46256208618", device: "windows-11-arm", cpu: "Cobalt 100", threads: 2, tokensPerSecond: 45.52, bandwidth: 70817640528 },
  { run: "46256208618", device: "windows-11-arm", cpu: "Cobalt 100", threads: 4, tokensPerSecond: 71.72, bandwidth: 119823489330 },
  { run: "46256208618", device: "windows-latest", cpu: "AMD EPYC 9V45 96-Core Processor", threads: 1, tokensPerSecond: 52.25, bandwidth: 57184192828 },
  { run: "46256208618", device: "windows-latest", cpu: "AMD EPYC 9V45 96-Core Processor", threads: 2, tokensPerSecond: 59.03, bandwidth: 60664421437 },
  { run: "46256208618", device: "windows-latest", cpu: "AMD EPYC 9V45 96-Core Processor", threads: 4, tokensPerSecond: 69.13, bandwidth: 59843779804 },
  { run: "46263170511", device: "macos-15-intel", cpu: "Intel(R) Core(TM) i7-8700B CPU @ 3.20GHz", threads: 1, tokensPerSecond: 16.6, bandwidth: 14615734097 },
  { run: "46263170511", device: "macos-15-intel", cpu: "Intel(R) Core(TM) i7-8700B CPU @ 3.20GHz", threads: 2, tokensPerSecond: 35.66, bandwidth: 21198518803 },
  { run: "46263170511", device: "macos-15-intel", cpu: "Intel(R) Core(TM) i7-8700B CPU @ 3.20GHz", threads: 4, tokensPerSecond: 49.69, bandwidth: 24915557020 },
  { run: "46263170511", device: "macos-latest", cpu: "Apple M1 (Virtual)", threads: 1, tokensPerSecond: 39.65, bandwidth: 28719746176 },
  { run: "46263170511", device: "macos-latest", cpu: "Apple M1 (Virtual)", threads: 2, tokensPerSecond: 61.68, bandwidth: 38672724393 },
  { run: "46263170511", device: "ubuntu-24.04-arm", cpu: "CPU", threads: 1, tokensPerSecond: 24.59, bandwidth: 56075187673 },
  { run: "46263170511", device: "ubuntu-24.04-arm", cpu: "CPU", threads: 2, tokensPerSecond: 43.99, bandwidth: 77291872687 },
  { run: "46263170511", device: "ubuntu-24.04-arm", cpu: "CPU", threads: 4, tokensPerSecond: 78.9, bandwidth: 132597387918 },
  { run: "46263170511", device: "ubuntu-latest", cpu: "AMD EPYC 7763 64-Core Processor", threads: 1, tokensPerSecond: 27.31, bandwidth: 39325528207 },
  { run: "46263170511", device: "ubuntu-latest", cpu: "AMD EPYC 7763 64-Core Processor", threads: 2, tokensPerSecond: 46.97, bandwidth: 48839669961 },
  { run: "46263170511", device: "ubuntu-latest", cpu: "AMD EPYC 7763 64-Core Processor", threads: 4, tokensPerSecond: 57.55, bandwidth: 45543590349 },
  { run: "46263170511", device: "windows-11-arm", cpu: "Cobalt 100", threads: 1, tokensPerSecond: 25.9, bandwidth: 35141568468 },
  { run: "46263170511", device: "windows-11-arm", cpu: "Cobalt 100", threads: 2, tokensPerSecond: 46.31, bandwidth: 68178303618 },
  { run: "46263170511", device: "windows-11-arm", cpu: "Cobalt 100", threads: 4, tokensPerSecond: 68.5, bandwidth: 124353202585 },
  { run: "46263170511", device: "windows-latest", cpu: "AMD EPYC 7763 64-Core Processor", threads: 1, tokensPerSecond: 28.13, bandwidth: 41165004033 },
  { run: "46263170511", device: "windows-latest", cpu: "AMD EPYC 7763 64-Core Processor", threads: 2, tokensPerSecond: 46.5, bandwidth: 45018835566 },
  { run: "46263170511", device: "windows-latest", cpu: "AMD EPYC 7763 64-Core Processor", threads: 4, tokensPerSecond: 57.12, bandwidth: 44520662754 },
].map((row) => ({ ...row, ...RUN_FACTS }));

/**
 * The model bundle of the speed runs: Qwen2.5 0.5B Instruct, quantized to Q4_K_M, with the Apache-2.0 license.
 * The memory of 1 GB is the bound of the gate of the speed law, not a measured value.
 * The runs are the decode tests of `CI_SPEED_RUNS`, without the id of the run and the name of the runner.
 */
export const SAMPLE_MODEL: ModelBundle = {
  id: "qwen2.5-0.5b",
  title: "Qwen2.5 0.5B Instruct",
  bytes: 491_400_032,
  license: "apache-2.0",
  level: "life",
  source: "models",
  model: {
    params: 494_000_000,
    format: "gguf",
    quantization: "Q4_K_M",
    context: 4096,
    memoryBytes: 1_000_000_000,
    runs: CI_SPEED_RUNS.map(({ run: _run, device: _device, ...speed }) => speed),
  },
};
