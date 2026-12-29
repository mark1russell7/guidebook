# @mark1russell7/guidebook-preparedness

## 0.9.17

### Patch Changes

- Release the files that the current dependencies build. The shipped files differed from npm at the same version, and no code of the package changed (a dependency or tool update).
- Updated dependencies
  - @mark1russell7/guidebook@0.20.2
  - @mark1russell7/guidebook-library@0.19.2
  - @mark1russell7/guidebook-plans@0.5.13
  - @mark1russell7/guidebook-topics@0.2.16

## 0.9.16

### Patch Changes

- 2e025aa: A source can give `maxBytes`, the most bytes that a job reads of it. `checkSources` gives the error `bad-max-bytes` for a value that is not a whole number of 1 or more. `checkQuotes` takes the sources that a job read only in part, and gives each of their quotes the error `quote-source-cut`.
- Updated dependencies [2e025aa]
  - @mark1russell7/guidebook@0.20.1

## 0.9.15

### Patch Changes

- 75eeead: The range of each package of this repository in `dependencies` is a caret range (`^`), and not one exact version. An app that installs two packages of this repository can then get one copy of a shared package.
  
  A replacement text comes from a function, so a value with a pattern such as `$&` stays as it is.
- Updated dependencies [75eeead]
  - @mark1russell7/guidebook-library@0.19.1
  - @mark1russell7/guidebook-plans@0.5.12
  - @mark1russell7/guidebook-topics@0.2.15

## 0.9.14

### Patch Changes

- Updated dependencies [de925f6]
  - @mark1russell7/guidebook@0.20.0
  - @mark1russell7/guidebook-library@0.19.0
  - @mark1russell7/guidebook-plans@0.5.11
  - @mark1russell7/guidebook-topics@0.2.14

## 0.9.13

### Patch Changes

- Updated dependencies [6aebecf]
  - @mark1russell7/guidebook@0.19.0
  - @mark1russell7/guidebook-library@0.18.0
  - @mark1russell7/guidebook-plans@0.5.10
  - @mark1russell7/guidebook-topics@0.2.13

## 0.9.12

### Patch Changes

- Updated dependencies [e1450f1]
  - @mark1russell7/guidebook@0.18.0
  - @mark1russell7/guidebook-library@0.17.0
  - @mark1russell7/guidebook-plans@0.5.9
  - @mark1russell7/guidebook-topics@0.2.12

## 0.9.11

### Patch Changes

- Updated dependencies [073a95c]
  - @mark1russell7/guidebook@0.17.0
  - @mark1russell7/guidebook-library@0.16.0
  - @mark1russell7/guidebook-plans@0.5.8
  - @mark1russell7/guidebook-topics@0.2.11

## 0.9.10

### Patch Changes

- Updated dependencies [697c4c2]
  - @mark1russell7/guidebook@0.16.0
  - @mark1russell7/guidebook-library@0.15.0
  - @mark1russell7/guidebook-plans@0.5.7
  - @mark1russell7/guidebook-topics@0.2.10

## 0.9.9

### Patch Changes

- Updated dependencies [d8470d8]
  - @mark1russell7/guidebook@0.15.0
  - @mark1russell7/guidebook-library@0.14.0
  - @mark1russell7/guidebook-plans@0.5.6
  - @mark1russell7/guidebook-topics@0.2.9

## 0.9.8

### Patch Changes

- 4f40285: The unit `tab.stay.seal-room.tape` is removed. Its source page no longer holds its quote.
- Updated dependencies [93ab8e3]
  - @mark1russell7/guidebook@0.14.0
  - @mark1russell7/guidebook-library@0.13.0
  - @mark1russell7/guidebook-plans@0.5.5
  - @mark1russell7/guidebook-topics@0.2.8

## 0.9.7

### Patch Changes

- Updated dependencies [fdb80f5]
  - @mark1russell7/guidebook@0.13.0
  - @mark1russell7/guidebook-library@0.12.0
  - @mark1russell7/guidebook-plans@0.5.4
  - @mark1russell7/guidebook-topics@0.2.7

## 0.9.6

### Patch Changes

- e6b12b1: The master chart gets the tab `skills` (the skill sheets, 26 pages) before the appendices. The answer "A skill or a fact" of the question of the need becomes two answers: a skill goes to the skill sheets, and a fact or a number goes to the appendices.

