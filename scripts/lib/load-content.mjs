/**
 * Loads a `src/content/*.ts` module so a gate can compare **real values**
 * against the extraction.
 *
 * Phase 4's first attempt read `home.ts` as text and asked `includes`, which
 * passes when the file holds the expected string *plus* an invented trailing
 * clause — and one did: a `from-serengeti.jpg` alt had gained a clause nobody
 * measured. A substring test cannot see an addition, only a deletion. Loading
 * the module and comparing real values removes the whole class of error.
 *
 * The content modules are TypeScript with a `@/` path alias, so they cannot be
 * imported directly. They are transpiled to a temp directory, and the relative
 * specifiers between them are rewritten to the emitted filenames. Every other
 * import in every content module is `import type`, which erases.
 */
import { mkdtemp, readdir, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import ts from 'typescript';

const CONTENT_DIR = 'src/content';

/**
 * Every module in `src/content/`, so a gate never has to know which of them its
 * subject re-exports from. `site.ts` was created in Phase 12 and About's chrome
 * re-export moved from `./home` to `./site` in the same change; a loader that
 * listed only the modules it expected would have broken there, which is the
 * argument for emitting all of them.
 *
 * **It was still a hard-coded list, and that argument applied to it too.** Phase
 * 1 added `pending-assets.ts` and `home.ts` began importing it; Phase 2 then
 * became the first gate to load `home`, and the import resolved to nothing
 * because the list had not been updated. Phase 5 adds `save-the-mountains.ts`
 * and would have repeated it. Read the directory instead: a new content module
 * is now loadable the moment it exists, and the failure mode this comment
 * describes cannot recur.
 */
const listModules = async () =>
  (await readdir(CONTENT_DIR))
    .filter((name) => name.endsWith('.ts'))
    .map((name) => name.slice(0, -3))
    .sort();

/**
 * @param {string} entry — slug of the module to import, e.g. `'faqs'`.
 * @returns the module's exports.
 */
export async function loadContentModule(entry) {
  const MODULES = await listModules();
  if (!MODULES.includes(entry)) {
    throw new Error(`unknown content module "${entry}" — known: ${MODULES.join(', ')}`);
  }
  const dir = await mkdtemp(join(tmpdir(), `terra-content-`));
  try {
    for (const name of MODULES) {
      const src = await readFile(`${CONTENT_DIR}/${name}.ts`, 'utf8');
      const { outputText } = ts.transpileModule(src, {
        compilerOptions: { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.ESNext },
      });
      // `'./home'` → `'./home.mjs'`, for every sibling module.
      const rewritten = outputText.replace(
        new RegExp(`(['"])\\.\\/(${MODULES.join('|')})\\1`, 'g'),
        '$1./$2.mjs$1',
      );
      await writeFile(join(dir, `${name}.mjs`), rewritten);
    }
    return await import(pathToFileURL(join(dir, `${entry}.mjs`)).href);
  } finally {
    await rm(dir, { recursive: true, force: true });
  }
}
