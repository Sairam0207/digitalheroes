import { useState } from "react";
import { apiPost } from "../api/client";
import { getUserId } from "../utils/user";

export default function Subscribe() {
  const [plan, setPlan] = useState("monthly");
  const [msg, setMsg] = useState("");

  async function startCheckout() {
    setMsg("");
    try {
      const res = await apiPost("/subscriptions/checkout-session", { plan, user_id: getUserId() });
      if (res.url) {
        window.location.href = res.url;
        return;
      }
      if (res.demo) {
        setMsg(`${res.message} You are on ${res.subscription?.plan} until ${res.subscription?.renewal_date}.`);
      }
    } catch {
      setMsg("Could not start checkout.");
    }
  }

  return (
    <section className="page">
      <h2 className="section-title">Choose your plan</h2>
      <p className="muted">
        Monthly or yearly (discounted). When Stripe keys are configured, you are redirected to secure checkout; otherwise a
        demo subscription is activated.
      </p>
      <div className="grid two">
        <article className="panel plan-card">
          <h3>Monthly</h3>
          <p className="price-tag">Flexible billing</p>
          <ul className="plan-list">
            <li>Full platform access</li>
            <li>Score entry & draws</li>
            <li>Charity contribution (10%+)</li>
          </ul>
          <label className="radio-plan">
            <input type="radio" name="plan" checked={plan === "monthly"} onChange={() => setPlan("monthly")} />
            Select monthly
          </label>
        </article>
        <article className="panel plan-card highlight">
          <h3>Yearly</h3>
          <p className="price-tag">Best value</p>
          <ul className="plan-list">
            <li>Everything in Monthly</li>
            <li>Discounted annual rate</li>
            <li>Priority draw notifications</li>
          </ul>
          <label className="radio-plan">
            <input type="radio" name="plan" checked={plan === "yearly"} onChange={() => setPlan("yearly")} />
            Select yearly
          </label>
        </article>
      </div>
      <button className="subscribe-cta" type="button" onClick={startCheckout}>
        Continue to subscription
      </button>
      {msg && <p className="form-message">{msg}</p>}
    </section>
  );
}
