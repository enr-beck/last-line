/* Fails if a pull request adds something new to the changelog, but leaves the texts for softcapgames.com as they are and
   does not say why. Whether the texts are right is for people to judge, this only makes sure that nobody forgets to look.
   .github/workflows/website-texts.yml runs it on the merge commit of the pull request. */
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { parseChangelog } from '../src/changelog.ts';

const TEXTS = 'scripts/website-texts.ts';
const NOTE = 'Website texts: not affected, because';

/* Versions with more entries under "Added" than before. Better wording of an old entry does not count. */
export function newFeatures(before: string, after: string) {
  const added = (changelog: string) =>
    parseChangelog(changelog).map(({ version, title, groups }) => ({
      name: `${version} ${title}`,
      version,
      count: groups.filter(({ kind }) => kind === 'added').flatMap(({ entries }) => entries).length,
    }));
  const old = new Map(added(before).map(({ version, count }) => [version, count]));
  return added(after)
    .filter(({ version, count }) => count > (old.get(version) ?? 0))
    .map(({ name }) => name);
}

/* A line of its own in the description of the pull request, with a reason */
export const hasNote = (description: string) =>
  description
    .split(/\r?\n/)
    .some((line) => line.startsWith(NOTE) && /[\p{L}\p{N}]/u.test(line.slice(NOTE.length)));

if (import.meta.main) {
  const git = (...args: string[]) => execFileSync('git', args, { encoding: 'utf8' });
  /* The first parent of the merge commit is the branch that the pull request goes to. */
  const features = newFeatures(
    git('show', 'HEAD^1:CHANGELOG.md'),
    readFileSync('CHANGELOG.md', 'utf8'),
  );
  const changed = git('diff', '--name-only', 'HEAD^1', 'HEAD').split('\n').includes(TEXTS);
  if (!features.length) console.log('Nothing new in the changelog.');
  else if (changed) console.log(`${TEXTS} is changed, too.`);
  else if (hasNote(process.env.DESCRIPTION ?? '')) console.log('The description says why not.');
  else {
    console.log(
      `::error::New in the changelog: ${features.join(', ')}. Do the texts in ${TEXTS} still fit? ` +
        `Change them in this pull request, or add this line to its description: "${NOTE} <reason>"`,
    );
    process.exitCode = 1;
  }
}
