"use client";

import Slider from "react-slick";
import "slick-carousel/slick/slick.css";
import "./footer-logos.css";

const sliderSettings = {
  infinite: true,
  autoplay: true,
  autoplaySpeed: 3000,
  speed: 600,
  arrows: false,
  dots: false,
  slidesToShow: 6,
  slidesToScroll: 1,
  pauseOnHover: false,
  pauseOnFocus: false,
  responsive: [
    { breakpoint: 1250, settings: { slidesToShow: 5 } },
    { breakpoint: 1000, settings: { slidesToShow: 4 } },
    { breakpoint: 700, settings: { slidesToShow: 3 } },
    { breakpoint: 500, settings: { slidesToShow: 2 } },
  ],
};

const logos = [
  { src: "/assets/uploads/logos/the-times.png", alt: "The times" },
  { src: "/assets/uploads/logos/telegraph.svg", alt: "Telegraph" },
  { src: "/assets/uploads/logos/conde-nast.svg", alt: "Conde nast" },
  { src: "/assets/uploads/logos/financial-times.svg", alt: "Financial times" },
  { src: "/assets/uploads/logos/afar.png", alt: "Afar" },
  { src: "/assets/uploads/logos/travel-leisure.png", alt: "Travel leisure" },
];

export function FooterLogos() {
  return (
    <section className="section footer-logos">
      <div className="container">
        <Slider
          {...sliderSettings}
          className="logos-wrapper footer-logos-slider small-pad"
        >
          {logos.map((logo) => (
            <div key={logo.src} className="logo-item">
              <img
                className="logo"
                src={logo.src}
                alt={logo.alt}
                width={160}
                height={30}
              />
            </div>
          ))}
        </Slider>
      </div>
    </section>
  );
}
