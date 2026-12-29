import React from "react";

const AuthHero = () => {
  return (
    <section className="auth-hero" aria-label="Sweety product preview">
      <div className="hero-copy">
        <h2>A clearer picture of your glucose health.</h2>
        <p>
          Track daily readings, spot patterns and keep your health information
          organized.
        </p>
      </div>
      <div className="hero-dashboard" aria-hidden="true">
        <div className="hero-mini-top">
          <span>Overview</span>
          <span>Today ▾</span>
        </div>
        <div className="hero-mini-title">Your glucose at a glance</div>
        <div className="hero-mini-stats">
          <div className="hero-mini-card">
            <small>Highest</small>
            <b>156</b>
            <small>mg/dl</small>
          </div>
          <div className="hero-mini-card">
            <small>Lowest</small>
            <b>92</b>
            <small>mg/dl</small>
          </div>
          <div className="hero-mini-card">
            <small>Readings</small>
            <b>4</b>
            <small>today</small>
          </div>
        </div>
        <div className="hero-mini-bars">
          <i style={{ height: "48%" }} />
          <i style={{ height: "76%" }} />
          <i style={{ height: "61%" }} />
          <i style={{ height: "90%" }} />
          <i style={{ height: "55%" }} />
          <i style={{ height: "68%" }} />
        </div>
      </div>
    </section>
  );
};

export default AuthHero;
