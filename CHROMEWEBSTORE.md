# Chrome Web Store Listing: Edge Trim

> Last Updated: 2026-12-26

Everything the Chrome Developer Dashboard asks for, ready to copy. The English texts below go straight into the form; the steps in Czech are for you.

## Verze 1.1.1 (příprava 2026-12-26): odstranění pozadí

**Čeká na 1.1.0**, která je ve schvalování. Dokud kontrola neskončí, na koncept v Dashboardu nesahat.

**Co je nového proti 1.1.0:**
- "Odstranit pozadí" v popupu: AI model BEN3 běží v počítači, data (199 MB) se stáhnou jednou z data.cleedek.com, jen na kliknutí. Přes pravé tlačítko ani u stažených obrázků nefunguje.
- Jeden velký náhled se třemi pohledy (Výsledek, Porovnat, Stín) místo přepínače Trim / Add shadow a malých dlaždic Před a Po. Porovnat má posuvník, přiblížení a posouvání obrázku. Okraj je hned pod náhledem.
- Nepovinný krok 5 v uvítacím průvodci se stejným stahováním a průběhem.
- Výběr fotky: v prohlížečích, které při dialogu zavírají popup (Cra), se popup otevře na kartě.
- Oprava chyby v seznamu chyb, když se přepne na "Přidat stín" během ořezávání.
- Karta "What's new" bere i třetí číslo verze a ukáže odstranění pozadí.

**Co je potřeba v Dashboardu:**
1. **Package:** `dist/edge-trim-1.1.1.zip`. Oprávnění se nemění, přibylo jen pravidlo `wasm-unsafe-eval` pro WebAssembly z balíčku.
2. **Popisy ve všech 51 jazycích:** řádek ★, oddíl o odstranění pozadí, řádek o porovnání a o stínu, formáty, soukromí a open source.
3. **Privacy practices:** Single Purpose, zdůvodnění `storage` a Remote Code (texty níže).
4. **Zásady na webu** (EN i CS) musí být živé dřív, než se verze odešle.
5. **Snímky: hotové ve všech 51 jazycích obchodu (26. 12.), nenahrané.** Filip schválil češtinu a angličtinu, ostatní jsou podle nich. Vzhled je z hotového filmu (`store/video/v2`, filmy e a f): 1 ořez tří talířů, 2 odstranění pozadí a porovnání, 3 pravé tlačítko, 4 stín, 5 stažené obrázky a sliby. Soubory: `store/images/<jazyk>/screenshot-1…5.png`, přehledy `store/nahled-1.1.1/jazyky-1…6.png`. Překlady textů: `store/l10n/shots-1.1.1.txt`, do jazyků je dá `python3 store/l10n/apply-shots.py`, vykreslí `node store/render.mjs <jazyk> shots` (hlásí PROBLEM, když text přeteče). Starší předlohy: `store/old/shots-1.1.0` a `store/old/shots-1.1.1-prvni-navrh`. Nové video v obchodu ještě není: nejdřív YouTube, pak odkaz v Dashboardu.
6. **Promo video: nové, hotové 26. 12.** Tmavé "Line up" (39 s, 51 jazyků, i s odstraněním pozadí), anglicky a česky, na šířku i 9:16. Je v `dist/chrome-web-store` (`video-pro-youtube-*.mp4`, `video-9x16-*.mp4`), na YouTube nahrané není. Ukazuje popup 1.1.1, takže patří ven až s touhle verzí.

## Verze 1.1.0 (příprava 2026-12-26, vydání v neděli 27. 12.): okraj po oříznutí a doladění ořezu

**V obchodě je 1.0.6** (ověřeno 25. 12.). Koncept 1.0.7 (nová ikona) do kontroly nešel, jeho změna vychází až tady. Číslo 1.1.0 je v Dashboardu použité dvakrát: první balíček byl bez doladění ořezu, nahradil ho 1.1.1 a ten znovu 1.1.0. Obchod přijal i nižší číslo, než jaké bylo v konceptu (ověřeno 26. 12.).

**Co je nového proti obchodní 1.0.6:**
- Okraj ("Padding"): po oříznutí přidá na každou stranu stejně velké prázdné místo, v px nebo v % delší strany. Platí v popupu, přes pravé tlačítko i pro ořezané stažené obrázky.
- Náhled "Před" a "Po" ve stejném měřítku.
- "Doladit ořez": volba pro téměř neviditelné pixely je teď v zavřeném řádku, přibyla vlastní hranice (posuvník 1 až 50 % krytí) a přepínač "Ignorovat osamělé tečky" (ve výchozím stavu vypnutý, u automaticky ořezaných stažených obrázků neplatí).
- Nová ikona s fialovým přechodem (z 1.0.7).
- Karta "What's new" se po aktualizaci ukáže poprvé, se třemi body (`lib/whats-new.js`).
- Nejsou v ní větve `remove-background` a `found-us`.

**Co je potřeba v Dashboardu:**
1. **Package** → **Upload new package**: `dist/edge-trim-1.1.0.zip`. Oprávnění se nemění.
2. **Popisy ve všech 51 jazycích:** řádek ★ a oddíl o okraji, dva nové body v CLEAN EDGES (EN a CS níže, ostatní `store/descriptions/<kód>.txt`; `store/dashboard/descriptions4.py`).
3. **Snímky ve všech 51 jazycích** ze `store/images/<kód>` (`store/dashboard/screens4.py`): snímek 5 je nový (okraj), na snímcích 2 a 4 je nová ikona. Nakreslené jsou před přidáním doladění ořezu; teď se liší jen mezery o pár pixelů. Před dalším kreslením oprav ve `store/src/shots.html` výřez snímku 5 (`pad: -2`), nový popup by nahoře o kousek uřízl.
4. Všechno v jednom konceptu (jinak hrozí "Mismatching metadata"). **Save draft**, pak **Submit for review** (tvoje kliknutí).
5. Zásady na webu: do seznamu nastavení patří okraj a osamělé tečky, živé dřív, než se odešle ke kontrole.
6. **Privacy practices:** jen zdůvodnění `storage` (přibyl okraj a osamělé tečky, text v tabulce Permissions Justification).
7. Beze změny: dlaždice, kategorie, ostatní pole v Privacy practices, promo videa (na konci pořád říkají "42 languages").

**Stav 26. 12.:** v konceptu je balíček 1.1.0, popisy a snímky ve všech 51 jazycích a zdůvodnění `storage`, všechno porovnané se soubory po přenačtení. Zásady na webu jsou živé (EN i CS). Filip 1.1.0 odeslal ke kontrole 26. 12. (Dashboard: "Status: Pending review"). Dokud kontrola neskončí, na koncept nesahat.

## Verze 1.0.7 (příprava 2026-12-24, nevydaná, nahrazuje ji 1.1.0): nová ikona

**V obchodě je 1.0.6** (ověřeno 24. 12. v Dashboardu).

**Co je nového proti 1.0.6:** jen ikona s fialovým přechodem, stejným jako u ostatních rozšíření (tvary beze změny). Balíček se od 1.0.6 liší jen v `manifest.json` (verze) a ve čtyřech souborech `icons/icon*.png`. Karta "What's new" se neukáže.

**Co je potřeba v Dashboardu:**
1. **Package** → **Upload new package**: `dist/edge-trim-1.0.7.zip`. Oprávnění se nemění.
2. **Store icon:** nová už je v konceptu (ověřeno 24. 12.).
3. Beze změny: popisy, snímky, dlaždice, videa, kategorie, Privacy practices. Snímky a dlaždice nebyly kvůli nové ikoně předělané.
4. **Submit for review** (tvoje kliknutí).

**Stav 24. 12.:** balíček 1.0.7 je nahraný v konceptu a ověřený po přenačtení. Chybí jen Submit for review.

## Verze 1.0.6 (příprava 2026-12-22): 8 nových jazyků v obchodě, tlačítko "Add shadow" pod výsledky

**Co je nového proti 1.0.5:**
- Rozhraní v 51 jazycích, stejných jako Subtitle Overlay. Přibyly amharština (`am`), gudžarátština (`gu`), kannadština (`kn`), malajálamština (`ml`), maráthština (`mr`), svahilština (`sw`), tamilština (`ta`), telugština (`te`) a mongolština (`mn`). Mongolštinu obchod nepodporuje, je jen v rozšíření. Obchod tak má 51 jazyků (50 bez mongolštiny, portugalština dvakrát).
- Tlačítko "Add shadow" pod oříznutými obrázky (commit d87bfff).
- Řádek tlačítek pod výsledky se láme jako celek: popisky se nedělí na dva řádky a v němčině, nizozemštině, řečtině a ukrajinštině už tlačítko nepřečnívá z popupu.
- Všech pět snímků ve všech 51 jazycích znovu: snímek 1 ukazuje nové tlačítko, snímek 5 "51 jazyků". Ve všech popisech "51" a doplněný seznam jazyků.
- Překlady psal Claude, rodilý mluvčí je nekontroloval.

**Co je potřeba v Dashboardu:**
1. **Package** → **Upload new package**: `dist/edge-trim-1.0.6.zip`. Oprávnění se nemění.
2. **Popisy ve všech 51 jazycích** (EN a CS níže, ostatní `store/descriptions/<kód>.txt`).
3. **Snímky ve všech 51 jazycích** ze `store/images/<kód>`.
4. Všechno v jednom konceptu (jinak hrozí "Mismatching metadata"). **Save draft**, pak **Submit for review** (tvoje kliknutí).
5. Beze změny: ikona, dlaždice, kategorie, Privacy practices. Promo videa na YouTube ještě říkají "42 languages" (na konci), nově nevyrobená.

