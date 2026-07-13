"use client";

import Slider from "react-slick";
import "slick-carousel/slick/slick.css";
import { SplitText } from "./SplitText";
import "./experiences-slider.css";

const sliderSettings = {
  infinite: true,
  autoplay: false,
  autoplaySpeed: 4000,
  speed: 800,
  arrows: true,
  slidesToShow: 3,
  slidesToScroll: 3,
  dots: false,
  prevArrow: <i className="slick-arrow prev-slide icon-chev" />,
  nextArrow: <i className="slick-arrow next-slide icon-chev" />,
  responsive: [
    {
      breakpoint: 1099,
      settings: { slidesToShow: 2, slidesToScroll: 2 },
    },
    {
      breakpoint: 800,
      settings: {
        slidesToShow: 1,
        slidesToScroll: 1,
        dots: true,
        arrows: false,
      },
    },
  ],
};

const experiences = [
  {
    location: null,
    heading: "The secret season in Serengeti National Park",
    image:
      "/assets/uploads/images-craft/_1000xAUTO_crop_center-center_90_none_ns/35529747324_bc08d0b7c5_o.jpg",
    href: "/safaris/experiences/green-season",
  },
  {
    location: "Ruaha",
    heading: "Star beds in Kigelia",
    image:
      "/assets/uploads/images-craft/_1000xAUTO_crop_center-center_90_none_ns/kigelia-ruaha-starbeds-sunrise.jpg",
    href: "/safaris/experiences/starbeds-at-kigelia",
  },
  {
    location: "Ruaha",
    heading: "Ruaha walking safari",
    image:
      "/assets/uploads/images-craft/_1000xAUTO_crop_center-center_90_none_ns/DSC_0391.jpg",
    href: "/safaris/experiences/ruaha-walking-safari",
  },
];

export function ExperiencesSlider() {
  return (
    <section className="section light-grey experiences-slider">
      <div className="container x-small center">
        <h2 className="fade-animation">
          <SplitText text="Life changing experiences" />
        </h2>
        <p className="description fade-in">
          A safari in Tanzania with Nomad is all about life-changing
          experiences and this remains our promise to you. Totally immersive
          safaris that will stay with you for a lifetime.
        </p>
      </div>
      <Slider
        {...sliderSettings}
        className="experiences-slider-wrapper fade-in no-padding"
      >
        {experiences.map((experience, index) => (
          <div
            key={experience.href}
            className={`experiences-slider-item fade-in delay-${index + 1}`}
          >
            <div className="experiences-slider-content-wrapper">
              <a
                className="experiences-slider-content backgrounds"
                href={experience.href}
                style={{ backgroundImage: `url('${experience.image}')` }}
              >
                <div className="experiences-slider-text-wrapper">
                  {experience.location ? (
                    <h5 className="location uppercase">
                      {experience.location}
                    </h5>
                  ) : null}
                  <p className="experiences-blog-heading">
                    {experience.heading}
                  </p>
                  <div className="arrow-link-wrapper">
                    <span className="arrow-link uppercase white">
                      Explore <i className="arrow-icon icon-arrow-2-right" />
                    </span>
                  </div>
                </div>
              </a>
            </div>
          </div>
        ))}
      </Slider>
    </section>
  );
}
