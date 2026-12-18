# Perfect Season: predaja projekta (stanje 7. decembar 2026)

Ovaj fajl je napisan da bi novi chat sa Claude-om mogao da nastavi rad bez ičega drugog iz prethodnih razgovora.
Pročitaj ga ceo pre bilo kakve izmene. Vlasnik projekta je Filip (Srbija, Europe/Belgrade). Sa njim se piše **na srpskom**.

---

## 1. Šta je projekat

**Perfect Season** (repo ime `82-0-coach`): igra u kojoj draftuješ 10 igrača iz nasumičnih istorijskih timova (NBA 1950 do 2026,
ili EuroLeague), pa ih vodiš kroz celu sezonu i plejof, simulacijom ili trenerski (posed po posed). Cilj je 82-0 (NBA) ili 38-0 (EL).

- Sajt: `https://basketball-champion-simulator.vercel.app` (Vercel Hobby plan)
- Baza: Neon Postgres (preko Vercel integracije)
- Prijava: Google OAuth (web) i nativna Google prijava u Android aplikaciji
- Android aplikacija: Capacitor 7, paket `com.filipmitic.perfectseason`, učitava Vercel sajt u WebView-u
- Kontakt mejl igre: `perfectseasongames@gmail.com`
- Google Play: zatvoreno testiranje (track **Alpha**), vidi odeljak 9

---

## 2. Pravila saradnje (obavezno)

1. **Jezik:** odgovori na srpskom. Sav tekst u igri (UI) i kod su na engleskom. Bez emoji-ja u igri.
2. **Dizajn:** tamna mornarsko plava pozadina, amber (`--amber` `#ffb627`) i narandžasta. Ne uvoditi nove palete.
3. **Korak po korak:** Filip sam radi sve u Play Console, AdMob, Google Cloud, Neon i Android Studio. Vodi ga korak po korak,
   tačnim nazivima menija. Kad nešto ne možeš da vidiš (njegov ekran, konzolu), reci to i traži screenshot.
4. **Za svaku izmenu reci da li traži novi AAB ili samo Vercel push:**
   - **Samo Vercel push:** sve u `public/`, `api/`, `lib/` (UI, pravila, shop, server, reklame u `public/ads.js`).
     Testeri moraju **potpuno da zatvore i ponovo otvore** aplikaciju da dobiju izmene.
   - **Novi AAB:** sve nativno (ikonica, splash, Capacitor pluginovi, `AndroidManifest.xml`, AdMob app id u manifestu,
     Gradle/SDK verzije, `capacitor.config.json`, `styles.xml`). Tada mora da se poveća `versionCode`
     u `app/android/app/build.gradle`. **Trenutno je 2, sledeći je 3.** Pre builda: `npx cap sync android`.
   - **Izmena šeme baze:** daj Filipu tačan SQL da ga pokrene u Neon SQL editoru, i dopiši ga u `schema.sql`.
5. **Isporuka izmena:** pravi zip sa promenjenim fajlovima u istoj strukturi foldera (npr. `public/app.js`), nazvan
   `updateNN.zip` (poslednji je **update87**, sledeći je **update88**). Filip ga raspakuje u koren projekta preko
   postojećih fajlova i pushuje na GitHub, a Vercel sam deployuje. Šalji samo ono što si stvarno menjao.
6. **Ništa da se ne pokvari:** pre isporuke pokreni `npm test` (63 testova, svi moraju da prođu) i proveri izmenu u
   headless Chrome-u na veličini telefona (odeljak 12). Reci iskreno šta nisi mogao da proveriš (prave reklame, pravi telefon).
7. **Rollback:** Vercel Instant Rollback (Hobby plan može da se vrati samo na neposredno prethodni deployment; posle
   rollbacka sledeći push mora ručno da se postavi preko "Promote to Production").

---

## 3. Gde je kod (važno za novi chat)

- **Izvor istine je Filipov lokalni projekat** (i njegov GitHub repo iz kog Vercel deployuje). Radni prostor iz
  prethodnog chata nije dostupan u novom chatu. **Na početku novog chata traži od Filipa zip celog projekta**
  (bez `node_modules` i bez `app/android/app/build`), ili da poveže GitHub repo.
