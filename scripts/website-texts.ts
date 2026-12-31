/* What softcapgames.com says about the game. Numbers come from the code, so they are always right. */
import type { LanguageId } from '../src/lang/index.ts';
import { allPages } from '../src/pages.ts';

const pages = allPages('de').length;

interface WebsiteTexts {
  /* On the start page of the website, too */
  text: string;
  facts: string[];
  /* Describes the first picture */
  alt: string;
  features: { title: string; text: string }[];
  /* Captions of the pictures in the size of a phone */
  screens: { check: string; solved: string; pages: string };
}

export const texts: Record<LanguageId, WebsiteTexts> = {
  de: {
    text: 'Finde zu jedem Thema ein Wort. Alle Zeilen kommen aus demselben Setzkasten, und der hat von jedem Buchstaben nur ein paar. Wer das E zu früh verschwendet, bekommt die letzte Zeile nicht mehr voll.',
    facts: ['Worträtsel', 'Allein', `${pages} Seiten und jeden Tag eine neue`],
    alt: 'Eine Seite mit fünf Themen, zwei Zeilen sind schon gesetzt. Darunter der Setzkasten mit den übrigen Lettern.',
    features: [
      {
        title: 'Ein Setzkasten für alles',
        text: 'Das erste Wort, das dir einfällt, nimmt dir oft die Buchstaben fürs Ende. Wer vorausdenkt und kaum Lettern übrig lässt, schafft ein Meisterstück.',
      },
      {
        title: 'Von leicht bis knifflig',
        text: `${pages} feste Seiten werden Schritt für Schritt schwerer. Ab Kapitel 2 gilt jedes Mal eine eigene Regel, etwa ein Blindstück, das für jeden Buchstaben steht.`,
      },
      {
        title: 'Jeden Tag eine neue Seite',
        text: 'Die Seite des Tages ist für alle dieselbe. Und wenn du danach noch weiterspielen willst, mischt dir das Spiel beliebig viele weitere Seiten.',
      },
      {
        title: 'Geht das noch auf?',
        text: 'Auf Wunsch sagt dir das Spiel, ob deine Seite noch eine Lösung hat. Ein Tipp verrät Anfang und Länge eines passenden Worts.',
      },
      {
        title: 'Deutsch und Englisch',
        text: 'Jede Sprache hat eigene Wörter und eigene Seiten. Wer eine durchgespielt hat, kann also in der anderen noch einmal von vorn anfangen.',
      },
      {
        title: 'Auch ohne Netz',
        text: 'Das Spiel lässt sich als App installieren und läuft dann auch offline. Angefangene Seiten behalten ihre Zeilen, auch nach einer langen Pause.',
      },
    ],
    screens: {
      check: 'Das Spiel sagt dir, ob es noch aufgeht',
      solved: 'Geschafft, die letzte Zeile steht',
      pages: 'Deine Seiten auf einen Blick',
    },
  },
  en: {
    text: 'Find a word for every topic. All lines are set from the same type case, and it only has a few of each letter. Whoever wastes the E early cannot finish the last line.',
    facts: ['Word puzzle', 'Single-player', `${pages} pages and a new one every day`],
    alt: 'A page with five topics, two lines are already set. Below it is the type case with the remaining letters.',
    features: [
      {
        title: 'One type case for everything',
        text: 'The first word that comes to mind often takes the letters you need at the end. Think ahead, leave hardly any over, and it is a masterpiece.',
      },
      {
        title: 'From easy to tricky',
        text: `${pages} fixed pages get harder step by step. From the second chapter on, each one brings a rule of its own, such as a blank that stands for any letter.`,
      },
      {
        title: 'A new page every day',
        text: 'The page of the day is the same for everyone. And if you want to keep playing after that, the game shuffles as many more pages as you like.',
      },
      {
        title: 'Can this still work out?',
        text: 'If you ask, the game tells you whether your page still has a solution. A hint gives away the first letter and the length of a fitting word.',
      },
      {
        title: 'English and German',
        text: 'Each language has its own words and its own pages. Once you are through with one, you can start all over again in the other.',
      },
      {
        title: 'Offline, too',
        text: 'You can install the game as an app and then play it without a connection. Pages you have begun keep their lines, even after a long break.',
      },
    ],
    screens: {
      check: 'The game tells you if it can still work out',
      solved: 'Done, the last line is set',
      pages: 'Your pages at a glance',
    },
  },
};
