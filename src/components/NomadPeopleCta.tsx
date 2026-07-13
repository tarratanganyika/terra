import "./nomad-people-cta.css";
import { SplitText } from "./SplitText";

export function NomadPeopleCta() {
  return (
    <section
      className="section text-cta-bg-image backgrounds"
      style={{
        backgroundImage:
          "url(/assets/uploads/images-craft/_2560xAUTO_crop_center-center_90_none_ns/Layer-545.jpg)",
        backgroundPosition: "50% 30%",
      }}
    >
      <div className="container x-small center">
        <h2 className="heading white small-margin fade-animation">
          <SplitText text="Nomad people" />
        </h2>
        <div className="standard-text white fade-in">
          <p>
            Nomad is our people. Many of us have been together from the
            beginning. Our family of staff is core to our success, and we are
            incredibly fortunate to have such a special bunch at Nomad.{" "}
          </p>
        </div>
        <div className="button-wrapper fade-in">
          <a className="button" href="/nomad-people">
            Discover more
          </a>
        </div>
      </div>
    </section>
  );
}