- Folder `app/` (Android) u Filipovoj kopiji ima njegove prave vrednosti (appId `com.filipmitic.perfectseason`,
  `server.url` na Vercel domen, `versionCode 2`, potpisivanje). **Nikad ne šalji ceo `app/` folder ni
  `capacitor.config.json` preko njegovog**, nego mu reci tačno koju liniju da doda ili promeni.
- Upload keystore za potpisivanje ima Filip (backup na USB-u i poslat sebi). Bez njega nema novih verzija aplikacije.

---

## 4. Struktura projekta

```
public/            statički deo igre (Vercel outputDirectory)
  index.html       HTML + veći deo CSS-a (zajednički za web i app)
  appmode.css      CSS samo za Android app režim (body.app) i novije ispravke
  boot.js          prvi skript u <body>: loader odmah u WebView-u, viewport-fit=cover u app režimu
  app.js           ceo UI i tok igre (~2600 linija, jedan IIFE)
  engine.js        simulacija utakmice (Engine), pravila RULES.nba / RULES.el
  league.js        liga, raspored, plejof, nagrade, povrede (LG)
  core.js          deterministički "core" koji koriste i klijent i server: draft, sezona, log odluka, replay (Core)
  progress.js      XP, nivoi, novčići, kozmetika (PG: SLOTS, ITEMS, DEFAULTS)
  report.js        izveštaji i tactic fit
  ads.js           AdMob (rewarded + interstitial), sponsor break na webu
  data.json        NBA igrači (statični, verzionisani)
  data-el.json     EuroLeague igrači
  privacy.html     politika privatnosti
api/               Vercel serverless funkcije
  auth/login.js, auth/callback.js, auth/logout.js   web OAuth (PKCE, state, nonce)
  auth/native.js   nativna prijava iz aplikacije + "device key" (vidi 7.3)
  draft.js         serverski draft (spin, respin, bonus, pick)
  runs.js          predaja sezone: server ponovo odigra log i tek tada upisuje rezultat, XP i novčiće
  leaderboard.js   rang lista
  me.js            profil (GET), brisanje naloga (DELETE)
  shop.js          kupovina i opremanje kozmetike
lib/               session.js (JWT, kolačić __Host-), db.js, http.js, google.js, draftlogic.js, shoplogic.js, sim.js, store.js, validate.js
app/               Capacitor Android projekat (vidi 8)
scripts/           pipeline podataka (Python) i alati (update-sim-lock.mjs, balance-check.mjs, measure-impact.mjs)
tests/             node --test (63 testova), sim.lock.json
schema.sql         cela šema baze (idempotentna, može da se pokrene ponovo)
docs/ANDROID.md    uputstvo za Android
README.md, SECURITY.md
store-assets/      ikonica 512, feature graphic, screenshotovi, tekstovi za Play listing
```

---

## 5. Anti-cheat i simulacija (ne kvariti)

- Prijavljen igrač draftuje preko servera (`api/draft.js`): server čuva tajni seed, pa klijent ne može da bira timove.
- Sezona se igra na klijentu, a svaka odluka se upisuje u `SE.log`. Na kraju `api/runs.js` ponovo odigra ceo log
  (`Core.replay`) istim kodom i tek onda upisuje rezultat. Zato klijent i server moraju da imaju **identične**
  `engine.js`, `league.js`, `core.js`, `data.json`, `data-el.json`.
- `tests/sim.lock.json` čuva hash tih fajlova. **Ako se promeni ponašanje simulacije** (engine, league, core logika, podaci):
  povećaj `VERSION` u `public/core.js` (trenutno `sim-2026-12-01.1`), pokreni `node scripts/update-sim-lock.mjs`,
  i (po README-u) obriši stare `runs`/`drafts`. Povećanje verzije poništava sve započete igre testera.
- **Ako se menja samo nešto što ne utiče na rezultat** (npr. opcioni parametar koji server ne koristi), samo pokreni
  `node scripts/update-sim-lock.mjs` bez povećanja verzije. Tako je urađeno za `Core.replay(o, log, partial)`.
