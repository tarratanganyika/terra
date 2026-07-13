import "./social-feed.css";

const socialItems = [
  {
    href: "https://www.instagram.com/reel/DahiSXUIx5f/",
    image: "/assets/uploads/social-1.jpg",
    caption:
      "Charlie Ugalla is not designed around the migration, nor is it about ticking off sightings from the back of a vehicle. I...",
  },
  {
    href: "https://www.instagram.com/reel/DacpxrZoH7V/",
    image: "/assets/uploads/social-2.jpg",
    caption:
      "In the Serengeti, no little one is left behind. The herd steps in to help and we are pleased to confirm the baby did get...",
  },
  {
    href: "https://www.instagram.com/reel/DaUa399Rv4g/",
    image: "/assets/uploads/social-3.jpg",
    caption:
      "This is a morning at Charlie, Ugalla.\n\nTents beside the water, birds calling across the lake, and the bush still soft in...",
  },
  {
    href: "https://www.instagram.com/reel/DaDJQmrIr26/",
    image: "/assets/uploads/social-4.jpg",
    caption:
      "Out in the wilds of Ugalla National Park and a Charlie walking camp recce. The Nomad dream team, the boys, this is not s...",
  },
];

export function SocialFeed() {
  return (
    <section className="section social-feed">
      <div className="container medium center">
        <h3 className="bold">Follow us</h3>
        <div className="social-feed-wrapper">
          {socialItems.map((item, index) => (
            <div
              key={item.href}
              className={`social-feed-item backgrounds fade-in delay-${index + 1}`}
              style={{ backgroundImage: `url(${item.image})` }}
            >
              <a
                className="social-profile-link"
                href={item.href}
                target="_blank"
                rel="noopener noreferrer"
              ></a>
              <div className="social-item-caption-wrapper">
                <div className="social-item-caption-content">
                  <i className="insta-icon icon-instagram"></i>
                  <p className="social-item-caption">{item.caption}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
        <div className="button-wrapper">
          <a
            className="button unfilled"
            href="https://www.instagram.com/nomadtanzania/"
            target="_blank"
            rel="noreferrer"
          >
            Discover
          </a>
        </div>
      </div>
    </section>
  );
}
