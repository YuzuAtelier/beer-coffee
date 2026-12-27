'use strict';
// 図鑑のファイル一式を端末の中に保存し、電波がなくても開けるようにする(Service Worker)
//
// FILES は「ファイル名: 中身から計算した番号」の一覧。node tools/offline.mjs が書き直すので、手では直さない。
// 一覧が変わると、ブラウザが新しい版として取り込む。中身が番号と合うものだけを保存するため、新旧が混ざらない。
//
// 保存場所は、ブラウザの「キャッシュ」ではなく IndexedDB にしている。GitHub Pages では同じ人のアプリが
// 同じ場所を分け合い、ほかのアプリが更新のときにキャッシュを全部消すことがあるため。
// お気に入りと記録(beer-coffee-zukan)とは、別の入れ物にしてある。
const FILES = {
  'data/beer/breweries/AT.json': '98df09230b540f51',
  'data/beer/breweries/AU.json': '6970bc9c94b83b05',
  'data/beer/breweries/BE.json': '7df846af733bc63e',
  'data/beer/breweries/CH.json': 'cd380cd6da911939',
  'data/beer/breweries/CZ.json': 'b9f255d590be0c1f',
  'data/beer/breweries/DE.json': 'fb92a200598e9e83',
  'data/beer/breweries/DK.json': '7f2a6c2078217053',
  'data/beer/breweries/EE.json': '6232a266fdb12570',
  'data/beer/breweries/FR.json': '169aab9113eaa6ed',
  'data/beer/breweries/GB.json': 'd5559f966d59c2d2',
  'data/beer/breweries/GR.json': '8e05bcdb60afdb2d',
  'data/beer/breweries/HR.json': '16158f95ddf4f43a',
  'data/beer/breweries/IE.json': 'bb26947dfbcc18e2',
  'data/beer/breweries/IN.json': '41dacfe570e2b81e',
  'data/beer/breweries/IT.json': 'ddee430d4cecf430',
  'data/beer/breweries/JP.json': '781ff6783c6b5e43',
  'data/beer/breweries/LV.json': 'e0fb1cbe60921010',
  'data/beer/breweries/MX.json': 'd7fe1116758eadf0',
  'data/beer/breweries/NL.json': 'a3497b6e15b67e20',
  'data/beer/breweries/NO.json': '25fcebee8a3284cc',
  'data/beer/breweries/PL.json': 'de47db1ae390cb95',
  'data/beer/breweries/SE.json': '8071edfdab4c0caa',
  'data/beer/breweries/US.json': '2589d0ab3eafe9c3',
  'data/beer/breweries/VN.json': '4d085070da7df21b',
  'data/beer/products/AT.json': '56e084249fba061f',
  'data/beer/products/AU.json': 'ea55cf305ff54bc1',
  'data/beer/products/BE.json': '98d7226e40fa7322',
  'data/beer/products/CH.json': '7c985211ea2aa057',
  'data/beer/products/CZ.json': '8bb345a71b34b6d9',
  'data/beer/products/DE.json': 'a397c1c24abf4a86',
  'data/beer/products/DK.json': 'fe550c328a13c442',
  'data/beer/products/EE.json': 'd52718bd87e03399',
  'data/beer/products/FR.json': '00394a5802797b09',
  'data/beer/products/GB.json': '3007d1bda9dbe531',
  'data/beer/products/GR.json': 'cc19e4bf78a0f32c',
  'data/beer/products/HR.json': '64a791450b664fc5',
  'data/beer/products/IE.json': '2d6ff3b0f3f30757',
  'data/beer/products/IN.json': 'cf6d3d31863dab5c',
  'data/beer/products/IT.json': '5bec1d7d925dd1c6',
  'data/beer/products/JP.json': 'ad7a750f0e0b255e',
  'data/beer/products/LV.json': '83b6da03f4ad8a2d',
  'data/beer/products/MX.json': '3356af5d6e7d146d',
  'data/beer/products/NL.json': 'da873e2206c20d50',
  'data/beer/products/NO.json': 'b3f57e2ae260230c',
  'data/beer/products/PL.json': 'f589283e0a2d65e8',
  'data/beer/products/SE.json': 'a68282d1bb880749',
  'data/beer/products/US.json': 'd163802254fe3c16',
  'data/beer/products/VN.json': 'e909143c6e7dfd81',
  'data/beer/styles.json': 'ba0af3cf33905a7c',
  'data/coffee/origins.json': '17615edad82a681a',
  'data/coffee/processes.json': 'c92396e0b9cad30d',
  'data/coffee/products/AU.json': 'e8a4f55f2b2fd734',
  'data/coffee/products/BO.json': 'f6d806915cce106c',
  'data/coffee/products/BR.json': '96b5a018896d55ba',
  'data/coffee/products/CO.json': '8158484d4445151f',
  'data/coffee/products/CR.json': 'fcb44926df020c45',
  'data/coffee/products/EC.json': '3f317d0557613755',
  'data/coffee/products/ET.json': '33e31b6438eb6ec4',
  'data/coffee/products/GT.json': '6a900a18a373bb4f',
  'data/coffee/products/ID.json': '86e66052e83c1e51',
  'data/coffee/products/IN.json': 'c25f042056654215',
  'data/coffee/products/JP.json': '3d8a80ea455d2dcf',
  'data/coffee/products/KE.json': '58941dffd79e04f2',
  'data/coffee/products/LA.json': '727267fc12d10898',
  'data/coffee/products/MW.json': '48416d40bc4adf40',
  'data/coffee/products/MX.json': '8dbd0be48d3ddd57',
  'data/coffee/products/NI.json': 'a1123bedcdde5b88',
  'data/coffee/products/NP.json': '3b0bad83c9f3312e',
  'data/coffee/products/PA.json': '5f34964ed7fa84ed',
  'data/coffee/products/PE.json': 'c69bc426737c81ee',
  'data/coffee/products/PG.json': '77fc77e32dc41940',
  'data/coffee/products/PR.json': 'a1c1ab67e39f821e',
  'data/coffee/products/SH.json': '3d1d77f2d349dff6',
  'data/coffee/products/ST.json': '5f7333bdfff6a90d',
  'data/coffee/products/SV.json': '2df524ad380b9455',
  'data/coffee/products/TZ.json': 'ebb634ac605bc2c4',
  'data/coffee/products/US.json': 'ece2658d597c465e',
  'data/coffee/products/VE.json': 'a313623d2e961491',
  'data/coffee/products/VN.json': '38268b92e9dd887e',
  'data/coffee/products/ZA.json': '4643702f0013d5e6',
  'data/coffee/products/ZM.json': '9a8f1fc98c9da304',
  'data/coffee/varieties.json': '824dc20916c29278',
  'data/coverage.json': 'e20f0fc6f843f5ac',
  'data/photos.json': '0d54d93586c8181e',
  'data/sources.json': 'f7651599131b2532',
  'icons/apple-touch-icon.png': '1181aa7628f52172',
  'icons/icon-192.png': 'e90f424cf66d25ff',
  'icons/icon-512.png': 'be2716cb1310d943',
  'index.html': '95ab6d718ac5eee0',
  'manifest.webmanifest': '214393b1c5a65f4b',
  'photos/beer-at-engelszeller-benno.webp': '1a2ce4e60271fd51',
  'photos/beer-at-engelszeller-gregorius.webp': '58513025fa2f2554',
  'photos/beer-at-mohrenbraeu-spezial.webp': '746798698d1d42a5',
  'photos/beer-be-cantillon-grand-cru-bruocsella.webp': '577df544b4b1e42e',
  'photos/beer-be-cantillon-gueuze.webp': 'be8576abdc0a5381',
  'photos/beer-be-cantillon-kriek.webp': '2fc267b7d3e73cc3',
  'photos/beer-be-de-dolle-arabier.webp': '6ff84f39bfdd56b0',
  'photos/beer-be-de-dolle-boskeun.webp': 'a28b0ae2bac4041e',
  'photos/beer-be-de-dolle-oerbier.webp': '898f3818fd9847e4',
  'photos/beer-be-de-dolle-stille-nacht.webp': '21aea5f59633ceb0',
  'photos/beer-be-senne-stouterik.webp': 'bd8c22e921260484',
  'photos/beer-be-senne-taras-boulba.webp': '7e9aa1d0f2eb00ab',
  'photos/beer-be-senne-zinnebir.webp': '8000c4b995ae3fe7',
  'photos/beer-ch-docteur-gabs-chameau.webp': 'c1ecc38f0b524105',
  'photos/beer-ch-docteur-gabs-pepite.webp': '83736ad9982fd950',
  'photos/beer-ch-docteur-gabs-tempete.webp': '307d27234ef42909',
  'photos/beer-de-ayinger-braeuweisse.webp': 'db6fa35b04933e5e',
  'photos/beer-de-kuchlbauer-alte-liebe.webp': '5daab195ecc58644',
  'photos/beer-de-kuchlbauer-weisse.webp': 'fba4789b9df7d6ac',
  'photos/beer-de-original-leipziger-gose.webp': '05e0871faf69179c',
  'photos/beer-de-schlenkerla-rauchbier-maerzen.webp': 'a995371bc373b155',
  'photos/beer-de-stoertebeker-atlantik-ale.webp': 'bae0655aeff8c68e',
  'photos/beer-de-stoertebeker-keller-bier-1402.webp': '81665c326792121f',
  'photos/beer-de-unertl-weissbier-original.webp': '830b6a6837b7a67f',
  'photos/beer-de-wernesgruener-pils-legende.webp': '4555113ab143b3c6',
  'photos/beer-ee-a-le-coq-porter.webp': 'c159436885d3562a',
  'photos/beer-ee-a-le-coq-special.webp': '8474cd6f9b7ef0a2',
  'photos/beer-fr-page-24-barley-w.webp': 'c8c4a85b34a068df',
  'photos/beer-fr-page-24-blonde.webp': '66353a43c57fc64f',
  'photos/beer-fr-page-24-imperial-russian-stout.webp': '68ef05096af16a53',
  'photos/beer-gb-belhaven-80-shilling.webp': '6529cb2ba24b1030',
  'photos/beer-gb-bishops-finger.webp': '2ed46c620e30fed5',
  'photos/beer-gb-black-sheep-ale.webp': '8a88d3cc61abed65',
  'photos/beer-gb-jw-lees-mpa.webp': 'ec1018d3904c9665',
  'photos/beer-jp-asahi-dry-crystal.webp': 'dc8fbd2f1600e93e',
  'photos/beer-jp-asahi-kuronama.webp': '768c37114dc874f1',
  'photos/beer-jp-asahi-super-dry.webp': '100d3e28064becab',
  'photos/beer-jp-coedo-beniaka.webp': 'af8a5f0f55b1f3b6',
  'photos/beer-jp-coedo-marihana.webp': 'b259a050d9afc612',
  'photos/beer-jp-kirin-ichiban-shibori.webp': '0ca73cc8773a9d64',
  'photos/beer-jp-orion-the-draft.webp': 'b8661f60b65446e1',
  'photos/beer-jp-sapporo-black-label.webp': '25cf83c57eb65224',
  'photos/beer-jp-sapporo-classic.webp': 'c4ed798e72239d8f',
  'photos/beer-jp-sapporo-lager.webp': '9166c62337a0c759',
  'photos/beer-jp-suntory-kinmugi.webp': 'a2bcf937e7569a1c',
  'photos/beer-jp-suntory-nama.webp': '9c8ca98338883da5',
  'photos/beer-jp-suntory-perfect.webp': 'f5e431a5437771fc',
  'photos/beer-jp-suntory-premium-malts.webp': 'f4885fec1f75496e',
  'photos/beer-jp-yebisu-premium-black.webp': '8185cf3e6f1d34b8',
  'photos/beer-jp-yebisu.webp': '35784ed006970aaa',
  'photos/beer-no-aass-pilsner.webp': '15796fbb927a7aff',
  'photos/beer-no-nogne-o-india-pale-ale.webp': '2372d00bac38b3be',
  'photos/beer-us-schlafly-pale-ale.webp': 'be432f5d944c8527',
  'photos/beer-us-schlafly-summer-lager.webp': 'fae9daf077205946',
  'photos/brewery-at-mohren.webp': '1569b69e5009072c',
  'photos/brewery-at-zwettl.webp': '9682654804951252',
  'photos/brewery-be-cantillon.webp': '05bff72c071102ce',
  'photos/brewery-be-senne.webp': 'd59c3f6683aec3b4',
  'photos/brewery-ch-docteur-gabs.webp': '44fac207cce0e4d7',
  'photos/brewery-ch-turbinenbraeu.webp': '7a4cae4dbbb6bf3f',
  'photos/brewery-cz-chodovar.webp': '6ceec03803b1343b',
  'photos/brewery-de-ayinger.webp': '36247e470c24d746',
  'photos/brewery-de-kuchlbauer.webp': 'c192a4adc3463156',
  'photos/brewery-de-riegele.webp': 'ca66ad4ed4c627b3',
  'photos/brewery-de-schlenkerla.webp': 'b6e065d00b34fe17',
  'photos/brewery-de-stoertebeker.webp': '34b54d37c7d88426',
  'photos/brewery-dk-svaneke.webp': 'e181642c40244979',
  'photos/brewery-gb-batemans.webp': 'c5dada932ba2ea90',
  'photos/brewery-gb-belhaven.webp': '9eca0477ad70ab60',
  'photos/brewery-gb-black-sheep.webp': 'c0b6addbcab6ca1a',
  'photos/brewery-gb-cairngorm.webp': '5c8b9e452ac14591',
  'photos/brewery-gb-harveys.webp': '42c3c1aef19822be',
  'photos/brewery-gb-jw-lees.webp': 'b9d13660c945d65f',
  'photos/brewery-gb-shepherd-neame.webp': '78546d0ab2ab0b19',
  'photos/brewery-gb-st-peters.webp': 'cca927c8945af439',
  'photos/brewery-gb-wadworth.webp': '48bd855ba4106986',
  'photos/brewery-gb-westerham.webp': '09f48e0715a490c7',
  'photos/brewery-jp-aqula.webp': '91c423a2665cd47b',
  'photos/brewery-jp-asahi.webp': '8bcca305f7615d41',
  'photos/brewery-jp-baeren.webp': '6f9597b97aa61ed9',
  'photos/brewery-jp-kirin.webp': 'afb052df56c92728',
  'photos/brewery-jp-kizakura.webp': 'e50ba8b4b5c6c5c4',
  'photos/brewery-jp-minoh.webp': '6395a4c15b2c3deb',
  'photos/brewery-jp-sankt-gallen.webp': 'ac144094a950fddb',
  'photos/brewery-jp-sapporo.webp': 'e5d9168930d2fe2f',
  'photos/brewery-jp-suntory.webp': 'd6b561333aba334c',
  'photos/brewery-jp-ymarket.webp': '296a022700015ed8',
  'photos/brewery-nl-vandestreek.webp': '6d77118960e7e1be',
  'photos/brewery-no-aass.webp': 'c30a7a2c09048197',
  'photos/brewery-no-mack.webp': '926f4658bd2ca985',
  'photos/brewery-no-nogne-o.webp': '6a14d3c6a642fae7',
  'photos/brewery-us-schlafly.webp': 'f97adde02a77f476',
  'photos/style-abbey-beer.webp': '670df83931a35164',
  'photos/style-altbier.webp': 'dd19aa7cc174c3b3',
  'photos/style-amber-ale.webp': '14f922d04c9ed031',
  'photos/style-amber-lager.webp': '4e8a4810d78a97b9',
  'photos/style-american-ipa.webp': '23e092cac3174dbd',
  'photos/style-american-lager.webp': 'e3e9f1dd56bcba85',
  'photos/style-american-pale-ale.webp': '181fbc123988ab9e',
  'photos/style-australian-sparkling-ale.webp': '8641f9d3a7a71092',
  'photos/style-baltic-porter.webp': '366617bdc22a50da',
  'photos/style-barley-wine.webp': 'c9d5a727f96adcf0',
  'photos/style-barrel-aged-beer.webp': '0d95a9e70ce95633',
  'photos/style-bavarian-beer.webp': '9623ca94a503ee71',
  'photos/style-beer-from-bread.webp': '3d5ea3d4d4fe6d09',
  'photos/style-belgian-golden-strong-ale.webp': '7b38f7828642943e',
  'photos/style-belgian-ipa.webp': '8bd4c5cea3ac913d',
  'photos/style-berliner-weisse.webp': 'edffef840672321c',
  'photos/style-bia-hoi.webp': 'b3fda0f195b12196',
  'photos/style-biere-de-garde.webp': 'a703e43561e997ad',
  'photos/style-bitter.webp': '1beeffd992bad532',
  'photos/style-black-ipa.webp': 'e0a3481d5f30a6d4',
  'photos/style-blond.webp': '7bdf5addc219d92e',
  'photos/style-blonde-ale.webp': 'afc3ff00ac384d52',
  'photos/style-british-golden-ale.webp': 'cf07055fc3ed5a37',
  'photos/style-brown-ale.webp': '730a2bf085370390',
  'photos/style-brunswick-mum.webp': 'd81d2634351d27cd',
  'photos/style-chicha-de-jora.webp': '148bb414ed67f091',
  'photos/style-chocolate-beer.webp': 'c19513ebdce5f393',
  'photos/style-christmas-beer.webp': 'bc90663b14b43cdd',
  'photos/style-coffee-stout.webp': '3726c7d8c83f4eb1',
  'photos/style-corn-beer.webp': 'e33c1f2adc3ea1f1',
  'photos/style-craft-beer-in-japan.webp': '22afd5e093ac2372',
  'photos/style-czech-pale-lager.webp': 'b0aaac2220ae5c0d',
  'photos/style-dark-strong-ale.webp': '52b7b37ec5d8b7be',
  'photos/style-doppelbock.webp': 'f74a58e6d9d9307c',
  'photos/style-dortmunder-export.webp': '7af61b64159ee5ba',
  'photos/style-double-ipa.webp': '67c0e878a792538b',
  'photos/style-draught-beer.webp': '5cabbd74d5437726',
  'photos/style-dubbel.webp': 'd75e1f1b6dc5bea0',
  'photos/style-dunkel.webp': '22071e02deccc0c1',
  'photos/style-dunkelweizen.webp': 'e0f22c17ba0cb2d9',
  'photos/style-eisbock.webp': '25abc7ddcd1f804a',
  'photos/style-english-ipa.webp': '7ffb89ee771f5291',
  'photos/style-faro.webp': '54bd8e85f481d15c',
  'photos/style-festbier.webp': 'c158d659d4062a39',
  'photos/style-flanders-oud-bruin.webp': '1c0842ccb0356a62',
  'photos/style-flanders-red-ale.webp': 'f6c4af095d5db29f',
  'photos/style-foreign-extra-stout.webp': '47e9e3dbd0dad475',
  'photos/style-framboise.webp': 'd57e14097af40ccf',
  'photos/style-fruit-beer.webp': 'eeff6d2504c4ad0e',
  'photos/style-gluten-free-beer.webp': '0066b9d51651dcfc',
  'photos/style-gotlandsdricka.webp': 'cdde6114fa66b6a0',
  'photos/style-grodziskie.webp': 'dc0c87a54446f40f',
  'photos/style-gruit-ale.webp': '0f3735b5b0a48010',
  'photos/style-gueuze.webp': 'af3369ac7b8fdbc6',
  'photos/style-happoshu.webp': 'fee84d19979229ce',
  'photos/style-helles.webp': '8d3013081d2e12bb',
  'photos/style-hemp-beer.webp': '79d6ff6094608e9a',
  'photos/style-herfstbok.webp': 'cbc6f35330ebe847',
  'photos/style-hvidtol.webp': 'b683ba78024d39fb',
  'photos/style-imperial-stout.webp': 'fd3c8b2ad8635bee',
  'photos/style-india-pale-lager.webp': '6bb9bce6dc084cd4',
  'photos/style-irish-red-ale.webp': '9e568e1f6d8cd76a',
  'photos/style-irish-stout.webp': 'c92cd42f6dbeb822',
  'photos/style-juleol.webp': '14d14e08c87ae6c0',
  'photos/style-keut-kuit.webp': '7f2eebe87516453e',
  'photos/style-kolsch.webp': 'f655c9bf22a99240',
  'photos/style-kriek.webp': 'c5e1d4517e23c1e4',
  'photos/style-kristallweizen.webp': '2740f510e8c5d1b4',
  'photos/style-lambic.webp': '924f3c671c010b33',
  'photos/style-light-beer.webp': '8a6d80c8298dce20',
  'photos/style-low-alcohol-beer.webp': 'e980bf9822be0f5b',
  'photos/style-maibock.webp': '03c4a83121f7ef2a',
  'photos/style-malt-beer.webp': '79d04b311b415dc6',
  'photos/style-marzen.webp': '3e28e6bfcc91bb6b',
  'photos/style-mild-ale.webp': '095d191225bee8e1',
  'photos/style-munchner-bier.webp': '721347c549910a6c',
  'photos/style-new-england-ipa.webp': '8889b0f659c8bc7a',
  'photos/style-oatmeal-stout.webp': '281e565668d7f616',
  'photos/style-old-ale.webp': 'c34126aa35094ea6',
  'photos/style-oyster-stout.webp': '3f96ee71e9daebef',
  'photos/style-pale-lager.webp': '6b1430f00d08df70',
  'photos/style-pito.webp': 'a0e96757a2bd836f',
  'photos/style-porter.webp': '4d0f92ec350adb96',
  'photos/style-pumpkin-ale.webp': '061040512ee2f030',
  'photos/style-quadrupel.webp': 'd0ed93d6f44a6516',
  'photos/style-rice-beer.webp': 'f4bc6128df75caca',
  'photos/style-rye-beer.webp': 'aa1246147f80bf86',
  'photos/style-rye-ipa.webp': '542d6f6fbf17c075',
  'photos/style-sahti.webp': 'f066269873dcb2c1',
  'photos/style-saison.webp': '0f2927a52315de4f',
  'photos/style-schwarzbier.webp': '9a32eb78f2dd1877',
  'photos/style-session-ipa.webp': '0406b1d52c4e70bf',
  'photos/style-sorghum-beer.webp': '00c0e56cc2b6137e',
  'photos/style-speciale-belge.webp': '9a41e9fdd60d1beb',
  'photos/style-steinbier.webp': 'bce0b60deb60cad0',
  'photos/style-trappist-beer.webp': '7cbb2e91994d4320',
  'photos/style-tripel.webp': '94df5387453082cf',
  'photos/style-tropical-stout.webp': 'bfbc6b6eab89f19f',
  'photos/style-ukrainian-golden-ale.webp': '5409f8ebc9152a98',
  'photos/style-umqombothi.webp': 'c1646dd8d70e6dc2',
  'photos/style-vienna-lager.webp': '0b8340139a264c44',
  'photos/style-weissbier.webp': 'efb41c6659d85e70',
  'photos/style-weizenbock.webp': 'c0f7c4469e5d41e1',
  'photos/style-wheat-beer.webp': '8fe6ae010af893b7',
  'photos/style-witbier.webp': '1c65b98ba0b89b67',
  'photos/style-zoigl.webp': 'e4b3e0187d24ba0c',
  'photos/style-zwickelbier-kellerbier.webp': 'eebade416fd3a498',
};

