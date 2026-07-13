"use client";

import "./newsletter.css";

export default function Newsletter() {
  return (
    <section id="newsletter" className="section small-pad newsletter">
      <div className="container">
        <div className="newsletter-wrapper">
          <div className="newsletter-text">
            <h3 className="newsletter-heading bold small-margin">Newsletter sign up</h3>
            <p className="newsletter-description">All the news, delivered straight to your inbox...</p>
          </div>
          <form
            id="newsletter-form"
            className="form-wrapper"
            name="Newsletter form"
            method="post"
            noValidate
            onSubmit={(e) => e.preventDefault()}
          >
            <div className="freeform-fields">
              <div className="freeform-row">
                <div className="freeform-column">
                  <label className="freeform-label" htmlFor="form-input-email">
                    Email
                  </label>
                  <input
                    type="email"
                    id="form-input-email"
                    className="freeform-input"
                    name="email"
                    placeholder="Please enter your email address"
                  />
                </div>
              </div>
            </div>
            <div className="freeform-submit">
              <div className="freeform-row submit-row">
                <div className="freeform-column submit-column">
                  <button className="button" type="submit">
                    Sign up
                  </button>
                </div>
              </div>
            </div>
          </form>
        </div>
      </div>
    </section>
  );
}
