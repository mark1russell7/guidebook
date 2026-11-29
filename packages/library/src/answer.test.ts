import { describe, expect, it } from "vitest";
import type { CitedUnit } from "@mark1russell7/guidebook";
import { ANSWER_INSTRUCTION, answerPrompt, checkAnswer, shownAnswer } from "./index.ts";

// Made-up units only. The outputs of the model are fixed, so the tests need no model.
const unit = (id: string, text: string): CitedUnit => ({ id, use: "summary", text, source: "invented" });
const ranked = [unit("water-boil", "Boil the water for one minute."), unit("water-store", "Keep stored water in a cool, dark place."), unit("fire-exit", "Know two ways out.")];
const prompt = answerPrompt("  How long do I boil water? ", ranked);

describe("answerPrompt", () => {
  it("gives the instruction, the units with their ids and the question", () => {
    expect(prompt.instruction).toBe(ANSWER_INSTRUCTION);
    expect(prompt.text).toBe(
      ["Units:", "[water-boil] Boil the water for one minute.", "[water-store] Keep stored water in a cool, dark place.", "[fire-exit] Know two ways out.", "", "Question: How long do I boil water?"].join("\n"),
    );
    expect(prompt.units.map((u) => u.id)).toEqual(["water-boil", "water-store", "fire-exit"]);
  });

  it("keeps the limit of units and of characters, and leaves out an id that a citation cannot give", () => {
    expect(answerPrompt("q", ranked, { limit: 2 }).units.map((u) => u.id)).toEqual(["water-boil", "water-store"]);
    expect(answerPrompt("q", ranked, { maxChars: 40 }).units.map((u) => u.id)).toEqual(["water-boil"]);
    expect(answerPrompt("q", [unit("a b", "x"), unit("c]", "y"), unit("d", "z")]).units.map((u) => u.id)).toEqual(["d"]);
  });
});

describe("checkAnswer", () => {
  it("accepts an answer that cites units of the prompt, in the order of the first citation", () => {
    const checked = checkAnswer(" Boil it for one minute [water-boil]. Then store it cool [water-store] [water-boil].\n", prompt);
    expect(checked).toEqual({ state: "cited", text: "Boil it for one minute [water-boil]. Then store it cool [water-store] [water-boil].", cited: ["water-boil", "water-store"], unknown: [] });
  });

  it("refuses an answer that cites an id that is not in the prompt", () => {
    const checked = checkAnswer("Boil it for ten minutes [water-boil] [cdc-page].", prompt);
    expect(checked.state).toBe("unknown-citation");
    expect(checked.unknown).toEqual(["cdc-page"]);
  });

  it("refuses an answer with no citation, and reads NONE", () => {
    expect(checkAnswer("Boil it for one minute.", prompt).state).toBe("no-citation");
    expect(checkAnswer(" NONE ", prompt).state).toBe("no-answer");
  });
});

describe("shownAnswer", () => {
  it("shows the lead and the cited units first", () => {
    const shown = shownAnswer(prompt, checkAnswer("Store it cool [water-store].", prompt));
    expect(shown.lead).toBe("Store it cool [water-store].");
    expect(shown.units.map((u) => u.id)).toEqual(["water-store", "water-boil", "fire-exit"]);
  });

  it("shows the units as they are with no model, or with a refused answer", () => {
    for (const checked of [undefined, checkAnswer("Ten minutes [made-up].", prompt), checkAnswer("NONE", prompt), checkAnswer("Ten minutes.", prompt)]) {
      const shown = shownAnswer(prompt, checked);
      expect(shown.lead).toBeUndefined();
      expect(shown.units).toEqual(prompt.units);
    }
  });

  it("cites a unit for each sample output when the search found a unit", () => {
    const outputs = ["One minute [water-boil].", "NONE", "Ten minutes.", "See [elsewhere].", "Cool place [water-store], two ways out [fire-exit]."];
    for (const output of outputs) expect(shownAnswer(prompt, checkAnswer(output, prompt)).units.length).toBeGreaterThan(0);
  });
});
