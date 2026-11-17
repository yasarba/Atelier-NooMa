# Wat is er veranderd?

Dit document hoort bij het project **Atelier NooMaa**. Het wordt **na elke wijziging bijgewerkt**. De nieuwste wijziging staat bovenaan.

In de tabellen staat links hoe het was en rechts hoe het nu is. In de kolom **Waarom** staat in gewone taal waarom we het hebben aangepast.

**Drie woorden die je moet kennen**

- **Functie:** een blokje code dat één taak doet. Bijvoorbeeld: "maak de vloer".
- **Variabele:** een naam voor een getal of een stuk tekst. Dan hoef je dat getal niet steeds opnieuw te typen.
- **Model:** het 3D-bestand van de bank.

## 17 november 2026 — de betaalmethode

**Bestanden:** `src/components/Checkout.tsx` en `server/app/Http/Controllers/BetalingController.php`. Daarnaast zijn twee namen aangepast in `src/App.tsx` en `src/components/OrderPages.tsx`.

**Wat doet dit?** De checkout heeft twee stappen: eerst je gegevens en de bezorgdag, daarna de betaalmethode (iDEAL of creditcard). De betaalknop opent een testvenster dat de Mollie-betaalpagina nabootst. De server maakt de echte betaling aan bij Mollie.

### 1. Namen in de checkout zijn duidelijker

| Oud | Nieuw | Waarom |
|---|---|---|
| `LANDS` | `COUNTRY_LABELS` | Het is een lijst met landnamen, geen stuk grond. |
| `noDetails` | `emptyCheckoutDetails` | Duidelijk dat je een lege checkout begint. |
| `Outcome` | `PaymentOutcome` | Het gaat om de uitkomst van de betaling. |
| `FieldName` | `CustomerField` | Het zijn de velden van de klant. |
| `Errors` | `CustomerErrors` | Het zijn fouten bij de klantgegevens. |
| `BACK` | `OUTCOME_MESSAGES` | Het zijn de teksten die je ziet als een betaling stopt. |
| `pick` | `patchDetails` | Je past een stukje van de gegevens aan. |
| `field` | `fieldProps` | Het geeft de eigenschappen voor een formulierveld. |
| `validate` | `validateCustomer` | Je controleert de klantgegevens. |
| `toStep` | `goToStep` | Je gaat naar een stap. |
| `gifts` | `allGiftCards` | Het zijn alleen cadeaubonnen, geen losse cadeaus. |
| `country` | `shippingCountry` | Het is het land waar bezorgd wordt. |
| `total` | `basketTotal` | Het is het totaal van de winkelmand. |
| `notice` | `paymentNotice` | Het is een melding over de betaling. |
| `testing` | `testPaymentOpen` | Het testbetaalvenster is open of dicht. |
| `errors` | `fieldErrors` | Het zijn fouten bij de invulvelden. |
| `day` | `deliveryDay` | Het is de gekozen bezorgdag. |
| `days` | `deliveryDates` | Het zijn de dagen waaruit je kunt kiezen. |
| `OrderAside` | `CheckoutSummary` | Het is de samenvatting van de bestelling. |
| `TestPayment` | `TestPaymentDialog` | Het is een venster (dialog), geen pagina. |
| `busy` | `processing` | De betaling is bezig. |
| `pay` | `completePayment` | Je rondt de betaling af. |
| `ref` | `dialogRef` | Het verwijst naar het venster. |
| `method` | `paymentMethod` | Het is de gekozen betaalmethode. |

De uitkomsten heten nu ook in het Engels: `geannuleerd`, `mislukt` en `verlopen` werden `cancelled`, `failed` en `expired`. De teksten die de bezoeker ziet, zijn hetzelfde gebleven.

### 2. Kleine functies en lijsten erbij