- Pravila: `MAX_SKIPS = 1` (besplatan re-spin), `MAX_BONUS_SPINS = 2` (re-spin uz reklamu), trade: 1 do 55. utakmice
  (+1 uz reklamu), tačno 2 igrača po poziciji (PG, SG, SF, PF, C).

---

## 6. Baza (Neon)

Cela šema je u `schema.sql` i već je pokrenuta u Neon-u. Tabele: `users` (google_sub, name, xp, coins, equipped),
`runs` (rezultati, verified, log, comp, xp), `drafts` (secret, picks, skips, bonus, status, comp), `user_items` (kupljena kozmetika).
Javna rang lista prikazuje samo ime i inicijal prezimena.

Env varijable na Vercelu: `BASE_URL`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, `SESSION_SECRET`, `DATABASE_URL`.

---

## 7. Prijava

### 7.1 Web
OAuth code flow sa PKCE, HttpOnly kolačić `__Host-` sa trajanjem (Max-Age).

### 7.2 Android
Plugin `@capgo/capacitor-social-login`: `SocialLogin.initialize({google:{webClientId}})`, pa se idToken šalje na
`POST /api/auth/native {idToken}`, koji ga proverava prema `GOOGLE_CLIENT_ID` (web client) i postavlja isti kolačić.
U Google Cloud-u postoje **Android OAuth klijenti** sa paketom `com.filipmitic.perfectseason` i SHA-1 svakog ključa
(Play app signing key, upload key, debug). OAuth consent screen je **In production** (osnovni scope-ovi, bez verifikacije),
a Branding ima ime, mejl, početnu stranicu i URL politike privatnosti. Greška "activity is cancelled by the user" je skoro
uvek pogrešan SHA-1, kašnjenje propagacije (do nekoliko sati) ili consent screen u Testing režimu.

### 7.3 Device key (rešenje za odjavljivanje posle restarta)
Android WebView upisuje kolačiće na disk sa zakašnjenjem, pa ko se prijavi i odmah ugasi aplikaciju izgubi prijavu.
Zato `api/auth/native.js` posle prijave vraća i `device` (JWT, audience `device`, 60 dana), koji aplikacija čuva u
`localStorage['ps_dev']`. Pri pokretanju, ako `/api/me` kaže gost, a ključ postoji, šalje se `POST {device}` i sesija se obnovi.
`POST {key:true}` daje ključ korisniku koji je već prijavljen. Odjava i brisanje naloga brišu ključ.

---

## 8. Android aplikacija (`app/`)

- Capacitor 7; pluginovi: `@capacitor-community/admob` 7, `@capgo/capacitor-social-login`, `@capacitor/app` (Back dugme).
- `minSdk 24`, `compileSdk 36`, `targetSdk 36`, AGP `8.9.1`, Gradle `8.11.1`, `versionCode 2`, `versionName "1.0"`.
- Play App Signing je uključen (Google ponovo potpisuje AAB).
- **Back dugme:** `handleBack()` u `app.js` (zatvara modal, sheet, utakmicu, ekrane redom, a sa menija izlazi) +
  `@capacitor/app` `backButton` listener; plus history push na prvi `pointerdown` (Chrome ignoriše history bez user activation).
- **Loader:** `boot.js` crta `#appload` odmah u WebView-u (detekcija: `isNativePlatform()`, UA `; wv)` ili `?app=1`).
- **Ikonica:** adaptive icon, pozadina je PNG gradijent mornarsko plave (ne skoro crna, jer na telefonu izgleda crno).
- **Statusna linija (Android 15+ edge-to-edge):** rešeno CSS-om (`viewport-fit=cover` u `boot.js`, `env(safe-area-inset-top)`
  na `#top`), i tester je potvrdio da radi. Ako se problem vrati, nativna ispravka (novi AAB): u `capacitor.config.json`
  pod `"android"` dodati `"adjustMarginsForEdgeToEdge": "auto"`, a u `styles.xml` u `AppTheme.NoActionBar`
  `<item name="android:windowBackground">@android:color/black</item>`.
- `?app=1` na sajtu u browseru uključuje app režim (za testiranje bez telefona).

