import "./hero-banner.css";

export function HeroBanner() {
  return (
    <section
      className="section no-pad home-banner backgrounds"
      style={{
        backgroundImage:
          "url('/assets/uploads/images-craft/_2560xAUTO_crop_center-center_90_none_ns/homepage-banner-placeholder-2.jpg')",
      }}
    >
      <div className="banner-video-wrapper">
        <iframe
          src="https://player.vimeo.com/video/805985629?loop=1&background=1&autoplay=1&muted=1"
          width={2560}
          height={1600}
          frameBorder={0}
          allow="autoplay; fullscreen; picture-in-picture; clipboard-write; encrypted-media; web-share"
          referrerPolicy="strict-origin-when-cross-origin"
          title="northern_tanzania_website_video"
        />
      </div>
      <div className="container">
        <div className="home-banner-content stay-apart-tablet">
          <div className="home-banner-text-wrapper">
            <p className="small-heading white extra-letter-spacing">
              Life enhanced
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