| Nieuw | Wat het doet (simpel) |
|---|---|
| `validateCustomer()` | Controleert of naam, e-mail, telefoon, adres en postcode kloppen. |
| `PaymentMethodOptions()` | Toont de twee betaalkeuzes: iDEAL en creditcard. |
| `CheckoutSummary()` | Toont de samenvatting van de winkelmand naast het formulier. |
| `TestPaymentDialog()` | Toont het nep-Mollievenster met "Betaald", "Geannuleerd", "Mislukt" en "Verlopen". |
| `PAYMENT_METHODS` en `PAYMENT_METHOD_TEXT` | De lijst met betaalmethodes en de teksten erbij. |
| `PAYMENT_OUTCOMES`, `OUTCOME_MESSAGES` en `OUTCOME_LABELS` | De drie manieren waarop een betaling kan stoppen, met de juiste teksten. |
| `DAY_PARTS` | De keuzes ochtend en middag. |
| `DETAILS_STEP` en `PAYMENT_STEP` | De twee stappen hebben nu een naam in plaats van alleen 1 en 2. |

Daardoor staan de betaalmethodes en de uitkomsten nu op één plek. Een nieuwe betaalmethode toevoegen is straks één regel in de lijst, in plaats van dezelfde code op meerdere plekken aanpassen.

### 3. De server is ook duidelijker

`BetalingController.php` leest nu als een korte lijst:

1. Is er een Mollie-sleutel? Zo nee: nette melding.
2. Haal de prijzen uit de database.
3. Controleer de keuzes van de klant.
4. Bereken de prijs.
5. Maak de bestelling aan.
6. Maak de betaling bij Mollie aan.

| Nieuw | Wat het doet (simpel) |
|---|---|
| `hasMollieKey()` | Kijkt of de Mollie-sleutel is ingesteld. |
| `validateConfiguration()` | Controleert de bankkeuzes. |
| `createOrder()` | Maakt de bestelling in de database. |
| `createMolliePayment()` | Maakt de betaling bij Mollie en geeft de betaallink terug. |
| `createMollieClient()` | Maakt verbinding met Mollie. |
| `formatAmount()` | Zet centen om naar een bedrag zoals `12.34`. |

De variabelen in de controller zijn nu Engels (`$prices`, `$configuration`, `$calculation`, `$paymentData`, `$exception`). De statuswaarden in de database zijn hetzelfde gebleven (`open`, `paid`, `failed`, `bedrag_afwijking`). De teksten die de bezoeker ziet, zijn ook hetzelfde gebleven.

### 4. Wat is er niet veranderd?

- De twee stappen, de invulvelden en de controle van de gegevens werken hetzelfde.
- De bezorgdagen, ochtend en middag werken hetzelfde.
- iDEAL en creditcard werken hetzelfde.
- Het testvenster ziet er hetzelfde uit en doet hetzelfde.
- De bedragen, de samenvatting en de teksten zijn hetzelfde.
- De API-adressen en de antwoorden van de server zijn hetzelfde.
- Zonder Mollie-sleutel krijg je nog steeds dezelfde melding.
- Er zijn geen nieuwe functies voor de bezoeker bijgekomen.

### 5. Controle

- `npm run check` is geslaagd.
- `php -l` op de controller: geen syntaxfouten.
- `POST /api/checkout` zonder Mollie-sleutel geeft netjes status 503 met de bestaande melding.
- In de browser: een bank in de mand gedaan, gegevens ingevuld en op "Verder naar betalen" geklikt. De betaalstap verscheen met 2 betaalmethodes.
- Creditcard gekozen: het vakje stond daarna op geselecteerd.
- Op "Betalen" geklikt: het testvenster ging open met het juiste bedrag.
- "Geannuleerd" geklikt: het venster sloot en de melding "U heeft de betaling geannuleerd. Er is niets afgeschreven." verscheen.
- Geen fouten in de console.

## 17 november 2026 — de catalogus

**Bestand:** `src/components/Catalog.tsx`

**Wat doet dit bestand?** Het toont de pagina "Kopen" met alle banken, de filters en de sorteerknop. Het toont ook de detailpagina van één bank en de aanbevolen banken en onderdelen onderaan.

### 1. Namen zijn duidelijker

