// The states of society after an event. The steps and the master chart import them from this module. This module imports
// nothing, so the steps and the master chart have no import cycle.

/** The states of society after an event, from a society that works to a society that does not work. */
export const SOCIETY_STATES = ["works", "partly", "none"] as const;

/** A state of society: the emergency services, the shops, the grid and the law work, work in part or do not work. */
export type Society = (typeof SOCIETY_STATES)[number];
