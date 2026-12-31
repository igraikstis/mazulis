/* Mazulis — baby sleep & feeding tracker (self-contained, offline, local-only data) */
(function () {
'use strict';

const KEY = 'mazulis.v1';
const MIN = 60000, HOUR = 3600000, DAY = 86400000;

/* ------------------------------------------------------------------ helpers */
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const now = () => Date.now();
const pad = n => String(n).padStart(2, '0');
const cap = s => s ? s.charAt(0).toUpperCase() + s.slice(1) : s;
const round10 = v => Math.round(v / 10) * 10;

/* ------------------------------------------------------------------ strings */
const STR = {
lv: {
  appName: 'Mazulis', tagline: 'Miega un ēdiena dienasgrāmata',
  tabToday: 'Šodien', tabHistory: 'Vēsture', tabGuide: 'Ceļvedis', tabSettings: 'Iestatījumi',
  close: 'Aizvērt', save: 'Saglabāt', cancel: 'Atcelt', delete: 'Dzēst', deleteConfirm: 'Tiešām dzēst?',
  saved: 'Saglabāts', deleted: 'Ieraksts dzēsts', running: 'notiek', today: 'Šodien', yesterday: 'Vakar',
  ago: 'pirms {d}', agoC: 'pirms {d}', runningC: 'notiek', optional: 'neobligāti', langLbl: 'Valoda', time: 'Laiks', kind: 'Veids', amount: 'Daudzums',
  startLbl: 'Sākums', endLbl: 'Beigas', sideLbl: 'Puse', stillRunning: 'Ieraksts vēl notiek — beigu laiks tiks pievienots, kad to apturēsi.',
  errTime: 'Pārbaudi laiku', errAmount: 'Ievadi daudzumu', errWeight: 'Pārbaudi svaru', errWhat: 'Ieraksti, ko mazulis ēda.',

  /* onboarding */
  obTitle: 'Sveicināti!', obSub: 'Vienkārša mazuļa miega, barošanas un autiņbiksīšu dienasgrāmata ar vecumam atbilstošām vadlīnijām.',
  obName: 'Mazuļa vārds', obNamePh: 'piem., Emīls', obBirth: 'Dzimšanas datums', obWeight: 'Svars tagad, kg', obWeightPh: 'piem., 3,6',
  obPrivacy: 'Visi dati paliek tikai šajā ierīcē — nekas netiek sūtīts uz internetu.',
  obStart: 'Sākt lietot', obErrBirth: 'Ievadi dzimšanas datumu.', obErrRange: 'Pārbaudi dzimšanas datumu.',

  /* today */
  sleeping: 'Guļ jau', awake: 'Nomodā jau', since: 'kopš {t}', wokeAt: 'Pamodās {t}', noSleepYet: 'Vēl nav miega ierakstu',
  btnSleepStop: 'Pamodās', btnSleepStart: 'Aizmiga', sleepStarted: 'Miega sākums saglabāts', sleepSaved: 'Miegs: {d}',
  lastFeedAgo: 'Pēdējā barošana pirms {d}', noFeed: 'Vēl nav barošanas ierakstu', breastRunning: 'Barošana notiek',
  nextFeed: 'Nākamā barošana ~ {t} · pēc {d}', nextFeedOverdue: 'Nākamā barošana jau gaidīta · iespējams, izsalcis',
  quickBreast: 'Krūts', quickBottle: 'Pudelīte', quickDiaper: 'Autiņi', quickMeal: 'Ēdiens', noneYet: 'vēl nav',
  tileSleep: 'Miegs', tileFeed: 'Barošana', tileDiapers: 'Autiņbiksītes',
  sleepSub: 'mērķis {r} h · 24 h: {d}', feedTarget: 'mērķis {n}× · ~{ml} ml', feedTargetNoMl: 'mērķis {n}×', diaperSub: 'slapjās {w} · kaka {d}',
  logTitle: 'Ieraksti', logEmpty: 'Vēl nav ierakstu. Pieskaries pogām augšā, kad mazulis aizmieg, paēd vai nomainīsi autiņbiksītes.',
  hintInstall: 'Pievieno „Mazulis” sākumekrānam: Safari → Share → Add to Home Screen.', hintGotIt: 'Sapratu',

  /* events */
  evSleep: 'Miegs', evBreast: 'Krūts', evBottle: 'Pudelīte', evMeal: 'Ēdiens', evDiaper: 'Autiņbiksītes',
  sideL: 'Kreisā', sideR: 'Labā', sideLR: 'Abas', kindMilk: 'Mātes piens', kindFormula: 'Maisījums',
  diaWet: 'Čuras', diaDirty: 'Kaka', diaBoth: 'Čuras + kaka',

  /* sheets */
  breastTitle: 'Barošana ar krūti', startLeft: 'Sākt ar kreiso', startRight: 'Sākt ar labo', switchTo: 'Pārslēgt uz {s} pusi',
  stopSave: 'Beigt un saglabāt', manualAdd: 'Pievienot manuāli', breastSideNow: '{s} puse',
  breastHint: 'Baro pēc pieprasījuma — jaundzimušam parasti 8–12 reizes 24 stundās. Pārslēdzoties uz otru pusi, kopējais laiks turpina skaitīties.',
  breastSaved: 'Krūts: {d}',
  bottleTitle: 'Pudelīte', recNow: 'Ieteicams tagad: {r} ml', bottleSaved: 'Pudelīte: {ml} ml',
  diaperTitle: 'Autiņbiksītes', diaperChoose: 'Kas bija autiņbiksītēs?', diaperSaved: 'Autiņbiksītes saglabātas',
  mealTitle: 'Ēdiens', mealWhat: 'Ko mazulis ēda?', mealWhatPh: 'piem., dārzeņu biezenis, putra…', mealAmt: 'Daudzums', mealAmtPh: 'piem., 80 g',
  mealHintEarly: 'Rekomendēts sākt piebarojumu ap 6 mēnešu vecumu (ne agrāk kā 4 mēnešos). Pirms tam piens ir galvenā barība — konsultējies ar pediatru.',
  mealHintSoon: 'Līdz 6 mēnešiem piens ir galvenā barība. Gatavības pazīmes: pats sēž ar atbalstu, notur galvu, interesējas par ēdienu.',
  mealHintReady: 'Šajā vecumā ieteicamas {r} ēdienreizes dienā (plus uzkodas).', mealSaved: 'Ēdiens saglabāts',

  /* history */
  histTitle: 'Vēsture', chartSleep: 'Miegs pa dienām', chartMilk: 'Piens pudelītēs', chartFeeds: 'Barošanas reizes',
  target: 'mērķis {r}', chartTipToday: 'līdz šim brīdim', showMore: 'Rādīt vairāk', noData: 'Vēl nav datu',
  histEmpty: 'Šeit parādīsies ieraksti un 7 dienu kopsavilkums.', sumSleep: 'Miegs {d}', sumMilk: 'Piens {ml} ml',
  sumFeeds: 'Barošanas {n}×', sumDia: 'Autiņi {n}', sumMeals: 'Ēdieni {n}', weekNoData: 'Šajā periodā vēl nav datu šim grafikam.',

  /* guide */
  guideTitle: 'Ceļvedis', cardFeed: 'Barošana', cardSleep: 'Miegs', cardDiaper: 'Autiņbiksītes', cardGrowth: 'Svars un augšana',
  cardSafe: 'Drošs miegs', cardCall: 'Kad zvanīt ārstam', stBreast: 'Ja zīda', stBottle: 'Ja pudelīte', per24h: 'reizes / 24 h', per24hH: 'stundas / 24 h', mlPerFeed: 'ml vienā reizē',
  rowBottleFeeds: 'Pudelīšu reizes', rowPerFeed: 'Vienā barošanā', rowTotal: 'Kopā 24 h', rowSolids: 'Papildu ēdiens', solidsSoon: 'Sāc ap 6 mēnešiem — sākumā 1 ēdienreize dienā.',
  mealsPerDay: '{r} ēdienreizes dienā', usuallyAbout: 'parasti ~ {v} ml', calcNote: 'Aprēķins: 120–180 ml × {kg} (parasti 150 ml/kg dienā).',
  calcNoteAge: 'Piens (krūts vai maisījums) ap 500–700 ml dienā 6–12 mēnešu vecumā.', calcNoteEarly: 'Pirmajās nedēļās daudzums vienā reizē ir orientējošs — bērns pats regulē, cik daudz izdzer.',
  noWeight: 'Pievieno svaru, lai aprēķinātu kopējo daudzumu 24 stundās.', addWeight: 'Pievienot svaru',
  rowWake: 'Nomoda logs', betweenNaps: 'pirms nākamā miega', rowNaps: 'Dienas miegs', rowNights: 'Pamošanās naktī', rowWet: 'Slapjās autiņbiksītes / 24 h', rowDirty: 'Kaka',
  rowLatest: 'Pēdējais svars', rowGain: 'Tipisks pieaugums', rowYourGain: 'Tavs vidējais pieaugums', gainWeek: '{r} g nedēļā',
  gainD0: 'Pirmajā nedēļā svars parasti nedaudz samazinās un ap 2. nedēļu atgūstas līdz dzimšanas svaram.',
  gainNote: 'Bērni aug lēcieniem — vērtē tendenci vairāku nedēļu laikā, nevis vienu mērījumu.',
  dirty_d0: 'Pēc 5. dzīves dienas — ap 3–4+ reizes dienā, bieži pēc katras barošanas.',
  dirty_bf: 'Zīdaiņiem pēc ~6 nedēļām var būt katru dienu vai ik pēc pāris dienām — tas ir normāli. Pudelīšu mazuļiem parasti reizi dienā vai biežāk.',
  dirty_solids: 'Atkarīgs no ēdiena. Ja kaka ir ļoti cieta vai bērns sāpīgi piepūlas — pajautā ārstam.',
  emergency: 'Ārkārtas gadījumā Latvijā zvani 113.',
  disclaimer: 'Šī informācija ir vispārīga un neaizstāj pediatra, vecmātes vai cita veselības aprūpes speciālista padomu. Ja tev ir bažas par bērnu — sazinies ar savu ārstu.',

  /* settings */
  setTitle: 'Iestatījumi', setBaby: 'Mazulis', setName: 'Vārds', setBirth: 'Dzimšanas datums', setWeight: 'Svars', setWeightDate: 'Datums',
  setWeightKg: 'Svars, kg', setWeightAdd: 'Pievienot svaru', weightSaved: 'Svars saglabāts', weightsEmpty: 'Vēl nav svara ierakstu.',
  setLang: 'Valoda', setTheme: 'Izskats', themeAuto: 'Automātiski', themeLight: 'Gaišs', themeDark: 'Tumšs',
  setData: 'Dati', exportBtn: 'Eksportēt datus (JSON)', importBtn: 'Importēt datus', importPaste: 'Ielīmē iepriekš eksportēto JSON vai izvēlies failu:',
  importFile: 'Izvēlies failu', importRun: 'Aizstāt datus', importErr: 'Neizdevās nolasīt datus.', importOk: 'Dati importēti',
  resetBtn: 'Dzēst visus datus', resetConfirm: 'Tiešām dzēst visu?', resetDone: 'Visi dati dzēsti',
  setInstall: 'Pievienot sākumekrānam', installHow: 'iPhone: atver šo lapu Safari → pieskaries Share (kvadrāts ar bultiņu uz augšu) → „Add to Home Screen”.',
  setAbout: 'Par lietotni', aboutText: 'Vietēja, bezmaksas dienasgrāmata — darbojas bez interneta, un dati nepamet tavu telefonu. Veido ierakstus un sargā tos ar regulāru eksportu.',

  /* group texts: feeding tips */
  g_d0_feed: 'Pirmajās dienās mazulim pietiek ar nelielu daudzumu — kuņģītis ir ļoti mazs. Baro bieži, pēc pieprasījuma, arī naktī. Jaundzimušo pamošana barošanai ik pēc 2–3 stundām pirmajās 2–3 nedēļās ir normāla.',
  g_w1_feed: 'Bieža barošana palīdz atgūt dzimšanas svaru (parasti ap 2. nedēļu). Zīdaiņiem — pēc pieprasījuma, vismaz 8–12 reizes 24 stundās.',
  g_w24_feed: 'Augšanas spurts bieži ir ap 2.–3. nedēļu — bērns var prasīt biežāk. Ja baro ar pudelīti, ievēro mazuļa izsalkuma un sāta pazīmes, nevis tikai tabulu.',
  g_m12_feed: 'Zīdīšana: pēc pieprasījuma, ap 7–9 reizēm 24 stundās. Pudelīte: ap 120–150 ml vienā reizē. Nedod medu līdz 1 gada vecumam.',
  g_m24_feed: 'Mazulis pamazām izveido savu ritmu. Ja baro ar pudelīti, kopējais daudzums ir ~150 ml uz kg svara dienā (parasti 120–180 ml/kg).',
  g_m46_feed: 'Gatavības pazīmes piebarojumam: pats sēž ar atbalstu, notur galvu, interesējas par ēdienu. Sāc ap 6 mēnešiem (ne agrāk kā 4 mēnešu vecumā) ar vienu ēdienreizi dienā.',
  g_m69_feed: 'Piedāvā dažādus dārzeņus, augļus, putras un dzelzs bagātus produktus. Piens (krūts vai maisījums) joprojām ir galvenā barība līdz 1 gada vecumam — ap 500–700 ml dienā.',
  g_m912_feed: '3–4 ēdienreizes un 1–2 uzkodas dienā. Dod ūdeni no krūzītes ēdienreižu laikā. Izvairies no pievienotā cukura un sāls.',
  g_y12_feed: 'Pāriet uz ģimenes ēdienu — mīkstu un sasmalcinātu. Piena produkti ap 350–500 ml dienā. Medus atļauts pēc 1 gada vecuma.',
  g_y2p_feed: '3 ēdienreizes un 2 uzkodas dienā, kopā ar ģimeni. Piena produkti ap 300–450 ml dienā.',
  /* sleeping tips */
  g_d0_tip: 'Jaundzimušais neguļ visu nakti — mostas ik pēc 2–3 stundām, lai paēstu. Miegu un barošanu vēl nesaista ar stingru grafiku.',
  g_w1_tip: 'Bērns vēl nesajauc dienu un nakti — tas veidojas ap 4–8 nedēļām. Dienā turi gaišu un aktīvu vidi, naktī — klusu un blāvu gaismu.',
  g_w24_tip: 'Sāc veidot vakara rituālu: vanna, barošana, klusa šūpošana. Nomoda logs 45–60 min — nepārstimulē pirms miega.',
  g_m12_tip: 'Mazulis mostas biežāk, ja ir pārguris. Pievērs uzmanību pirmajām noguruma pazīmēm: skatiena novēršana, žāvāšanās, raudulīgums.',
  g_m24_tip: 'Dienas miegs kļūst regulārāks (3–4 reizes). Sāk parādīties garāki nakts miega posmi.',
  g_m46_tip: 'Vairums bērnu šajā vecumā guļ 3 reizes dienā. 4 mēnešu miega regresija ir izplatīta — tā nav nekas neparasts.',
  g_m69_tip: 'Miega regresijas bieži saistās ar jaunām prasmēm (apgriešanās, rāpošana, sēdēšana). Turi vienu un to pašu vakara rituālu.',
  g_m912_tip: 'Mērķis — 2 miegi dienā un vairākas stundas nepārtraukta nakts miega. Izvairies no ekrāniem vismaz 1 stundu pirms miega.',
  g_y12_tip: 'Pāreja uz vienu dienas miegu parasti notiek 12–18 mēnešu vecumā. Nakts miegs 10–12 stundas ir izplatīts.',
  g_y2p_tip: 'Regulārs gulētiešanas laiks un rituāls palīdz izvairīties no pretestības pirms miega.',
  /* naps */
  g_naps_new: 'Ļoti bieži īsi miegi — 4–6+ reizes dienā', g_naps_3_5: '3–5 īsi miegi dienā', g_naps_3_4: '3–4 miegi dienā', g_naps_3: '3 (dažreiz 2) miegi dienā',
  g_naps_2_3: '2–3 miegi dienā', g_naps_2: '2 miegi dienā', g_naps_1_2: '1–2 miegi dienā', g_naps_1: '1 pusdienas miegs',
  /* safe sleep */
  safe1: 'Guļ uz muguras katru miegu — dienā un naktī.', safe2: 'Ciets, līdzens matracis; bez spilvena, segas un mīkstām rotaļlietām.',
  safe3: 'Bez galvas aizsargiem un buferiem gultiņā.', safe4: 'Pirmos 6 mēnešus — tajā pašā istabā kā vecāki, savā gultiņā.',
  safe5: 'Istabā, kur guļ bērns, nesmēķē un nelieto e-cigaretes.',
  /* when to call */
  call1: 'Mazāk nekā 6 slapjās autiņbiksītes 24 stundās jaundzimušajam (pēc 5. dienas).', call2: 'Mazulis ir grūti pamodināms, ļengans vai dīvaini mierīgs.',
  call3: 'Spēcīga strūklas vēmīšana vai atkārtota vēmīšana.', call4: 'Temperatūra 38 °C vai augstāka bērnam līdz 3 mēnešu vecumam — sazinies ar ārstu nekavējoties.',
  call5: 'Asinis vai tumši zaļa krāsa izkārnījumos.', call6: 'Svars nepieaug vai bērns zaudē svaru.',
  call7: 'Dzelte pastiprinās vai parādās pēc 2 nedēļu vecuma.', call8: 'Neierasta, ilgstoša raudāšana, ko nevar nomierināt.'
},
en: {
  appName: 'Mazulis', tagline: 'Sleep & feeding diary',
  tabToday: 'Today', tabHistory: 'History', tabGuide: 'Guide', tabSettings: 'Settings',
  close: 'Close', save: 'Save', cancel: 'Cancel', delete: 'Delete', deleteConfirm: 'Really delete?',
  saved: 'Saved', deleted: 'Entry deleted', running: 'now', today: 'Today', yesterday: 'Yesterday',
  ago: '{d} ago', agoC: '{d} ago', runningC: 'now', optional: 'optional', langLbl: 'Language', time: 'Time', kind: 'Type', amount: 'Amount',
  startLbl: 'Start', endLbl: 'End', sideLbl: 'Side', stillRunning: 'This entry is still running — an end time is added when you stop it.',
  errTime: 'Check the times', errAmount: 'Enter an amount', errWeight: 'Check the weight', errWhat: 'Enter what baby ate.',

  obTitle: 'Welcome!', obSub: 'A simple baby sleep, feeding and diaper diary with age-based guidance.',
  obName: "Baby's name", obNamePh: 'e.g., Oliver', obBirth: 'Date of birth', obWeight: 'Weight now, kg', obWeightPh: 'e.g., 3.6',
  obPrivacy: 'All data stays on this device only — nothing is sent to the internet.',
  obStart: 'Get started', obErrBirth: 'Please enter the date of birth.', obErrRange: 'Please check the date of birth.',

  sleeping: 'Sleeping for', awake: 'Awake for', since: 'since {t}', wokeAt: 'Woke at {t}', noSleepYet: 'No sleep recorded yet',
  btnSleepStop: 'Woke up', btnSleepStart: 'Fell asleep', sleepStarted: 'Sleep started', sleepSaved: 'Sleep: {d}',
  lastFeedAgo: 'Last fed {d} ago', noFeed: 'No feeds yet', breastRunning: 'Feeding now',
  nextFeed: 'Next feed ~ {t} · in {d}', nextFeedOverdue: 'Feed likely due · probably hungry',
  quickBreast: 'Breast', quickBottle: 'Bottle', quickDiaper: 'Diaper', quickMeal: 'Meal', noneYet: 'none yet',
  tileSleep: 'Sleep', tileFeed: 'Feeding', tileDiapers: 'Diapers',
  sleepSub: 'target {r} h · 24 h: {d}', feedTarget: 'target {n}× · ~{ml} ml', feedTargetNoMl: 'target {n}×', diaperSub: 'wet {w} · poo {d}',
  logTitle: 'Log', logEmpty: 'No entries yet. Tap the buttons above when baby falls asleep, feeds or gets changed.',
  hintInstall: 'Add “Mazulis” to your Home Screen: Safari → Share → Add to Home Screen.', hintGotIt: 'Got it',

  evSleep: 'Sleep', evBreast: 'Breast', evBottle: 'Bottle', evMeal: 'Meal', evDiaper: 'Diaper',
  sideL: 'Left', sideR: 'Right', sideLR: 'Both', kindMilk: 'Breast milk', kindFormula: 'Formula',
  diaWet: 'Pee', diaDirty: 'Poo', diaBoth: 'Pee + poo',

  breastTitle: 'Breastfeeding', startLeft: 'Start left', startRight: 'Start right', switchTo: 'Switch to {s}',
  stopSave: 'Stop & save', manualAdd: 'Add manually', breastSideNow: '{s} side',
  breastHint: 'Feed on demand — newborns usually 8–12 times in 24 hours. Switching sides keeps the total timer running.',
  breastSaved: 'Breast: {d}',
  bottleTitle: 'Bottle', recNow: 'Suggested now: {r} ml', bottleSaved: 'Bottle: {ml} ml',
  diaperTitle: 'Diaper', diaperChoose: 'What was in the diaper?', diaperSaved: 'Diaper saved',
  mealTitle: 'Meal', mealWhat: 'What did baby eat?', mealWhatPh: 'e.g., veggie purée, porridge…', mealAmt: 'Amount', mealAmtPh: 'e.g., 80 g',
  mealHintEarly: 'Solids are usually started around 6 months (not before 4 months). Before that, milk is the main food — ask your paediatrician.',
  mealHintSoon: 'Until 6 months milk is the main food. Signs of readiness: sits with support, holds head steady, interested in food.',
  mealHintReady: 'At this age {r} meals a day are suggested (plus snacks).', mealSaved: 'Meal saved',

  histTitle: 'History', chartSleep: 'Sleep by day', chartMilk: 'Bottled milk', chartFeeds: 'Feeds per day',
  target: 'target {r}', chartTipToday: 'so far today', showMore: 'Show more', noData: 'No data yet',
  histEmpty: 'Your entries and a 7-day summary will appear here.', sumSleep: 'Sleep {d}', sumMilk: 'Milk {ml} ml',
  sumFeeds: 'Feeds {n}×', sumDia: 'Diapers {n}', sumMeals: 'Meals {n}', weekNoData: 'No data for this chart yet.',

  guideTitle: 'Guide', cardFeed: 'Feeding', cardSleep: 'Sleep', cardDiaper: 'Diapers', cardGrowth: 'Weight & growth',
  cardSafe: 'Safe sleep', cardCall: 'When to call a doctor', stBreast: 'If breastfeeding', stBottle: 'If bottle-feeding', per24h: 'feeds / 24 h', per24hH: 'hours / 24 h', mlPerFeed: 'ml per feed',
  rowBottleFeeds: 'Bottle feeds', rowPerFeed: 'Per feed', rowTotal: 'Total in 24 h', rowSolids: 'Solid food', solidsSoon: 'Start around 6 months — 1 meal a day to begin with.',
  mealsPerDay: '{r} meals a day', usuallyAbout: 'usually ~ {v} ml', calcNote: 'Calculation: 120–180 ml × {kg} (usually 150 ml/kg a day).',
  calcNoteAge: 'Milk (breast or formula) about 500–700 ml a day at 6–12 months.', calcNoteEarly: 'In the first weeks the amount per feed is only a guide — babies regulate how much they take.',
  noWeight: 'Add a weight to calculate the total for 24 hours.', addWeight: 'Add weight',
  rowWake: 'Wake window', betweenNaps: 'before the next sleep', rowNaps: 'Daytime sleep', rowNights: 'Night wakings', rowWet: 'Wet diapers / 24 h', rowDirty: 'Poo',
  rowLatest: 'Latest weight', rowGain: 'Typical gain', rowYourGain: 'Your average gain', gainWeek: '{r} g a week',
  gainD0: 'In the first week weight usually dips slightly and returns to birth weight by about week 2.',
  gainNote: 'Babies grow in bursts — judge the trend over several weeks, not a single measurement.',
  dirty_d0: 'After day 5 — about 3–4+ times a day, often after each feed.',
  dirty_bf: 'After about 6 weeks, breastfed babies may poo daily or every few days — that’s normal. Bottle-fed babies usually poo once a day or more.',
  dirty_solids: 'Depends on the food. If poo is very hard or baby strains painfully — ask your doctor.',
  emergency: 'In an emergency in Latvia call 113.',
  disclaimer: 'This information is general and does not replace advice from your paediatrician, midwife or other health professional. If you are worried about your baby, contact your doctor.',

  setTitle: 'Settings', setBaby: 'Baby', setName: 'Name', setBirth: 'Date of birth', setWeight: 'Weight', setWeightDate: 'Date',
  setWeightKg: 'Weight, kg', setWeightAdd: 'Add weight', weightSaved: 'Weight saved', weightsEmpty: 'No weight entries yet.',
  setLang: 'Language', setTheme: 'Appearance', themeAuto: 'Auto', themeLight: 'Light', themeDark: 'Dark',
  setData: 'Data', exportBtn: 'Export data (JSON)', importBtn: 'Import data', importPaste: 'Paste previously exported JSON or choose a file:',
  importFile: 'Choose file', importRun: 'Replace data', importErr: 'Could not read the data.', importOk: 'Data imported',
  resetBtn: 'Erase all data', resetConfirm: 'Really erase everything?', resetDone: 'All data erased',
  setInstall: 'Add to Home Screen', installHow: 'On iPhone: open this page in Safari → tap Share (square with an arrow up) → “Add to Home Screen”.',
  setAbout: 'About', aboutText: 'A local, free diary — works offline and data never leaves your phone. Export regularly to keep a backup.',

  g_d0_feed: "In the first days a tiny amount is enough — a newborn's tummy is very small. Feed often, on demand, including at night. Waking a newborn to feed every 2–3 hours in the first 2–3 weeks is normal.",
  g_w1_feed: 'Frequent feeding helps regain birth weight (usually by around week 2). Breastfed babies feed on demand, at least 8–12 times in 24 hours.',
  g_w24_feed: 'A growth spurt often comes around weeks 2–3 — baby may want to feed more often. If bottle-feeding, follow hunger and fullness cues rather than the table alone.',
  g_m12_feed: 'Breastfeeding: on demand, about 7–9 times in 24 hours. Bottle: about 120–150 ml per feed. No honey before 1 year.',
  g_m24_feed: 'Baby is settling into a rhythm. If bottle-feeding, the total is about 150 ml per kg of weight per day (usually 120–180 ml/kg).',
  g_m46_feed: 'Signs of readiness for solids: sits with support, holds head steady, is interested in food. Start around 6 months (not before 4 months) with one meal a day.',
  g_m69_feed: 'Offer a variety of vegetables, fruit, porridges and iron-rich foods. Milk (breast or formula) is still the main food until 1 year — about 500–700 ml a day.',
  g_m912_feed: '3–4 meals and 1–2 snacks a day. Offer water from a cup with meals. Avoid added sugar and salt.',
  g_y12_feed: 'Move to family food — soft and chopped. Dairy about 350–500 ml a day. Honey is fine after the first birthday.',
  g_y2p_feed: '3 meals and 2 snacks a day, together with the family. Dairy about 300–450 ml a day.',
  g_d0_tip: "Newborns don't sleep through the night — they wake every 2–3 hours to feed. Sleep and feeding aren't on a strict schedule yet.",
  g_w1_tip: 'Day and night are still mixed up — that usually settles around 4–8 weeks. Keep days bright and active, nights quiet and dim.',
  g_w24_tip: 'Start a simple bedtime routine: bath, feed, quiet rocking. The wake window is 45–60 minutes — avoid overstimulation before sleep.',
  g_m12_tip: 'Baby wakes more often when overtired. Watch for early tired signs: looking away, yawning, fussiness.',
  g_m24_tip: 'Daytime sleep becomes more regular (3–4 naps). Longer stretches of night sleep start to appear.',
  g_m46_tip: 'Most babies this age nap 3 times a day. The 4-month sleep regression is common — nothing unusual.',
  g_m69_tip: 'Sleep regressions often come with new skills (rolling, crawling, sitting). Keep the same bedtime routine.',
  g_m912_tip: 'Aim for 2 naps a day and several hours of unbroken night sleep. Avoid screens for at least 1 hour before sleep.',
  g_y12_tip: 'The move to one nap usually happens between 12 and 18 months. 10–12 hours of night sleep is common.',
  g_y2p_tip: 'A regular bedtime and routine help avoid resistance at bedtime.',
  g_naps_new: 'Very frequent short sleeps — 4–6+ times a day', g_naps_3_5: '3–5 short naps a day', g_naps_3_4: '3–4 naps a day', g_naps_3: '3 (sometimes 2) naps a day',
  g_naps_2_3: '2–3 naps a day', g_naps_2: '2 naps a day', g_naps_1_2: '1–2 naps a day', g_naps_1: '1 afternoon nap',
  safe1: 'Back to sleep for every sleep — day and night.', safe2: 'Firm, flat mattress; no pillow, loose blanket or soft toys.',
  safe3: 'No head protectors or cot bumpers.', safe4: 'For the first 6 months — in the same room as you, in their own cot.',
  safe5: 'No smoking or vaping in the room where baby sleeps.',
  call1: 'Fewer than 6 wet diapers in 24 hours in a newborn (after day 5).', call2: 'Baby is hard to wake, floppy or unusually quiet.',
  call3: 'Forceful projectile vomiting or repeated vomiting.', call4: 'Temperature of 38 °C or higher in a baby under 3 months — contact a doctor straight away.',
  call5: 'Blood or dark green colour in the stool.', call6: 'Weight is not increasing, or baby is losing weight.',
  call7: 'Jaundice gets stronger or appears after 2 weeks of age.', call8: 'Unusual, long-lasting crying that you can’t soothe.'
}
};

let LANG = 'lv';
const AUTO_LANG = (navigator.language || '').toLowerCase().startsWith('lv') ? 'lv' : 'en';
function resolveLang(){ LANG = S.lang || AUTO_LANG; }
function LOCALE(){ return LANG === 'lv' ? 'lv-LV' : 'en-GB'; }
function t(k, vars){
  let s = (STR[LANG] && STR[LANG][k]) ?? STR.en[k] ?? k;
  if (vars) for (const a in vars) s = s.split('{' + a + '}').join(vars[a]);
  return s;
}
function lvPl(n, one, many){ return (n % 10 === 1 && n % 100 !== 11) ? one : many; }

/* ------------------------------------------------------------------ state */
function defaultState(){
  return { v: 1, lang: null, theme: 'auto', baby: { name: '', birthDate: null }, weights: [], events: [], hintDismissed: false };
}
function normalize(o){
  const s = defaultState();
  if (!o || typeof o !== 'object') return s;
  s.lang = o.lang === 'lv' || o.lang === 'en' ? o.lang : null;
  s.theme = ['auto', 'light', 'dark'].includes(o.theme) ? o.theme : 'auto';
  s.baby = { name: String(o.baby?.name || ''), birthDate: typeof o.baby?.birthDate === 'string' ? o.baby.birthDate : null };
  s.weights = Array.isArray(o.weights) ? o.weights.filter(w => w && typeof w.t === 'number' && typeof w.g === 'number') : [];
  s.events = Array.isArray(o.events) ? o.events.filter(e => e && typeof e === 'object' && e.type) : [];
  s.hintDismissed = !!o.hintDismissed;
  return s;
}
function load(){
  try { const raw = localStorage.getItem(KEY); return raw ? normalize(JSON.parse(raw)) : defaultState(); }
  catch (e) { return defaultState(); }
}
let S = load();
function save(){ try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { /* private mode / quota */ } }

/* ------------------------------------------------------------------ dates & formats */
function dkey(ts){ const d = new Date(ts); return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`; }
function parseDkey(k){ const [y, m, d] = k.split('-').map(Number); return new Date(y, m - 1, d).getTime(); }
function dayBounds(k){ const [y, m, d] = k.split('-').map(Number); return [new Date(y, m - 1, d).getTime(), new Date(y, m - 1, d + 1).getTime()]; }
function dayKeyOffset(k, off){ const [y, m, d] = k.split('-').map(Number); const dt = new Date(y, m - 1, d + off); return `${dt.getFullYear()}-${pad(dt.getMonth() + 1)}-${pad(dt.getDate())}`; }
function last7Days(){ const today = dkey(now()); const out = []; for (let i = 6; i >= 0; i--) out.push(dayKeyOffset(today, -i)); return out; }
let _dtf = {};
function dtf(opts){ const key = LOCALE() + JSON.stringify(opts); return _dtf[key] || (_dtf[key] = new Intl.DateTimeFormat(LOCALE(), opts)); }
function fmtTime(ts){ return dtf({ hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).format(ts); }
function toLocalInput(ts){ const d = new Date(ts); return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`; }
function fromLocalInput(v){ if (!v) return null; const ts = new Date(v).getTime(); return isNaN(ts) ? null : ts; }
function fmtDur(ms){
  ms = Math.max(0, ms);
  const totalMin = Math.floor(ms / MIN), h = Math.floor(totalMin / 60), m = totalMin % 60;
  if (LANG === 'lv') return h ? `${h} h ${m} min` : `${m} min`;
  return h ? `${h}h ${m}m` : `${m}m`;
}
function fmtDurC(ms){
  ms = Math.max(0, ms);
  const totalMin = Math.floor(ms / MIN), h = Math.floor(totalMin / 60), m = totalMin % 60;
  return h ? `${h}h ${m}m` : `${m}m`;
}
function fmtKg(g){ const s = (g / 1000).toFixed(2); return (LANG === 'lv' ? s.replace('.', ',') : s) + ' kg'; }
function fmtNum(v, dec){ const s = dec ? v.toFixed(dec) : String(Math.round(v)); return LANG === 'lv' ? s.replace('.', ',') : s; }
function ageDaysAt(ts){ if (!S.baby.birthDate) return 0; return Math.round((parseDkey(dkey(ts)) - parseDkey(S.baby.birthDate)) / DAY); }
function monthsDays(birthKey, todayKey){
  const [by, bm, bd] = birthKey.split('-').map(Number), [ty, tm, td] = todayKey.split('-').map(Number);
  let months = (ty - by) * 12 + (tm - bm); if (td < bd) months--;
  if (months < 0) months = 0;
  const dim = new Date(by, bm - 1 + months + 1, 0).getDate();
  const anchor = Date.UTC(by, bm - 1 + months, Math.min(bd, dim));
  const days = Math.round((Date.UTC(ty, tm - 1, td) - anchor) / DAY);
  return { months, days: Math.max(0, days) };
}
function ageText(){
  if (!S.baby.birthDate) return '';
  const d = ageDaysAt(now()); if (d < 0) return '';
  if (d < 14) return LANG === 'lv' ? `${d} ${lvPl(d, 'diena', 'dienas')}` : `${d} day${d === 1 ? '' : 's'}`;
  if (d < 60){
    const w = Math.floor(d / 7), r = d % 7;
    if (LANG === 'lv'){ let s = `${w} ${lvPl(w, 'nedēļa', 'nedēļas')}`; if (r) s += ` ${r} ${lvPl(r, 'diena', 'dienas')}`; return s; }
    return `${w} week${w === 1 ? '' : 's'}${r ? ` ${r} day${r === 1 ? '' : 's'}` : ''}`;
  }
  const { months, days } = monthsDays(S.baby.birthDate, dkey(now()));
  if (LANG === 'lv'){ let s = `${months} ${lvPl(months, 'mēnesis', 'mēneši')}`; if (days) s += ` ${days} ${lvPl(days, 'diena', 'dienas')}`; return s; }
  return `${months} month${months === 1 ? '' : 's'}${days ? ` ${days} day${days === 1 ? '' : 's'}` : ''}`;
}

/* ------------------------------------------------------------------ age-based guidance data */
const GROUPS = [
  { id: 'd0',   min: 0,    max: 6,     bottle: [30, 60],   feeds: [6, 8], breast: [8, 12], sleep: [14, 17], wet: [6, 8], wake: ['45–60 min', '45–60 min'],   gain: null,      milkDay: null,      solids: null, nights: [2, 4], napsKey: 'g_naps_new', wb: false },
  { id: 'w1',   min: 7,    max: 13,    bottle: [60, 90],   feeds: [6, 8], breast: [8, 12], sleep: [14, 17], wet: [6, 8], wake: ['45–60 min', '45–60 min'],   gain: [150, 230], milkDay: null,      solids: null, nights: [2, 4], napsKey: 'g_naps_new', wb: false },
  { id: 'w24',  min: 14,   max: 27,    bottle: [90, 120],  feeds: [6, 8], breast: [8, 12], sleep: [14, 17], wet: [6, 8], wake: ['45–60 min', '45–60 min'],   gain: [150, 230], milkDay: null,      solids: null, nights: [2, 4], napsKey: 'g_naps_new', wb: true },
  { id: 'm12',  min: 28,   max: 60,    bottle: [120, 150], feeds: [5, 6], breast: [7, 9],  sleep: [14, 17], wet: [5, 6], wake: ['60–90 min', '60–90 min'],   gain: [150, 230], milkDay: null,      solids: null, nights: [2, 4], napsKey: 'g_naps_3_5', wb: true },
  { id: 'm24',  min: 61,   max: 119,   bottle: [150, 180], feeds: [5, 6], breast: [6, 8],  sleep: [14, 17], wet: [5, 6], wake: ['1–2,5 h', '1–2.5 h'],     gain: [100, 170], milkDay: null,      solids: null, nights: [1, 3], napsKey: 'g_naps_3_4', wb: true },
  { id: 'm46',  min: 120,  max: 180,   bottle: [180, 210], feeds: [4, 5], breast: [5, 7],  sleep: [12, 16], wet: [5, 6], wake: ['2–3 h', '2–3 h'],         gain: [85, 140],  milkDay: null,      solids: null, nights: [1, 3], napsKey: 'g_naps_3',   wb: true },
  { id: 'm69',  min: 181,  max: 273,   bottle: [150, 210], feeds: [4, 5], breast: [4, 6],  sleep: [12, 16], wet: [4, 6], wake: ['2,5–3,5 h', '2.5–3.5 h'], gain: [60, 110],  milkDay: [500, 700], solids: [2, 3], nights: [1, 2], napsKey: 'g_naps_2_3', wb: false },
  { id: 'm912', min: 274,  max: 365,   bottle: [150, 210], feeds: [3, 4], breast: [3, 5],  sleep: [12, 16], wet: [4, 6], wake: ['3–4 h', '3–4 h'],         gain: [60, 110],  milkDay: [500, 700], solids: [3, 4], nights: [0, 2], napsKey: 'g_naps_2',   wb: false },
  { id: 'y12',  min: 366,  max: 730,   bottle: [120, 200], feeds: [2, 3], breast: [3, 4],  sleep: [11, 14], wet: [4, 6], wake: ['4–6 h', '4–6 h'],         gain: [40, 85],   milkDay: [350, 500], solids: [3, 4], nights: [0, 2], napsKey: 'g_naps_1_2', wb: false },
  { id: 'y2p',  min: 731,  max: 99999, bottle: [120, 200], feeds: [2, 3], breast: [2, 3],  sleep: [10, 13], wet: [4, 6], wake: ['5–6 h', '5–6 h'],         gain: [30, 60],   milkDay: [300, 450], solids: [3, 4], nights: [0, 1], napsKey: 'g_naps_1',   wb: false }
];
function groupFor(ageDays){ if (ageDays < 0) return GROUPS[0]; return GROUPS.find(g => ageDays >= g.min && ageDays <= g.max) || GROUPS[GROUPS.length - 1]; }
function weightAt(ts){
  const ws = S.weights.slice().sort((a, b) => a.t - b.t);
  if (!ws.length) return null;
  const end = dayBounds(dkey(ts))[1];
  let w = null; for (const x of ws){ if (x.t < end) w = x; }
  return (w || ws[0]).g;
}
function getRecs(ts){
  const age = ageDaysAt(ts), g = groupFor(age), wg = weightAt(ts);
  let mlDay = null, mlTyp = null, basis = null;
  if (g.wb && wg){
    const kg = wg / 1000;
    mlDay = [round10(120 * kg), Math.min(960, round10(180 * kg))];
    mlTyp = round10(150 * kg); basis = 'weight';
  } else if (g.milkDay){
    mlDay = g.milkDay.slice(); mlTyp = Math.round((g.milkDay[0] + g.milkDay[1]) / 2 / 10) * 10; basis = 'age';
  }
  return { age, g, wg, mlDay, mlTyp, basis, wake: g.wake[LANG === 'lv' ? 0 : 1] };
}

/* ------------------------------------------------------------------ computations */
function evAnchor(ev){ return (ev.type === 'sleep' || ev.type === 'breast') ? ev.start : ev.t; }
function runningOf(type){ return S.events.find(e => e.type === type && e.end == null) || null; }
function sortedEvents(){ return S.events.slice().sort((a, b) => evAnchor(b) - evAnchor(a)); }
function feedsAll(){
  return S.events.filter(e => e.type === 'breast' || e.type === 'bottle')
    .map(e => e.type === 'breast' ? e.start : e.t).sort((a, b) => a - b);
}
function lastOfType(type){
  let best = null;
  for (const e of S.events){
    if (e.type !== type) continue;
    const ts = type === 'bottle' || type === 'meal' || type === 'diaper' ? e.t : (e.end ?? now());
    if (best == null || ts > best) best = ts;
  }
  return best;
}
function dayStats(key){
  const [a, b] = dayBounds(key), n = now();
  const st = { sleepMs: 0, ml: 0, bottleN: 0, breastN: 0, breastMs: 0, feedN: 0, mealN: 0, wet: 0, dirty: 0, diaN: 0 };
  for (const ev of S.events){
    if (ev.type === 'sleep'){
      const s = ev.start, e = ev.end ?? n, o = Math.min(e, b) - Math.max(s, a);
      if (o > 0) st.sleepMs += o;
    } else if (ev.type === 'breast'){
      if (ev.start >= a && ev.start < b){ st.breastN++; st.feedN++; st.breastMs += (ev.end ?? n) - ev.start; }
    } else if (ev.type === 'bottle'){
      if (ev.t >= a && ev.t < b){ st.bottleN++; st.feedN++; st.ml += ev.ml || 0; }
    } else if (ev.type === 'meal'){
      if (ev.t >= a && ev.t < b) st.mealN++;
    } else if (ev.type === 'diaper'){
      if (ev.t >= a && ev.t < b){ st.diaN++; if (ev.wet) st.wet++; if (ev.dirty) st.dirty++; }
    }
  }
  return st;
}
function sleepLast24(){
  const to = now(), from = to - 24 * HOUR; let ms = 0;
  for (const ev of S.events){
    if (ev.type !== 'sleep') continue;
    const s = ev.start, e = ev.end ?? to, o = Math.min(e, to) - Math.max(s, from);
    if (o > 0) ms += o;
  }
  return ms;
}
function feedPrediction(){
  const feeds = feedsAll(), n = feeds.length;
  if (!n) return { last: null, next: null, median: null };
  if (n < 2) return { last: feeds[n - 1], next: null, median: null };
  const since = now() - 72 * HOUR, gaps = [];
  for (let i = 1; i < n; i++){
    const g = feeds[i] - feeds[i - 1];
    if (feeds[i] >= since && g >= 20 * MIN && g <= 8 * HOUR) gaps.push(g);
  }
  let median = null;
  if (gaps.length >= 3){ const s = gaps.slice().sort((a, b) => a - b); median = s[Math.floor(s.length / 2)]; }
  return { last: feeds[n - 1], next: median ? feeds[n - 1] + median : null, median };
}
function nextFeedText(at){
  if (now() < at) return t('nextFeed', { t: fmtTime(at), d: fmtDur(at - now()) });
  return t('nextFeedOverdue');
}

/* ------------------------------------------------------------------ icons */
const IC = {
  moon: '<path d="M20.5 14.5A8.5 8.5 0 0 1 9.5 3.5a8.5 8.5 0 1 0 11 11Z"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2.5v2M12 19.5v2M4.6 4.6 6 6M18 18l1.4 1.4M2.5 12h2M19.5 12h2M4.6 19.4 6 18M18 6l1.4-1.4"/>',
  cal: '<rect x="3.5" y="5" width="17" height="15.5" rx="3.5"/><path d="M8 3v4M16 3v4M3.5 10h17"/>',
  clock: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>',
  book: '<path d="M2.5 5.5A2 2 0 0 1 4.5 4H10v15H5a2.5 2.5 0 0 0-2.5 2Z"/><path d="M21.5 5.5A2 2 0 0 0 19.5 4H14v15h5a2.5 2.5 0 0 1 2.5 2Z"/>',
  sliders: '<path d="M4 7h10M18 7h2M4 17h2M10 17h10"/><circle cx="16" cy="7" r="2.2"/><circle cx="8" cy="17" r="2.2"/>',
  heart: '<path d="M12 20.3S4.5 15.8 4.5 10.2A4.3 4.3 0 0 1 12 7.2a4.3 4.3 0 0 1 7.5 3c0 5.6-7.5 10.1-7.5 10.1Z"/>',
  bottle: '<path d="M10.5 2.5h3V6h-3z"/><rect x="8" y="6" width="8" height="15" rx="2.6"/><path d="M8 11h8M8 15h8"/>',
  diaper: '<path d="M5 6h14a1 1 0 0 1 1 1v3c0 5.2-3.2 9.2-8 9.2S4 15.2 4 10V7a1 1 0 0 1 1-1Z"/><path d="M9 6v3.5a3 3 0 0 0 6 0V6"/>',
  bowl: '<path d="M3.5 11.5h17a8.5 8.5 0 0 1-17 0Z"/><path d="M8.5 8.5c0-1.6 1-1.6 1-3.2M12 8.5c0-1.6 1-1.6 1-3.2M15.5 8.5c0-1.6 1-1.6 1-3.2"/>',
  x: '<path d="M6 6l12 12M18 6 6 18"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  trash: '<path d="M4 7h16M9 7V4.5h6V7M6.5 7l1 13h9l1-13M10 11v5.5M14 11v5.5"/>',
  baby: '<circle cx="12" cy="8" r="4"/><path d="M8.5 6.6h.01M15.5 6.6h.01M10.5 10c1 .8 2 .8 3 0"/><path d="M5 20c1.2-3 3.8-4.5 7-4.5s5.8 1.5 7 4.5"/>',
  scale: '<rect x="4" y="5" width="16" height="15" rx="4"/><path d="M8.5 10.5a4 4 0 0 0 7 0"/>',
  chart: '<path d="M4 20V10M10 20V4M16 20v-8M21 20H3"/>',
  info: '<circle cx="12" cy="12" r="8.5"/><path d="M12 11v5M12 7.6h.01"/>',
  alert: '<path d="M12 3.5 21.5 20h-19Z"/><path d="M12 10v4.5M12 17.2h.01"/>',
  shield: '<path d="M12 3 5 6v5.5c0 4.3 3 7.6 7 9.5 4-1.9 7-5.2 7-9.5V6Z"/>',
  down: '<path d="M12 4v11M7 10.5l5 5 5-5M5 20h14"/>',
  up: '<path d="M12 20V9M7 13.5l5-5 5 5M5 4h14"/>',
  share: '<path d="M12 15V4M8 7.5 12 3.5l4 4M6 11H5a1.5 1.5 0 0 0-1.5 1.5V19A1.5 1.5 0 0 0 5 20.5h14a1.5 1.5 0 0 0 1.5-1.5v-6.5A1.5 1.5 0 0 0 19 11h-1"/>'
};
function icon(name, cls = ''){
  return `<svg class="ic ${cls}" viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${IC[name] || ''}</svg>`;
}
const EV_META = {
  sleep: { cls: 'sleep', icon: 'moon' }, breast: { cls: 'breast', icon: 'heart' }, bottle: { cls: 'bottle', icon: 'bottle' },
  meal: { cls: 'meal', icon: 'bowl' }, diaper: { cls: 'diaper', icon: 'diaper' }
};
function sideLabel(side){ return side === 'L' ? t('sideL') : side === 'R' ? t('sideR') : t('sideLR'); }
function kindLabel(k){ return k === 'milk' ? t('kindMilk') : t('kindFormula'); }
function diaperLabel(ev){ return (ev.wet && ev.dirty) ? t('diaBoth') : ev.wet ? t('diaWet') : t('diaDirty'); }

/* ------------------------------------------------------------------ UI state */
let view = 'today';
let sheet = null;
let historyLimit = 10;
let obDraft = { name: '', birth: '', weight: '' };
let currentDay = null;
let toastTimer = null;
let sheetFresh = false;

function isStandalone(){
  return window.navigator.standalone === true || (window.matchMedia && window.matchMedia('(display-mode: standalone)').matches);
}
function toast(msg){
  const r = $('#toast-root');
  r.innerHTML = `<div class="toast${sheet ? ' top' : ''}">${esc(msg)}</div>`;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { r.innerHTML = ''; }, 2300);
}
function applyTheme(){
  const dark = S.theme === 'dark' || (S.theme === 'auto' && window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches);
  document.documentElement.dataset.theme = dark ? 'dark' : 'light';
  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) meta.setAttribute('content', dark ? '#141118' : '#FAF3EC');
}

