// The share of the harm of each cause that a step averts, by the id of the step, with its provenance.
// A cited share is a fact of its source. A derived share is a formula over cited inputs.
// An unread share has no value: it names each missing factor, so that a later read knows what to find. It is not a guess of 0.

import type { Averted } from "@mark1russell7/guidebook-plans";

/** The averted shares of each step, by the `id` of the step. A test holds that each key is the id of a step. */
export const STEP_AVERTS: Readonly<Record<string, readonly Averted[]>> = {
  // New Mexico, 1980 to 1995: 136 deaths from unintentional CO poisoning that a fire did not cause. 80 of them were in homes.
  // A home alarm does not protect a person in a vehicle, so the share counts only the 80 deaths in homes.
  // An alarm with a sound can avert the deaths in homes with no alcohol in the blood (52 of 80).
  // Each detector can avert the deaths in homes of persons with no alcohol that were awake (28 of 80).
  // The authors give approximately half. The interval is 28 to 52 of 80.
  "power.grid.ready.co-alarms": [{ kind: "cited", cause: "co-poisoning", value: 0.5, low: 0.35, high: 0.65, source: "yoon-co-detectors" }],
  // The reports of Sandy, Irma and the Texas winter storm of 2021 name no candle and no lamp as the cause of a death.
  "power.grid.ready.flashlights": [
    {
      kind: "unread",
      cause: "fire",
      missing: ["The share of the deaths of a power cut from fires of candles or lamps.", "The share of these fires that a flashlight averts."],
    },
  ],
  // A study of meat in New York City gives the risk of a meal, not the deaths from food in a power cut.
  "power.grid.ready.cooler": [
    {
      kind: "unread",
      cause: "foodborne-illness",
      missing: ["The deaths from spoiled food in a power cut.", "The share of these deaths that a cooler and a thermometer avert."],
    },
  ],
  // Irma, 2017: 3 of 129 deaths were of persons who were oxygen-dependent. A power cut stopped their equipment.
  // Texas, February 2021: 25 of 246 deaths came from a worse illness that the person had before the storm.
  // The causes include dialysis, oxygen, frozen devices and a power cut of life-sustaining equipment, but also hospice care and outdoor repair work.
  // So the share of the deaths of the devices in Texas is not more than 25 of 246. The report gives no smaller count.
  // The gate lets each cause come one time in a step, so one unread share holds the reads of the two storms.
  "power.grid.ready.devices": [
    {
      kind: "unread",
      cause: "all",
      cases: ["met.tropical.hurricane", "met.winter.storm"],
      inputs: [
        { id: "oxygen", text: "The share of the deaths of Hurricane Irma of persons who were oxygen-dependent.", value: 3 / 129, low: 3 / 129, high: 3 / 129, source: "mmwr-irma-deaths" },
        {
          id: "illness",
          text: "The share of the deaths of the Texas winter storm of 2021 from a worse illness, the upper bound of the deaths of the devices.",
          value: 25 / 246,
          low: 0,
          high: 25 / 246,
          source: "texas-dshs-2021-winter-deaths",
        },
      ],
      missing: [
        "The share of the deaths of a winter storm from a stop of a power-dependent device.",
        "The share of the deaths of the other power-dependent devices in a hurricane.",
        "The share of these deaths that a plan for the devices averts.",
      ],
    },
  ],
  // The night share has a read. The share with no warning at night and the effect on deaths have no read.
  "phone.network.ready.radio": [
    {
      kind: "unread",
      cause: "all",
      cases: ["met.tornado"],
      // Alabama, April 2011: a warning from a weather radio went with an adjusted odds ratio of 0.40 (0.19 to 0.84) for an injury.
      // The read is of injuries, not deaths, and of all warning sources together, not of a radio in a home with other sources.
      inputs: [
        { id: "night", text: "The share of the tornado deaths of 1950 to 2005 that came at night.", value: 0.393, low: 0.393, high: 0.393, source: "ashley-2008-nocturnal" },
        {
          id: "radio-injury",
          text: "One minus the adjusted odds ratio of a tornado injury with a warning from a weather radio, Alabama, April 2011.",
          value: 0.6,
          low: 0.16,
          high: 0.81,
          source: "niederkrotenthaler-2013-tornado",
        },
      ],
      missing: [
        "The share of the persons that get no tornado warning at night with no weather radio.",
        "The effect of a weather radio on the risk of death, in a home that has other warning sources.",
      ],
    },
  ],
};
