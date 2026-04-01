import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { apiGet } from "../api/client";

export default function Charities() {
  const [q, setQ] = useState("");
  const [featuredOnly, setFeaturedOnly] = useState(false);
  const [list, setList] = useState([]);

  useEffect(() => {
    const params = new URLSearchParams();
    if (q) params.set("q", q);
    if (featuredOnly) params.set("featured", "1");
    apiGet(`/charities?${params.toString()}`)
      .then((r) => setList(r.charities || []))
      .catch(() => setList([]));
  }, [q, featuredOnly]);

  return (
    <section className="page">
      <h2 className="section-title">Charity Directory</h2>
      <p className="muted">
        Search and filter partner organizations. Each subscription supports your chosen charity (minimum 10%).
      </p>
      <div className="row-form filter-bar">
        <input type="search" placeholder="Search by name or description" value={q} onChange={(e) => setQ(e.target.value)} />
        <label className="check-label">
          <input type="checkbox" checked={featuredOnly} onChange={(e) => setFeaturedOnly(e.target.checked)} />
          Featured only
        </label>
      </div>
      <div className="grid two charity-grid">
        {list.map((c) => (
          <article className="panel charity-card" key={c.id}>
            {c.image_url && <div className="charity-thumb" style={{ backgroundImage: `url(${c.image_url})` }} />}
            <div className="charity-card-body">
              <div className="panel-head">
                <h3>{c.name}</h3>
                {c.featured && <span className="chip success">Featured</span>}
              </div>
              <p className="muted">{c.description}</p>
              <Link className="button-link" to={`/charities/${c.id}`}>
                View profile
              </Link>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