/* ------------------------------------------------------------------ components */
function eventRow(ev){
  const m = EV_META[ev.type] || EV_META.sleep;
  const timed = ev.type === 'sleep' || ev.type === 'breast';
  const running = timed && ev.end == null;
  const end = ev.end ?? now();
  let title = '', sub = '', val = '';
  if (ev.type === 'sleep'){
    title = t('evSleep');
    sub = `${fmtTime(ev.start)} – ${running ? t('running') : fmtTime(ev.end)}`;
    val = running ? `<span class="row-v live" data-live-since="${ev.start}"></span>` : `<span class="row-v">${fmtDur(end - ev.start)}</span>`;
  } else if (ev.type === 'breast'){
    const sd = (ev.segs && ev.segs.length) ? ev.segs[ev.segs.length - 1].side : ev.side;
    title = `${t('evBreast')}${sd ? ' · ' + sideLabel(sd) : ''}`;
    sub = `${fmtTime(ev.start)} – ${running ? t('running') : fmtTime(ev.end)}`;
    val = running ? `<span class="row-v live" data-live-since="${ev.start}"></span>` : `<span class="row-v">${fmtDur(end - ev.start)}</span>`;
  } else if (ev.type === 'bottle'){
    title = `${t('evBottle')} · ${kindLabel(ev.bkind)}`;
    sub = fmtTime(ev.t);
    val = `<span class="row-v">${ev.ml} ml</span>`;
  } else if (ev.type === 'meal'){
    title = t('evMeal');
    sub = `${fmtTime(ev.t)}${ev.food ? ' · ' + esc(ev.food) : ''}${ev.amt ? ' · ' + esc(ev.amt) : ''}`;
  } else {
    title = t('evDiaper');
    sub = `${fmtTime(ev.t)} · ${diaperLabel(ev)}`;
  }
  return `<button class="row" data-act="edit" data-id="${ev.id}">
    <span class="row-ico ${m.cls}">${icon(m.icon)}</span>
    <span class="row-main"><span class="row-t">${title}</span><span class="row-s">${sub}</span></span>
    ${val}
  </button>`;
}

