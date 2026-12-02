# Dec 1 — picture-first catalog continuation

Owner correction: matching pictures must be displayed directly on cards, not outbound picture links. Reuse the saved 178 image URL mappings from #460 without crawling or downloading that source again; two individually inspected alternate GTA Wiki images (Vitello and Thrax) are included. 98 unresolved IDs are listed in docs/evidence/vi-missing-picture-ids-dec01.json. No 3D changes, no production changes. The candidate uses lazy external image references, not copied binary assets. Existing source vi.gtax.dev prohibits substantial copying/scraping of its data; no new requests to its catalog or ingestion script were made. Existing references are not blanket reuse permission and public release remains subject to source/rights review. GTA Wiki images are credited to Rockstar Games via GTA Wiki; screenshots are not identity or license proof. Missing images show a truthful status, not repeated generic art. Subsequent research uses alternative sources. Production and rotations remain untouched.


## Subsequent image acquisition
Four individual in-game vehicle-list pictures were fetched and visually inspected from GTA Rookie: Animus, Bison 3800, Shifter, and '82 Crawler. The candidate now references 184 pictures; 94 records remain. No original catalog IDs were imported from this source; existing Atlas IDs are retained. No repeated crawl of vi.gtax.dev. Rockstar's fan-content policy (https://support.rockstargames.com/articles/7bNaeoMFTV0iUDGhStTXvz/policy-on-posting-copyrighted-rockstar-games-material) generally tolerates certain noncommercial non-spoiler fan use, not a blanket image license. Public release remains subject to review. No changes to production or rotations.


## Additional screenshot batch
Six individually inspected screenshots: Akane, Apoc, Arcturus '93, Allander, Gresley XT, Bogan. Existing Atlas IDs, centralized source credits, remote image references only. 190 references; 88 outstanding. Owner requests prompt removal on a legitimate rights-holder request; this is not a license substitute. Each registry entry is separately removable. Production and rotations unchanged.


## Next batch and regression repair
Nine individual source-page image links opened and inspected: Chavos XS, Feroci '98, Greta, Grouse '92, Schafter S, Sungrazer '61, Transient, Stallion '68, Vamos '74. 199 total picture references, 79 unmatched. Previous CI vehicle-worlds job 143196332607 failed because the gallery removed the gameplay Research source link. Restored the original gameplay evidence link (not a picture-only substitute); image attribution stays centralized. Updated the controlled gallery browser regression to assert both failed-image unavailable and successful-image display, preserving GTA V concept fallback. Registered the image inventory contract in existing focused CI. No unrelated 3D or rotation changes.


## Consolidated batch
13 individually opened image URLs: 11 game-list screenshots plus two reported screenshot identities (Mamba GT and Nimbe). 212 references; 66 remaining. No asset binary copying or new data extraction scripts. Previous vehicle-worlds run failed from a truncated Python assertion; restored the complete exact source assertion and reset fixture state. CI must rerun before integration.


## Next consolidated image batch
13 individual image URLs opened and visually inspected against linked vehicle detail pages: 10 in-game vehicle-list pictures (Moocher, Shuttle, Sojourn, Youga, Comet '88, Volatus, Taxi, Baller, Sandking XT, Riata), and three screenshots (Zoot reported, Police Montagne and Lifeguard Montagne partial views). 225 references, 53 uncovered. Existing Atlas IDs retained, source attribution generated on Credits. No duplicate URLs. No additional source catalog copying or image binary import. Production/rotation/3D unchanged.


## Independent image batch — GamesDB
Ten individual vehicle detail pages and their image files opened and visually inspected. Consistent isolated vehicle views, 512×256. Atlas catalog IDs, names, variant boundaries and saved progress remain unchanged. No external stats, descriptions or IDs imported. Image credits use each source page. 235 references, 43 uncovered. No production, rotation or 3D changes. Browser rendering remains subject to CI and preview verification.


## Release preparation — additional individually opened image files
13 image files opened and visually inspected on their individual model sources. 10 clean in-game vehicle images (Infernus, Sentinel, Spritz, Trotter, Boomazoom, Immortal BMX, Ghost Cruiser, Millionaire BMX, Pumper, Candyman Scorcher); official GTA+ Elegy image; partial official Riata view; restored Axanthic Transgressor variant explicitly labeled. 248 references, 30 unmatched. Preserve original Atlas names, IDs, gameplay evidence and save keys. User plans site update after this batch; production still unchanged. Need exact-head browser checks and release-only comparison to prevent paused 3D changes from entering main.


## Site update checkpoint
Added two individually opened and visually inspected ESO Wiki image references (D7700 and Bus). 250 unique image URLs, 28 unresolved. Removed stray duplicated Python test suffix after browser.close() that caused CI syntax failures. Keep the Atlas names, IDs and saved collection state. Later improve weaker images and collect source-backed registration costs, sell values, spawn locations, chapter unlocks and customization eligibility. Do not infer absent fields or mix V/VI. No FORGE expansion or rotation changes. Public deployment unchanged; exact-head CI pending.


## Eight individually inspected image files from wider source search
Added Como, Lifta, Golfer, Bison Monster, Airboat, Elegy, Impaler and Buffalo STX Pursuit. Each image opened directly on Dec 1 and visually inspected. GTABase uses Elegy '90 and Impaler '80 labels for corresponding source pages; preserve Atlas IDs and names and disclose source name differences. Police screenshot is a likely identification, not confirmed. Allander Taxi source image is a placeholder and was rejected. 258 unique image references, 20 unresolved. Research leads for next pass: GTA6Toolkit, GTA6 Emergency, SixTrack and CutsceneWire (source-specific image credits and permissions). No production changes.


## Dated source return index
See [vehicle source index — December 1, 2026](evidence/vi-vehicle-source-index-2026-12-01.json) for the database links and future FORGE research leads. Preserve the shared image references; do not treat images as editable mesh assets. No FORGE implementation changes.


## Final gap search — Dec 1
Five images opened directly and visually inspected: Lapwing 300-H, Sabre Turbo, small Tow Truck, Police Cruiser Interceptor, Lure Predator L20S. Source page labels distinguish trailer crops from in-game screenshots. L20S is a specific variant of the existing generic Lure Predator record. No AI-enhanced or GTA V substitutes used. 263 image references, 15 remaining. GTA6 Motors terms forbid bulk copying of database/text; five individual image URL references are not a database import. Creado/Ganado identity overlap needs reconciliation before adding another image, Allander Taxi and Sovereign Police image placeholders rejected, legacy Alpha evidence may be rumor only. Source index extended. No production changes; CI pending.


## Dec 1 — final model reconciliation and test repair
Added two actual source images opened visually: GTABase Buffalo Police Cruiser (partial view) and GTA6Car Wiki Creado (obstructed trailer crop, unverified identity). 265 image references; 13 uncovered. GTABase cross-game links suggest Cheetah Classic corresponds to Cheetah '95, Oceanic to Stanier '55 and Dinghy 2-seater to Como; these already have Atlas records. Do not duplicate images or silently merge save IDs; retain these as reconciliation leads. Source references: https://www.gtabase.com/gta-6/vehicles/cheetah-classic ; https://www.gtabase.com/gta-6/vehicles/vapid-stanier-55 ; https://www.gtabase.com/vehicles/gta-6/dinghy . Fixed vehicle-worlds timeout at line 89: the aborted VI image can disappear before the test tries to force eager loading, so use nonblocking evaluate_all before asserting unavailable state. CI rerun required. No production, FORGE or rotation changes.


## Consolidated release candidate — Dec 1
Two direct image URLs opened and inspected: Allander Taxi (clear yellow Good Time Taxi screenshot, GTA6WIKI source credits GTA Wiki/Rockstar) and Sheriff SUV (dark partial rear view from official trailer, reported name). 267 distinct references, 11 uncovered. Sovereign 107 Police source https://www.wikigtavi.com/vehicles/police-motorcycle explicitly labels image a placeholder concept and is excluded. Dinghy (2-seater) exact identity remains unresolved according to https://gtadb.net/gta-6/vehicles/dinghy-2-seater/; no silent aliases. Remaining legacy names should be checked against post-launch gameplay, not filled with GTA V artwork. Owner instruction: consolidate changes, validate once for release, do not manually rerun successful unrelated tests. Preserve required CI gates; no workflow changes or manual reruns in this batch. Production, FORGE and rotations unchanged.


## Standing owner instruction: cross-game reference pictures
When a vehicle appears in both games, use the best available matching picture from either game if the VI picture is missing; explicitly label the original game, preserve Atlas names/IDs, and replace with a VI picture when available. Do not reopen this decision or use unrelated vehicles. Sovereign 107 Police: GTA V Police Bike reference via GTABase. 268 image references, 10 uncovered. No manual unrelated test reruns. Production, rotations and FORGE unchanged.


## Complete reference coverage — Dec 1
All 278 existing catalog IDs now have distinct picture URLs. Nine of the last ten use the already-integrated Stuyk GTA V image archive, whose README recommends jsDelivr; exact filenames verified against the GitHub tree. Feltzer correctly maps to feltzer2 (not the older incorrect feltzer archive key). Blaze/Blazer and Dinghy VI identity remain tentative. Oceanic uses an actual historical GTA Vice City image opened directly; https://www.gtabase.com/gta-vice-city/vehicles/oceanic and https://gtadb.net/gta-6/vehicles/oceanic/ cross-reference the related VI Stanier '55; keep existing names and IDs intact. All fallback labels disclose origin and do not claim GTA VI confirmation. 278 references is not a claim that every picture is a VI screenshot or that every remote URL renders. Recheck actual image loading on preview and replace interim references with verified VI images later. No manual test reruns; required CI starts automatically on this commit. Production, rotations and FORGE unchanged.
