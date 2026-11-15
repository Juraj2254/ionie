/**
 * ionie: anketa i prijava za testiranje (Google Forms).
 *
 * Kako pokrenuti:
 *   1. U Google Drive postavi ionie-anketa-screens.png i ionie-anketa-brand.png.
 *   2. Otvori https://script.google.com → Novi projekt → zalijepi cijelu ovu datoteku.
 *   3. Odaberi funkciju "napraviAnketu" → Pokreni → dopusti pristup (Forms, Drive, Sheets).
 *   4. U zapisniku izvršavanja (Execution log) su poveznice na anketu, prijavu i tablicu odgovora.
 *
 * Tekst forme generira build_gs.py iz anketa.md. Ne uređuj tekst ovdje, nego u anketa.md.
 */
var DATA = {
 "survey": {
  "title": "Kako planirate radni dan?",
  "intro": "Poštovani,\n\nova anketa dio je istraživanja za završni rad na preddiplomskom studiju digitalnog marketinga Sveučilišta Algebra Bernays. Cilj je saznati kako studenti i mladi stručnjaci planiraju radni dan, koje alate pri tome koriste i kako im se čini nova aplikacija za planiranje, ionie. Vaši odgovori pomoći će odlučiti kako će aplikacija izgledati i kako će se o njoj komunicirati.\n\nIspunjavanje traje oko 7 minuta. Anketa je anonimna, a odgovori se koriste samo za potrebe istraživanja i obrađuju se skupno. Točnih i netočnih odgovora nema. Sudjelovanje je dobrovoljno i u svakom trenutku možete odustati.\n\nZa pitanja se možete javiti na juraj.vesligaj@gmail.com.\n\nHvala vam na vremenu!\n\nJuraj Vešligaj\n\n*Uvodni film (na vrhu obje forme, iznad privole):* „ionie: find when you glow”, https://youtu.be/j9TxNJoWsDI (engleski, YouTube neizlistano, 71 s)",
  "items": [
   {
    "k": "consent",
    "id": "P0",
    "title": "Imam najmanje 18 godina i pristajem sudjelovati u istraživanju.",
    "options": [
     "Da"
    ],
    "other": false,
    "required": true
   },
   {
    "k": "page",
    "title": "Kako planirate dan",
    "desc": "",
    "image": ""
   },
   {
    "k": "checkbox",
    "id": "P1",
    "title": "Kako najčešće planirate radni dan?",
    "options": [
     "Ne planiram",
     "U glavi",
     "Na papiru ili u bilježnici",
     "U digitalnom kalendaru (Google Calendar, Outlook…)",
     "U aplikaciji za zadatke (Notion, Todoist, TickTick…)"
    ],
    "other": true,
    "required": true
   },
   {
    "k": "choice",
    "id": "P2",
    "title": "Koliko često koristite aplikacije za planiranje ili produktivnost?",
    "options": [
     "Nikad",
     "Rjeđe od jednom mjesečno",
     "Nekoliko puta mjesečno",
     "Jednom tjedno",
     "Nekoliko puta tjedno",
     "Svaki dan"
    ],
    "other": false,
    "required": true
   },
   {
    "k": "scale",
    "id": "P3",
    "title": "Zadovoljan/a sam načinom na koji trenutno planiram dan.",
    "options": [],
    "other": false,
    "required": true
   },
   {
    "k": "choice",
    "id": "P4",
    "title": "Koliko vam često najvažniji zadatak dana ostane neobavljen?",
    "options": [
     "Nikad",
     "Rijetko",
     "Ponekad",
     "Često",
     "Gotovo uvijek"
    ],
    "other": false,
    "required": true
   },
   {
    "k": "choice",
    "id": "P5",
    "title": "Plaćate li neku aplikaciju za planiranje ili produktivnost?",
    "options": [
     "Ne",
     "Da, do 5 € mjesečno",
     "Da, 5–10 € mjesečno",
     "Da, više od 10 € mjesečno"
    ],
    "other": false,
    "required": true
   },
   {
    "k": "page",
    "title": "Energija tijekom dana",
    "desc": "",
    "image": ""
   },
   {
    "k": "choice",
    "id": "P6",
    "title": "U koje doba dana najlakše obavljate zahtjevne zadatke?",
    "options": [
     "Ujutro (do 12 h)",
     "Oko podneva (12–15 h)",
     "Poslijepodne (15–19 h)",
     "Navečer (nakon 19 h)",
     "Ovisi o danu",
     "Ne znam"
    ],
    "other": false,
    "required": true
   },
   {
    "k": "scale",
    "id": "P7",
    "title": "Kad planiram dan, uzimam u obzir koliko ću energije imati u pojedinom dijelu dana.",
    "options": [],
    "other": false,
    "required": true
   },
   {
    "k": "page",
    "title": "Aplikacija ionie",
    "desc": "",
    "image": ""
   },
   {
    "k": "text",
    "id": "P8",
    "title": "Aplikacija se zove „ionie”. Što mislite, čemu služi?",
    "options": [],
    "other": false,
    "required": false
   },
   {
    "k": "page",
    "title": "Kako radi ionie",
    "desc": "Aplikacija ionie dvaput vas dnevno pita kako stojite s energijom. Odgovor traje oko 10 sekundi. Iz tih odgovora aplikacija uči kad ste najspremniji za zahtjevan posao i ujutro predlaže termin za najvažniji zadatak dana. Jednom tjedno dobivate pregled svoje energije po dijelovima dana.",
    "image": "screens.png"
   },
   {
    "k": "scale",
    "id": "P9",
    "title": "Aplikacija ionie pomogla bi mi da zahtjevne zadatke radim u pravo vrijeme.",
    "options": [],
    "other": false,
    "required": true
   },
   {
    "k": "scale",
    "id": "P10",
    "title": "Aplikacija ionie čini mi se jednostavnom za korištenje.",
    "options": [],
    "other": false,
    "required": true
   },
   {
    "k": "scale",
    "id": "P11",
    "title": "Kratka procjena energije dvaput dnevno bila bi mi prihvatljiva.",
    "options": [],
    "other": false,
    "required": true
   },
   {
    "k": "scale",
    "id": "P12",
    "title": "Isprobao/la bih aplikaciju ionie kad bude dostupna.",
    "options": [],
    "other": false,
    "required": true
   },
   {
    "k": "choice",
    "id": "P13",
    "title": "Koja bi vam funkcija bila najkorisnija?",
    "options": [
     "Prijedlog termina za najvažniji zadatak",
     "Tjedni pregled energije",
     "Podsjetnici za procjenu energije",
     "Pregled energije kroz duže razdoblje",
     "Nijedna"
    ],
    "other": false,
    "required": true
   },
   {
    "k": "checkbox",
    "id": "P14",
    "title": "Što bi vas moglo odbiti od korištenja ovakve aplikacije?",
    "options": [
     "Nemam vremena za upisivanje",
     "Ne vjerujem da procjena energije išta govori",
     "Brinem se za privatnost podataka",
     "Već koristim drugu aplikaciju",
     "Previše obavijesti",
     "Ne vidim korist za sebe"
    ],
    "other": true,
    "required": true
   },
   {
    "k": "choice",
    "id": "P15",
    "title": "Koliko biste mjesečno platili za ovakvu aplikaciju?",
    "options": [
     "Ništa, koristio/la bih samo besplatnu verziju",
     "Do 2 €",
     "2–5 €",
     "5–10 €",
     "Više od 10 €"
    ],
    "other": false,
    "required": true
   },
   {
    "k": "page",
    "title": "Kako do vas dolaze nove aplikacije",
    "desc": "",
    "image": ""
   },
   {
    "k": "checkbox3",
    "id": "P16",
    "title": "Na kojim društvenim mrežama provodite najviše vremena?",
    "options": [
     "Instagram",
     "TikTok",
     "LinkedIn",
     "YouTube",
     "Facebook",
     "Reddit",
     "Discord",
     "X"
    ],
    "other": true,
    "required": true
   },
   {
    "k": "checkbox",
    "id": "P17",
    "title": "Kako najčešće saznate za novu aplikaciju?",
    "options": [
     "Preporuka prijatelja ili kolega",
     "Objave i videi na društvenim mrežama",
     "Kreatori sadržaja koje pratim",
     "Studentske grupe (WhatsApp, Facebook, Discord)",
     "App Store ili Google Play",
     "Oglasi",
     "Članci i newsletteri"
    ],
    "other": true,
    "required": true
   },
   {
    "k": "choice",
    "id": "P18",
    "title": "Što bi vas najlakše nagovorilo da isprobate novu aplikaciju?",
    "options": [
     "Kratak video koji pokazuje kako radi",
     "Iskustvo nekoga tko je koristi",
     "Zanimljiva činjenica iz znanosti povezana s aplikacijom",
     "Besplatno probno razdoblje",
     "Preporuka osobe koju pratim",
     "Usporedba s aplikacijama koje već znam"
    ],
    "other": false,
    "required": true
   },
   {
    "k": "choice",
    "id": "P19",
    "title": "Koji ton komunikacije vam najviše odgovara za ovakvu aplikaciju?",
    "options": [
     "Opušten i duhovit",
     "Stručan i informativan",
     "Motivacijski",
     "Kratak i minimalistički"
    ],
    "other": false,
    "required": true
   },
   {
    "k": "page",
    "title": "Vizualni identitet",
    "desc": "Ovako izgleda vizualni identitet aplikacije.",
    "image": "brand.png"
   },
   {
    "k": "scale",
    "id": "P20",
    "title": "Vizualni identitet aplikacije ionie mi se sviđa.",
    "options": [],
    "other": false,
    "required": true
   },
   {
    "k": "choice",
    "id": "P21",
    "title": "Kako ste došli do ove ankete?",
    "options": [
     "WhatsApp",
     "Facebook grupa",
     "LinkedIn",
     "Instagram",
     "Osobna poruka"
    ],
    "other": true,
    "required": true
   },
   {
    "k": "page",
    "title": "O vama",
    "desc": "",
    "image": ""
   },
   {
    "k": "choice",
    "id": "P22",
    "title": "Koliko imate godina?",
    "options": [
     "Manje od 20",
     "20–22",
     "23–25",
     "26–28",
     "Više od 28"
    ],
    "other": false,
    "required": true
   },
   {
    "k": "choice",
    "id": "P23",
    "title": "Spol",
    "options": [
     "Žensko",
     "Muško",
     "Ne želim odgovoriti"
    ],
    "other": false,
    "required": true
   },
   {
    "k": "choice",
    "id": "P24",
    "title": "Trenutno ste:",
    "options": [
     "Student/ica",
     "Zaposlen/a",
     "Student/ica i zaposlen/a",
     "Ništa od navedenog"
    ],
    "other": false,
    "required": true
   },
   {
    "k": "choice",
    "id": "P25",
    "title": "Područje studija ili rada:",
    "options": [
     "Digitalni marketing",
     "Drugo područje marketinga ili komunikacija",
     "Informatika",
     "Ekonomija i poslovanje"
    ],
    "other": true,
    "required": true
   },
   {
    "k": "choice",
    "id": "P26",
    "title": "Kakav vam je raspored?",
    "options": [
     "Fiksno radno vrijeme",
     "Fleksibilno radno vrijeme",
     "Rad u smjenama",
     "Raspored predavanja"
    ],
    "other": true,
    "required": true
   }
  ],
  "confirm": "Hvala vam što ste ispunili anketu!\n\nŽelite li 14 dana besplatno isprobati aplikaciju ionie? Prijavite se ovdje: {PRIJAVA_URL}\n\nPrijava je odvojena od ankete, pa vaši odgovori ostaju anonimni.\n\n---"
 },
 "signup": {
  "title": "Prijava za testiranje aplikacije ionie",
  "intro": "Testiranje traje 14 dana, od 23. studenoga do 6. prosinca 2026. Prvi i zadnji dan ispunjavate kratak upitnik od pet pitanja, za koji vam treba oko dvije minute. Između toga aplikacija vas dvaput dnevno pita kako stojite s energijom, a koliko ćete je koristiti, odlučujete sami. Na kraju dobivate svoj osobni pregled energije za tih 14 dana.\n\nE-adresa služi samo za slanje poveznice i uputa za testiranje.",
  "items": [
   {
    "k": "email",
    "id": "T1",
    "title": "E-adresa",
    "options": [],
    "other": false,
    "required": true
   },
   {
    "k": "text",
    "id": "T2",
    "title": "Ime",
    "options": [],
    "other": false,
    "required": false
   },
   {
    "k": "choice",
    "id": "T3",
    "title": "Na kojem biste uređaju koristili aplikaciju?",
    "options": [
     "iPhone",
     "Android",
     "Računalo"
    ],
    "other": false,
    "required": true
   }
  ]
 }
};

