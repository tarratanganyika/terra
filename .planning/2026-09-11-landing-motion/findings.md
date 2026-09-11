# Findings

- Astro 6 site, no client framework or motion library; AGENTS.md is empty. Clean initial working tree at f72c590.
- Hero, manifesto and experiences already use 1500ms linear image fades. Manifesto already decodes images, gates autoplay by visibility/reduced motion, and handles keyboard input.
- No section reveal implementation in the rebuilt landing page.
- Journey row moves 0.4px each animation frame, including offscreen, and recycles firstElementChild even when filtered out. Touch focus/pointer pause handling is incomplete. No playback control.
- Hero/experiences timers run offscreen and in background tabs. Experience copy has an 800ms transition, and hidden outgoing links lack inert during the delayed visibility transition.
- Global reduced-motion rule disables animations/transitions. Respect its established behavior and additionally expose pending reveal targets. Gate landing hover transforms by fine pointer.
- Existing landing grid minimum widths can exceed 320px viewport content width; validate and change minmax lower bounds to min(100%, Npx) if demonstrated.
