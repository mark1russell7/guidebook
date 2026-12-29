# @mark1russell7/guidebook-plans

## 0.5.13

### Patch Changes

- Release the files that the current dependencies build. The shipped files differed from npm at the same version, and no code of the package changed (a dependency or tool update).
- Updated dependencies
  - @mark1russell7/guidebook@0.20.2

## 0.5.12

### Patch Changes

- 75eeead: The range of each package of this repository in `dependencies` is a caret range (`^`), and not one exact version. An app that installs two packages of this repository can then get one copy of a shared package.
  
  A replacement text comes from a function, so a value with a pattern such as `$&` stays as it is.

## 0.5.11

### Patch Changes

- Updated dependencies [de925f6]
  - @mark1russell7/guidebook@0.20.0

## 0.5.10

### Patch Changes

- Updated dependencies [6aebecf]
  - @mark1russell7/guidebook@0.19.0

## 0.5.9

### Patch Changes

- Updated dependencies [e1450f1]
  - @mark1russell7/guidebook@0.18.0

## 0.5.8

### Patch Changes

- Updated dependencies [073a95c]
  - @mark1russell7/guidebook@0.17.0

## 0.5.7

### Patch Changes

- Updated dependencies [697c4c2]
  - @mark1russell7/guidebook@0.16.0

## 0.5.6

### Patch Changes

- Updated dependencies [d8470d8]
  - @mark1russell7/guidebook@0.15.0

## 0.5.5

### Patch Changes

- Updated dependencies [93ab8e3]
  - @mark1russell7/guidebook@0.14.0

## 0.5.4

### Patch Changes

- Updated dependencies [fdb80f5]
  - @mark1russell7/guidebook@0.13.0

## 0.5.3

### Patch Changes

- Updated dependencies [5cb6a1e]
- Updated dependencies [f658d29]
- Updated dependencies [f81556e]
  - @mark1russell7/guidebook@0.12.0

## 0.5.2

### Patch Changes

- 6f86176: The cover grid: `coverGrid`, `checkCover`, `checkCoverLimits` and `lensCounts` examine cells of keys, phases and lenses. A lens is a function from a cell to the ids of its records, and an empty list is a gap. The grid names no topic. `stepsLens` gives the lens of the steps of a library.

## 0.5.1

### Patch Changes

- 0f5fa52: Break the import cycle of `steps.ts` and `master.ts`. `SOCIETY_STATES` and the type `Society` move to the leaf module `society.ts`. `master.ts` exports the same names again, so the public API does not change.

## 0.5.0

### Minor Changes

- c0d77bc: Each averted share has a provenance in the field `kind`. This change breaks the API, so the version before 1.0.0 gets a MINOR raise.
  
  - A `cited` share is a fact of its source.
  - A `derived` share is the product of its inputs. Each input has a source or an assumption, and at least one input has a source. Its interval is the product of the intervals of the inputs.
  - An `unread` share has no value. It names each missing factor, and it can keep the inputs that have a read.
  - An averted share can name the hazard cases where it applies (`cases`). The cause `all` is all the harm of a case.
  - For one cause, the merge of two steps keeps a cited share first, then a derived share, then an unread share.
  - The step gate gives `bad-derived-share`, `bad-unread-share` and `unknown-case`.
  - The preparedness data gives unread shares for the flashlights, the cooler, the devices and the weather radio, each with its missing factors.

## 0.4.5

### Patch Changes

- Updated dependencies [7c1859c]
  - @mark1russell7/guidebook@0.11.2

## 0.4.4

### Patch Changes

- 468ae03: An automated dependency update changes the shipped files, so this PATCH ships them.
- Updated dependencies [468ae03]
  - @mark1russell7/guidebook@0.11.1
