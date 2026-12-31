/* The fixed pages in chapters, each from easy to difficult. Each language has its own, because they only work with its words.
   npm run pages finds new ones. Solved pages are saved under their id, so another page needs a new one,
   that was never used before: de-1 to de-83 and en-1 to en-84 are taken. */
import type { LanguageId } from './lang/index.ts';
import { count, type Given, type Page } from './rules.ts';
import type { Topic } from './words/index.ts';

export interface FixedPage {
  id: string;
  topics: readonly Topic[];
  /* What is in the type case, * is a blank */
  letters: string;
  given?: Given;
  /* Two letters in one piece. They are not among the letters. */
  ligature?: string;
}

/* Chapter 1, without any special rule */
export const PAGES: Readonly<Record<LanguageId, readonly FixedPage[]>> = {
  de: [
    {
      id: 'de-34',
      topics: ['fruit', 'instrument', 'planet'],
      letters: 'AABBEEEEHIKMNNOOPRRRSSTTUU',
    },
    {
      id: 'de-35',
      topics: ['body', 'capital', 'vegetable'],
      letters: 'AACEGHHIKKLNNNNOPRRSSTTTZÜ',
    },
    {
      id: 'de-36',
      topics: ['clothes', 'vegetable', 'month', 'colour'],
      letters: 'AABBBDDEEEEEEEGHJLLLMNNOOOPRRSUVZ',
    },
    {
      id: 'de-37',
      topics: ['body', 'relative', 'number', 'tree'],
      letters: 'AADEEFHIILNNOPRSSTUUUWWZÜ',
    },
    {
      id: 'de-38',
      topics: ['planet', 'tool', 'weekday', 'job'],
      letters: 'AAACDEEEEGHILNNNNNORRRSSSTTTUUW',
    },
    {
      id: 'de-39',
      topics: ['number', 'fruit', 'colour', 'bird', 'month'],
      letters: 'AAAABCEEEEGHIIIKLLLLMNOPPRTTTU',
    },
    {
      id: 'de-40',
      topics: ['furniture', 'flower', 'weekday', 'instrument', 'capital'],
      letters: 'AAAAAAABBCEEEEFFGHHHIKKLMMNNNOORRRRRTU',
    },
    {
      id: 'de-41',
      topics: ['bird', 'body', 'country', 'planet', 'mammal'],
      letters: 'AAACDEEEFGIKKLLNNNNPRRSTUUWÖÜ',
    },
    {
      id: 'de-42',
      topics: ['weekday', 'furniture', 'country', 'tree', 'month', 'flower'],
      letters: 'AAAADEEEEEEFFGGHIIIIKKLLLMMNNNNNNNORRTW',
    },
    {
      id: 'de-43',
      topics: ['country', 'number', 'tool', 'relative', 'mammal', 'instrument'],
      letters: 'AACCCDEEEEEEEEEGGHHHIIKKLNOPRRSTTVWW',
    },
  ],
  en: [
    { id: 'en-35', topics: ['planet', 'job', 'capital'], letters: 'AACCEEHKLMMNOOOORRRSSTTTTTUUY' },
    { id: 'en-36', topics: ['colour', 'capital', 'body'], letters: 'AACDDEEGHHIIMNOOOORSTTW' },
    {
      id: 'en-37',
      topics: ['furniture', 'number', 'mammal', 'instrument'],
      letters: 'ABDDDEEEHHIKMNORRSTTTTTUWW',
    },
    {
      id: 'en-38',
      topics: ['body', 'drink', 'country', 'tree'],
      letters: 'AAAAABBCEEEEFFGILMNNOOORTU',
    },
    {
      id: 'en-39',
      topics: ['mammal', 'month', 'flower', 'weekday'],
      letters: 'AABDEEEEEIMMNNNOOOOPPRRRRSSTUVYY',
    },
    {
      id: 'en-40',
      topics: ['number', 'colour', 'vegetable', 'weekday', 'relative'],
      letters: 'AAADDDDDEEEEEEEGHILNNNNNPPRRSSVWYY',
    },
    {
      id: 'en-41',
      topics: ['drink', 'country', 'body', 'capital', 'clothes'],
      letters: 'AAEEEEHHIIKKLLMMMPRRSSTTTUUWYYY',
    },
    {
      id: 'en-42',
      topics: ['planet', 'flower', 'month', 'colour', 'tool'],
      letters: 'ABBBCCEEEEEILLLLMNNOOORRRRRSSTTUUUU',
    },
    {
      id: 'en-43',
      topics: ['bird', 'instrument', 'planet', 'country', 'clothes', 'furniture'],
      letters: 'AAAAAABBEEEEEFGGHIIILNNOOOPPRSSSTTY',
    },
    {
      id: 'en-44',
      topics: ['relative', 'number', 'weekday', 'tool', 'tree', 'month'],
      letters: 'AAAAADDDEFGHIIILLLMMNNNORRTTUYY',
    },
  ],
};

