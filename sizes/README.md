# Brand size charts

`brands.json` holds the body-measurement size charts of fashion brands (cm). The app compares the person's scan measurements (bust/chest, waist, hips, inseam) with each chart and picks the best size per brand, for tops, bottoms and dresses. It shows the result in the profile ("Deine Größe pro Marke"), next to the COS, H&M and ASOS shop links, and on products found by the shop search.

- Collected 2026-12 from web search results. Each chart has its source URL and a confidence: h = brand's own size guide, m = a large retailer or an older brand page, l = a third-party or unclear source.
- These are body-measurement charts, not garment measurements of single products. Slim or oversized cuts can differ.
- Matching: the person's value is compared with each size's range; a size given as one value gets the room halfway to its neighbours. Being too big for a size counts 1.6× more than being too small (tight is worse than loose).

Update: put research files (JSON arrays in the format below) in a folder and run `python3 -I sizes/build.py <folder>`. Without a folder it only re-inlines `brands.json` into `index.html` (between `/*BRANDS*/` markers).

Format per brand: `{id, brand, origin, shops, runs: small|true|large, fit_de, fit_en, charts:[{gender: women|men, cat: tops|bottoms|jeans|dresses|all, rows:[{label, eu, chest:[min,max], waist, hip, inseam}], source, confidence}]}`.

## Coverage (41 brands)

| Brand | Women | Men | Confidence |
|---|---|---|---|
| Abercrombie & Fitch | – | tops | l |
| Arket | all | – | m |
| ASOS Design | tops | jeans, tops | hm |
| Avva | – | tops | l |
| C&A | all | – | m |
| Cecil | all | – | m |
| COS | all | tops | m |
| DeFacto | all | – | l |
| Desigual | all | tops | hm |
| Diesel | jeans, tops | jeans, tops | lm |
| G-Star RAW | jeans | jeans, tops | m |
| GAP | – | tops | l |
| Gerry Weber | bottoms, tops | – | h |
| H&M | all | all | h |
| Hollister | – | tops | l |
| Hugo Boss (BOSS / HUGO) | all | tops | hl |
| İpekyol | all | – | h |
| Jack & Jones | – | tops | h |
| Koton | all | – | m |
| LC Waikiki | all | all | hm |
| Lee | jeans | jeans | hm |
| Levi's | jeans, tops | jeans, tops | h |
| Mango | all | all | hm |
| Massimo Dutti | all | – | l |
| Mavi | – | jeans | m |
| Nike | tops | tops | m |
| Only | all | – | l |
| Opus | all | – | l |
| Pepe Jeans | jeans | jeans, tops | hm |
| Primark | all | tops | hl |
| Scotch & Soda | – | bottoms, tops | hm |
| Street One | bottoms, tops | tops | hm |
| Superdry | tops | tops | lm |
| Tommy Hilfiger | tops | tops | hm |
| Twist | all | – | h |
| Uniqlo | all | all | l |
| United Colors of Benetton | all | bottoms, tops | lm |
| Vakko | dresses | – | m |
| Vero Moda | all | – | m |
| Wrangler | jeans | jeans, tops | hm |
| Zara | all | bottoms, tops | lm |

## Still missing

No chart found yet: Pull&Bear, Bershka, Stradivarius, Oysho, Lefties, & Other Stories, Weekday, Monki, Selected, Object, Pieces, Reserved, Esprit, s.Oliver, Tom Tailor, Zalando labels, ABOUT YOU, Orsay, New Yorker, Adidas, Puma, Under Armour, The North Face, New Balance, Calvin Klein, Ralph Lauren, Lacoste, Marc O'Polo, Guess, Michael Kors, Gant, Max Mara, Joop!, Armani Exchange, Comma, Colin's, Network, Beymen Club, Trendyol, Altınyıldız Classics, Kiğılı.