function niceMax(v){
  if (v <= 0) return 1;
  const p = Math.pow(10, Math.floor(Math.log10(v))), n = v / p;
  const m = n <= 1 ? 1 : n <= 2 ? 2 : n <= 2.5 ? 2.5 : n <= 5 ? 5 : 10;
  return m * p;
}
function barPath(x, y, w, h, r){
  if (h <= 0) return '';
  r = Math.min(r, w / 2, h);
  return `M${x} ${y + h}V${y + r}Q${x} ${y} ${x + r} ${y}H${x + w - r}Q${x + w} ${y} ${x + w} ${y + r}V${y + h}Z`;
}
function axisNum(n){ const r = Math.round(n * 10) / 10; return String(r).replace('.', LANG === 'lv' ? ',' : '.'); }
function chartCard(o){
  // o: {title, unit, values[7], target[lo,hi]|null, valLabel(v), tip(i), xlabels[7], aria}
  const W = 340, H = 176, L = 30, R = 10, T = 26, B = 26, pw = W - L - R, ph = H - T - B;
  const vals = o.values;
  const maxV = Math.max(...vals, o.target ? o.target[1] : 0, 0);
  if (maxV <= 0) return '';
  const yMax = niceMax(maxV * 1.12);
  const y = v => T + ph - (v / yMax) * ph;
  const slot = pw / 7, bw = Math.min(26, slot * 0.5);
  const parts = [];
  for (const tv of [0, yMax / 2, yMax]){
    const yy = y(tv);
    parts.push(`<line class="grid" x1="${L}" y1="${yy}" x2="${W - R}" y2="${yy}"/>`);
    parts.push(`<text class="tick" x="${L - 6}" y="${yy + 3}" text-anchor="end">${axisNum(tv)}</text>`);
  }
  if (o.target){
    const yT = y(o.target[1]), yB = y(o.target[0]);
    parts.push(`<rect class="band" x="${L}" y="${yT}" width="${pw}" height="${Math.max(0, yB - yT)}" rx="7"/>`);
    const ly = (yB - yT) >= 15 ? yT + 11 : yT - 3;
    parts.push(`<text class="bandlab" x="${W - R - 5}" y="${ly}" text-anchor="end">${esc(t('target', { r: `${o.target[0]}–${o.target[1]} ${o.unit}` }))}</text>`);
  }
  vals.forEach((v, i) => {
    const x = L + slot * i + (slot - bw) / 2;
    if (v > 0){
      parts.push(`<path class="bar" d="${barPath(x, y(v), bw, (v / yMax) * ph, 4)}"/>`);
      parts.push(`<text class="val" x="${x + bw / 2}" y="${y(v) - 5}" text-anchor="middle">${esc(o.valLabel(v))}</text>`);
    }
    parts.push(`<text class="xlab ${i === 6 ? 'today' : ''}" x="${x + bw / 2}" y="${H - 8}" text-anchor="middle">${esc(o.xlabels[i])}</text>`);
  });
  vals.forEach((v, i) => {
    const cx = L + slot * i + slot / 2;
    parts.push(`<rect class="chart-hit" x="${L + slot * i}" y="${T - 10}" width="${slot}" height="${ph + 18}" data-tip="${esc(o.tip(i))}" data-left="${Math.round((cx / W) * 100)}"/>`);
  });
  return `<div class="chart"><h3>${esc(o.title)}<small></small></h3>
    <svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(o.aria || o.title)}">${parts.join('')}</svg>
    <div class="chart-tip" hidden></div></div>`;
}
function showTip(hit){
  const wrap = hit.closest('.chart'); if (!wrap) return;
  const tip = wrap.querySelector('.chart-tip'); if (!tip) return;
  $$('.chart-tip').forEach(x => { if (x !== tip) x.hidden = true; });
  tip.textContent = hit.dataset.tip;
  tip.style.left = clamp(+hit.dataset.left, 16, 84) + '%';
  tip.hidden = false;
}

