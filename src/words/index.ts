/* The words of all languages. A new language needs its file and its place here. */
import type { LanguageId } from '../lang/index.ts';
import de from './de.ts';
import en from './en.ts';

export type Topic = keyof typeof de.topics;
/* The topics come from the German words, all other languages have to have exactly these */
export type WordFile = typeof de;
export interface Words {
  /* The type case, in this order */
  letters: string;
  spare: string;
  rare: string;
  topics: Readonly<Record<Topic, readonly string[]>>;
}

function read({ topics, ...rest }: WordFile): Words {
  const lists = Object.entries(topics).map(([topic, list]) => [topic, list.trim().split(/\s+/)]);
  return { ...rest, topics: Object.fromEntries(lists) as Words['topics'] };
}

export const WORDS: Readonly<Record<LanguageId, Words>> = { de: read(de), en: read(en) };
