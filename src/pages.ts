/* The fixed pages, from easy to difficult. Each language has its own, because they only work with its words.
   npm run pages finds new ones. Solved pages are saved under their id, so another page needs a new one. */
import type { LanguageId } from './lang/index.ts';
import type { Topic } from './words/index.ts';

export interface FixedPage {
  id: string;
  topics: readonly Topic[];
  /* What is in the type case */
  letters: string;
}

export const PAGES: Readonly<Record<LanguageId, readonly FixedPage[]>> = {
  de: [
    {
      id: 'de-1',
      topics: ['mammal', 'number', 'instrument'],
      letters: 'AAABFILMMNORSSTUUWZÖ',
    },
    {
      id: 'de-2',
      topics: ['number', 'fruit', 'furniture', 'capital'],
      letters: 'AACDEEEEEEFHHKLLLNOOPRSSSTTUV',
    },
    {
      id: 'de-3',
      topics: ['planet', 'drink', 'body', 'furniture'],
      letters: 'AABEEEFGIKNNNORRSSTUV',
    },
    {
      id: 'de-4',
      topics: ['tool', 'colour', 'weekday', 'country', 'month'],
      letters: 'AAABBEEEEEGIIIKLMMNNNOORRSSSSTWZZÄ',
    },
    {
      id: 'de-5',
      topics: ['month', 'country', 'vegetable', 'drink', 'body'],
      letters: 'ACEEEEEEEEGGHIIKLLMNNNOOPPRRRRST',
    },
    {
      id: 'de-6',
      topics: ['weekday', 'planet', 'capital', 'colour', 'instrument', 'bird'],
      letters: 'AAAADEEEEEGGHIIJKMNNRRRRRSSSTTUWÄÜ',
    },
  ],
  en: [
    {
      id: 'en-1',
      topics: ['month', 'fruit', 'colour'],
      letters: 'ABEEEELLMMNNOOPPRRRTUV',
    },
    {
      id: 'en-2',
      topics: ['relative', 'planet', 'instrument', 'drink'],
      letters: 'AAAABCEEGHIILNNPPSTUUVV',
    },
    {
      id: 'en-3',
      topics: ['instrument', 'vegetable', 'bird', 'body'],
      letters: 'ACEEEFGIIKLMNNORRRRRTTTU',
    },
    {
      id: 'en-4',
      topics: ['body', 'planet', 'country', 'colour', 'vegetable'],
      letters: 'AAAADEHIIKKKKLMNNOPPRRRRSTUUU',
    },
    {
      id: 'en-5',
      topics: ['number', 'weekday', 'job', 'tree', 'month'],
      letters: 'AAADEEEGIIILMNNOPRSSSTTTTUUUY',
    },
    {
      id: 'en-6',
      topics: ['bird', 'country', 'number', 'weekday', 'capital', 'body'],
      letters: 'AAACCDDDDEEEEEHIILLNNOOORSSSTUVWY',
    },
  ],
};
