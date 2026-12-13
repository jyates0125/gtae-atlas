# December 13 map review

Development base ac07db2. Integrates map work from e48ee0d through 7f53294 on #523, plus its focused rotation test dependency. Garage work stays separate. Preserve the December 13 feed, reviewed GTADB snapshot and independent Story and Online IDs. No new coordinates or third-party art.

The old renderer saved untouched defaults. Migrate only the two exact former sets once. An intentional identical set is indistinguishable, so retain a restore action. Verify fresh Story and VI show 8 each, Online uses current mainland pins and a saved empty view stays empty. Check both vertical gestures and Choose pins on Safari before promotion. Roll back with a revert of this batch, retaining local preferences.

## Reference notes

- [Clovers](https://thegta.wiki/wiki/collectibles/) and [Yuanbao](https://thegta.wiki/wiki/yuanbao/). The combined clover data does not establish the currently available golden balloon. Neither event is activated by calendar guesswork.
- [Still Slipping](https://www.gamesradar.com/gta-online-antennas-locations-still-slipping/) was a limited radio repair event. Keep the historic sites separate from signal jammers.
- [Simeon](https://thegta.wiki/wiki/simeons-export-requests/) and [Exotic Exports](https://thegta.wiki/wiki/exotic-exports-gta-online/) depend on the player. Use the SMS matcher and the in-game Auto Shop board. No public spawn claim.
