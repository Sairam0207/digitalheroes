import { Link } from "react-router-dom";

export default function Landing() {
  return (
    <section className="page landing">
      <div className="hero-card">
        <p className="eyebrow">Impact-first subscription platform</p>
        <h1>Your play fuels draws, jackpots, and real charity outcomes.</h1>
        <p className="hero-text">
          Subscribe monthly or yearly, keep your last five Stableford scores, join monthly draws with transparent prize
          splits, and direct at least 10% to a charity you choose — without looking like a typical golf brochure site.
        </p>
        <div className="cta-row">
          <Link className="button-link" to="/subscribe">
            Start subscription
          </Link>
          <Link className="button-link secondary" to="/how-it-works">
            How draws work
          </Link>
          <Link className="button-link secondary" to="/charities">
            Explore charities
          </Link>
        </div>
      </div>

      <div className="grid three">
        <article className="panel spotlight">
          <h3>Featured spotlight</h3>
          <p className="muted">Cancer Care Trust</p>
          <p>Spring patient support fund — every subscription amplifies community care.</p>
          <Link className="button-link secondary" to="/charities/2">
            View profile
          </Link>
        </article>
        <article className="panel">
          <h3>How you win</h3>
          <p className="muted">Monthly 3 / 4 / 5 number matches from your submitted scores. Admin simulates before publish.</p>
        </article>
        <article className="panel">
          <h3>Charity impact</h3>
          <p className="muted">Minimum 10% from every subscription; optional one-off donations anytime.</p>
          <Link className="button-link secondary" to="/subscribe">
            See plans
          </Link>
        </article>
      </div>
    </section>
  );
}
