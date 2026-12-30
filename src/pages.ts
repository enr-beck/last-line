/* The fixed pages, from easy to difficult. Each language has its own, because they only work with its words.
   npm run pages finds new ones. Solved pages are saved under their id, so another page needs a new one,
   that was never used before: de-1 to de-15 and en-1 to en-16 are taken. */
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
