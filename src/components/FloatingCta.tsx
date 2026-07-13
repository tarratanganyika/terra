/**
 * Fixed bottom-right "Enquire now" circular badge.
 * Styles (.floating-cta incl. hover scale) live in globals.css.
 */
export function FloatingCta() {
  return (
    <a className="floating-cta" href="/contact">
      <img
        className="cta-image"
        src="/assets/images/nomad-cta.svg"
        alt="Enquire now"
        width={105}
        height={100}
      />
    </a>
  );
}