**Stav 22. 12.:** koncept 1.0.6 je v Dashboardu kompletní, uložený a ověřený po přenačtení. Chybí jen Submit for review (Filipovo kliknutí).

## Verze 1.0.5 (příprava 2026-12-17): štítek zdroje u odkazů, nové snímky

**V obchodě je 1.0.4** (ověřeno 17. 12. na veřejné stránce obchodu).

**Co je nového proti 1.0.4:**
- Odkazy z rozšíření na cleedek.com nesou pevný štítek zdroje (`utm_source=edge-trim.author` u jména autora, `edge-trim.changelog` u odkazu na changelog), aby statistiky webu poznaly, že návštěva přišla z rozšíření. Je stejný pro všechny, nic o člověku neposílá. Stejně jako v Subtitle Overlay a Snap Translate.
- Nové snímky ve všech 43 jazycích: ukazují aktuální popup (ikonka "Open in a tab" v hlavičce, popisek "Drop pictures from the web here"). Staré snímky ukazovaly ještě popup z 1.0.2. Mění se všech pět snímků v každém jazyce (popup je na každém z nich).
- Karta "What's new" se neukáže (oprava bez novinek, `WHATS_NEW` je prázdné).

**Co je potřeba v Dashboardu:**
1. **Package** → **Upload new package**: `dist/edge-trim-1.0.5.zip`. Oprávnění se nemění (balíček se od 1.0.4 liší jen v `manifest.json` (verze), `popup.js` a `lib/whats-new.js`; ověřeno porovnáním obsahu obou zipů).
2. **Snímky ve všech 43 jazycích:** angličtina = globální ze `store/images/en`, ostatní jazyky ze `store/images/<kód>`. Claude je vymění přes `store/dashboard/screens3.py` (s kontrolou po přenačtení).
3. **Beze změny:** popisy (`check-l10n.py` bez nových chyb), ikona, dlaždice, videa (EN Sedzh647_KI, CS i6XUP_xETBw), kategorie, Privacy practices (štítek zdroje není osobní údaj a odkazy vedly na cleedek.com už dřív).
4. **Save draft**, pak **Submit for review** (tvoje kliknutí).

## Verze 1.0.4 (příprava 2026-12-08): uvítací průvodce, volitelný přístup k webům

**Oprava starší poznámky:** v obchodě je od 29. 11. verze 1.0.3, ale je to balíček z 27. 11. (ověřeno 8. 12. stažením balíčku z obchodu: shoduje se s `dist/chrome-web-store/edge-trim-1.0.3.zip`). Uvítací průvodce, volitelný přístup ke všem webům a `activeTab` (commit fff74c3 z 28. 11.) v něm **nejsou**, i když to sekce 1.0.3 níže popisuje. Obchodní 1.0.3 má dál `<all_urls>` jako povinné oprávnění. Tohle všechno přináší až 1.0.4.

**Co je nového proti obchodní 1.0.3:**
- Uvítací průvodce, který se otevře hned po instalaci (vyzkoušení na ukázkových obrázcích, stín, pravé tlačítko, přístup k webům). Později jde otevřít v popupu řádkem "Guide" ("Průvodce") dole.
- Přístup ke všem webům je volitelný: průvodce vysvětlí proč (krok 4), jde povolit i v popupu a zapnutí "Trim downloaded pictures" o něj požádá. Bez něj funguje pravé tlačítko pro obrázky z webu, na kterém člověk je (`activeTab`).
- Popup: "Open in a tab" je ikonka v hlavičce (dřív tlačítko pod plochou na obrázky). Tohle ukazuje promo video.
- Popup: jednorázové tipy pro nováčky (víc obrázků najednou, stín, pravé tlačítko).

**Co je potřeba v Dashboardu:**
1. **Package** → **Upload new package**: `dist/edge-trim-1.0.4.zip`.
2. **Privacy practices:** oprávnění se mění, takže vlož zdůvodnění `activeTab` a `<all_urls>` (optional_host_permissions) z tabulky Permissions Justification níže. Data usage beze změny.
3. Popisy, snímky, ikona, dlaždice: beze změny. Snímky ukazují ještě starý popup ("Open in a tab" pod plochou na obrázky); obchod to nezakazuje, opravit jde v další verzi.
4. Promo video: odkaz na YouTube (obchod soubor nebere).
5. **Submit for review** (tvoje kliknutí). Změna oprávnění může kontrolu prodloužit (odhad, nic ověřeného).

**Riziko:** "People updating from an earlier version keep the access they already gave" (Review Notes níže) je předpoklad, neověřený. Pokud by Chrome lidem po aktualizaci přístup vzal, pravé tlačítko na obrázky z cizích webů (CDN) by u nich hlásilo, že Edge Trim přístup nemá, a nabídlo by průvodce. "Trim downloaded pictures" by se tiše vypnulo. Předem to ověřit nejde: rozbalená verze má jiné ID než verze z obchodu, takže aktualizaci z 1.0.3 vyzkoušet nelze. Zkontrolovat to po vydání na vlastním Chromu, kde je 1.0.3 z obchodu.

**Stav 8. 12.:** v konceptu je balíček 1.0.4, zdůvodnění `activeTab` a nová videa (Neveřejné): globální EN https://www.youtube.com/watch?v=Sedzh647_KI, české https://www.youtube.com/watch?v=i6XUP_xETBw (dřív uAGTqHALjk4 a GHCUgSnQijY). Koncept uložený, Submit for review je na Filipovi.

**Před nahráním:** rozbalit zip, načíst v Chromu nebo Arcu (Load unpacked) a projít: průvodce se otevře, ikonka v hlavičce popupu otevře kartu, pravé tlačítko na obrázek ořízne a zkopíruje, zapnutí "Trim downloaded pictures" požádá o přístup.

## Verze 1.0.3 (2026-11-27): 11 nových jazyků

**Co je nové:** stejných 42 jazyků rozhraní jako Subtitle Overlay. Přibyly bulharština (`bg`), bengálština (`bn`), katalánština (`ca`), estonština (`et`), perština (`fa`, zprava doleva), hebrejština (`he`, zprava doleva), litevština (`lt`), lotyština (`lv`), ruština (`ru`), slovinština (`sl`) a srbština (`sr`, cyrilice). Obchod tak má 43 jazyků (42 + angličtina). Pro každý nový jazyk: rozhraní (`lib/locales/<kód>.json`, 73 společných textů převzatých slovo od slova ze Subtitle Overlay, zbytek nový), název a shrnutí (`_locales/<kód>/messages.json`), popis (`store/descriptions/<kód>.txt`), texty a pět snímků (`store/images/<kód>`). Položky menu a varování o oprávněních jsou z Chromu 157 (`locale.pak`). Tykání a vykání jako v Subtitle Overlay: hebrejština, perština a bengálština vykají, ostatní tykají. Překlady psal Claude, rodilí mluvčí je nekontrolovali.

**Změny ve starých jazycích:** ve všech 32 popisech "31" na "42" a doplněný seznam jazyků (převzatý ze Subtitle Overlay), na snímku 5 všech jazyků "42 jazyků". Arabština měla na snímcích 2 a 4 obrácené rozměry ("px 532 × 530"), opraveno v rozšíření i na snímcích (stejná oprava je v perštině a hebrejštině). Revolut se nově ukazuje i ve slovinštině, litevštině, lotyštině, estonštině a katalánštině (jako v Subtitle Overlay). Seznam jazyků rozhraní je ve všech popisech nově podle abecedy daného jazyka (bez poznámky "zprava doleva") a v turečtině je opravený rozbitý seznam (2026-11-28).

**Ověřeno:** `check-l10n.py` bez chyb u nových jazyků (u čínštiny 2 starší upozornění na klíče Alipay), snímky nových jazyků berou skutečný popup, kontrola rozvržení snímků bez překryvů. Neověřeno: instalace balíčku 1.0.3 v Chromu (Google Chrome už nedovolí načíst rozšíření z příkazové řádky). Video ukazuje dál původní vlajky jazyků.

**Postup:** v Dashboardu je publikovaná 1.0.2 (dřív jsem tu mylně psal, že se nikdy nenahrála; opraveno 2026-11-27 podle stránky Package). 1.0.3 na ni navazuje.

1. **Balíček:** `dist/chrome-web-store/edge-trim-1.0.3.zip` přes **Package** → **Upload new package** (zip 1.0.2 je přesunutý do `dist/`). Oprávnění se mění: přístup ke všem webům je nově volitelný a přibylo `activeTab`, takže v **Privacy practices** vlož nová zdůvodnění z tabulky níže.
2. **Angličtina:** Description = blok ze sekce Store Listing (změnil se seznam jazyků), snímky z `1-globalni-en` (oproti nahraným se změnil snímek 5 a od 1.0.2 všechny).
3. **Čeština:** popis ze sekce Česká verze obchodu, snímky z `2-cestina-cs`.
4. **Dalších 41 jazyků:** pro každý `3-dalsi-jazyky/<kód>` (popis `<kód>.txt` + 5 snímků). Nové kódy: `bg` Bulgarian, `bn` Bengali, `ca` Catalan, `et` Estonian, `fa` Persian, `he` Hebrew, `lt` Lithuanian, `lv` Latvian, `ru` Russian, `sl` Slovenian, `sr` Serbian. Claude to umí přes `store/dashboard/fill.py` a `screens.py`.
5. **Všech 43 jazyků v jednom konceptu** (jinak hrozí "Mismatching metadata" jako u Subtitle Overlay 1.0.17).
6. **Beze změny:** ikona, dlaždice, videa, kategorie, Privacy practices.
7. **Save draft** a **Submit for review** (tvoje kliknutí).

