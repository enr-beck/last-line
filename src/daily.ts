/* The page of the day: which one it is, without the page. Every day at midnight, wherever the player is. */
import { DAILY } from './daily-pages.ts';
import type { LanguageId } from './lang/index.ts';
import type { FixedPage } from './pages.ts';
import type { Topic } from './words/index.ts';

/* The day of the first page, a month before the daily pages came, so that there was something to catch up on.
   After the last one it starts again from the front, about a year later. */
export const FIRST_DAY = new Date(2026, 11, 1, 12);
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

/* Whether the page of this day can be played: from the first day until today */
export const isPast = (id: string, now: Date) =>
  id === dayId(now) || (id >= dayId(FIRST_DAY) && id < dayId(now));

/* Every day has the same length there */
const inUtc = (date: Date) => Date.UTC(date.getFullYear(), date.getMonth(), date.getDate());

export function dailyPage(language: LanguageId, id: string): FixedPage | null {
  const date = dayOf(id);
  if (!date) return null;
  const list = dailyLines(language);
  const days = (inUtc(date) - inUtc(FIRST_DAY)) / LENGTH;
  /* Also right for a clock that is behind */
  const line = list[((days % list.length) + list.length) % list.length];
  if (!line) return null;
  const topics = line.split(' ');
  const letters = topics.pop() ?? '';
  return { id, topics: topics as Topic[], letters };
}