/* ------------------------------------------------------------------ views */
function tabbarHTML(){
  const tab = (id, ic, label) => `<button data-act="tab" data-tab="${id}" class="${view === id ? 'on' : ''}" aria-current="${view === id ? 'page' : 'false'}">${icon(ic)}<span>${label}</span></button>`;
  return `<nav class="tabbar" aria-label="Navigation">${tab('today', 'cal', t('tabToday'))}${tab('history', 'clock', t('tabHistory'))}${tab('guide', 'book', t('tabGuide'))}${tab('settings', 'sliders', t('tabSettings'))}</nav>`;
}

function todayHTML(){
  const n = now(), todayK = dkey(n), rec = getRecs(n), g = rec.g;
  const sleepEv = runningOf('sleep'), breastEv = runningOf('breast');
  const lastSleepEnd = lastOfType('sleep');
  const pred = feedPrediction();
  const st = dayStats(todayK), sleep24 = sleepLast24();
  const [dayA, dayB] = dayBounds(todayK);
  const todayEvents = sortedEvents().filter(ev => { const a = evAnchor(ev); return a >= dayA && a < dayB; });

  /* hero */
  const heroSub = [];
  let heroK, heroTimer, heroIco;
  if (sleepEv){
    heroIco = 'moon'; heroK = t('sleeping');
    heroTimer = `<div class="hero-t" data-live-since="${sleepEv.start}">${fmtDur(n - sleepEv.start)}</div>`;
    heroSub.push(`<span>${t('since', { t: fmtTime(sleepEv.start) })}</span>`);
  } else {
    heroIco = 'sun'; heroK = t('awake');
    const recent = lastSleepEnd != null && (n - lastSleepEnd) < 24 * HOUR;
    heroTimer = recent ? `<div class="hero-t" data-live-since="${lastSleepEnd}">${fmtDur(n - lastSleepEnd)}</div>` : `<div class="hero-t">—</div>`;
    heroSub.push(recent ? `<span>${t('wokeAt', { t: fmtTime(lastSleepEnd) })}</span>` : `<span>${t('noSleepYet')}</span>`);
  }
  if (breastEv){
    heroSub.push(`<span>${t('breastRunning')} · <span data-live-since="${breastEv.start}">${fmtDur(n - breastEv.start)}</span></span>`);
  } else if (pred.last){
    heroSub.push(`<span data-ago="${pred.last}">${t('lastFeedAgo', { d: fmtDur(n - pred.last) })}</span>`);
    if (pred.next) heroSub.push(`<span class="next" data-next-at="${pred.next}">${nextFeedText(pred.next)}</span>`);
  } else {
    heroSub.push(`<span>${t('noFeed')}</span>`);
  }
  const hero = `<section class="hero ${sleepEv ? 'is-sleep' : 'is-awake'}">
    <div class="hero-top">
      <div class="hero-ico">${icon(heroIco)}</div>
      <div><div class="hero-k">${heroK}</div>${heroTimer}</div>
    </div>
    <div class="hero-sub">${heroSub.join('')}</div>
    <button class="btn btn-sleep" data-act="sleep-toggle">${icon(sleepEv ? 'sun' : 'moon')}${sleepEv ? t('btnSleepStop') : t('btnSleepStart')}</button>
  </section>`;

  /* quick actions */
  const ago = ts => ts == null ? t('noneYet') : t('agoC', { d: fmtDurC(n - ts) });
  const subBreast = breastEv
    ? `${t('runningC')} · <span data-live-since="${breastEv.start}" data-live-compact>${fmtDurC(n - breastEv.start)}</span>`
    : ago(lastOfType('breast'));
  const quick = `<div class="quick">
    <button class="q q-breast" data-act="open" data-sheet="breast"><span class="q-ico">${icon('heart')}</span><span class="q-txt"><b class="q-t">${t('quickBreast')}</b><small class="q-s">${subBreast}</small></span></button>
    <button class="q q-bottle" data-act="open" data-sheet="bottle"><span class="q-ico">${icon('bottle')}</span><span class="q-txt"><b class="q-t">${t('quickBottle')}</b><small class="q-s">${ago(lastOfType('bottle'))}</small></span></button>
    <button class="q q-diaper" data-act="open" data-sheet="diaper"><span class="q-ico">${icon('diaper')}</span><span class="q-txt"><b class="q-t">${t('quickDiaper')}</b><small class="q-s">${ago(lastOfType('diaper'))}</small></span></button>
    <button class="q q-meal" data-act="open" data-sheet="meal"><span class="q-ico">${icon('bowl')}</span><span class="q-txt"><b class="q-t">${t('quickMeal')}</b><small class="q-s">${ago(lastOfType('meal'))}</small></span></button>
  </div>`;

  /* summary tiles */
  const pctSleep = clamp((st.sleepMs / HOUR) / g.sleep[0], 0, 1) * 100;
  const pctFeed = clamp(st.feedN / g.breast[0], 0, 1) * 100;
  const pctDia = clamp(st.diaN / g.wet[0], 0, 1) * 100;
  const feedVal = st.ml > 0 ? `${st.feedN}× · ${st.ml} ml` : `${st.feedN}×`;
  const nRange = `${g.breast[0]}–${g.breast[1]}`;
  const feedSub = rec.mlTyp ? t('feedTarget', { n: nRange, ml: rec.mlTyp }) : t('feedTargetNoMl', { n: nRange });
  const tiles = `<div class="tiles">
    <div class="tile"><div class="tile-head"><span class="tile-ico sleep">${icon('moon')}</span><span class="tile-k">${t('tileSleep')}</span><span class="tile-v">${fmtDur(st.sleepMs)}</span></div>
      <div class="tile-s">${t('sleepSub', { r: `${g.sleep[0]}–${g.sleep[1]}`, d: fmtDur(sleep24) })}</div>
      <div class="meter"><i class="m-sleep" style="width:${pctSleep.toFixed(1)}%"></i></div></div>
    <div class="tile"><div class="tile-head"><span class="tile-ico milk">${icon('bottle')}</span><span class="tile-k">${t('tileFeed')}</span><span class="tile-v">${feedVal}</span></div>
      <div class="tile-s">${feedSub}</div>
      <div class="meter"><i class="m-milk" style="width:${pctFeed.toFixed(1)}%"></i></div></div>
    <div class="tile"><div class="tile-head"><span class="tile-ico diaper">${icon('diaper')}</span><span class="tile-k">${t('tileDiapers')}</span><span class="tile-v">${st.diaN}×</span></div>
      <div class="tile-s">${t('diaperSub', { w: st.wet, d: st.dirty })}</div>
      <div class="meter"><i class="m-diaper" style="width:${pctDia.toFixed(1)}%"></i></div></div>
  </div>`;

  const hint = (!isStandalone() && !S.hintDismissed)
    ? `<div class="hint-bar">${icon('share')}<span>${t('hintInstall')}</span><button data-act="dismiss-hint">${t('hintGotIt')}</button></div>` : '';

  const log = todayEvents.length
    ? `<div class="rows">${todayEvents.map(eventRow).join('')}</div>`
    : `<div class="empty">${t('logEmpty')}</div>`;

  const header = `<header class="top">
    <div><h1>${esc(S.baby.name || t('appName'))}</h1><div class="age">${esc(ageText())}</div></div>
    <div class="langseg" role="group" aria-label="${t('langLbl')}">
      <button data-act="lang" data-lang="lv" class="${LANG === 'lv' ? 'on' : ''}" aria-pressed="${LANG === 'lv'}">LV</button>
      <button data-act="lang" data-lang="en" class="${LANG === 'en' ? 'on' : ''}" aria-pressed="${LANG === 'en'}">EN</button>
    </div>
  </header>`;

  return `${header}<main class="view">
    ${hero}${hint}${quick}
    <div class="sec-h"><h2>${t('today')}</h2></div>
    ${tiles}
    <div class="sec-h"><h2>${t('logTitle')}</h2></div>
    ${log}
  </main>`;
}