/* Chapter 2: a blank stands for any letter, and no page works out without it. */
export const BLANK_PAGES: typeof PAGES = {
  de: [
    {
      id: 'de-44',
      topics: ['country', 'month', 'clothes'],
      letters: 'AABCDEEEEHHIKKKLMNNNOORRTTT*',
    },
    { id: 'de-45', topics: ['body', 'colour', 'fruit'], letters: 'AABBEEEEEHHIMNNRRUW*' },
    {
      id: 'de-46',
      topics: ['flower', 'relative', 'weekday', 'planet'],
      letters: 'AADDDEEEEEEGILLMNNNNORRSTTUV*',
    },
    {
      id: 'de-47',
      topics: ['mammal', 'colour', 'capital', 'flower'],
      letters: 'AADEEKLLLMNNNOOOORRSU*',
    },
    {
      id: 'de-48',
      topics: ['weekday', 'relative', 'month', 'instrument'],
      letters: 'AABEEEGGIIJLLLMNNOORRRTTUU*',
    },
    {
      id: 'de-49',
      topics: ['fruit', 'capital', 'number', 'body', 'tool'],
      letters: 'AAABEEEEEEHHHLNNNNRRSSSSZZÜ*',
    },
    {
      id: 'de-50',
      topics: ['bird', 'month', 'planet', 'tree', 'weekday'],
      letters: 'AAADEEGHLMNNNNOOPRRRSSSSTTUZÄ*',
    },
    {
      id: 'de-51',
      topics: ['capital', 'country', 'tree', 'number', 'clothes'],
      letters: 'AAAABCCEEEEEEFHHIIILNNNORSSUZÜ*',
    },
    {
      id: 'de-52',
      topics: ['drink', 'number', 'mammal', 'colour', 'planet', 'vegetable'],
      letters: 'AABDDEEEEEEEEGKNORRRRRTTTZÜ*',
    },
    {
      id: 'de-53',
      topics: ['bird', 'furniture', 'month', 'clothes', 'planet', 'instrument'],
      letters: 'BEEEEEEEEEEGGGHIIIJMMNNNOOPRRTUVWZÜ*',
    },
  ],
  en: [
    { id: 'en-45', topics: ['colour', 'body', 'vegetable'], letters: 'BDEEEEEILNNOPPRRRRRVW*' },
    { id: 'en-46', topics: ['number', 'furniture', 'capital'], letters: 'ABDDEEFHIIKLMNNOORTT*' },
    {
      id: 'en-47',
      topics: ['instrument', 'weekday', 'month', 'country'],
      letters: 'AAAAABDDDDEEEEEGGLNNNORSSSTUUWYY*',
    },
    {
      id: 'en-48',
      topics: ['mammal', 'drink', 'colour', 'country'],
      letters: 'BDEEEEEEEGHIIKLMNNOOOOSSW*',
    },
    {
      id: 'en-49',
      topics: ['instrument', 'tree', 'body', 'drink'],
      letters: 'BCDEEEEEEEEILLMNORRRRS*',
    },
    {
      id: 'en-50',
      topics: ['furniture', 'month', 'number', 'capital', 'relative'],
      letters: 'AAABDEEEEFFGHHLMOORRRRTTTUUWY*',
    },
    {
      id: 'en-51',
      topics: ['tree', 'planet', 'instrument', 'number', 'fruit'],
      letters: 'AAAEEEEHHIILLLNOOPRRRRTTWW*',
    },
    {
      id: 'en-52',
      topics: ['weekday', 'flower', 'clothes', 'number', 'capital'],
      letters: 'AAAAADDEEEEEILMNNNORRSSTVWWWYY*',
    },
    {
      id: 'en-53',
      topics: ['country', 'fruit', 'planet', 'job', 'colour', 'drink'],
      letters: 'AAAAAAABEEGGMMMMNNNNNOOORRRRRSUUU*',
    },
    {
      id: 'en-54',
      topics: ['month', 'planet', 'weekday', 'tree', 'body', 'vegetable'],
      letters: 'AAAABBDDDEEEEFNNNOOOORRRRSSSUUUUWYY*',
    },
  ],
};

