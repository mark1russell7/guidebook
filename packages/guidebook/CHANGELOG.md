# @mark1russell7/guidebook

## 0.20.2

### Patch Changes

- Release the files that the current dependencies build. The shipped files differed from npm at the same version, and no code of the package changed (a dependency or tool update).

## 0.20.1

### Patch Changes

- 2e025aa: A source can give `maxBytes`, the most bytes that a job reads of it. `checkSources` gives the error `bad-max-bytes` for a value that is not a whole number of 1 or more. `checkQuotes` takes the sources that a job read only in part, and gives each of their quotes the error `quote-source-cut`.

## 0.20.0

### Minor Changes

- de925f6: The release train: the ranges of @mark1russell7/text change to a version outside the old range. This release has breaking changes.

## 0.19.0

### Minor Changes

- 6aebecf: The release train: the ranges of @mark1russell7/text change to a version outside the old range. This release has breaking changes.

## 0.18.0

### Minor Changes

- e1450f1: The release train: the ranges of @mark1russell7/text change to a version outside the old range. This release has breaking changes.

## 0.17.0

### Minor Changes

- 073a95c: The release train: the ranges of @mark1russell7/text change to a version outside the old range. This release has breaking changes.

## 0.16.0

### Minor Changes

- 697c4c2: The release train: the ranges of @mark1russell7/text change to a version outside the old range. This release has breaking changes.

## 0.15.0

### Minor Changes

- d8470d8: The release train: the ranges of @mark1russell7/text change to a version outside the old range. This release has breaking changes.

## 0.14.0

### Minor Changes

- 93ab8e3: The release train: the ranges of @mark1russell7/text change to a version outside the old range. This release has breaking changes.

## 0.13.0

### Minor Changes

- fdb80f5: The release train: the ranges of @mark1russell7/text change to a version outside the old range. This release has breaking changes.

## 0.12.0

### Minor Changes

- 5cb6a1e: The release train: the ranges of @mark1russell7/text change to a version outside the old range. This release has breaking changes.
- f658d29: The release train: the ranges of @mark1russell7/text change to a version outside the old range. This release has breaking changes.

### Patch Changes

- f81556e: A cited unit has the new optional field `url`: the address of the cited page inside its source, for example one article of an encyclopedia. The gate refuses an address with no `https:` or `http:`, and an address on a host that is not the host of the source. The new function `citedUrl` gives the address that a citation links to: the `url` of the unit, else the address of its source.
  
  Each of the 317 units of the preparedness guidebook from Wikipedia now has the address of the article that its locator names. A test holds the address and the locator together.

## 0.11.2

### Patch Changes

- 7c1859c: The new license `reuse-with-credit` is for a work whose publisher permits its use, reprint and citation with a credit, and sets no other limit. It permits each use with a credit line. The gate needs the fields `terms` and `note` of such a source, the evidence of the grant (M2-grow-home-license).

## 0.11.1

### Patch Changes

- 468ae03: An automated dependency update changes the shipped files, so this PATCH ships them.