| Oud | Nieuw | Waarom |
|---|---|---|
| `Sort` | `CatalogSort` | "Sort" alleen is te vaag. Nu weet je dat het bij de catalogus hoort. |
| `Filters` | `CatalogFilters` | Zelfde reden. |
| `Feature` | `CatalogFeature` | Zelfde reden. |
| `PriceBand` | `CatalogPriceBand` | Zelfde reden. |
| `NO_FILTERS` | `NO_CATALOG_FILTERS` | Duidelijk dat het om de catalogusfilters gaat. |
| `FEATURES` | `FEATURE_FILTERS` | Het zijn de filteropties, niet alle kenmerken. |
| `BANDS` | `PRICE_BANDS` | Duidelijk dat het om prijsklassen gaat. |
| `band` | `priceBandFor` | Een functie die de prijsklasse voor een prijs geeft. |
| `active` | `activeFilterCount` | Het is het aantal actieve filters. |
| `list` | `results` | Het zijn de banken die na het filteren overblijven. |
| `open` | `filtersOpen` | Duidelijk dat het filterpaneel open of dicht is. |
| `sort` | `sortOrder` | Het is de gekozen sorteervolgorde. |
| `reset` | `clearFilters` | Je wist de filters. |
| `count` | `resultLabel` | Het is de tekst "3 ontwerpen", niet een getal. |
| `shade` | `selectedColor` | Het is de gekozen kleur. |
| `color` (bewaarde keuze) | `selectedColorId` | Je bewaart het ID van de kleur, niet de kleur zelf. |
| `specs` | `specifications` | Voluit is duidelijker. |
| `ends` | `endLabels` | Het zijn de labels van de linker- en rechterkant. |
| `sofa` (detailpagina) | `selectedSofa` | Duidelijk dat het de bank is die je bekijkt. |
| `Recommended` | `RecommendedItems` | Er zitten ook onderdelen bij, niet alleen banken. |
| `current` | `currentSofa` | Duidelijk welke bank je bekijkt. |
| `sofas` | `otherSofas` | Het zijn de andere banken. |
| `parts` | `RECOMMENDED_PART_IDS` | Het zijn vaste onderdelen die we aanbevelen. |

### 2. Kleine functies erbij

| Nieuw | Wat het doet (simpel) |
|---|---|
| `matchesFilters()` | Kijkt of één bank bij de gekozen filters past. |
| `sortSofas()` | Zet de banken in de gekozen volgorde: aanbevolen, prijs of naam. |
| `priceBandFor()` | Bepaalt of een prijs laag, midden of hoog is. |
| `FilterChip()` | Eén filterknop. Zo staat hetzelfde knopje maar één keer in de code. |
| `FilterGroup()` | Een groepje filterknoppen met een titel erboven. |

De filterknoppen voor zitplaatsen, uitvoering en prijs gebruiken nu allemaal dezelfde `FilterChip`. Daardoor is de pagina korter en verandert de opmaak van alle knoppen in één keer mee.

### 3. Getallen hebben een naam

| Getal | Naam | Wat het betekent |
|---|---|---|
| `2500` | `LOW_PRICE_LIMIT` | Tot dit bedrag is een bank "laag". |
| `3500` | `MID_PRICE_LIMIT` | Tot dit bedrag is een bank "midden"; daarboven "hoog". |
| `2` | `RECOMMENDED_SOFA_COUNT` | We tonen twee andere banken onderaan. |
| `2.2` | `SOFA_PREVIEW_ASPECT` | De verhouding van het plaatje bij de aanbevolen bank. |
| `2` | `PART_PREVIEW_SEATS` | Het aantal zitplaatsen dat we gebruiken om een onderdeel te tekenen. |

### 4. Wat is er niet veranderd?

