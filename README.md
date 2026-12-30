# EQUIVOF svetainė (equivof.com)

Pilna instrukcija (paleidimas ir redagavimas): https://claude.ai/artifact/WxCqBNKyXqdfG5wmn8EAEp

Statinė svetainė su paprastu redaktoriumi. Klientai turinį keičia per naršyklę adresu **equivof.com/admin**, programuoti nereikia.

## Kas yra kur
- `index.html`, `style.css`, `script.js`: dizainas ir pastovūs tekstai (viršelis, „Apie mus“, kontaktai).
- `content/`: viskas, ką klientai keičia patys (kalendorius, naujienos, komanda, partneriai, galerija).
- `img/`: nuotraukos. Per redaktorių įkeltos nuotraukos patenka į `img/uploads/`.
- `admin/`: redaktorius (Decap CMS).

## Vienkartinis paleidimas (daro Kipras)
1. **GitHub.** Sukurkite privačią repozitoriją (pvz. `equivof-svetaine`) ir įkelkite į ją visą šį aplanką. Pagrindinė šaka turi vadintis `main`.
2. **Netlify.** app.netlify.com → „Add new project“ → „Import an existing project“ → GitHub → pasirinkite repozitoriją. Build command palikite tuščią, publish directory `.` (taškas). „Deploy“.
3. **Domenas.** Project configuration → Domain management → „Add a domain“ → `equivof.com`. Domeno registratoriaus DNS įrašykite tai, ką rodo Netlify (dažniausiai A įrašas `75.2.60.5` ir CNAME `www` → `<projektas>.netlify.app`), arba perkelkite nameserverius į Netlify. HTTPS įsijungia pats.
4. **Prisijungimai redaktoriui.** Project configuration → Identity → „Enable Identity“.
   - Registration → **Invite only** (kad niekas kitas negalėtų užsiregistruoti).
   - Services → **Git Gateway** → „Enable“.
   - Emails (neprivaloma): kvietimo laiško tekstą galima išversti į lietuvių kalbą.
5. **Pakvieskite klientus.** Identity → „Invite users“ → įrašykite Paulinos ir Lėjos el. paštus. Jos gaus laišką, paspaus nuorodą, susikurs slaptažodį ir pateks į redaktorių.

Kai viskas veikia, Kipro pagalbos nebereikia: kiekvienas „Publikuoti“ redaktoriuje per 1 min. atsiranda svetainėje.

## Kaip redaguoti (klientams)
1. Eikite į **equivof.com/admin** ir prisijunkite savo el. paštu ir slaptažodžiu.
2. Kairėje pasirinkite skiltį:
   - **Varžybų kalendorius**: datos, pavadinimai, vieta ir registracija. Registracijos būsena: „netrukus“, „per nuorodą“ (įklijuokite LiveJumping nuorodą), „el. paštu“ arba „baigta“. Renginiai rikiuojami pagal datą automatiškai, o „Artimiausias startas“ viršuje atsinaujina pats.
   - **Naujienos**: „Add naujieną“, data, nuotrauka, antraštė, tekstas. Svetainėje rodomos 3 naujausios.
   - **Komanda**: žmonės, nuotraukos, aprašymai, kontaktai.
   - **Partneriai**: logotipai pagal grupes. Logotipą geriausia kelti PNG arba SVG su permatomu fonu; dydį pakeičia laukas „Aukštis“.
   - **Galerija**: nuotraukos ir kategorija (Varžybos / Užkulisiai).
3. Kiekvienas tekstas turi lietuvišką ir anglišką laukelį. Palikus anglišką tuščią, angliškoje versijoje rodomas lietuviškas.
4. Spauskite **Publikuoti** → „Publikuoti dabar“. Po maždaug minutės pakeitimai matosi svetainėje.

Visa pakeitimų istorija saugoma GitHub, todėl bet kurią klaidą galima atšaukti.

## Ko redaktoriuje nėra
Viršelio, „Apie mus“ ir kontaktų tekstai keičiasi retai, todėl jie liko `index.html`. Juos taip pat galima pakeisti tiesiai GitHub svetainėje (failas `index.html` → pieštuko ikona). Lietuviškas tekstas yra elemente, angliškas atribute `data-en="..."`.

**Nuostatai (PDF)**: įkelkite PDF ir `index.html` eilutę `<span class="file" ...>` pakeiskite į `<a class="btn btn-light" href="nuostatai-2027.pdf">Atsisiųsti nuostatus</a>`.

## Naujienos iš Instagram
Kasdien ryte GitHub Actions (`.github/workflows/instagram-news.yml`) patikrina @equivof_ įrašus per Behold.so ir naujus prideda prie „Naujienų“. Ne dažniau kaip kas 3 dienas, kad užtektų Netlify kreditų.
- Kiekvienas įrašas pridedamas vieną kartą. Redaktoriuje jį galima taisyti arba ištrinti, jis nebegrįš.
- Dvikalbiame įraše angliška dalis turi prasidėti 🇬🇧 vėliava, tada ji patenka į EN versiją. Tekstas neverčiamas.
- Išjungti: `.github/instagram.json` laukelį `feed` palikti tuščią.

## Formos
Kontaktų, naujienlaiškio ir partnerystės formos atidaro el. laišką (info@, partnerships@, press@equivof.com). Jei norėsite, kad užklausos ateitų be el. pašto programos, galima įjungti Netlify Forms.

## Peržiūra savo kompiuteryje
Kadangi turinys kraunamas iš `content/`, `index.html` atidarius dukart spustelėjus turinys nesimato. Paleiskite aplanke `python3 -m http.server` ir atidarykite `http://localhost:8000`.
