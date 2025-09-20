import React from "react";
import LandingNavbar from "../LandingNavbar.jsx";
import "../styles/global.css";

const About = () => {
  return (
    <div className="landing-container">
      <LandingNavbar />
      <div className="page-content">
        <div className="content-wrapper">
          <h1>About Our Inventory System</h1>
          <div className="about-sections">
            <section className="about-section">
              <h2>🎯 Our Mission</h2>
              <p>
                Our Inventory Management System helps businesses track stock, manage
                suppliers, handle transactions, and generate reports with ease.
              </p>
            </section>
            
            <section className="about-section">
              <h2>🏢 For Your Business</h2>
              <p>
                This system is designed for small to medium businesses to save time,
                reduce manual errors, and improve efficiency in inventory operations.
              </p>
            </section>

            <section className="about-section">
              <h2>⚡ Key Benefits</h2>
              <ul>
                <li>Real-time inventory tracking</li>
                <li>Automated low-stock alerts</li>
                <li>Comprehensive reporting</li>
                <li>Supplier management</li>
                <li>Order processing</li>
              </ul>
            </section>
          </div>
        </div>
      </div>
    </div>
  );
};

export default About;
