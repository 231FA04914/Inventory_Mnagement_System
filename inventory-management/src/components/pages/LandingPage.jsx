import { useNavigate } from "react-router-dom";
import LandingNavbar from "../LandingNavbar.jsx";
import "../styles/global.css";

export default function LandingPage() {
  const navigate = useNavigate();

  return (
    <div className="landing-container">
      <LandingNavbar />

      {/* Hero Section */}
      <div className="hero">
        <h1>Inventory Management</h1>
        <p>
          Track stock levels, manage suppliers, process orders, and generate detailed reports - all in one powerful platform designed for modern businesses.
        </p>
        <button 
          className="cta-button" 
          onClick={() => navigate("/signup")}
        >
          Get Started
        </button>
      </div>

      {/* Features Section */}
      <div className="features-section">
        <h2>Key Features</h2>
        <div className="features-grid">
          <div className="feature-card">
            <div className="feature-icon">📦</div>
            <h3>Inventory Tracking</h3>
            <p>Real-time stock monitoring with automated alerts</p>
          </div>
          <div className="feature-card">
            <div className="feature-icon">📊</div>
            <h3>Analytics & Reports</h3>
            <p>Comprehensive insights and data visualization</p>
          </div>
          <div className="feature-card">
            <div className="feature-icon">🤝</div>
            <h3>Supplier Management</h3>
            <p>Streamlined vendor relationships and ordering</p>
          </div>
        </div>
      </div>
    </div>
  );
}