function historyHTML(){
  const days = last7Days(), todayK = dkey(now());
  const rec = getRecs(now());
  const stats = days.map(dayStats);
  const wd = LANG === 'lv' ? ['Sv', 'P', 'O', 'T', 'C', 'Pk', 'S'] : ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'];
  const labels = days.map(k => wd[new Date(parseDkey(k)).getDay()]);
  const anyData = stats.some(s => s.sleepMs > 0 || s.ml > 0 || s.feedN > 0 || s.diaN > 0);
  const dayTip = i => `${i === 6 ? t('today') : cap(dtf({ weekday: 'long', day: 'numeric', month: 'short' }).format(parseDkey(days[i])))}`;

  let charts = '';
  if (anyData){
    charts += chartCard({
      title: t('chartSleep'), unit: 'h', xlabels: labels, target: rec.g.sleep,
      values: stats.map(s => s.sleepMs / HOUR),
      valLabel: v => `${fmtNum(v, Math.abs(v - Math.round(v)) > 0.05 ? 1 : 0)}h`,
      tip: i => `${dayTip(i)} — ${fmtDur(stats[i].sleepMs)}${i === 6 ? ' · ' + t('chartTipToday') : ''}`,
      aria: t('chartSleep')
    });
    charts += chartCard({
      title: t('chartMilk'), unit: 'ml', xlabels: labels, target: rec.mlDay,
      values: stats.map(s => s.ml),
      valLabel: v => String(Math.round(v)),
      tip: i => `${dayTip(i)} — ${Math.round(stats[i].ml)} ml${i === 6 ? ' · ' + t('chartTipToday') : ''}`,
      aria: t('chartMilk')
    });
    charts += chartCard({
      title: t('chartFeeds'), unit: '×', xlabels: labels, target: rec.g.breast,
      values: stats.map(s => s.feedN),
      valLabel: v => `${Math.round(v)}×`,
      tip: i => `${dayTip(i)} — ${stats[i].feedN}×${i === 6 ? ' · ' + t('chartTipToday') : ''}`,
      aria: t('chartFeeds')
    });
  }

  /* day groups */
  const map = new Map();
  for (const ev of S.events){ const k = dkey(evAnchor(ev)); if (!map.has(k)) map.set(k, []); map.get(k).push(ev); }
  if (!map.has(todayK)) map.set(todayK, []);
  const keys = Array.from(map.keys()).sort().reverse();
  const shown = keys.slice(0, historyLimit);
  let dayHTML = '';
  for (const k of shown){
    const st = dayStats(k);
    const evs = map.get(k).slice().sort((a, b) => evAnchor(b) - evAnchor(a));
    const title = k === todayK ? t('today') : k === dayKeyOffset(todayK, -1) ? t('yesterday') : cap(dtf({ weekday: 'long' }).format(parseDkey(k)));
    const dateStr = cap(dtf({ day: 'numeric', month: 'long' }).format(parseDkey(k)));
    const chips = [];
    if (st.sleepMs > 0) chips.push(`<span>${t('sumSleep', { d: fmtDur(st.sleepMs) })}</span>`);
    if (st.ml > 0) chips.push(`<span>${t('sumMilk', { ml: st.ml })}</span>`);
    if (st.feedN > 0) chips.push(`<span>${t('sumFeeds', { n: st.feedN })}</span>`);
    if (st.diaN > 0) chips.push(`<span>${t('sumDia', { n: st.diaN })}</span>`);
    if (st.mealN > 0) chips.push(`<span>${t('sumMeals', { n: st.mealN })}</span>`);
    dayHTML += `<section class="day">
      <div class="day-h"><h3>${title}</h3><span class="day-d">${dateStr}</span></div>
      ${chips.length ? `<div class="chips-sum">${chips.join('')}</div>` : ''}
      ${evs.length ? `<div class="rows">${evs.map(eventRow).join('')}</div>` : `<div class="empty">${t('logEmpty')}</div>`}
    </section>`;
  }
  const more = keys.length > shown.length ? `<button class="btn btn-soft btn-sm" data-act="more" style="margin-top:14px">${t('showMore')}</button>` : '';

  return `<header class="page-head"><h1>${t('histTitle')}</h1></header>
  <main class="view">
    ${anyData ? `<section class="card"><div class="chart-wrap">${charts}</div></section>` : (S.events.length ? `<section class="card"><p class="small">${t('weekNoData')}</p></section>` : '')}
    ${dayHTML}${more}
  </main>`;
}

