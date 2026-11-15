# Kako postaviti anketu (10 minuta)

## 1. Slike u Google Drive
U Google Driveu napravi mapu **ionie-anketa-slike** i u nju povuci `screens.png` i `brand.png` (mapa `img/`).

## 2. Napravi formu skriptom
1. Otvori https://script.google.com → **Novi projekt**.
2. Obriši sve u editoru i zalijepi cijeli `ionie-anketa.gs`.
3. Gore odaberi funkciju **napraviAnketu** → **Pokreni**.
4. Dopusti pristup (Google će upozoriti da aplikacija nije provjerena: Napredno → Idi na projekt). Skripta radi samo na tvom računu.
5. Dolje u **Zapisniku izvršavanja** su poveznice: anketa za dijeljenje, kratka poveznica, uređivanje, prijava i tablica odgovora.

U Driveu nastaje mapa **ionie anketa** s obje forme i obje tablice odgovora.

## 3. Brendiranje (u editoru forme → ikona palete „Tema”)
Google ne dopušta da se tema postavi skriptom, pa ovo ide ručno, jednom za svaku formu:

| Postavka | Vrijednost |
|---|---|
| Zaglavlje (Header) | `img/header.png` (1600 × 400) |
| Boja teme | prilagođena: `#FFB81C` (sodium) |
| Pozadina | najsvjetlija ponuđena nijansa (najbliže Cosmic Latte `#FFF8E7`) |
| Font naslova | Nunito ili najbliži zaobljeni font s popisa; ako ga nema, „Lexend” |
| Font pitanja i teksta | isti |

U postavkama forme provjeri: **Prikupljanje e-adresa: isključeno** (anketa je anonimna) i **Ograniči na jedan odgovor: isključeno** (inače ispitanik mora biti prijavljen u Google).

## 4. Poveznice po kanalu
U editoru → tri točkice → **Dohvati unaprijed ispunjenu vezu** → u pitanju P21 odaberi kanal → **Dohvati vezu**. Napravi po jednu za WhatsApp, Facebook, LinkedIn, Instagram i osobne poruke. Tako se u poglavlju 4 vidi koliko je ispitanika došlo iz kojeg kanala.

Kasnije `ionie.io/anketa` može preusmjeravati na anketu.

## 5. Prije objave
Ispuni anketu jednom sam i obriši taj odgovor u kartici **Odgovori**.

## Promjene teksta
Tekst se mijenja u `../anketa.md`, zatim `python3 -I build_gs.py` napravi novu skriptu.