/* Chapter 3: in one line, a letter is given. */
export const GIVEN_PAGES: typeof PAGES = {
  de: [
    {
      id: 'de-54',
      topics: ['colour', 'mammal', 'month'],
      letters: 'AABBDEEEEGHIKLLLMNOPRRSSTUV',
      given: { line: 1, at: 1, letter: 'E' },
    },
    {
      id: 'de-55',
      topics: ['body', 'country', 'fruit'],
      letters: 'AAAACEEEGHIIJKLMNNOORRSTUW',
      given: { line: 2, at: 1, letter: 'A' },
    },
    {
      id: 'de-56',
      topics: ['capital', 'relative', 'number', 'job'],
      letters: 'ABCDEEEEEGHHIIKLLLLLNNNRRRSTUUU',
      given: { line: 3, at: 1, letter: 'I' },
    },
    {
      id: 'de-57',
      topics: ['bird', 'vegetable', 'instrument', 'capital'],
      letters: 'AACEEGHHIIIIILLLNNNNNOPPRSSTVWZ',
      given: { line: 2, at: 6, letter: 'E' },
    },
    {
      id: 'de-58',
      topics: ['job', 'body', 'country', 'flower'],
      letters: 'AAEEEEEFHIIIKKKLLLLLMNNOPRRT',
      given: { line: 1, at: 1, letter: 'O' },
    },
    {
      id: 'de-59',
      topics: ['planet', 'instrument', 'bird', 'clothes', 'number'],
      letters: 'AADEEEFFFGHHILLNNNOPRRSTTTUUVWZÖ',
      given: { line: 1, at: 6, letter: 'E' },
    },
    {
      id: 'de-60',
      topics: ['drink', 'planet', 'tool', 'capital', 'month'],
      letters: 'AAAABEEEEEEEEFFGHHIIKKMNNNOPRRRRSSSTTTUZ',
      given: { line: 2, at: 8, letter: 'E' },
    },
    {
      id: 'de-61',
      topics: ['colour', 'weekday', 'number', 'furniture', 'tool'],
      letters: 'AAAAABBCEEEGHIIIKLMNNPRSSSSTTTTTUZZ',
      given: { line: 4, at: 2, letter: 'N' },
    },
    {
      id: 'de-62',
      topics: ['weekday', 'clothes', 'tree', 'mammal', 'planet', 'country'],
      letters: 'AACCEEEEEEEFHHHIIIIILMNNNNNNOOPPRSSSTTTTUW',
      given: { line: 1, at: 3, letter: 'E' },
    },
    {
      id: 'de-63',
      topics: ['weekday', 'instrument', 'month', 'furniture', 'fruit', 'relative'],
      letters: 'AAABBBCCDEEEEEEEEHIKKKKLLLLMNNNNNOOOOPPRRSSST',
      given: { line: 4, at: 2, letter: 'R' },
    },
  ],
  en: [
    {
      id: 'en-55',
      topics: ['body', 'tree', 'colour'],
      letters: 'ADDEEEEEHKLLLMNNNOOPPRSTU',
      given: { line: 1, at: 3, letter: 'O' },
    },
    {
      id: 'en-56',
      topics: ['drink', 'number', 'body'],
      letters: 'ADDEEEEGHIIKKLMNNNORSTTU',
      given: { line: 0, at: 3, letter: 'K' },
    },
    {
      id: 'en-57',
      topics: ['clothes', 'colour', 'tool', 'capital'],
      letters: 'BCDDDEEEEGGHHIIIIILLNNORSSSTUV',
      given: { line: 2, at: 4, letter: 'E' },
    },
    {
      id: 'en-58',
      topics: ['relative', 'instrument', 'weekday', 'furniture'],
      letters: 'AABCDDEEEEEHIKLNNOOPRSSSTTUUWYY',
      given: { line: 3, at: 4, letter: 'E' },
    },
    {
      id: 'en-59',
      topics: ['vegetable', 'planet', 'job', 'instrument'],
      letters: 'AAAAACEEEEGHIIIIKLNNNORRRRSSSTTTTUUW',
      given: { line: 0, at: 2, letter: 'T' },
    },
    {
      id: 'en-60',
      topics: ['planet', 'mammal', 'tree', 'country', 'weekday'],
      letters: 'AAAAADDEEEEEEGHILLLMNNNNOPRRSSSTUVWWY',
      given: { line: 1, at: 2, letter: 'N' },
    },
    {
      id: 'en-61',
      topics: ['month', 'number', 'mammal', 'fruit', 'body'],
      letters: 'AAABBCCEEEGIMNOOOOPRRRTTUU',
      given: { line: 4, at: 2, letter: 'M' },
    },
    {
      id: 'en-62',
      topics: ['capital', 'country', 'planet', 'flower', 'job'],
      letters: 'AABDEEIIILLLMNNOOPPRRSSSSTTTUUUV',
      given: { line: 1, at: 1, letter: 'O' },
    },
    {
      id: 'en-63',
      topics: ['number', 'fruit', 'drink', 'month', 'weekday', 'clothes'],
      letters: 'AAABBDEEEEEEEFGIIIIIIIKLMNNNNNORRRRSSTVVY',
      given: { line: 0, at: 2, letter: 'V' },
    },
    {
      id: 'en-64',
      topics: ['flower', 'colour', 'furniture', 'month', 'country', 'relative'],
      letters: 'AABDDDEEEEEGIIIIKLLMNNOOOOPRRSSTTTTUUV',
      given: { line: 1, at: 2, letter: 'D' },
    },
  ],
};

