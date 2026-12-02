import json,re,pathlib
root=pathlib.Path('.')
seed=json.loads((root/'atlas90-seed.json').read_text())
js=(root/'atlas4714-vi-vehicle-visuals.js').read_text()
records=json.loads(re.search(r'const records=Object\.freeze\((\{[\s\S]*?\})\);',js).group(1))
for id,slug,hash in [["vi_ganado70","ganado-70","51cda5aadee9ffdd"],["vi_elegy_90","elegy-90","859097083ac977dd"],["vi_buccaneer","buccaneer","b1258009c048d171"]]:
    assert id in {r['forgeId'] for r in seed['vi']}
    assert records[id]['url']=='https://vi.gtax.dev/images/vehicles/large/'+hash+'.webp'
    assert records[id]['source']=='https://vi.gtax.dev/vehicles/'+slug
    assert records[id]['kind']=='community'
for id,slug,hash in [["vi_coquette","coquette","34b1189106dd4a79"],["vi_coquette_d10","coquette-d10","7cde02d2c3d25d18"],["vi_emerus","emerus","dd2fd04febe387f1"],["vi_dominator_asp","dominator-asp","754ff2bf85bd7732"],["vi_buffalo_stx","buffalo-stx","7413ed2a9f58a14b"]]:
    assert id in {r['forgeId'] for r in seed['vi']}
    assert records[id]['url']=='https://vi.gtax.dev/images/vehicles/large/'+hash+'.webp'
    assert records[id]['source']=='https://vi.gtax.dev/vehicles/'+slug
assert len(records)==178
for id in records:
    assert id in {r['forgeId'] for r in seed['vi']}
for id in ["vi_manana","vi_tempesta","vi_aleutian","vi_alvino_v1","vi_astron","vi_avarus","vi_baller_ii","vi_bison","vi_blazer","vi_blista_compact","vi_bobcat_xl","vi_boxville","vi_buffalo","vi_deviant","vi_zorrusso","vi_dominator","vi_faggio","vi_phoenix","vi_ruiner","vi_sultan","vi_sugoi","vi_stanier_modern","vi_sentinel_xs","vi_dodo","vi_luxor","vi_shamal","vi_swift","vi_dinghy","vi_seashark","vi_tropic","vi_speeder","vi_double_t","vi_lectro","vi_sanchez","vi_nightblade","vi_cypher","vi_dorado","vi_jubilee","vi_kamacho","vi_terminus","vi_carbonizzare","vi_itali_gto","vi_itali_rsx","vi_bmx","vi_cruiser","vi_scorcher","vi_lombike","vi_carbon_rs","vi_buccaneer_custom","vi_jugular","vi_blimp","vi_burrito","vi_buzzard_attack_chopper","vi_caracara","vi_caracara_4x4","vi_chino","vi_comet_retro_custom","vi_comet_s2_cabrio","vi_contender","vi_dashound","vi_dominator_gtx","vi_dubsta","vi_duster","vi_emperor","vi_freight_train","vi_futo","vi_gauntlet_classic","vi_gauntlet_hellfire","vi_granger","vi_granger_3600lx","vi_growler","vi_hellion","vi_impaler_sz","vi_intruder","vi_jet","vi_journey","vi_landstalker_xl","vi_liberator","vi_mammatus","vi_marquis","vi_mesa","vi_mule","vi_novak","vi_omnis_e_gt","vi_outlaw","vi_packer","vi_paragon_r","vi_penumbra","vi_phantom","vi_pmp_700","vi_police_cruiser_stanier_le_","vi_police_gauntlet_interceptor","vi_police_maverick","vi_police_riot","vi_primo","vi_rancher","vi_rebel","vi_rebla_gts","vi_rental_shuttle_bus","vi_rubble","vi_rumpo","vi_sandking_xl","vi_schafter_v12","vi_sea_sparrow","vi_seminole_frontier","vi_sentinel_classic","vi_slamvan","vi_sovereign","vi_speedo","vi_stratum","vi_supervolito","vi_tailgater","vi_toros","vi_tulip","vi_tulip_m_100","vi_vectre","vi_verus","vi_vigero_zx_convertible","vi_walton_l35","vi_windsor","vi_yosemite_1500","vi_youga_classic","vi_zombie_chopper","vi_bison_900_95","vi_asterope_gz","vi_xls","vi_baller_st_d","vi_fr36","vi_8f_drafter","vi_neon","vi_windsor_drop","vi_lowline","vi_parkland_71","vi_bobcat_500_55","vi_dominator_gt","vi_yosemite_67","vi_raiden","vi_v_str","vi_cavalcade_xl","vi_montagne","vi_bandito_77","vi_youga_xl_79","vi_esskey","vi_biff","vi_hauler","vi_ambulance_90s","vi_bison_1800_police","vi_granger_police","vi_granger_taxi","vi_airtug","vi_dump","vi_mallard","vi_valkyrie","vi_picador_72","vi_reclaimer"]:
    assert records[id]['url'].startswith('https://vi.gtax.dev/images/vehicles/')
    assert records[id]['source'].startswith('https://vi.gtax.dev/vehicles/')
gallery=(root/'atlas90-gallery.js').read_text()
assert "if(r.kind==='vehicles6'){img.onload=null;img.onerror=null;img.remove()" in gallery
assert "if(root.dataset.imageState!=='unavailable')photo.append(img)" in gallery
print('PASS bulk VI vehicle references, no VI generic fallback')
