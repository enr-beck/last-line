/* The words of all languages. A new language needs its file and its place here. */
import type { LanguageId } from '../lang/index.ts';
import de from './de.ts';
import en from './en.ts';

export type Topic = keyof typeof de.topics;
/* The topics come from the German words, all other languages have to have exactly these */
export type WordFile = Omit<typeof de, 'uncommon'> & { uncommon: Partial<Record<Topic, string>> };
export type Topics = Readonly<Record<Topic, readonly string[]>>;
export interface Words {
  /* The type case, in this order */
  letters: string;
  spare: string;
  rare: string;
  /* Pairs of letters that many words have, for the chapter with ligatures */
  ligatures: string;
  /* All words that count */
  topics: Topics;
  /* The ones that players can be expected to think of */
  common: { topics: Topics };
}

const split = (list = '') => list.trim().split(/\s+/);

function read({ topics, uncommon, ...rest }: WordFile): Words {
  const names = Object.keys(topics) as Topic[];
  const collect = (list: (topic: Topic) => string[]) =>
    Object.fromEntries(names.map((topic) => [topic, list(topic)])) as unknown as Topics;
  const all = collect((topic) => split(topics[topic]));
  const common = collect((topic) => {
    const left = new Set(split(uncommon[topic]));
    return all[topic].filter((word) => !left.has(word));
  });
  return { ...rest, topics: all, common: { topics: common } };
}

export const WORDS: Readonly<Record<LanguageId, Words>> = { de: read(de), en: read(en) };