/* Chapter 4: one topic is there twice and needs two different words. */
export const TWICE_PAGES: typeof PAGES = {
  de: [
    { id: 'de-64', topics: ['mammal', 'colour', 'colour'], letters: 'ABBEEEGHHILLLNNNOORSTTUZ' },
    {
      id: 'de-65',
      topics: ['country', 'country', 'fruit'],
      letters: 'AAABBDEEEEGIIIKLLNNORRRSTUW',
    },
    {
      id: 'de-66',
      topics: ['drink', 'drink', 'capital', 'weekday'],
      letters: 'AAABCDEEGHIIIIKLLLMMNNNORRSTUUÖ',
    },
    {
      id: 'de-67',
      topics: ['planet', 'planet', 'job', 'tree'],
      letters: 'AABBCEEEHHIKMMNNNNNPRRRSSSTUUUUV',
    },
    {
      id: 'de-68',
      topics: ['tool', 'tool', 'month', 'country'],
      letters: 'AABDEEEEEEEEEGHIKKLLMNNOPRRSSSSSTÄ',
    },
    {
      id: 'de-69',
      topics: ['mammal', 'body', 'job', 'number', 'number'],
      letters: 'BDEEEEEEFFGHIIIKLNNNOPPRSSTUÜ',
    },
    {
      id: 'de-70',
      topics: ['number', 'weekday', 'weekday', 'drink', 'vegetable'],
      letters: 'AAABBCDEEEEEFGHIIKLLNNNNNNOOOOORRSSST',
    },
    {
      id: 'de-71',
      topics: ['vegetable', 'instrument', 'month', 'month', 'bird'],
      letters: 'AAABCEFGHHIIIIIJKKLLLLNOORSTTUUUÖ',
    },
    {
      id: 'de-72',
      topics: ['instrument', 'body', 'body', 'relative', 'weekday', 'tree'],
      letters: 'ABBBCCCEEEEEEGGHHIIIKKKLLMNNORTTTUUW',
    },
    {
      id: 'de-73',
      topics: ['capital', 'capital', 'flower', 'furniture', 'planet', 'tree'],
      letters: 'AACDDEEGHHHIKKKLLNNNNOOOOPRRRSSSTUUUUW',
    },
  ],
  en: [
    {
      id: 'en-65',
      topics: ['mammal', 'country', 'country'],
      letters: 'AAAAABDEEEEGHILLNNNOPRRRSTU',
    },
    { id: 'en-66', topics: ['country', 'country', 'job'], letters: 'AAACDEFHIILLNNOOOPRRSSSTTTTV' },
    {
      id: 'en-67',
      topics: ['capital', 'body', 'relative', 'relative'],
      letters: 'AADDDEEEEHHIIKLLMMNPPSSSSTTTUU',
    },
    {
      id: 'en-68',
      topics: ['tree', 'weekday', 'weekday', 'mammal'],
      letters: 'AAAAADDDDEEFHHIKNOPRRRSTTTUYY',
    },
    {
      id: 'en-69',
      topics: ['bird', 'colour', 'colour', 'month'],
      letters: 'AACCDDEEGHILLLMNOOORRTVW',
    },
    {
      id: 'en-70',
      topics: ['flower', 'drink', 'instrument', 'instrument', 'planet'],
      letters: 'AAAAABDDEEGIKLLMNNOORRRRRSTTTUUWYY',
    },
    {
      id: 'en-71',
      topics: ['body', 'body', 'month', 'fruit', 'flower'],
      letters: 'AAAAABDDDEFFFGGIIILLLNNNOPRSTUU',
    },
    {
      id: 'en-72',
      topics: ['tree', 'colour', 'capital', 'number', 'number'],
      letters: 'AABCDDEEEEEFILNOPPPRRRSTTUUV',
    },
    {
      id: 'en-73',
      topics: ['fruit', 'weekday', 'weekday', 'flower', 'capital', 'tool'],
      letters: 'AAAAABCCDDDDEEEEEHILLMMNPPRSSSSTTTUUUWYYY',
    },
    {
      id: 'en-74',
      topics: ['clothes', 'job', 'planet', 'planet', 'drink', 'month'],
      letters: 'AAAEEEEGHHIIKMNNNOPRRRSTTTTUUUY',
    },
  ],
};