function guideHTML(){
  const n = now(), rec = getRecs(n), g = rec.g, age = rec.age;
  const rng = a => `${a[0]}–${a[1]}`;
  const kv = (l, v, s) => `<div class="kv"><span class="kv-l">${l}</span><span class="kv-r">${v}${s ? `<small>${s}</small>` : ''}</span></div>`;

  /* feeding */
  let totalRow = '', calcNote = '';
  if (rec.mlDay){
    totalRow = kv(t('rowTotal'), `${rng(rec.mlDay)} ml`, rec.basis === 'weight' ? t('usuallyAbout', { v: rec.mlTyp }) : '');
    calcNote = rec.basis === 'weight' ? t('calcNote', { kg: fmtKg(rec.wg) }) : t('calcNoteAge');
  } else if (g.wb){
    totalRow = kv(t('rowTotal'), '—', `<button class="link-btn" data-act="tab" data-tab="settings">${t('addWeight')}</button>`);
    calcNote = t('noWeight');
  } else {
    calcNote = t('calcNoteEarly');
  }
  const solidsRow = g.solids ? kv(t('rowSolids'), t('mealsPerDay', { r: rng(g.solids) })) : (g.id === 'm46' ? kv(t('rowSolids'), t('solidsSoon')) : '');
  const feedCard = `<section class="card">
    <h2>${icon('heart', 'c-milk')}${t('cardFeed')}</h2>
    <div class="stats">
      <div class="stat"><div class="stat-k">${t('stBreast')}</div><div class="stat-v">${rng(g.breast)}×</div><div class="stat-s">${t('per24h')}</div></div>
      <div class="stat"><div class="stat-k">${t('stBottle')}</div><div class="stat-v">${rng(g.bottle)}</div><div class="stat-s">${t('mlPerFeed')}</div></div>
    </div>
    ${kv(t('rowBottleFeeds'), `${rng(g.feeds)}× / 24 h`)}
    ${kv(t('rowPerFeed'), `${rng(g.bottle)} ml`)}
    ${totalRow}
    ${solidsRow}
    <p class="tip">${t('g_' + g.id + '_feed')}</p>
    ${calcNote ? `<p class="small" style="margin-top:6px">${calcNote}</p>` : ''}
  </section>`;

  /* sleep */
  const sleepCard = `<section class="card">
    <h2>${icon('moon', 'c-sleep')}${t('cardSleep')}</h2>
    <div class="stats">
      <div class="stat"><div class="stat-k">${t('rowTotal')}</div><div class="stat-v">${rng(g.sleep)} h</div><div class="stat-s">${t('per24hH')}</div></div>
      <div class="stat"><div class="stat-k">${t('rowWake')}</div><div class="stat-v" style="font-size:19px">${rec.wake}</div><div class="stat-s">${t('betweenNaps')}</div></div>
    </div>
    ${kv(t('rowNaps'), t(g.napsKey))}
    ${kv(t('rowNights'), `${rng(g.nights)}×`)}
    <p class="tip">${t('g_' + g.id + '_tip')}</p>
  </section>`;

  /* diapers */
  const dirtyKey = age <= 6 ? 'dirty_d0' : age <= 180 ? 'dirty_bf' : 'dirty_solids';
  const diaperCard = `<section class="card">
    <h2>${icon('diaper', 'c-diaper')}${t('cardDiaper')}</h2>
    ${kv(t('rowWet'), `${rng(g.wet)}`)}
    <div class="kv kv-stack"><span class="kv-l">${t('rowDirty')}</span><span class="kv-note">${t(dirtyKey)}</span></div>
  </section>`;

  /* growth */
  const ws = S.weights.slice().sort((a, b) => a.t - b.t);
  let growthRows = '';
  if (ws.length){
    const last = ws[ws.length - 1];
    growthRows += kv(t('rowLatest'), fmtKg(last.g), cap(dtf({ day: 'numeric', month: 'short' }).format(last.t)));
  }
  if (g.gain) growthRows += kv(t('rowGain'), t('gainWeek', { r: rng(g.gain) }));
  if (ws.length >= 2){
    const a = ws[0], b = ws[ws.length - 1], dd = (b.t - a.t) / DAY;
    if (dd >= 3){
      const gpw = Math.round(((b.g - a.g) / dd * 7) / 5) * 5;
      growthRows += kv(t('rowYourGain'), t('gainWeek', { r: (gpw > 0 ? '+' : '') + gpw }));
    }
  }
  const growthCard = `<section class="card">
    <h2>${icon('scale', 'c-ink')}${t('cardGrowth')}</h2>
    ${growthRows}
    <p class="tip">${g.gain ? t('gainNote') : t('gainD0')}</p>
  </section>`;

  /* safe sleep */
  let safeCard = '';
  if (age < 365){
    let li = ''; for (let i = 1; i <= 5; i++) li += `<li>${t('safe' + i)}</li>`;
    safeCard = `<section class="card"><h2>${icon('shield', 'c-diaper')}${t('cardSafe')}</h2><ul class="list">${li}</ul></section>`;
  }

  /* when to call */
  let cli = ''; for (let i = 1; i <= 8; i++) cli += `<li>${t('call' + i)}</li>`;
  const callCard = `<section class="card">
    <h2>${icon('alert', 'c-danger')}${t('cardCall')}</h2>
    <ul class="list">${cli}</ul>
    <div class="callout">${t('emergency')}</div>
  </section>
  <p class="disclaimer">${t('disclaimer')}</p>`;

  const sub = [ageText(), rec.wg ? fmtKg(rec.wg) : ''].filter(Boolean).join(' · ');
  return `<header class="page-head"><h1>${t('guideTitle')}</h1>${sub ? `<p class="sub">${esc(sub)}</p>` : ''}</header>
  <main class="view">${feedCard}${sleepCard}${diaperCard}${growthCard}${safeCard}${callCard}</main>`;
}

function settingsHTML(){
  const todayK = dkey(now());
  const ws = S.weights.slice().sort((a, b) => b.t - a.t);
  const wRows = ws.map(w => `<div class="wrow"><span>${fmtKg(w.g)} <small>· ${cap(dtf({ day: 'numeric', month: 'short' }).format(w.t))}</small></span><button class="del" data-act="weight-del" data-id="${w.id}" aria-label="${t('delete')}">${icon('trash')}</button></div>`).join('');
  const seg = (items, cur, act) => `<div class="seg">${items.map(it => `<button class="${cur === it.v ? 'on' : ''}" data-act="${act}" data-val="${it.v}">${it.l}</button>`).join('')}</div>`;

  return `<header class="page-head"><h1>${t('setTitle')}</h1></header>
  <main class="view">
    <section class="card">
      <h2>${icon('baby', 'c-ink')}${t('setBaby')}</h2>
      <div class="field"><label>${t('setName')}</label><input class="input" data-set="name" value="${esc(S.baby.name)}" placeholder="${t('obNamePh')}" autocomplete="off"></div>
      <div class="field" style="margin-top:10px"><label>${t('setBirth')}</label><input class="input" type="date" data-set="birth" value="${esc(S.baby.birthDate || '')}" max="${todayK}"></div>
    </section>

    <section class="card">
      <h2>${icon('scale', 'c-ink')}${t('setWeight')}</h2>
      ${ws.length ? `<div class="wlist">${wRows}</div>` : `<p class="small">${t('weightsEmpty')}</p>`}
      <div class="row2" style="margin-top:10px">
        <div class="field"><label>${t('setWeightDate')}</label><input class="input" type="date" id="w-date" value="${todayK}"></div>
        <div class="field"><label>${t('setWeightKg')}</label><input class="input" id="w-kg" inputmode="decimal" placeholder="${LANG === 'lv' ? 'piem., 4,2' : 'e.g., 9.3'}"></div>
      </div>
      <button class="btn btn-soft btn-sm" data-act="weight-add" style="margin-top:10px">${icon('plus')}${t('setWeightAdd')}</button>
    </section>

    <section class="card">
      <h2>${icon('sliders', 'c-ink')}${t('setLang')}</h2>
      ${seg([{ v: 'lv', l: 'Latviešu' }, { v: 'en', l: 'English' }], LANG, 'lang-set')}
      <h2 style="margin-top:16px">${icon('sun', 'c-ink')}${t('setTheme')}</h2>
      ${seg([{ v: 'auto', l: t('themeAuto') }, { v: 'light', l: t('themeLight') }, { v: 'dark', l: t('themeDark') }], S.theme, 'theme')}
    </section>

    <section class="card">
      <h2>${icon('chart', 'c-ink')}${t('setData')}</h2>
      <div style="display:flex;flex-direction:column;gap:8px">
        <button class="btn btn-soft btn-sm" data-act="export">${icon('down')}${t('exportBtn')}</button>
        <button class="btn btn-soft btn-sm" data-act="import-open">${icon('up')}${t('importBtn')}</button>
        <button class="btn btn-danger btn-sm" data-act="reset">${icon('trash')}${t('resetBtn')}</button>
      </div>
    </section>

    <section class="card">
      <h2>${icon('share', 'c-ink')}${t('setInstall')}</h2>
      <p class="small">${t('installHow')}</p>
    </section>

    <section class="card">
      <h2>${icon('info', 'c-ink')}${t('setAbout')}</h2>
      <div class="about"><img src="./icons/icon-180.png" alt=""><div><b>${t('appName')}</b><small>${t('tagline')}</small></div></div>
      <p class="small">${t('aboutText')}</p>
      <p class="disclaimer" style="margin:12px 0 0">${t('disclaimer')}</p>
    </section>
  </main>`;
}

function onboardingHTML(){
  const todayK = dkey(now());
  return `<div class="ob">
    <div class="ob-top"><div class="langseg" role="group" aria-label="${t('langLbl')}">
      <button data-act="lang" data-lang="lv" class="${LANG === 'lv' ? 'on' : ''}">LV</button>
      <button data-act="lang" data-lang="en" class="${LANG === 'en' ? 'on' : ''}">EN</button>
    </div></div>
    <img class="ob-logo" src="./icons/icon-192.png" alt="">
    <div><h1>${t('obTitle')}</h1><p class="sub" style="margin-top:8px">${t('obSub')}</p></div>
    <div class="ob-form">
      <div class="field"><label>${t('obName')} <span style="font-weight:600">(${t('optional')})</span></label><input class="input" id="ob-name" placeholder="${t('obNamePh')}" autocomplete="off" value="${esc(obDraft.name)}"></div>
      <div class="field"><label>${t('obBirth')}</label><input class="input" type="date" id="ob-birth" max="${todayK}" value="${esc(obDraft.birth)}"></div>
      <div class="field"><label>${t('obWeight')} <span style="font-weight:600">(${t('optional')})</span></label><input class="input" id="ob-weight" inputmode="decimal" placeholder="${t('obWeightPh')}" value="${esc(obDraft.weight)}"></div>
      <div class="ob-err" id="ob-err" role="alert"></div>
      <div class="ob-privacy">${t('obPrivacy')}</div>
      <button class="btn btn-primary" data-act="ob-start">${t('obStart')}</button>
    </div>
  </div>`;
}

function viewHTML(){
  if (view === 'history') return historyHTML();
  if (view === 'guide') return guideHTML();
  if (view === 'settings') return settingsHTML();
  return todayHTML();
}

function renderAll(){
  resolveLang();
  applyTheme();
  document.documentElement.lang = LANG;
  currentDay = dkey(now());
  const app = $('#app');
  if (!S.baby.birthDate){
    app.innerHTML = onboardingHTML();
    sheet = null; renderSheet();
    return;
  }
  app.innerHTML = viewHTML() + tabbarHTML();
  renderSheet();
  updateLive();
}

