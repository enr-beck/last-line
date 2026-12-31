/* English texts, same structure as de.ts. */
import type { Texts } from './de.ts';

const en: Texts = {
  locale: 'en-GB',
  name: 'English',
  title: 'Who Took the E?',
  start: {
    intro:
      'Find a word for every topic. The type case has to last for all lines, so go easy on the letters.',
    play: 'Play',
    resume: 'Continue',
    resumeShuffled: 'Shuffled page, begun',
    language: 'Language',
    scheme: 'Style',
    schemes: { auto: 'Automatic', light: 'Light', dark: 'Dark' },
    progress: (n, all, masterpieces) =>
      `${n} of ${all} pages set` +
      (masterpieces
        ? `, ${masterpieces} ${masterpieces === 1 ? 'masterpiece' : 'masterpieces'}`
        : ''),
    page: (n, state) =>
      `Page ${n}${{ new: '', begun: ', begun', solved: ', set', master: ', masterpiece' }[state]}`,
    daily: 'Page of the day',
    dailyState: (day, state) =>
      `Page of the day, ${day}${{ new: '', begun: ', begun', solved: ', set', master: ', masterpiece' }[state]}`,
    chapter: (n) => `Chapter ${n}`,
    files: 'Chapters',
    chapters: [
      { name: 'The opening', rule: '' },
      { name: 'The blank', rule: 'A letter without a face stands for any other.' },
      { name: 'The given letter', rule: 'In one line, one letter is already decided.' },
      { name: 'The double', rule: 'One topic is there twice and needs two different words.' },
      {
        name: 'The ligature',
        rule: 'Two letters are cast together and only go into a word as a pair.',
      },
    ],
    solved: 'Solved',
    magpie: 'Shoo the magpie away',
    shuffle: 'Shuffle',
    version: (v) => `Version ${v}`,
  },
  game: {
    home: 'To the start',
    page: (n) => `Page ${n}`,
    shuffled: 'Shuffled page',
    lines: (n) => `${n} lines, one type case.`,
    goal: (n) => (n ? `Masterpiece: at most ${n} left` : 'Masterpiece: none left'),
    best: (left) => `Your best result: ${left} ${left === 1 ? 'letter' : 'letters'} left.`,
    resumed: 'Go on where you left off. “Start over” begins from scratch.',
    typeCase: 'Type case',
    letter: (letter, n) => `${letter}, ${n} left`,
    letterAsBlank: (letter) => `${letter}, none left, possible with the blank`,
    blank: 'Blank',
    blankAs: (letter) => `The blank stands for ${letter}`,
    blankFree: 'Is a letter missing? Tap it anyway, the blank steps in once.',
    blankUsed: (letter) =>
      `The blank now stands for ${letter}. Delete that letter and it is free again.`,
    givenRule: 'In one line, a letter is given. Your word must have it in exactly that place.',
    given: (letter, n) => `Letter ${n} in this line is given: ${letter}.`,
    place: (letter, n) => `letter ${n} is ${letter}`,
    twiceRule: 'One topic is there twice. Find two different words for it.',
    twice: (word) => `${word} is already in the other line. Find a second word.`,
    ligatureRule: (pair) =>
      `${pair} is cast in one piece. It only fits into a word that has both side by side.`,
    ligature: (pair, n) => `${pair} in one piece, ${n} left`,
    ligatureUsed: (pair) =>
      `${pair} is now in the line, in one piece. “Delete” takes out both together.`,
    letterJoined: (letter, pair) => `${letter}, no single one left, only in one piece as ${pair}`,
    joined: (letter, pair) => `There is no single ${letter} left, only ${pair} in one piece.`,
    isSet: 'set',
    set: 'Set line',
    delete: 'Delete',
    clear: 'Clear line',
    check: 'Can this still work out?',
    hint: 'Hint',
    restart: 'Start over',
    next: 'Next page',
    lineIsSet: 'This line is set. “Delete” opens it again.',
    used: (letter) => `No ${letter} left in the type case.`,
    missing: (letter) => `There is no ${letter} on this page.`,
    unknown: (word, topic) => `${word} is not in the list for “${topic}”.`,
    wordSet: (word) => `${word} is set.`,
    solved: (left) => `The page is set, with ${left} ${left === 1 ? 'letter' : 'letters'} left.`,
    masterpiece: (left) =>
      `A masterpiece! ${left ? `Only ${left} ${left === 1 ? 'letter' : 'letters'}` : 'No letters'} left.`,
    share: 'Share result',
    shareText: (day, left, master, goal) =>
      `Who Took the E? ${day}: ${left} ${left === 1 ? 'letter' : 'letters'} left` +
      (master ? ', a masterpiece ★' : goal === null ? '' : ` (masterpiece: at most ${goal})`),
    shareCopied: 'Your result is copied. Paste it wherever you want to share it.',
    report: 'Report word',
    reportText: (word, topic) =>
      `Missing word in “Who Took the E?” (English): ${word}, topic “${topic}”`,
    reportCopied: 'The report is copied. Send it to the person who gave you the game.',
    restarted: 'All letters are back in the type case.',
    works: (n, limit, masterpiece) =>
      (n === 1
        ? 'Yes, with the lines that are set there is one solution left.'
        : `Yes, with the lines that are set there are ${n > limit ? `over ${limit}` : n} solutions left.`) +
      (masterpiece ? ' A masterpiece is still possible, too.' : ''),
    deadEnd: 'No, this cannot work out any more. A line that is set has to go.',
    noHint: 'No hint possible: this cannot work out any more. Open a line that is set first.',
    startsWith: (topic, letter, length) =>
      `${topic}: one fitting word starts with ${letter} and has ${length} letters.`,
  },
  help: {
    title: 'How to play',
    input:
      'Tap the letters in the type case, or type on the keyboard. Enter sets the line, backspace deletes.',
    lines:
      'Change the line with the arrow keys or by tapping it. “Delete” opens a line again that is set.',
    words:
      'Words count if they are in the built-in list, in their basic form and without spaces and hyphens. British and American spellings are both right.',
    blank:
      'In chapter 2, there is a blank in the type case. It steps in for one letter that is missing, and is underlined.',
    given:
      'In chapter 3, a letter is given in one line. You type it as well, it comes from the type case like all others.',
    twice:
      'In chapter 4, one topic is there twice. Both lines need different words, and it does not matter which one is where.',
    ligature:
      'In chapter 5, two letters are cast in one piece. Tap that piece, or type the letters one after the other and it steps in by itself.',
    masterpiece:
      'A masterpiece leaves as few letters as possible. How many it may be at most is at the top of the page. Common words are always enough.',
  },
  topics: {
    colour: 'Colour',
    month: 'Month',
    weekday: 'Day of the week',
    number: 'Number up to twelve',
    planet: 'Planet',
    country: 'Country in Europe',
    capital: 'Capital in Europe',
    fruit: 'Fruit',
    vegetable: 'Vegetable',
    tree: 'Tree',
    body: 'Part of the body',
    instrument: 'Instrument',
    mammal: 'Mammal',
    bird: 'Bird',
    clothes: 'Clothes',
    furniture: 'Furniture',
    relative: 'Relative',
    job: 'Job',
    tool: 'Tool',
    drink: 'Drink',
    flower: 'Flower',
  },
  calendar: {
    title: 'Earlier days',
    back: 'Back',
    earlier: 'Earlier',
    later: 'Later',
  },
  changelog: {
    title: 'What’s new?',
    back: 'Back',
    unread: 'Unread',
    unreadCount: (n) => `${n} unread`,
    today: 'Today',
    yesterday: 'Yesterday',
    newer: 'Newer',
    older: 'Older',
    page: (n, all) => `Page ${n} of ${all}`,
  },
  update: { text: 'There is a new version.', reload: 'Reload' },
  /* Only in the app that was installed from the old address, see src/move */
  move: {
    title: 'The E has moved',
    text: 'The game has a new address. Open it here, and your progress comes along. You can then install it there again and delete this app.',
    iphone:
      'On iPhone and iPad, a newly installed app starts from the beginning. The progress stays in the browser there.',
  },
  legal: { imprint: 'Imprint', privacy: 'Privacy' },
};

export default en;
