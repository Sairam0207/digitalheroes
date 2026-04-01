import { NavLink, Route, Routes } from "react-router-dom";
import Landing from "./pages/Landing";
import Login from "./pages/Login";
import Signup from "./pages/Signup";
import Dashboard from "./pages/Dashboard";
import Admin from "./pages/Admin";
import Results from "./pages/Results";
import Charities from "./pages/Charities";
import CharityDetail from "./pages/CharityDetail";
import Subscribe from "./pages/Subscribe";
import WinnerProof from "./pages/WinnerProof";
import HowItWorks from "./pages/HowItWorks";

export default function App() {
  return (
    <div className="app-shell">
      <header className="topbar">
        <div className="brand">Golf Charity</div>
        <nav className="nav">
          <NavLink to="/" className={({ isActive }) => `nav-link ${isActive ? "active" : ""}`}>
            Home
          </NavLink>
          <NavLink to="/how-it-works" className={({ isActive }) => `nav-link ${isActive ? "active" : ""}`}>
            How it works
          </NavLink>
          <NavLink to="/charities" className={({ isActive }) => `nav-link ${isActive ? "active" : ""}`}>
            Charities
          </NavLink>
          <NavLink to="/subscribe" className={({ isActive }) => `nav-link ${isActive ? "active" : ""}`}>
            Subscribe
          </NavLink>
          <NavLink to="/signup" className={({ isActive }) => `nav-link ${isActive ? "active" : ""}`}>
            Signup
          </NavLink>
          <NavLink to="/login" className={({ isActive }) => `nav-link ${isActive ? "active" : ""}`}>
            Login
          </NavLink>
          <NavLink to="/dashboard" className={({ isActive }) => `nav-link ${isActive ? "active" : ""}`}>
            Dashboard
          </NavLink>
          <NavLink to="/winner-proof" className={({ isActive }) => `nav-link ${isActive ? "active" : ""}`}>
            Winner proof
          </NavLink>
          <NavLink to="/admin" className={({ isActive }) => `nav-link ${isActive ? "active" : ""}`}>
            Admin
          </NavLink>
          <NavLink to="/results" className={({ isActive }) => `nav-link ${isActive ? "active" : ""}`}>
            Results
          </NavLink>
        </nav>
      </header>
      <main className="container">
        <Routes>
          <Route path="/" element={<Landing />} />
          <Route path="/how-it-works" element={<HowItWorks />} />
          <Route path="/charities" element={<Charities />} />
          <Route path="/charities/:id" element={<CharityDetail />} />
          <Route path="/subscribe" element={<Subscribe />} />
          <Route path="/winner-proof" element={<WinnerProof />} />
          <Route path="/login" element={<Login />} />
          <Route path="/signup" element={<Signup />} />
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/admin" element={<Admin />} />
          <Route path="/results" element={<Results />} />
        </Routes>
      </main>
    </div>
  );
}
