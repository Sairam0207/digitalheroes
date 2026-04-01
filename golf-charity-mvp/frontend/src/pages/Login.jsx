import { useState } from "react";
import { useNavigate } from "react-router-dom";

export default function Login() {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");

  function handleLogin(e) {
    e.preventDefault();
    if (!email.trim() || !password.trim()) {
      setMessage("Enter your email and password.");
      return;
    }
    localStorage.setItem("demo-auth-user", JSON.stringify({ email }));
    setMessage("Login successful. Redirecting...");
    setTimeout(() => navigate("/dashboard"), 400);
  }

  return (
    <section className="page">
      <article className="panel auth-card">
        <h2>Welcome Back</h2>
        <p className="muted">Login flow placeholder for Supabase Auth integration.</p>
        <form className="stack-form" onSubmit={handleLogin}>
          <input type="email" placeholder="Email address" value={email} onChange={(e) => setEmail(e.target.value)} />
          <input
            type="password"
            placeholder="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
          <button type="submit">Login</button>
        </form>
        {message && <p className="form-message">{message}</p>}
      </article>
    </section>
  );
}
