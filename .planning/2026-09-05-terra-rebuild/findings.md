# Findings

- Reference directory resolved locally; no missing attachment.
- `github.md` describes a designed prototype, not the actual state of the source routes.
- Current framework: Next.js 16.2.12, React 19.2.4, TypeScript, Tailwind 4; static export enabled.
- Current routes: Home, About, Culture, FAQs, Southern Tanzania. Other navigation targets are absent.
- Existing components/styles/types total about 7,800 lines, including extensive historical comments.
- User work includes 112 tracked file changes and extensive untracked assets. No source modifications made during discovery.
- Viewed the supplied full homepage screenshot and the property-site inspiration image. The homepage provides the relevant brand and editorial foundation; the property reference demonstrates unequal image composition but its commercial card treatment is not appropriate to reproduce wholesale.
- Region briefs distinguish North (scale/geology), South (wilderness), West (distance/water/forest), Coast (tides/culture/history).
- Official Astro documentation supports static component rendering and opt-in interaction. Official and installed Next.js guides confirm static export remains an alternative.
- Proposed design: `docs/superpowers/specs/2026-09-05-terra-rebuild-design.md`.

## Completion findings
- Recovered audit: 36 page/viewport cases; 39 internal links; three tablet overflow failures. Browser probe showed negative percentage margins extend figures to x=771.48 at 768px. Using the shared gutter makes scrollWidth exactly 768 on South, West and Coast.
- Astro 6.4.8 is already installed in staging; requires Node >=22.12. Current Node 22.22.1 is compatible.
- Root toolchain promoted to Astro. Dirty Next source/configs preserved under old/next-before-astro-2026-09-05. Root source now src; output dist; Cloudflare Worker name terra retained.
- Local browser/network tools require sandbox escalation.
- Shared-code review identified insufficient placeholder contrast and gold text on tinted backgrounds; validation pending.