## Verze 1.0.2 (2026-11-17, publikovaná)

**Co je nové:** jednorázová karta s prosbou o podporu po 100 oříznutých obrázcích, Ko-fi jako první v "Support the creator" (v čínštině, zjednodušené i tradiční, Alipay přes Stripe odkaz, i na kartě podpory), obrazovka "Language & appearance" se seznamem jazyků, "Open in a tab" pod plochou pro přetažení, dva sloupce v široké kartě, větší přepínače, opravy nabídky pravého tlačítka a názvů souborů. Oprávnění se nemění. Popisy v obchodě zůstávají (popisky v uvozovkách pořád sedí na popup, `check-l10n.py`: All good).

1. **Balíček:** `dist/chrome-web-store/edge-trim-1.0.2.zip` přes **Package** → **Upload new package**. (Starý `edge-trim-1.0.1.zip` je přesunutý do `dist/`.)
2. **Snímky ve všech 32 jazycích jsou nové** (nové UI: "Open in a tab", větší přepínač, kratší popisek u stahování; popup na snímku 1 posunutý výš, aby se v ukrajinštině neusekl). Angličtina = globální z `1-globalni-en`, čeština z `2-cestina-cs`, ostatní z `3-dalsi-jazyky/<kód>`. Claude je vymění přes `store/dashboard/screens.py`.
3. **Beze změny:** popisy, ikona, dlaždice, videa, kategorie, Privacy practices (počítadlo pro kartu podpory zůstává v prohlížeči, nic nového neodchází).
4. **Zásady na webu:** cleedek.com/edge-trim/privacy doplněné o počítadlo karty podpory a odkazy na ní, datum 17. 11. 2026.
5. **Save draft** a **Submit for review** (tvoje kliknutí).

## Překlady do 32 jazyků (2026-11-09, součást verze 1.0.1)

**Co je nové:** rozhraní rozšíření ve stejných 31 jazycích jako Subtitle Overlay (arabština zprava doleva), nový název "Edge Trim: Auto Crop Transparent PNG & Add Shadow" přeložený do všech 32 jazyků obchodu (obchod ho bere z balíčku, `_locales/<kód>/messages.json`), popisy ve 32 jazycích a pět snímků pro každý jazyk (`store/images/<kód>/screenshot-1.png` až `-5.png`). Francouzština tyká (tu) v rozšíření, v popisu i na snímcích; jen citace oprávnění zůstávají v Chromově znění (vous). Překlady psal Claude, rodilí mluvčí je nekontrolovali.

**Verze:** překlady jdou do 1.0.1. Filip první odeslání 1.0.1 ke kontrole 2026-11-09 zrušil, takže koncept dostal nový `edge-trim-1.0.1.zip` (zabalený až s překlady). Postup pro 1.0.1 pod touhle sekcí tím nahrazuješ.

**Stav 2026-11-09:** koncept 1.0.1 v Dashboardu je kompletní a ověřený po přenačtení stránky: balíček 1.0.1 se 32 jazyky (Package → Draft), popisy ve všech 32 jazycích (přesná shoda se zdroji), 5 snímků v každém jazyce (angličtina globální, ostatní vlastní), videa (globální anglické uAGTqHALjk4, české GHCUgSnQijY), Privacy practices z prvního konceptu. Všechno nahrál Claude přes Arc. Filip ho 2026-11-09 odeslal ke kontrole (Dashboard: "Status: Pending review"). Až projde, řekni Claudovi, ať zapíše 1.0.1 do changelogu na cleedek.com a opraví tabulku Version History.

1. **Balíček a upload složka:** oba příkazy ze sekce Packaging (zip, pak složka `dist/chrome-web-store`). Nahraj zip přes **Package** → **Upload new package**. Oprávnění se nemění.
2. **Angličtina:** Description = celý blok ze sekce Store Listing (změnil se první řádek a seznam jazyků rozhraní). Screenshots = smaž pět starých a nahraj `screenshot-1.png` až `screenshot-5.png` z `1-globalni-en` v tomto pořadí.
3. **Čeština:** popis ze sekce Česká verze obchodu, snímky z `2-cestina-cs`.
4. **Dalších 30 jazyků:** pro každý vyber jazyk v rozbalovacím seznamu nahoře ve Store listing, do Description vlož celý `store/descriptions/<kód>.txt` a do snímků toho jazyka nahraj pět obrázků z `3-dalsi-jazyky/<kód>` v pořadí 1 až 5. Kódy: `ar` arabština, `da` dánština, `de` němčina, `el` řečtina, `es` španělština, `fi` finština, `fil` filipínština, `fr` francouzština, `hi` hindština, `hr` chorvatština, `hu` maďarština, `id` indonéština, `it` italština, `ja` japonština, `ko` korejština, `ms` malajština, `nl` nizozemština, `no` norština, `pl` polština, `pt_BR` portugalština (Brazílie), `pt_PT` portugalština (Portugalsko), `ro` rumunština, `sk` slovenština, `sv` švédština, `th` thajština, `tr` turečtina, `uk` ukrajinština, `vi` vietnamština, `zh_CN` čínština (Čína), `zh_TW` čínština (Tchaj-wan). V Dashboardu jsou jazyky pojmenované anglicky.
5. **Všech 32 jazyků v jednom konceptu:** u Subtitle Overlay 1.0.17 obchod hlásil "Mismatching metadata", když se popisy v jazycích rozcházely.
6. **Beze změny:** ikona, dlaždice (ty jsou společné pro všechny jazyky), kategorie, Privacy practices. **Video:** Global promo video je anglické (platí pro všechny jazyky bez vlastního), čeština má v Localized promo video české. Odkazy jsou v odstavci o videu níže.
7. **Save draft** a **Submit for review** (to je tvoje kliknutí).

Dashboard umí vyplnit i Claude přes Arc. Nástroje upravené pro Edge Trim jsou v `store/dashboard/` (jen v počítači, jako celé `store/`): `fill.py <kód> <soubor>` dá popis do zvoleného jazyka, `screens.py <kód…>` vymění snímky jazyka za ty ze `store/images/<kód>` (`en` = globální snímky, ostatní kódy = snímky daného jazyka; jeden jazyk trvá asi minutu), `setvideo.py <kód> <localized|global> <odkaz>` vyplní video, `savewait.py` klikne na Save draft a počká na potvrzení. Pracují jen v kartě Dashboardu (proměnná `ARC_TAB`), aktivní kartu v Arcu nechávají být. Snímky se v Dashboardu ukládají hned při nahrání a odebrání (ověřeno přenačtením stránky), popisy a videa až přes Save draft.

**Kontrola překladů:** `python3 store/check-l10n.py` projde všech 51 jazyků (stejné klíče jako angličtina, popisky v uvozovkách přesně podle popupu, oprávnění v Chromově znění, délka názvu do 75 a shrnutí do 132 znaků, žádné kudrnaté uvozovky ani dlouhé pomlčky). Snímky jednoho jazyka znovu: `node store/render.mjs <kód> shots`.

## Postup pro aktualizaci 1.0.1 (původní, před překlady do 32 jazyků)

Tohle byl postup pro první koncept 1.0.1 s 8 jazyky. Platí z něj dál body 1 (zásady na webu), 6 (Privacy practices) a 8 (po schválení); balíček, popisy a snímky nahrazuje sekce Překlady do 32 jazyků výše.

V obchodě je verze 1.0.0 (zveřejněná 2026-11-05, ověřeno na veřejné stránce obchodu 2026-11-08). Položka už existuje, takže nic nezakládáš znovu: nahraješ nový balíček a změníš jen to, co je níže. Všechno k nahrání je v `dist/chrome-web-store`.

