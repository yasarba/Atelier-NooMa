# coderegels team 7

dit houden we aan in alle code, de site en de server. doel: iemand die het project nooit gezien heeft snapt elk bestand zonder uitleg.

## basis

- leesbaar gaat voor kort. simpel en saai is goed, slim en compact niet.
- opruimen maakt nooit iets kapot. de site werkt daarna precies hetzelfde, dus test voor en na.
- doe het zoals de docs van react, laravel en filament het zeggen, niet op een eigen manier.
- is er een bekende library voor (routing, formulieren, datums), gebruik die. zelf bouwen alleen als niks past, en zet dan in 1 comment waarom.

## namen

- engels en voluit, geen afkortingen of losse letters. `i` en `j` als teller mag, `x` `y` `z` alleen als het echt coordinaten zijn.
- functies beginnen met een werkwoord: `readOrder`, `saveBasket`.
- booleans lezen als ja of nee: `isOpen`, `hasStock`.
- camelCase voor variabelen en functies, PascalCase voor componenten en classes, snake_case voor kolommen in de database.
- een nieuwe naam mag geen naam verbergen die er al is.
- nederlands alleen waar de bezoeker het ziet: teksten op de site en urls.

## opbouw

- 1 bestand, component of functie doet 1 ding.
- langer dan ongeveer 300 regels? kijk of het te veel doet en splits het. tekstbestanden mogen lang zijn.
- paginas in `pages/`, losse onderdelen in `components/`, hooks in `hooks/`, logica zonder jsx in `lib/`.
- laravel: controllers dun houden, de logica in een class onder `app/`.
- alles staat op 1 plek. wat in de url staat lees je uit de url. een lijst (prijzen, statussen, url-woorden) staat er 1 keer. hebben php en typescript hem allebei nodig, dan lezen ze dezelfde json.
- navigeren, data ophalen, geld en datums gaan elk via 1 helper.

## react

- geen state die je kan uitrekenen uit props, andere state of de url.
- geen effect dat alleen state kopieert.
- elke timer en listener ruim je op als de component weg gaat.
- de value van een context provider altijd in `useMemo`.

## code

- 1 ding per regel. geen geneste `? :`, gebruik if met een early return.
- regels korter dan 120 tekens, prettier houdt ze daar. alleen tekst mag langer, zoals een lange string.
- geen dode code. ongebruikte state, exports en bestanden gaan weg. niks uitcommenten voor later, git onthoudt het.

## getallen

- geen magic numbers. een getal in de code krijgt een naam die zegt wat het is: `WISHLIST_LIMIT = 30`, niet een losse `30` midden in een regel.
- zet de eenheid in de naam als die er is: `SERVER_WAIT_MS`, `FALLBACK_HEIGHT_PX`. tijd gaat via `lib/time.ts` (`MINUTE_MS`, `DAY_MS`).
- getallen die bij elkaar horen staan samen in 1 object bovenaan het bestand: `const PRICE_BANDS = { lowUnder: 2500, midUpTo: 3500 }`.
- staat een getal op 2 plekken, dan is het 1 constante, of je rekent het uit een andere uit. hangt het af van iets in een ander bestand (de css, een tekst), zeg dat in 1 comment.
- een functie met veel getallen als argument krijgt een object met namen: `drawCushion({ x, y, width, height, corners })`, niet `drawCushion(0.5, -79, 88, 39, [10, 10, 3, 3], 0, 0.3)`.
- los mag: 0, 1, 2, -1 en 100 (procenten, centen). http-codes via de constante van het framework: `Response::HTTP_CREATED`, niet `201`.
- uitzondering: tekeningen, de 3d-kamer en de productdata in `data/sofa.ts`. daar zijn getallen vormen, posities en productwaarden, zoals de punten van een tekening. ook daar krijgt een getal dat iets betekent of vaker voorkomt een naam in een groep bovenaan.
- `npm run lint` controleert het (`no-magic-numbers`). welke bestanden een uitzondering zijn en waarom staat in `.oxlintrc.json`.

## comments

- engels, kort, lowercase.
- weinig comments. alleen als het iets toevoegt: waarom iets zo is, een valkuil, waarom een getal deze waarde heeft als de naam dat niet zegt.
- kort, maar iemand die het project niet kent moet de reden snappen. `// own trigger` is te kort, `// the quote has its own trigger, on a phone its a long way under her name` zegt waarom.
- nooit wat de code al zegt. heeft code een comment nodig om uit te leggen wat het doet, geef het een betere naam of splits het.
- geen banners, geen jsdoc op props.

## git

- nooit op main werken, main is de release.
- 1 taak per branch, vanaf `team7`. de branch heet naar de jira-taak: `an-31-producten`.
- klaar? pull request naar `team7` met wat je deed en hoe je het testte. iemand anders kijkt ernaar voor het erin gaat.
- pull voor je begint.
- klein en vaak committen, 1 commit is 1 ding.
- commit message kort en lowercase, wat je deed: `checkout vraagt nu ook het land`.
- geen keys, wachtwoorden of `.env` in git.
- grote veranderingen eerst melden bij thierry, niet erna.
- code van een ander team: opmerkingen geven, niet zelf herschrijven.

## tools

- iedereen werkt in vs code.
- voor elke commit: `npm run format`, dan `npm run check` en `npm run lint` zonder errors, in `server/` ook `./vendor/bin/pint`.
- tools vangen niet alles (werkwoorden, een getal dat wel een naam heeft maar een slechte), dus lees je eigen diff na.

## bestaande code

deze regels gelden voor alles wat je schrijft of aanraakt. oude code pak je per bestand aan als je eraan werkt, niet alles in 1 keer.
