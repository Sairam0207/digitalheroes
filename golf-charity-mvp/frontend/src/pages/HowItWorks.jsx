import { Link } from "react-router-dom";

export default function HowItWorks() {
  return (
    <section className="page">
      <h2 className="section-title">How draws & prizes work</h2>
      <div className="grid two">
        <article className="panel">
          <h3>Monthly cadence</h3>
          <p className="muted">One official draw per month. Admins can simulate outcomes before publishing.</p>
        </article>
        <article className="panel">
          <h3>Match types</h3>
          <p className="muted">5-number, 4-number, and 3-number matches. Pool split: 40% / 35% / 25%.</p>
        </article>
        <article className="panel">
          <h3>Jackpot rollover</h3>
          <p className="muted">If there is no 5-match winner, the 5-match pool rolls into the next month.</p>
        </article>
        <article className="panel">
          <h3>Random vs algorithmic</h3>
          <p className="muted">
            Random is lottery-style. Algorithmic weights numbers toward less frequent scores across the community (demo).
          </p>
        </article>
      </div>
      <div className="cta-row">
        <Link className="button-link" to="/subscribe">
          Subscribe
        </Link>
        <Link className="button-link secondary" to="/results">
          See results
        </Link>
      </div>
    </section>
  );
}
