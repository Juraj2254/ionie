/**
 * Croatian strings. The only place Croatian appears.
 *
 * Business logic stays language-agnostic (CONTEXT.md §2), so the rules engine
 * returns structured reasons and this file turns them into text. Adding a
 * second locale means adding a sibling file, not touching the engine.
 *
 * Register: this is participant-facing product copy, not academic prose. The
 * terminology rules in CLAUDE.md ("programsko rješenje", third person, no
 * anglicisms) govern the thesis text, not this file. Plain, warm, second
 * person is correct here.
 *
 * Hard constraint, from research/audience-research.md:219 — nothing here may
 * suggest detection, diagnosis, screening or treatment of any condition. No
 * severity language, no risk framing, no "you may be experiencing".
 */

import type { Reason, TaskType } from '../lib/rules/types'

export const hr = {
  common: {
    continue: 'Dalje',
    back: 'Natrag',
    save: 'Spremi',
    loading: 'Učitavanje…',
    error: 'Nešto nije u redu. Pokušaj ponovno.',
  },

  auth: {
    signInTitle: 'Prijava',
    signUpTitle: 'Otvaranje računa',
    email: 'Adresa e-pošte',
    password: 'Lozinka',
    signIn: 'Prijavi se',
    signUp: 'Otvori račun',
    switchToSignUp: 'Nemaš račun? Otvori ga.',
    switchToSignIn: 'Već imaš račun? Prijavi se.',
  },

  checkIn: {
    title: 'Kako si sada?',
    kssLabel: 'Koliko si pospan/a u ovom trenutku?',
    /** Åkerstedt & Gillberg (1990), nine points. Anchors on odd steps only. */
    kssScale: {
      1: 'Izrazito budan/na',
      2: '',
      3: 'Budan/na',
      4: '',
      5: 'Ni budan/na ni pospan/a',
      6: '',
      7: 'Pospan/a, ali bez napora da ostanem budan/na',
      8: '',
      9: 'Vrlo pospan/a, teško ostajem budan/na',
    } as Record<number, string>,
    sleepLabel: 'Kako si spavao/la protekle noći?',
    sleepScale: {
      1: 'Vrlo loše',
      2: 'Loše',
      3: 'Osrednje',
      4: 'Dobro',
      5: 'Vrlo dobro',
    } as Record<number, string>,
    submit: 'Pošalji',
    alreadyToday: 'Danas si već unio/la procjenu.',
  },

  recommendation: {
    title: 'Prijedlog za sada',
    basedOn: 'Na temelju',
    taskType: {
      deep: 'Zahtjevan rad',
      shallow: 'Lakši zadaci',
      admin: 'Administrativni poslovi',
      recovery: 'Predah',
    } as Record<TaskType, string>,
    taskDescription: {
      deep: 'Dobar trenutak za nešto što traži koncentraciju — učenje, pisanje, rješavanje složenog zadatka.',
      shallow: 'Bolje nešto lakše — pregled bilježaka, sređivanje materijala, kratki zadaci.',
      admin: 'Vrijeme za rutinu — e-pošta, papirologija, planiranje, sitni poslovi.',
      recovery: 'Predah je sada korisniji od rada. Kratka šetnja, odmor, san.',
    } as Record<TaskType, string>,
  },

  adherence: {
    title: 'Prošli prijedlog',
    question: 'Jesi li tada radio/la ono što je bilo predloženo?',
    yes: 'Da',
    partly: 'Djelomično',
    no: 'Ne',
    /** No judgement either way. Answering honestly is what matters. */
    note: 'Nema točnog odgovora — zanima nas samo što se stvarno dogodilo.',
  },

  who5: {
    title: 'Kratki upitnik o dobrobiti',
    intro: 'Pet tvrdnji o protekla dva tjedna. Odaberi ono što najbolje opisuje kako si se osjećao/la.',
    scale: {
      5: 'Cijelo vrijeme',
      4: 'Većinu vremena',
      3: 'Više od polovice vremena',
      2: 'Manje od polovice vremena',
      1: 'Ponekad',
      0: 'Nikad',
    } as Record<number, string>,
  },

  history: {
    title: 'Tvoji unosi',
    empty: 'Još nema unosa.',
  },

  consent: {
    title: 'Privola',
    withdraw: 'Privolu možeš povući u bilo kojem trenutku.',
  },
} as const

const PHASE_LABELS: Record<string, string> = {
  peak: 'jutro, razdoblje najveće koncentracije',
  trough: 'rano poslijepodne, uobičajen pad',
  rebound: 'kasno poslijepodne, ponovni uspon',
  night: 'večer i noć',
}

/**
 * Render one reason for the "Na temelju" block.
 *
 * This is the pattern taken from Focuzed's onboarding — the reasoning shown as
 * content rather than hidden. See analysis/focuzed-teardown.md.
 */
export function renderReason(reason: Reason): string {
  switch (reason.key) {
    case 'kss':
      return `Tvoja procjena pospanosti: ${reason.value} od 9`
    case 'phase':
      return `Doba dana: ${PHASE_LABELS[String(reason.value)] ?? String(reason.value)}`
    case 'sleepQuality':
      return `Kvaliteta sna: ${hr.checkIn.sleepScale[Number(reason.value)]?.toLowerCase() ?? reason.value}`
    case 'sleepDemotion':
      return 'Prijedlog je ublažen jer si spavao/la slabije nego inače'
  }
}
