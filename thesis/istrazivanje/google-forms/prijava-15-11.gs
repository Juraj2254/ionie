/**
 * Prijava za testiranje: 17 dana (23. 11. – 9. 12. 2026.) i obavezna potvrda punoljetnosti.
 * Mijenja živu formu na mjestu (poveznica ostaje ista).
 */
function doradiPrijavu() {
  var files = DriveApp.getFilesByName('Prijava za testiranje aplikacije ionie');
  var forms = [];
  while (files.hasNext()) { var f = files.next(); if (f.getMimeType() === MimeType.GOOGLE_FORMS) forms.push(f); }
  if (forms.length !== 1) throw new Error('Pronađeno formi: ' + forms.length);
  var form = FormApp.openById(forms[0].getId());
  Logger.log('PRIJAVA, odgovora prije izmjene: ' + form.getResponses().length);

  form.setDescription(
    'Testiranje traje 17 dana, od ponedjeljka 23. studenoga do srijede 9. prosinca 2026. ' +
    'Prvi i zadnji dan ispunjavate kratak upitnik od pet pitanja, za koji vam trebaju oko dvije minute. ' +
    'Između toga aplikacija vas dvaput dnevno, u 10 i u 16 sati, pita kako stojite s energijom, a to traje oko 10 sekundi. ' +
    'Molimo vas da te provjere ne propustite prva tri dana (23.–25. 11.) i zadnja tri dana (7.–9. 12.). ' +
    'Ostale dane aplikaciju koristite koliko želite. Na kraju dobivate svoj osobni pregled energije.\n\n' +
    'Prijave su otvorene do nedjelje 22. studenoga. E-adresa služi samo za slanje poveznice i uputa za testiranje.');

  var exists = form.getItems().some(function (it) { return it.getTitle().indexOf('Imam najmanje 18 godina') === 0; });
  if (!exists) {
    var age = form.addCheckboxItem().setTitle('Imam najmanje 18 godina.').setChoiceValues(['Da']).setRequired(true);
    var firstQuestion = form.getItems().filter(function (it) { return it.getType() !== FormApp.ItemType.VIDEO; })[0];
    form.moveItem(age.getIndex(), firstQuestion.getIndex());
  }
  form.setConfirmationMessage('Hvala! Upute za testiranje stižu vam e-poštom u nedjelju 22. studenoga.');

  form.getItems().forEach(function (it, i) { Logger.log(i + ' ' + it.getType() + ' | ' + it.getTitle() + (it.getType() == FormApp.ItemType.CHECKBOX || it.getType() == FormApp.ItemType.MULTIPLE_CHOICE || it.getType() == FormApp.ItemType.TEXT ? ' | obavezno: ' + (it.getType() == FormApp.ItemType.CHECKBOX ? it.asCheckboxItem().isRequired() : it.getType() == FormApp.ItemType.TEXT ? it.asTextItem().isRequired() : it.asMultipleChoiceItem().isRequired()) : '')); });
  Logger.log('OPIS: ' + form.getDescription());
  Logger.log('URL: ' + form.getPublishedUrl());
}
