import "./intro-block.css";

export function IntroBlock() {
  return (
    <section id="intro" className="section intro-block">
      <div className="container x-small center">
        <img
          className="intro-text-icon"
          src="/assets/uploads/icons/logo-icon.svg"
          alt="Logo icon"
          width={55}
          height={55}
        />
        <h1 className="heading like-heading-small">
          Award winning camps and lodges. Tanzania Safaris that change lives.
        </h1>
        <div className="standard-text">
          <p>
            At Nomad our aim is simple, but ambitious. To harness the power of
            our award winning safaris in Tanzania to create life-enhancing
            opportunities wherever possible. For our clients, this is the
            promise of a safari with Nomad. That promise extends to our people
            and the communities in the remote places we operate, where talent
            is everywhere, but opportunity is thin on the ground.
          </p>
          <p>
            Whether inspiring dynamic careers or supporting local suppliers,
            using our camps for medical outreach or funding free school meals,
            we know our business has the power to improve lives.
          </p>
          <p>And it&rsquo;s this that drives everything we do at Nomad.</p>
        </div>
      </div>
    </section>
  );
}
