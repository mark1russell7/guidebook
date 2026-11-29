// The fit query: the model bundles that run on each device, with the expected speed as an interval.
// The devices are input data of the caller. The add-on names no household and no place.

import { fitRoofline, median, predictionInterval, rooflineAt } from "@mark1russell7/rigor-statistics";
import type { ModelBundle, SpeedRun } from "./model.ts";

/** A device that can run a model: a computer, a phone or a tablet. */
export interface Device {
  readonly id: string;
  readonly title: string;
  /** The memory that one app can use, in bytes. */
  readonly freeBytes: number;
  /** The measured memory bandwidth of the device, in bytes per second. */
  readonly bandwidth: number;
  /** The count of threads that a run of the model uses on the device. A law with a thread limit needs it. */
  readonly threads?: number;
}

/**
 * The law of the speed of the answer of a model on a device: speed = efficiency × bandwidth^exponent.
 * Each token of the answer reads all the weights one time, so the speed of a small model on a CPU follows the memory bandwidth.
 * The law is data, so a measured run on a new device can examine it with `fitAgrees`.
 */
export interface SpeedLaw {
  readonly id: string;
  /** The exponent of the bandwidth. The law of the bandwidth has the exponent 1. */
  readonly exponent: number;
  /**
   * When true, the speed is the smaller of k × threads and efficiency × bandwidth^exponent.
   * The query fits k and the efficiency to the runs of each model with `fitRoofline` of `rigor-statistics`.
   */
  readonly threadLimit?: boolean;
  /** The reason for the law, with its source. */
  readonly note: string;
}

/** The law of the bandwidth: the speed of the answer is proportional to the memory bandwidth of the device. */
export const BANDWIDTH_LAW: SpeedLaw = {
  id: "decode-bandwidth",
  exponent: 1,
  note: "The decode of each token reads all the weights from memory one time. On a CPU, the memory bandwidth limits the speed of a model that is too large for the caches.",
};

/**
 * The law of the roofline: the speed is the smaller of a limit for each thread and the law of the bandwidth.
 * On 6 kinds of CI runner, this law has a held-out miss of x1.22 to x1.32. The law of the bandwidth has x1.47 to x1.57.
 */
export const ROOFLINE_LAW: SpeedLaw = {
  id: "decode-roofline",
  exponent: 1,
  threadLimit: true,
  note: "Each thread decodes at a limit rate, and the memory bandwidth limits all the threads together. The speed is the smaller of the two limits.",
};

/** The states of a pair of a model and a device. */
export const FIT_STATES = ["fits", "slow", "no-memory", "no-run"] as const;

/**
 * A state of a pair of a model and a device.
 * `fits`: the model fits in the memory, and the expected speed is the floor or more.
 * `slow`: the model fits, but the estimate of the speed is less than the floor.
 * `no-memory`: the model needs more memory than the device gives to one app.
 * `no-run`: the model fits, but it has no measured run, so the query gives no speed.
 */
export type FitState = (typeof FIT_STATES)[number];

/** The expected speed of the answer on one device, in tokens per second. */
export interface SpeedEstimate {
  /** The median of the speeds of the runs, scaled to the bandwidth of the device. */
  readonly estimate: number;
  readonly low: number;
  readonly high: number;
  /**
   * The chance that the interval holds the speed of one new run at this bandwidth.
   * At the level 0.95, a model with fewer than 39 runs gets the full range of its runs, and a coverage less than the level.
   */
  readonly coverage: number;
  /** The count of the runs. */
  readonly runs: number;
}

/** One pair of a model and a device, with its state and its expected speed. */
export interface Fit {
  readonly device: string;
  readonly model: string;
  readonly state: FitState;
  /** The expected speed, for each state other than `no-memory` and `no-run`. */
  readonly speed?: SpeedEstimate;
}

/** The options of the fit query. */
export interface FitOptions {
  /** The law of the speed. The default is `BANDWIDTH_LAW`. */
  readonly law?: SpeedLaw;
  /** The level of the interval. The default is 0.95. */
  readonly level?: number;
  /** The smallest useful speed, in tokens per second. The default is 2, approximately 100 words in one minute. */
  readonly floor?: number;
  /** The count of threads of the run on the device. A law with a thread limit needs it. `fitModels` takes it from each device. */
  readonly threads?: number;
}

/** This function gives the law fitted to the runs: a function of the threads and the bandwidth, with the median ratio 1 or near it. */
function lawOf(runs: readonly SpeedRun[], law: SpeedLaw): (threads: number | undefined, bandwidth: number) => number {
  if (law.threadLimit === true) {
    const fit = fitRoofline(runs.map((run) => ({ y: run.tokensPerSecond, x: run.threads, u: run.bandwidth ** law.exponent })));
    return (threads, bandwidth) => {
      if (threads === undefined || !(threads > 0)) throw new RangeError(`speedOf: the law ${law.id} has a thread limit, so it needs a count of threads more than 0.`);
      return rooflineAt(fit, threads, bandwidth ** law.exponent);
    };
  }
  return (_threads, bandwidth) => bandwidth ** law.exponent;
}

/**
 * This function gives the expected speed of a model on a device with the bandwidth `bandwidth`, or undefined for a model with no run.
 * The function divides the speed of each run by the law at that run. The estimate is the median of these ratios, times the law at the device.
 * The interval is the distribution-free interval of the ratio of one new run, times the same factor. It does not become narrow as the runs grow.
 * A law with a thread limit needs `options.threads`. This function throws a RangeError without it.
 */
export function speedOf(model: ModelBundle, bandwidth: number, options: FitOptions = {}): SpeedEstimate | undefined {
  const law = options.law ?? BANDWIDTH_LAW;
  const runs = model.model.runs;
  if (runs.length === 0) return undefined;
  const at = lawOf(runs, law);
  const ratios = runs.map((run) => run.tokensPerSecond / at(run.threads, run.bandwidth));
  const scale = at(options.threads, bandwidth);
  const interval = predictionInterval(ratios, options.level ?? 0.95);
  return { estimate: median(ratios) * scale, low: interval.low * scale, high: interval.high * scale, coverage: interval.coverage, runs: runs.length };
}

/**
 * This function gives each pair of a model and a device, in the order of the devices and then of the models.
 * A model fits a device when its measured memory is not more than the free memory of the device.
 */
export function fitModels(models: readonly ModelBundle[], devices: readonly Device[], options: FitOptions = {}): readonly Fit[] {
  const floor = options.floor ?? 2;
  return devices.flatMap((device) =>
    models.map((model): Fit => {
      const pair = { device: device.id, model: model.id };
      if (model.model.memoryBytes > device.freeBytes) return { ...pair, state: "no-memory" };
      const speed = speedOf(model, device.bandwidth, device.threads === undefined ? options : { ...options, threads: device.threads });
      if (speed === undefined) return { ...pair, state: "no-run" };
      return { ...pair, state: speed.estimate < floor ? "slow" : "fits", speed };
    }),
  );
}

/**
 * This function tells if a measured run agrees with the fit query: its speed is in the interval of the expected speed at its bandwidth.
 * The run must not be one of the runs of the model, so the check is a test of the law on a new device.
 */
export function fitAgrees(model: ModelBundle, run: SpeedRun, options: FitOptions = {}): boolean {
  const speed = speedOf(model, run.bandwidth, { ...options, threads: run.threads });
  return speed !== undefined && run.tokensPerSecond >= speed.low && run.tokensPerSecond <= speed.high;
}
