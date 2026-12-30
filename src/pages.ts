/* The fixed pages, from easy to difficult. Each language has its own, because they only work with its words.
   npm run pages finds new ones. Solved pages are saved under their id, so another page needs a new one,
   that was never used before: de-1 to de-11 and en-1 to en-11 are taken. */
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
      id: 'de-7',
      topics: ['furniture', 'capital', 'instrument'],
      letters: 'AAAAABCEEGHIIKKMNOOORRSTTTT',
    },
    {
      id: 'de-10',
      topics: ['planet', 'weekday', 'bird', 'body'],
      letters: 'AAADEEEGGILLMNNNNNORSSSSTTUUZ',
    },
    {
      id: 'de-9',
      topics: ['country', 'clothes', 'tool', 'weekday'],
      letters: 'AAAABCDEEEEEFGGHIIKLMNRRRRSSTTTZÄÄ',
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
      id: 'de-11',
      topics: ['planet', 'mammal', 'instrument', 'relative', 'clothes', 'capital'],
      letters: 'AAAEEEEEEEEFFFGGHIIKLMMNORRSSSTU',
    },
  ],
  en: [
    {
      id: 'en-7',
      topics: ['number', 'colour', 'drink'],
      letters: 'ACCDEEEHLNOPPPPRSSSSTTTVW',
    },
    {
      id: 'en-8',
      topics: ['relative', 'body', 'furniture', 'country'],
      letters: 'AABCDEEEEEGGILLNNNRRRSTVY',
    },
    {
      id: 'en-10',
      topics: ['country', 'number', 'mammal', 'furniture'],
      letters: 'AAABDEEEEFGHHHIKLLLOOOOPPRRRRSTTU',
    },
    {
      id: 'en-11',
      topics: ['capital', 'planet', 'month', 'clothes', 'tree'],
      letters: 'AAABDEEEHILLLMNOPPRRSSSTTUVY',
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