var VIDEO_URL = 'https://www.youtube.com/watch?v=j9TxNJoWsDI'; // uvodni film, YouTube (neizlistano)

var SCALE_LOW = 'Uopće se ne slažem';
var SCALE_HIGH = 'U potpunosti se slažem';

function napraviAnketu() {
  var folder = DriveApp.createFolder('ionie anketa');

  // 1. Prijava za testiranje (zasebno, kako bi anketa ostala anonimna)
  var signup = FormApp.create(DATA.signup.title);
  signup.setDescription(DATA.signup.intro);
  addItems_(signup, DATA.signup.items, null);
  addVideo_(signup);
  signup.setConfirmationMessage('Hvala! Upute za testiranje stižu vam e-poštom prije 23. studenoga.');
  publish_(signup);

  // 2. Anketa
  var form = FormApp.create(DATA.survey.title);
  form.setDescription(DATA.survey.intro);
  form.setProgressBar(true);
  form.setCollectEmail(false);
  form.setAllowResponseEdits(false);
  form.setShowLinkToRespondAgain(false);
  addItems_(form, DATA.survey.items, findImages_());
  addVideo_(form);
  form.setConfirmationMessage(DATA.survey.confirm.replace('{PRIJAVA_URL}', signup.getPublishedUrl()));
  publish_(form);

  // 3. Tablice s odgovorima
  var ss = SpreadsheetApp.create('ionie anketa (odgovori)');
  form.setDestination(FormApp.DestinationType.SPREADSHEET, ss.getId());
  var ss2 = SpreadsheetApp.create('ionie prijava za testiranje (odgovori)');
  signup.setDestination(FormApp.DestinationType.SPREADSHEET, ss2.getId());

  [form.getId(), signup.getId(), ss.getId(), ss2.getId()].forEach(function (id) {
    DriveApp.getFileById(id).moveTo(folder);
  });

  var url = form.getPublishedUrl();
  Logger.log('ANKETA (za dijeljenje): ' + url);
  try { Logger.log('ANKETA (kratka poveznica): ' + form.shortenFormUrl(url)); } catch (e) {}
  Logger.log('ANKETA (uređivanje): ' + form.getEditUrl());
  Logger.log('PRIJAVA: ' + signup.getPublishedUrl());
  Logger.log('ODGOVORI: ' + ss.getUrl());
}

