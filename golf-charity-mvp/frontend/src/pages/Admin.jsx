import { useEffect, useState } from "react";
import { apiGet, apiGetAdmin, apiPatch, apiPost } from "../api/client";

const TABS = ["overview", "draws", "users", "charities", "winners", "reports"];

export default function Admin() {
  const [tab, setTab] = useState("overview");
  const [status, setStatus] = useState("");
  const [running, setRunning] = useState(false);
  const [mode, setMode] = useState("random");
  const [overview, setOverview] = useState(null);
  const [users, setUsers] = useState([]);
  const [reports, setReports] = useState(null);
  const [charityReport, setCharityReport] = useState(null);
  const [proofs, setProofs] = useState([]);
  const [newCharity, setNewCharity] = useState({ name: "", description: "", featured: false });

  useEffect(() => {
    loadOverview();
  }, []);

  async function loadOverview() {
    try {
      const o = await apiGetAdmin("/admin/overview");
      setOverview(o);
    } catch {
      setOverview(null);
    }
  }

  async function loadUsers() {
    const u = await apiGetAdmin("/admin/users");
    setUsers(u.users || []);
  }

  async function loadReports() {
    const d = await apiGetAdmin("/admin/reports/draws");
    setReports(d);
    const c = await apiGetAdmin("/admin/reports/charities");
    setCharityReport(c);
  }

  async function loadProofs() {
    const p = await apiGet("/winners/proofs?admin=1");
    setProofs(p.proofs || []);
  }

  useEffect(() => {
    if (tab === "users") loadUsers().catch(() => {});
    if (tab === "reports") loadReports().catch(() => {});
    if (tab === "winners") loadProofs().catch(() => {});
  }, [tab]);

  async function simulateDraw() {
    setRunning(true);
    setStatus("");
    try {
      await apiPost("/draws/simulate", { month_key: "2026-04", pool_amount: 10000, mode });
      setStatus("Simulation completed. Review in Results, then publish.");
    } catch {
      setStatus("Draw simulation failed.");
    } finally {
      setRunning(false);
    }
  }

  async function publishDraw() {
    setRunning(true);
    setStatus("");
    try {
      await apiPost("/draws/publish", {});
      setStatus("Draw published successfully.");
      await loadOverview();
    } catch {
      setStatus("Publish failed. Run simulation first.");
    } finally {
      setRunning(false);
    }
  }

  async function createCharity() {
    try {
      await apiPostAdmin("/charities/admin", {
        name: newCharity.name,
        description: newCharity.description,
        featured: newCharity.featured,
        image_url: "",
        events: []
      });
      setStatus("Charity created.");
      setNewCharity({ name: "", description: "", featured: false });
    } catch {
      setStatus("Could not create charity (check admin key).");
    }
  }

  async function reviewProof(id, decision) {
    await apiPatch(`/winners/proof/${id}/review`, { status: decision }, true);
    await loadProofs();
  }

  async function markPaid(id) {
    await apiPatch(`/winners/proof/${id}/payout`, {}, true);
    await loadProofs();
  }

  return (
    <section className="page admin-page">
      <h2 className="section-title">Administrator Dashboard</h2>
      <p className="muted">Requires matching admin key (default dev-admin). Set ADMIN_KEY / VITE_ADMIN_KEY in production.</p>
      <div className="tab-bar">
        {TABS.map((t) => (
          <button key={t} type="button" className={tab === t ? "tab active" : "tab"} onClick={() => setTab(t)}>
            {t}
          </button>
        ))}
      </div>

      {tab === "overview" && overview && (
        <div className="grid three">
          <div className="stat-box">
            <span>Total users</span>
            <strong>{overview.total_users}</strong>
          </div>
          <div className="stat-box">
            <span>Total draws</span>
            <strong>{overview.total_draws}</strong>
          </div>
          <div className="stat-box">
            <span>Prize pool (cumulative demo)</span>
            <strong>{overview.total_prize_pool}</strong>
          </div>
          <div className="stat-box">
            <span>Jackpot carry</span>
            <strong>{overview.jackpot_carry?.toFixed?.(2) ?? overview.jackpot_carry}</strong>
          </div>
          <div className="stat-box">
            <span>Donations (cents)</span>
            <strong>{overview.total_donations_cents}</strong>
          </div>
          <div className="stat-box">
            <span>Email queue</span>
            <strong>{overview.email_queue_size}</strong>
          </div>
        </div>
      )}

      {tab === "draws" && (
        <article className="panel">
          <h3>Draw management</h3>
          <p className="muted">Configure mode, simulate, publish. Results appear on the Results page after refresh.</p>
          <div className="row-form">
            <select value={mode} onChange={(e) => setMode(e.target.value)}>
              <option value="random">Random</option>
              <option value="algorithmic">Algorithmic</option>
            </select>
            <button type="button" onClick={simulateDraw} disabled={running}>
              {running ? "Running..." : "Run simulation"}
            </button>
            <button type="button" className="secondary" onClick={publishDraw} disabled={running}>
              Publish results
            </button>
          </div>
          {status && <p className="form-message">{status}</p>}
        </article>
      )}

      {tab === "users" && (
        <article className="panel">
          <h3>User management</h3>
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>User</th>
                  <th>Scores</th>
                  <th>Subscription</th>
                </tr>
              </thead>
              <tbody>
                {users.map((u) => (
                  <tr key={u.user_id}>
                    <td>{u.user_id}</td>
                    <td>{u.scores_count}</td>
                    <td>{u.subscription ? JSON.stringify(u.subscription) : "—"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </article>
      )}

      {tab === "charities" && (
        <article className="panel">
          <h3>Add charity</h3>
          <div className="stack-form">
            <input
              placeholder="Name"
              value={newCharity.name}
              onChange={(e) => setNewCharity({ ...newCharity, name: e.target.value })}
            />
            <input
              placeholder="Description"
              value={newCharity.description}
              onChange={(e) => setNewCharity({ ...newCharity, description: e.target.value })}
            />
            <label className="check-label">
              <input
                type="checkbox"
                checked={newCharity.featured}
                onChange={(e) => setNewCharity({ ...newCharity, featured: e.target.checked })}
              />
              Featured
            </label>
            <button type="button" onClick={createCharity}>
              Create charity
            </button>
          </div>
          {status && <p className="form-message">{status}</p>}
        </article>
      )}

      {tab === "winners" && (
        <article className="panel">
          <h3>Winner verification</h3>
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>User</th>
                  <th>Month</th>
                  <th>Status</th>
                  <th>Payment</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {proofs.map((p) => (
                  <tr key={p.id}>
                    <td>{p.id}</td>
                    <td>{p.user_id}</td>
                    <td>{p.month_key}</td>
                    <td>{p.status}</td>
                    <td>{p.payment_status}</td>
                    <td className="actions">
                      <button type="button" className="ghost small" onClick={() => reviewProof(p.id, "approved")}>
                        Approve
                      </button>
                      <button type="button" className="ghost small" onClick={() => reviewProof(p.id, "rejected")}>
                        Reject
                      </button>
                      <button type="button" className="ghost small" onClick={() => markPaid(p.id)}>
                        Paid
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </article>
      )}

      {tab === "reports" && reports && (
        <article className="panel">
          <h3>Draw statistics</h3>
          <p className="muted">Total published draws: {reports.draw_statistics?.total}</p>
          <h4>Charity report</h4>
          <pre className="code-block">{JSON.stringify(charityReport, null, 2)}</pre>
        </article>
      )}
    </section>
  );
}