## 0.9.5

### Patch Changes

- f81556e: A cited unit has the new optional field `url`: the address of the cited page inside its source, for example one article of an encyclopedia. The gate refuses an address with no `https:` or `http:`, and an address on a host that is not the host of the source. The new function `citedUrl` gives the address that a citation links to: the `url` of the unit, else the address of its source.
  
  Each of the 317 units of the preparedness guidebook from Wikipedia now has the address of the article that its locator names. A test holds the address and the locator together.
- Updated dependencies [5cb6a1e]
- Updated dependencies [f658d29]
- Updated dependencies [f81556e]
  - @mark1russell7/guidebook@0.12.0
  - @mark1russell7/guidebook-library@0.11.0
  - @mark1russell7/guidebook-plans@0.5.3
  - @mark1russell7/guidebook-topics@0.2.6

## 0.9.4

### Patch Changes

- de75ebb: The averted shares of the devices and the weather radio get two cited inputs: the deaths of the Texas winter storm of 2021 from a worse illness (an upper bound), and the injury odds of a radio warning in the Alabama tornadoes of 2011. The shares stay unread.

## 0.9.3

### Patch Changes

- Updated dependencies [ceefd0f]
  - @mark1russell7/guidebook-library@0.10.3

## 0.9.2

### Patch Changes

- Updated dependencies [6f86176]
  - @mark1russell7/guidebook-plans@0.5.2

## 0.9.1

### Patch Changes

- da3cc3b: The averted share of the weather radio keeps the night share of the tornado deaths as a cited input (Ashley and others, 2008). The share stays unread: two factors have no read.
- Updated dependencies [0f5fa52]
  - @mark1russell7/guidebook-plans@0.5.1

## 0.9.0

### Minor Changes

- c0d77bc: Each averted share has a provenance in the field `kind`. This change breaks the API, so the version before 1.0.0 gets a MINOR raise.
  
  - A `cited` share is a fact of its source.
  - A `derived` share is the product of its inputs. Each input has a source or an assumption, and at least one input has a source. Its interval is the product of the intervals of the inputs.
  - An `unread` share has no value. It names each missing factor, and it can keep the inputs that have a read.
  - An averted share can name the hazard cases where it applies (`cases`). The cause `all` is all the harm of a case.
  - For one cause, the merge of two steps keeps a cited share first, then a derived share, then an unread share.
  - The step gate gives `bad-derived-share`, `bad-unread-share` and `unknown-case`.
  - The preparedness data gives unread shares for the flashlights, the cooler, the devices and the weather radio, each with its missing factors.

### Patch Changes

- Updated dependencies [c0d77bc]
  - @mark1russell7/guidebook-plans@0.5.0

## 0.8.11

### Patch Changes

- 59b5016: The step `power.grid.ready.co-alarms` uses the item `protection.co-alarm` of the supply catalog. A planner can then ask if the home has CO alarms.

## 0.8.10

### Patch Changes

- Updated dependencies [7c1859c]
  - @mark1russell7/guidebook@0.11.2
  - @mark1russell7/guidebook-library@0.10.2
  - @mark1russell7/guidebook-plans@0.4.5
  - @mark1russell7/guidebook-topics@0.2.5

## 0.8.9

### Patch Changes

- b55fc3e: The tab security has 18 new units on the heat of a camp. They cover fires, stoves, heaters, generators, engines, exhaust, nets and the daily cycle of heat.
  
  - The source is ATTP 3-34.39, Camouflage, Concealment, and Decoys (2010). Its cover says "Approved for public release; distribution is unlimited". ATP 3-37.34 superseded it, and ATP 3-37.34 is not public.
  - The copy is the file of armypubs.army.mil in the federal web archive of the UNT Libraries.
  - The test of the signature units accepts a capture of that archive when the captured address is on an official host.
  
  The version is a PATCH: before 1.0.0, a backward-compatible feature raises PATCH.

## 0.8.8

### Patch Changes

- 468ae03: An automated dependency update changes the shipped files, so this PATCH ships them.
- Updated dependencies [468ae03]
  - @mark1russell7/guidebook@0.11.1
  - @mark1russell7/guidebook-library@0.10.1
  - @mark1russell7/guidebook-plans@0.4.4
  - @mark1russell7/guidebook-topics@0.2.4
