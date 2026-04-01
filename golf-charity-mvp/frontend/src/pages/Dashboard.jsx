import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { apiGet, apiPost, apiPut } from "../api/client";
import { getUserId } from "../utils/user";

export default function Dashboard() {
  const userId = getUserId();
  const [score, setScore] = useState("");
  const [scoreDate, setScoreDate] = useState(new Date().toISOString().slice(0, 10));
  const [isSaving, setIsSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [scores, setScores] = useState([]);
  const [editingIndex, setEditingIndex] = useState(-1);
  const [charities, setCharities] = useState([]);
  const [charityId, setCharityId] = useState("");
  const [contribution, setContribution] = useState(10);
  const [drawSummary, setDrawSummary] = useState(null);
  const [subscription, setSubscription] = useState(null);

  async function loadDashboard() {
    const uid = getUserId();
    const [scoreRes, charityRes, selectedRes, drawRes, subRes] = await Promise.all([
      apiGet(`/scores?user_id=${uid}`),
      apiGet("/charities"),
      apiGet(`/charities/selected?user_id=${uid}`),
      apiGet(`/draws/summary?user_id=${uid}`).catch(() => ({
        draws_entered: 0,
        upcoming_draw: "End of month",
        wins_count: 0,
        wins: [],
        total_won: 0,
        payment_status: "n/a"
      })),
      apiGet(`/subscriptions/status?user_id=${uid}`).catch(() => ({ status: "none", active: false }))
    ]);
    setScores(scoreRes.scores || []);
    setCharities(charityRes.charities || []);
    if (selectedRes.selected) {
      setCharityId(String(selectedRes.selected.charity_id));
      setContribution(selectedRes.selected.contribution_percent);
    }
    setDrawSummary(drawRes);
    setSubscription(subRes);
  }

  useEffect(() => {
    loadDashboard().catch(() => setMessage("Could not load dashboard data."));
  }, []);

  async function addScore(e) {
    e.preventDefault();
    const uid = getUserId();
    setIsSaving(true);
    setMessage("");
    try {
      const payload = { user_id: uid, score: Number(score), played_at: `${scoreDate}T09:00:00.000Z` };
      if (editingIndex >= 0) {
        await apiPut(`/scores/${editingIndex}`, payload);
        setEditingIndex(-1);
      } else {
        await apiPost("/scores", payload);
      }
      setScore("");
      await loadDashboard();
      setMessage("Score saved successfully. Only latest 5 are retained.");
    } catch {
      setMessage("Could not save score. Please try again.");
    } finally {
      setIsSaving(false);
    }
  }

  async function saveCharityPreference() {
    if (!charityId) return;
    try {
      await apiPost("/charities/select", {
        user_id: getUserId(),
        charity_id: Number(charityId),
        contribution_percent: Number(contribution)
      });
      setMessage("Charity preference saved.");
    } catch {
      setMessage("Could not save charity preference.");
    }
  }

  const subActive = subscription?.active;
  const renewal = subscription?.renewal_date;

  return (
    <section className="page">
      <h2 className="section-title">User Dashboard</h2>
      <div className="grid two">
        <article className="panel">
          <div className="panel-head">
            <h3>Subscription status</h3>
            <span className={`chip ${subActive ? "success" : "warn"}`}>
              {subActive ? "Active" : "Inactive / none"}
            </span>
          </div>
          <p className="muted">Plan: {subscription?.plan ?? "—"}</p>
          <p className="muted">Renewal: {renewal ?? "Subscribe to activate"}</p>
          <Link className="button-link secondary" to="/subscribe">
            Manage subscription
          </Link>
        </article>

        <article className="panel">
          <h3>Stableford scores (1–45)</h3>
          <p className="muted">Each score includes a date. Only the latest five are kept, newest first.</p>
          <form className="row-form" onSubmit={addScore}>
            <input
              type="number"
              min="1"
              max="45"
              value={score}
              onChange={(e) => setScore(e.target.value)}
              placeholder="Score"
              required
            />
            <input type="date" value={scoreDate} onChange={(e) => setScoreDate(e.target.value)} required />
            <button type="submit" disabled={isSaving}>
              {isSaving ? "Saving..." : editingIndex >= 0 ? "Update score" : "Save score"}
            </button>
          </form>
          {message && <p className="form-message">{message}</p>}
        </article>
      </div>

      <div className="grid two">
        <article className="panel">
          <h3>Latest five scores</h3>
          {scores.length === 0 && <p className="muted">No scores submitted yet.</p>}
          {scores.map((item, index) => (
            <div className="list-row" key={`${item.played_at}-${index}`}>
              <span>
                {item.score} pts — {item.played_at.slice(0, 10)}
              </span>
              <button
                type="button"
                className="ghost"
                onClick={() => {
                  setScore(String(item.score));
                  setScoreDate(item.played_at.slice(0, 10));
                  setEditingIndex(index);
                }}
              >
                Edit
              </button>
            </div>
          ))}
        </article>

        <article className="panel">
          <h3>Charity & contribution</h3>
          <p className="muted">Minimum 10% of subscription; you may increase anytime.</p>
          <div className="stack-form">
            <select value={charityId} onChange={(e) => setCharityId(e.target.value)}>
              <option value="">Select charity</option>
              {charities.map((charity) => (
                <option value={charity.id} key={charity.id}>
                  {charity.name}
                </option>
              ))}
            </select>
            <input
              type="number"
              min="10"
              max="100"
              value={contribution}
              onChange={(e) => setContribution(Number(e.target.value))}
            />
            <button type="button" onClick={saveCharityPreference}>
              Save preference
            </button>
            <Link className="button-link secondary" to="/charities">
              Browse directory
            </Link>
          </div>
        </article>
      </div>

      <article className="panel">
        <h3>Participation & winnings</h3>
        <div className="grid three">
          <div className="stat-box">
            <span>Draws entered</span>
            <strong>{drawSummary?.draws_entered ?? 0}</strong>
          </div>
          <div className="stat-box">
            <span>Upcoming draw</span>
            <strong>{drawSummary?.upcoming_draw ?? "End of month"}</strong>
          </div>
          <div className="stat-box">
            <span>Total wins</span>
            <strong>{drawSummary?.wins_count ?? 0}</strong>
          </div>
          <div className="stat-box">
            <span>Total won (demo)</span>
            <strong>{drawSummary?.total_won ?? 0}</strong>
          </div>
          <div className="stat-box">
            <span>Payment status</span>
            <strong>{drawSummary?.payment_status ?? "—"}</strong>
          </div>
          <div className="stat-box">
            <span>Winner proof</span>
            <Link className="button-link" to="/winner-proof">
              Upload proof
            </Link>
          </div>
        </div>
        {(drawSummary?.wins?.length ?? 0) > 0 && (
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Month</th>
                  <th>Match</th>
                  <th>Amount</th>
                </tr>
              </thead>
              <tbody>
                {drawSummary.wins.map((w, i) => (
                  <tr key={i}>
                    <td>{w.month_key}</td>
                    <td>{w.match_count}</td>
                    <td>{w.amount?.toFixed?.(2) ?? w.amount}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </article>
    </section>
  );
}