**Build pred produkciju (versionCode 3)** — sve je u kodu spremno, čeka samo build:
1. U `app/` folderu: `npm i @capacitor/share@7 @capacitor/filesystem@7 @capacitor/haptics@7`.
2. U lokalnom `app/capacitor.config.json` (ne iz repoa!) u `"server"` dodati `"errorPath": "error.html"`.
3. Proveriti da postoji `app/www/error.html` (stiže u update81).
4. `npx cap sync android`, u `android/app/build.gradle` `versionCode 3` (i `versionName "1.1"`), pa Build → Generate Signed Bundle.
5. Šta dobija: pravo Android deljenje slike (share), ekran "No connection / Try again" umesto Androidove greške, lagana vibracija na spin.

---

## 9. Google Play status

- Lični developer nalog (napravljen posle 13.11.2023), pa važi pravilo: **bar 12 testera opted in neprekidno 14 dana**
  pre prijave za produkciju.
- Closed testing track **Alpha**, email lista **Testers** (23 mejla), release 2 (1.0). Zemlja: samo Srbija.
- Dashboard je 6.12. pokazivao "12 testers ... opted in for 3 days continuously", pa se dugme **Apply for production**
  očekuje oko **17. decembra 2026**. Odbrojavanje resetuje samo: pad ispod 12 opted-in testera, brisanje ili promena liste
  na tracku, pauziranje tracka. Vercel push i novi AAB ga ne resetuju.
- Popunjeno: Data safety, Ads (da), advertising ID, content rating, target audience (nije za decu), AI asset deklaracija,
  store listing (tekstovi i slike u `store-assets/`).
- **Otvoreno pre produkcije:** trader status (Filip je fizičko lice; kod monetizacije Google prikazuje adresu; promena
  adrese traži dokument, pa odluku treba doneti pre produkcije). Posle odobrenja: pripremiti odgovore na pitanja iz
  prijave (kako je išlo testiranje, šta je menjano, povratne informacije).
- Uputstvo za testere je napravljeno kao Claude Doc: "Perfect Season - uputstvo za testere".

---

## 10. Reklame (AdMob)

- `public/ads.js`: `REAL` id-jevi su upisani, ali je `LIVE = false`, pa se prikazuju Google test oglasi.
  **`LIVE = true` tek kad je aplikacija javna na Play-u, povezana u AdMob-u (App settings > Link to app store) i AdMob je odobri.**
  To je samo Vercel push. Nikad ne klikati sopstvene prave oglase.
- AdMob app id je u `AndroidManifest.xml` (nativno).
- Rewarded: dodatni re-spin u draftu (do 2), dodatni trade u sezoni. Interstitial: jednom posle završene sezone.
  Na webu umesto reklame ide "sponsor break" od 5 sekundi.
- Rewarded tok (`Ads.rewarded(label, onEarn)`): plugin javlja nagradu kad se video završi, dok je reklama još otvorena.
  `onEarn` odmah traži bonus od servera, ali igra **čeka zatvaranje reklame** (`onRewardedVideoAdDismissed`), pa tek onda
  zavrti novi tim. Točak kreće istog trenutka kad se reklama zatvori (`doSpin(true, bonusPromise)`). Drugi signal zatvaranja:
  stranica ponovo postane vidljiva posle zarađene nagrade (`visibilitychange`). Sigurnosni limit 3 min.

---

## 11. Šta igra ima (glavne funkcije, uključujući ispravke iz decembra)

**Draft (`app.js`, `rosterPanel`, `draftList`, `courtMove`):**
- Spin/re-spin, Hard mode (sakriva ocene; score x1.5).
- Lista igrača: u Normal modu po oceni (najbolji prvi), u Hard modu **nasumičan stabilan redosled** (`rosterOrder`), jer redosled
  iz podataka otkriva najboljeg. Nedostupni igrači su dole sa razlogom ("PG full", "On roster").
- Teren: 2 mesta po poziciji (teren/klupa). `D.slot[i]` pamti gde igrač stoji (`courtOrder`, `normSlots`).
  Novi igrač može na bilo koje prazno mesto na poziciji koju igra, i na klupu.
