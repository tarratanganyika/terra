"use client";

import Slider from "react-slick";
import "slick-carousel/slick/slick.css";
import "./reviews-slider.css";

const sliderSettings = {
  infinite: true,
  autoplay: false,
  autoplaySpeed: 8000,
  speed: 800,
  arrows: true,
  slidesToShow: 2,
  slidesToScroll: 1,
  dots: true,
  pauseOnHover: false,
  pauseOnFocus: false,
  prevArrow: (
    <i className="slick-arrow prev-slide icon-chev" aria-label="Previous" />
  ),
  nextArrow: (
    <i className="slick-arrow next-slide icon-chev" aria-label="Next" />
  ),
  responsive: [
    {
      breakpoint: 1400,
      settings: { slidesToShow: 1 },
    },
  ],
};

interface CampVisited {
  label: string;
  href: string;
}

interface Review {
  date: string;
  author: string;
  reviewFor: string;
  heading: string;
  description: string;
  campsVisited: CampVisited[];
}

const reviews: Review[] = [
  {
    date: "10.07.2026",
    author: "W. Cussons",
    reviewFor: "Review for kuro",
    heading: "Incredible Night Safari",
    description:
      "The night safari was incredible! The food was amazing. Martha was brilliant as were all the staff. Nothing too much trouble. They made the stay incredible. Raymond runs a brilliant camp. Our guide, Emmanuel was superb! Wildlife was amazing and we were lucky enough to see a leopard.",
    campsVisited: [
      {
        label: "Kuro, Tarangire ",
        href: "/camps/northern-tanzania/tarangire-national-park/kuro",
      },
      {
        label: "Entamanu Ngorongoro, Ngorongoro ",
        href: "/camps/northern-tanzania/ngorongoro-crater/entamanu",
      },
    ],
  },
  {
    date: "08.07.2026",
    author: "S. Meldrum",
    reviewFor: "Review for lamai",
    heading: "Thoughtful Hotel Experience",
    description:
      "The lovely staff!! Very attentive. Morning coffee. Amazing food. Laundry included. Drinks in the room. View from the room, comfy beds. Christmas tree drinks on final night! We have never stayed in such a thoughtful hotel. Thank You!",
    campsVisited: [
      {
        label: "Lamai, Serengeti ",
        href: "/camps/northern-tanzania/serengeti-national-park/lamai",
      },
      {
        label: "Entamanu Ngorongoro, Ngorongoro ",
        href: "/camps/northern-tanzania/ngorongoro-crater/entamanu",
      },
    ],
  },
  {
    date: "08.07.2026",
    author: "A. Keiser",
    reviewFor: "Review for lamai",
    heading: "Great Experience",
    description:
      "There was confusion on the booking upon arrival. Jonathan took care of it well. we loved the home and service. Amos was fantastic as well as Hussein. Great experience!",
    campsVisited: [],
  },
];

export function ReviewsSlider() {
  return (
    <section
      className="section small-pad reviews-slider-section with-bg-image backgrounds"
      style={{
        backgroundImage:
          "url('/assets/uploads/images-craft/_2560xAUTO_crop_center-center_90_none_ns/Layer-527.jpg')",
      }}
    >
      <div className="container small center">
        <h3 className="heading bold">Reviews</h3>
        <Slider {...sliderSettings} className="reviews-slider is-draggable fade-in">
          {reviews.map((review) => (
            <div key={review.author} className="reviews-item">
              <div className="reviews-item-content">
                <div className="reviews-right-wrapper">
                  <div className="reviews-top-content fade-in">
                    <div className="review-star-rating">
                      <div
                        className="stars-rating-white"
                        style={{ "--rating": "5.00" } as React.CSSProperties}
                      />
                    </div>
                    <p className="post-date">{review.date}</p>
                    <p className="author-name">{review.author}</p>
                    <p className="review-for">{review.reviewFor}</p>
                  </div>
                  <p className="review-heading fade-in">{review.heading}</p>
                  <p className="review-description short-content fade-in">
                    {review.description}
                  </p>
                  {review.campsVisited.length > 0 ? (
                    <div className="camps-visited-wrapper fade-in">
                      <h5 className="location-text uppercase small bold">
                        Camps visited:
                      </h5>
                      <div className="camps-visited-buttons">
                        {review.campsVisited.map((camp) => (
                          <a key={camp.href} className="camp-link" href={camp.href}>
                            {camp.label}
                          </a>
                        ))}
                      </div>
                    </div>
                  ) : null}
                </div>
              </div>
            </div>
          ))}
        </Slider>
      </div>
    </section>
  );
}