function addVideo_(form) {
  var v = form.addVideoItem().setVideoUrl(VIDEO_URL).setTitle('ionie: find when you glow')
    .setWidth(320).setAlignment(FormApp.Alignment.CENTER); // 320: na mobitelu bez obrezivanja
  form.moveItem(v.getIndex(), 0);
}

function addItems_(form, items, images) {
  items.forEach(function (it) {
    var item;
    switch (it.k) {
      case 'page':
        var pb = form.addPageBreakItem().setTitle(it.title);
        if (it.desc) pb.setHelpText(it.desc);
        if (it.image && images && images[it.image]) {
          form.addImageItem().setImage(images[it.image]).setAlignment(FormApp.Alignment.CENTER);
        }
        return;
      case 'consent':
        item = form.addCheckboxItem().setTitle(it.title).setChoiceValues(it.options);
        break;
      case 'checkbox':
      case 'checkbox3':
        item = form.addCheckboxItem().setTitle(it.title).setChoiceValues(it.options);
        if (it.other) item.showOtherOption(true);
        if (it.k === 'checkbox3') {
          item.setValidation(FormApp.createCheckboxValidation()
            .setHelpText('Odaberite najviše tri odgovora.').requireSelectAtMost(3).build());
        }
        break;
      case 'choice':
        item = form.addMultipleChoiceItem().setTitle(it.title).setChoiceValues(it.options);
        if (it.other) item.showOtherOption(true);
        break;
      case 'scale':
        item = form.addScaleItem().setTitle(it.title).setBounds(1, 7).setLabels(SCALE_LOW, SCALE_HIGH);
        break;
      case 'email':
        item = form.addTextItem().setTitle(it.title).setValidation(
          FormApp.createTextValidation().setHelpText('Upišite ispravnu e-adresu.').requireTextIsEmail().build());
        break;
      default:
        item = form.addTextItem().setTitle(it.title);
    }
    item.setRequired(!!it.required);
  });
}

function findImages_() {
  // Slike su u Driveu pod imenima ionie-anketa-*.png
  var out = {};
  ['screens.png', 'brand.png'].forEach(function (name) {
    var files = DriveApp.getFilesByName('ionie-anketa-' + name);
    if (files.hasNext()) out[name] = files.next().getBlob();
    else Logger.log('Slika ionie-anketa-' + name + ' nije pronađena: umetni je ručno.');
  });
  return out;
}

function publish_(form) {
  try { form.setPublished(true); } catch (e) { /* starije forme su objavljene automatski */ }
}