- Pomeranje: tap ili **prevlačenje** (drag modul: `data-drag`/`data-drop`, `pointer*` događaji). Izabrani igrač: sva mesta koja
  može da igra svetle narandžasto (pulsiraju); ⇄ znači da zamena odmah radi; mesto sa igračem koji ne može da pređe
  (`elig`) na tap/drop objasni zašto (`mvwhy`). Zamena menja **tačno dva igrača**, i starter-klupa na istoj poziciji.
- Ako je igrač sam namestio teren (`D.arranged`), ta petorka je početna postava pre sezone (`courtFive`).

**Pre sezone / Coach (`appCoach`):** tabovi Lineup / Minutes / Tactics / Report. Lineup ima prekidač **List / Court**
(`S.lview`, pamti se u `localStorage['ps_lview']`); na terenu tap ili drag menja igrače (`lineupSwap`).
Minuti ne mogu preko 240 (NBA) / 200 (EL) (`minRoom`); stariji plan preko limita je crven.

**Sezona:** hub sa sheet tabovima (Games, Table, Stats, Report; svaki se otvara od vrha), quick sim, trenerski režim
(dugme **Start** pre prve akcije, posle **Resume**; brzine 1x/2x/4x/8x važe odmah, i animacija u toku se preračuna:
`setSpeed`, `ctLater`, `ctRescale`), timeouti, Moments, povrede, trade do 55. utakmice. Semafor: imena timova uvek 2 reda.

**Plejof:** posle svake dobijene serije kartica "Series won" (utakmice Home/Away, W/L, rezultat, tvoja 3 najbolja strelca
u seriji: `seriesCard`, `seriesLeaders`, `poSnapTake`, i sledeći protivnik). Kad se sezona završi u plejofu, prvo izađe
"Champions" ili "Series lost", pa tek posle Continue ekran rezultata i XP/novčići (`lastSeries`, `S.seriesGate`).

**Čuvanje igre (`persist`, `restoreRun`, `localStorage['ps_run']`):** draft, priprema i sezona preživljavaju zatvaranje
aplikacije. Snapshot čuva samo reference pickova, seed, log i plan; vraćanje ponovo odigra log kroz `Core.replay(..., true)`,
pa je sezona identična originalnoj. Utakmica prekinuta usred treniranja se završi kao na serveru ("finished by your staff").
Dugme **Resume NBA/EuroLeague draft/season** na Play ekranu; igra pamti svoju ligu/eru/režim (`S.runCfg`).
Prijavljena igra pripada tom nalogu. Novi draft pita pre nego što zameni nezavršenu igru.

**Nalog i napredak:** XP, nivoi (do 100), novčići se dodeljuju samo na serveru posle verifikovane sezone.
Shop (`progress.js`): slotovi `court`, `frame`, `title`, `namefx`, `fx`. Gde se vide: teren (utakmica, draft i postava),
okvir (lista u draftu, postava i ostale kartice), titula (rang lista, ispod imena u app-u), boja imena (gornja traka, rang lista),
`fx` = proslava titule (`celebrate()`, canvas preko ekrana posle kartice serije kad si šampion; confetti / gold / streamers / fireworks).
Polja stavke: `price` (null = ne prodaje se, dobija se achievementom, `ach`), `lv` (traži nivo), `retired` (ne prodaje se više,
vlasnici je zadržavaju; `title_unbeaten`). Server (`lib/shoplogic.js`) proverava sve to.

**Achievementi** (`ACH` u `progress.js`, 21 komad u 4 težine; `lib/achlogic.js` `syncAchievements`): računaju se samo na serveru iz
verifikovanih sezona (`store.achStats`: agregat iz `runs`), čuvaju se u postojećoj tabeli `user_items` kao `ach_<id>` (bez nove tabele,
bez SQL-a), a titula achievementa kao obična stavka. `store.grantAch` je jedna atomska naredba: dodaje samo ono što fali i novčiće
samo za upravo dodato, pa je bezbedno zvati više puta. Poziva se posle svake verifikovane sezone (`opSubmit`, rezultat ide u
`reward.ach` i prikazuje se u XP prozoru) i u `GET /api/me` (dostiže stare sezone; `prog.achNew` -> toast, `prog.ach` = brojevi za
napredak). "Clean Sweep" (titula bez poraza u plejofu) se vidi samo iz tekuće sezone (ili iz "Perfect year"), jer `runs` ne čuva poraze u plejofu.
Profil/Shop ekran ima tabove **Shop / My items / Achievements** (`S.ptab`): Shop prodaje samo ono što igrač nema (po ceni,
najjeftinije prvo; `slotPanels`), My items ima sve što poseduje (podrazumevane, kupljene, zarađene sa oznakom Earned) za Equip,
Achievements prikazuje jednu težinu (`S.atier`, dugmad Easy/Medium/Hard/Legendary sa brojem urađenih; nezavršeni prvi).

