---
"@mark1russell7/guidebook": patch
"@mark1russell7/guidebook-preparedness": patch
---

A cited unit has the new optional field `url`: the address of the cited page inside its source, for example one article of an encyclopedia. The gate refuses an address with no `https:` or `http:`, and an address on a host that is not the host of the source. The new function `citedUrl` gives the address that a citation links to: the `url` of the unit, else the address of its source.

Each of the 317 units of the preparedness guidebook from Wikipedia now has the address of the article that its locator names. A test holds the address and the locator together.
