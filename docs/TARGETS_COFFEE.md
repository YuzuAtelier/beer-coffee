# コーヒー4分野の対象一覧 — 017_Beer&Coffee

作成日:2026-12-25/状態:**案どおり664件で確定(本人が確認)**

名前だけの一覧。風味、標高、栽培国、系統などはまだ調べていない。
一覧の本体は `data/coverage.json` に移した。今後の追加や変更はそちらで行い、この資料は作ったときの記録として残す。

## 1. 件数

| 分野 | ◎ 原本で確認 | ○ 要確認 | △ 照合だけ | 合計 |
|---|---|---|---|---|
| 生産国 | 81 | 0 | 0 | **81** |
| 主要産地 | 143 | 134 | 0 | **277** |
| 品種(種を含む) | 192 | 60 | 41 | **293** |
| 精製方法 | 12 | 1 | 0 | **13** |
| 合計 | 428 | 195 | 41 | **664** |

- ◎:公的機関、研究機関、生産者団体、論文などの原本を開き、名前があるのを確かめたもの
- ○:検索結果の要約、報道、業界記事などでしか見ていないもの。登録するまでに原本を探す
- △:World Coffee Researchの品種カタログとの照合でだけ見つかった名前。別の出典で確かめるまで登録しない
- ◎でも確かめたのは名前だけ。登録するときに中身の出典を付ける
- 日本語の読みは仮のもの。登録するときに確かめる

## 2. 作り方

1. 生産国:FAOの公式配布データで、2020〜2024年に生産がある国・地域を数えた。中国の合計行の重なりを除いて79
2. 主要産地:国ごとに、登録産地の一覧、農業省、コーヒー機関の資料を探した。見つからない国は空欄のまま残した
3. 品種:各国の研究機関の目録や論文から集めた。最後に品種カタログの名前と見比べ、漏れを探した
4. 精製方法:国際食品規格の規範、各国の機関の資料、論文を突き合わせた

品種の枝番だけの違い(例:カトゥアイの赤 IAC 44、99、144)と色違いは、1件にまとめて数えた。番号そのものが名前の品種(TR4、BRS 1216など)は1件ずつ数えた。

## 3. 生産国(81)

### FAOの統計にある国・地域(79)

生産量の多い順。※は、5年分すべてが推計値の国(22)。

| 番号 | 国・地域 | コード | 番号 | 国・地域 | コード | 番号 | 国・地域 | コード |
|---|---|---|---|---|---|---|---|---|
| 1 | ブラジル | BR | 28 | イエメン | YE | 55 | トリニダード・トバゴ ※ | TT |
| 2 | ベトナム | VN | 29 | ボリビア | BO | 56 | ガーナ ※ | GH |
| 3 | インドネシア | ID | 30 | トーゴ | TG | 57 | リベリア ※ | LR |
| 4 | コロンビア | CO | 31 | ドミニカ共和国 | DO | 58 | ジンバブエ | ZW |
| 5 | エチオピア | ET | 32 | ルワンダ | RW | 59 | ガイアナ | GY |
| 6 | ウガンダ | UG | 33 | タイ | TH | 60 | パラグアイ | PY |
| 7 | ホンジュラス | HN | 34 | マラウイ | MW | 61 | ネパール | NP |
| 8 | ペルー | PE | 35 | 東ティモール | TL | 62 | ドミニカ国 ※ | DM |
| 9 | インド | IN | 36 | ブルンジ | BI | 63 | カンボジア ※ | KH |
| 10 | 中央アフリカ | CF | 37 | ザンビア ※ | ZM | 64 | サウジアラビア | SA |
| 11 | グアテマラ | GT | 38 | ミャンマー | MM | 65 | セントビンセント・グレナディーン ※ | VC |
| 12 | ギニア | GN | 39 | アンゴラ | AO | 66 | コモロ ※ | KM |
| 13 | メキシコ | MX | 40 | キューバ | CU | 67 | ガボン ※ | GA |
| 14 | ラオス | LA | 41 | ジャマイカ | JM | 68 | ベリーズ ※ | BZ |
| 15 | ニカラグア | NI | 42 | パナマ | PA | 69 | ベナン ※ | BJ |
| 16 | 中国 | CN | 43 | エクアドル | EC | 70 | カーボベルデ | CV |
| 17 | コスタリカ | CR | 44 | スリランカ | LK | 71 | フランス領ポリネシア ※ | PF |
| 18 | コートジボワール | CI | 45 | ハイチ | HT | 72 | トンガ ※ | TO |
| 19 | タンザニア | TZ | 46 | 赤道ギニア ※ | GQ | 73 | バヌアツ | VU |
| 20 | フィリピン | PH | 47 | マレーシア | MY | 74 | フィジー ※ | FJ |
| 21 | コンゴ民主共和国 | CD | 48 | アメリカ | US | 75 | サモア ※ | WS |
| 22 | ベネズエラ | VE | 49 | コンゴ共和国 ※ | CG | 76 | サントメ・プリンシペ ※ | ST |
| 23 | パプアニューギニア | PG | 50 | シエラレオネ | SL | 77 | スリナム ※ | SR |
| 24 | マダガスカル | MG | 51 | ナイジェリア ※ | NG | 78 | ニューカレドニア | NC |
| 25 | ケニア | KE | 52 | プエルトリコ | PR | 79 | クック諸島 ※ | CK |
| 26 | エルサルバドル | SV | 53 | 台湾 | TW |  | |  |
| 27 | カメルーン | CM | 54 | モザンビーク ※ | MZ |  | |  |

