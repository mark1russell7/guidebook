// The model bundle: an offline bundle that holds a language model, with its measured memory and speed.
// The facts of a run are measured records, not the values of a model card. The devices are input data of the caller.

import { timeOf } from "@mark1russell7/guidebook";
import type { Finding, IsoDate } from "@mark1russell7/guidebook";
import type { Bundle } from "./records.ts";

/** The formats of the file of a model. */
export const MODEL_FORMATS = ["gguf"] as const;

/** A format of the file of a model. */
export type ModelFormat = (typeof MODEL_FORMATS)[number];

/** A measured run of a model on one device. A bench harness gives the record. */
export interface SpeedRun {
  /** The tokens per second of the answer (the decode). */
  readonly tokensPerSecond: number;
  /** The tokens per second of the read of the prompt (the prefill), when the run measured it. */
  readonly promptTokensPerSecond?: number;
  /** The model of the CPU, for example the name that the operating system gives. */
  readonly cpu: string;
  /** The count of threads of the run. */
  readonly threads: number;
  /** The measured memory bandwidth of the device, in bytes per second. */
  readonly bandwidth: number;
  /** The count of tokens in the prompt of the run. */
  readonly promptTokens: number;
  /** The date of the run. */
  readonly date: IsoDate;
  /** The tool of the run and its version, for example `llama-bench b4000`. */
  readonly tool: string;
}

/** The facts of the model in a model bundle. */
export interface ModelFacts {
  /** The count of the parameters of the model. */
  readonly params: number;
  readonly format: ModelFormat;
  /** The quantization of the weights, for example `Q4_K_M`. */
  readonly quantization: string;
  /** The largest count of tokens in one prompt and its answer. */
  readonly context: number;
  /** The highest memory of a run at the full context, in bytes, measured. */
  readonly memoryBytes: number;
  /** The measured runs. A fit query reads the expected speed of a device from them. */
  readonly runs: readonly SpeedRun[];
}

/** An offline bundle that holds a language model. The copy rules of the library apply to it as to each bundle. */
export interface ModelBundle extends Bundle {
  readonly model: ModelFacts;
}

/** This function tells if a bundle is a model bundle. */
export function isModelBundle(bundle: Bundle): bundle is ModelBundle {
  return typeof (bundle as Partial<ModelBundle>).model === "object" && (bundle as Partial<ModelBundle>).model !== null;
}

/** The codes of the findings of the check of the models. */
export const MODEL_CODES = ["bad-params", "bad-format", "bad-quantization", "bad-context", "bad-memory", "memory-below-file", "bad-run", "bad-date", "run-in-future"] as const;

/** A code of a finding of the check of the models. */
export type ModelCode = (typeof MODEL_CODES)[number];

/** A finding of the check of the models. */
export type ModelFinding = Finding<ModelCode, "model">;

/** The options of the check of the models. */
export interface ModelOptions {
  /** The date of the check. With it, a run with a later date is an error. */
  readonly at?: string;
}

function positiveWhole(value: number): boolean {
  return Number.isSafeInteger(value) && value > 0;
}

function positive(value: number): boolean {
  return Number.isFinite(value) && value > 0;
}

/** This function gives the reason that a run is bad, or undefined for a good run. */
function runProblem(run: SpeedRun): string | undefined {
  if (!positive(run.tokensPerSecond)) return "a speed that is not more than 0";
  if (run.promptTokensPerSecond !== undefined && !positive(run.promptTokensPerSecond)) return "a prompt speed that is not more than 0";
  if (!positive(run.bandwidth)) return "a bandwidth that is not more than 0";
  if (!positiveWhole(run.threads)) return "a count of threads that is not a whole number more than 0";
  // A decode test, for example the test `tg` of llama-bench, has no prompt, so 0 prompt tokens is a valid count.
  if (!(Number.isSafeInteger(run.promptTokens) && run.promptTokens >= 0)) return "a count of prompt tokens that is not a whole number of 0 or more";
  if (run.cpu.trim() === "") return "no CPU";
  if (run.tool.trim() === "") return "no tool";
  return undefined;
}

/**
 * This function gives the findings of the model bundles.
 * A model needs a whole positive count of parameters and a context, a known format, a quantization and a measured memory.
 * The memory of a run is not less than the size of the file, because a run reads all the weights.
 * Each run needs a positive speed and bandwidth, whole positive counts, a CPU, a tool and a date.
 * The check of the bundle fields is `checkCatalog`.
 */
export function checkModels(bundles: readonly ModelBundle[], options: ModelOptions = {}): readonly ModelFinding[] {
  const at = options.at === undefined ? undefined : timeOf(options.at);
  if (options.at !== undefined && at === undefined) throw new RangeError(`checkModels: the date "${options.at}" of the check is not a date YYYY-MM-DD.`);
  const out: ModelFinding[] = [];
  for (const bundle of bundles) {
    const error = (code: ModelCode, message: string): void => {
      out.push({ level: "error", code, record: "model", id: bundle.id, message });
    };
    const model = bundle.model;
    if (!positiveWhole(model.params)) error("bad-params", `The model "${bundle.id}" has ${model.params} parameters. It needs a whole number more than 0.`);
    if (!(MODEL_FORMATS as readonly string[]).includes(model.format)) error("bad-format", `The model "${bundle.id}" has the unknown format "${String(model.format)}".`);
    if (model.quantization.trim() === "") error("bad-quantization", `The model "${bundle.id}" has no quantization.`);
    if (!positiveWhole(model.context)) error("bad-context", `The model "${bundle.id}" has the context ${model.context}. It needs a whole number of tokens more than 0.`);
    if (!positiveWhole(model.memoryBytes)) error("bad-memory", `The model "${bundle.id}" has the memory ${model.memoryBytes}. It needs a whole number of bytes more than 0.`);
    else if (model.memoryBytes < bundle.bytes) error("memory-below-file", `The model "${bundle.id}" has a memory of ${model.memoryBytes} bytes, less than its file of ${bundle.bytes} bytes.`);
    model.runs.forEach((run, index) => {
      const problem = runProblem(run);
      if (problem !== undefined) error("bad-run", `The run ${index} of the model "${bundle.id}" has ${problem}.`);
      const date = timeOf(run.date);
      if (date === undefined) error("bad-date", `The run ${index} of the model "${bundle.id}" has the date "${run.date}". It needs a date YYYY-MM-DD.`);
      else if (at !== undefined && date > at) error("run-in-future", `The run ${index} of the model "${bundle.id}" has a date after the date of the check.`);
    });
  }
  return out;
}
