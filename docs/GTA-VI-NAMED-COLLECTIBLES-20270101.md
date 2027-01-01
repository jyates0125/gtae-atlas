# Named collectible search · 2027-01-01

Baseline: PR #556 c6861c62723b4398ffe3da58e14f6b6078da80a6. Prior map and landmark geometry, identities, chapters and private GTA V cleanup unchanged.

Original coordinates: CC BY 4.0 Open GTA 6 Map / fbritoferreira, pinned revision 32f9e9e1b8ee8b47d18e18d5a0369f989e968343. Existing approved v2 rows retained byte-equivalent as data; v3 adds an identity index only. No new coordinates inferred.

Identity references: PowerPyx collectible card sets and magazines/books/comics guides; TwiceGaming guide card names/variants cross-check. Card identity is accepted only if explicit set and name/variant match after case/punctuation normalization, or the name has only one slot in that set. Unspecified multicolour variants remain unresolved. Non-matching references remain provisional, excluded from unique identity totals. Reading title spelling/number/prefix aliases normalized, separate from styles and numbered swaps. No walkthrough prose copied.

18 card sets, 480 reported unique slots, 321 mapped named identities in 421 source-reported spots. Original 597 candidate card spots retained; candidate annotations and alternative copies are not extra completion slots. All 27 reading titles identified over 142 reported map spots; 7 numbered swap boxes mapped; 39 style-magazine candidate spots remain separate. No independently verified gameplay coordinates or guaranteed availability. 159 card identities still require unambiguous colour/identity crosswalk, additional coordinate validation or both.

Sources:
- https://www.powerpyx.com/gta-6-all-collectible-card-sets-locations/
- https://twicegaming.com/guides/gta-6-collectible-cards
- https://www.powerpyx.com/gta-6-all-magazines-books-comics-locations/
- https://gtaplaybook.com/gta6/answers/magazines/

UI: opt-in finder with set selector and individual title/variant map focus; existing search uses canonical tags. Browser test covers selection and map focus. Parent rollback path: retain v2 pack and exact #556 commit.

Source attribution: consolidated on atlas-credits.html#vi-discovery-sources; no external research links in the VI discovery legend. Record-level provenance and provisional status retained.
