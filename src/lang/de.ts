/* German texts. Their structure is the model for all other languages. */
const de = {
  locale: 'de-DE',
  name: 'Deutsch',
  title: 'Wer hat das E?',
  start: {
    intro:
      'Finde zu jedem Thema ein Wort. Der Setzkasten muss für alle Zeilen reichen, also geh sparsam mit den Buchstaben um.',
    play: 'Spielen',
    resume: 'Weiterspielen',
    resumeShuffled: 'Gemischte Seite, angefangen',
    language: 'Sprache',
    scheme: 'Stil',
    schemes: { auto: 'Automatisch', light: 'Hell', dark: 'Dunkel' },
    progress: (n: number, all: number, masterpieces: number) =>
      `${n} von ${all} Seiten gesetzt` +
      (masterpieces
        ? `, ${masterpieces} ${masterpieces === 1 ? 'Meisterstück' : 'Meisterstücke'}`
        : ''),
    page: (n: number, state: 'new' | 'begun' | 'solved' | 'master') =>
      `Seite ${n}${{ new: '', begun: ', angefangen', solved: ', gesetzt', master: ', Meisterstück' }[state]}`,
    daily: 'Seite des Tages',
    dailyState: (day: string, state: 'new' | 'begun' | 'solved' | 'master') =>
      `Seite des Tages, ${day}${{ new: '', begun: ', angefangen', solved: ', gesetzt', master: ', Meisterstück' }[state]}`,
    chapter: (n: number) => `Kapitel ${n}`,
    files: 'Kapitel',
    /* The first chapter has no rule */
    chapters: [
      { name: 'Auftakt', rule: '' },
      { name: 'Das Blindstück', rule: 'Eine leere Letter steht für jeden Buchstaben.' },
      { name: 'Die Vorgabe', rule: 'In einer Zeile ist ein Buchstabe vorgegeben.' },
      {
        name: 'Der Doppelsatz',
        rule: 'Ein Thema kommt zweimal vor und braucht zwei verschiedene Wörter.',
      },
      {
        name: 'Die Ligatur',
        rule: 'Zwei Buchstaben sind zusammengegossen und gehen nur als Paar in ein Wort.',
      },
    ],
    solved: 'Gelöst',
    magpie: 'Elster verscheuchen',
    shuffle: 'Neu mischen',
    version: (v: string) => `Version ${v}`,
  },
  game: {
    home: 'Zum Start',
    page: (n: number) => `Seite ${n}`,
    shuffled: 'Gemischte Seite',
    lines: (n: number) => `${n} Zeilen, ein Setzkasten.`,
    /* The number of letters left over that makes a masterpiece */
    goal: (n: number) => (n ? `Meisterstück: höchstens ${n} übrig` : 'Meisterstück: nichts übrig'),
    best: (left: number) =>
      `Dein bestes Ergebnis: ${left} ${left === 1 ? 'Letter' : 'Lettern'} übrig.`,
    resumed: 'Weiter, wo du aufgehört hast. Mit „Seite neu“ fängst du von vorn an.',
    typeCase: 'Setzkasten',
    letter: (letter: string, n: number) => `${letter}, noch ${n}`,
    letterAsBlank: (letter: string) => `${letter}, keins mehr, mit dem Blindstück möglich`,
    blank: 'Blindstück',
    blankAs: (letter: string) => `Blindstück steht für ${letter}`,
    blankFree: 'Fehlt dir ein Buchstabe? Tippe ihn trotzdem an, das Blindstück springt einmal ein.',
    blankUsed: (letter: string) =>
      `Das Blindstück steht jetzt für ${letter}. Lösche den Buchstaben, dann ist es wieder frei.`,
    givenRule:
      'In einer Zeile ist ein Buchstabe vorgegeben. Dein Wort muss ihn genau an dieser Stelle haben.',
    given: (letter: string, n: number) =>
      `Der ${n}. Buchstabe in dieser Zeile ist vorgegeben: ${letter}.`,
    /* For screen readers, after the topic */
    place: (letter: string, n: number) => `${n}. Buchstabe ${letter}`,
    twiceRule: 'Ein Thema kommt zweimal vor. Finde dafür zwei verschiedene Wörter.',
    twice: (word: string) => `${word} steht schon in der anderen Zeile. Finde ein zweites Wort.`,
    ligatureRule: (pair: string) =>
      `${pair} ist in einem Stück gegossen. Es passt nur in ein Wort, in dem beide nebeneinander stehen.`,
    ligature: (pair: string, n: number) => `${pair} in einem Stück, noch ${n}`,
    ligatureUsed: (pair: string) =>
      `${pair} liegt jetzt in einem Stück in der Zeile. „Löschen“ nimmt beide zusammen heraus.`,
    letterJoined: (letter: string, pair: string) =>
      `${letter}, einzeln keins mehr, nur in einem Stück als ${pair}`,
    joined: (letter: string, pair: string) =>
      `Ein einzelnes ${letter} gibt es nicht mehr, nur ${pair} in einem Stück.`,
    isSet: 'gesetzt',
    set: 'Zeile setzen',
    delete: 'Löschen',
    clear: 'Zeile leeren',
    check: 'Geht das noch auf?',
    hint: 'Tipp',
    restart: 'Seite neu',
    next: 'Nächste Seite',
    lineIsSet: 'Diese Zeile ist gesetzt. Mit „Löschen“ öffnest du sie wieder.',
    used: (letter: string) => `Kein ${letter} mehr im Kasten.`,
    missing: (letter: string) => `Auf dieser Seite gibt es kein ${letter}.`,
    unknown: (word: string, topic: string) => `${word} steht für „${topic}“ nicht in der Liste.`,
    wordSet: (word: string) => `${word} ist gesetzt.`,
    solved: (left: number) =>
      `Seite fertig gesetzt, ${left} ${left === 1 ? 'Letter' : 'Lettern'} übrig.`,
    masterpiece: (left: number) =>
      `Ein Meisterstück! ${left ? `Nur ${left} ${left === 1 ? 'Letter' : 'Lettern'}` : 'Keine Letter'} übrig.`,
    share: 'Ergebnis teilen',
    shareText: (day: string, left: number, master: boolean, goal: number | null) =>
      `Wer hat das E? ${day}: ${left} ${left === 1 ? 'Letter' : 'Lettern'} übrig` +
      (master ? ', ein Meisterstück ★' : goal === null ? '' : ` (Meisterstück: höchstens ${goal})`),
    shareCopied: 'Dein Ergebnis ist kopiert. Füge es ein, wo du es teilen willst.',
    report: 'Wort melden',
    reportText: (word: string, topic: string) =>
      `Fehlendes Wort in „Wer hat das E?“ (Deutsch): ${word}, Thema „${topic}“`,
    reportCopied: 'Die Meldung ist kopiert. Schick sie an die Person, von der du das Spiel hast.',
    restarted: 'Alle Lettern liegen wieder im Kasten.',
    /* A limit instead of the number means that there are even more. */
    works: (n: number, limit: number, masterpiece: boolean) =>
      (n === 1
        ? 'Ja, mit den gesetzten Zeilen gibt es noch eine Lösung.'
        : `Ja, mit den gesetzten Zeilen gibt es noch ${n > limit ? `über ${limit}` : n} Lösungen.`) +
      (masterpiece ? ' Auch ein Meisterstück ist noch drin.' : ''),
    deadEnd: 'Nein, so geht es nicht mehr auf. Eine gesetzte Zeile muss wieder raus.',
    noHint: 'Kein Tipp möglich: So geht es nicht mehr auf. Öffne zuerst eine gesetzte Zeile.',
    startsWith: (topic: string, letter: string, length: number) =>
      `${topic}: Ein passendes Wort beginnt mit ${letter} und hat ${length} Buchstaben.`,
  },
  help: {
    title: 'So geht es',
    input:
      'Tippe die Lettern im Setzkasten an oder schreib auf der Tastatur. Enter setzt die Zeile, die Rücktaste löscht.',
    lines:
      'Mit den Pfeiltasten oder durch Antippen wechselst du die Zeile. „Löschen“ öffnet eine gesetzte Zeile wieder.',
    words:
      'Es zählen die Wörter aus der eingebauten Liste, in der Grundform und ohne Leerzeichen und Bindestriche.',
    blank:
      'In Kapitel 2 liegt ein Blindstück im Kasten. Es springt für einen Buchstaben ein, der fehlt, und ist unterstrichen.',
    given:
      'In Kapitel 3 ist in einer Zeile ein Buchstabe vorgegeben. Du tippst ihn mit, er kommt wie alle anderen aus dem Kasten.',
    twice:
      'In Kapitel 4 kommt ein Thema zweimal vor. Beide Zeilen brauchen verschiedene Wörter, welches wo steht, ist egal.',
    ligature:
      'In Kapitel 5 sind zwei Buchstaben in einem Stück gegossen. Tippe das Stück an oder schreib die Buchstaben nacheinander, dann springt es von selbst ein.',
    masterpiece:
      'Ein Meisterstück lässt möglichst wenige Lettern übrig. Wie viele es höchstens sein dürfen, steht oben auf der Seite. Es geht immer mit geläufigen Wörtern.',
  },
  topics: {
    colour: 'Farbe',
    month: 'Monat',
    weekday: 'Wochentag',
    number: 'Zahl bis zwölf',
    planet: 'Planet',
    country: 'Land in Europa',
    capital: 'Hauptstadt in Europa',
    fruit: 'Obst',
    vegetable: 'Gemüse',
    tree: 'Baum',
    body: 'Körperteil',
    instrument: 'Instrument',
    mammal: 'Säugetier',
    bird: 'Vogel',
    clothes: 'Kleidung',
    furniture: 'Möbel',
    relative: 'Verwandte Person',
    job: 'Beruf',
    tool: 'Werkzeug',
    drink: 'Getränk',
    flower: 'Blume',
  },
  calendar: {
    title: 'Frühere Tage',
    back: 'Zurück',
    earlier: 'Früher',
    later: 'Später',
  },
  changelog: {
    title: 'Was ist neu?',
    back: 'Zurück',
    unread: 'Ungelesen',
    unreadCount: (n: number) => `${n} ungelesen`,
    today: 'Heute',
    yesterday: 'Gestern',
    newer: 'Neuere',
    older: 'Ältere',
    page: (n: number, all: number) => `Seite ${n} von ${all}`,
  },
  update: { text: 'Es gibt eine neue Version.', reload: 'Neu laden' },
  /* Only in the app that was installed from the old address, see src/move */
  move: {
    title: 'Das E ist umgezogen',
    text: 'Das Spiel hat eine neue Adresse. Öffne sie hier, dann kommt dein Fortschritt mit. Danach kannst du es dort neu installieren und diese App löschen.',
    iphone:
      'Auf iPhone und iPad fängt eine neu installierte App von vorn an. Dort bleibt der Fortschritt im Browser.',
  },
  legal: { imprint: 'Impressum', privacy: 'Datenschutz' },
};

export default de;
export type Texts = typeof de;
