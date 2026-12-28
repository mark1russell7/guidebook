---
"@mark1russell7/guidebook": patch
"@mark1russell7/guidebook-preparedness": patch
---

A source can give `maxBytes`, the most bytes that a job reads of it. `checkSources` gives the error `bad-max-bytes` for a value that is not a whole number of 1 or more. `checkQuotes` takes the sources that a job read only in part, and gives each of their quotes the error `quote-source-cut`.