1. **Nejdřív zásady ochrany soukromí na webu.** Nová verze stránky https://cleedek.com/edge-trim/privacy (EN + CS) musí být živá dřív, než odešleš ke kontrole: rozšíření teď umí poslat zprávu (formulář a stránka po odebrání), a kdyby zásady pořád tvrdily "nic se nesbírá", nesedělo by to s odpověďmi v Privacy practices. Hotovo 9. 11. 2026 (commit e1ebfd1 v cleedek-portfolio, živé EN i CS).
2. **Balíček:** https://chrome.google.com/webstore/devconsole → Edge Trim → **Package** → **Upload new package** → `dist/chrome-web-store/edge-trim-1.0.1.zip`. Oprávnění se nemění, takže se tě obchod nebude ptát na nová zdůvodnění.
3. **Store listing, angličtina:** v poli **Description** smaž starý text a vlož celý nový blok ze sekce Store Listing. **Screenshots:** smaž všech 5 starých a nahraj `screenshot-1.png` až `screenshot-5.png` z `1-globalni-en` v tomto pořadí (změnily se jen 1 a 3, ale takhle nemusíš hlídat pořadí). Ikona, dlaždice, video, kategorie a název zůstávají.
4. **Store listing, čeština:** nahoře v rozbalovacím seznamu jazyka vyber **Czech (čeština)**, vlož nový český popis ze sekce Česká verze obchodu a stejně vyměň snímky za ty z `2-cestina-cs`.
5. **Store listing, dalších 6 jazyků (nové v 1.0.1):** v rozbalovacím seznamu jazyka postupně vyber **Slovak**, **German**, **French**, **Spanish**, **Vietnamese** a **Chinese (China)** a do Description vlož celý obsah `store/descriptions/<jazyk>.txt` (sk, de, fr, es, vi, zh_CN). Snímky tam nenahrávej (u Subtitle Overlay mají další jazyky taky jen popis). Ulož všech 8 jazyků v jednom konceptu: u Subtitle Overlay 1.0.17 obchod hlásil "Mismatching metadata", když se popisy v jazycích rozcházely. Popisky v uvozovkách sedí přesně na texty rozšíření v daném jazyce, oprávnění jsou v Chromově znění. Překlady psal Claude, rodilý mluvčí je nekontroloval. Dashboard umí vyplnit i Claude přes Arc (nástroje v `~/subtitle-overlay/store/dashboard/`).
6. **Privacy practices:** v Data usage nech zaškrtnuté **Website content** a nově zaškrtni **Personally identifiable information** (nepovinný e-mail ve formuláři) a **Personal communications** (text zprávy). Tři prohlášení dole zůstávají zaškrtnutá. Single purpose, zdůvodnění oprávnění, Remote code (No) a odkaz na zásady se nemění. Podrobně v sekci Privacy & Data Use.
7. Klikni na **Save draft** a pak **Submit for review**. Balíček, texty, obrázky i Privacy practices jdou ke kontrole společně. Obchod nemá pole "co je nového", takže novinky lidi uvidí v popisu a v changelogu na cleedek.com.
8. **Až to projde:** řekni Claudovi, ať zapíše 1.0.1 do changelogu na cleedek.com (návrh je připravený, ale nepushnutý) a opraví tabulku Version History níže.

**Video, přegenerované 2026-11-09:** záběr 8 teď ukazuje přepínač Trim / Add shadow nahoře v popupu (kurzor klikne na Add shadow a popup sjede dolů na sekci stínu). Video je delší, 40 s místo 33,5 s: záběry s textem ke čtení (1, 4, 5, 7, 12 a 13) mají víc času, děj ostatních záběrů je stejný. Nová videa jsou v upload složce: `1-globalni-en/video-pro-youtube-en.mp4` a `2-cestina-cs/video-pro-youtube-cs.mp4`. Do obchodu se dostanou jen přes YouTube. Filip je nahrál 2026-11-09: anglické https://www.youtube.com/watch?v=uAGTqHALjk4 (Global promo video, platí pro všechny jazyky bez vlastního videa; dřív tam bylo DIe870U3OOY), české https://www.youtube.com/watch?v=GHCUgSnQijY (Localized promo video v češtině).

## Postup pro první vydání (2026-11-04, už hotové, jen pro informaci)

