/* Previously saved image URL references; no downloaded images or acquisition crawler. */
(()=>{'use strict';
const records=Object.freeze({
  "vi_manchez": {
    "url": "https://vi.gtax.dev/images/vehicles/large/818babb5afbad3f5.webp",
    "source": "https://vi.gtax.dev/vehicles/manchez",
    "label": "GTA VI community visual reference",
    "kind": "community"
  },
  "vi_squalo": {
    "url": "https://vi.gtax.dev/images/vehicles/large/192b0fd6bbb9b139.webp",
    "source": "https://vi.gtax.dev/vehicles/squalo",
    "label": "GTA VI community visual reference",
    "kind": "community"
  },
  "vi_dominator67_buggy": {
    "url": "https://vi.gtax.dev/images/vehicles/large/08bddd56d88c9827.webp",
    "source": "https://vi.gtax.dev/vehicles/dominator-67-buggy",
    "label": "GTA VI community visual reference",
    "kind": "community"
  },
  "vi_banshee": {
    "url": "https://vi.gtax.dev/images/vehicles/large/2495774e61189cc0.webp",
    "source": "https://vi.gtax.dev/vehicles/banshee",
    "label": "GTA VI community visual reference",
    "kind": "community"
  },
  "vi_bati_801": {
    "url": "https://vi.gtax.dev/images/vehicles/large/04e51d546addd832.webp",
    "source": "https://vi.gtax.dev/vehicles/bati-801",
    "label": "GTA VI community visual reference",
    "kind": "community"
  },
  "vi_enduro": {
    "url": "https://vi.gtax.dev/images/vehicles/large/003430200d87b219.webp",
    "source": "https://vi.gtax.dev/vehicles/enduro",
    "label": "GTA VI community visual reference",
    "kind": "community"
  },
  "vi_maverick": {
    "url": "https://vi.gtax.dev/images/vehicles/large/a4f875ddf80b0058.webp",
    "source": "https://vi.gtax.dev/vehicles/maverick",
    "label": "GTA VI community visual reference",
    "kind": "community"
  },
  "vi_airboat_09": {
    "url": "https://vi.gtax.dev/images/vehicles/large/3a6f1bb201ddadf7.webp",
    "source": "https://vi.gtax.dev/vehicles/airboat-09",
    "label": "GTA VI community visual reference",
    "kind": "community"
  },
  "vi_bison_1800": {
    "url": "https://vi.gtax.dev/images/vehicles/large/9f3dbefcf681874d.webp",
    "source": "https://vi.gtax.dev/vehicles/bison-1800",
    "label": "GTA VI community visual reference",
    "kind": "community"
  },
  "vi_furia": {
    "url": "https://vi.gtax.dev/images/vehicles/large/f4865513239a9acb.webp",
    "source": "https://vi.gtax.dev/vehicles/furia",
    "label": "GTA VI community visual reference",
    "kind": "community"
  },
  "vi_cheetah95": {
    "url": "https://vi.gtax.dev/images/vehicles/large/3b761b0404ea5149.webp",
    "source": "https://vi.gtax.dev/vehicles/cheetah-95",
    "label": "GTA VI community visual reference",
    "kind": "community"
  },
  "vi_stanier55": {
    "url": "https://vi.gtax.dev/images/vehicles/large/544dd4cdab177bb6.webp",
    "source": "https://vi.gtax.dev/vehicles/stanier-55",
    "label": "GTA VI community visual reference",
    "kind": "community"
  },
  "vi_crest_kayak": {
    "url": "https://www.rockstargames.com/VI/_next/static/media/ULTIMATE_EDITION_SAFEHOUSE_VEHICLES_03.0c9.qtpdi.tf..jpg?akim=1&imdensity=1&imwidth=3840",
    "source": "https://www.rockstargames.com/VI/media/screenshots",
    "label": "Official edition screenshot · image availability not confirmed",
    "kind": "official"
  },
  "vi_ganado_retro": {
    "url": "https://www.rockstargames.com/VI/_next/static/media/ULTIMATE_EDITION_VAPID_GANADO_RETRO_BUILD_01.062dgvkwdynw5.jpg?akim=1&imdensity=1&imwidth=3840",
    "source": "https://www.rockstargames.com/VI/media/screenshots",
    "label": "Official edition screenshot · image availability not confirmed",
    "kind": "official"
  },
  "vi_tailgater_s": {
    "url": "https://vi.gtax.dev/images/vehicles/large/fb7fe6147e7840cc.webp",
    "source": "https://vi.gtax.dev/vehicles/tailgater-s",
    "label": "GTA VI community visual reference",
    "kind": "community"
  },
  "vi_ganado70": {
    "url": "https://vi.gtax.dev/images/vehicles/large/51cda5aadee9ffdd.webp",
    "source": "https://vi.gtax.dev/vehicles/ganado-70",
    "label": "GTA VI community visual reference",
    "kind": "community"
  },
  "vi_elegy_90": {
    "url": "https://vi.gtax.dev/images/vehicles/large/859097083ac977dd.webp",
    "source": "https://vi.gtax.dev/vehicles/elegy-90",
    "label": "GTA VI community visual reference",
    "kind": "community"
  },
  "vi_buccaneer": {
    "url": "https://vi.gtax.dev/images/vehicles/large/b1258009c048d171.webp",
    "source": "https://vi.gtax.dev/vehicles/buccaneer",
    "label": "GTA VI community visual reference",
    "kind": "community"
  },
  "vi_coquette": {
    "url": "https://vi.gtax.dev/images/vehicles/large/34b1189106dd4a79.webp",
    "source": "https://vi.gtax.dev/vehicles/coquette",
    "label": "GTA VI community visual reference",
    "kind": "community"
  },
  "vi_coquette_d10": {
    "url": "https://vi.gtax.dev/images/vehicles/large/7cde02d2c3d25d18.webp",
    "source": "https://vi.gtax.dev/vehicles/coquette-d10",
    "label": "GTA VI community visual reference",
    "kind": "community"
  },
  "vi_emerus": {
    "url": "https://vi.gtax.dev/images/vehicles/large/dd2fd04febe387f1.webp",
    "source": "https://vi.gtax.dev/vehicles/emerus",
    "label": "GTA VI community visual reference",
    "kind": "community"
  },
  "vi_dominator_asp": {
    "url": "https://vi.gtax.dev/images/vehicles/large/754ff2bf85bd7732.webp",
    "source": "https://vi.gtax.dev/vehicles/dominator-asp",
    "label": "GTA VI community visual reference",
    "kind": "community"
  },
  "vi_buffalo_stx": {
    "url": "https://vi.gtax.dev/images/vehicles/large/7413ed2a9f58a14b.webp",
    "source": "https://vi.gtax.dev/vehicles/buffalo-stx",
    "label": "GTA VI community visual reference",
    "kind": "community"
  },
  "vi_manana": {
    "url": "https://vi.gtax.dev/images/vehicles/29094d3c0fae30cc.webp",
    "source": "https://vi.gtax.dev/vehicles/manana",
    "label": "GTA VI community visual reference",
    "kind": "community"
  },
  "vi_tempesta": {
    "url": "https://vi.gtax.dev/images/vehicles/3b7f1dfca147b9b1.webp",
    "source": "https://vi.gtax.dev/vehicles/tempesta",
    "label": "GTA VI community visual reference",
    "kind": "community"
  },
  "vi_aleutian": {
    "url": "https://vi.gtax.dev/images/vehicles/f072bcdf7254da10.webp",
    "source": "https://vi.gtax.dev/vehicles/aleutian",
    "label": "GTA VI community visual reference",
    "kind": "community"
  },
  "vi_alvino_v1": {
    "url": "https://vi.gtax.dev/images/vehicles/186e60d4d71e81b4.webp",
    "source": "https://vi.gtax.dev/vehicles/alvino-v1",
    "label": "GTA VI community visual reference",
    "kind": "community"
  },
  "vi_astron": {
    "url": "https://vi.gtax.dev/images/vehicles/47e5a1e9ce2e38da.webp",
    "source": "https://vi.gtax.dev/vehicles/astron",
    "label": "GTA VI community visual reference",
    "kind": "community"
  },
  "vi_avarus": {
    "url": "https://vi.gtax.dev/images/vehicles/5f99b29ca094a4cd.webp",
    "source": "https://vi.gtax.dev/vehicles/avarus",
    "label": "GTA VI community visual reference",
    "kind": "community"
  },
  "vi_baller_ii": {
    "url": "https://vi.gtax.dev/images/vehicles/aaf300536fc8359a.webp",
    "source": "https://vi.gtax.dev/vehicles/baller-ii",
    "label": "GTA VI community visual reference",
    "kind": "community"
  },
  "vi_bison": {
    "url": "https://vi.gtax.dev/images/vehicles/09886c10836a3d01.webp",
    "source": "https://vi.gtax.dev/vehicles/bison",
    "label": "GTA VI community visual reference",
    "kind": "community"
  },
  "vi_blazer": {
    "url": "https://vi.gtax.dev/images/vehicles/4b9d5a94ab8727ec.webp",
    "source": "https://vi.gtax.dev/vehicles/blazer",
    "label": "GTA VI community visual reference",
    "kind": "community"
  },
  "vi_blista_compact": {
    "url": "https://vi.gtax.dev/images/vehicles/146c152451f5d280.webp",
    "source": "https://vi.gtax.dev/vehicles/blista-compact",
    "label": "GTA VI community visual reference",
    "kind": "community"
  },
  "vi_bobcat_xl": {
    "url": "https://vi.gtax.dev/images/vehicles/6e296f5b96bfe614.webp",
    "source": "https://vi.gtax.dev/vehicles/bobcat-xl",
    "label": "GTA VI community visual reference",
    "kind": "community"
  },
  "vi_boxville": {
    "url": "https://vi.gtax.dev/images/vehicles/409822a358017110.webp",
    "source": "https://vi.gtax.dev/vehicles/boxville",
    "label": "GTA VI community visual reference",
    "kind": "community"
  },
  "vi_buffalo": {
    "url": "https://vi.gtax.dev/images/vehicles/f8e3fcfe1ba326f8.webp",
    "source": "https://vi.gtax.dev/vehicles/buffalo",
    "label": "GTA VI community visual reference",
    "kind": "community"
  },
  "vi_deviant": {
    "url": "https://vi.gtax.dev/images/vehicles/24f7ab48f464c563.webp",
    "source": "https://vi.gtax.dev/vehicles/deviant",
    "label": "GTA VI community visual reference",
    "kind": "community"
  },
  "vi_zorrusso": {
    "url": "https://vi.gtax.dev/images/vehicles/f0c04b762b27671b.webp",
    "source": "https://vi.gtax.dev/vehicles/zorrusso",
    "label": "GTA VI community visual reference",
    "kind": "community"
  },
  "vi_dominator": {
    "url": "https://vi.gtax.dev/images/vehicles/8eb970bbd503aae5.webp",
    "source": "https://vi.gtax.dev/vehicles/dominator",
    "label": "GTA VI community visual reference",
    "kind": "community"
  },
  "vi_faggio": {
    "url": "https://vi.gtax.dev/images/vehicles/d45ea308b1132a81.webp",
    "source": "https://vi.gtax.dev/vehicles/faggio",
    "label": "GTA VI community visual reference",
    "kind": "community"
  },
  "vi_phoenix": {
    "url": "https://vi.gtax.dev/images/vehicles/d56a9975e7af1345.webp",
    "source": "https://vi.gtax.dev/vehicles/phoenix",
    "label": "GTA VI community visual reference",
    "kind": "community"
  },
  "vi_ruiner": {
    "url": "https://vi.gtax.dev/images/vehicles/26f48408186e5285.webp",
    "source": "https://vi.gtax.dev/vehicles/ruiner",
    "label": "GTA VI community visual reference",
    "kind": "community"
  },
  "vi_sultan": {
    "url": "https://vi.gtax.dev/images/vehicles/2f326239ca7cd363.webp",
    "source": "https://vi.gtax.dev/vehicles/sultan",
    "label": "GTA VI community visual reference",
    "kind": "community"
  },
  "vi_sugoi": {
    "url": "https://vi.gtax.dev/images/vehicles/0e428bc0400a233f.webp",
    "source": "https://vi.gtax.dev/vehicles/sugoi",
    "label": "GTA VI community visual reference",
    "kind": "community"
  },
  "vi_stanier_modern": {
    "url": "https://vi.gtax.dev/images/vehicles/3a9f280c9a48a568.webp",
    "source": "https://vi.gtax.dev/vehicles/stanier",
    "label": "GTA VI community visual reference",
    "kind": "community"
  },
  "vi_sentinel_xs": {
    "url": "https://vi.gtax.dev/images/vehicles/0bd323dc6744f789.webp",
    "source": "https://vi.gtax.dev/vehicles/sentinel-xs",
    "label": "GTA VI community visual reference",
    "kind": "community"
  },
  "vi_dodo": {
    "url": "https://vi.gtax.dev/images/vehicles/a321db43dcf98a9f.webp",
    "source": "https://vi.gtax.dev/vehicles/dodo",
    "label": "GTA VI community visual reference",
    "kind": "community"
  },
  "vi_luxor": {
    "url": "https://vi.gtax.dev/images/vehicles/2a7e361274bc8679.webp",
    "source": "https://vi.gtax.dev/vehicles/luxor",
    "label": "GTA VI community visual reference",
    "kind": "community"
  },
  "vi_shamal": {
    "url": "https://vi.gtax.dev/images/vehicles/faa27997e4b3661a.webp",
    "source": "https://vi.gtax.dev/vehicles/shamal",
    "label": "GTA VI community visual reference",
    "kind": "community"
  },
  "vi_swift": {
    "url": "https://vi.gtax.dev/images/vehicles/1e81dc0df7bb8ff8.webp",
    "source": "https://vi.gtax.dev/vehicles/swift",
    "label": "GTA VI community visual reference",
    "kind": "community"
  },
  "vi_dinghy": {
    "url": "https://vi.gtax.dev/images/vehicles/2678368985b3382f.webp",
    "source": "https://vi.gtax.dev/vehicles/dinghy",
    "label": "GTA VI community visual reference",
    "kind": "community"
  },
  "vi_seashark": {
    "url": "https://vi.gtax.dev/images/vehicles/f5c026bb7cbfa79d.webp",
    "source": "https://vi.gtax.dev/vehicles/seashark",
    "label": "GTA VI community visual reference",
    "kind": "community"
  },
  "vi_tropic": {
    "url": "https://vi.gtax.dev/images/vehicles/24853b55b081b716.webp",
    "source": "https://vi.gtax.dev/vehicles/tropic",
    "label": "GTA VI community visual reference",
    "kind": "community"
  },
  "vi_speeder": {
    "url": "https://vi.gtax.dev/images/vehicles/042f3bab23cab387.webp",
    "source": "https://vi.gtax.dev/vehicles/speeder",
    "label": "GTA VI community visual reference",
    "kind": "community"
  },
  "vi_double_t": {
    "url": "https://vi.gtax.dev/images/vehicles/65860b5daf9ec1c4.webp",
    "source": "https://vi.gtax.dev/vehicles/double-t",
    "label": "GTA VI community visual reference",
    "kind": "community"
  },
  "vi_lectro": {
    "url": "https://vi.gtax.dev/images/vehicles/e20812e0f3e5bddc.webp",
    "source": "https://vi.gtax.dev/vehicles/lectro",
    "label": "GTA VI community visual reference",
    "kind": "community"
  },
  "vi_sanchez": {
    "url": "https://vi.gtax.dev/images/vehicles/df9c0665905d7290.webp",
    "source": "https://vi.gtax.dev/vehicles/sanchez",
    "label": "GTA VI community visual reference",
    "kind": "community"
  },
  "vi_nightblade": {
    "url": "https://vi.gtax.dev/images/vehicles/cce6127add9f49a6.webp",
    "source": "https://vi.gtax.dev/vehicles/nightblade",
    "label": "GTA VI community visual reference",
    "kind": "community"
  },
  "vi_cypher": {
    "url": "https://vi.gtax.dev/images/vehicles/16d63e1e47e951ae.webp",
    "source": "https://vi.gtax.dev/vehicles/cypher",
    "label": "GTA VI community visual reference",
    "kind": "community"
  },
  "vi_dorado": {
    "url": "https://vi.gtax.dev/images/vehicles/ad876e9af0b44d1b.webp",
    "source": "https://vi.gtax.dev/vehicles/dorado",
    "label": "GTA VI community visual reference",
    "kind": "community"
  },
  "vi_jubilee": {
    "url": "https://vi.gtax.dev/images/vehicles/9a331cc1a8128a07.webp",
    "source": "https://vi.gtax.dev/vehicles/jubilee",
    "label": "GTA VI community visual reference",
    "kind": "community"
  },
  "vi_kamacho": {
    "url": "https://vi.gtax.dev/images/vehicles/a235039e27309779.webp",
    "source": "https://vi.gtax.dev/vehicles/kamacho",
    "label": "GTA VI community visual reference",
    "kind": "community"
  },
  "vi_terminus": {
    "url": "https://vi.gtax.dev/images/vehicles/d800a0634d20d5e0.webp",
    "source": "https://vi.gtax.dev/vehicles/terminus",
    "label": "GTA VI community visual reference",
    "kind": "community"
  },
  "vi_carbonizzare": {
    "url": "https://vi.gtax.dev/images/vehicles/32b466a7c917e683.webp",
    "source": "https://vi.gtax.dev/vehicles/carbonizzare",
    "label": "GTA VI community visual reference",
    "kind": "community"
  },
  "vi_itali_gto": {
    "url": "https://vi.gtax.dev/images/vehicles/9d27d1ab6093f25c.webp",
    "source": "https://vi.gtax.dev/vehicles/itali-gto",
    "label": "GTA VI community visual reference",
    "kind": "community"
  },
  "vi_itali_rsx": {
    "url": "https://vi.gtax.dev/images/vehicles/8d448854c562fefe.webp",
    "source": "https://vi.gtax.dev/vehicles/itali-rsx",
    "label": "GTA VI community visual reference",
    "kind": "community"
  },
  "vi_bmx": {
    "url": "https://vi.gtax.dev/images/vehicles/e81957f9973cb674.webp",
    "source": "https://vi.gtax.dev/vehicles/bmx",
    "label": "GTA VI community visual reference",
    "kind": "community"
  },
  "vi_cruiser": {
    "url": "https://vi.gtax.dev/images/vehicles/bcd7250dfc9494a6.webp",
    "source": "https://vi.gtax.dev/vehicles/cruiser",
    "label": "GTA VI community visual reference",
    "kind": "community"
  },
  "vi_scorcher": {
    "url": "https://vi.gtax.dev/images/vehicles/15650096cbec0164.webp",
    "source": "https://vi.gtax.dev/vehicles/scorcher",
    "label": "GTA VI community visual reference",
    "kind": "community"
  },
  "vi_lombike": {
    "url": "https://vi.gtax.dev/images/vehicles/ae08db2ba99c7871.webp",
    "source": "https://vi.gtax.dev/vehicles/lombike",
    "label": "GTA VI community visual reference",
    "kind": "community"
  },
  "vi_carbon_rs": {
    "url": "https://vi.gtax.dev/images/vehicles/ad1f430a70550792.webp",
    "source": "https://vi.gtax.dev/vehicles/carbon-rs",
    "label": "GTA VI community visual reference",
    "kind": "community"
  },
  "vi_buccaneer_custom": {
    "url": "https://vi.gtax.dev/images/vehicles/f205a907fddee2ce.webp",
    "source": "https://vi.gtax.dev/vehicles/buccaneer-custom",
    "label": "GTA VI community visual reference",
    "kind": "community"
  },
  "vi_jugular": {
    "url": "https://vi.gtax.dev/images/vehicles/7a7ba6bac3b28f80.webp",
    "source": "https://vi.gtax.dev/vehicles/jugular",
    "label": "GTA VI community visual reference",
    "kind": "community"
  },
  "vi_blimp": {
    "url": "https://vi.gtax.dev/images/vehicles/a4edbf2a61e1bc63.webp",
    "source": "https://vi.gtax.dev/vehicles/blimp",
    "label": "GTA VI community visual reference",
    "kind": "community"
  },
  "vi_burrito": {
    "url": "https://vi.gtax.dev/images/vehicles/58feecf789a57db6.webp",
    "source": "https://vi.gtax.dev/vehicles/burrito",
    "label": "GTA VI community visual reference",
    "kind": "community"
  },
  "vi_buzzard_attack_chopper": {
    "url": "https://vi.gtax.dev/images/vehicles/1a348b978fd4f5de.webp",
    "source": "https://vi.gtax.dev/vehicles/buzzard-attack-chopper",
    "label": "GTA VI community visual reference",
    "kind": "community"
  },
  "vi_caracara": {
    "url": "https://vi.gtax.dev/images/vehicles/0acc7284058c120b.webp",
    "source": "https://vi.gtax.dev/vehicles/caracara",
    "label": "GTA VI community visual reference",
    "kind": "community"
  },
  "vi_caracara_4x4": {
    "url": "https://vi.gtax.dev/images/vehicles/056505dafab02984.webp",
    "source": "https://vi.gtax.dev/vehicles/caracara-4x4",
    "label": "GTA VI community visual reference",
    "kind": "community"
  },
  "vi_chino": {
    "url": "https://vi.gtax.dev/images/vehicles/4d8acb038835cd5c.webp",
    "source": "https://vi.gtax.dev/vehicles/chino",
    "label": "GTA VI community visual reference",
    "kind": "community"
  },
  "vi_comet_retro_custom": {
    "url": "https://vi.gtax.dev/images/vehicles/129f3937aee9c1dd.webp",
    "source": "https://vi.gtax.dev/vehicles/comet-retro-custom",
    "label": "GTA VI community visual reference",
    "kind": "community"
  },
  "vi_comet_s2_cabrio": {
    "url": "https://vi.gtax.dev/images/vehicles/f952c91b59d25a9a.webp",
    "source": "https://vi.gtax.dev/vehicles/comet-s2-cabrio",
    "label": "GTA VI community visual reference",
    "kind": "community"
  },
  "vi_contender": {
    "url": "https://vi.gtax.dev/images/vehicles/25e819aecfd1f785.webp",
    "source": "https://vi.gtax.dev/vehicles/contender",
    "label": "GTA VI community visual reference",
    "kind": "community"
  },
  "vi_dashound": {
    "url": "https://vi.gtax.dev/images/vehicles/45969f13cb2ab06b.webp",
    "source": "https://vi.gtax.dev/vehicles/dashound",
    "label": "GTA VI community visual reference",
    "kind": "community"
  },
  "vi_dominator_gtx": {
    "url": "https://vi.gtax.dev/images/vehicles/f3ad08dd5939c49a.webp",
    "source": "https://vi.gtax.dev/vehicles/dominator-gtx",
    "label": "GTA VI community visual reference",
    "kind": "community"
  },
  "vi_dubsta": {
    "url": "https://vi.gtax.dev/images/vehicles/2cf1adeb54d63d38.webp",
    "source": "https://vi.gtax.dev/vehicles/dubsta",
    "label": "GTA VI community visual reference",
    "kind": "community"
  },
  "vi_duster": {
    "url": "https://vi.gtax.dev/images/vehicles/c3790c0c3950e052.webp",
    "source": "https://vi.gtax.dev/vehicles/duster",
    "label": "GTA VI community visual reference",
    "kind": "community"
  },
  "vi_emperor": {
    "url": "https://vi.gtax.dev/images/vehicles/42f961f6742c117c.webp",
    "source": "https://vi.gtax.dev/vehicles/emperor",
    "label": "GTA VI community visual reference",
    "kind": "community"
  },
  "vi_freight_train": {
    "url": "https://vi.gtax.dev/images/vehicles/86a4de3b7c652820.webp",
    "source": "https://vi.gtax.dev/vehicles/freight-train",
    "label": "GTA VI community visual reference",
    "kind": "community"
  },
  "vi_futo": {
    "url": "https://vi.gtax.dev/images/vehicles/52a7bc4e52eb65d9.webp",
    "source": "https://vi.gtax.dev/vehicles/futo",
    "label": "GTA VI community visual reference",
    "kind": "community"
  },
  "vi_gauntlet_classic": {
    "url": "https://vi.gtax.dev/images/vehicles/653e5b51cc09b1f2.webp",
    "source": "https://vi.gtax.dev/vehicles/gauntlet-classic",
    "label": "GTA VI community visual reference",
    "kind": "community"
  },
  "vi_gauntlet_hellfire": {
    "url": "https://vi.gtax.dev/images/vehicles/9d010bf43862a187.webp",
    "source": "https://vi.gtax.dev/vehicles/gauntlet-hellfire",
    "label": "GTA VI community visual reference",
    "kind": "community"
  },
  "vi_granger": {
    "url": "https://vi.gtax.dev/images/vehicles/495da8e0a0ed4b29.webp",
    "source": "https://vi.gtax.dev/vehicles/granger",
    "label": "GTA VI community visual reference",
    "kind": "community"
  },
  "vi_granger_3600lx": {
    "url": "https://vi.gtax.dev/images/vehicles/7b70f671e3f1f333.webp",
    "source": "https://vi.gtax.dev/vehicles/granger-3600lx",
    "label": "GTA VI community visual reference",
    "kind": "community"
  },
  "vi_growler": {
    "url": "https://vi.gtax.dev/images/vehicles/b8398a4791376ad2.webp",
    "source": "https://vi.gtax.dev/vehicles/growler",
    "label": "GTA VI community visual reference",
    "kind": "community"
  },
  "vi_hellion": {
    "url": "https://vi.gtax.dev/images/vehicles/760fe270eb9db0b7.webp",
    "source": "https://vi.gtax.dev/vehicles/hellion",
    "label": "GTA VI community visual reference",
    "kind": "community"
  },
  "vi_impaler_sz": {
    "url": "https://vi.gtax.dev/images/vehicles/532e341937f319cc.webp",
    "source": "https://vi.gtax.dev/vehicles/impaler-sz",
    "label": "GTA VI community visual reference",
    "kind": "community"
  },
  "vi_intruder": {
    "url": "https://vi.gtax.dev/images/vehicles/fb5ad2a360640134.webp",
    "source": "https://vi.gtax.dev/vehicles/intruder",
    "label": "GTA VI community visual reference",
    "kind": "community"
  },
  "vi_jet": {
    "url": "https://vi.gtax.dev/images/vehicles/c27db87935382163.webp",
    "source": "https://vi.gtax.dev/vehicles/jet",
    "label": "GTA VI community visual reference",
    "kind": "community"
  },
  "vi_journey": {
    "url": "https://vi.gtax.dev/images/vehicles/a9e1565ccbba4261.webp",
    "source": "https://vi.gtax.dev/vehicles/journey",
    "label": "GTA VI community visual reference",
    "kind": "community"
  },
  "vi_landstalker_xl": {
    "url": "https://vi.gtax.dev/images/vehicles/9c1db93800892235.webp",
    "source": "https://vi.gtax.dev/vehicles/landstalker-xl",
    "label": "GTA VI community visual reference",
    "kind": "community"
  },
  "vi_liberator": {
    "url": "https://vi.gtax.dev/images/vehicles/ca30900a42aa3a91.webp",
    "source": "https://vi.gtax.dev/vehicles/liberator",
    "label": "GTA VI community visual reference",
    "kind": "community"
  },
  "vi_mammatus": {
    "url": "https://vi.gtax.dev/images/vehicles/5714628adad1135e.webp",
    "source": "https://vi.gtax.dev/vehicles/mammatus",
    "label": "GTA VI community visual reference",
    "kind": "community"
  },
  "vi_marquis": {
    "url": "https://vi.gtax.dev/images/vehicles/4f87be812d876c4a.webp",
    "source": "https://vi.gtax.dev/vehicles/marquis",
    "label": "GTA VI community visual reference",
    "kind": "community"
  },
  "vi_mesa": {
    "url": "https://vi.gtax.dev/images/vehicles/92624168995f4672.webp",
    "source": "https://vi.gtax.dev/vehicles/mesa",
    "label": "GTA VI community visual reference",
    "kind": "community"
  },
  "vi_mule": {
    "url": "https://vi.gtax.dev/images/vehicles/04a43631bdb735fd.webp",
    "source": "https://vi.gtax.dev/vehicles/mule",
    "label": "GTA VI community visual reference",
    "kind": "community"
  },
  "vi_novak": {
    "url": "https://vi.gtax.dev/images/vehicles/9a016be26af7f29e.webp",
    "source": "https://vi.gtax.dev/vehicles/novak",
    "label": "GTA VI community visual reference",
    "kind": "community"
  },
  "vi_omnis_e_gt": {
    "url": "https://vi.gtax.dev/images/vehicles/7f87d472fef12db8.webp",
    "source": "https://vi.gtax.dev/vehicles/omnis-e-gt",
    "label": "GTA VI community visual reference",
    "kind": "community"
  },
  "vi_outlaw": {
    "url": "https://vi.gtax.dev/images/vehicles/446804b030db7063.webp",
    "source": "https://vi.gtax.dev/vehicles/outlaw",
    "label": "GTA VI community visual reference",
    "kind": "community"
  },
  "vi_packer": {
    "url": "https://vi.gtax.dev/images/vehicles/d364c1b7a438ff73.webp",
    "source": "https://vi.gtax.dev/vehicles/packer",
    "label": "GTA VI community visual reference",
    "kind": "community"
  },
  "vi_paragon_r": {
    "url": "https://vi.gtax.dev/images/vehicles/386893798282aa01.webp",
    "source": "https://vi.gtax.dev/vehicles/paragon-r",
    "label": "GTA VI community visual reference",
    "kind": "community"
  },
  "vi_penumbra": {
    "url": "https://vi.gtax.dev/images/vehicles/064f09c9cbee8297.webp",
    "source": "https://vi.gtax.dev/vehicles/penumbra",
    "label": "GTA VI community visual reference",
    "kind": "community"
  },
  "vi_phantom": {
    "url": "https://vi.gtax.dev/images/vehicles/cc7c07dae631b3ad.webp",
    "source": "https://vi.gtax.dev/vehicles/phantom",
    "label": "GTA VI community visual reference",
    "kind": "community"
  },
  "vi_pmp_700": {
    "url": "https://vi.gtax.dev/images/vehicles/4ca59c86208d4c5f.webp",
    "source": "https://vi.gtax.dev/vehicles/pmp-700",
    "label": "GTA VI community visual reference",
    "kind": "community"
  },
  "vi_police_cruiser_stanier_le_": {
    "url": "https://vi.gtax.dev/images/vehicles/b8d7eed82ef451b7.webp",
    "source": "https://vi.gtax.dev/vehicles/police-cruiser-stanier-le",
    "label": "GTA VI community visual reference",
    "kind": "community"
  },
  "vi_police_gauntlet_interceptor": {
    "url": "https://vi.gtax.dev/images/vehicles/c2372afb356e4b25.webp",
    "source": "https://vi.gtax.dev/vehicles/police-gauntlet-interceptor",
    "label": "GTA VI community visual reference",
    "kind": "community"
  },
  "vi_police_maverick": {
    "url": "https://vi.gtax.dev/images/vehicles/522431d326ef99b8.webp",
    "source": "https://vi.gtax.dev/vehicles/police-maverick",
    "label": "GTA VI community visual reference",
    "kind": "community"
  },
  "vi_police_riot": {
    "url": "https://vi.gtax.dev/images/vehicles/9c4660d399e6d6e7.webp",
    "source": "https://vi.gtax.dev/vehicles/police-riot",
    "label": "GTA VI community visual reference",
    "kind": "community"
  },
  "vi_primo": {
    "url": "https://vi.gtax.dev/images/vehicles/53f7d57f90897f21.webp",
    "source": "https://vi.gtax.dev/vehicles/primo",
    "label": "GTA VI community visual reference",
    "kind": "community"
  },
  "vi_rancher": {
    "url": "https://vi.gtax.dev/images/vehicles/9614fdfe1458425c.webp",
    "source": "https://vi.gtax.dev/vehicles/rancher",
    "label": "GTA VI community visual reference",
    "kind": "community"
  },
  "vi_rebel": {
    "url": "https://vi.gtax.dev/images/vehicles/020455403ce8df31.webp",
    "source": "https://vi.gtax.dev/vehicles/rebel",
    "label": "GTA VI community visual reference",
    "kind": "community"
  },
  "vi_rebla_gts": {
    "url": "https://vi.gtax.dev/images/vehicles/2abb90aab1b6ba16.webp",
    "source": "https://vi.gtax.dev/vehicles/rebla-gts",
    "label": "GTA VI community visual reference",
    "kind": "community"
  },
  "vi_rental_shuttle_bus": {
    "url": "https://vi.gtax.dev/images/vehicles/267917b29122980d.webp",
    "source": "https://vi.gtax.dev/vehicles/rental-shuttle-bus",
    "label": "GTA VI community visual reference",
    "kind": "community"
  },
  "vi_rubble": {
    "url": "https://vi.gtax.dev/images/vehicles/fcf61394b6d24d9f.webp",
    "source": "https://vi.gtax.dev/vehicles/rubble",
    "label": "GTA VI community visual reference",
    "kind": "community"
  },
  "vi_rumpo": {
    "url": "https://vi.gtax.dev/images/vehicles/24e0bbc02a3c5790.webp",
    "source": "https://vi.gtax.dev/vehicles/rumpo",
    "label": "GTA VI community visual reference",
    "kind": "community"
  },
  "vi_sandking_xl": {
    "url": "https://vi.gtax.dev/images/vehicles/7d08785bc7ddd6c5.webp",
    "source": "https://vi.gtax.dev/vehicles/sandking-xl",
    "label": "GTA VI community visual reference",
    "kind": "community"
  },
  "vi_schafter_v12": {
    "url": "https://vi.gtax.dev/images/vehicles/406a15958bb3ce6d.webp",
    "source": "https://vi.gtax.dev/vehicles/schafter-v12",
    "label": "GTA VI community visual reference",
    "kind": "community"
  },
  "vi_sea_sparrow": {
    "url": "https://vi.gtax.dev/images/vehicles/d8e255c53061e102.webp",
    "source": "https://vi.gtax.dev/vehicles/sea-sparrow",
    "label": "GTA VI community visual reference",
    "kind": "community"
  },
  "vi_seminole_frontier": {
    "url": "https://vi.gtax.dev/images/vehicles/ed0db4164aac68d4.webp",
    "source": "https://vi.gtax.dev/vehicles/seminole-frontier",
    "label": "GTA VI community visual reference",
    "kind": "community"
  },
  "vi_sentinel_classic": {
    "url": "https://vi.gtax.dev/images/vehicles/e0b2521babdc3187.webp",
    "source": "https://vi.gtax.dev/vehicles/sentinel-classic",
    "label": "GTA VI community visual reference",
    "kind": "community"
  },
  "vi_slamvan": {
    "url": "https://vi.gtax.dev/images/vehicles/91a8f36902312d69.webp",
    "source": "https://vi.gtax.dev/vehicles/slamvan",
    "label": "GTA VI community visual reference",
    "kind": "community"
  },
  "vi_sovereign": {
    "url": "https://vi.gtax.dev/images/vehicles/2327da476e7a6036.webp",
    "source": "https://vi.gtax.dev/vehicles/sovereign",
    "label": "GTA VI community visual reference",
    "kind": "community"
  },
  "vi_speedo": {
    "url": "https://vi.gtax.dev/images/vehicles/cf984d0b4d3e4506.webp",
    "source": "https://vi.gtax.dev/vehicles/speedo",
    "label": "GTA VI community visual reference",
    "kind": "community"
  },
  "vi_stratum": {
    "url": "https://vi.gtax.dev/images/vehicles/9dfc9b1f3d8283a6.webp",
    "source": "https://vi.gtax.dev/vehicles/stratum",
    "label": "GTA VI community visual reference",
    "kind": "community"
  },
  "vi_supervolito": {
    "url": "https://vi.gtax.dev/images/vehicles/774cbdee4e48a882.webp",
    "source": "https://vi.gtax.dev/vehicles/supervolito",
    "label": "GTA VI community visual reference",
    "kind": "community"
  },
  "vi_tailgater": {
    "url": "https://vi.gtax.dev/images/vehicles/99ddb91b2d26a0e8.webp",
    "source": "https://vi.gtax.dev/vehicles/tailgater",
    "label": "GTA VI community visual reference",
    "kind": "community"
  },
  "vi_toros": {
    "url": "https://vi.gtax.dev/images/vehicles/c30b2807cd18d318.webp",
    "source": "https://vi.gtax.dev/vehicles/toros",
    "label": "GTA VI community visual reference",
    "kind": "community"
  },
  "vi_tulip": {
    "url": "https://vi.gtax.dev/images/vehicles/9fba572a3f5c9cad.webp",
    "source": "https://vi.gtax.dev/vehicles/tulip",
    "label": "GTA VI community visual reference",
    "kind": "community"
  },
  "vi_tulip_m_100": {
    "url": "https://vi.gtax.dev/images/vehicles/37710adf4e6d93aa.webp",
    "source": "https://vi.gtax.dev/vehicles/tulip-m-100",
    "label": "GTA VI community visual reference",
    "kind": "community"
  },
  "vi_vectre": {
    "url": "https://vi.gtax.dev/images/vehicles/e1d01733e559a166.webp",
    "source": "https://vi.gtax.dev/vehicles/vectre",
    "label": "GTA VI community visual reference",
    "kind": "community"
  },
  "vi_verus": {
    "url": "https://vi.gtax.dev/images/vehicles/a4bac01f543debde.webp",
    "source": "https://vi.gtax.dev/vehicles/verus",
    "label": "GTA VI community visual reference",
    "kind": "community"
  },
  "vi_vigero_zx_convertible": {
    "url": "https://vi.gtax.dev/images/vehicles/a9e8ef1e057ea538.webp",
    "source": "https://vi.gtax.dev/vehicles/vigero-zx-convertible",
    "label": "GTA VI community visual reference",
    "kind": "community"
  },
  "vi_walton_l35": {
    "url": "https://vi.gtax.dev/images/vehicles/7a89a2d96784bf23.webp",
    "source": "https://vi.gtax.dev/vehicles/walton-l35",
    "label": "GTA VI community visual reference",
    "kind": "community"
  },
  "vi_windsor": {
    "url": "https://vi.gtax.dev/images/vehicles/53e0c1a8fd5c5b5e.webp",
    "source": "https://vi.gtax.dev/vehicles/windsor",
    "label": "GTA VI community visual reference",
    "kind": "community"
  },
  "vi_yosemite_1500": {
    "url": "https://vi.gtax.dev/images/vehicles/9e4e63985d3a0269.webp",
    "source": "https://vi.gtax.dev/vehicles/yosemite-1500",
    "label": "GTA VI community visual reference",
    "kind": "community"
  },
  "vi_youga_classic": {
    "url": "https://vi.gtax.dev/images/vehicles/aaf7c3ed06f3e83f.webp",
    "source": "https://vi.gtax.dev/vehicles/youga-classic",
    "label": "GTA VI community visual reference",
    "kind": "community"
  },
  "vi_zombie_chopper": {
    "url": "https://vi.gtax.dev/images/vehicles/7b8943614baee438.webp",
    "source": "https://vi.gtax.dev/vehicles/zombie-chopper",
    "label": "GTA VI community visual reference",
    "kind": "community"
  },
  "vi_bison_900_95": {
    "url": "https://vi.gtax.dev/images/vehicles/60cbd4cf164bc372.webp",
    "source": "https://vi.gtax.dev/vehicles/bison-900-95",
    "label": "GTA VI community visual reference",
    "kind": "community"
  },
  "vi_asterope_gz": {
    "url": "https://vi.gtax.dev/images/vehicles/3514f513cc36d410.webp",
    "source": "https://vi.gtax.dev/vehicles/asterope-gz",
    "label": "GTA VI community visual reference",
    "kind": "community"
  },
  "vi_xls": {
    "url": "https://vi.gtax.dev/images/vehicles/0c62b6f21f54f107.webp",
    "source": "https://vi.gtax.dev/vehicles/xls",
    "label": "GTA VI community visual reference",
    "kind": "community"
  },
  "vi_baller_st_d": {
    "url": "https://vi.gtax.dev/images/vehicles/48ef2f9930a3ef44.webp",
    "source": "https://vi.gtax.dev/vehicles/baller-st-d",
    "label": "GTA VI community visual reference",
    "kind": "community"
  },
  "vi_fr36": {
    "url": "https://vi.gtax.dev/images/vehicles/36c0379f7b416517.webp",
    "source": "https://vi.gtax.dev/vehicles/fr36",
    "label": "GTA VI community visual reference",
    "kind": "community"
  },
  "vi_8f_drafter": {
    "url": "https://vi.gtax.dev/images/vehicles/2bf02fae97f40632.webp",
    "source": "https://vi.gtax.dev/vehicles/8f-drafter",
    "label": "GTA VI community visual reference",
    "kind": "community"
  },
  "vi_neon": {
    "url": "https://vi.gtax.dev/images/vehicles/8dcbf351b697cf38.webp",
    "source": "https://vi.gtax.dev/vehicles/neon",
    "label": "GTA VI community visual reference",
    "kind": "community"
  },
  "vi_windsor_drop": {
    "url": "https://vi.gtax.dev/images/vehicles/e88e26ba2d71aa98.webp",
    "source": "https://vi.gtax.dev/vehicles/windsor-drop",
    "label": "GTA VI community visual reference",
    "kind": "community"
  },
  "vi_lowline": {
    "url": "https://vi.gtax.dev/images/vehicles/7bd49a35381da9b4.webp",
    "source": "https://vi.gtax.dev/vehicles/lowline",
    "label": "GTA VI community visual reference",
    "kind": "community"
  },
  "vi_parkland_71": {
    "url": "https://vi.gtax.dev/images/vehicles/7d80f7d4654911cf.webp",
    "source": "https://vi.gtax.dev/vehicles/parkland-71",
    "label": "GTA VI community visual reference",
    "kind": "community"
  },
  "vi_bobcat_500_55": {
    "url": "https://vi.gtax.dev/images/vehicles/96392151be7d72f6.webp",
    "source": "https://vi.gtax.dev/vehicles/bobcat-500-55",
    "label": "GTA VI community visual reference",
    "kind": "community"
  },
  "vi_dominator_gt": {
    "url": "https://vi.gtax.dev/images/vehicles/a29fd5cd29845bef.webp",
    "source": "https://vi.gtax.dev/vehicles/dominator-gt",
    "label": "GTA VI community visual reference",
    "kind": "community"
  },
  "vi_yosemite_67": {
    "url": "https://vi.gtax.dev/images/vehicles/8fc34b0398db8d62.webp",
    "source": "https://vi.gtax.dev/vehicles/yosemite-67",
    "label": "GTA VI community visual reference",
    "kind": "community"
  },
  "vi_raiden": {
    "url": "https://vi.gtax.dev/images/vehicles/ef093d77b8a0c4ea.webp",
    "source": "https://vi.gtax.dev/vehicles/raiden",
    "label": "GTA VI community visual reference",
    "kind": "community"
  },
  "vi_v_str": {
    "url": "https://vi.gtax.dev/images/vehicles/293daa600b44458f.webp",
    "source": "https://vi.gtax.dev/vehicles/v-str",
    "label": "GTA VI community visual reference",
    "kind": "community"
  },
  "vi_cavalcade_xl": {
    "url": "https://vi.gtax.dev/images/vehicles/c18983f0ffa99b05.webp",
    "source": "https://vi.gtax.dev/vehicles/cavalcade-xl",
    "label": "GTA VI community visual reference",
    "kind": "community"
  },
  "vi_montagne": {
    "url": "https://vi.gtax.dev/images/vehicles/0354b6705f4dc078.webp",
    "source": "https://vi.gtax.dev/vehicles/montagne",
    "label": "GTA VI community visual reference",
    "kind": "community"
  },
  "vi_bandito_77": {
    "url": "https://vi.gtax.dev/images/vehicles/b7a0f5ee1d9e9ef3.webp",
    "source": "https://vi.gtax.dev/vehicles/bandito-77",
    "label": "GTA VI community visual reference",
    "kind": "community"
  },
  "vi_youga_xl_79": {
    "url": "https://vi.gtax.dev/images/vehicles/8aafd0329746db6e.webp",
    "source": "https://vi.gtax.dev/vehicles/youga-xl-79",
    "label": "GTA VI community visual reference",
    "kind": "community"
  },
  "vi_esskey": {
    "url": "https://vi.gtax.dev/images/vehicles/a279cec65cd4bb7b.webp",
    "source": "https://vi.gtax.dev/vehicles/esskey",
    "label": "GTA VI community visual reference",
    "kind": "community"
  },
  "vi_biff": {
    "url": "https://vi.gtax.dev/images/vehicles/5e4216628a43c996.webp",
    "source": "https://vi.gtax.dev/vehicles/biff",
    "label": "GTA VI community visual reference",
    "kind": "community"
  },
  "vi_hauler": {
    "url": "https://vi.gtax.dev/images/vehicles/298d1fcb615add48.webp",
    "source": "https://vi.gtax.dev/vehicles/hauler",
    "label": "GTA VI community visual reference",
    "kind": "community"
  },
  "vi_ambulance_90s": {
    "url": "https://vi.gtax.dev/images/vehicles/dfca7a1fa98c0b73.webp",
    "source": "https://vi.gtax.dev/vehicles/ambulance-90s",
    "label": "GTA VI community visual reference",
    "kind": "community"
  },
  "vi_bison_1800_police": {
    "url": "https://vi.gtax.dev/images/vehicles/8c5ca8379b4a1cf5.webp",
    "source": "https://vi.gtax.dev/vehicles/bison-1800-police",
    "label": "GTA VI community visual reference",
    "kind": "community"
  },
  "vi_granger_police": {
    "url": "https://vi.gtax.dev/images/vehicles/000652bf7d2fff63.webp",
    "source": "https://vi.gtax.dev/vehicles/granger-police",
    "label": "GTA VI community visual reference",
    "kind": "community"
  },
  "vi_granger_taxi": {
    "url": "https://vi.gtax.dev/images/vehicles/1154ce5bcbb28afd.webp",
    "source": "https://vi.gtax.dev/vehicles/granger-taxi",
    "label": "GTA VI community visual reference",
    "kind": "community"
  },
  "vi_airtug": {
    "url": "https://vi.gtax.dev/images/vehicles/524bcd3de0205c74.webp",
    "source": "https://vi.gtax.dev/vehicles/airtug",
    "label": "GTA VI community visual reference",
    "kind": "community"
  },
  "vi_dump": {
    "url": "https://vi.gtax.dev/images/vehicles/7b6edd513e128dc6.webp",
    "source": "https://vi.gtax.dev/vehicles/dump",
    "label": "GTA VI community visual reference",
    "kind": "community"
  },
  "vi_mallard": {
    "url": "https://vi.gtax.dev/images/vehicles/e966bf5887efad5e.webp",
    "source": "https://vi.gtax.dev/vehicles/mallard",
    "label": "GTA VI community visual reference",
    "kind": "community"
  },
  "vi_valkyrie": {
    "url": "https://vi.gtax.dev/images/vehicles/7b342838e599faa3.webp",
    "source": "https://vi.gtax.dev/vehicles/valkyrie",
    "label": "GTA VI community visual reference",
    "kind": "community"
  },
  "vi_picador_72": {
    "url": "https://vi.gtax.dev/images/vehicles/32575b143e782277.webp",
    "source": "https://vi.gtax.dev/vehicles/picador",
    "label": "GTA VI community visual reference",
    "kind": "community"
  },
  "vi_reclaimer": {
    "url": "https://vi.gtax.dev/images/vehicles/a1b64482a56748a2.webp",
    "source": "https://vi.gtax.dev/vehicles/reclaimer",
    "label": "GTA VI community visual reference",
    "kind": "community"
  },
  "vi_vitello": {
    "url": "https://gtawiki.app/media/vehicles/pegassi-vitello.webp?w=3840",
    "source": "https://gtawiki.app/vehicles/pegassi-vitello",
    "label": "GTA VI screenshot · Rockstar Games via GTA Wiki",
    "kind": "community"
  },
  "vi_thrax": {
    "url": "https://gtawiki.app/media/vehicles/truffade-thrax.webp?w=3840",
    "source": "https://gtawiki.app/vehicles/truffade-thrax",
    "label": "GTA VI screenshot · Rockstar Games via GTA Wiki · reported identity",
    "kind": "community"
  },
  "vi_animus": {
    "url": "https://gtarookie.com/images/gta-6/vehicles/sedans/obey-animus.jpg",
    "source": "https://gtarookie.com/gta-6/vehicles/sedans/obey-animus/",
    "label": "GTA VI in-game vehicle-list screenshot · Rockstar Games via GTA Rookie",
    "kind": "community"
  },
  "vi_bison_3800": {
    "url": "https://gtarookie.com/images/gta-6/vehicles/pickups/bravado-bison-3800.jpg",
    "source": "https://gtarookie.com/gta-6/vehicles/pickups/bravado-bison-3800/",
    "label": "GTA VI in-game vehicle-list screenshot · Rockstar Games via GTA Rookie",
    "kind": "community"
  },
  "vi_shifter": {
    "url": "https://gtarookie.com/images/gta-6/vehicles/vans/vapid-shifter.jpg",
    "source": "https://gtarookie.com/gta-6/vehicles/vans/vapid-shifter/",
    "label": "GTA VI in-game vehicle-list screenshot · Rockstar Games via GTA Rookie",
    "kind": "community"
  },
  "vi_crawler_82": {
    "url": "https://gtarookie.com/images/gta-6/vehicles/suvs/82-canis-crawler.jpg",
    "source": "https://gtarookie.com/gta-6/vehicles/suvs/82-canis-crawler/",
    "label": "GTA VI in-game vehicle-list screenshot · Rockstar Games via GTA Rookie",
    "kind": "community"
  },
  "vi_akane": {
    "url": "https://gtarookie.com/images/gta-6/vehicles/coupes/declasse-akane.jpg",
    "source": "https://gtarookie.com/gta-6/vehicles/coupes/declasse-akane/",
    "label": "GTA VI in-game vehicle-list screenshot · Rockstar Games via GTA Rookie",
    "kind": "community"
  },
  "vi_apoc": {
    "url": "https://gtarookie.com/images/gta-6/vehicles/coupes/ubermacht-apoc.jpg",
    "source": "https://gtarookie.com/gta-6/vehicles/coupes/ubermacht-apoc/",
    "label": "GTA VI in-game vehicle-list screenshot · Rockstar Games via GTA Rookie",
    "kind": "community"
  },
  "vi_arcturus_93": {
    "url": "https://gtarookie.com/images/gta-6/vehicles/coupes/93-dundreary-arcturus.jpg",
    "source": "https://gtarookie.com/gta-6/vehicles/coupes/93-dundreary-arcturus/",
    "label": "GTA VI in-game vehicle-list screenshot · Rockstar Games via GTA Rookie",
    "kind": "community"
  },
  "vi_allander": {
    "url": "https://gtarookie.com/images/gta-6/vehicles/suvs/karin-allander.jpg",
    "source": "https://gtarookie.com/gta-6/vehicles/suvs/karin-allander/",
    "label": "GTA VI in-game vehicle-list screenshot · Rockstar Games via GTA Rookie",
    "kind": "community"
  },
  "vi_gresley_xt": {
    "url": "https://gtarookie.com/images/gta-6/vehicles/suvs/bravado-gresley-xt.jpg",
    "source": "https://gtarookie.com/gta-6/vehicles/suvs/bravado-gresley-xt/",
    "label": "GTA VI in-game vehicle-list screenshot · Rockstar Games via GTA Rookie",
    "kind": "community"
  },
  "vi_bogan": {
    "url": "https://gtarookie.com/images/gta-6/vehicles/sedans/bravado-bogan.jpg",
    "source": "https://gtarookie.com/gta-6/vehicles/sedans/bravado-bogan/",
    "label": "GTA VI in-game vehicle-list screenshot · Rockstar Games via GTA Rookie",
    "kind": "community"
  },
  "vi_chavos_xs": {
    "url": "https://gtarookie.com/images/gta-6/vehicles/sedans/dinka-chavos-xs.jpg",
    "source": "https://gtarookie.com/gta-6/vehicles/sedans/dinka-chavos-xs/",
    "label": "GTA VI in-game vehicle-list screenshot · Rockstar Games via GTA Rookie",
    "kind": "community"
  },
  "vi_feroci_98": {
    "url": "https://gtarookie.com/images/gta-6/vehicles/sedans/98-karin-feroci.jpg",
    "source": "https://gtarookie.com/gta-6/vehicles/sedans/98-karin-feroci/",
    "label": "GTA VI in-game vehicle-list screenshot · Rockstar Games via GTA Rookie",
    "kind": "community"
  },
  "vi_greta": {
    "url": "https://gtarookie.com/images/gta-6/vehicles/sedans/bf-greta.jpg",
    "source": "https://gtarookie.com/gta-6/vehicles/sedans/bf-greta/",
    "label": "GTA VI in-game vehicle-list screenshot · Rockstar Games via GTA Rookie",
    "kind": "community"
  },
  "vi_grouse_92": {
    "url": "https://gtarookie.com/images/gta-6/vehicles/sedans/92-willard-grouse.jpg",
    "source": "https://gtarookie.com/gta-6/vehicles/sedans/92-willard-grouse/",
    "label": "GTA VI in-game vehicle-list screenshot · Rockstar Games via GTA Rookie",
    "kind": "community"
  },
  "vi_schafter_s": {
    "url": "https://gtarookie.com/images/gta-6/vehicles/sedans/benefactor-schafter-s.jpg",
    "source": "https://gtarookie.com/gta-6/vehicles/sedans/benefactor-schafter-s/",
    "label": "GTA VI in-game vehicle-list screenshot · Rockstar Games via GTA Rookie",
    "kind": "community"
  },
  "vi_sungrazer_61": {
    "url": "https://gtarookie.com/images/gta-6/vehicles/sedans/61-sirius-sungrazer.jpg",
    "source": "https://gtarookie.com/gta-6/vehicles/sedans/61-sirius-sungrazer/",
    "label": "GTA VI in-game vehicle-list screenshot · Rockstar Games via GTA Rookie",
    "kind": "community"
  },
  "vi_transient": {
    "url": "https://gtarookie.com/images/gta-6/vehicles/sedans/willard-transient.jpg",
    "source": "https://gtarookie.com/gta-6/vehicles/sedans/willard-transient/",
    "label": "GTA VI in-game vehicle-list screenshot · Rockstar Games via GTA Rookie",
    "kind": "community"
  },
  "vi_stallion_68": {
    "url": "https://gtarookie.com/images/gta-6/vehicles/muscle/68-classique-stallion.jpg",
    "source": "https://gtarookie.com/gta-6/vehicles/muscle/68-classique-stallion/",
    "label": "GTA VI in-game vehicle-list screenshot · Rockstar Games via GTA Rookie",
    "kind": "community"
  },
  "vi_vamos": {
    "url": "https://gtarookie.com/images/gta-6/vehicles/muscle/74-declasse-vamos.jpg",
    "source": "https://gtarookie.com/gta-6/vehicles/muscle/74-declasse-vamos/",
    "label": "GTA VI in-game vehicle-list screenshot · Rockstar Games via GTA Rookie",
    "kind": "community"
  },
  "vi_reclaimer_70": {
    "url": "https://gtarookie.com/images/gta-6/vehicles/pickups/70-vapid-reclaimer.jpg",
    "source": "https://gtarookie.com/gta-6/vehicles/pickups/70-vapid-reclaimer/",
    "label": "GTA VI in-game vehicle-list screenshot · Rockstar Games via GTA Rookie",
    "kind": "community"
  },
  "vi_montagne_pickup": {
    "url": "https://gtarookie.com/images/gta-6/vehicles/pickups/vapid-montagne-pickup.jpg",
    "source": "https://gtarookie.com/gta-6/vehicles/pickups/vapid-montagne-pickup/",
    "label": "GTA VI in-game vehicle-list screenshot · Rockstar Games via GTA Rookie",
    "kind": "community"
  },
  "vi_blast": {
    "url": "https://gtarookie.com/images/gta-6/vehicles/offroad/mer-can-blast.jpg",
    "source": "https://gtarookie.com/gta-6/vehicles/offroad/mer-can-blast/",
    "label": "GTA VI in-game vehicle-list screenshot · Rockstar Games via GTA Rookie",
    "kind": "community"
  },
  "vi_injection_73": {
    "url": "https://gtarookie.com/images/gta-6/vehicles/offroad/73-bf-injection.jpg",
    "source": "https://gtarookie.com/gta-6/vehicles/offroad/73-bf-injection/",
    "label": "GTA VI in-game vehicle-list screenshot · Rockstar Games via GTA Rookie",
    "kind": "community"
  },
  "vi_bulldozer": {
    "url": "https://gtarookie.com/images/gta-6/vehicles/industrial/hvy-bulldozer.jpg",
    "source": "https://gtarookie.com/gta-6/vehicles/industrial/hvy-bulldozer/",
    "label": "GTA VI in-game vehicle-list screenshot · Rockstar Games via GTA Rookie",
    "kind": "community"
  },
  "vi_hustler_32": {
    "url": "https://gtarookie.com/images/gta-6/vehicles/coupes/32-vapid-hustler.jpg",
    "source": "https://gtarookie.com/gta-6/vehicles/coupes/32-vapid-hustler/",
    "label": "GTA VI in-game vehicle-list screenshot · Rockstar Games via GTA Rookie",
    "kind": "community"
  },
  "vi_lasso_90": {
    "url": "https://gtarookie.com/images/gta-6/vehicles/coupes/90-willard-lasso.jpg",
    "source": "https://gtarookie.com/gta-6/vehicles/coupes/90-willard-lasso/",
    "label": "GTA VI in-game vehicle-list screenshot · Rockstar Games via GTA Rookie",
    "kind": "community"
  },
  "vi_zombie_bobber": {
    "url": "https://gtarookie.com/images/gta-6/vehicles/bikes/western-zombie-bobber.jpg",
    "source": "https://gtarookie.com/gta-6/vehicles/bikes/western-zombie-bobber/",
    "label": "GTA VI in-game vehicle-list screenshot · Rockstar Games via GTA Rookie",
    "kind": "community"
  },
  "vi_penumbra_ff_97": {
    "url": "https://gtarookie.com/images/gta-6/vehicles/coupes/97-maibatsu-penumbra-ff.jpg",
    "source": "https://gtarookie.com/gta-6/vehicles/coupes/97-maibatsu-penumbra-ff/",
    "label": "GTA VI in-game vehicle-list screenshot · Rockstar Games via GTA Rookie",
    "kind": "community"
  },
  "vi_sovereign_107": {
    "url": "https://gtarookie.com/images/gta-6/vehicles/bikes/western-sovereign-107.jpg",
    "source": "https://gtarookie.com/gta-6/vehicles/bikes/western-sovereign-107/",
    "label": "GTA VI in-game vehicle-list screenshot · Rockstar Games via GTA Rookie",
    "kind": "community"
  },
  "vi_cliffhanger_72": {
    "url": "https://gtarookie.com/images/gta-6/vehicles/bikes/72-western-cliffhanger.jpg",
    "source": "https://gtarookie.com/gta-6/vehicles/bikes/72-western-cliffhanger/",
    "label": "GTA VI in-game vehicle-list screenshot · Rockstar Games via GTA Rookie",
    "kind": "community"
  },
  "vi_mamba_gt_64": {
    "url": "https://gtawiki.app/media/vehicles/declasse-mamba-gt.webp?w=3840",
    "source": "https://gtawiki.app/vehicles/declasse-mamba-gt",
    "label": "GTA VI screenshot · Rockstar Games via GTA Wiki · reported model identity",
    "kind": "community"
  },
  "vi_nimbe": {
    "url": "https://gtawiki.app/media/vehicles/nagasaki-nimbe.webp?w=3840",
    "source": "https://gtawiki.app/vehicles/nagasaki-nimbe",
    "label": "GTA VI screenshot · Rockstar Games via GTA Wiki · reported model identity",
    "kind": "community"
  },
  "vi_moocher_83": {
    "url": "https://gtarookie.com/images/gta-6/vehicles/vans/83-willard-moocher.jpg",
    "source": "https://gtarookie.com/gta-6/vehicles/vans/83-willard-moocher/",
    "label": "GTA VI in-game vehicle-list screenshot · Rockstar Games via GTA Rookie",
    "kind": "community"
  },
  "vi_shuttle": {
    "url": "https://gtarookie.com/images/gta-6/vehicles/vans/vapid-shuttle.jpg",
    "source": "https://gtarookie.com/gta-6/vehicles/vans/vapid-shuttle/",
    "label": "GTA VI in-game vehicle-list screenshot · Rockstar Games via GTA Rookie",
    "kind": "community"
  },
  "vi_sojourn": {
    "url": "https://gtarookie.com/images/gta-6/vehicles/vans/bravado-sojourn.jpg",
    "source": "https://gtarookie.com/gta-6/vehicles/vans/bravado-sojourn/",
    "label": "GTA VI in-game vehicle-list screenshot · Rockstar Games via GTA Rookie",
    "kind": "community"
  },
  "vi_youga": {
    "url": "https://gtarookie.com/images/gta-6/vehicles/vans/74-bravado-youga.jpg",
    "source": "https://gtarookie.com/gta-6/vehicles/vans/74-bravado-youga/",
    "label": "GTA VI in-game vehicle-list screenshot · Rockstar Games via GTA Rookie",
    "kind": "community"
  },
  "vi_comet_88": {
    "url": "https://gtarookie.com/images/gta-6/vehicles/sports/88-pfister-comet.jpg",
    "source": "https://gtarookie.com/gta-6/vehicles/sports/88-pfister-comet/",
    "label": "GTA VI in-game vehicle-list screenshot · Rockstar Games via GTA Rookie",
    "kind": "community"
  },
  "vi_volatus": {
    "url": "https://gtarookie.com/images/gta-6/vehicles/aircraft/buckingham-volatus.jpg",
    "source": "https://gtarookie.com/gta-6/vehicles/aircraft/buckingham-volatus/",
    "label": "GTA VI in-game vehicle-list screenshot · Rockstar Games via GTA Rookie",
    "kind": "community"
  },
  "vi_taxi": {
    "url": "https://gtarookie.com/images/gta-6/vehicles/transport/taxi.jpg",
    "source": "https://gtarookie.com/gta-6/vehicles/transport/taxi/",
    "label": "GTA VI in-game vehicle-list screenshot · Rockstar Games via GTA Rookie",
    "kind": "community"
  },
  "vi_baller": {
    "url": "https://gtarookie.com/images/gta-6/vehicles/suvs/gallivanter-baller.jpg",
    "source": "https://gtarookie.com/gta-6/vehicles/suvs/gallivanter-baller/",
    "label": "GTA VI in-game vehicle-list screenshot · Rockstar Games via GTA Rookie",
    "kind": "community"
  },
  "vi_sandking_xt": {
    "url": "https://gtarookie.com/images/gta-6/vehicles/pickups/vapid-sandking-xt.jpg",
    "source": "https://gtarookie.com/gta-6/vehicles/pickups/vapid-sandking-xt/",
    "label": "GTA VI in-game vehicle-list screenshot · Rockstar Games via GTA Rookie",
    "kind": "community"
  },
  "vi_riata": {
    "url": "https://gtarookie.com/images/gta-6/vehicles/pickups/vapid-riata.jpg",
    "source": "https://gtarookie.com/gta-6/vehicles/pickups/vapid-riata/",
    "label": "GTA VI in-game vehicle-list screenshot · Rockstar Games via GTA Rookie",
    "kind": "community"
  },
  "vi_zoot_electric_scooter": {
    "url": "https://gtawiki.app/media/vehicles/zoot.webp?w=3840",
    "source": "https://gtawiki.app/vehicles/zoot",
    "label": "GTA VI screenshot · reported identity · Rockstar Games via GTA Wiki",
    "kind": "community"
  },
  "vi_montagne_police": {
    "url": "https://gtawiki.app/media/vehicles/vapid-police-montagne.webp?w=3840",
    "source": "https://gtawiki.app/vehicles/vapid-police-montagne",
    "label": "GTA VI screenshot · partial vehicle view · Rockstar Games via GTA Wiki",
    "kind": "community"
  },
  "vi_montagne_pickup_lifeguard_": {
    "url": "https://gtawiki.app/media/vehicles/vapid-montagne-pickup-lifeguard.webp?w=3840",
    "source": "https://gtawiki.app/vehicles/vapid-montagne-pickup-lifeguard",
    "label": "GTA VI screenshot · partial vehicle view · Rockstar Games via GTA Wiki",
    "kind": "community"
  },
  "vi_devanity_59": {
    "url": "https://gamesdb.gg/gta-6/images/game/vehicles/59-albany-devanity.webp",
    "source": "https://gamesdb.gg/gta-6/vehicles/59-albany-devanity",
    "label": "GTA VI vehicle image · Rockstar Games via GamesDB",
    "kind": "community"
  },
  "vi_dominator_65": {
    "url": "https://gamesdb.gg/gta-6/images/game/vehicles/65-vapid-dominator.webp",
    "source": "https://gamesdb.gg/gta-6/vehicles/65-vapid-dominator",
    "label": "GTA VI vehicle image · Rockstar Games via GamesDB",
    "kind": "community"
  },
  "vi_swamp_blaster": {
    "url": "https://gamesdb.gg/gta-6/images/game/vehicles/bravado-swamp-blaster.webp",
    "source": "https://gamesdb.gg/gta-6/vehicles/bravado-swamp-blaster",
    "label": "GTA VI vehicle image · Rockstar Games via GamesDB",
    "kind": "community"
  },
  "vi_wastelander": {
    "url": "https://gamesdb.gg/gta-6/images/game/vehicles/hvy-wastelander.webp",
    "source": "https://gamesdb.gg/gta-6/vehicles/hvy-wastelander",
    "label": "GTA VI vehicle image · Rockstar Games via GamesDB",
    "kind": "community"
  },
  "vi_aphid": {
    "url": "https://gamesdb.gg/gta-6/images/game/vehicles/bravado-aphid.webp",
    "source": "https://gamesdb.gg/gta-6/vehicles/bravado-aphid",
    "label": "GTA VI vehicle image · Rockstar Games via GamesDB",
    "kind": "community"
  },
  "vi_aerobike": {
    "url": "https://gamesdb.gg/gta-6/images/game/vehicles/endurex-aerobike.webp",
    "source": "https://gamesdb.gg/gta-6/vehicles/endurex-aerobike",
    "label": "GTA VI vehicle image · Rockstar Games via GamesDB",
    "kind": "community"
  },
  "vi_sfb_1000": {
    "url": "https://gamesdb.gg/gta-6/images/game/vehicles/nagasaki-sfb-1000.webp",
    "source": "https://gamesdb.gg/gta-6/vehicles/nagasaki-sfb-1000",
    "label": "GTA VI vehicle image · Rockstar Games via GamesDB",
    "kind": "community"
  },
  "vi_fan_e": {
    "url": "https://gamesdb.gg/gta-6/images/game/vehicles/shift-e-fan-e.webp",
    "source": "https://gamesdb.gg/gta-6/vehicles/shift-e-fan-e",
    "label": "GTA VI vehicle image · Rockstar Games via GamesDB",
    "kind": "community"
  },
  "vi_ragno": {
    "url": "https://gamesdb.gg/gta-6/images/game/vehicles/taci-ragno.webp",
    "source": "https://gamesdb.gg/gta-6/vehicles/taci-ragno",
    "label": "GTA VI vehicle image · Rockstar Games via GamesDB",
    "kind": "community"
  },
  "vi_fcr_1000": {
    "url": "https://gamesdb.gg/gta-6/images/game/vehicles/ubermacht-fcr-1000.webp",
    "source": "https://gamesdb.gg/gta-6/vehicles/ubermacht-fcr-1000",
    "label": "GTA VI vehicle image · Rockstar Games via GamesDB",
    "kind": "community"
  },
  "vi_infernus": {
    "url": "https://gamesdb.gg/gta-6/images/game/vehicles/96-pegassi-infernus.webp",
    "source": "https://gamesdb.gg/gta-6/vehicles/96-pegassi-infernus",
    "label": "GTA VI vehicle image · Rockstar Games via GamesDB",
    "kind": "community"
  },
  "vi_sentinel": {
    "url": "https://gamesdb.gg/gta-6/images/game/vehicles/85-ubermacht-sentinel.webp",
    "source": "https://gamesdb.gg/gta-6/vehicles/85-ubermacht-sentinel",
    "label": "GTA VI vehicle image · Rockstar Games via GamesDB",
    "kind": "community"
  },
  "vi_spritz": {
    "url": "https://gamesdb.gg/gta-6/images/game/vehicles/benefactor-spritz.webp",
    "source": "https://gamesdb.gg/gta-6/vehicles/benefactor-spritz",
    "label": "GTA VI vehicle image · Rockstar Games via GamesDB",
    "kind": "community"
  },
  "vi_trotter_95": {
    "url": "https://gamesdb.gg/gta-6/images/game/vehicles/95-willard-trotter.webp",
    "source": "https://gamesdb.gg/gta-6/vehicles/95-willard-trotter",
    "label": "GTA VI vehicle image · Rockstar Games via GamesDB",
    "kind": "community"
  },
  "vi_boomazoom": {
    "url": "https://gamesdb.gg/gta-6/images/game/vehicles/maibatsu-boomazoom.webp",
    "source": "https://gamesdb.gg/gta-6/vehicles/maibatsu-boomazoom",
    "label": "GTA VI vehicle image · Rockstar Games via GamesDB",
    "kind": "community"
  },
  "vi_immortal_bmx": {
    "url": "https://gamesdb.gg/gta-6/images/game/vehicles/immortal-bmx.webp",
    "source": "https://gamesdb.gg/gta-6/vehicles/immortal-bmx",
    "label": "GTA VI vehicle image · Rockstar Games via GamesDB",
    "kind": "community"
  },
  "vi_ghost_cruiser": {
    "url": "https://gamesdb.gg/gta-6/images/game/vehicles/ghost-cruiser.webp",
    "source": "https://gamesdb.gg/gta-6/vehicles/ghost-cruiser",
    "label": "GTA VI vehicle image · Rockstar Games via GamesDB",
    "kind": "community"
  },
  "vi_millionaire_bmx": {
    "url": "https://gamesdb.gg/gta-6/images/game/vehicles/millionaire-bmx.webp",
    "source": "https://gamesdb.gg/gta-6/vehicles/millionaire-bmx",
    "label": "GTA VI vehicle image · Rockstar Games via GamesDB",
    "kind": "community"
  },
  "vi_pumper": {
    "url": "https://gtarookie.com/images/gta-6/vehicles/emergency/mtl-pumper.jpg",
    "source": "https://gtarookie.com/gta-6/vehicles/emergency/mtl-pumper/",
    "label": "GTA VI in-game vehicle-list screenshot · Rockstar Games via GTA Rookie",
    "kind": "community"
  },
  "vi_candyman_scorcher": {
    "url": "https://gtarookie.com/images/gta-6/vehicles/standout-pedal-power/candyman-scorcher.jpg",
    "source": "https://gtarookie.com/gta-6/vehicles/standout-pedal-power/candyman-scorcher/",
    "label": "GTA VI in-game vehicle-list screenshot · Rockstar Games via GTA Rookie",
    "kind": "community"
  },
  "vi_venturas_blvd_elegy90": {
    "url": "https://gta6playertracker.com/media/official/site/benefit-car.webp",
    "source": "https://gta6playertracker.com/en/encyclopedia/cars/annis-venturas-blvd-elegy",
    "label": "Official Rockstar GTA+ vehicle image via GTA VI Tracker",
    "kind": "official"
  },
  "vi_riata_70": {
    "url": "https://www.gtavicecityhub.com/assets/img/vehicles/riata-classic.webp",
    "source": "https://www.gtavicecityhub.com/vehicles/riata-classic",
    "label": "Official Rockstar screenshot · partial view, reported identity via GTA VI Vice City Hub",
    "kind": "community"
  },
  "vi_transgressor_67": {
    "url": "https://static.allthings.how/wp-content/uploads/2026/11/gta-6-vehicle-axanthic-transgressor.jpg",
    "source": "https://allthings.how/gta-6-transgressor-location/",
    "label": "GTA VI Wyman restored Axanthic variant · Rockstar Games via All Things How",
    "kind": "community"
  },
  "vi_d7700": {
    "url": "https://img.eso-ui.com/9/9d/Gta-vi_vehicle_d7700.webp",
    "source": "https://wiki.eso-ui.com/index.php/GTA_6:D7700",
    "label": "GTA VI vehicle reference · Rockstar Games via ESO Wiki",
    "kind": "community"
  },
  "vi_bus": {
    "url": "https://img.eso-ui.com/c/cc/Gta-vi_vehicle_bus.webp",
    "source": "https://wiki.eso-ui.com/index.php/GTA_6:Bus",
    "label": "GTA VI vehicle reference · Rockstar Games via ESO Wiki",
    "kind": "community"
  },
  "vi_como": {
    "url": "https://www.gtabase.com/images/gta-6/vehicles/boats/como.jpg",
    "source": "https://www.gtabase.com/vehicles/gta-6/dinghy",
    "label": "GTA VI Como reference · Rockstar Games via GTABase",
    "kind": "community"
  },
  "vi_lifta": {
    "url": "https://www.gtabase.com/images/gta-6/vehicles/utility/hvy-forklift.jpg",
    "source": "https://www.gtabase.com/vehicles/gta-6/forklift",
    "label": "GTA VI Lifta reference · Rockstar Games via GTABase",
    "kind": "community"
  },
  "vi_golfer_32": {
    "url": "https://www.gtabase.com/images/gta-6/vehicles/utility/golfer-32.jpg",
    "source": "https://www.gtabase.com/gta-6/vehicles/golfer",
    "label": "GTA VI Golfer '32 reference · Rockstar Games via GTABase",
    "kind": "community"
  },
  "vi_bison_900_95_monster": {
    "url": "https://www.gtabase.com/images/gta-6/vehicles/temp/bison-900-monster-truck.jpg",
    "source": "https://www.gtabase.com/vehicles/gta-6/bison-900-monster-truck",
    "label": "GTA VI Bison 900 Monster screenshot reference · Rockstar Games via GTABase",
    "kind": "community"
  },
  "vi_airboat": {
    "url": "https://www.gtabase.com/images/gta-6/vehicles/boats/airboat-09.jpg",
    "source": "https://www.gtabase.com/vehicles/gta-6/airboat-09",
    "label": "GTA VI Airboat 09 reference · Rockstar Games via GTABase",
    "kind": "community"
  },
  "vi_elegy_retro_custom": {
    "url": "https://www.gtabase.com/images/gta-6/vehicles/coupes/annis-elegy-retro-custom.jpg",
    "source": "https://www.gtabase.com/gta-6/vehicles/elegy-retro-custom",
    "label": "GTA VI Elegy '90; source model name differs reference · Rockstar Games via GTABase",
    "kind": "community"
  },
  "vi_impaler_lx": {
    "url": "https://www.gtabase.com/images/gta-6/vehicles/sedans/impaler-lx.jpg",
    "source": "https://www.gtabase.com/vehicles/gta-6/impaler-lx",
    "label": "GTA VI Impaler '80; source model name differs reference · Rockstar Games via GTABase",
    "kind": "community"
  },
  "vi_buffalo_stx_pursuit": {
    "url": "https://gta6-emergency.com/_astro/inc-el-0010.Bd43i5AV_1ljqEq.webp",
    "source": "https://gta6-emergency.com/police-cars/",
    "label": "Rockstar gameplay screenshot via GTA6 Emergency · likely model identification",
    "kind": "community"
  },
  "vi_300_h": {
    "url": "https://gta6motors.com/img/vehicles/lapwing-300-h-gta6.webp",
    "source": "https://gta6motors.com/vehicles/lapwing-300-h/",
    "label": "GTA VI In-game hangar screenshot · Rockstar Games via GTA6 Motors",
    "kind": "community"
  },
  "vi_sabre_turbo": {
    "url": "https://gta6motors.com/img/official/declasse-sabre-turbo.webp",
    "source": "https://gta6motors.com/vehicles/declasse-sabre-turbo/",
    "label": "GTA VI Official trailer crop; community identification · Rockstar Games via GTA6 Motors",
    "kind": "community"
  },
  "vi_tow_truck_small_": {
    "url": "https://gta6motors.com/img/official/vapid-tow-truck.webp",
    "source": "https://gta6motors.com/vehicles/vapid-tow-truck/",
    "label": "GTA VI Official footage; small wrecker identification · Rockstar Games via GTA6 Motors",
    "kind": "community"
  },
  "vi_police_cruiser_interceptor_": {
    "url": "https://gta6motors.com/img/official/vapid-police-cruiser.webp",
    "source": "https://gta6motors.com/vehicles/vapid-police-cruiser/",
    "label": "GTA VI Official trailer crop; Crown Victoria-style Interceptor · Rockstar Games via GTA6 Motors",
    "kind": "community"
  },
  "vi_lure_predator": {
    "url": "https://gta6motors.com/img/vehicles/lure-predator-l20s-gta6.webp",
    "source": "https://gta6motors.com/vehicles/lure-predator-l20s/",
    "label": "GTA VI In-game screenshot of L20S variant · Rockstar Games via GTA6 Motors",
    "kind": "community"
  },
  "vi_police_buffalo_cruiser": {
    "url": "https://www.gtabase.com/images/gta-6/vehicles/temp/police-buffalo.jpg",
    "source": "https://www.gtabase.com/gta-6/vehicles/police-cruiser-buffalo",
    "label": "GTA VI partial police vehicle reference · Rockstar Games via GTABase",
    "kind": "community"
  },
  "vi_creado": {
    "url": "https://www.gta6car.wiki/_media/b07fdd14c4fc4a59ec4b-1280.webp",
    "source": "https://www.gta6car.wiki/vehicles/creado",
    "label": "Rockstar trailer reference · Creado community name; identity unverified",
    "kind": "community"
  },
  "vi_allander_taxi": {
    "url": "https://gta6wiki.eu/media/veh-karin-allander-taxi.webp",
    "source": "https://gta6wiki.eu/vehicles/karin-allander-taxi/",
    "label": "GTA VI in-game taxi screenshot · Rockstar Games via GTA6WIKI and GTA Wiki",
    "kind": "community"
  },
  "vi_sheriff_suv": {
    "url": "https://gtavicecityhub.com/assets/img/vehicles/sheriff-suv.webp",
    "source": "https://gtavicecityhub.com/vehicles/sheriff-suv",
    "label": "Rockstar launch trailer screenshot · partial rear view, reported identity via GTA VI Vice City Hub",
    "kind": "community"
  },
  "vi_sovereign_107_police": {
    "url": "https://www.gtabase.com/images/jch-optimize/ng/images_gta-5_vehicles_emergency_main_police-bike.webp",
    "source": "https://www.gtabase.com/vehicles/gta-6/sovereign-107",
    "label": "GTA V Police Bike reference · cross-game model; GTA VI appearance not yet pictured · Rockstar Games via GTABase",
    "kind": "community"
  },
  "vi_alpha": {
    "url": "https://cdn.jsdelivr.net/gh/Stuyk/gtav-image-archive@main/vehicles/alpha.webp",
    "source": "https://github.com/Stuyk/gtav-image-archive/blob/main/vehicles/alpha.webp",
    "label": "GTA V Albany Alpha · interim reference, not proof of GTA VI appearance · Rockstar Games via Stuyk GTA V Image Archive",
    "kind": "community"
  },
  "vi_cheetah_classic": {
    "url": "https://cdn.jsdelivr.net/gh/Stuyk/gtav-image-archive@main/vehicles/cheetah2.webp",
    "source": "https://github.com/Stuyk/gtav-image-archive/blob/main/vehicles/cheetah2.webp",
    "label": "GTA V Grotti Cheetah Classic · interim reference, not proof of GTA VI appearance · Rockstar Games via Stuyk GTA V Image Archive",
    "kind": "community"
  },
  "vi_blaze": {
    "url": "https://cdn.jsdelivr.net/gh/Stuyk/gtav-image-archive@main/vehicles/blazer.webp",
    "source": "https://github.com/Stuyk/gtav-image-archive/blob/main/vehicles/blazer.webp",
    "label": "GTA V Nagasaki Blazer (research-name match tentative) · interim reference, not proof of GTA VI appearance · Rockstar Games via Stuyk GTA V Image Archive",
    "kind": "community"
  },
  "vi_feltzer": {
    "url": "https://cdn.jsdelivr.net/gh/Stuyk/gtav-image-archive@main/vehicles/feltzer2.webp",
    "source": "https://github.com/Stuyk/gtav-image-archive/blob/main/vehicles/feltzer2.webp",
    "label": "GTA V Benefactor Feltzer · interim reference, not proof of GTA VI appearance · Rockstar Games via Stuyk GTA V Image Archive",
    "kind": "community"
  },
  "vi_gauntlet": {
    "url": "https://cdn.jsdelivr.net/gh/Stuyk/gtav-image-archive@main/vehicles/gauntlet.webp",
    "source": "https://github.com/Stuyk/gtav-image-archive/blob/main/vehicles/gauntlet.webp",
    "label": "GTA V Bravado Gauntlet · interim reference, not proof of GTA VI appearance · Rockstar Games via Stuyk GTA V Image Archive",
    "kind": "community"
  },
  "vi_kuruma": {
    "url": "https://cdn.jsdelivr.net/gh/Stuyk/gtav-image-archive@main/vehicles/kuruma.webp",
    "source": "https://github.com/Stuyk/gtav-image-archive/blob/main/vehicles/kuruma.webp",
    "label": "GTA V Karin Kuruma · interim reference, not proof of GTA VI appearance · Rockstar Games via Stuyk GTA V Image Archive",
    "kind": "community"
  },
  "vi_tampa": {
    "url": "https://cdn.jsdelivr.net/gh/Stuyk/gtav-image-archive@main/vehicles/tampa.webp",
    "source": "https://github.com/Stuyk/gtav-image-archive/blob/main/vehicles/tampa.webp",
    "label": "GTA V Declasse Tampa · interim reference, not proof of GTA VI appearance · Rockstar Games via Stuyk GTA V Image Archive",
    "kind": "community"
  },
  "vi_washington": {
    "url": "https://cdn.jsdelivr.net/gh/Stuyk/gtav-image-archive@main/vehicles/washington.webp",
    "source": "https://github.com/Stuyk/gtav-image-archive/blob/main/vehicles/washington.webp",
    "label": "GTA V Albany Washington · interim reference, not proof of GTA VI appearance · Rockstar Games via Stuyk GTA V Image Archive",
    "kind": "community"
  },
  "vi_dinghy_2_seater_": {
    "url": "https://cdn.jsdelivr.net/gh/Stuyk/gtav-image-archive@main/vehicles/dinghy2.webp",
    "source": "https://github.com/Stuyk/gtav-image-archive/blob/main/vehicles/dinghy2.webp",
    "label": "GTA V Nagasaki Dinghy 2-seater (VI identity not established) · interim reference, not proof of GTA VI appearance · Rockstar Games via Stuyk GTA V Image Archive",
    "kind": "community"
  },
  "vi_oceanic": {
    "url": "https://gtwfilesie.grandtheftwiki.com/Oceanic-GTAVC-front.jpg",
    "source": "https://www.grandtheftwiki.com/File:Oceanic-GTAVC-front.jpg",
    "label": "GTA Vice City Oceanic · historical reference, related VI Stanier '55 listed separately · Rockstar Games via Grand Theft Wiki",
    "kind": "community"
  }
});
window.JuraViVehicleVisuals=Object.freeze({get(id){return Object.hasOwn(records,id)?Object.freeze({...records[id]}):null},entries(){return Object.entries(records).map(([id,v])=>[id,{...v}])}});
})();
