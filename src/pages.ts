/* The fixed pages in chapters, each from easy to difficult. Each language has its own, because they only work with its words.
   npm run pages finds new ones. Solved pages are saved under their id, so another page needs a new one,
   that was never used before: de-1 to de-21 and en-1 to en-22 are taken. */
import type { LanguageId } from './lang/index.ts';
import type { Topic } from './words/index.ts';

export interface FixedPage {
  id: string;
  topics: readonly Topic[];
  /* What is in the type case, * is a blank */
  letters: string;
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

export const chapters = (language: LanguageId) => [PAGES[language], BLANK_PAGES[language]];
export const allPages = (language: LanguageId) => chapters(language).flat();
