/* The fixed pages in chapters, each from easy to difficult. Each language has its own, because they only work with its words.
   npm run pages finds new ones. Solved pages are saved under their id, so another page needs a new one,
   that was never used before: de-1 to de-33 and en-1 to en-34 are taken. */
import type { LanguageId } from './lang/index.ts';
import { count, type Given, type Page } from './rules.ts';
import type { Topic } from './words/index.ts';

export interface FixedPage {
  id: string;
  topics: readonly Topic[];
  /* What is in the type case, * is a blank */
  letters: string;
  given?: Given;
}

/* Chapter 1, without any special rule */
export const PAGES: Readonly<Record<LanguageId, readonly FixedPage[]>> = {
  de: [
    {
      id: 'de-12',
      topics: ['colour', 'mammal', 'capital'],
      letters: 'AABCDEGHILLOPRRSSSTUUU',
    },
    {
      id: 'de-13',
      topics: ['weekday', 'month', 'body', 'number'],
      letters: 'AAABDEEEEFGIIIKKMMNNNORRSTUU',
    },
    {
      id: 'de-14',
      topics: ['furniture', 'colour', 'body', 'planet'],
      letters: 'AABCEEEFIIIKLMNNNOPRRSTTTUW',
    },
    {
      id: 'de-15',
      topics: ['job', 'number', 'colour', 'mammal', 'planet'],
      letters: 'AAABEEEFFGHILNNNNPRRRRRSSTTTTUÄÜ',
    },
    {
      id: 'de-5',
      topics: ['month', 'country', 'vegetable', 'drink', 'body'],
      letters: 'ACEEEEEEEEGGHIIKLLMNNNOOPPRRRRST',
    },
    {
      id: 'de-11',
      topics: ['planet', 'mammal', 'instrument', 'relative', 'clothes', 'capital'],
      letters: 'AAAEEEEEEEEFFFGGHIIKLMMNORRSSSTU',
    },
  ],
  en: [
    {
      id: 'en-12',
      topics: ['furniture', 'body', 'number'],
      letters: 'ABCDEEEEHIIKNRRRSSSTUV',
    },
    {
      id: 'en-13',
      topics: ['month', 'planet', 'weekday', 'relative'],
      letters: 'AAABCDDEEEEIMMNNOPRRRRRRSSSTTUUVYY',
    },
    {
      id: 'en-14',
      topics: ['planet', 'number', 'instrument', 'mammal'],
      letters: 'AAAAEEGHIIILNNNOPRRSTTUV',
    },
    {
      id: 'en-15',
      topics: ['colour', 'month', 'planet', 'clothes', 'fruit'],
      letters: 'AAABCDEEEEEGHMNOPRRSSTTTTUVY',
    },
    {
      id: 'en-16',
      topics: ['month', 'country', 'drink', 'colour', 'body'],
      letters: 'ABBBCEEEEEILMMNNNOOOOPRRRSSTTTTW',
    },
    {
      id: 'en-6',
      topics: ['bird', 'country', 'number', 'weekday', 'capital', 'body'],
      letters: 'AAACCDDDDEEEEEHIILLNNOOORSSSTUVWY',
    },
  ],
};

