# Brand size charts

`brands.json` holds the body-measurement size charts of fashion brands (cm). The app compares the person's scan measurements (bust/chest, waist, hips, inseam) with each chart and picks the best size per brand, for tops, bottoms and dresses. It shows the result in the profile ("Deine Größe pro Marke"), next to the COS, H&M and ASOS shop links, and on products found by the shop search.

- Collected 2026-12 from web search results. Each chart has its source URL and a confidence: h = brand's own size guide, m = a large retailer or an older brand page, l = a third-party or unclear source.
- These are body-measurement charts, not garment measurements of single products. Slim or oversized cuts can differ.
- Matching: the person's value is compared with each size's range; a size given as one value gets the room halfway to its neighbours. Being too big for a size counts 1.6× more than being too small (tight is worse than loose).

Update: put research files (JSON arrays in the format below) in folders and run `python3 -I sizes/build.py <folder> [<newer folder> ...]`; a newer chart for the same gender and category replaces an older one unless the older one is more trusted. Without a folder it only re-inlines `brands.json` into `index.html` (between `/*BRANDS*/` markers).

Format per brand: `{id, brand, origin, shops, runs: small|true|large, fit_de, fit_en, charts:[{gender: women|men, cat: tops|bottoms|jeans|dresses|all, rows:[{label, eu, chest:[min,max], waist, hip, inseam}], source, confidence}]}`.

## Coverage (69 brands)

| Brand | Women | Men | Confidence |
|---|---|---|---|
| Abercrombie & Fitch | – | tops | l |
| Adidas | bottoms, tops | bottoms, tops | h |
| Arket | all | – | m |
| Armani Exchange | – | tops | l |
| ASOS Design | tops | jeans, tops | hm |
| Avva | – | tops | l |
| Bershka | all | tops | lm |
| C&A | all | – | m |
| Calvin Klein | tops | all, tops | l |
| Cecil | all | – | m |
| Comma | all | – | m |
| COS | all | tops | m |
| DeFacto | all | tops | hl |
| Desigual | all | tops | hm |
| Diesel | jeans, tops | jeans, tops | lm |
| Esprit | tops | – | m |
| G-Star RAW | jeans | jeans, tops | m |
| GANT | all | tops | m |
| GAP | – | tops | l |
| Gerry Weber | bottoms, tops | – | h |
| GUESS | all | all | h |
| H&M | all | all | h |
| Hollister | – | tops | l |
| Hugo Boss (BOSS / HUGO) | all | tops | hl |
| İpekyol | all | – | h |
| Jack & Jones | – | tops | h |
| Koton | all | tops | lm |
| Lacoste | all | all | h |
| LC Waikiki | all | all | hm |
| Lee | jeans | jeans | hm |
| Levi's | jeans, tops | jeans, tops | h |
| Mango | all | all | hm |
| Marc O'Polo | tops | tops | m |
| Massimo Dutti | all | tops | l |
| Mavi | – | jeans | m |
| Michael Kors | all | tops | hm |
| Monki | all | – | l |
| New Balance | all | all | h |
| Nike | bottoms, tops | bottoms, tops | hm |
| Object | all | – | m |
| Only | all | – | l |
| Opus | all | – | l |
| Orsay | tops | – | l |
| Pepe Jeans | jeans | jeans, tops | hm |
| Pieces | all | – | m |
| Polo Ralph Lauren | all | tops | hm |
| Primark | all | tops | hl |
| Pull&Bear | all | tops | l |
| Puma | all | all | m |
| Reserved | all, bottoms | tops | m |
| s.Oliver | all | bottoms, tops | h |
| Scotch & Soda | – | bottoms, tops | hm |
| Selected (Femme/Homme) | all | tops | lm |
| Stradivarius | all | – | l |
| Street One | bottoms, tops | tops | hm |
| Superdry | tops | tops | lm |
| The North Face | – | tops | l |
| Tom Tailor | all | jeans, tops | lm |
| Tommy Hilfiger | tops | tops | hm |
| Twist | all | – | h |
| Under Armour | bottoms, tops | bottoms, tops | hm |
| Uniqlo | all | all | l |
| United Colors of Benetton | all | bottoms, tops | lm |
| Vakko | dresses | – | m |
| Vero Moda | all | – | m |
| Weekday | all | all | l |
| Weekend Max Mara | all | – | m |
| Wrangler | jeans | jeans, tops | hm |
| Zara | all | bottoms, tops | m |

## Still missing

Still no usable chart: & Other Stories, Lefties, Oysho, Joop!, Network, Beymen Club, Trendyol, Colin's, Altınyıldız Classics, Kiğılı, Zalando labels (Anna Field, Zign), ABOUT YOU labels, New Yorker. Gaps: inseam in most charts, many men's bottoms, The North Face women, Armani Exchange women, Esprit men.
