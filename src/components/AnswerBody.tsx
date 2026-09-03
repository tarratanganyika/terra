import type { AnswerBlock, Run } from '@/types/content';

/**
 * Renders one FAQ answer from **decision K's** typed blocks.
 *
 * ## Why not `dangerouslySetInnerHTML`
 *
 * The shortcut would be one line: store the original's `innerHTML` and inject
 * it. Every verbatim gate in this build then stops working. Phases 4, 7, 9 and
 * 12 all pass because every string in the content layer is a leaf, comparable
 * to the extraction character for character; against an HTML blob a gate can
 * only ask whether it *contains* something, and a substring test cannot see an
 * addition. In Phase 4 one was there: an alt string had gained an invented
 * trailing clause and the `includes` check passed straight over it.
 *
 * So the answers are typed, and this component is the only thing that knows how
 * to draw them. No `dangerouslySetInnerHTML` anywhere in the build.
 *
 * ## The heading level is the caller's
 *
 * `AnswerBlock`'s `h4` kind exists because the extraction measured one. It
 * takes `headingLevel` rather than emitting a literal `h4`, because the right
 * level depends on where the answer sits in the assembled document, and a
 * component cannot know that — the Phase 5 finding was a skipped heading level
 * that lived in **neither** of the two components it appeared between.
 *
 * Nothing on this page reaches that branch: the one `h4` the live site renders
 * is empty and is dropped by the precedent table, so `verify-phase12.mjs`
 * asserts no `h4` ships. The branch stays because deleting the kind would leave
 * a parser that meets a real one with nowhere to put it, which is the silent
 * drop decision K exists to prevent.
 */

export interface AnswerBodyProps {
  blocks: AnswerBlock[];
  /**
   * The level an in-answer heading takes. `FaqAccordion` puts its questions at
   * `h3`, so a heading inside an answer is an `h4`.
   */
  headingLevel?: 3 | 4 | 5 | 6;
}

/**
 * A run is a string or a bold string; `strong`, not `b` — this is emphasis, and
 * the original marks it up as `strong` too.
 *
 * Keyed by index throughout this file, deliberately. Runs, blocks and list items
 * are an ordered document, not a keyed collection: two identical strings in one
 * paragraph are two different runs, so position **is** the identity. Nothing
 * here reorders, inserts or filters at run time.
 */
function Runs({ runs }: { runs: Run[] }) {
  return (
    <>
      {runs.map((run, i) =>
        typeof run === 'string' ? (
          <span key={i}>{run}</span>
        ) : (
          <strong key={i} className="font-semibold">
            {run.bold}
          </strong>
        ),
      )}
    </>
  );
}

export function AnswerBody({ blocks, headingLevel = 4 }: AnswerBodyProps) {
  const Heading = `h${headingLevel}` as 'h3' | 'h4' | 'h5' | 'h6';

  return (
    <>
      {blocks.map((block, i) => {
        if (block.kind === 'p') {
          return (
            <p key={i} className="pb-4 text-body text-ink last:pb-0">
              <Runs runs={block.runs} />
            </p>
          );
        }
        if (block.kind === 'ul') {
          return (
            <ul key={i} className="list-disc space-y-2 pb-4 pl-5 last:pb-0">
              {block.items.map((item, j) => (
                <li key={j} className="text-body text-ink">
                  <Runs runs={item} />
                </li>
              ))}
            </ul>
          );
        }
        return (
          <Heading key={i} className="pt-2 pb-3 text-h3">
            {block.text}
          </Heading>
        );
      })}
    </>
  );
}