/* Chapter 2: a blank stands for any letter, and no page works out without it. */
export const BLANK_PAGES: typeof PAGES = {
  de: [
    {
      id: 'de-16',
      topics: ['country', 'clothes', 'colour'],
      letters: 'AACEHHHILLLMNNNOSSSTTTU*',
    },
    {
      id: 'de-17',
      topics: ['job', 'furniture', 'colour', 'number'],
      letters: 'CEEEFGIIIKLLOOPRRSSTVWZ*',
    },
    {
      id: 'de-18',
      topics: ['bird', 'number', 'month', 'vegetable'],
      letters: 'AAAACEEHHJJLLNNNNNOORSSTUUW*',
    },
    {
      id: 'de-19',
      topics: ['drink', 'vegetable', 'colour', 'planet', 'weekday'],
      letters: 'AEEEEEEFGGIIIJKKOPPPRRRRSSSTTTUU*',
    },
    {
      id: 'de-20',
      topics: ['drink', 'capital', 'instrument', 'month', 'clothes'],
      letters: 'BCEEEEEEEEHHIIIKLLLLMMNNORSWZ*',
    },
    {
      id: 'de-21',
      topics: ['relative', 'fruit', 'number', 'capital', 'planet', 'job'],
      letters: 'AABCDDDEEEEEEEEHHHIIMMMMNRRRRRUZ*',
    },
  ],
  en: [
    {
      id: 'en-17',
      topics: ['country', 'tree', 'planet'],
      letters: 'AACCDEEEEHKLLMNNPRRRTUY*',
    },
    {
      id: 'en-18',
      topics: ['flower', 'number', 'instrument', 'colour'],
      letters: 'CCDDDEEGGHIIILLNOOOORRTTTTV*',
    },
    {
      id: 'en-19',
      topics: ['month', 'job', 'tree', 'number'],
      letters: 'AACEEEEEGLLLNNNOORSSTTUUV*',
    },
    {
      id: 'en-20',
      topics: ['country', 'relative', 'instrument', 'capital', 'colour'],
      letters: 'CCCDEEEEEEGIKLLLMNOORRSSUUUW*',
    },
    {
      id: 'en-21',
      topics: ['instrument', 'country', 'mammal', 'weekday', 'relative'],
      letters: 'AAABDDDEEEEIKKNNNSSSTTTUUUWY*',
    },
    {
      id: 'en-22',
      topics: ['job', 'capital', 'drink', 'colour', 'body', 'fruit'],
      letters: 'BDDEEIIIIKKLLLMMMMNSTTTUUVYY*',
    },
  ],
};

/* Chapter 3: in one line, a letter is given. */
export const GIVEN_PAGES: typeof PAGES = {
  de: [
    {
      id: 'de-22',
      topics: ['month', 'colour', 'vegetable'],
      letters: 'AAABEEGHIJKKLLLNNNOORRRRTUÜ',
      given: { line: 0, at: 2, letter: 'N' },
    },
    {
      id: 'de-23',
      topics: ['tool', 'capital', 'instrument', 'relative'],
      letters: 'AAACDEEEEEFFGHILLMMNOPRRRRSTU',
      given: { line: 2, at: 1, letter: 'R' },
    },
    {
      id: 'de-24',
      topics: ['colour', 'country', 'job', 'relative'],
      letters: 'AACCEEEEFHHHIKLMMNNNOOPRRTTTU',
      given: { line: 1, at: 2, letter: 'L' },
    },
    {
      id: 'de-25',
      topics: ['mammal', 'month', 'body', 'vegetable', 'colour'],
      letters: 'AAABEEHHIIKLLLMNOPRRRSTUZ',
      given: { line: 2, at: 3, letter: 'S' },
    },
    {
      id: 'de-26',
      topics: ['capital', 'weekday', 'body', 'fruit', 'number'],
      letters: 'ABBBCDEEEEEEEEHHIIIIIKLLMNNNORRSSSTTW',
      given: { line: 3, at: 5, letter: 'E' },
    },
    {
      id: 'de-27',
      topics: ['capital', 'month', 'colour', 'furniture', 'job', 'vegetable'],
      letters: 'AAAABCCEEGHHIIJKMMNNOOOPPRRRRSTUU',
      given: { line: 2, at: 2, letter: 'N' },
    },
  ],
  en: [
    {
      id: 'en-23',
      topics: ['colour', 'job', 'country'],
      letters: 'AAAABCDEEGHIIILMMNNOORRSTUU',
      given: { line: 1, at: 3, letter: 'I' },
    },
    {
      id: 'en-24',
      topics: ['number', 'weekday', 'job', 'mammal'],
      letters: 'AAAAADDDEEEEEGHIIKNNNNORRSSTUYY',
      given: { line: 0, at: 1, letter: 'I' },
    },
    {
      id: 'en-25',
      topics: ['fruit', 'body', 'capital', 'relative'],
      letters: 'ACCEEEFHHHIKLMNNNOOOPRRSSTTWY',
      given: { line: 1, at: 1, letter: 'I' },
    },
    {
      id: 'en-26',
      topics: ['capital', 'planet', 'bird', 'colour', 'weekday'],
      letters: 'AAACCDDEEEEEGHHIIIKNNNNNOOPPRSSTTTUUY',
      given: { line: 2, at: 3, letter: 'C' },
    },
    {
      id: 'en-27',
      topics: ['capital', 'relative', 'colour', 'number', 'job'],
      letters: 'AEEEEEFGIILMMMNOOPPRRRSTTUUUV',
      given: { line: 1, at: 4, letter: 'M' },
    },
    {
      id: 'en-28',
      topics: ['body', 'month', 'vegetable', 'flower', 'drink', 'number'],
      letters: 'ABCDDDDEEEEEFIIILMNNOOOOPPRRRSTTVWW',
      given: { line: 2, at: 1, letter: 'O' },
    },
  ],
};