**Share kartica (`shareCanvas`):** 1080x1920 (story format), dresovi startne petorke, klupa, poziv "Can you go 82-0?".
U aplikaciji se za sada prikazuje preko celog ekrana za screenshot; pravi Android meni za deljenje traži nove pluginove
`@capacitor/share` i `@capacitor/filesystem` (novi AAB), a kod u `ACTIONS.share` ih već koristi ako postoje.

**Ostalo:** rang lista (titula ispod imena u app-u), politika privatnosti u modalu, brisanje naloga.

---

## 12. Kako testirati

- `npm test`: 63 testova (server, draft, sim lock, statički fajlovi, e2e preko jsdom-a). Svi moraju da prođu.
- Lokalno: `python3 -m http.server 8099 --directory public` i otvori `http://localhost:8099/?app=1` (app režim, gost, bez servera).
- Headless Chrome (`--remote-debugging-port=9333`) sa malim CDP skriptama na viewportu 390x844 (DSF 3): klik na
  `[data-a=...]`, `p.eval(...)`, screenshot. Pomoćne globalne promenljive u igri: `window.__S` (stanje), `__render`,
  `__setProg` (podesi XP/novčiće/opremu), `Core`, `Engine`, `LG`. Za drag: `Input.dispatchMouseEvent`.
- Pre svakog testa koji počinje novi draft: `localStorage.clear()` (inače iskoči "Start a new draft?").
- Ne može se proveriti bez telefona: prave reklame, nativna prijava, Back dugme, statusna linija, performanse na slabom telefonu.

---

## 13. Otvorene stvari i ideje

- **Posle 17.12.:** Apply for production, odgovori na pitanja iz prijave, odluka o trader adresi.
- **Posle izlaska:** AdMob povezivanje, pa `LIVE = true`. Eventualno dodati još zemalja.
- **Ideje za novčiće (Filip je rekao da ćemo videti posle povratnih informacija):** zarađene titule (82-0, Champion,
  Hard Mode Champion, Dynasty: otključaju se dostignućem, a kupe za novčiće), istaknut red na rang listi,
  boje dresova sopstvenog tima, animacija osvajanja titule. Ne uvoditi ništa što daje prednost u igri.
  Za ovo treba izmena baze (SQL za Neon).
- **Predlog:** automatsko javljanje grešaka sa telefona testera (nova tabela + endpoint), da se ne čeka na screenshot.
- Poznato ograničenje: ako se aplikacija zatvori usred serije plejofa, kartica te serije nema "Your leaders".

---

## 14. Istorija isporuka (kratko)

