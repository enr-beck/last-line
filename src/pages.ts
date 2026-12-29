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
      id: 'de-7',
      topics: ['furniture', 'capital', 'instrument'],
      letters: 'AAAAABCEEGHIIKKMNOOORRSTTTT',
    },
    {
      id: 'de-8',
      topics: ['colour', 'bird', 'vegetable', 'number'],
      letters: 'ADDDDEEEGHIIKKKLNNOOOOORRSV',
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
      id: 'de-6',
      topics: ['weekday', 'planet', 'capital', 'colour', 'instrument', 'bird'],
      letters: 'AAAADEEEEEGGHIIJKMNNRRRRRSSSTTUWÄÜ',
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
      id: 'en-9',
      topics: ['capital', 'weekday', 'flower', 'fruit'],
      letters: 'AAAAAADDDEEEEGGHIILLLMNNOORRRSTTVWY',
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