1. **Vývojářský účet:** stejný jako pro Subtitle Overlay (https://chrome.google.com/webstore/devconsole). Kontaktní e-mail je nastavený u účtu (Subtitle Overlay ho ukazuje). Klikni na **Add new item**.
2. **Zásady ochrany soukromí:** jsou online na https://cleedek.com/edge-trim/privacy (stránka `src/pages/[...lang]/edge-trim/privacy.astro` v repu cleedek-portfolio, stejně jako u Subtitle Overlay). Odkaz vlož do Privacy policy URL.
3. **Balíček:** nahraj `dist/chrome-web-store/edge-trim.zip`.
4. **Store listing:** vyplň texty níže (název a krátký popis si obchod vezme z balíčku, vyplňuješ hlavně Description a Category).
5. **Obrázky:** ze složky `1-globalni-en` nahraj `screenshot-1.png` až `screenshot-5.png` v tomto pořadí do Screenshots, `small-promo-tile-440x280.png` do Small promo tile a `marquee-promo-tile-1400x560.png` do Marquee promo tile. Dlaždice jsou podle Googlu společné pro všechny jazyky.
6. **Promo video (nepovinné):** nahraj `video-pro-youtube-en.mp4` na YouTube (stačí neveřejné) a odkaz vlož do pole pro video.
7. **Česká verze:** v Store listing nahoře v rozbalovacím seznamu jazyka vyber **Czech (čeština)**, vlož český popis ze sekce Česká verze obchodu, nahraj snímky ze `2-cestina-cs` a odkaz na české video (podrobně v té sekci).
8. **Ikona v obchodě:** do pole Store icon nahraj `store-icon-128.png`.
9. **Privacy:** vyplň podle sekcí Permissions Justification a Privacy & Data Use. U dat zaškrtni jen Website content.
10. **Distribution:** Visibility = Public, Regions = All regions, zdarma.
11. Klikni na **Submit for review**. Kvůli přístupu na všechny weby (`<all_urls>`, nově volitelný) počítej s delší kontrolou.

Obrázky pro obchod se dělají ze šablon ve `store/src` (skutečný popup a fotka talíře z tvého dema). Znovu je uložíš příkazem `node store/render.mjs` (anglicky) nebo `node store/render.mjs cs` (česky). Video vyrobí `store/video/render-all.sh` (anglicky, asi 2 minuty) nebo `store/video/render-all.sh cs` (česky).

## Store Listing

**Extension Name** (49 of 75 characters, from `_locales/en/messages.json`; every language has its own translation after the colon, as in Subtitle Overlay)
Edge Trim: Auto Crop Transparent PNG & Add Shadow

**Short Description** (122 of 132 characters, same as `_locales/en/messages.json`)
Crop transparent PNG pictures right to their edge and add a drop shadow. Drop, paste or right-click. All on your computer.

**Detailed Description** (plain text: the store strips bold and links, so the ★ lines and CAPITAL headings do the highlighting, as in Subtitle Overlay's listing. Copy the whole block.)

```
Crop transparent PNG pictures right to the edge of what's in them, and add a drop shadow.

Edge Trim removes the empty space around cut-out photos, product shots and logos, so they line up in your layouts without fiddling with crops. Drop, paste or right-click a picture and get back a lossless PNG with the same name. Then add a drop shadow if you like. Everything happens on your computer.

★ THE HIGHLIGHTS
★ One drop: the empty space around a transparent picture is gone, the file name stays
★ Right-click any picture on a web page: trimmed and copied, or saved
★ Downloads arrive trimmed: turn it on once and every PNG, WebP, AVIF or GIF you download is trimmed
★ Pixels you can't see don't count: nearly invisible leftovers from background removal no longer make the crop too big
★ Padding: adds the same empty space back on every side, in pixels or percent
★ Remove background: cuts the subject out of a photo, on your computer
★ Add a drop shadow: five looks drawn from the picture's own outline, then fine-tune the light, colour and softness
★ Free and open source: no ads, no account, no picture ever uploaded

━━━━━━━━━━━━━━━━━━━━

TRIM IN THE POPUP
• Drop pictures into the popup, click to choose files, or paste a copied picture (⌘V / Ctrl+V)
• Each result shows its size before and after, for example 2000 × 2000 → 750 × 667 px, with Copy and Download next to it
• Several pictures at once? "Download all" saves them in one click, and "Open in a tab" gives you more room for big batches
• Click a trimmed picture to see it at full width
• The result is always a lossless PNG with the original name: "logo.png" stays "logo.png", "photo.webp" becomes "photo.png"

RIGHT FROM THE PAGE
• Right-click any picture and choose "Trim and copy image" or "Trim and save image"
• Right-click a download link and choose "Trim and download linked image" to get the full-size picture behind a small or watermarked preview
• A short note at the bottom of the page says what happened

DOWNLOADS ARRIVE TRIMMED
• Turn on "Trim downloaded pictures" (off by default) and every PNG, WebP, AVIF or GIF you download from a website is replaced by a trimmed copy with the same name
• It reacts to the finished download, so it also works after a countdown or a captcha (which you still get through yourself)
• JPEGs, animated pictures and pictures with nothing to trim stay as they are, and so does a download the site won't hand over a second time

CLEAN EDGES
• Keep: cuts right after the last pixel that isn't fully transparent, for an exact edge
• Trim haze: pixels under 2% opacity don't count, so nearly invisible leftovers from background removal don't stretch the crop. You can't see them, so nothing you can see is cut
• Trim more: also cuts soft shadows and glow (under 10% opacity); check the result, since the object's own soft edge can go too
• Custom: set your own limit with a slider, 1-50% opacity
• Ignore stray spots: tiny spots far from the picture no longer keep empty space around it. Downloads trimmed automatically keep them, because you can't check the result first
• Fake transparency: when a stock or AI picture has the grey-and-white checkerboard painted in, rows and columns with nothing but the pattern are cut away too

PADDING
• Set "Padding" to 8, 16 or 32 px, to 2, 5 or 10% of the picture's longer side, or type your own number
• Compare: drag the slider between before and after, and zoom in
• The popup, right-click and trimmed downloads all use it

REMOVE BACKGROUND (OPTIONAL)
• Turn on "Remove background" in the popup, and Edge Trim cuts the subject out of a photo, then trims it. JPEG photos work too
• The first time, it downloads about 200 MB of data, only when you ask for it. You can remove the data again at any time
• An AI model does the work on your computer, so your photos are never uploaded. It needs a graphics chip your browser can use
• It works in the popup. Right-click and trimmed downloads leave the background as it is

ADD A DROP SHADOW (OPTIONAL)
• Add a picture, open "Shadow" and see it large, with its shadow
• Five looks to start from: Soft, Strong, Floating, Above and Side
• Advanced settings: the type (on a surface, floating or classic), where the light comes from, the colour (six to pick from, or any hex code), intensity, softness and distance; the previews follow every slider
• Check it on a white, grey, black or transparent background (only for looking: the file stays transparent)
• Save your favourite looks to "My shadows"
• "Download with shadow" gives you the picture with its shadow on a transparent background, cropped to where the shadow ends
• No AI: the shadow is drawn from the picture's own outline, on your computer

WORKS WITH
PNG, WebP, AVIF and GIF (the first frame). SVG isn't supported. JPEG has no transparency to trim, but you can remove its background in the popup.

INTERFACE IN 51 LANGUAGES
Amharic, Arabic, Bengali, Bulgarian, Catalan, Chinese (Simplified), Chinese (Traditional), Croatian, Czech, Danish, Dutch, English, Estonian, Filipino, Finnish, French, German, Greek, Gujarati, Hebrew, Hindi, Hungarian, Indonesian, Italian, Japanese, Kannada, Korean, Latvian, Lithuanian, Malay, Malayalam, Marathi, Mongolian, Norwegian, Persian, Polish, Portuguese, Romanian, Russian, Serbian, Slovak, Slovenian, Spanish, Swahili, Swedish, Tamil, Telugu, Thai, Turkish, Ukrainian, and Vietnamese. It follows your browser, or pick one at the bottom of the popup. A dark or light look, or the same as your browser.

PRIVACY
Every picture is trimmed on your computer and is never uploaded. If you use "Remove background", its data is downloaded once from data.cleedek.com, only when you ask for it. There are no analytics, no ads and no accounts, and Edge Trim only remembers your settings, in your browser. The only thing that ever leaves it is a message you choose to send: through "Problem or idea?" in the popup, or on the short page that opens if you remove the extension. Details in the privacy policy.

PERMISSIONS
• "Read and change all your data on all websites": when you right-click a picture or a download link and choose an Edge Trim option, the extension loads that one picture from where the page points to it, and shows a short note on the page. With "Trim downloaded pictures" on, it loads a picture you have just downloaded once more from the same address. Otherwise it does nothing on a page.
• "Manage your downloads": to save the trimmed picture to your Downloads folder and, with "Trim downloaded pictures" on, to replace a download with its trimmed copy.

OPEN SOURCE
The whole extension is open source (GPL-3.0), so anyone can check exactly what it does: github.com/Cleedek/edge-trim. Plain JavaScript, with no build step. Only "Remove background" uses anything else: ONNX Runtime and the BEN3 model.

PROBLEM OR IDEA?
Something not working, or missing a feature? "Problem or idea?" at the bottom of the popup sends me a message. I read every one.

SUPPORT THE CREATOR
Edge Trim is free and has no ads. If it saves you some fiddling with crops, the popup has a "Support the creator" page with Revolut, PayPal, Solana and Sui. Completely optional, and thank you!

Created with 💜 by Cleedek in Vietnam.
```

**Category**
Art & Design (in the store's Lifestyle group, chromewebstore.google.com/category/extensions/lifestyle/art; checked 2026-11-04). Alternative: Tools.

**Single Purpose**
Prepares cut-out images: makes the background transparent if the picture still has one, crops the picture to the edge of its visible content, and can then add a shadow under it.

**Primary Language**
English

## Česká verze obchodu (lokalizace)

**Postup:** v Developer Dashboard otevři **Store listing**, nahoře v rozbalovacím seznamu jazyka vyber **Czech (čeština)** a vlož popis z bloku níže. Název a krátké shrnutí si obchod vezme z balíčku (`_locales/cs`), ty se tu nevyplňují.

**Obrázky:** ze složky `dist/chrome-web-store/2-cestina-cs` nahraj `screenshot-1.png` až `screenshot-5.png` v tomto pořadí. České video (`video-pro-youtube-cs.mp4`) nahraj na YouTube zvlášť a jeho odkaz vlož do pole pro video v české verzi: podle Googlu jde lokalizovat popis, snímky a video. Propagační dlaždice lokalizovat nejdou, takže česká `promo-tile.png` a `promo-marquee.png` ve `store/images/cs` obchod nepoužije a všude se ukážou anglické. Texty na obrázcích i ve videu používají stejné názvy tlačítek jako český popup a stejné položky menu jako český Chrome.

**Popis (Description):**

```
Ořízne průhledné PNG obrázky přesně na hranu toho, co v nich je, a přidá k nim stín.

Edge Trim odstraní prázdné místo kolem vyříznutých fotek, produktových snímků a log, takže ti v návrzích sednou bez piplání s ořezem. Přetáhni, vlož nebo klikni pravým na obrázek a dostaneš zpátky bezeztrátové PNG se stejným názvem. Pak můžeš přidat stín. Všechno se děje v tvém počítači.

★ TO HLAVNÍ
★ Jedno přetažení: prázdné místo kolem průhledného obrázku zmizí, název souboru zůstane
★ Pravým tlačítkem na jakýkoli obrázek na webu: oříznutý a zkopírovaný, nebo uložený
★ Stažené obrázky rovnou oříznuté: zapneš to jednou a každé PNG, WebP, AVIF nebo GIF, které stáhneš, se ořízne
★ Pixely, které nejsou vidět, se nepočítají: téměř neviditelné zbytky po odstranění pozadí už ořez nezvětší
★ Okraj: přidá zpátky stejně velké prázdné místo na každé straně, v pixelech nebo procentech
★ Odstranit pozadí: vyřízne z fotky hlavní objekt, přímo v tvém počítači
★ Přidej stín: pět vzhledů z obrysu samotného obrázku, pak dolaď světlo, barvu a měkkost
★ Zdarma a open source: bez reklam, bez účtu, žádný obrázek se nenahrává

━━━━━━━━━━━━━━━━━━━━

OŘEZ V POPUPU
• Přetáhni obrázky do popupu, klikni a vyber soubory, nebo vlož zkopírovaný obrázek (⌘V / Ctrl+V)
• U každého výsledku vidíš velikost před a po, třeba 2000 × 2000 → 750 × 667 px, a vedle tlačítka Kopírovat a Stáhnout
• Víc obrázků naráz? "Stáhnout vše" je uloží jedním klikem a "Otevřít na kartě" ti dá víc místa na velké dávky
• Klikni na oříznutý obrázek a uvidíš ho na celou šířku
• Výsledek je vždy bezeztrátové PNG s původním názvem: "logo.png" zůstane "logo.png", z "foto.webp" bude "foto.png"

PŘÍMO ZE STRÁNKY
• Klikni pravým na jakýkoli obrázek a zvol "Oříznout a zkopírovat obrázek" nebo "Oříznout a uložit obrázek"
• Klikni pravým na odkaz ke stažení a zvol "Oříznout a stáhnout obrázek z odkazu": dostaneš obrázek v plné velikosti, ne jen malý náhled nebo náhled s vodoznakem
• Krátká poznámka dole na stránce řekne, co se stalo

STAŽENÉ OBRÁZKY ROVNOU OŘÍZNUTÉ
• Zapni "Ořezávat stažené obrázky" (ve výchozím stavu je vypnuté) a každé PNG, WebP, AVIF nebo GIF, které z webu stáhneš, se nahradí oříznutou kopií se stejným názvem
• Reaguje až na dokončené stažení, takže funguje i po odpočtu nebo captche (tu ale vyplníš sám)
• JPEGy, animované obrázky a obrázky, na kterých není co ořezat, zůstanou, jak jsou. Stejně tak stažený soubor, který web podruhé nevydá

ČISTÉ OKRAJE
• Nechat: řízne hned za posledním pixelem, který není úplně průhledný, pro přesnou hranu
• Oříznout opar: pixely pod 2 % krytí se nepočítají, takže téměř neviditelné zbytky po odstranění pozadí ořez nenatáhnou. Nejsou vidět, takže se neusekne nic, co je vidět
• Oříznout víc: odřízne i jemné stíny a záři (pod 10 % krytí). Zkontroluj výsledek, může zmizet i měkký okraj samotného objektu
• Vlastní: nastav si vlastní hranici posuvníkem, 1-50 % krytí
• Ignorovat osamělé tečky: drobné tečky daleko od obrázku už kolem něj nedrží prázdné místo. U automaticky ořezaných stažených obrázků zůstávají, protože výsledek nemůžeš předem zkontrolovat
• Falešná průhlednost: když má obrázek z fotobanky nebo z AI šedobílou šachovnici namalovanou přímo v sobě, odříznou se i řádky a sloupce, ve kterých není nic než ten vzor

OKRAJ
• Nastav "Okraj" na 8, 16 nebo 32 px, na 2, 5 nebo 10 % z delší strany obrázku, nebo napiš vlastní číslo
• Porovnat: táhlem přejíždíš mezi stavem před a po a obrázek si můžeš přiblížit
• Platí v popupu, přes pravé tlačítko i pro ořezané stažené obrázky

ODSTRAŇ POZADÍ (VOLITELNĚ)
• Zapni v popupu "Odstranit pozadí" a Edge Trim vyřízne z fotky hlavní objekt a pak ho ořízne. Funguje i s fotkami JPEG
• Poprvé se stáhne asi 200 MB dat, a to jen když si o to řekneš. Data můžeš kdykoli zase smazat
• Pracuje AI model přímo v tvém počítači, takže se tvoje fotky nikam nenahrávají. Potřebuje grafický čip, který tvůj prohlížeč umí použít
• Funguje v popupu. Pravé tlačítko a ořezané stažené obrázky pozadí nechávají, jak je

PŘIDEJ STÍN (VOLITELNĚ)
• Přidej obrázek, otevři "Stín" a uvidíš ho ve velkém i se stínem
• Pět vzhledů na začátek: Měkký, Výrazný, Plovoucí, Shora a Ze strany
• Pokročilé nastavení: typ (na podložce, plovoucí nebo klasický), odkud svítí světlo, barva (šest na výběr nebo jakýkoli hex kód), intenzita, měkkost a vzdálenost. Náhledy se mění s každým posuvníkem
• Vyzkoušej ho na bílém, šedém, černém nebo průhledném pozadí (jen na pohled, soubor zůstává průhledný)
• Oblíbené vzhledy si ulož do "Moje stíny"
• "Stáhnout se stínem" ti dá obrázek se stínem na průhledném pozadí, oříznutý tam, kde stín končí
• Žádná AI: stín vzniká z obrysu samotného obrázku, v tvém počítači

PODPOROVANÉ FORMÁTY
PNG, WebP, AVIF a GIF (první snímek). SVG podporované není. JPEG nemá průhlednost, kterou by šlo ořezat, ale v popupu mu můžeš odstranit pozadí.

ROZHRANÍ V 51 JAZYCÍCH
Amharština, angličtina, arabština, bengálština, bulharština, čeština, čínština (zjednodušená), čínština (tradiční), dánština, estonština, filipínština, finština, francouzština, gudžarátština, hebrejština, hindština, chorvatština, indonéština, italština, japonština, kannadština, katalánština, korejština, litevština, lotyština, maďarština, malajálamština, malajština, maráthština, mongolština, němčina, nizozemština, norština, perština, polština, portugalština, rumunština, ruština, řečtina, slovenština, slovinština, srbština, svahilština, španělština, švédština, tamilština, telugština, thajština, turečtina, ukrajinština a vietnamština. Řídí se prohlížečem, nebo si jazyk vybereš dole v popupu. Tmavý nebo světlý vzhled, případně podle prohlížeče.

SOUKROMÍ
Každý obrázek se ořezává v tvém počítači a nikam se nenahrává. Když použiješ "Odstranit pozadí", jednou se pro něj stáhnou data z data.cleedek.com, a to jen když si o to řekneš. Žádná analytika, žádné reklamy, žádné účty a Edge Trim si pamatuje jen tvoje nastavení, v tvém prohlížeči. Ven odejde jen zpráva, kterou se rozhodneš poslat: přes "Problém nebo nápad?" v popupu, nebo na krátké stránce, která se otevře, když rozšíření odebereš. Podrobnosti v zásadách ochrany soukromí.

OPRÁVNĚNÍ
• "Číst a měnit veškerá vaše data na všech webech": když klikneš pravým na obrázek nebo odkaz ke stažení a zvolíš možnost Edge Trim, rozšíření načte ten jeden obrázek z adresy, na kterou stránka odkazuje, a ukáže na stránce krátkou poznámku. Se zapnutým "Ořezávat stažené obrázky" načte obrázek, který jsi právě stáhl, ještě jednou ze stejné adresy. Jinak na stránce nedělá nic.
• "Správa stahování": aby mohl uložit oříznutý obrázek do složky Stažené soubory a se zapnutým "Ořezávat stažené obrázky" nahradit stažený soubor jeho oříznutou kopií.

OPEN SOURCE
Celé rozšíření je open source (GPL-3.0), takže si kdokoli může ověřit, co přesně dělá: github.com/Cleedek/edge-trim. Čistý JavaScript, bez sestavování. Jen "Odstranit pozadí" používá něco navíc: ONNX Runtime a model BEN3.

PROBLÉM NEBO NÁPAD?
Něco nefunguje, nebo ti něco chybí? "Problém nebo nápad?" dole v popupu mi pošle zprávu. Čtu každou.

PODPOŘ AUTORA
Edge Trim je zdarma a bez reklam. Pokud ti ušetří piplání s ořezy, v popupu najdeš stránku "Podpořit autora" s QR platbou, Revolutem, PayPalem, Solanou a Sui. Úplně dobrovolně, a děkuju!

S 💜 ve Vietnamu vytváří Cleedek.
```

## Graphics & Assets

| Asset | Dimensions | Status | Filename |
|-------|-----------|--------|----------|
| Store Icon | 128×128 PNG | ✅ Ready | `icons/icon128.png` |
| Screenshot 1: popup, before and after | 1280×800 | ✅ Re-rendered 2026-11-08 with the Trim / Add shadow switch | `store/images/en/screenshot-1.png` |
| Screenshot 2: right-click menu on a shop's picture | 1280×800 | ✅ In the store since 1.0.0 | `store/images/en/screenshot-2.png` |
| Screenshot 3: the drop shadow | 1280×800 | ✅ Re-rendered 2026-11-08: the old "Add shadow" toggle is gone from the Shadow section | `store/images/en/screenshot-3.png` |
| Screenshot 4: trimming downloads | 1280×800 | ✅ In the store since 1.0.0 | `store/images/en/screenshot-4.png` |
| Screenshot 5: padding, and the promises | 1280×800 | ✅ New in 1.1.0, not in the store yet. The earlier one (invisible leftovers) can still be drawn with `node store/render.mjs en 6` | `store/images/en/screenshot-5.png` |
| Small Promo Tile | 440×280 | ✅ Chosen (concept 2, "Snaps to the edge.") | `store/images/en/promo-tile.png` |
| Marquee Promo Tile | 1400×560 | ✅ Chosen (concept 2, "Snaps to the edge.") | `store/images/en/promo-marquee.png` |
| Promo video (YouTube link) | 1920×1080, 40 s | Re-rendered 2026-11-09: shot 8 shows the Trim / Add shadow switch at the top of the popup, and the shots with text to read are longer (33.5 s → 40 s). Needs uploading to YouTube and the new link in the listing (the store still has the 1.0.0 video) | `store/video/out/edge-trim-promo-en-1080p.mp4` |

All of them are drawn from `store/src` (`shots.html`, `promo.html`) with `node store/render.mjs [lang]`. The sushi platter is the cut-out photo from Filip's demo (`store/src/photos/sushi-platter.webp`); only the made-up logo is drawn in code, and the nearly invisible leftovers in screenshot 5 are added to the photo there (`store/src/samples.js`). The Czech versions have the same file names in `store/images/cs`, and the Czech video is `store/video/out/edge-trim-promo-cs-1080p.mp4`. Since 2026-11-09 every store language has its own five screenshots in `store/images/<code>` (`node store/render.mjs <code> shots`): the words come from `store/src/copy/<code>.json`, the popup in them is the real one in that language, the right-click menu items around Edge Trim's are Chrome's own in that language (`store/src/copy/chrome-menu.json`), and Japanese, Chinese, Korean, Thai, Hindi and Arabic use the matching Noto Sans. Arabic images read from the right; only their text is mirrored, not the layout. The promo tiles and the video stay English (and Czech).

## Permissions Justification

| Permission | Type | Justification |
|------------|------|---------------|
| `contextMenus` | permissions | Adds "Trim and copy image" and "Trim and save image" to the right-click menu on pictures, and "Trim and download linked image" on links, the extension's main way to trim a picture from a web page. |
| `downloads` | permissions | Saves the trimmed picture to the user's Downloads folder when they click Download or "Download all" in the popup, or choose "Trim and save image". Also used when a page blocks copying, so the result is saved instead of lost. With the optional "Trim downloaded pictures" setting turned on (off by default), it notices when a picture download finishes and replaces that file with its trimmed copy under the same name; JPEGs, animated pictures and pictures with nothing to trim are left alone. |
| `scripting` | permissions | After the user chooses an Edge Trim menu item on a picture, or a picture download finishes while "Trim downloaded pictures" is on, runs a small one-off script in that page to: copy the trimmed picture to the clipboard, load the picture with the page's own access when the server refuses a direct load (pictures behind a login), and show a short on-page note saying what happened. Nothing runs on a page otherwise. |
| `storage` | permissions | Remembers the settings on this device: how to treat nearly invisible pixels, whether to ignore stray spots, how much padding to add, whether to trim downloaded pictures, the interface language, the shadow look and preview background last used, the shadow looks the user saved, and whether to remove backgrounds. |
| `activeTab` | permissions | When the user picks an Edge Trim item in the right-click menu, gives access to that one tab only, so the extension can show the result note there, copy the picture to the clipboard, and load pictures hosted on the page's own site, even before the user has allowed access to other sites. |
| `<all_urls>` | optional_host_permissions | Not granted at install. Right after install, the Edge Trim welcome page explains what the access is for (its step 4) and offers "Allow access" or "Not now"; it can also be allowed later from the popup, and turning on "Trim downloaded pictures" asks for it. Pictures on a page are very often served from a different site than the page itself (image hosts, CDNs). To trim the picture (or download link) the user right-clicked, or a picture they just downloaded with "Trim downloaded pictures" on, the extension must load it again from wherever it is hosted, which can be any site. The picture is processed locally; nothing is sent anywhere else. |

## Privacy & Data Use

### Data Collection

**Does the extension collect user data?** Yes, since 1.0.1. Pictures still never leave the device, but two things can now reach the developer, both only when the user chooses to send them: the "Write to me" form in the popup (opened with "Problem or idea?") and the optional "Sorry to see you go" page Chrome opens after removal (feedback.cleedek.com/bye). Google counts a voluntary contact form as collecting user data, and also wants data handled only on the device disclosed ("Extensions are required to disclose how they handle user data, even when data is processed or stored locally", User Data FAQ, developer.chrome.com/docs/webstore/program-policies/user-data-faq). So tick **Website content**, **Personally identifiable information** and **Personal communications**, and nothing else.

The category names below are the ones the form used on 2026-11-04. If the form now words them differently, pick the closest match and keep the same three.

| Data Type | Tick it? | Transmitted Off-Device? | Purpose | Shared with Third Parties? |
|-----------|-----------|------------------------|---------|---------------------------|
| Personally identifiable info | **Yes** (new in 1.0.1) | Yes, only if the user types it | The email address a user may add to a message or to the answer after removal, so the developer can reply. Optional; most messages come without one. | No |
| Health info | No | No | | No |
| Financial info | No | No | | No |
| Authentication info | No | No | | No |
| Personal communications | **Yes** (new in 1.0.1) | Yes, only when the user presses Send | The text of a message the user writes in "Write to me" or on the page after removal. It is emailed to the developer to answer it and fix problems, and is not stored by the service. | No |
| Location | No | No | | No |
| Web history | No | No | Not kept: with "Trim downloaded pictures" on, the address of the tab a download came from is read once to show the note there. A judgment call; tick it if a reviewer asks. | No |
| User activity | No | No | No clicks, keystrokes or browsing are recorded; it only reacts to a finished download while that setting is on. | No |
| Website content | **Yes** | No | The right-clicked picture, or a picture the user just downloaded, is loaded and trimmed in the browser only; it is never sent to the developer or anyone else. | No |

Notes for the disclosure form:
- Settings use local browser storage only (not synced), so nothing goes to Google's servers.
- The only network requests that load pictures fetch the picture the user right-clicked, or (with "Trim downloaded pictures" on) the picture they just downloaded, from the site that already hosts it.
- "Remove background" downloads its model's numbers (about 200 MB) once from data.cleedek.com, the developer's own static file host on Cloudflare, only after the user presses Download. The requests carry no cookies and nothing about the user or their pictures. The pictures are processed on the device's graphics chip.
- "Write to me" sends, only on Send: the message, the email address if entered, and (unless "Include technical details" is switched off) the extension version, browser, operating system and interface language. They go to feedback.cleedek.com, the developer's own Cloudflare Worker (code: ~/extension-feedback), which stores them for the developer to read (deleted after 180 days) and never logs them. The form says so above the Send button: "I get your message by email, only to reply and fix problems. Nothing is sent until you press Send."
- After removal, Chrome opens feedback.cleedek.com/bye?ext=edge-trim&v=<version>&lang=<language>. The address holds nothing personal. Only if the user picks a reason and presses Send are the reason, their text (for one reason, which picture or site failed) and an optional email sent the same way.
- The "Support the creator" screen only shows payment links and QR codes. Opening one is the user's choice and goes to that payment service; the extension sends nothing.

### Remote Code
**Are you using remote code?** No, I am not using remote code. Every script and WebAssembly file is in the package, and so are the steps of the background removal model (vendor/ben3/ben3.onnx). What "Remove background" downloads from data.cleedek.com is only the model's numbers (weights), never code, and each part is checked against a SHA-256 checksum in the package. The links in the popup (GitHub, the payment pages, cleedek.com) only open a web page, and the feedback form only sends a message to feedback.cleedek.com and reads back "sent" or "failed", never code.

### Data Use Certification
- [x] Data is NOT sold to third parties
- [x] Data is NOT used for purposes unrelated to the extension's core functionality
- [x] Data is NOT used for creditworthiness or lending purposes

## Privacy Policy

**Privacy Policy URL**
https://cleedek.com/edge-trim/privacy

Live since 2026-11-04. The text below is the 1.0.1 version (dated November 8, 2026), which mentions the feedback form and the page after removal; it goes live when the portfolio change is pushed, and that has to happen before 1.0.1 is submitted. The page is `src/pages/[...lang]/edge-trim/privacy.astro` in the cleedek-portfolio repo; the text below is the same, so change both together. A `<all_urls>` permission makes the policy required, and a dead link is an automatic rejection.

```
Privacy Policy (Edge Trim, browser extension)

Last updated: December 26, 2026

SUMMARY
Edge Trim collects nothing on its own and never sells or shares personal data. Every picture is trimmed, every background removed and every shadow drawn inside your browser on your computer; no picture is ever uploaded to the developer or to any other service. The only thing that reaches the author is what you decide to send: a message through "Write to me" in the popup, or an answer on the page that opens after you remove the extension. It arrives by email.

WHAT STAYS IN YOUR BROWSER
- Your settings, saved in the browser on this device and not synced: how to treat nearly invisible pixels, whether to ignore stray spots, how much padding to add, whether to trim downloaded pictures, the interface language, the appearance (dark, light or the same as the browser), the shadow look and preview background you used last, the shadow looks you saved under "My shadows", and whether to remove backgrounds. Removing the extension deletes them.
- Only if you download it: the data for "Remove background", about 217 MB. You can delete it in the popup, and removing the extension deletes it too.
- The pictures you drop, choose or paste into the popup, and their trimmed copies, only while the popup (or its tab) is open. They are gone when you close it.
- A message you start in "Write to me", so it isn't lost if the popup closes, until you send it; and, after an update, which version you had before, so the "What's new" card shows only once. Removing the extension deletes both.

NETWORK REQUESTS THE EXTENSION MAKES
- When you right-click a picture or a download link and choose an Edge Trim option, the extension loads that one picture from the address the page points to, the same way the page itself does, including your sign-in on that site, so pictures behind a login work too. If the site refuses, the page you are on loads it instead.
- Only if you turn on "Trim downloaded pictures" (off by default): when a PNG, WebP, AVIF or GIF download finishes, the extension loads that picture once more from the same address, to trim it. To show its note on the right page, it looks up which open tab the download came from; that address is used only for this and is not kept.
- Only if you press Download at "Remove background" (in the popup or the welcome guide): the extension downloads the data it needs, about 200 MB, from data.cleedek.com, the author's file storage on Cloudflare. It happens once, and again only if you delete the data or a new version needs different data. The request says nothing about you or your pictures.
- Only if you open "Write to me" (the "Problem or idea?" button at the bottom of the popup) and press Send: your message, the email address if you entered one, and, unless you switch off "Include technical details", the extension version, browser, system and interface language go to feedback.cleedek.com, a small service the author runs on Cloudflare, which emails them to the author. The service stores the message so the author can read and answer it, deletes it after 180 days and never writes it to logs. Your email address is used only to reply. If sending fails, the popup offers to send the same text from your own email app instead.
- When you remove the extension, Chrome opens a short "Sorry to see you go" page at feedback.cleedek.com/bye. Its address carries only the extension's name, its version and your interface language, so the page opens in your language. Answering is optional: only if you pick a reason and press Send do the reason, anything you write (for one of the reasons, which picture or website didn't work) and the email address if you entered one go to the author by email, the same way. The service stores them so the author can read them, deletes them after 180 days and never writes them to logs.
Like any website, data.cleedek.com receives your IP address while it sends you the data; the author does not record it. In the same way, feedback.cleedek.com receives your IP address when the page opens or you send something; the service uses it only to limit how many messages one address can send per minute and does not store it.
No other requests are made. There are no analytics, no ads, no accounts and no tracking.

LINKS IN THE POPUP
The optional "Support the creator" screen shows payment links and QR codes, and the popup links to the source code on GitHub and to cleedek.com. They only open if you click them, and then that site's own privacy policy applies. The extension sends nothing to them.

CHANGES
If this policy changes, the new version will be posted at this address with a new date.

CONTACT
Questions: cleedek@gmail.com
```

## Distribution

**Visibility**: Public
**Regions**: All regions

## Developer Info

**Publisher Name**: Cleedek
**Contact Email**: cleedek@gmail.com (shown publicly on the listing, must be monitored; the same address is on the privacy policy)
**Support URL**: https://github.com/Cleedek/edge-trim/issues
**Homepage URL**: https://github.com/Cleedek/edge-trim (in the store since 1.0.0). Optional: https://cleedek.com/work/edge-trim now describes the extension too, with the trailer and changelog; switching to it is a free choice, not needed for 1.0.1.
**Official URL**: leave empty (needs the site verified in Google Search Console)
**Mature content**: off

## Test Instructions (optional tab)

No account or sign-in is needed, so the tab can stay empty. If you want to help the reviewer, paste:

```
No account or sign-in is needed.
1. Click the toolbar icon and drop a transparent PNG (or paste one with Cmd/Ctrl+V): the empty space around it is cut away. Copy and Download sit next to each result.
2. On any web page, right-click a transparent picture and choose Edge Trim > "Trim and copy image" or "Trim and save image". A short note at the bottom of the page says what happened.
3. Optional: turn on "Trim downloaded pictures" in the popup, then download a transparent PNG from any site; it is replaced by its trimmed copy with the same name.
4. Optional: with a picture in the popup, open "Compare" and drag the slider, then open "Shadow" and pick a look.
5. Optional: under the drop area, press Download at "Remove background" (about 200 MB, once), wait until the switch appears, then add a photo with a background. It needs WebGPU.
Pictures are processed locally and never sent anywhere. The only data that leaves the browser is a message the user writes and sends through "Problem or idea?" at the bottom of the popup (it goes to feedback.cleedek.com, the developer's own service, which emails it to the developer).
```

## Packaging

The upload ZIP should contain only what the extension needs. From the project folder:

```bash
V=$(node -p "require('./manifest.json').version") && mkdir -p dist && rm -f "dist/edge-trim-$V.zip" && zip -r "dist/edge-trim-$V.zip" manifest.json background.js popup.html popup.css popup.js welcome.html welcome.css welcome.js onboarding theme.js lib vendor _locales icons LICENSE -x "*.DS_Store" "vendor/README.md" "icons/icon.svg" "icons/icon-small.svg"
```

`icons/support/*.svg` stays in (the support screen uses it). `LICENSE` is in since 1.0.1: GPL-3.0 asks for a copy of the licence with every copy of the program, and Subtitle Overlay's package has it too. The file name carries the version from `manifest.json` (`edge-trim-1.0.1.zip`), so an old and a new package can't be mixed up. `dist/` is already in `.gitignore`. Before zipping, check `git status`: everything in these files should be committed (or meant for this release), so no unfinished work from elsewhere slips into the package.

Then everything to upload, in one folder sorted by language (`dist/chrome-web-store`):

```bash
V=$(node -p "require('./manifest.json').version") && O=dist/chrome-web-store && rm -rf "$O" && mkdir -p "$O/1-globalni-en" "$O/2-cestina-cs" && cp "dist/edge-trim-$V.zip" "$O/" && cp icons/icon128.png "$O/1-globalni-en/store-icon-128.png" && for n in 1 2 3 4 5; do cp store/images/en/screenshot-$n.png "$O/1-globalni-en/"; cp store/images/cs/screenshot-$n.png "$O/2-cestina-cs/"; done && cp store/images/en/promo-tile.png "$O/1-globalni-en/small-promo-tile-440x280.png" && cp store/images/en/promo-marquee.png "$O/1-globalni-en/marquee-promo-tile-1400x560.png" && cp store/video/v2/out/e-dark-en.mp4 "$O/1-globalni-en/video-pro-youtube-en.mp4" && cp store/video/v2/out/e-dark-en-tall.mp4 "$O/1-globalni-en/video-9x16-en.mp4" && cp store/video/v2/out/f-dark-cs.mp4 "$O/2-cestina-cs/video-pro-youtube-cs.mp4" && cp store/video/v2/out/f-dark-cs-tall.mp4 "$O/2-cestina-cs/video-9x16-cs.mp4" && for c in $(ls _locales | grep -v -x -e en -e cs); do mkdir -p "$O/3-dalsi-jazyky/$c" && cp store/images/$c/screenshot-[1-5].png store/descriptions/$c.txt "$O/3-dalsi-jazyky/$c/"; done
```

`3-dalsi-jazyky/<kód>` has the other 49 languages, each with its five screenshots and its description (`<kód>.txt`, the same file as in `store/descriptions`).

## Version History

| Version | Date | Changes | Status |
|---------|------|---------|--------|
| 1.1.1 | 2026-12-26 | Remove background (BEN3, runs on the computer, optional 199 MB download), one large preview with Result, Compare (slider and zoom) and Shadow, a step for it in the welcome guide, choosing pictures in browsers that close the popup, a fixed error when switching to Add shadow during a trim. | In preparation, not uploaded |
| 1.1.0 | 2026-12-26 | Fine-tune trimming (a custom opacity limit, ignore stray spots) and padding with a Before and After preview, first What's new card, the new icon of 1.0.7. Descriptions and screenshots in 51 languages. | In the Dashboard draft since 2026-12-26 (edge-trim-1.1.0.zip), submitted for review 2026-12-26 |
| 1.0.7 | 2026-12-24 | New icon: a violet gradient instead of one flat colour, the same as in the other extensions. | Packaged 2026-12-24 (edge-trim-1.0.7.zip), never submitted, replaced by 1.1.0 |
| 1.0.6 | 2026-12-22 | Interface in 51 languages, the same as Subtitle Overlay's (new: Amharic, Gujarati, Kannada, Malayalam, Marathi, Mongolian, Swahili, Tamil, Telugu), "Add shadow" button under the results, store name, description and new screenshots in 51 languages. | Packaged 2026-12-22 (edge-trim-1.0.6.zip), package, descriptions and screenshots in all 51 languages put into the Dashboard draft 2026-12-22 by Claude and checked after a reload (descriptions by exact text, all 51 × 5 screenshots by picture and order). Not submitted yet |
| 1.0.5 | 2026-12-17 | Links to cleedek.com carry a fixed source label (utm_source), new screenshots in 43 languages showing the current popup. | Packaged 2026-12-17 (edge-trim-1.0.5.zip) |
| 1.0.4 | 2026-12-08 | Welcome guide after install (also from "Guide" in the popup), access to all sites optional with `activeTab`, "Open in a tab" as an icon in the popup header, one-time tips in the popup. | Published (the public store page showed 1.0.4 on 2026-12-17) |
| 1.0.3 | 2026-11-27 | Interface in 42 languages, the same as Subtitle Overlay's (new: Bulgarian, Bengali, Catalan, Estonian, Persian, Hebrew, Lithuanian, Latvian, Russian, Slovenian, Serbian; Persian and Hebrew right to left), store name, description and screenshots in 43 languages, picture sizes in Arabic, Persian and Hebrew notes no longer reversed, Revolut also offered in Slovenian, Lithuanian, Latvian, Estonian and Catalan. | Packaged 2026-11-27 (edge-trim-1.0.3.zip), package, descriptions and screenshots in all 43 languages put into the Dashboard draft 2026-11-27 by Claude and checked after a reload (all 43 descriptions by length, all 43 × 5 screenshots by picture and order with store/dashboard/screens3.py). Published 2026-11-29 with the package of 2026-11-27: without the welcome guide and optional site access (those are 1.0.4) |
| 1.0.2 | 2026-11-17 | One-time support card after 100 trimmed pictures, support screen with Ko-fi first (Alipay through a Stripe link first for Chinese, Simplified and Traditional, also on the support card), Language & appearance screen as a list (segmented look control), "Open in a tab" under the drop area, two columns in a wide tab, bigger switches, right-click menus no longer doubled after quick language switches, pictures written into the page saved as "image.png". New screenshots in 32 languages. | Published (the Dashboard's Package page showed 1.0.2 as the published version on 2026-11-27) |
| 1.0.1 | 2026-11-09 | Trim / Add shadow switch at the top of the popup (looks shown on a shaded ball until there's a picture), "Problem or idea?" feedback form, What's new card (no entry yet, so it stays hidden), "Sorry to see you go" page after removal. Interface in 31 languages (the same as Subtitle Overlay's, Arabic right to left), store name "Edge Trim: Auto Crop Transparent PNG & Add Shadow" in 32 languages, descriptions and screenshots in 32 languages, new promo videos (EN, CS). | Published 2026-11-10 (submitted 2026-11-09; the first submission was cancelled to add the translations) |
| 1.0.0 | 2026-11-02 | First version. The store build of 2026-11-04 also had the shadow, "My shadows", trimming downloads and the right-click option for download links. | Published 2026-11-05 |

## Review Notes

### Known Issues / Limitations
- SVG isn't supported; animated GIF/WebP keep only the first frame.
- JPEG has no transparency, so there's nothing to trim unless "Remove background" is on.
- "Remove background" works only in the popup and its tab, needs WebGPU with 16-bit numbers (shader-f16), and takes pictures up to 24 megapixels.
- Colour profiles and metadata are dropped when the PNG is re-encoded.
- Shadows are drawn from the outline only, so for objects photographed from above at an angle the contact with the ground is approximate.
- Copy from the right-click menu needs a secure (https) page; elsewhere the picture is saved instead.
- On pages extensions can't touch (browser settings pages, the Web Store, the PDF viewer), the result note shows on the toolbar icon instead of the page.
- "Trim downloaded pictures" loads the picture a second time and only replaces the download when that copy has the same size in bytes. Links that work only once, and pictures a page hands over as a blob and discards right away, stay untrimmed (the original is kept). The trimmed copy always goes to the Downloads folder.
- Access to all sites (`<all_urls>`) is optional from the next release on: the welcome page opened right after install explains why (step 4) and lets the user allow it or not. Until the user allows it, right-click trimming works only for pictures hosted on the page's own site, and "Trim downloaded pictures" stays off. People updating from an earlier version keep the access they already gave.
- The support screen lists crypto wallet addresses (Solana, Sui). Not known whether reviewers question this; if they do, those two tabs can be removed.

### Rejection History
None yet.
