// The library add-on of the guidebook: a catalog of offline bundles and links, the copies of each bundle on media, and their gaps.
// The add-on names no topic: the levels, the places and the media are input data of the caller.

export { MEDIUM_KINDS } from "./records.ts";
export type { Bundle, Copy, CopyRule, Link, MediumKind, MediumLife } from "./records.ts";
export { ANSWER_INSTRUCTION, NO_ANSWER, answerPrompt, checkAnswer, shownAnswer } from "./answer.ts";
export type { AnswerPrompt, AnswerState, CheckedAnswer, PromptOptions, ShownAnswer } from "./answer.ts";
export { BANDWIDTH_LAW, FIT_STATES, ROOFLINE_LAW, fitAgrees, fitModels, speedOf } from "./fit.ts";
export type { Device, Fit, FitOptions, FitState, SpeedEstimate, SpeedLaw } from "./fit.ts";
export { MODEL_CODES, MODEL_FORMATS, checkModels, isModelBundle } from "./model.ts";
export type { ModelBundle, ModelCode, ModelFacts, ModelFinding, ModelFormat, ModelOptions, SpeedRun } from "./model.ts";
export { CI_SPEED_RUNS, SAMPLE_MODEL } from "./sample.ts";
export type { CiSpeedRun } from "./sample.ts";
export { LIBRARY_CODES, checkCatalog, checkCopies, checkLinks } from "./check.ts";
export type { CatalogOptions, CopiesOptions, LibraryCode, LibraryFinding, LinksOptions } from "./check.ts";
export { GAP_CODES, bytesOf, checksDue, copyStates } from "./copies.ts";
export type { CopyState, CopyStates, CopyStatus, DueCheck, GapCode, GapFinding } from "./copies.ts";
export { KIWIX_CATALOG, RELEASE_CODES, checkReleases, kiwixFeedUrl, kiwixKeyOf, latestReleases, parseKiwixFeed, parseMeta4, withRelease, zimUrlOf } from "./kiwix.ts";
export type { FeedQuery, KiwixEntry, Meta4, ReleaseCode, ReleaseFinding, ReleaseOptions } from "./kiwix.ts";
export { copiesLayer, keepChance, libraryPartOf, lifeChance, planCopies } from "./placement.ts";
export type { CopiesInput, CopiesQuery, CopyPlace, KindLoss, MediumOffer, PlanCopiesOptions } from "./placement.ts";
