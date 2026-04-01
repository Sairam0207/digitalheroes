import { useEffect, useState } from "react";
import { apiGet } from "../api/client";

function tierInfo(ws, n) {
  if (!ws) return { count: 0 };
  const t = ws[n] ?? ws[String(n)];
  return t || { count: 0 };
}

export default function Results() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiGet("/draws/current")
      .then(setData)
      .catch(() => setData(null))
      .finally(() => setLoading(false));
  }, []);

  async function refreshData() {
    setLoading(true);
    try {
      const res = await apiGet("/draws/current");
      setData(res);
    } catch {
      setData(null);
    } finally {
      setLoading(false);
    }
  }

  const poolTotal =
    data?.pool_split &&
    data.pool_split["5_match"] + data.pool_split["4_match"] + data.pool_split["3_match"];

  return (
    <section className="page">
      <h2 className="section-title">Draw results</h2>
      <article className="panel">
        <div className="panel-head">
          <h3>Simulation preview / published draw</h3>
          <button type="button" className="ghost" onClick={refreshData}>
            Refresh
          </button>
        </div>
        {loading && <p className="muted">Loading...</p>}
        {!loading && !data && <p className="muted">No draw yet. Admin: run simulation first.</p>}
        {data && data.numbers && (
          <>
            <div className="grid three">
              <div className="stat-box">
                <span>Month</span>
                <strong>{data.month_key}</strong>
              </div>
              <div className="stat-box">
                <span>Mode</span>
                <strong>{data.mode}</strong>
              </div>
              <div className="stat-box">
                <span>Status</span>
                <strong>{data.state}</strong>
              </div>
            </div>
            {data.jackpot_carry_in != null && (
              <p className="muted">Jackpot carried in: {Number(data.jackpot_carry_in).toFixed(2)}</p>
            )}
            <div className="stat-box big-number">
              <span>Winning numbers</span>
              <strong>{data.numbers.join(" · ")}</strong>
            </div>
            <div className="grid three">
              <div className="stat-box">
                <span>Total pool (all tiers)</span>
                <strong>{poolTotal?.toFixed(2)}</strong>
              </div>
              <div className="stat-box">
                <span>Base pool input</span>
                <strong>{data.base_pool?.toFixed?.(2) ?? "—"}</strong>
              </div>
            </div>
            <div className="grid three">
              <div className="tier-card">
                <h4>5 match (jackpot tier)</h4>
                <p>{data.pool_split["5_match"].toFixed(2)}</p>
                <small className="muted">Winners: {tierInfo(data.winner_stats, 5).count}</small>
              </div>
              <div className="tier-card">
                <h4>4 match</h4>
                <p>{data.pool_split["4_match"].toFixed(2)}</p>
                <small className="muted">Winners: {tierInfo(data.winner_stats, 4).count}</small>
              </div>
              <div className="tier-card">
                <h4>3 match</h4>
                <p>{data.pool_split["3_match"].toFixed(2)}</p>
                <small className="muted">Winners: {tierInfo(data.winner_stats, 3).count}</small>
              </div>
            </div>
          </>
        )}
      </article>
    </section>
  );
}
