import type { ReactNode } from "react";

/**
 * Replicates the Splitting.js output used by the original site:
 * each word becomes <span class="word"> containing one <span class="char">
 * per character. Parent headings carry the `fade-animation` class; the
 * page-level RevealManager adds `.show` to chars (50ms stagger, global
 * char index across the whole heading) when the heading enters the viewport.
 */
export function SplitText({ text }: { text: string }): ReactNode {
  const words = text.split(" ");
  return (
    <>
      {words.map((word, wi) => (
        <span key={wi}>
          <span className="word">
            {Array.from(word).map((ch, ci) => (
              <span key={ci} className="char">
                {ch}
              </span>
            ))}
          </span>
          {wi < words.length - 1 ? " " : null}
        </span>
      ))}
    </>
  );
}