const ROOT = new URL('./', self.location.href);
const TYPES = { html: 'text/html; charset=utf-8', json: 'application/json', webmanifest: 'application/manifest+json', png: 'image/png', webp: 'image/webp' };

// ───────── 保存場所 ─────────
let conn = null; // 開いた(開いている途中の)接続。同時に頼まれても、開くのは1回だけにする
const openDb = () => (conn = new Promise((ok, ng) => {
  const r = indexedDB.open('beer-coffee-zukan-files', 1);
  r.onupgradeneeded = () => r.result.createObjectStore('files', { keyPath: 'hash' }); // { hash, body }
  r.onsuccess = () => { const db = r.result; db.onclose = db.onversionchange = () => { db.close(); conn = null; }; ok(db); };
  r.onerror = () => { conn = null; ng(r.error); };
}));
async function store(mode, work) {
  const run = (db) => new Promise((ok, ng) => {
    const t = db.transaction('files', mode), r = work(t.objectStore('files'));
    t.oncomplete = () => ok(r?.result); t.onabort = () => ng(t.error);
  });
  try { return await run(await (conn ?? openDb())); }
  catch (e) { if (e?.name !== 'InvalidStateError') throw e; return run(await openDb()); } // 休んでいる間に接続が切れたときは、つなぎ直す
}
const savedHashes = async () => new Set(await store('readonly', (s) => s.getAllKeys()));

