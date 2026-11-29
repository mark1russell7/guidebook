// The answers of a local language model from the cited units of a guidebook, and the check of their citations.
// A text search of the caller chooses the units, not the model. The model gives only a short lead, and each lead cites its units.

import type { CitedUnit } from "@mark1russell7/guidebook";

/** The word that the model writes when the units do not answer the question. */
export const NO_ANSWER = "NONE";

/** The instruction of the model. It is the same for each question, so a test can fix the output of the model. */
export const ANSWER_INSTRUCTION: string = [
  "Answer the question only from the units below.",
  "Write two or three short sentences.",
  "After each sentence, write the id of each unit that it uses, in square brackets, for example [unit-id].",
  `If the units do not answer the question, write only ${NO_ANSWER}.`,
].join(" ");

/** The id of a unit that a citation can give: no space and no square bracket. */
const CITATION_ID = /^[^\s[\]]+$/u;

/** A citation in the output of a model: an id in square brackets. */
const CITATION = /\[([^\s[\]]+)\]/gu;

/** The prompt of one question: the instruction, the text of the units and the question. */
export interface AnswerPrompt {
  /** The instruction of the model, `ANSWER_INSTRUCTION`. */
  readonly instruction: string;
  /** The units and the question, as one text. */
  readonly text: string;
  /** The units in the prompt, in the order of the search. */
  readonly units: readonly CitedUnit[];
}

/** The options of the prompt. */
export interface PromptOptions {
  /** The largest count of units in the prompt. The default is 5. */
  readonly limit?: number;
  /** The largest count of characters of the text of the units. A unit that goes past it does not go in. With no value, there is no limit. */
  readonly maxChars?: number;
}

/**
 * This function gives the prompt of a question, with the best units of the search in their order.
 * A unit whose id has a space or a square bracket does not go in. The check cannot read a citation of that id.
 */
export function answerPrompt(question: string, ranked: readonly CitedUnit[], options: PromptOptions = {}): AnswerPrompt {
  const limit = options.limit ?? 5;
  const units: CitedUnit[] = [];
  let chars = 0;
  for (const unit of ranked) {
    if (units.length >= limit) break;
    if (!CITATION_ID.test(unit.id)) continue;
    if (options.maxChars !== undefined && chars + unit.text.length > options.maxChars) break;
    units.push(unit);
    chars += unit.text.length;
  }
  const text = ["Units:", ...units.map((unit) => `[${unit.id}] ${unit.text}`), "", `Question: ${question.trim()}`].join("\n");
  return { instruction: ANSWER_INSTRUCTION, text, units };
}

/**
 * The states of a checked answer.
 * `cited`: the answer cites one unit of the prompt or more, and no other id.
 * `no-answer`: the model wrote `NONE`.
 * `no-citation`: the answer cites no unit.
 * `unknown-citation`: the answer cites an id that is not a unit of the prompt. The model invented a source, so the app refuses the answer.
 */
export type AnswerState = "cited" | "no-answer" | "no-citation" | "unknown-citation";

/** The result of the check of the output of a model. */
export interface CheckedAnswer {
  readonly state: AnswerState;
  /** The output of the model with no space at its two ends. */
  readonly text: string;
  /** The ids of the cited units of the prompt, in the order of their first citation. */
  readonly cited: readonly string[];
  /** The cited ids that are not units of the prompt, in the order of their first citation. */
  readonly unknown: readonly string[];
}

/** This function examines the citations of the output of a model against the units of its prompt. */
export function checkAnswer(output: string, prompt: AnswerPrompt): CheckedAnswer {
  const text = output.trim();
  if (text === NO_ANSWER) return { state: "no-answer", text, cited: [], unknown: [] };
  const known = new Set(prompt.units.map((unit) => unit.id));
  const cited: string[] = [];
  const unknown: string[] = [];
  for (const match of text.matchAll(CITATION)) {
    const id = match[1] as string;
    const list = known.has(id) ? cited : unknown;
    if (!list.includes(id)) list.push(id);
  }
  const state: AnswerState = unknown.length > 0 ? "unknown-citation" : cited.length === 0 ? "no-citation" : "cited";
  return { state, text, cited, unknown };
}

/** What the app shows for a question: the lead of the model, when the check accepts it, and the units. */
export interface ShownAnswer {
  /** The lead of the model. It is there only when the state of the check is `cited`. */
  readonly lead?: string;
  /** The units as the guidebook gives them: the cited units first, then the other units of the prompt in the order of the search. */
  readonly units: readonly CitedUnit[];
}

/**
 * This function gives what the app shows for a question.
 * With no model, or with an answer that the check refuses, the app shows the units of the prompt as they are.
 * Thus each shown answer cites a unit when the search found one.
 */
export function shownAnswer(prompt: AnswerPrompt, checked?: CheckedAnswer): ShownAnswer {
  if (checked === undefined || checked.state !== "cited") return { units: prompt.units };
  const first = checked.cited.map((id) => prompt.units.find((unit) => unit.id === id)).filter((unit): unit is CitedUnit => unit !== undefined);
  return { lead: checked.text, units: [...first, ...prompt.units.filter((unit) => !checked.cited.includes(unit.id))] };
}