- update57-64: ikonica, privatnost u modalu, loader, Back dugme, minSdk 24, targetSdk 36 (nativno; AAB versionCode 2).
- update65: čuvanje igre posle Leave, re-spin uz reklamu odmah vrti, strelice zamene, NO OPEN SLOT, naslov sheet-a, statusna linija CSS, brzina, promena lige bez čekanja.
- update66: trajno čuvanje igre posle zatvaranja, Resume sa ligom, zamena tačno dva igrača, prevlačenje, Lineup Court prikaz, limit minuta, device key za prijavu, naslov 82-0, centriranje kraja sezone.
- update67: Start/Resume, semafor, draft na klupu i na praznu poziciju, skrol tabova od vrha.
- update68-71: svetljenje pozicija (narandžasto, i pri prevlačenju), sortiranje liste (Normal po oceni, Hard nasumično).
- update72: titule na rang listi u app-u, okvir u draftu, izgled terena svuda, EL razmak, kartica posle serije, duga imena timova.
- update73: poravnanje rezultata, kartica poslednje serije pre XP-a, Run tab u jednom redu.
- update74: Your leaders u kartici serije, re-spin tek posle zatvaranja reklame.
- update75: re-spin bez kašnjenja posle zatvaranja reklame.
- update78: brojač simulacije sezone u jednom redu na uskim telefonima (360px).
- update79: XP/coins nisu stizali kad se draft pokrene pre nego što se nalog učita (otvaranje aplikacije, pa odmah Start;
  sa device ključem provera naloga traje duže). Draft je tada pravljen kao gostujući (bez `S.D.id`), pa ga server nije
  ni video. Sada `start` čeka `S.acctReady` (najviše 8 s, dugme pokazuje "Loading..."), a ako nalog i dalje nije tu a
  device ključ postoji, proba još jednom. Ako se ipak završi sezona bez id-ja, poruka je jasna (`local`), ne "Sign in".
  Takođe: zatvaranje kartice serije na kraju sezone Back dugmetom sada pušta XP prikaz (`closeModal` razrešava `S.seriesGate`).
- update80 (pregled pred produkciju):
  - **Slanje rezultata otporno na mrežu:** `submitRun` pokuša 3 puta (pauze 1,5 s i 4 s) na grešku mreže/5xx/429. Ako i dalje ne
    uspe, završena sezona ostaje na telefonu (snapshot sa `done: true`), XP prozor kaže "Not sent yet" sa **Try again** i **Later**,
    a ekran rezultata ima dugme Try again (`resubmit`). Snapshot sa `done` se šalje u pozadini (`flushDone`) pri sledećem otvaranju,
    posle New game i pre novog drafta (server poništava stari draft kad se otvori novi, pa mora prvo). Uspeh: toast
    "Your last season was saved: +X XP, +Y coins". Briše se samo kad server odgovori saved/dup/invalid (`dropDone`). Završena sezona
    se nikad ne nudi kao Resume. `dup` sada piše "This season is already saved to your account."
  - `vercel.json`: `includeFiles` za runs/draft uključuje i `data-el.json` i `progress.js`; dodati unosi za `api/me.js` i `api/shop.js`.
  - Prvo učitavanje: jedan automatski ponovni pokušaj, pa ekran "Could not load the game" sa Try again (i sam se osveži kad se vrati internet).
  - Web sesija se produžava: `/api/me` posle dan dana od izdavanja kolačića izda novi (`refreshSession` u `lib/session.js`), plus test.
  - Start draft: label ostaje, mali spinner dok se čeka nalog/server (`startBusy`, i u renderu dok je `S.starting`).
  - Rules: napomena "independent fan game, not affiliated..." i (app) dugme **Show tips again**.
  - Vodič pri prvom pokretanju (samo app): 3 kartice na vrhu ekrana (`TIPS`, `tipTick` svakih 400 ms): spin (pre prvog spina),
    pick (prvi izbor), coach (prvi dan sezone). Nestaje kad igrač uradi radnju ili tapne Got it; `localStorage['ps_tips']`.
    Ko već ima XP ne vidi vodič (`{all:1}`), osim posle "Show tips again" (`{again:1}`).
    **Za snimanje klipova:** pre snimanja postaviti `localStorage.ps_tips = '{"all":1}'`.
