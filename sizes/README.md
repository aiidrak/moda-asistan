# Brand size charts

`brands.json` holds the body-measurement size charts of fashion brands (cm). The app compares the person's scan measurements (bust/chest, waist, hips, inseam) with each chart and picks the best size per brand, for tops, bottoms and dresses. It shows the result in the profile ("Deine Größe pro Marke"), next to the COS, H&M and ASOS shop links, and on products found by the shop search.

- Collected 2026-12 from web search results and, for Network, JOOP!, Mavi, & Other Stories and Anna Field, read directly on the brand's own site. Each chart has its source URL and a confidence: h = brand's own size guide, m = a large retailer or an older brand page, l = a third-party or unclear source.
- These are body-measurement charts, not garment measurements of single products. Slim or oversized cuts can differ.
- Matching: the person's value is compared with each size's range; a size given as one value gets the room halfway to its neighbours. Being too big for a size counts 1.6× more than being too small (tight is worse than loose).

Garment measurements: some brands (Damat, Ramsey, Kiğılı, Altınyıldız, Colin's, Olymp, Seidensticker …) publish only product measurements. `derive.py` turns them into body ranges the way pattern makers draft: garment = body + ease, so body = garment − ease (half widths doubled first, no ease on inseam). Ease per garment type and fit is in `ease.json`, from pattern-cutting literature (Aldrich, Armstrong, Müller & Sohn, MEGEP, Vogue/Butterick/McCall's ease chart and more; see `ease.md` and the sources in `ease.json`). Such charts are marked * below and in the app ("aus den Produktmaßen berechnet").

Update: put research files (JSON arrays in the format below) in folders and run `python3 -I sizes/build.py <folder> [<newer folder> ...]`; a newer chart for the same gender and category replaces an older one unless the older one is more trusted. Without a folder it only re-inlines `brands.json` into `index.html` (between `/*BRANDS*/` markers).

Format per brand: `{id, brand, origin, shops, runs: small|true|large, fit_de, fit_en, charts:[{gender: women|men, cat: tops|bottoms|jeans|dresses|all, rows:[{label, eu, chest:[min,max], waist, hip, inseam}], source, confidence}]}`.

## Coverage (135 brands, * = converted from garment measurements)

