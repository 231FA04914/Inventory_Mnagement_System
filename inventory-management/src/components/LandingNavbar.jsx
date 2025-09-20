import { useNavigate } from "react-router-dom";
import "./styles/global.css";


export default function LandingNavbar() {
  const navigate = useNavigate();

  return (
    <nav className="landing-navbar">
      <div className="logo">📦 IMS</div>
      <div className="nav-links">
        <a onClick={() => navigate("/")} className="nav-link">Home</a>
        <a onClick={() => navigate("/about")} className="nav-link">About</a>
        <a onClick={() => navigate("/contact")} className="nav-link">Contact</a>
        <a onClick={() => navigate("/login")} className="nav-link">Login</a>
        <a onClick={() => navigate("/signup")} className="nav-link">Sign Up</a>
      </div>
    </nav>
  );
}
