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
        text: 'Das erste Wort, das dir einfällt, ist oft genau das, das dir am Ende die Buchstaben nimmt. Vorausdenken lohnt sich.',
      },
      {
        title: 'Von leicht bis knifflig',
        text: `${pages} feste Seiten werden in jedem Kapitel Schritt für Schritt schwerer. Ab dem zweiten bringt jedes Kapitel eine eigene Regel mit, zum Beispiel ein Blindstück, das für jeden Buchstaben steht, oder zwei Buchstaben, die in einem Stück gegossen sind. Wer kaum Lettern übrig lässt, schafft ein Meisterstück. Danach gibt es jeden Tag eine neue Seite für alle, und das Spiel mischt dir beliebig viele weitere.`,
      },
      {
        title: 'Geht das noch auf?',
        text: 'Auf Wunsch sagt dir das Spiel, ob deine Seite noch eine Lösung hat. Ein Tipp verrät Anfang und Länge eines passenden Worts.',
      },
      {
        title: 'Nichts geht verloren',
        text: 'Angefangene Seiten behalten ihre Zeilen, auch wenn du zwischendurch etwas anderes machst.',
      },
      {
        title: 'Deutsch und Englisch',
        text: 'Jede Sprache hat eigene Wörter und eigene Seiten. Es lohnt sich also, beide zu spielen.',
      },
      {
        title: 'Auch ohne Netz',
        text: 'Das Spiel lässt sich als App installieren. Tippe die Lettern an oder schreib auf der Tastatur.',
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
        text: 'The first word that comes to mind is often the very one that takes the letters you need at the end. Thinking ahead pays off.',
      },
      {
        title: 'From easy to tricky',
        text: `${pages} fixed pages get harder step by step in each chapter. From the second one on, each chapter brings a rule of its own, for example a blank that stands for any letter, or two letters that are cast in one piece. Leave hardly any letters over and it is a masterpiece. After that, there is a new page for everyone every day, and the game shuffles as many more as you like.`,
      },
      {
        title: 'Can this still work out?',
        text: 'If you ask, the game tells you whether your page still has a solution. A hint gives away the first letter and the length of a fitting word.',
      },
      {
        title: 'Nothing gets lost',
        text: 'Pages you have begun keep their lines, even if you do something else in between.',
      },
      {
        title: 'English and German',
        text: 'Each language has its own words and its own pages, so it is worth playing both.',
      },
      {
        title: 'Offline, too',
        text: 'You can install the game as an app. Tap the letters or type on the keyboard.',
      },
    ],
    screens: {
      check: 'The game tells you if it can still work out',
      solved: 'Done, the last line is set',
      pages: 'Your pages at a glance',
    },
  },
};