| Brand | Women | Men | Confidence |
|---|---|---|---|
| & Other Stories | all | – | h |
| Abercrombie & Fitch | – | tops | l |
| Adidas | bottoms, tops | bottoms, tops | h |
| Altınyıldız Classics | – | bottoms*, tops* | lm |
| American Eagle | bottoms, tops | tops | lm |
| Anna Field | bottoms, tops | – | h |
| Arket | all | – | m |
| Armani Exchange | – | tops | l |
| ASOS Design | tops | jeans, tops | hm |
| Avva | – | tops | l |
| Banana Republic | all | tops | l |
| Barbour | all | tops | m |
| Bershka | all | tops | lm |
| Betty Barclay | all | – | l |
| Boohoo | all | tops | hl |
| Brax | tops | – | h |
| C&A | all | – | m |
| Calvin Klein | tops | all, tops | l |
| camel active | – | tops | l |
| Carhartt WIP | – | all, tops* | l |
| Cecil | all | – | m |
| Champion | – | all | h |
| Claudie Pierlot | all | – | h |
| Colin's | tops* | jeans*, tops* | m |
| Columbia | all | all | hm |
| Comma | all | – | m |
| Converse | – | tops | h |
| COS | all | tops | m |
| Damat | – | tops* | l |
| DeFacto | all | jeans*, tops | hl |
| Desigual | all | tops | hm |
| Diesel | jeans, tops | jeans, tops | lm |
| DKNY | tops | – | m |
| Drykorn | tops | tops | h |
| Ellesse | all | all | hm |
| Esprit | tops | – | m |
| ETERNA | – | tops* | m |
| Fred Perry | all | bottoms, tops | hm |
| G-Star RAW | jeans | jeans, tops | m |
| GANT | all | tops | m |
| GAP | – | tops | l |
| Gerry Weber | bottoms, tops | – | h |
| GUESS | all | all | h |
| H&M | all | all | h |
| Hackett | – | tops | l |
| Hollister | – | tops | l |
| Hugo Boss (BOSS / HUGO) | all | tops | hl |
| İpekyol | all | – | h |
| J.Crew | – | tops | h |
| Jack & Jones | – | tops | h |
| JDY | tops | – | l |
| JOOP! | all, jeans | bottoms, jeans, tops | h |
| Kiğılı | – | bottoms*, tops* | m |
| Koton | all | jeans*, tops | lm |
| Lacoste | all | all | h |
| LC Waikiki | all | all | hm |
| Lee | jeans | jeans | hm |
| Levi's | jeans, tops | jeans, tops | h |
| Liu Jo | bottoms, dresses, tops | – | hm |
| Lululemon | bottoms, tops | bottoms, tops | hm |
| Machka | all | – | m |
| Maje | all | – | h |
| Mango | all | all | hm |
| Marc Cain | all | – | m |
| Marc O'Polo | tops | tops | m |
| Marella | all | – | h |
| Marks & Spencer | all | all | m |
| Massimo Dutti | all | tops | l |
| Mavi | bottoms, jeans, tops | jeans | hm |
| Michael Kors | all | tops | hm |
| Moncler | all | all | hm |
| Monki | all | – | l |
| More & More | all | – | m |
| MUJI | – | tops* | m |
| Mustang | jeans | jeans | hm |
| Network | tops | bottoms | h |
| New Balance | all | all | h |
| Next | – | tops | m |
| Nike | bottoms, tops | bottoms, tops | hm |
| Noisy May | tops | – | h |
| Object | all | – | m |
| Old Navy | all | bottoms, tops | l |
| OLYMP | – | tops* | m |
| Only | all | – | l |
| Opus | all | – | l |
| Orsay | tops | – | l |
| Patagonia | – | all | h |
| Patrizia Pepe | all | – | h |
| Paul Smith | – | tops | l |
| Pepe Jeans | jeans | jeans, tops | hm |
| Pieces | all | – | m |
| Pierre Cardin Türkiye | – | bottoms, tops | m |
| Pinko | all | – | h |
| Polo Ralph Lauren | all | tops | hm |
| Primark | all | tops | hl |
| Pull&Bear | all | tops | l |
| Puma | all | all | m |
| Ramsey | – | bottoms*, tops* | m |
| Replay | – | jeans | m |
| Reserved | all, bottoms | tops | m |
| River Island | tops | bottoms, tops | hm |
| s.Oliver | all | bottoms, tops | h |
| Sandro | all | tops | h |
| Scotch & Soda | – | bottoms, tops | hm |
| Seidensticker | – | tops* | m |
| Selected (Femme/Homme) | all | tops | lm |
| Setre | all | – | h |
| Shein | all | – | l |
| Stone Island | – | tops* | l |
| Stradivarius | all | – | l |
| Street One | bottoms, tops | tops | hm |
| Superdry | tops | tops | lm |
| Süvari | – | tops* | l |
| Ted Baker | all | all | hm |
| The North Face | – | tops | l |
| Tom Tailor | all | jeans, tops | lm |
| Tommy Hilfiger | tops | tops | hm |
| Topshop | all | – | h |
| Tween | – | tops* | m |
| Twinset | all | – | l |
| Twist | all | – | h |
| Under Armour | bottoms, tops | bottoms, tops | hm |
| Uniqlo | all | all, tops* | lm |
| United Colors of Benetton | all | bottoms, tops | lm |
| Urban Outfitters | all | tops | l |
| Vakko | dresses | – | m |
| Vans | – | all | l |
| Vero Moda | all | – | m |
| VILA | all | – | m |
| Weekday | all | all | l |
| Weekend Max Mara | all | – | m |
| Wrangler | jeans | jeans, tops | hm |
| Zadig & Voltaire | tops | tops | l |
| Zara | all | bottoms, tops | m |
| Zero | all | – | h |

## Still missing

No usable body-measurement chart found: Lefties, Oysho, Beymen Club, Trendyol, Kip, Hatemoğlu, Sarar, Mudo, Loft, Roman, Lufian, Jimmy Key, Penti, Fabrika, Les Benjamins, Ottoman Wax, Bugatti, Hallhuber, Edited, Closed, Zign, New Yorker, Max Mara (main line), Stone Island, Jack Wolfskin. Many of these publish only garment measurements or none in cm. Gaps: inseam in most charts, many men's bottoms. Not yet re-checked on the official site: Zara, H&M hips, Uniqlo, Hollister, A&F, GAP.
