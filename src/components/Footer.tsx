import "./footer.css";

/**
 * Site footer: nav links, social icons, contact details and bottom bar
 * (copyright, partner badges, "Created by Fathom" credit).
 */

const FOOTER_NAV_ITEMS: {
  label: string;
  href: string;
  external?: boolean;
  extraClass?: string;
}[] = [
  { label: "Safaris", href: "/safaris-tanzania" },
  { label: "Contact", href: "/contact" },
  { label: "Camps", href: "/camps" },
  { label: "FAQs", href: "/faqs" },
  { label: "Accommodation", href: "/safaris/accommodation" },
  {
    label: "Partner login",
    href: "https://v2.partners.nomad-tanzania.com/login",
    external: true,
  },
  { label: "Enhancing lives", href: "/enhancing-lives" },
  { label: "Nomad people", href: "/nomad-people" },
  { label: "Hub", href: "/hub" },
  { label: "Privacy policy", href: "/privacy-policy" },
  { label: "Cookie policy", href: "/cookie-policy" },
  { label: "Cookie preferences", href: "#", extraClass: " open-cookie-preferences" },
];

const SOCIAL_ITEMS: { href: string; icon: string; ariaLabel?: string }[] = [
  {
    href: "https://www.facebook.com/NomadTanzania",
    icon: "icon-facebook",
    ariaLabel: "Facebook",
  },
  {
    href: "https://www.linkedin.com/company/nomad-tanzania",
    icon: "icon-linkedin",
    ariaLabel: "LinkedIn",
  },
  {
    href: "https://www.youtube.com/channel/UCDxu1qBcnVfm17t1pjpANjA",
    icon: "icon-youtube-play",
    ariaLabel: "YouTube",
  },
  {
    href: "https://www.instagram.com/nomadtanzania/",
    icon: "icon-instagram",
  },
];

export function Footer() {
  return (
    <footer id="footer" className="footer">
      <div className="container">
        <div className="footer-content">
          <div className="footer-col footer-nav">
            {FOOTER_NAV_ITEMS.map((item) => (
              <div className="footer-nav-item" key={item.label}>
                <a
                  className={`footer-nav-item-link${item.extraClass ?? ""}`}
                  href={item.href}
                  {...(item.external
                    ? { target: "_blank", rel: "noreferrer" }
                    : {})}
                >
                  {item.label}
                </a>
              </div>
            ))}
          </div>
          <div className="footer-col social-col">
            <p className="social-heading">Life enhanced</p>
            <div className="social-col-wrapper">
              {SOCIAL_ITEMS.map((item) => (
                <a
                  className="social-item social-link"
                  href={item.href}
                  key={item.icon}
                  {...(item.ariaLabel ? { "aria-label": item.ariaLabel } : {})}
                >
                  <i className={`social-icon ${item.icon}`}></i>
                </a>
              ))}
            </div>
          </div>
          <div className="footer-col contact-details">
            <div className="footer-contact-details-wrapper">
              <div className="contact-details-item">
                <p className="contact-detail">Sales</p>
                <a
                  className="contact-detail contact-detail-link sales-call-link"
                  href="tel:+255787595908"
                >
                  +255 787 595908
                </a>
                <p className="contact-detail">(8:30AM - 5:30PM TZ):</p>
              </div>
              <div className="contact-details-item">
                <p className="contact-detail">24hr emergency:</p>
                <a
                  className="contact-detail contact-detail-link emergency-call-link"
                  href="tel:+255784208343"
                >
                  +255 784 208343 or
                </a>
                <a
                  className="contact-detail contact-detail-link emergency-call-link"
                  href="tel:+255763333383"
                >
                  +255 763 333383
                </a>
              </div>
            </div>
          </div>
        </div>
        <div className="footer-bottom-content">
          <div className="copyright-wrapper">
            <p className="copyright">Copyright 2026 &copy; Nomad Tanzania</p>
          </div>
          <div className="website-by-wrapper">
            <div className="footer-logos-wrapper">
              <img
                className="footer-logo"
                src="/assets/images/pure-life.png"
                alt="Pure life"
                width={80}
                height={80}
              />
              <img
                className="footer-logo"
                src="/assets/images/atta.png"
                alt="Atta"
                width={80}
                height={50}
              />
            </div>
            <div className="website-by-fathom">
              <a
                className="website-by-link"
                href="https://wearefathom.com"
                target="_blank"
                rel="noreferrer"
              >
                Created by Fathom
              </a>
              <img
                className="fathom-svg"
                src="/assets/images/fathom-sub-icon.svg"
                alt="Fathom"
              />
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