/* ------------------------------------------------------------------ sheets */
function syncSheet(){
  if (!sheet) return;
  const ft = $('#f-time');
  if (ft){ if (sheet.kind === 'bottle' || sheet.kind === 'meal') sheet.time = ft.value; }
  if (sheet.kind === 'breast' && sheet.step === 'manual'){
    const a = $('#f-start'), b = $('#f-end');
    if (a){ const v = fromLocalInput(a.value); if (v != null) sheet.mStart = v; }
    if (b){ const v = fromLocalInput(b.value); if (v != null) sheet.mEnd = v; }
  }
  if (sheet.kind === 'bottle'){
    const m = $('#f-ml');
    if (m){ const v = parseInt(m.value.replace(/[^0-9]/g, ''), 10); if (v > 0) sheet.ml = v; }
  }
  if (sheet.kind === 'edit'){ const et = $('#e-time'); if (et) sheet.time = et.value; }
}
function closeSheet(){ sheet = null; renderSheet(); }
function openSheetFor(kind){
  if (kind === 'breast'){ sheet = { kind: 'breast', step: 'start' }; }
  else if (kind === 'bottle'){ sheet = Object.assign({ kind: 'bottle', time: toLocalInput(now()) }, defaultBottle()); }
  else if (kind === 'diaper'){ sheet = { kind: 'diaper', time: toLocalInput(now()) }; }
  else if (kind === 'meal'){ sheet = { kind: 'meal', time: toLocalInput(now()) }; }
  else return;
  sheetFresh = true; renderSheet();
}
function defaultBottle(){
  const rec = getRecs(now());
  const last = S.events.filter(e => e.type === 'bottle').sort((a, b) => b.t - a.t)[0];
  let ml = last ? last.ml : (rec.g.bottle ? round10((rec.g.bottle[0] + rec.g.bottle[1]) / 2) : 120);
  let bkind = last ? last.bkind : (S.events.some(e => e.type === 'breast') ? 'milk' : 'formula');
  return { ml, bkind };
}
function sheetHead(title, cls = ''){
  return `<div class="sheet-grip"></div><div class="sheet-head"><h2 class="${cls}">${title}</h2><button class="x" data-close aria-label="${t('close')}">${icon('x')}</button></div>`;
}
function breastSheetHTML(){
  const head = sheetHead(t('breastTitle'));
  if (sheet.step === 'manual'){
    const segs = ['L', 'R', 'LR'].map(s => `<button class="${sheet.mSide === s ? 'on' : ''}" data-sact="breast-mside" data-side="${s}">${sideLabel(s)}</button>`).join('');
    return `${head}<div class="sheet-body">
      <div class="row2">
        <div class="field"><label>${t('startLbl')}</label><input class="input" type="datetime-local" id="f-start" value="${toLocalInput(sheet.mStart)}"></div>
        <div class="field"><label>${t('endLbl')}</label><input class="input" type="datetime-local" id="f-end" value="${toLocalInput(sheet.mEnd)}"></div>
      </div>
      <div class="field"><label>${t('sideLbl')}</label><div class="seg">${segs}</div></div>
      <button class="btn btn-primary" data-sact="breast-msave">${t('save')}</button>
      <button class="btn btn-ghost" data-sact="breast-back">${t('cancel')}</button>
    </div>`;
  }
  const ev = runningOf('breast');
  if (ev){
    const cur = ev.segs[ev.segs.length - 1], other = cur.side === 'L' ? 'R' : 'L';
    return `${head}<div class="sheet-body">
      <div class="big-time" data-live-since="${ev.start}">${fmtDur(now() - ev.start)}</div>
      <div class="big-time-sub">${t('breastSideNow', { s: sideLabel(cur.side) })} · ${t('since', { t: fmtTime(ev.start) })}</div>
      <button class="opt-btn tone-sleep" data-sact="breast-switch">${t('switchTo', { s: sideLabel(other) })}</button>
      <button class="btn btn-primary" data-sact="breast-stop">${t('stopSave')}</button>
      <p class="hint">${t('breastHint')}</p>
    </div>`;
  }
  return `${head}<div class="sheet-body">
    <div class="opts two">
      <button class="opt-btn tone-sleep" data-sact="breast-start" data-side="L">${t('startLeft')}</button>
      <button class="opt-btn tone-sleep" data-sact="breast-start" data-side="R">${t('startRight')}</button>
    </div>
    <button class="btn btn-ghost" data-sact="breast-manual">${t('manualAdd')}</button>
    <p class="hint">${t('breastHint')}</p>
  </div>`;
}
function bottleSheetHTML(){
  const head = sheetHead(t('bottleTitle'));
  const rec = getRecs(now());
  const recTxt = rec.g.bottle ? `${rec.g.bottle[0]}–${rec.g.bottle[1]}` : '';
  const chips = [60, 90, 120, 150, 180, 210].map(v => `<button class="chip ${v == sheet.ml ? 'on' : ''}" data-sact="bottle-chip" data-val="${v}">${v}</button>`).join('');
  return `${head}<div class="sheet-body">
    ${recTxt ? `<p class="hint rec">${t('recNow', { r: recTxt })}</p>` : ''}
    <div class="stepper">
      <button data-sact="bottle-step" data-dir="-1" aria-label="−">−</button>
      <label class="val"><input id="f-ml" inputmode="numeric" pattern="[0-9]*" value="${sheet.ml}" aria-label="${t('amount')}"><span class="unit">ml</span></label>
      <button data-sact="bottle-step" data-dir="1" aria-label="+">+</button>
    </div>
    <div class="chips">${chips}</div>
    <div class="field-label">${t('kind')}</div>
    <div class="seg">
      <button class="${sheet.bkind === 'milk' ? 'on' : ''}" data-sact="bottle-kind" data-k="milk">${t('kindMilk')}</button>
      <button class="${sheet.bkind === 'formula' ? 'on' : ''}" data-sact="bottle-kind" data-k="formula">${t('kindFormula')}</button>
    </div>
    <div class="field-label">${t('time')}</div>
    <input class="input" type="datetime-local" id="f-time" value="${sheet.time}">
    <button class="btn btn-primary" data-sact="bottle-save">${t('save')}</button>
  </div>`;
}
function diaperSheetHTML(){
  return `${sheetHead(t('diaperTitle'))}<div class="sheet-body">
    <p class="lead">${t('diaperChoose')}</p>
    <div class="opts">
      <button class="opt-btn tone-diaper" data-sact="diaper-save" data-wet="1" data-dirty="0">${t('diaWet')}</button>
      <button class="opt-btn tone-diaper" data-sact="diaper-save" data-wet="0" data-dirty="1">${t('diaDirty')}</button>
      <button class="opt-btn tone-diaper" data-sact="diaper-save" data-wet="1" data-dirty="1">${t('diaBoth')}</button>
    </div>
    <div class="field-label">${t('time')}</div>
    <input class="input" type="datetime-local" id="f-time" value="${sheet.time}">
  </div>`;
}
function mealSheetHTML(){
  const age = ageDaysAt(now()), rec = getRecs(now());
  let hint, early = false;
  if (age < 120){ hint = t('mealHintEarly'); early = true; }
  else if (age < 180) hint = t('mealHintSoon');
  else hint = t('mealHintReady', { r: rec.g.solids ? `${rec.g.solids[0]}–${rec.g.solids[1]}` : '3–4' });
  return `${sheetHead(t('mealTitle'))}<div class="sheet-body">
    <p class="hint ${early ? 'rec' : ''}">${hint}</p>
    <div class="field"><label>${t('mealWhat')}</label><input class="input" id="f-food" placeholder="${t('mealWhatPh')}" autocomplete="off"></div>
    <div class="field"><label>${t('mealAmt')} <span style="font-weight:600">(${t('optional')})</span></label><input class="input" id="f-amt" placeholder="${t('mealAmtPh')}"></div>
    <div class="field"><label>${t('time')}</label><input class="input" type="datetime-local" id="f-time" value="${sheet.time}"></div>
    <button class="btn btn-primary" data-sact="meal-save">${t('save')}</button>
  </div>`;
}
function openEdit(id){
  const ev = S.events.find(e => e.id === id); if (!ev) return;
  sheet = { kind: 'edit', id, time: toLocalInput(ev.type === 'bottle' || ev.type === 'diaper' || ev.type === 'meal' ? ev.t : now()), bkind: ev.bkind || 'formula' };
  if (ev.type === 'diaper') sheet.dia = (ev.wet && ev.dirty) ? 'both' : ev.wet ? 'wet' : 'dirty';
  if (ev.type === 'breast') sheet.side = (ev.segs && ev.segs.length) ? ev.segs[0].side : (ev.side || 'L');
  sheetFresh = true; renderSheet();
}
function editSheetHTML(){
  const ev = S.events.find(e => e.id === sheet.id);
  if (!ev){ sheet = null; return ''; }
  const head = sheetHead(t('ev' + cap(ev.type)));
  const run = (ev.type === 'sleep' || ev.type === 'breast') && ev.end == null;
  let f = '';
  if (ev.type === 'sleep'){
    f = `<div class="field"><label>${t('startLbl')}</label><input class="input" type="datetime-local" id="e-start" value="${toLocalInput(ev.start)}"></div>`;
    f += run ? `<p class="hint">${t('stillRunning')}</p>` : `<div class="field"><label>${t('endLbl')}</label><input class="input" type="datetime-local" id="e-end" value="${toLocalInput(ev.end)}"></div>`;
  } else if (ev.type === 'breast'){
    f = `<div class="field"><label>${t('startLbl')}</label><input class="input" type="datetime-local" id="e-start" value="${toLocalInput(ev.start)}"></div>`;
    f += run ? `<p class="hint">${t('stillRunning')}</p>` : `<div class="field"><label>${t('endLbl')}</label><input class="input" type="datetime-local" id="e-end" value="${toLocalInput(ev.end)}"></div>`;
    const segs = ['L', 'R', 'LR'].map(s => `<button class="${sheet.side === s ? 'on' : ''}" data-sact="edit-side" data-side="${s}">${sideLabel(s)}</button>`).join('');
    f += `<div class="field"><label>${t('sideLbl')}</label><div class="seg">${segs}</div></div>`;
  } else if (ev.type === 'bottle'){
    f = `<div class="field"><label>${t('amount')} (ml)</label><input class="input" id="e-ml" inputmode="numeric" pattern="[0-9]*" value="${ev.ml}"></div>
      <div class="field"><label>${t('kind')}</label><div class="seg"><button class="${sheet.bkind === 'milk' ? 'on' : ''}" data-sact="edit-kind" data-k="milk">${t('kindMilk')}</button><button class="${sheet.bkind === 'formula' ? 'on' : ''}" data-sact="edit-kind" data-k="formula">${t('kindFormula')}</button></div></div>
      <div class="field"><label>${t('time')}</label><input class="input" type="datetime-local" id="e-time" value="${sheet.time}"></div>`;
  } else if (ev.type === 'meal'){
    f = `<div class="field"><label>${t('mealWhat')}</label><input class="input" id="e-food" value="${esc(ev.food || '')}" placeholder="${t('mealWhatPh')}"></div>
      <div class="field"><label>${t('mealAmt')}</label><input class="input" id="e-amt" value="${esc(ev.amt || '')}" placeholder="${t('mealAmtPh')}"></div>
      <div class="field"><label>${t('time')}</label><input class="input" type="datetime-local" id="e-time" value="${sheet.time}"></div>`;
  } else {
    const segs = [['wet', t('diaWet')], ['dirty', t('diaDirty')], ['both', t('diaBoth')]].map(([v, l]) => `<button class="${sheet.dia === v ? 'on' : ''}" data-sact="edit-dia" data-val="${v}">${l}</button>`).join('');
    f = `<div class="field"><label>${t('diaperChoose')}</label><div class="seg">${segs}</div></div>
      <div class="field"><label>${t('time')}</label><input class="input" type="datetime-local" id="e-time" value="${sheet.time}"></div>`;
  }
  return `${head}<div class="sheet-body">${f}
    <button class="btn btn-primary" data-sact="edit-save">${t('save')}</button>
    <button class="btn btn-danger" data-sact="edit-del">${icon('trash')}${sheet.confirmDel ? t('deleteConfirm') : t('delete')}</button>
  </div>`;
}
function importSheetHTML(){
  return `${sheetHead(t('importBtn'))}<div class="sheet-body">
    <p class="hint">${t('importPaste')}</p>
    <input class="input" type="file" id="f-file" accept="application/json,.json">
    <textarea class="input" id="f-json" placeholder="{}"></textarea>
    <button class="btn btn-primary" data-sact="import-run">${t('importRun')}</button>
  </div>`;
}
function renderSheet(){
  const root = $('#sheet-root');
  if (!sheet){ root.innerHTML = ''; return; }
  let body = '';
  if (sheet.kind === 'breast') body = breastSheetHTML();
  else if (sheet.kind === 'bottle') body = bottleSheetHTML();
  else if (sheet.kind === 'diaper') body = diaperSheetHTML();
  else if (sheet.kind === 'meal') body = mealSheetHTML();
  else if (sheet.kind === 'edit') body = editSheetHTML();
  else if (sheet.kind === 'import') body = importSheetHTML();
  if (!sheet){ root.innerHTML = ''; return; }
  const anim = sheetFresh ? '' : ' no-anim';
  sheetFresh = false;
  root.innerHTML = `<div class="sheet-backdrop${anim}" data-close></div><div class="sheet${anim}" role="dialog" aria-modal="true">${body}</div>`;
}