/* Chapter 4: one topic is there twice and needs two different words. */
export const TWICE_PAGES: typeof PAGES = {
  de: [
    {
      id: 'de-28',
      topics: ['country', 'country', 'job'],
      letters: 'AACDEEEEEHIIKKLLMNNNNNORRRSTTWÄ',
    },
    {
      id: 'de-29',
      topics: ['tree', 'body', 'body', 'vegetable'],
      letters: 'BCDEEEHHHIIKLNNNNOORRSTTTU',
    },
    {
      id: 'de-30',
      topics: ['month', 'month', 'flower', 'country'],
      letters: 'AAAAABDEEEEEEIJKLLLLMMNNOPRRSSTTTU',
    },
    {
      id: 'de-31',
      topics: ['fruit', 'number', 'capital', 'capital', 'tree'],
      letters: 'AABCDDDEEEEEGHIILLLLMNNOOORRTTTW',
    },
    {
      id: 'de-32',
      topics: ['mammal', 'instrument', 'instrument', 'relative', 'country'],
      letters: 'AAACDDDEEEEFGGHIKLLLLNOPRSSSTUUZÜ',
    },
    {
      id: 'de-33',
      topics: ['weekday', 'weekday', 'vegetable', 'capital', 'month', 'drink'],
      letters: 'AABCEEEEFGGGHHIIIIKLMMMMNNOOPRRRRSSTTTW',
    },
  ],
  en: [
    {
      id: 'en-29',
      topics: ['mammal', 'country', 'country'],
      letters: 'AAAAABCDDEHILLLMNNORRSSSSTT',
    },
    {
      id: 'en-30',
      topics: ['number', 'tree', 'tree', 'weekday'],
      letters: 'AACDEEFHIILLNNOORSSTTTTUWWWY',
    },
    {
      id: 'en-31',
      topics: ['country', 'relative', 'body', 'body'],
      letters: 'ACDEFIIIKLMNNNOOPPRSSTTUUU',
    },
    {
      id: 'en-32',
      topics: ['instrument', 'drink', 'vegetable', 'month', 'month'],
      letters: 'ABBCCCDEEEEEEFHHIKLMMMPRRRSSTTTUUUWY',
    },
    {
      id: 'en-33',
      topics: ['clothes', 'number', 'number', 'weekday', 'mammal'],
      letters: 'AACDDEEFFGHHHIINOORRSTTUWY',
    },
    {
      id: 'en-34',
      topics: ['planet', 'mammal', 'mammal', 'capital', 'month', 'flower'],
      letters: 'AAABBBCCDDEEHHHIIIKLLMNNOORRRRTTU',
    },
  ],
};

export const chapters = (language: LanguageId) => [
  PAGES[language],
  BLANK_PAGES[language],
  GIVEN_PAGES[language],
  TWICE_PAGES[language],
];
export const allPages = (language: LanguageId) => chapters(language).flat();

/* A fixed or daily page as the rules want it */
export const toPage = ({ topics, letters, given }: FixedPage): Page => ({
  topics,
  stock: count([letters]),
  ...(given && { given }),
});
