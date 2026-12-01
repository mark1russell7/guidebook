// The cover grid: each cell of keys, phases and lenses has the records that cover it, or it is a gap.
// The grid names no topic and no kind of record. A lens is a function from a cell to the ids of its records.

import { resultOf } from "@mark1russell7/guidebook";
import type { Finding, GateResult } from "@mark1russell7/guidebook";

/**
 * A lens: one view that covers the cells of the grid. Since 0.5.2.
 * `cover` gives the ids of the records that cover a cell. An empty list is a gap.
 * `applies` tells if the lens examines a cell. A lens with no `applies` examines each cell.
 */
export interface Lens<K extends string = string, P extends string = string> {
  /** The id of the lens. Each lens of a grid has a different id. */
  readonly id: string;
  readonly applies?: ((key: K, phase: P) => boolean) | undefined;
  readonly cover: (key: K, phase: P) => readonly string[];
}

/** A marked gap of the grid: a cell with no cover, and the reason. The gap does not pass the gate. Since 0.5.2. */
export interface CoverMark<K extends string = string, P extends string = string> {
  readonly key: K;
  readonly phase: P;
  readonly lens: string;
  readonly why: string;
}

/** A cell of the grid: one key, one phase and one lens, with the ids of its records. Since 0.5.2. */
export interface CoverCell<K extends string = string, P extends string = string> {
  readonly key: K;
  readonly phase: P;
  readonly lens: string;
  /** The ids of the records that cover the cell. An empty list is a gap. */
  readonly by: readonly string[];
  /** The marked gap of the cell, when a mark names it. */
  readonly mark?: CoverMark<K, P> | undefined;
}

/** The options of the cover grid. Since 0.5.2. */
export interface CoverOptions<K extends string = string, P extends string = string> {
  readonly keys: readonly K[];
  readonly phases: readonly P[];
  readonly lenses: readonly Lens<K, P>[];
  /** The marked gaps. The gate shows the reason of a mark, but the cell does not pass. */
  readonly marks?: readonly CoverMark<K, P>[] | undefined;
}

/** The codes of the findings of the cover gate. Since 0.5.2. */
export const COVER_FINDING_CODES = ["no-cover", "marked-gap", "over-limit", "duplicate-lens"] as const;

/** A code of a finding of the cover gate. */
export type CoverFindingCode = (typeof COVER_FINDING_CODES)[number];

/** A finding of the cover gate. The `id` of a cell is `<key>/<phase>/<lens>`. The `id` of a lens is its id. */
export type CoverFinding = Finding<CoverFindingCode, "cell" | "lens">;

/** The count of the cells of one lens. Since 0.5.2. */
export interface LensCount {
  readonly lens: string;
  /** The cells that the lens examines. */
  readonly cells: number;
  readonly covered: number;
  /** The cells with no cover, also the marked gaps. */
  readonly gaps: number;
}

const markKey = (key: string, phase: string, lens: string): string => JSON.stringify([key, phase, lens]);

/**
 * This function gives each cell of the grid that a lens examines, in the order of the keys, then the phases, then the lenses.
 * A cell that no lens examines is not in the grid. The function is pure.
 *
 * @throws Error when two lenses have the same id.
 */
export function coverGrid<K extends string, P extends string>(options: CoverOptions<K, P>): readonly CoverCell<K, P>[] {
  const ids = new Set<string>();
  for (const lens of options.lenses) {
    if (ids.has(lens.id)) throw new Error(`Two lenses have the id "${lens.id}".`);
    ids.add(lens.id);
  }
  const marks = new Map((options.marks ?? []).map((mark) => [markKey(mark.key, mark.phase, mark.lens), mark]));
  const out: CoverCell<K, P>[] = [];
  for (const key of options.keys) {
    for (const phase of options.phases) {
      for (const lens of options.lenses) {
        if (lens.applies !== undefined && !lens.applies(key, phase)) continue;
        const by = [...lens.cover(key, phase)];
        const mark = by.length === 0 ? marks.get(markKey(key, phase, lens.id)) : undefined;
        out.push(mark === undefined ? { key, phase, lens: lens.id, by } : { key, phase, lens: lens.id, by, mark });
      }
    }
  }
  return out;
}

/**
 * This function gives the count of the cells of each lens, in the order of the lenses of the options.
 * A lens that examines no cell has the count 0. The function is pure.
 */
export function lensCounts(cells: readonly CoverCell[], lenses: readonly string[]): readonly LensCount[] {
  return lenses.map((lens) => {
    const own = cells.filter((cell) => cell.lens === lens);
    const covered = own.filter((cell) => cell.by.length > 0).length;
    return { lens, cells: own.length, covered, gaps: own.length - covered };
  });
}

/**
 * This function applies the cover gate. Each cell that a lens examines needs one record or more.
 * A cell with no record is an error, also when a mark names it: the finding `marked-gap` gives the reason.
 * Two lenses with the same id give the finding `duplicate-lens`, and the gate examines no cell.
 */
export function checkCover<K extends string, P extends string>(options: CoverOptions<K, P>): GateResult<CoverFinding> {
  const seen = new Set<string>();
  const twice = options.lenses.filter((lens) => (seen.has(lens.id) ? true : (seen.add(lens.id), false)));
  if (twice.length > 0) {
    return resultOf(twice.map((lens): CoverFinding => ({ level: "error", code: "duplicate-lens", record: "lens", id: lens.id, message: `Two lenses have the id "${lens.id}".` })));
  }
  const out: CoverFinding[] = [];
  for (const cell of coverGrid(options)) {
    if (cell.by.length > 0) continue;
    const id = `${cell.key}/${cell.phase}/${cell.lens}`;
    const base = `The cell "${cell.key}" in phase "${cell.phase}" has no cover in the lens "${cell.lens}".`;
    out.push(
      cell.mark === undefined
        ? { level: "error", code: "no-cover", record: "cell", id, message: base }
        : { level: "error", code: "marked-gap", record: "cell", id, message: `${base} The mark gives the reason: ${cell.mark.why}` },
    );
  }
  return resultOf(out);
}

/**
 * This function applies a limit to the count of the gaps of each lens. A lens with more gaps than its limit gives the finding `over-limit`.
 * A lens with no limit gives no finding. Thus a gate can hold each gain: the limit goes down when a gap closes.
 */
export function checkCoverLimits(cells: readonly CoverCell[], limits: Readonly<Record<string, number>>): GateResult<CoverFinding> {
  const out: CoverFinding[] = [];
  for (const count of lensCounts(cells, Object.keys(limits))) {
    const limit = limits[count.lens] ?? Number.POSITIVE_INFINITY;
    if (count.gaps > limit) {
      out.push({ level: "error", code: "over-limit", record: "lens", id: count.lens, message: `The lens "${count.lens}" has ${String(count.gaps)} gaps, and its limit is ${String(limit)}.` });
    }
  }
  return resultOf(out);
}