/* Chapter 5: two letters are cast in one piece, and no page works out without it. */
export const LIGATURE_PAGES: typeof PAGES = {
  de: [
    {
      id: 'de-74',
      topics: ['weekday', 'bird', 'body'],
      letters: 'AAADEEEEGHIKKLLMMMNOSSSUU',
      ligature: 'ST',
    },
    {
      id: 'de-75',
      topics: ['colour', 'body', 'furniture'],
      letters: 'ABEEHHIIKLMNNOPRRSUZ',
      ligature: 'CK',
    },
    {
      id: 'de-76',
      topics: ['drink', 'furniture', 'planet', 'weekday'],
      letters: 'AAADEEEGIIILMNNORRSSSTTTTUWW',
      ligature: 'CH',
    },
    {
      id: 'de-77',
      topics: ['fruit', 'clothes', 'weekday', 'body'],
      letters: 'AAABDEEEEEFGGKLMNNNNNOOPRRRSUW',
      ligature: 'ST',
    },
    {
      id: 'de-78',
      topics: ['planet', 'tool', 'body', 'fruit'],
      letters: 'AACEEEFGHHLNNNRRRSSSTTUUWZZ',
      ligature: 'EI',
    },
    {
      id: 'de-79',
      topics: ['instrument', 'furniture', 'clothes', 'number', 'weekday'],
      letters: 'AAAACDDDDEEEGHHHKLLMNORRSSSSSTTUUU',
      ligature: 'EI',
    },
    {
      id: 'de-80',
      topics: ['relative', 'capital', 'country', 'number', 'tool'],
      letters: 'AADEEEEEGIIIKLLMNNNOORSSUW',
      ligature: 'CH',
    },
    {
      id: 'de-81',
      topics: ['instrument', 'month', 'country', 'tree', 'bird'],
      letters: 'AAABCCDEEEGGHKLLLOPPPRSSSSTUUUWZ',
      ligature: 'EI',
    },
    {
      id: 'de-82',
      topics: ['fruit', 'number', 'job', 'body', 'colour', 'country'],
      letters: 'AABBCDEEEEEEEFHIIIIIMMMNNNPRRRRSTTUÄ',
      ligature: 'CK',
    },
    {
      id: 'de-83',
      topics: ['relative', 'weekday', 'number', 'clothes', 'mammal', 'planet'],
      letters: 'AAAACCEEEEFGHHIKLMMNNNNNNOPSTTTUÜ',
      ligature: 'TZ',
    },
  ],
  en: [
    {
      id: 'en-75',
      topics: ['bird', 'month', 'country'],
      letters: 'AAAABDEEGHIIILLMNNNORRTTUUUV',
      ligature: 'ST',
    },
    {
      id: 'en-76',
      topics: ['capital', 'tool', 'body'],
      letters: 'AABCDDEEEHILLOPPRRTTUU',
      ligature: 'ST',
    },
    {
      id: 'en-77',
      topics: ['month', 'tree', 'weekday', 'furniture'],
      letters: 'AAAABDDEEEEEFIIILMMMPRRRRSSTY',
      ligature: 'CH',
    },
    {
      id: 'en-78',
      topics: ['mammal', 'number', 'weekday', 'flower'],
      letters: 'ADDEEEGIIMNOOOPPRRRSSSSUUVY',
      ligature: 'TH',
    },
    {
      id: 'en-79',
      topics: ['capital', 'country', 'fruit', 'relative'],
      letters: 'AAAAAACDEEHIMMNNPRRRSTTTUUU',
      ligature: 'ST',
    },
    {
      id: 'en-80',
      topics: ['body', 'capital', 'job', 'month', 'number'],
      letters: 'AAABBBCDEEEEEEFFFIIIILMMNRRRRTV',
      ligature: 'ST',
    },
    {
      id: 'en-81',
      topics: ['weekday', 'body', 'relative', 'flower', 'number'],
      letters: 'AAABDDDEEFHIILLLMMORRSUVYY',
      ligature: 'TH',
    },
    {
      id: 'en-82',
      topics: ['body', 'planet', 'colour', 'month', 'capital'],
      letters: 'AAABDEEEEEEEEHIIMMMNNPPRRSSSTTTTTTUW',
      ligature: 'CH',
    },
    {
      id: 'en-83',
      topics: ['furniture', 'fruit', 'planet', 'body', 'bird', 'weekday'],
      letters: 'AACCDDDEEEEGGHLLNNNNOPRSSUUUUVWY',
      ligature: 'CK',
    },
    {
      id: 'en-84',
      topics: ['planet', 'job', 'tool', 'number', 'month', 'flower'],
      letters: 'AACCDEEEEHIILLMMNNOPRRRRRRTUUUUY',
      ligature: 'TH',
    },
  ],
};

export const chapters = (language: LanguageId) => [
  PAGES[language],
  BLANK_PAGES[language],
  GIVEN_PAGES[language],
  TWICE_PAGES[language],
  LIGATURE_PAGES[language],
];
export const allPages = (language: LanguageId) => chapters(language).flat();

/* A fixed or daily page as the rules want it */
export const toPage = ({ topics, letters, given, ligature }: FixedPage): Page => ({
  topics,
  stock: { ...count([letters]), ...(ligature && { [ligature]: 1 }) },
  ...(given && { given }),
});
