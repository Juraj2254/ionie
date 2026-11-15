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
var DATA = /*__DATA__*/null;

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
