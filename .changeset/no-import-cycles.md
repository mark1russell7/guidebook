---
"@mark1russell7/guidebook-plans": patch
---

Break the import cycle of `steps.ts` and `master.ts`. `SOCIETY_STATES` and the type `Society` move to the leaf module `society.ts`. `master.ts` exports the same names again, so the public API does not change.