// ───────── 取り込み ─────────
const hashOf = async (body) => [...new Uint8Array(await crypto.subtle.digest('SHA-256', body))].slice(0, 8).map((b) => b.toString(16).padStart(2, '0')).join('');
async function download(name, hash) {
  for (const cache of ['no-cache', 'reload']) {
    const res = await fetch(new URL(name, ROOT), { cache });
    if (!res.ok) throw new Error(`${name} を取り込めません(${res.status})`);
    const body = await res.arrayBuffer();
    if (await hashOf(body) === hash) return store('readwrite', (s) => s.put({ hash, body }));
  }
  throw new Error(`${name} の中身が一覧と合いません`);
}
// まだ保存していないファイルだけを取り込む(6つずつ同時に)
async function fill() {
  const have = await savedHashes(), todo = Object.entries(FILES).filter(([, hash]) => !have.has(hash));
  await Promise.all(Array.from({ length: 6 }, async () => { for (let f; (f = todo.pop());) await download(...f); }));
}
async function status() {
  const have = await savedHashes(), all = Object.values(FILES);
  return { have: all.filter((h) => have.has(h)).length, total: all.length };
}

self.addEventListener('install', (e) => e.waitUntil(fill())); // 全部そろったときだけ、新しい版として待つ
self.addEventListener('activate', (e) => e.waitUntil((async () => {
  const used = new Set(Object.values(FILES)), old = [...await savedHashes()].filter((h) => !used.has(h));
  if (old.length) await store('readwrite', (s) => { for (const h of old) s.delete(h); });
  await self.clients.claim();
})()));

// ───────── 画面からの問い合わせ ─────────
self.addEventListener('message', (e) => {
  if (e.data?.type === 'activate') self.skipWaiting(); // 利用者が「更新する」を押したとき
  if (e.data?.type === 'check') e.waitUntil(fill().catch(() => {}).then(status).then((s) => e.ports[0]?.postMessage(s), () => e.ports[0]?.postMessage(null)));
});

// ───────── ファイルの受け渡し ─────────
self.addEventListener('fetch', (e) => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== ROOT.origin || !url.pathname.startsWith(ROOT.pathname)) return;
  const name = url.pathname.slice(ROOT.pathname.length) || 'index.html';
  if (Object.hasOwn(FILES, name)) e.respondWith(answer(name, e.request));
});
async function answer(name, request) {
  let saved = null;
  try { saved = await store('readonly', (s) => s.get(FILES[name])); } catch (err) { console.warn('保存したファイルを読めませんでした', err); }
  return saved ? new Response(saved.body, { headers: { 'content-type': TYPES[name.split('.').pop()] ?? 'application/octet-stream' } }) : fetch(request);
}
