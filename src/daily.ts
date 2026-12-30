/* The page of the day: which one it is, without the page. Every day at midnight, wherever the player is. */
import { DAILY } from './daily-pages.ts';
import type { LanguageId } from './lang/index.ts';
import type { FixedPage } from './pages.ts';
import type { Topic } from './words/index.ts';

/* The day of the first page. After the last one it starts again from the front, about a year later. */
const FIRST = Date.UTC(2026, 11, 30);
const LENGTH = 24 * 60 * 60 * 1000;
const ID = /^day-(\d{4})-(\d{2})-(\d{2})$/;

const lists = new Map<LanguageId, string[]>();
export function dailyLines(language: LanguageId): string[] {
  let list = lists.get(language);
  if (!list) lists.set(language, (list = DAILY[language].trim().split('\n')));
  return list;
}

const two = (n: number) => String(n).padStart(2, '0');
/* Daily pages are saved under this id, like the fixed ones under theirs. */
export const dayId = (date: Date) =>
  `day-${date.getFullYear()}-${two(date.getMonth() + 1)}-${two(date.getDate())}`;

/* Noon, so that the date stays the same when the clocks change. Null if it is the id of another page. */
export function dayOf(id: string): Date | null {
  const [, year, month, day] = ID.exec(id) ?? [];
  if (!year) return null;
  const date = new Date(Number(year), Number(month) - 1, Number(day), 12);
  return dayId(date) === id ? date : null;
}

export function dailyPage(language: LanguageId, id: string): FixedPage | null {
  const date = dayOf(id);
  if (!date) return null;
  const list = dailyLines(language);
  const days = (Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) - FIRST) / LENGTH;
  /* Also right for a clock that is behind */
  const line = list[((days % list.length) + list.length) % list.length];
  if (!line) return null;
  const topics = line.split(' ');
  const letters = topics.pop() ?? '';
  return { id, topics: topics as Topic[], letters };
}
