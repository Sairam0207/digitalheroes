import { useState } from "react";
import { apiPost } from "../api/client";
import { getUserId } from "../utils/user";

export default function WinnerProof() {
  const [monthKey, setMonthKey] = useState("2026-04");
  const [msg, setMsg] = useState("");

  function onFile(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = reader.result;
      apiPost("/winners/proof", {
        user_id: getUserId(),
        month_key: monthKey,
        image_data_url: dataUrl
      })
        .then(() => setMsg("Proof uploaded. Admin will review your submission."))
        .catch(() => setMsg("Upload failed."));
    };
    reader.readAsDataURL(file);
  }

  return (
    <section className="page">
      <h2 className="section-title">Winner verification</h2>
      <p className="muted">
        If you won a tier, upload a screenshot of your scores from your golf platform. Eligibility applies to winners only.
      </p>
      <article className="panel">
        <label className="field-label">Draw month (YYYY-MM)</label>
        <input value={monthKey} onChange={(e) => setMonthKey(e.target.value)} />
        <label className="field-label">Proof image</label>
        <input type="file" accept="image/*" onChange={onFile} />
        {msg && <p className="form-message">{msg}</p>}
      </article>
    </section>
  );
}
