/* Atlas 47.1.4: reviewed links, not imported game geometry. */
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
  }
});
window.JuraViVehicleVisuals=Object.freeze({get(id){return Object.hasOwn(records,id)?Object.freeze({...records[id]}):null},entries(){return Object.entries(records).map(([id,v])=>[id,{...v}])}});
})();
