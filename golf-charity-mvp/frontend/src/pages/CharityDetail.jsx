import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { apiGet } from "../api/client";

export default function CharityDetail() {
  const { id } = useParams();
  const [charity, setCharity] = useState(null);

  useEffect(() => {
    apiGet(`/charities/${id}`)
      .then((r) => setCharity(r.charity))
      .catch(() => setCharity(null));
  }, [id]);

  if (!charity) {
    return (
      <section className="page">
        <p className="muted">Loading charity...</p>
      </section>
    );
  }

  return (
    <section className="page">
      <Link className="muted back-link" to="/charities">
        ← Back to directory
      </Link>
      <article className="panel charity-detail">
        {charity.image_url && (
          <div className="charity-hero" style={{ backgroundImage: `url(${charity.image_url})` }} />
        )}
        <h2 className="section-title">{charity.name}</h2>
        <p>{charity.description}</p>
        <h4>Upcoming events</h4>
        <ul className="event-list">
          {(charity.events || []).map((ev, i) => (
            <li key={i}>
              <strong>{ev.title}</strong>
              <span className="muted"> — {ev.date}</span>
            </li>
          ))}
        </ul>
        <div className="cta-row">
          <Link className="button-link" to="/subscribe">
            Subscribe to support
          </Link>
          <Link className="button-link secondary" to="/dashboard">
            Set as my charity
          </Link>
        </div>
      </article>
    </section>
  );
}
