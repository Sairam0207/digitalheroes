import { useState } from "react";
import { useNavigate } from "react-router-dom";

export default function Signup() {
  const navigate = useNavigate();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");

  function handleSubmit(e) {
    e.preventDefault();
    if (!name.trim() || !email.trim() || password.length < 6) {
      setMessage("Enter valid name, email, and password (min 6 chars).");
      return;
    }
    localStorage.setItem("demo-auth-user", JSON.stringify({ name, email }));
    setMessage("Account created successfully. Redirecting...");
    setTimeout(() => navigate("/dashboard"), 500);
  }

  return (
    <section className="page">
      <article className="panel auth-card">
        <h2>Create Account</h2>
        <p className="muted">Signup flow placeholder for Supabase Auth integration.</p>
        <form className="stack-form" onSubmit={handleSubmit}>
          <input type="text" placeholder="Full name" value={name} onChange={(e) => setName(e.target.value)} />
          <input type="email" placeholder="Email address" value={email} onChange={(e) => setEmail(e.target.value)} />
          <input
            type="password"
            placeholder="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
          <button type="submit">Create account</button>
        </form>
        {message && <p className="form-message">{message}</p>}
      </article>
    </section>
  );
}