### 統計にないが加える国(2)

| 番号 | 国 | コード | 根拠 |
|---|---|---|---|
| 80 | 日本 | JP | 横浜国立大学の論文、国土交通省の多言語解説(小笠原) |
| 81 | オーストラリア | AU | 生産者団体のサイト、2024年の論文 |

### 今は外す案

- フランスのレユニオン島、グアドループ、マルティニーク、スペインのカナリア諸島、英領セントヘレナ:栽培の情報はあるが、今の生産を示す公的な資料をまだ見つけていない
- モーリシャス、セントルシア:FAOの統計に項目はあるが、直近5年の生産が0

## 4. 主要産地(277)

国の並びは3章と同じ。

| 国 | 件数 | ◎ 原本で確認 | ○ 要確認 | 備考 |
|---|---|---|---|---|
| ブラジル | 25 | セラード・ミネイロ(Região do Cerrado Mineiro)、マンチケイラ・デ・ミナス(Mantiqueira de Minas)、カパラオ(Caparaó)、エスピリトサント山地(Montanhas do Espírito Santo)、マタス・デ・ロンドニア(Matas de Rondônia)、カナストラ(Canastra)、シャパーダ・ジアマンチーナ(Chapada Diamantina)、マンダグアリ(Mandaguari)、アプカラナ山地(Serra de Apucarana)、ノルテ・ピオネイロ(Norte Pioneiro do Paraná)、アルタ・モジアナ(Alta Mogiana)、ピニャール(Região de Pinhal)、バイーア西部(Oeste da Bahia)、カンポ・ダス・ヴェルテンテス(Campo das Vertentes)、マタス・デ・ミナス(Matas de Minas)、エスピリトサント(Espírito Santo、コニロン種)、ガルサ(Região de Garça)、ミナス南西部(Sudoeste de Minas)、ヴァーレ・ダ・グラマ(Vale da Grama)、トヒーニャ(Torrinha)、ノヴァ・アルタ・パウリスタ(Nova Alta Paulista)、シャパーダ・デ・ミナス(Chapada de Minas)、バトゥリテ山地(Serra de Baturité)、シルクイト・ダス・アグアス・パウリスタ(Circuito das Águas Paulista) | スル・デ・ミナス(Sul de Minas) | 国の登録産地24。スル・デ・ミナスは有名だが登録一覧に見当たらない |
| ベトナム | 3 | バンメトート(Buon Ma Thuot)、ソンラ(Son La) | ラムドン(Lam Dong) | ザライ、コントゥム、クアンチは根拠未確認。2025年に省の合併あり |
| インドネシア | 17 | ガヨ(Gayo)、フローレス・バジャワ(Flores Bajawa) | ディエン山地(Pegunungan Dieng Banjarnegara)、シマルングン(Sumatera Simalungun)、ミナン・ソロック(Sumatera Minang Solok)、ジャワ・プレアンゲル(Java Preanger)、ジャワ・シンドロ・スンビン(Java Sindoro-Sumbing)、スンバルン・ロンボク(Sembalun Lombok)、バンタエン(Bantaeng)、ルンビア・ジェネポント(Rumbia Jeneponto)、トラジャ(Toraja)、ママサ(Mamasa)、シマルングンのロブスタ(Robusta Simalungun)、パガララムのロブスタ(Robusta Pagaralam)、ママサのロブスタ(Robusta Mamasa)、キンタマーニ・バリ(Kintamani Bali)、バニュワンギのロブスタ(Robusta Java Banyuwangi) | 登録は54件との報道があり、取れたのは一部。マンデリン、リントン、ランプンは根拠未確認 |
| コロンビア | 6 | ウイラ(Huila)、ナリーニョ(Nariño)、サンタンデール(Santander)、シエラネバダ(Sierra Nevada) | カウカ(Cauca)、トリマ(Tolima) | 原産地名称の6地域だけ。それ以外の県は未調査 |
| エチオピア | 8 | ハラール(Harrar)、シダモ(Sidamo)、イルガチェフェ(Yirgacheffe) | リム(Limu)、ジンマ(Jimma)、カファ(Kaffa)、グジ(Guji)、レケンプティ(Lekempti) |  |
| ウガンダ | 10 | 中央(Central)、大マサカ(Greater Masaka)、西部(Western)、ルウェンゾリ(Rwenzori)、南西部(South Western)、キゲジ(Kigezi)、エルゴン(Elgon)、東部(Eastern)、中北部(Mid-North)、西ナイル(West Nile) | ― | 同じ公式サイト内に5地域の区分もある(8章) |
| ホンジュラス | 6 | コパン(Copán)、オパラカ(Opalaca)、モンテシージョス(Montecillos)、コマヤグア(Comayagua)、エル・パライソ(El Paraíso)、アガルタ(Agalta) | ― |  |
| ペルー | 12 | アマソナス(Amazonas)、アヤクチョ(Ayacucho)、カハマルカ(Cajamarca)、クスコ(Cusco)、ワヌコ(Huánuco)、フニン(Junín)、パスコ(Pasco)、ピウラ(Piura)、プーノ(Puno)、サン・マルティン(San Martín) | ビジャ・リカ(Villa Rica)、マチュピチュ・ワドキーニャ(Machu Picchu-Huadquiña) | 後ろの2つは原産地名称 |
| インド | 13 | アナマライ(Anamalais)、アラク渓谷(Araku valley)、ババブダンギリ(Bababudangiris)、ビリギリ(Biligiris)、ブラマプトラ(Brahmaputra)、チクマガルール(Chikmagalur)、クールグ(Coorg)、マンジャラバード(Manjarabad)、ニルギリ(Nilgiris)、プルニー(Pulneys)、シェバロイ(Sheveroys)、トラバンコール(Travancore)、ワヤナード(Wayanad) | ― | 別の政府広報は9地域と書く(8章) |
| グアテマラ | 8 | アカテナンゴ渓谷(Acatenango Valley)、アンティグア(Antigua Coffee)、フライハネス高原(Fraijanes Plateau)、ウエウエテナンゴ高地(Highland Huehue)、ニュー・オリエンテ(New Oriente)、コバン(Rainforest Cobán)、アティトラン(Traditional Atitlán)、サン・マルコス(Volcanic San Marcos) | ― |  |
| ギニア | 1 | ― | ジアマ・マセンタ(Ziama-Macenta) |  |
| メキシコ | 14 | チアパス(Chiapas)、ベラクルス(Veracruz)、プエブラ(Puebla)、オアハカ(Oaxaca)、ゲレロ(Guerrero)、イダルゴ(Hidalgo)、ナヤリット(Nayarit)、サン・ルイス・ポトシ(San Luis Potosí)、ハリスコ(Jalisco)、コリマ(Colima)、メキシコ州(Estado de México)、タバスコ(Tabasco)、ケレタロ(Querétaro)、モレロス(Morelos) | ― | 農業省の統計にある州。原産地名称は未調査 |
| ラオス | 1 | ボラベン高原(Bolaven) | ― |  |
| ニカラグア | 5 | ― | ヒノテガ(Jinotega)、マタガルパ(Matagalpa)、ヌエバ・セゴビア(Nueva Segovia)、エステリ(Estelí)、マドリス(Madriz) |  |
| 中国 | 4 | ― | 普洱、保山、徳宏、臨滄(いずれも雲南省) | 海南省は未確認 |
| コスタリカ | 7 | ― | セントラル・バレー(Valle Central)、ウエスト・バレー(Valle Occidental)、ロス・サントス(Los Santos、旧タラス)、トゥリアルバ(Turrialba)、ペレス・セレドン(Pérez Zeledón)、コト・ブルス(Coto Brus)、北部(Zona Norte) | 2025年の新しい区分。報道で確認し、公式サイトは開けなかった |
| タンザニア | 12 | キリマンジャロ(Kilimanjaro)、アルーシャ(Arusha)、ムベヤ(Mbeya)、ルヴマ(Ruvuma)、タンガ(Tanga)、モロゴロ(Morogoro)、カゲラ(Kagera)、キゴマ(Kigoma)、イリンガ(Iringa)、ルクワ(Rukwa)、マラ(Mara)、マニャラ(Manyara) | ― | 2005年の資料。その後の州の分割は反映していない |
| フィリピン | 2 | ― | スルタン・クダラット(Sultan Kudarat)、ブキドノン(Bukidnon) | ほかの産地は未調査 |
| ベネズエラ | 6 | ― | ララ(Lara)、ポルトゥゲサ(Portuguesa)、タチラ(Táchira)、メリダ(Mérida)、トルヒージョ(Trujillo)、モナガス(Monagas) | 資料によって挙げる州が違う |
| パプアニューギニア | 3 | ― | 東ハイランド(Eastern Highlands)、西ハイランド(Western Highlands)、シンブ(Simbu) |  |
| マダガスカル | 2 | ― | ヴァトヴァヴィ・フィトヴィナニ(Vatovavy-Fitovinany)、イタシ(Itasy) |  |
| ケニア | 7 | ― | キアンブ(Kiambu)、キリニャガ(Kirinyaga)、ムランガ(Murang'a)、ニエリ(Nyeri)、エンブ(Embu)、マチャコス(Machakos)、メル(Meru) | 政府資料では33県とされるが、原本を開けなかった |
| エルサルバドル | 6 | ― | アパネカ・イラマテペック(Apaneca-Ilamatepec)、エル・バルサモ・ケサルテペック(El Bálsamo-Quezaltepec)、テカパ・チナメカ(Tecapa-Chinameca)、チチョンテペック(Chichontepec)、カカワティケ(Cacahuatique)、アロテペック・メタパン(Alotepec-Metapán) |  |
| カメルーン | 7 | 西部(West)、北西部(Northwest)、沿岸部(Littoral)、南西部(Southwest)、南部(South)、中央部(Central)、東部(East) | ― |  |
| イエメン | 5 | ― | バニ・マタル(Bani Matar)、ハラズ(Haraz)、イッブ(Ibb)、タイズ(Taiz)、サアダ(Saada) |  |
| ボリビア | 6 | ― | カラナビ(Caranavi)、ノル・ユンガス(Nor Yungas)、スド・ユンガス(Sud Yungas)、フランツ・タマヨ(Franz Tamayo)、サンタクルス(Santa Cruz)、コチャバンバ(Cochabamba) |  |
| ドミニカ共和国 | 3 | ― | バルデシア(Valdesia)、バラオナ(Barahona)、モンテ・ボニート(Monte Bonito) |  |
| ルワンダ | 1 | ― | キブ湖周辺(Lake Kivu) | 公的な区分の一覧は未確認 |
| タイ | 11 | ― | ドイトゥン(Doi Tung)、ドイチャン(Doi Chang)、テープサデット(Thepsadet)、ドイスアンヤールアン(Doi Suan Ya Luang)、ドイムソー(Doi Mu So)、ワンナムキアオ(Wang Nam Khiao)、ドンマファイ(Dong Ma Fai)、ラノーン(Ranong)、カオタル(Khao Thalu)、タムシン(Tham Singh)、クラビ(Krabi) | 知的財産局の発表を報じた記事で確認 |
| マラウイ | 7 | ― | チティパ(Chitipa)、ルンピ(Rumphi)、ヴィピャ(Viphya)、ンカタベイ(Nkhata Bay)、ムジンバ(Mzimba)、チョロ(Thyolo)、ムランジェ(Mulanje) |  |
| 東ティモール | 6 | ― | アイレウ(Aileu)、アイナロ(Ainaro)、ボボナロ(Bobonaro)、エルメラ(Ermera)、リキサ(Liquiçá)、マヌファヒ(Manufahi) | マナトゥトを加える資料もある |
| ブルンジ | 5 | ― | ブエンジ(Buyenzi)、キリミロ(Kirimiro)、ムミルワ(Mumirwa)、ブウェル(Bweru)、ブゲセラ(Bugesera) |  |
| ザンビア | 1 | ― | 北部(Northern、カサマなど) |  |
| ミャンマー | 7 | シャン(Shan)、マンダレー(Mandalay)、カイン(Kayin)、チン(Chin)、カチン(Kachin)、カヤー(Kayah)、ラカイン(Rakhine) | ― |  |
| キューバ | 4 | ― | シエラ・マエストラ(Sierra Maestra)、エスカンブライ(Escambray)、ニペ・サグア・バラコア(Nipe-Sagua-Baracoa)、グアニグアニコ(Guaniguanico) |  |
| ジャマイカ | 2 | ブルーマウンテン(Blue Mountain)、ハイマウンテン(High Mountain) | ― | 国の規則にある区分 |
| パナマ | 3 | ― | ボケテ(Boquete)、ティエラス・アルタス(Tierras Altas)、レナシミエント(Renacimiento) |  |
| エクアドル | 2 | ロハ(Loja) | ガラパゴス(Galápagos) |  |
| ハイチ | 3 | ― | ドンドン(Dondon)、プレザンス(Plaisance)、ボーモン(Beaumont) |  |
| アメリカ | 8 | コナ(Kona)、カウ(Kau)、ハマクア(Hamakua)、ハワイ島(Hawaii Island)、マウイ(Maui)、モロカイ(Molokai)、カウアイ(Kauai)、オアフ(Oahu) | ― | ハワイ州の規則にある区分。カリフォルニア州は未確認 |
| 台湾 | 6 | ― | 東山(台南市)、屏東、南投、台東、嘉義、花蓮 | 東山は産地証明標章の取得を報じた記事で確認 |
| ネパール | 3 | ― | グルミ(Gulmi)、パルパ(Palpa)、カブレ(Kavre) |  |
| 日本 | 7 | 小笠原諸島、大隅諸島、奄美群島、沖縄本島、久米島、宮古島、石垣島 | ― | 試験栽培を含む(離島センターと研究者の調査、2022年時点) |
| オーストラリア | 2 | ニューサウスウェールズ州北部とクイーンズランド州南東部(northern New South Wales / south-east Queensland)、クイーンズランド州北部(tropical north Queensland) | ― | 生産者団体の区分 |

### 産地をまだ確認できていない国(37)

中央アフリカ、コートジボワール、コンゴ民主共和国、トーゴ、アンゴラ、スリランカ、赤道ギニア、マレーシア、コンゴ共和国、シエラレオネ、ナイジェリア、プエルトリコ、モザンビーク、トリニダード・トバゴ、ガーナ、リベリア、ジンバブエ、ガイアナ、パラグアイ、ドミニカ国、カンボジア、サウジアラビア、セントビンセント・グレナディーン、コモロ、ガボン、ベリーズ、ベナン、カーボベルデ、フランス領ポリネシア、トンガ、バヌアツ、フィジー、サモア、サントメ・プリンシペ、スリナム、ニューカレドニア、クック諸島

画面には「不明」と出し、収録状況に「産地は未確認」と残す。

## 5. 品種(293)

### 種(12)

| 番号 | 日本語名 | 学名など | 根拠 |
|---|---|---|---|
| S1 | アラビカ種 | Coffea arabica | ◎ |
| S2 | カネフォラ種(ロブスタ) | Coffea canephora | ◎ |
| S3 | リベリカ種 | Coffea liberica | ◎ |
| S4 | エクセルサ(リベリカ種の変種) | C. liberica var. dewevrei | ◎ |
| S5 | ステノフィラ種 | C. stenophylla | ◎ |
| S6 | ユーゲニオイデス種 | C. eugenioides | ◎ |
| S7 | ラセモサ種 | C. racemosa | ◎ |
| S8 | コンゲンシス種 | C. congensis | ◎ |
| S9 | ザンゲバリエ種 | C. zanguebariae | ◎ |
| S10 | コンガスタ(カネフォラ×コンゲンシス) | Congusta | ◎ |
| S11 | アラブスタ(アラビカ×カネフォラ) | Arabusta | ○ |
| S12 | シャリエリアナ種 | C. charrieriana | ○ |

### 広く知られた品種(22)

| 番号 | 日本語名 | 原語名 | 根拠 | 備考 |
|---|---|---|---|---|
| F1 | ティピカ | Typica | ◎ | 中南米、ハワイ(コナ)など |
| F2 | ブルボン | Bourbon | ◎ | 赤、黄(ブラジルのIAC 662、IAC J10を含む) |
| F3 | カトゥーラ | Caturra | ◎ | 赤、黄(IAC 477、IAC 476) |
| F4 | カトゥアイ | Catuaí | ◎ | 赤(IAC 44、99、144)、黄(IAC 32、62) |
| F5 | ムンドノーボ | Mundo Novo | ◎ | IAC 376-4、IAC 379-19 |
| F6 | マラゴジッペ | Maragogipe | ◎ | 赤、黄 |
| F7 | ラウリーナ(ブルボン・ポワントゥ) | Laurina | ◎ | IAC 870 |
| F8 | ゲイシャ | Geisha / Gesha | ◎ |  |
| F9 | パカス | Pacas | ◎ |  |
| F10 | パカマラ | Pacamara | ◎ |  |
| F11 | マラカトゥーラ | Maracaturra | ○ |  |
| F12 | ビジャ・サルチ | Villa Sarchí | ◎ |  |
| F13 | サン・ベルナルド | San Bernardo | ◎ |  |
| F14 | イブリド・ティコ | Híbrido Tico | ◎ |  |
| F15 | パチェ・コムン | Pache común | ◎ | グアテマラ |
| F16 | パチェ・コリス | Pache Colis | ◎ | グアテマラ |
| F17 | ティモール・ハイブリッド | Híbrido de Timor | ◎ |  |
| F18 | カティモール | Catimor | ◎ | 系統の総称 |
| F19 | サルチモール | Sarchimor | ◎ | 系統の総称(MG 8840を含む) |
| F20 | ケント | Kents | ◎ | インド |
| F21 | ブルーマウンテン | Blue Mountain | ○ | ケニア、パプアニューギニアなど |
| F22 | アルーシャ | Arusha | ○ | パプアニューギニアなど |

### 国や機関が育成、選抜した品種(214)

日本語の読みは登録するときに付ける。広く知られた品種との重なりは除いた。

| 国など | 件数 | ◎ 原本で確認 | ○ 要確認 | 備考 |
|---|---|---|---|---|
| ブラジル(アラビカ種) | 61 | Acaiá Cerrado MG 1474、Acaiá IAC 474-19、Acauã、Acauãma、Acauãnovo、Araçari、Araponga MG1、Arara、Araraçu、Asabranca(赤、黄)、Azulão、Beija Flor、Bem-te-Vi、Canário、Catiguá(MG1、MG2)、Catucaí(785-15、Amarelo 2SL、Amarelo 3/5)、Catucaiam(3系統)、Graúna、Guará、IAC 125 RN、IAC Catuaí SH3、IAC Ouro Amarelo、IAC Ouro Verde、IAPAR 59、Ibairi IAC 4761、IBC-Palma(1、2、3)、Icatu(Amarelo、Precoce、Vermelho)、IPR 100、IPR 102、IPR 103、IPR 105、IPR 106、IPR 107、IPR 108、IPR 98、IPR 99、IPR Alvorada、IPR Pérola、Japy、Japyam、Katipó、Maracatiá、MGS Ametista、MGS Aranãs、MGS Catiguá 3、MGS Catucaí Pioneira、MGS EPAMIG 1194、MGS Paraíso 2、MGS Travessia、Obatã(IAC 1669-20、IAC 4739)、Oeiras MG 6851、Paraíso MG H 419-1、Pau Brasil MG1、Rouxinol、Rubi MG 1192、Sabiá Tardio、Sacramento MG1、Saíra、Siriema(842、AS 1、VC 4)、Topázio MG 1190、Tupi(IAC 1669-33、Amarelo IAC 5162) | ― | Embrapaの2022年の目録91名を、番号違いと色違いでまとめたもの。広く知られた品種は上の表に入れた |
| ブラジル(カネフォラ種) | 30 | Conilon、EMCAPA 8111、EMCAPA 8121、EMCAPA 8131、EMCAPA 8141 Robustão Capixaba、EMCAPER 8151 Robusta Tropical、Vitória Incaper 8142、Diamante ES8112、ES8122 Jequitibá、Centenária ES8132、Marilândia ES8143、ES8152 Conquista、Apoatã IAC 2258、BRS Ouro Preto、BRS 1137、BRS 1213、BRS 1216、BRS 2299、BRS 2314、BRS 2357、BRS 3193、BRS 3210、BRS 3220、BRS 3336、Ipiranga 501、SV 2010、Verdebrás G30/G35、Colatina PR6、Tributum、Andina | ― | 国の登録一覧(2020年3月)の30件。BRSの3件は、同じ論文の本文と番号が違う(8章) |
| コロンビア | 4 | Colombia、Tabi、Castillo(全国用、地域用)、Cenicafé 1 | ― |  |
| 中米、メキシコ、カリブ | 18 | Costa Rica 95、IHCAFE-90、Lempira、Parainema、Anacafé 14、Cuscatleco(T5296)、Limaní、Marsellesa、Guacamayo、Oro Azteca、Garnica、Pluma Hidalgo、MIDA 96 | Anacafé 90、T8600、T2722、Venecia、Frontón | T5296の呼び名に注意(8章) |
| F1ハイブリッド(一代雑種) | 6 | Centroamericano、Esperanza、Milenio、Starmaya | Mundo Maya、Casiopea |  |
| ベネズエラ | 3 | Monte Claro、INIA 01 | Araguaney |  |
| ケニア | 4 | ― | SL34、K7、Ruiru 11、Batian | SL28はウガンダの行に入れた。研究機関のサイトは開けなかった |
| ウガンダ | 16 | SL14、SL28、KP423(タンザニアの選抜系統を含む)、KP162、Nyasaland、Bugisu local、Nganda(ロブスタ)、Erecta(ロブスタ) | KR1(KR1〜KR7はロブスタ)、KR2、KR3、KR4、KR5、KR6、KR7、Catimor 129 |  |
| タンザニア | 9 | N39(N39-1〜N39-12を含む)、TaCRI 1F、TaCRI 3F、TaCRI 4F、TaCRI 6F、Maruku 1(ロブスタ)、Maruku 2(ロブスタ)、Bukoba 1(ロブスタ)、Muleba 1(ロブスタ) | ― |  |
| ルワンダ | 6 | ― | Bourbon Mayaguez 71、Bourbon Mayaguez 139、Jackson 2/1257、Harar(ルワンダの品種)、Pop 3303/21、Mibirizi |  |
| エチオピア | 14 | 744、74110、74112、74140、74158、74165、75227 | Dessu、Ababuna、Melko-CH2、Gawe、EIAR 50/CH、Melko-Ibsitu、TepiHC5 | 発表済みは42品種とされ、全部の名前は入手できていない |
| インド | 17 | S.288、S.333、S.795、Sln.4、Sln.5(5Bを含む)、Sln.6、Sln.7(San Ramon系)、Sln.8、Sln.9、Sln.10、Sln.11、Cauvery、Chandragiri、S.274(ロブスタ)、Sln.270(ロブスタ)、Peridenia(ロブスタ)、C×R(ロブスタ) | ― |  |
| ベトナム | 15 | TR4、TR9、TR11、TR12、TR14、TR15、TRS1 | TR5、TR6、TR7、TR8、TR13、TN1、TN2、THA1 | TR、TRSはロブスタ、TN、THAはアラビカ |
| インドネシア | 8 | Juria(フローレス島) | Andungsari、Sigarar Utang、Komasti、Gayo 1、Gayo 2、Ateng、Libtukom(リベリカ種) | 農業省のサイトは開けなかった |
| 中国 | 2 | ― | 雲咖1号、徳熱(系列) |  |
| フィリピン | 1 | ― | Barako(リベリカ種) |  |

### 売り場で見かけるが、起源が定まっていない名前(4、すべて○)

Sidra、Pink Bourbon、Chiroso、Wush Wush

### 照合でだけ見つかった名前(41、すべて△)

- アラビカ種(16):AB3、BPL10、Caripe、Catisic、EC15、Evaluna、H3、Java、Kartika 1、Nayarita、Nemaya、RAB C15、S.4808、T5175、T8667、Tekisic
- ロブスタ(25):BP 534、BP 936、BP 939、INIFAP 00-24、INIFAP 00-28、INIFAP 95-9、INIFAP 97-14、INIFAP 97-15、KR8、KR9、KR10、Roubi 1、Roubi 2、Roubi 3、Roubi 4、Roubi 6、Roubi 7、Roubi 8、Roubi 9、Roubi 10、SA 237、Sln.1R、Sln.2R、Sln.3R、Xanh Lùn

### 品種に入れなかった名前

マンデリン、リントン、トラジャ、サントス、コナ、ハラール、シダモ、イルガチェフェなど。産地や銘柄の名前なので、主要産地か代表銘柄で扱う。

## 6. 精製方法(13)

| 番号 | 日本語名 | 原語名 | 根拠 | 確認した資料 |
|---|---|---|---|---|
| P1 | 水洗式(ウォッシュド) | washed / wet process | ◎ | 国際食品規格(Codex)の規範、ブラジルの普及資料 |
| P2 | 非水洗式(ナチュラル) | natural / dry process | ◎ | Codexの規範、ブラジルの普及資料 |
| P3 | 半水洗式(セミウォッシュト) | semi-washed | ◎ | Codexの規範 |
| P4 | パルプドナチュラル | pulped natural / cereja descascado | ◎ | ブラジルの普及資料、インドネシアの研究所の論文 |
| P5 | ハニー | honey process | ◎ | 2026年の総説論文 |
| P6 | スマトラ式 | wet-hulled / giling basah | ◎ | インドネシアの研究所の論文 |
| P7 | 機械で粘液質を取る方法(メカニカルウォッシュド) | mechanical demucilaging | ◎ | Codexの規範、ブラジルの普及資料 |
| P8 | 長時間発酵 | extended fermentation | ◎ | 2023年の論文 |
| P9 | 嫌気性発酵(アナエロビック) | anaerobic fermentation | ◎ | 2023年の論文、2026年の総説論文 |
| P10 | 自己誘導による嫌気性発酵 | self-induced anaerobic fermentation | ◎ | 2026年の総説論文 |
| P11 | 炭酸ガス浸漬(カーボニック・マセレーション) | carbonic maceration | ◎ | 2026年の総説論文 |
| P12 | モンスーンコーヒー | monsooned coffee | ◎ | インド・コーヒー局 |
| P13 | 温度差を使う処理(サーマルショック) | thermal shock | ○ | 販売店の記事だけ |

- ハニーの色分け(ホワイト、イエロー、レッド、ブラック)は、残す粘液質の量による呼び分け。作り手によって基準が違うため、ハニーの項目の中で触れる案
- 半水洗式、パルプドナチュラル、ハニーは重なりが大きい。Codexの「semi-washed」は、粘液質を残して乾かす方法も含む。項目は分け、互いに関連づける案
- P1、P2、P4、P6、P7、P12の日本語名は、全日本コーヒー協会とUCCの用語に合わせて直した(2026-12-25)
- 「セミウォッシュド」は資料によって指すものが違う。UCCはパルプドナチュラル、全日本コーヒー協会はスマトラ式、FAOの手引き(ラオス)は機械で粘液質を取る方法の意味で使う。1日天日に干してから粘液質を取る方法とする論文もある。P3を独立した項目として残すかは、本人に確認する
- 根拠を確認できていないもの:乳酸発酵、二重発酵、酵母や果物を加える発酵、ケニア式の二度洗い、コピ・ルアク

## 7. 判断したこと(案どおりに決定)

| 番号 | 内容 | 決定 |
|---|---|---|
| Q1 | 日本とオーストラリアを生産国に加えるか | 加える |
| Q2 | レユニオン島、カナリア諸島などを加えるか | 今は外し、公的な資料が見つかったら加える |
| Q3 | 品種の番号違い、色違いを1件にまとめるか | まとめる。番号は項目の中に書く |
| Q4 | ○と△の名前を対象に残すか | 残す。原本が見つかるまで「要確認」とする |
| Q5 | ハニーの色分けを別の項目にするか | しない。ハニーの中で触れる |

## 8. 資料どうしの食い違い

どちらが正しいかは決めていない。

- ウガンダの産地:同じコーヒー機関のサイトに、10地域(117県)と5地域(93県)の2通りがある。細かい10地域を仮に載せた
- インドの産地:コーヒー局のページは13地域、2025年の政府広報は9地域
- ブラジルのBRS:同じ論文の中で、登録一覧の表はBRS 1137、1213、3336、本文はBRS 3137、3213、2336となっている。品種カタログは本文と同じ番号。書き間違いか別の品種かは不明。仮に表の番号で載せた
- T5296:メキシコの資料は、エルサルバドルのクスカトレコ、ホンジュラスのパライネマ、プエルトリコのリマニを同じ系統の呼び名とする。品種カタログなどは別々に扱っている
- コスタリカの産地:2025年に区分が変わり7地域になったとの報道。それより古い資料とは合わない。旧名の「タラス」は原産地名称として残る
- ブラジルの目録:目次は91名、紹介文は90品種
- World Coffee Researchのカタログ:`SOURCES.md` にはアラビカ55、ロブスタ47と書いたが、今のサイトの一覧はアラビカ70、ロブスタ47

## 9. この一覧の弱いところ

- 産地は81か国・地域のうち37で未確認。アフリカと太平洋の国に多い
- インドネシア、コロンビア、フィリピンの産地と、エチオピア、ケニア、インドネシアの品種は、漏れがあるとわかっている
- 産地の単位が国によって違う(登録産地、州、島など)。比べるときに注意が要る
- 品種はブラジルの割合が高い。目録が整っているためで、ほかの国に品種が少ないという意味ではない
- リベリカ種とエクセルサの品種は、資料がほとんど見つかっていない

## 10. 使った資料

名前の確認だけに使った。文章と画像は載せていない。国際コーヒー機関(ICO)の資料は根拠に使っていない。

### 利用条件を確認済み(`SOURCES.md` に記載あり)

- FAO. (2025-12-31更新). FAOSTAT: Crops and livestock products. Accessed on 25 December 2026. (https://www.fao.org/faostat/en/#data/QCL) Licence: CC-BY-4.0.
- Wikidata(種の名前。CC0)
- World Coffee Research Varieties Catalog(https://varieties.worldcoffeeresearch.org/)。名前の漏れの照合だけ

### 事実の確認だけに使う公式サイト(`SOURCES.md` の「各国のコーヒー機関の公式サイト」と同じ扱い)

- 産地:ブラジル産業財産庁、コロンビア(cafedecolombia.com)、インド・コーヒー局、グアテマラ(guatemalancoffees.com)、ホンジュラス・コーヒー機関、ペルーとメキシコの農業省、ジャマイカの農産物規制機関、ウガンダ・コーヒー開発機関、カメルーンのコーヒー機関、タンザニア・コーヒー研究所、ハワイ州規則、世界知的所有権機関、ASEANの報告書、オーストラリアの生産者団体
- 品種:Embrapa(ブラジル)、Incaper(ブラジル)、Cenicafé(コロンビア)、CATIE(コスタリカ)、CONAHCYT(メキシコ)、サンカルロス大学(グアテマラ)、INIA(ベネズエラ)、タミル・ナードゥ農業大学(インド)、ハワイ・コーヒー協会
- 精製方法:Codex CXC 69-2009(スロベニア政府の掲載版)、インド・コーヒー局

### `SOURCES.md` に加えた種類の資料(本人が承認)

| 種類 | 例 | 使い方 |
|---|---|---|
| 学術論文 | Frontiers、MDPI、PMC、横浜国立大学、VJST(ベトナム) | 事実の確認だけ。文章と図表は使わない。項目ごとに出典を載せる |
| 報道、業界記事 | El Financiero、ANTARA、Thairath、中央社、Perfect Daily Grind | 手がかりにする。それだけを根拠に「確認済み」にしない |

個々のサイトの利用規約はまだ読んでいない。データを登録する前に、使うサイトごとに確認する。
