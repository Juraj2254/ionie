/**
 * Dorada postojeće ankete prema komentarima mentora (15. 11. 2026.).
 * Mijenja živu formu na mjestu (poveznice ostaju iste). Radi samo dok anketa nema odgovora.
 * Pokrenuto 15. 11. 2026. u 17:51 (0 odgovora prije izmjene); pregled() poslije potvrdio sve izmjene.
 * Pokretanje: Apps Script projekt ankete → ova datoteka → funkcija doradi → Pokreni. pregled() samo ispisuje stanje.
 */
var FORM_ID = '1GP_-kSe-y9fIMNZZWStyVKmLTDIJNWDNYimIBTa4NOY';

function pregled() {
  var f = FormApp.openById(FORM_ID);
  Logger.log('odgovora: ' + f.getResponses().length);
  f.getItems().forEach(function (it, i) {
    var s = i + ' ' + it.getType() + ' | ' + it.getTitle();
    try { s += ' | ' + it.asMultipleChoiceItem().getChoices().map(function (c) { return c.getValue(); }).join(' / '); } catch (e) {}
    try { s += ' | ' + it.asCheckboxItem().getChoices().map(function (c) { return c.getValue(); }).join(' / '); } catch (e) {}
    if (it.getHelpText()) s += ' || ' + it.getHelpText();
    Logger.log(s);
  });
  Logger.log('POTVRDA: ' + f.getConfirmationMessage());
  Logger.log('e-adrese: ' + f.collectsEmail() + ', prima odgovore: ' + f.isAcceptingResponses());
}

function doradi() {
  var f = FormApp.openById(FORM_ID);
  if (f.getResponses().length > 0) throw new Error('Anketa već ima odgovore: ne mijenjam je.');

  function find(start) {
    var hit = f.getItems().filter(function (x) { return x.getTitle().indexOf(start) === 0; });
    if (hit.length !== 1) throw new Error('Ne nalazim (ili ih je više): ' + start);
    return hit[0];
  }

  // P0: pristanak se poziva na uvodni tekst iznad
  find('Imam najmanje 18 godina').asCheckboxItem()
    .setTitle('Pročitao/la sam uvodni tekst, imam najmanje 18 godina i pristajem sudjelovati u istraživanju.');

  // P1: „Ne planiram” se ne smije moći označiti uz druge odgovore → jedan odgovor (glavni način)
  var oldP1 = find('Kako najčešće planirate radni dan?');
  var idx = oldP1.getIndex();
  var p1 = f.addMultipleChoiceItem()
    .setTitle('Kako najčešće planirate radni dan?')
    .setHelpText('Ako koristite više načina, odaberite onaj koji koristite najčešće.')
    .setChoiceValues(['Ne planiram', 'U glavi', 'Na papiru ili u bilježnici',
      'U digitalnom kalendaru (Google Calendar, Outlook…)', 'U aplikaciji za zadatke (Notion, Todoist, TickTick…)'])
    .showOtherOption(true).setRequired(true);
  f.moveItem(p1.getIndex(), idx);
  f.deleteItem(oldP1);

  // P2: razredi bez preklapanja
  find('Koliko često koristite aplikacije za planiranje').asMultipleChoiceItem().setChoiceValues([
    'Nikad', 'Rjeđe od jednom tjedno', '1–2 dana u tjednu', '3–5 dana u tjednu', '6–7 dana u tjednu']);

  // P5 i P15: iznosi kao cijene u trgovinama aplikacija, svaki iznos pripada jednom razredu
  find('Plaćate li neku aplikaciju').asMultipleChoiceItem().setChoiceValues([
    'Ne', 'Da, do 4,99 € mjesečno', 'Da, 5,00–9,99 € mjesečno', 'Da, 10 € mjesečno ili više']);
  find('Koliko biste mjesečno platili').asMultipleChoiceItem().setChoiceValues([
    'Ništa, koristio/la bih samo besplatnu verziju', 'Do 1,99 €', '2,00–4,99 €', '5,00–9,99 €', '10 € ili više']);

  // Stranica prije P9–P12: jasno što ispitanik ocjenjuje
  find('Kako radi ionie').setHelpText(
    'Aplikacija ionie dvaput vas dnevno pita kako stojite s energijom. Odgovor traje oko 10 sekundi. ' +
    'Iz tih odgovora aplikacija uči kad ste najspremniji za zahtjevan posao i ujutro predlaže termin za najvažniji zadatak dana. ' +
    'Jednom tjedno dobivate pregled svoje energije po dijelovima dana.\n\n' +
    'Ispod su zasloni aplikacije, a kako radi prikazuje i film na prvoj stranici. ' +
    'Aplikaciju još niste koristili, pa u sljedećim pitanjima ocjenjujete opis i zaslone.');

  // Poruka nakon slanja: makni zaostali separator s kraja
  f.setConfirmationMessage(f.getConfirmationMessage().replace(/\s*-{3,}\s*$/, ''));

  pregled();
}