- update86: **važna popravka simulacije**: `E.traitOf` je pamtio osobinu igrača (`p._tr`) bez obzira na ulogu, a osobina
  zavisi od `p.big`, koji `userTeam` menja kad se igrač stavi na drugu poziciju. Kopija pika je nasleđivala keš sa originala
  (draft ekran, ranija sezona u istom procesu), pa su telefon i topla Vercel instanca ponekad dobijali različitu sezonu i server je
  odbijao rezultat ("unfinished"/invalid). Od update87: osobina se uvek računa iz PRIRODNE pozicije igrača (`p._nb`, sačuvan u `userTeam` pre nego što se `p.big` promeni po slotu), pa je ista kao bedž na draft ekranu; keš je vezan za to (`p._trk`). Od svih osobina samo maestro zavisi od toga (visoki: ast >= 1.3, ostali: ast >= 2.4). Testovi: `tests/fixtures/trait-cache-seasons.json`
  (dve stvarne sezone koje su pre padale) i test keša po ulozi. `Core.VERSION` nije menjan (menja se samo ono što je već bilo neodređeno),
  `sim.lock.json` osvežen. Takođe: vibracija preko `Haptics.vibrate(35 ms)` (impact LIGHT neki telefoni ignorišu, fallback
  `navigator.vibrate`); share slika se pravi unapred (`sharePrep`, JPEG 0.9, fajl u CACHE) pa se meni otvara odmah; interstitial
  samo ako je spreman za 1,5 s (inače se preskače, nikad ne iskače kasnije); reklame se osvežavaju na 10 min ako su zastarele.
- update85: posle builda v3 (versionCode 3, 1.1, na Alpha 17.12; **sledeći build je versionCode 4**):
  - Nativni pluginovi se traže preko `nativePlugin(name)` (`Capacitor.isPluginAvailable` + `registerPlugin`). `Capacitor.Plugins.X`
    NE radi kad se stranica učitava sa sajta, zato vibracija i share nisu radili u v3.
  - Draft: izabrani igrač se odmah vidi na terenu (`D.ghost`), server potvrđuje u pozadini; snapshot ga ignoriše, greška vraća stanje.
  - Reklame: "Loading ad" ima Cancel i čeka najviše 12 s; neuspelo učitavanje se ponavlja (30 s, 60 s...); reklama starija od 50 min
    se učitava ponovo; `Ads.warm()` na kraju sezone; interstitial se pokaže i kad je XP prozor zatvoren pre odgovora servera; Back zatvara XP prozor.
  - Otvoreno za v4 (native): kratko se vidi Androidova bela stranica greške pre `error.html` kad nema interneta. Rešenje: u `MainActivity`
    `WebViewListener` (onReceivedError -> alpha 0, onPageLoaded error.html -> alpha 1) i tamna pozadina WebView-a.
- update84: rang lista i My seasons po stranicama. `GET /api/leaderboard?comp&offset` = 25 trenera (svako jednom, najbolja
  verifikovana sezona; redosled score pa user_id, `rank` u svakom redu, `total`), `?me=1` = mesto prijavljenog (privatno).
  `GET /api/runs?comp&sort=recent|best&offset` = 15 sezona, prva stranica nosi `stats` (sezone, titule, najbolji skor W-L);
  stari `GET /api/runs` bez parametara ostaje (60 poslednjih) za meni. Klijent: `S.lbs`/`S.mys`, `lbLoad`/`myLoad`,
  Show more / Show higher ranks, zakačen sopstveni red (`.lpin`, tap = skok na svoje mesto), `ranksReset()` posle svake sačuvane
  sezone i prijave. SQL (indeksi) u `schema.sql` na dnu.
- update83: potvrda kupovine (modal sa cenom i stanjem posle), vidljivije dugme Buy, opremljeno prvo u My items, tab Achievements bez brojača.
- update82: shop sortiran po ceni, novi tab My items (Shop prodaje samo ono što nemaš), achievementi po težini (jedna težina na ekranu).
- update81: achievementi (21, sa novčićima i titulama koje se ne kupuju: Champion, Sweeper, 70-Win Club, Ring Collector, The Hard Way,
  Dynasty, Coaching Legend, 82-0, 38-0, Perfect), tab Achievements, prošireni shop (39 novih stavki: 29 u shopu, 11 traži nivo, i 10 titula iz achievementa), novi slot
  proslava titule, "Unbeaten" se više ne prodaje, lagana vibracija kad spin stane (`tapFeel`, radi tek sa `@capacitor/haptics` u buildu),
  `app/www/error.html` za ekran bez interneta (radi tek sa buildom, vidi "Build pred produkciju").
- update77: nova share kartica (story format) i prikaz preko celog ekrana u aplikaciji.
- update76: drugi signal zatvaranja reklame (vidljivost stranice), da re-spin ne čeka ako plugin ne javi zatvaranje.