- De filters werken hetzelfde: zitplaatsen, uitvoering en prijs.
- De sorteerknop werkt hetzelfde: aanbevolen, prijs oplopend, prijs aflopend en naam.
- De prijzen, teksten en plaatjes zijn hetzelfde.
- De detailpagina van een bank ziet er hetzelfde uit.
- De aanbevolen banken en onderdelen onderaan zijn hetzelfde.
- Er zijn geen nieuwe functies voor de bezoeker bijgekomen.

### 5. Controle

- `npm run check` is geslaagd.
- De pagina "Kopen" is in de browser geopend: 9 banken, geen fouten in de console.
- Filter "2-persoons" aangeklikt: er bleven 3 ontwerpen over en de teller zei "3 ontwerpen".
- De detailpagina van "Compact" geopend: prijs € 2.320, 6 kleuren, 7 specificaties en 4 aanbevolen items. Geen fouten in de console.

## 17 november 2026 — de 3D-pagina

**Bestand:** `src/components/Model3D.tsx`

**Wat doet dit bestand?** Het laat de bank in 3D zien in een kamer. Je kunt de bank draaien, een andere kleur kiezen en kiezen tussen drie modellen: basis, met voetenbank, of compleet.

### 1. Eén grote functie is opgesplitst

Eerst stond bijna de hele kamer in één functie van ongeveer 350 regels. Nu heeft elk meubelstuk zijn eigen kleine functie. Daardoor zie je meteen wat er in de kamer staat.

| Oud | Nieuw | Wat het doet (simpel) |
|---|---|---|
| `buildRoom()` | `buildLivingRoom()` | Zet alle meubelstukken bij elkaar in één kamer. |
| — | `createRoomShell()` | Maakt de vloer, de vier muren en het plafond. |
| — | `createWainscoting()` | Maakt de sierpanelen op de onderkant van de muren. |
| — | `createBaseboards()` | Maakt de plinten langs de vloer. |
| — | `createChairRail()` | Maakt de dunne lat op de muren. |
| — | `createRug()` | Maakt het vloerkleed. |
| — | `createWallArt()` | Maakt het grote kunstwerk aan de linkermuur. |
| — | `createTelevision()` | Maakt de televisie. |
| — | `createSideboard()` | Maakt de lage kast onder de televisie. |
| — | `createWindow()` | Maakt het raam, de gordijnen en de gordijnroede. |
| — | `createPlant()` | Maakt de plant in de hoek. |
| — | `createFloorVase()` | Maakt de hoge vaas met takken. |
| — | `createBookcase()` | Maakt de boekenkast met boeken en een klein plantje. |
| — | `createWallPrints()` | Maakt de twee kleine schilderijen aan de muur. |

Ook het opzetten van de 3D-kijker is nu opgesplitst:

| Oud | Nieuw | Wat het doet (simpel) |
|---|---|---|
| Alles in één grote `useEffect` | `createRenderer()` | Maakt het scherm waarop de 3D-beelden komen. |
| — | `createCamera()` | Maakt de camera die naar de bank kijkt. |
| — | `createOrbitControls()` | Zorgt dat je kunt draaien en zoomen. |
| — | `setupEnvironment()` | Zorgt voor zacht licht en weerspiegelingen. |
| — | `addLights()` | Zet de lampen aan. |
| — | `createShadowBlob()` | Maakt de schaduw onder de bank. |
| — | `resizeRenderer()` | Zorgt dat het beeld goed blijft passen als het scherm verandert. |

### 2. Namen van functies zijn duidelijker

