# Bolluk payı (ease): ürün ölçüsünden vücut ölçüsüne

**Yöntem.** Kalıpçılar vücut ölçüsüne bolluk payı ekleyerek kalıp çizer. Bitmiş ürün ölçüsü, vücut ölçüsü ile bolluk payının toplamıdır. Uygulamanın yapacağı hesap bunun tersidir: **vücut = ürün ölçüsü − bolluk**. Bolluk payı tam çevre üzerinden verilir. Markalar çoğunlukla yarım (düz serilmiş) ölçü yayımlar; bu değer önce 2 ile çarpılmalıdır. EN 13402-3 ve ISO 8559-1, beden etiketini vücut ölçüsüyle tanımlar, ürün ölçüsünü tanımlamaz. Aradaki farkı kalıpçının seçtiği bolluk belirler [iso8559_en13402].

**İki bileşen.** *Giyim bolluğu* (wearing ease), hareket için gereken en az paydır. Dokuma kumaşta yaklaşık değerler: göğüs 5–6 cm, bel 2,5–4 cm, basen 4–5 cm [ourlette]. Temel kalıplarda da benzer değerler var: Armstrong göğüs +5, bel +2,5, basen +5 cm verir [armstrong]. MEGEP temel kadın kalıbı beden +5, bel +2, kalça +2 cm verir [megep_kadin]. *Model bolluğu* (design ease), siluet için bunun üzerine eklenen paydır [gill2011]. Alman sistemlerinde bu pay "Passformklasse" ile belirlenir: örneğin Klasse 3 = 6/6/6 cm, Klasse 7 = 14/14/10 cm [dressdeveloper]. Bu sınıflar standart değildir.

**Ana göğüs bollukları, kadın (Vogue/Butterick/McCall's tablosu) [big4_ease_chart]:**
- Bluz/elbise: dar 7,6–10, normal 10,5–12,7, bol 13–20, oversize >20 cm
- Ceket: 9,5–10,8 / 11–14,6 / 15–25 / >25 cm
- Palto: 13–17 / 17,5–20 / 20,6–30,5 / >30,5 cm
- Etek/pantolon basen: dar 5–7,6, normal 7,9–10, bol 10,5–15 cm

**Erkek:**
- Gömlek: slim 9–12, normal 14–16, bol yaklaşık 20 cm [sewguide, patternreview_mens]. Müller & Sohn'un yarım ölçüdeki 5,5 / 7,5 / 10,5 cm payı, tam çevrede 11 / 15 / 21 cm eder [muller_hemd].
- Ceket: MEGEP yarım göğse dar 4–5, normal 6–7, bol 7–8 cm verir. Tam çevrede bu 8–10 / 12–14 / 14–16 cm eder [megep_ceket]. Kore'de yapılan bir çalışmada tercih edilen göğüs bolluğu 5,2–8,3 cm bulunmuştur [kim2019].
- Palto: ceket göğsüne ek olarak +5–8 cm [overcoat_guides].

**Örme ve streç kumaşlar.** Bolluk sıfır ya da negatif olabilir. Örme üstlerde göğüs bolluğu dardan oversize'a −2 / 5 / 12 / 24 cm'dir [ourlette]. Kumaşın esneme yüzdesine göre kalıp %2–5 küçültülür [sewingforaliving_knit]. Triko için değerler şöyle: klasik 5–10, bol 10–15, oversize ≥15 cm [cyc_knit].

**Jean.** Streç denimde bel bolluğu yaklaşık 0'dır; bel bandına negatif bolluk verilmez. Basen ise yaklaşık 2,5 cm dar kesilir [closetcore]. Bazı üreticiler beli −2…−6, baseni −2…−5 cm verir [newasia]. Sert (rigid) düz kesimde bel ve basene yaklaşık +3 cm verilir [diznew].

**İç bacak boyu.** Bolluk verilmez: ürünün iç bacak boyu vücudunkine yaklaşık eşittir, boy yalnızca paçaya göre ayarlanır [smartpattern].

**Uyarı.** Kaynaklar ±2–3 cm farklılık gösteriyor. Gill & Chadwick, beş kalıp yönteminin birbirinden farklı bolluk verdiğini göstermiştir [gill_chadwick2009]. Tablodaki "derived" ile işaretli hücreler, komşu değerlerden temkinli biçimde türetilmiştir. Tam kaynak listesi `ease.json` dosyasındaki `sources` alanındadır.