/* ------------------------------------------------------------------ actions */
function toggleSleep(){
  const rs = runningOf('sleep');
  const t0 = now();
  if (rs){
    if (rs.end == null) rs.end = t0;
    save(); renderAll(); toast(t('sleepSaved', { d: fmtDur(rs.end - rs.start) }));
    return;
  }
  const rb = runningOf('breast'); if (rb) finishBreast(rb, t0);
  S.events.push({ id: uid(), type: 'sleep', start: t0, end: null });
  save(); sheet = null; renderAll(); toast(t('sleepStarted'));
}
function finishBreast(ev, t0){
  ev.end = t0;
  if (ev.segs && ev.segs.length){ const s = ev.segs[ev.segs.length - 1]; if (s.end == null) s.end = t0; }
}
function startBreast(side){
  const t0 = now();
  const rs = runningOf('sleep'); if (rs) rs.end = t0;
  if (runningOf('breast')) return;
  S.events.push({ id: uid(), type: 'breast', start: t0, end: null, segs: [{ side, start: t0 }] });
  save(); sheet = { kind: 'breast', step: 'run' }; renderAll();
}
function switchBreast(){
  const ev = runningOf('breast'); if (!ev) return;
  const t0 = now(), last = ev.segs[ev.segs.length - 1];
  if (last.end == null) last.end = t0;
  const other = last.side === 'L' ? 'R' : 'L';
  ev.segs.push({ side: other, start: t0 });
  save(); renderAll();
}
function stopBreast(){
  const ev = runningOf('breast'); if (!ev) return;
  const t0 = now(); finishBreast(ev, t0);
  save(); sheet = null; renderAll(); toast(t('breastSaved', { d: fmtDur(t0 - ev.start) }));
}
function breastManualSave(){
  const a = $('#f-start'), b = $('#f-end');
  const s = fromLocalInput(a ? a.value : ''), e = fromLocalInput(b ? b.value : '');
  if (s == null || e == null || e <= s){ toast(t('errTime')); return; }
  S.events.push({ id: uid(), type: 'breast', start: s, end: e, side: sheet.mSide, segs: null });
  save(); sheet = null; renderAll(); toast(t('breastSaved', { d: fmtDur(e - s) }));
}
function bottleSave(){
  const m = $('#f-ml');
  const ml = clamp(parseInt((m ? m.value : String(sheet.ml)).replace(/[^0-9]/g, ''), 10) || 0, 1, 500);
  if (!ml){ toast(t('errAmount')); return; }
  const t0 = fromLocalInput(($('#f-time') || {}).value) ?? now();
  S.events.push({ id: uid(), type: 'bottle', t: t0, ml, bkind: sheet.bkind });
  save(); sheet = null; renderAll(); toast(t('bottleSaved', { ml }));
}
function diaperSave(el){
  const wet = el.dataset.wet === '1', dirty = el.dataset.dirty === '1';
  const t0 = fromLocalInput(($('#f-time') || {}).value) ?? now();
  S.events.push({ id: uid(), type: 'diaper', t: t0, wet, dirty });
  save(); sheet = null; renderAll(); toast(t('diaperSaved'));
}
function mealSave(){
  const food = (($('#f-food') || {}).value || '').trim(), amt = (($('#f-amt') || {}).value || '').trim();
  if (!food && !amt){ toast(t('errWhat')); return; }
  const t0 = fromLocalInput(($('#f-time') || {}).value) ?? now();
  S.events.push({ id: uid(), type: 'meal', t: t0, food, amt });
  save(); sheet = null; renderAll(); toast(t('mealSaved'));
}
function editSave(){
  const ev = S.events.find(e => e.id === sheet.id); if (!ev){ closeSheet(); return; }
  if (ev.type === 'sleep'){
    const s = fromLocalInput(($('#e-start') || {}).value); if (s == null){ toast(t('errTime')); return; }
    if (ev.end == null){ ev.start = s; }
    else { const e = fromLocalInput(($('#e-end') || {}).value); if (e == null || e <= s){ toast(t('errTime')); return; } ev.start = s; ev.end = e; }
  } else if (ev.type === 'breast'){
    const s = fromLocalInput(($('#e-start') || {}).value); if (s == null){ toast(t('errTime')); return; }
    const sd = sheet.side;
    if (ev.end == null){ ev.start = s; ev.side = sd; ev.segs = [{ side: sd, start: s }]; }
    else {
      const e = fromLocalInput(($('#e-end') || {}).value); if (e == null || e <= s){ toast(t('errTime')); return; }
      ev.start = s; ev.end = e; ev.side = sd;
      if (ev.segs && ev.segs.length) ev.segs = [{ side: sd, start: s, end: e }];
    }
  } else if (ev.type === 'bottle'){
    const ml = clamp(parseInt((($('#e-ml') || {}).value || '').replace(/[^0-9]/g, ''), 10) || 0, 1, 500);
    if (!ml){ toast(t('errAmount')); return; }
    const tt = fromLocalInput(($('#e-time') || {}).value); if (tt == null){ toast(t('errTime')); return; }
    ev.ml = ml; ev.bkind = sheet.bkind; ev.t = tt;
  } else if (ev.type === 'meal'){
    const tt = fromLocalInput(($('#e-time') || {}).value); if (tt == null){ toast(t('errTime')); return; }
    ev.food = (($('#e-food') || {}).value || '').trim(); ev.amt = (($('#e-amt') || {}).value || '').trim(); ev.t = tt;
  } else if (ev.type === 'diaper'){
    const tt = fromLocalInput(($('#e-time') || {}).value); if (tt == null){ toast(t('errTime')); return; }
    ev.wet = sheet.dia !== 'dirty'; ev.dirty = sheet.dia !== 'wet'; ev.t = tt;
  }
  save(); sheet = null; renderAll(); toast(t('saved'));
}
function editDel(){
  if (!sheet.confirmDel){ sheet.confirmDel = true; renderSheet(); return; }
  S.events = S.events.filter(e => e.id !== sheet.id);
  save(); sheet = null; renderAll(); toast(t('deleted'));
}
function exportData(){
  try {
    const blob = new Blob([JSON.stringify(S, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url; a.download = `mazulis-${dkey(now())}.json`;
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 3000);
  } catch (e) { toast(t('importErr')); }
}
function importRun(){
  const ta = $('#f-json');
  const txt = ((ta && ta.value) || (sheet && sheet.json) || '').trim();
  let parsed = null;
  try { parsed = JSON.parse(txt); } catch (e) { parsed = null; }
  if (!parsed || typeof parsed !== 'object' || !Array.isArray(parsed.events)){ toast(t('importErr')); return; }
  const keepLang = S.lang, keepTheme = S.theme;
  S = normalize(parsed);
  if (!S.lang && keepLang) S.lang = keepLang;
  if (S.theme === 'auto' && keepTheme !== 'auto') S.theme = keepTheme;
  save(); sheet = null; renderAll(); toast(t('importOk'));
}
function readObDraft(){
  const n = $('#ob-name'), b = $('#ob-birth'), w = $('#ob-weight');
  obDraft = { name: n ? n.value : obDraft.name, birth: b ? b.value : obDraft.birth, weight: w ? w.value : obDraft.weight };
}
function onboardingStart(){
  readObDraft();
  const err = $('#ob-err');
  if (!obDraft.birth){ if (err) err.textContent = t('obErrBirth'); return; }
  const b = parseDkey(obDraft.birth), todayStart = parseDkey(dkey(now()));
  if (isNaN(b) || b > todayStart || b < new Date(2015, 0, 1).getTime()){ if (err) err.textContent = t('obErrRange'); return; }
  S.baby.birthDate = obDraft.birth;
  S.baby.name = (obDraft.name || '').trim();
  const kg = parseFloat(String(obDraft.weight || '').replace(',', '.'));
  if (isFinite(kg) && kg > 0.3 && kg < 80) S.weights.push({ id: uid(), t: now(), g: Math.round(kg * 1000) });
  save(); renderAll();
}

/* ------------------------------------------------------------------ live updates */
function updateLive(){
  const n = now();
  $$('[data-live-since]').forEach(el => { const s = +el.dataset.liveSince; if (isFinite(s)) el.textContent = (el.dataset.liveCompact !== undefined ? fmtDurC : fmtDur)(n - s); });
  $$('[data-ago]').forEach(el => { const s = +el.dataset.ago; if (isFinite(s)) el.textContent = t('lastFeedAgo', { d: fmtDur(n - s) }); });
  $$('[data-next-at]').forEach(el => { const s = +el.dataset.nextAt; if (isFinite(s)) el.textContent = nextFeedText(s); });
  if (S.baby.birthDate && currentDay && currentDay !== dkey(n) && !sheet){ renderAll(); }
}

/* ------------------------------------------------------------------ events */
const app = $('#app');
app.addEventListener('click', e => {
  const hit = e.target.closest && e.target.closest('.chart-hit');
  if (hit){ showTip(hit); return; }
  const el = e.target.closest('[data-act]'); if (!el) return;
  const act = el.dataset.act;
  switch (act){
    case 'tab':
      view = el.dataset.tab; sheet = null; renderAll(); window.scrollTo(0, 0);
      break;
    case 'lang':
      if (!S.baby.birthDate) readObDraft();
      S.lang = el.dataset.lang; save(); renderAll();
      break;
    case 'lang-set':
      S.lang = el.dataset.val; save(); renderAll();
      break;
    case 'theme':
      S.theme = el.dataset.val; save(); renderAll();
      break;
    case 'ob-start': onboardingStart(); break;
    case 'sleep-toggle': toggleSleep(); break;
    case 'open': openSheetFor(el.dataset.sheet); break;
    case 'edit': openEdit(el.dataset.id); break;
    case 'more': historyLimit += 10; renderAll(); break;
    case 'dismiss-hint': S.hintDismissed = true; save(); renderAll(); break;
    case 'export': exportData(); break;
    case 'import-open': sheet = { kind: 'import' }; sheetFresh = true; renderSheet(); break;
    case 'reset':
      if (el.dataset.confirm === '1'){
        const lang = S.lang, theme = S.theme;
        S = defaultState(); S.lang = lang; S.theme = theme;
        save(); sheet = null; view = 'today'; renderAll(); toast(t('resetDone'));
      } else {
        el.dataset.confirm = '1'; el.textContent = t('resetConfirm');
        setTimeout(() => { if (el.isConnected && el.dataset.confirm === '1'){ el.dataset.confirm = ''; el.innerHTML = `${icon('trash')}${t('resetBtn')}`; } }, 3500);
      }
      break;
    case 'weight-add': {
      const dv = (($('#w-date') || {}).value || ''), kg = parseFloat(String(($('#w-kg') || {}).value || '').replace(',', '.'));
      if (!dv || !isFinite(kg) || kg <= 0.3 || kg > 80){ toast(t('errWeight')); break; }
      S.weights.push({ id: uid(), t: parseDkey(dv) + 12 * HOUR, g: Math.round(kg * 1000) });
      save(); renderAll(); toast(t('weightSaved')); break;
    }
    case 'weight-del':
      S.weights = S.weights.filter(w => w.id !== el.dataset.id); save(); renderAll(); break;
  }
});
app.addEventListener('change', e => {
  const el = e.target.closest('[data-set]'); if (!el) return;
  const k = el.dataset.set;
  if (k === 'name'){ S.baby.name = el.value.trim(); save(); renderAll(); }
  else if (k === 'birth'){
    if (!el.value) return;
    const b = parseDkey(el.value);
    if (isNaN(b) || b > parseDkey(dkey(now()))){ renderAll(); return; }
    S.baby.birthDate = el.value; save(); renderAll();
  }
});

const sheetRoot = $('#sheet-root');
sheetRoot.addEventListener('click', e => {
  if (e.target.closest('[data-close]')){ closeSheet(); return; }
  const el = e.target.closest('[data-sact]'); if (!el || !sheet) return;
  const act = el.dataset.sact;
  switch (act){
    case 'breast-start': startBreast(el.dataset.side); break;
    case 'breast-switch': switchBreast(); break;
    case 'breast-stop': stopBreast(); break;
    case 'breast-manual': sheet = { kind: 'breast', step: 'manual', mStart: now() - 15 * MIN, mEnd: now(), mSide: 'L' }; sheetFresh = true; renderSheet(); break;
    case 'breast-mside': syncSheet(); sheet.mSide = el.dataset.side; renderSheet(); break;
    case 'breast-back': sheet = { kind: 'breast', step: 'start' }; renderSheet(); break;
    case 'breast-msave': breastManualSave(); break;
    case 'bottle-step': syncSheet(); sheet.ml = clamp((sheet.ml || 0) + 10 * (+el.dataset.dir), 5, 500); renderSheet(); break;
    case 'bottle-chip': syncSheet(); sheet.ml = +el.dataset.val; renderSheet(); break;
    case 'bottle-kind': syncSheet(); sheet.bkind = el.dataset.k; renderSheet(); break;
    case 'bottle-save': bottleSave(); break;
    case 'diaper-save': diaperSave(el); break;
    case 'meal-save': mealSave(); break;
    case 'edit-save': editSave(); break;
    case 'edit-del': editDel(); break;
    case 'edit-dia': syncSheet(); sheet.dia = el.dataset.val; renderSheet(); break;
    case 'edit-kind': syncSheet(); sheet.bkind = el.dataset.k; renderSheet(); break;
    case 'edit-side': syncSheet(); sheet.side = el.dataset.side; renderSheet(); break;
    case 'import-run': importRun(); break;
  }
});
sheetRoot.addEventListener('input', e => {
  if (!sheet) return;
  const tgt = e.target;
  if (tgt.id === 'f-ml'){ const v = parseInt(tgt.value.replace(/[^0-9]/g, ''), 10); if (v > 0 && v <= 500) sheet.ml = v; }
  if (tgt.id === 'f-json') sheet.json = tgt.value;
});
sheetRoot.addEventListener('change', e => {
  if (e.target.id === 'f-file' && e.target.files && e.target.files[0]){
    const rd = new FileReader();
    rd.onload = () => { const ta = $('#f-json'); if (ta) ta.value = String(rd.result || ''); if (sheet) sheet.json = String(rd.result || ''); };
    rd.readAsText(e.target.files[0]);
  }
});

document.addEventListener('mouseover', e => {
  const hit = e.target.closest && e.target.closest('.chart-hit');
  if (hit) showTip(hit);
});
document.addEventListener('click', e => {
  if (!e.target.closest || !e.target.closest('.chart-hit')) $$('.chart-tip').forEach(x => { x.hidden = true; });
}, true);
document.addEventListener('keydown', e => { if (e.key === 'Escape' && sheet) closeSheet(); });
if (window.matchMedia){
  const mq = window.matchMedia('(prefers-color-scheme: dark)');
  if (mq.addEventListener) mq.addEventListener('change', () => { if (S.theme === 'auto') applyTheme(); });
}

/* ------------------------------------------------------------------ init */
function init(){
  resolveLang(); applyTheme();
  renderAll();
  setInterval(updateLive, 1000);
  if ('serviceWorker' in navigator){
    window.addEventListener('load', () => { navigator.serviceWorker.register('./sw.js').catch(() => {}); });
  }
  if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {});
}
init();

})();