| Oud | Nieuw | Waarom |
|---|---|---|
| `models` | `modelCache` | Dit is een bewaarplek voor modellen die al geladen zijn. |
| `loader` | `gltfLoader` | Nu zie je meteen wat voor lader het is. |
| `loadModel` | `loadSofaModel` | Je laadt een bankmodel, niet zomaar iets. |
| `prepare` | `prepareSofaModel` | Maakt het model op de juiste maat en zet het op de vloer. |
| `tint` | `recolorFabric` | Verft alleen de stof, niet het hout. |
| `cloneFabric` | `cloneFabricMaterials` + `enableMeshShadows` | Deed twee dingen door elkaar. Nu twee duidelijke taken. |
| `frameModel` | `frameCameraOnModel` | Zet de camera zo dat de hele bank in beeld past. |
| `shadowTexture` | `createShadowTexture` | Maakt de schaduw onder de bank. |
| `woodTexture` | `createWoodTexture` | Maakt de houten vloer. |
| `artTexture` | `createArtTexture` | Maakt het kunstwerk. |
| `roundedRect` | `createRoundedRectangle` | Maakt een rechthoek met ronde hoeken. |
| `disposeGroup` | `disposeObject3D` | Ruimt een 3D-object netjes op. |
| `buildRoom` | `buildLivingRoom` | Het is een woonkamer, geen losse kamer. |
| `removeRoot` | `removeSofaModel` | Haalt het oude bankmodel weg. |
| `console` | `sideboard` | Het is een kast, geen computerconsole. |
| `root` | `modelRef` | Verwijst naar het bankmodel. |
| `next` | `model` | Het nieuwe model dat getoond wordt. |
| `key` (lamp) | `keyLight` | Duidelijk dat het een lamp is. |
| `rim` (lamp) | `rimLight` | Duidelijk dat het een lamp is. |
| `hemisphere` (lamp) | `hemisphereLight` | Duidelijk dat het een lamp is. |
| `element` | `container` | Het is het vak waarin de 3D-kijker staat. |

### 3. Namen van instellingen en varianten

| Oud | Nieuw | Waarom |
|---|---|---|
| `Variant` | `ModelVariant` | Duidelijk dat het om een 3D-variant gaat. |
| `VARIANTS` | `MODEL_VARIANTS` | Zelfde reden. |
| `VariantId` | `ModelVariantId` | Zelfde reden. |
| `basis`, `voet`, `compleet` | `base`, `footstool`, `complete` | De code is nu in het Engels. |
| `3d-vorm`, `3d-kleur` | `model-shape`, `model-color` | Ook deze namen zijn nu Engels. |
| `reset` (eigenschap) | `resetSignal` | Het is een seintje om de camera terug te zetten. |
| `src` (eigenschap) | `modelUrl` | Het adres van het modelbestand. |
| `loading` (tekst) | `loadingLabel` | De tekst die je ziet tijdens het laden. |
| `errorText` | `errorMessage` | De tekst die je ziet als er iets misgaat. |
| `color` (keuze) | `colorId` | Je kiest een kleur-ID, niet de kleur zelf. |

### 4. Getallen hebben nu een naam

Eerst stonden er losse getallen in de code, zoals `3`, `50` of `1024`. Nu heeft elk getal een naam. Dat leest rustiger en je kunt het op één plek aanpassen.

| Getal | Naam | Wat het betekent |
|---|---|---|
| `3` | `MODEL_TARGET_SIZE` | Hoe groot het model op het scherm wordt. |
| `50` | `CAMERA_FOV` | Hoe wijd de camera kijkt. |
| `0.1` en `100` | `CAMERA_NEAR` en `CAMERA_FAR` | Wat de camera minimaal en maximaal ziet. |
| `3` en `4.8` | `CAMERA_MIN_DISTANCE` en `CAMERA_MAX_DISTANCE` | Hoe dichtbij en hoe ver weg je kunt zoomen. |
| `1024` en `2048` | `COMPACT_SHADOW_MAP_SIZE` en `DESKTOP_SHADOW_MAP_SIZE` | De kwaliteit van de schaduw op mobiel en desktop. |
| `10` | `ROOM_SIZE` | De kamer is 10 bij 10. |
| `3.6` | `ROOM_HEIGHT` | De kamer is 3,6 hoog. |
| `30` | `FLOOR_SIZE` | De vloer is groter dan de kamer, zodat je geen rand ziet. |
| `#5c4433` | `WOOD_COLOR` | De kleur van het hout. |
| `Wood` | `WOOD_MATERIAL_PREFIX` | Hiermee herkennen we de houten onderdelen. |
| `White_Cotton` | `FABRIC_MATERIAL_PREFIX` | Hiermee herkennen we de stof. |

