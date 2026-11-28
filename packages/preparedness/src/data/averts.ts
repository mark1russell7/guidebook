// The share of the harm of each cause that a step averts, by the id of the step. Each share is a fact of its source, with its interval.
// A step gets a share only when a source gives a count for it. A step with no read gets no share, not a guess.

import type { Averted } from "@mark1russell7/guidebook-plans";

/** The averted shares of each step, by the `id` of the step. A test holds that each key is the id of a step. */
export const STEP_AVERTS: Readonly<Record<string, readonly Averted[]>> = {
  // New Mexico, 1980 to 1995: 136 deaths from unintentional CO poisoning that a fire did not cause. 80 of them were in homes.
  // A home alarm does not protect a person in a vehicle, so the share counts only the 80 deaths in homes.
  // An alarm with a sound can avert the deaths in homes with no alcohol in the blood (52 of 80).
  // Each detector can avert the deaths in homes of persons with no alcohol that were awake (28 of 80).
  // The authors give approximately half. The interval is 28 to 52 of 80.
  "power.grid.ready.co-alarms": [{ cause: "co-poisoning", value: 0.5, low: 0.35, high: 0.65, source: "yoon-co-detectors" }],
};