### 5. Wat is er niet veranderd?

- De bank staat op dezelfde plek en heeft dezelfde kleuren.
- De kamer ziet er hetzelfde uit: dezelfde vloer, muren, ramen, meubels en schaduwen.
- De camera, het zoomen en het draaien werken hetzelfde.
- Er zijn geen nieuwe knoppen of functies bijgekomen.
- De laadtijd is hetzelfde, omdat modellen nog steeds worden bewaard.

### 6. Hoe het nu werkt (in het kort)

1. Je kiest een model: basis, met voetenbank, of compleet.
2. Het model wordt één keer geladen en daarna bewaard.
3. Kies je een andere kleur, dan wordt alleen de stof opnieuw geverfd.
4. De camera wordt automatisch zo gezet dat de bank goed in beeld staat.
5. De kamer wordt één keer opgebouwd uit losse meubelstukken.

### 7. Controle

- `npm run check` is geslaagd. Dat is de controle van de computer of alle code klopt.
- De 3D-pagina is in de browser geopend.
- Er was één 3D-canvas en er stonden geen fouten in de console.
- De bank, de kamer en de knoppen "Stop met draaien" en "Reset beeld" werkten.

## 16 november 2026 — de andere bestanden

Deze wijzigingen zijn eerder gedaan. Ze staan hier zodat het document compleet is. Aan het uiterlijk van de website is niets veranderd.

### `src/components/Collecties.tsx`

| Oud | Nieuw | Waarom |
|---|---|---|
| `Chevron` | `CarouselArrow` | Duidelijk dat dit pijltje bij de carrousel hoort. |

### `src/components/OrderPages.tsx`

| Oud | Nieuw | Waarom |
|---|---|---|
| `Unknown` | `OrderNotFound` | Duidelijk dat het gaat om een bestelling die niet gevonden is. |
| `StatusArches` | `OrderProgress` | Duidelijk dat het de voortgang van de bestelling toont. |

### `src/components/Rooms.tsx`, `Stage.tsx` en `Hero.tsx`

| Oud | Nieuw | Waarom |
|---|---|---|
| `RoomExtent` | `RoomExtentContext` | Duidelijk dat het een React-context is (een soort gedeelde waarde). |
| `BIG` | `extent` | Geen schreeuwerige naam meer. Het zegt wat het is: de grootte van de kamer. |
| `Twenties` | `Modern` | De kamer heet "Modern". "Twenties" leek op de jaren 1920. |
| `Art` | `WallArt` | Het is kunst aan de muur. |
| `Photo` | `RoomPhoto` | Het is een foto van een kamer. |
| `NicheLeft` en `NicheRight` | `ModernNicheLeft` en `ModernNicheRight` | Deze nissen horen bij de Modern-kamer. |
| `DRAWN` | `DRAWN_ROOMS` | Duidelijk dat het om getekende kamers gaat. |
| `active` | `activeId` | Je geeft een ID door, geen ja of nee. |

In `Stage.tsx` en `Hero.tsx` is de eigenschap `active` daardoor `activeId` geworden.

## Wat gebeurt er hierna?

Jij kiest welk bestand we hierna aanpakken. Zodra er iets verandert, komt er bovenaan dit document een nieuwe sectie bij. Zo blijft het document kloppen met de code.

## Bijlage — eenmalige computeropzet (geen code)

Dit staat niet in de website en verandert de code niet. Het was nodig om de database en de server te laten werken.

- De `intl`-uitbreiding van PHP is aangezet.
- De programmeerbibliotheken van de server zijn geïnstalleerd.
- De server heeft een sleutel en een `.env`-bestand gekregen.
- Er is een MySQL-database gemaakt met de naam `noomaa`.
- De tabellen zijn aangemaakt en gevuld met de standaardgegevens.
- De website draait op poort 5173 en de server op poort 8001.

Er is ook een apart rapport over alle functienamen: `docs/Naamgeving-Atelier-NooMaa.docx`.
